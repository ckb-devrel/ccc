"""Small Git histories exercising the same candidate builder as the workflow."""

import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest


SCRIPT = Path(__file__).with_name("sync-next-major.py").resolve()


class SyncTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.repo = Path(tmp.name)
        self.git("init", "-q")
        self.git("config", "user.name", "Fixture")
        self.git("config", "user.email", "fixture@example.com")
        self.write(".changeset/pre.json", '{"mode":"pre","tag":"next"}\n')
        self.write(".changeset/config.json", '{"ignore":[]}\n')
        self.write("packages/a/CHANGELOG.md", "# a\n\n## 1.0.0\n\n- first\n")
        self.package("a", "1.0.0")
        self.package("b", "1.0.0")
        self.package("private", "1.0.0", private=True)
        self.write("source.ts", "original\n")
        self.write("pnpm-lock.yaml", "original\n")
        self.common = self.commit("common")

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.repo, text=True).strip()

    def write(self, name, data):
        file = self.repo / name
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(data)

    def package(self, name, version, **fields):
        self.write(f"packages/{name}/package.json", json.dumps({
            "name": name, "version": version, "description": "original",
            "license": "MIT", **fields
        }, indent=2) + "\n")

    def commit(self, msg):
        self.git("add", ".")
        self.git("commit", "-qm", msg)
        return self.git("rev-parse", "HEAD")

    def switch(self):
        self.git("checkout", "--detach", self.common)

    def run_sync(self, next_sha, stable_sha, fail=None, *, env=None, extra=()):
        before = self.git("rev-parse", "HEAD")
        result = subprocess.run(
            [sys.executable, str(SCRIPT), "--prepare-only", "--next", next_sha,
             "--master", stable_sha, *extra], cwd=self.repo, text=True, capture_output=True, env=env
        )
        self.assertEqual(self.git("rev-parse", "HEAD"), before)
        self.assertEqual(self.git("status", "--porcelain"), "")
        self.assertEqual(self.git("worktree", "list", "--porcelain").count("worktree "), 1)
        if fail:
            self.assertNotEqual(result.returncode, 0)
            self.assertIn(fail, result.stderr)
            return
        self.assertEqual(result.returncode, 0, result.stderr)
        match = re.search(r"Candidate ([a-f0-9]{40})", result.stdout)
        if match:
            candidate = match[1]
            self.assertEqual(self.git("rev-list", "--parents", "-1", candidate),
                             f"{candidate} {next_sha} {stable_sha}")
            return candidate
        self.assertIn("Already synchronized", result.stdout)

    def test_merge_without_preconfigured_identity(self):
        self.write("next.txt", "next change\n")
        next_sha = self.commit("next")
        self.switch()
        self.write("stable.txt", "stable change\n")
        stable_sha = self.commit("master")
        self.git("config", "--unset", "user.name")
        self.git("config", "--unset", "user.email")
        self.git("config", "user.useConfigOnly", "true")

        env = {key: value for key, value in os.environ.items()
               if key != "EMAIL" and not key.startswith(
                   ("GIT_AUTHOR_", "GIT_COMMITTER_", "GIT_CONFIG_"))}
        env.update(GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM="1")

        candidate = self.run_sync(next_sha, stable_sha, env=env)
        self.assertEqual(self.git("show", "-s", "--format=%an/%cn", candidate),
                         "CCC Release Sync/CCC Release Sync")

    def test_lockfile_repair_and_replay_preserve_source_conflicts(self):
        self.write("package.json", '{"packageManager":"pnpm@11.8.0"}\n')
        self.write("pnpm-lock.yaml", "next lock\n")
        self.write("source.ts", "next source\n")
        next_sha = self.commit("next")
        self.switch()
        self.write("package.json", '{"packageManager":"pnpm@11.8.0"}\n')
        self.write("pnpm-lock.yaml", "stable lock\n")
        self.write("source.ts", "stable source\n")
        stable_sha = self.commit("master")

        with tempfile.TemporaryDirectory() as directory:
            fixture = Path(directory)
            pnpm = fixture / "pnpm"
            pnpm.write_text("""#!/bin/sh
set -eu
if [ "$1" = --version ]; then
  printf '%s\n' 11.8.0
  exit 0
fi
test "$1" = install && test "$2" = --lockfile-only
test "$4" = --ignore-scripts && test "$5" = --ignore-pnpmfile
if [ "$3" = --no-frozen-lockfile ]; then
  printf '%s\n' 'lockfileVersion: 9.0' > pnpm-lock.yaml
  exit "${SMOKE_PNPM_EXIT:-0}"
fi
test "$3" = --frozen-lockfile
test "$(cat pnpm-lock.yaml)" = 'lockfileVersion: 9.0'
""")
            pnpm.chmod(0o755)
            env = {**os.environ, "PATH": f"{directory}{os.pathsep}{os.environ['PATH']}"}
            artifact = fixture / "pnpm-lock.yaml"
            opt = ("--report-conflicts", "--repair-lockfile", str(artifact))
            failed = self.run_sync(next_sha, stable_sha, env={**env, "SMOKE_PNPM_EXIT": "1"}, extra=opt)
            self.assertFalse(artifact.exists())
            self.assertIn("<<<<<<<", self.git("show", f"{failed}:pnpm-lock.yaml"))

            prepared = self.run_sync(next_sha, stable_sha, env=env, extra=opt)
            self.assertEqual(artifact.read_text(), "lockfileVersion: 9.0\n")
            self.assertEqual(self.git("show", f"{prepared}:pnpm-lock.yaml"), "lockfileVersion: 9.0")
            self.assertIn("<<<<<<<", self.git("show", f"{prepared}:source.ts"))
            pnpm.write_text("#!/bin/sh\nexit 1\n")
            replay = self.run_sync(next_sha, stable_sha, env=env,
                                   extra=("--report-conflicts", "--replay-lockfile", str(artifact)))
            self.assertEqual(replay, prepared)

    def test_merge_manifest_changelogs_release_and_duplicate(self):
        self.package("a", "1.1.0-next.11", license="Apache-2.0")
        self.write("packages/a/CHANGELOG.md", "# a\n\n## 1.1.0-next.11\n\n- next\n\n## 1.0.0\n\n- first\n")
        self.package("b", "2.0.0-next.11")
        next_sha = self.commit("next")
        self.switch()
        self.package("a", "1.1.0", description="stable description")
        self.write("packages/a/CHANGELOG.md", "# a\n\n## 1.1.0\n\n- stable\n\n## 1.0.0\n\n- first\n")
        # Must not flip the next-major lane even if deleted cleanly by master.
        (self.repo / ".changeset/pre.json").unlink()
        stable_sha = self.commit("master")

        candidate = self.run_sync(next_sha, stable_sha)
        self.assertEqual(self.run_sync(next_sha, stable_sha), candidate)
        show = lambda path: self.git("show", f"{candidate}:{path}")
        self.assertEqual(json.loads(show("packages/a/package.json")), {
            "name": "a", "version": "1.1.0", "description": "stable description", "license": "Apache-2.0"
        })
        self.assertEqual(json.loads(show(".changeset/pre.json"))["tag"], "next")
        notes = show("packages/a/CHANGELOG.md")
        self.assertTrue(all(notes.count(f"- {item}") == 1 for item in ("first", "stable", "next")))
        entries = show(f".changeset/sync-master-next-major-{stable_sha[:12]}.md")
        self.assertIn('"a": patch\n"b": patch', entries)
        self.assertNotIn('"private"', entries)
        self.assertIsNone(self.run_sync(candidate, stable_sha))

    def test_semver_precedence_prevents_downgrade(self):
        self.package("a", "2.0.0-next.11")
        next_sha = self.commit("next")
        self.switch()
        self.package("a", "2.0.0-next.9")
        stable_sha = self.commit("master")
        candidate = self.run_sync(next_sha, stable_sha)
        result = self.git("show", f"{candidate}:packages/a/package.json")
        self.assertEqual(json.loads(result)["version"], "2.0.0-next.11")
        self.assertNotIn("sync-master", self.git("ls-tree", "-r", "--name-only", candidate))

    def test_imported_lower_stable_release_gets_next_changeset(self):
        self.package("a", "2.0.0-next.1")
        self.package("b", "2.0.0-next.1")
        next_sha = self.commit("next")
        self.switch()
        self.package("a", "1.0.1")
        notes = "# a\n\n## 1.0.1\n\n- stable fix\n  \n  more detail\n\n## 1.0.0\n\n- first\n"
        self.write("packages/a/CHANGELOG.md", notes)
        self.write("packages/a/index.ts", "export const fixed = true;\n")
        stable_sha = self.commit("stable release with consumed changeset")

        candidate = self.run_sync(next_sha, stable_sha)
        show = lambda path: self.git("show", f"{candidate}:{path}")
        self.assertEqual(json.loads(show("packages/a/package.json"))["version"], "2.0.0-next.1")
        self.assertEqual(show("packages/a/CHANGELOG.md"), notes.rstrip("\n"))
        self.assertIn("export const fixed", show("packages/a/index.ts"))
        entries = show(f".changeset/sync-master-next-major-{stable_sha[:12]}.md")
        self.assertIn('"a": patch', entries)
        self.assertNotIn('"b": patch', entries)
        self.assertNotIn('"private"', entries)

    def test_already_imported_package_content_needs_no_new_changeset(self):
        self.package("a", "2.0.0-next.1")
        self.write("packages/a/index.ts", "export const fixed = true;\n")
        next_sha = self.commit("next includes the fix")
        self.switch()
        self.package("a", "1.0.1")
        self.write("packages/a/index.ts", "export const fixed = true;\n")
        stable_sha = self.commit("stable releases the same fix")

        candidate = self.run_sync(next_sha, stable_sha)
        self.assertNotIn("sync-master", self.git("ls-tree", "-r", "--name-only", candidate))

    def test_cleanly_imported_source_whitespace_is_preserved(self):
        self.package("a", "2.0.0-next.1")
        next_sha = self.commit("next")
        self.switch()
        self.write("packages/a/CHANGELOG.md", "# a\n\n## 1.0.1\n\n- detail\n  \n  more detail\n")
        self.write("packages/a/index.ts", "export const fixed = true;  \n")
        stable_sha = self.commit("stable introduces source whitespace")
        candidate = self.run_sync(next_sha, stable_sha)
        self.assertEqual(self.git("rev-parse", f"{candidate}:packages/a/index.ts"),
                         self.git("rev-parse", f"{stable_sha}:packages/a/index.ts"))

    def test_rewritten_changelog_nonblank_whitespace_is_still_rejected(self):
        self.package("a", "2.0.0-next.1")
        self.write("packages/a/CHANGELOG.md", "# a\n\n## 2.0.0-next.1\n\n- next\n\n## 1.0.0\n\n- first\n")
        next_sha = self.commit("next")
        self.switch()
        self.write("packages/a/CHANGELOG.md", "# a\n\n## 1.0.1\n\n- detail  \n\n## 1.0.0\n\n- first\n")
        stable_sha = self.commit("stable introduces nonblank changelog whitespace")
        self.run_sync(next_sha, stable_sha, "trailing whitespace")

    def test_clean_merge_cannot_downgrade_both_parents(self):
        self.package("a", "0.9.0")
        next_sha = self.commit("next downgrade")
        self.switch()
        self.package("a", "0.9.0")
        self.write("source.ts", "stable\n")
        self.run_sync(next_sha, self.commit("same stable downgrade"), "both branches lowered")

    def test_source_and_dependency_conflicts_block(self):
        self.package("a", "2.0.0-next.1", dependencies={"example": "2"})
        self.write("source.ts", "next\n")
        next_sha = self.commit("next")
        self.switch()
        self.package("a", "1.1.0", dependencies={"example": "3"})
        self.write("source.ts", "stable\n")
        stable_sha = self.commit("master")
        self.run_sync(next_sha, stable_sha, "source.ts: requires manual merge")
        self.run_sync(next_sha, stable_sha, "packages/a/package.json: non-version edits overlap")

    def test_lockfile_conflict_blocks(self):
        self.write("pnpm-lock.yaml", "next resolutions\n")
        next_sha = self.commit("next")
        self.switch()
        self.write("pnpm-lock.yaml", "master resolutions\n")
        self.run_sync(next_sha, self.commit("master"), "pnpm-lock.yaml: lockfile resolutions differ")

    def conflict_candidate(self, next_sha, stable_sha, paths):
        before = self.git("rev-parse", "HEAD")
        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp) / "output"
            args = [sys.executable, str(SCRIPT), "--next", next_sha, "--master", stable_sha]
            results = []
            for options in (["--report-conflicts"], ["--prepare-only", "--report-conflicts"]):
                output.write_text("")
                result = subprocess.run(args + options, cwd=self.repo, text=True,
                                        capture_output=True, env={**os.environ, "GITHUB_OUTPUT": str(output)})
                self.assertEqual(result.returncode, 0, result.stderr)
                fields = dict(line.split("=", 1) for line in output.read_text().splitlines())
                self.assertEqual(json.loads(fields["conflicts"]), paths)
                self.assertIn("Sync needs conflict resolution", result.stdout)
                results.append(fields["commit"])
        self.assertEqual(results[0], results[1])
        candidate = results[0]
        self.assertEqual(self.git("rev-list", "--parents", "-1", candidate),
                         f"{candidate} {next_sha} {stable_sha}")
        self.assertEqual(self.git("rev-parse", "HEAD"), before)
        self.assertEqual(self.git("status", "--porcelain"), "")
        return candidate

    def test_workflow_keeps_automatic_merge_and_text_conflicts_in_one_commit(self):
        self.package("a", "1.1.0-next.1")
        self.write("source.ts", "next\n")
        self.write("pnpm-lock.yaml", "next resolutions\n")
        next_sha = self.commit("next edits")
        self.switch()
        self.package("a", "1.1.0")
        self.write("source.ts", "stable\n")
        self.write("pnpm-lock.yaml", "stable resolutions\n")
        self.write("clean.ts", "automatically merged\n")
        stable_sha = self.commit("stable edits")

        candidate = self.conflict_candidate(next_sha, stable_sha, ["pnpm-lock.yaml", "source.ts"])
        show = lambda path: self.git("show", f"{candidate}:{path}")
        self.assertEqual(show("clean.ts"), "automatically merged")
        self.assertEqual(json.loads(show("packages/a/package.json"))["version"], "1.1.0")
        self.assertIn('"a": patch', show(f".changeset/sync-master-next-major-{stable_sha[:12]}.md"))
        for name, ours, theirs in (("source.ts", "next", "stable"),
                                   ("pnpm-lock.yaml", "next resolutions", "stable resolutions")):
            self.assertIn(f"<<<<<<< HEAD\n{ours}\n=======\n{theirs}\n>>>>>>>", show(name))
            # The same three-dot comparison used for the PR shows the markers.
            self.assertIn("+<<<<<<< HEAD", self.git("diff", f"{next_sha}...{candidate}", "--", name))

        self.git("checkout", "--detach", candidate)
        self.write("source.ts", "resolved source\n")
        self.write("pnpm-lock.yaml", "resolved lockfile\n")
        resolved = self.commit("resolve conflicts without rerunning merge")
        self.assertEqual(self.git("merge-base", resolved, stable_sha), stable_sha)
        self.assertEqual(self.git("show", f"{resolved}:clean.ts"), "automatically merged")

    def test_workflow_lists_binary_and_modify_delete_conflicts(self):
        self.write("asset.bin", "base\0asset")
        self.common = self.commit("with binary")
        self.write("asset.bin", "next\0asset")
        (self.repo / "source.ts").unlink()
        next_sha = self.commit("next changes")
        self.switch()
        self.write("asset.bin", "stable\0asset")
        self.write("source.ts", "stable change\n")
        stable_sha = self.commit("stable changes")

        candidate = self.conflict_candidate(next_sha, stable_sha, ["asset.bin", "source.ts"])
        self.assertEqual(self.git("rev-parse", f"{candidate}:asset.bin"),
                         self.git("rev-parse", f"{next_sha}:asset.bin"))
        self.assertEqual(self.git("show", f"{candidate}:source.ts"), "stable change")

    def test_workflow_skips_release_plan_when_manifest_has_conflicts(self):
        self.package("a", "1.1.0-next.1", dependencies={"example": "2"})
        self.package("b", "1.1.0-next.1")
        next_sha = self.commit("next changes")
        self.switch()
        self.package("a", "1.1.0", dependencies={"example": "3"})
        self.package("b", "1.1.0")
        stable_sha = self.commit("stable changes")
        candidate = self.conflict_candidate(next_sha, stable_sha, ["packages/a/package.json"])
        self.assertIn("<<<<<<<", self.git("show", f"{candidate}:packages/a/package.json"))
        self.assertEqual(json.loads(self.git("show", f"{candidate}:packages/b/package.json"))["version"],
                         "1.1.0")
        self.assertNotIn("sync-master", self.git("ls-tree", "-r", "--name-only", candidate))

    def test_workflow_prepare_only_regenerates_same_candidate(self):
        self.package("a", "2.0.0-next.1")
        next_sha = self.commit("next version")
        self.switch()
        self.write("source.ts", "stable\n")
        stable_sha = self.commit("stable edit")
        candidate = self.run_sync(next_sha, stable_sha)

        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp) / "output"
            result = subprocess.run([sys.executable, str(SCRIPT), "--prepare-only", "--report-conflicts",
                                     "--next", next_sha, "--master", stable_sha], cwd=self.repo,
                                    text=True, capture_output=True,
                                    env={**os.environ, "GITHUB_OUTPUT": str(output)})
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(output.read_text(), f"commit={candidate}\n")

    def test_target_must_be_next(self):
        self.write(".changeset/pre.json", '{"mode":"pre","tag":"latest"}\n')
        next_sha = self.commit("wrong mode")
        self.switch()
        self.write("source.ts", "stable\n")
        self.run_sync(next_sha, self.commit("master"), "not in Changesets next prerelease mode")


if __name__ == "__main__":
    unittest.main()

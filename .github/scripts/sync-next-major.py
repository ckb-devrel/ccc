#!/usr/bin/env python3
"""Build a local, two-parent CCC release-sync candidate. Never push or publish."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tarfile
import tempfile


class Blocked(ValueError):
    pass


class MergeConflicts(Blocked):
    def __init__(self, files):
        super().__init__("Human conflicts:\n" + "\n".join(
            f"- {path}: {files[path]}" for path in sorted(files)
        ))


def write_output(key, value):
    if output := os.environ.get("GITHUB_OUTPUT"):
        with open(output, "a") as file:
            print(f"{key}={value}", file=file)


def run(*args, cwd=None, check=True, env=None, timeout=None):
    process = subprocess.run(
        args, cwd=cwd, env=env, text=True, capture_output=True, check=False, timeout=timeout
    )
    if check and process.returncode:
        # Keep GitHub output/workflow commands out of subprocess-controlled text.
        raise Blocked(f"{' '.join(args)} failed:\n{process.stdout}{process.stderr}")
    return process


def git(*args, cwd=None):
    return run("git", *args, cwd=cwd).stdout


def read_json(path):
    return json.loads(path.read_text())


def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")


def precedence(version):
    number = r"(0|[1-9][0-9]*)"
    pattern = rf"{number}\.{number}\.{number}(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?"
    match = re.fullmatch(pattern, version)
    if match is None:
        raise Blocked(f"Not a SemVer version: {version}")
    parts = (match[4] or "").split(".") if match[4] else []
    identifiers = []
    for part in parts:
        if re.fullmatch(r"[0-9]+", part):
            if len(part) > 1 and part.startswith("0"):
                raise Blocked(f"Not a SemVer version: {version}")
            identifiers.append((0, int(part)))
        else:
            identifiers.append((1, part))
    return (*(int(match[i]) for i in range(1, 4)), not parts, identifiers)


MISSING = object()


def merge_manifest(ours, base, theirs, key=""):
    if ours == theirs or theirs == base:
        return ours
    if ours == base:
        return theirs
    if all(isinstance(item, dict) for item in (ours, base, theirs)):
        result = {}
        for name in dict.fromkeys((*ours, *base, *theirs)):
            value = merge_manifest(*(item.get(name, MISSING) for item in (ours, base, theirs)),
                                   key=f"{key}.{name}" if key else name)
            if value is not MISSING:
                result[name] = value
        return result
    raise Blocked(f"non-version edits overlap at {key}")


def blob(ref, path):
    return git("show", f"{ref}:{path}")


def split_changelog(content):
    # Changesets generates a level-2 heading per release, and level-3 subsections.
    matches = list(re.finditer(r"^## (.+)$", content, re.M))
    sections = {}
    for i, match in enumerate(matches):
        name = match[1]
        precedence(name)
        if name in sections:
            raise Blocked(f"duplicate changelog section: {name}")
        end = matches[i + 1].start() if i + 1 < len(matches) else len(content)
        sections[name] = content[match.start():end].rstrip("\n")
    return content[:matches[0].start()] if matches else content, sections


def three_way(ours, base, theirs):
    if ours == theirs or theirs == base:
        return ours
    if ours == base:
        return theirs
    raise Blocked("both branches changed the same changelog section")


def changelog(ours, base, theirs):
    (o, os_), (b, bs), (t, ts) = map(split_changelog, (ours, base, theirs))
    prefix = three_way(o, b, t)
    sections = [three_way(os_.get(k), bs.get(k), ts.get(k))
                for k in sorted(os_.keys() | bs.keys() | ts.keys(),
                                key=lambda v: (precedence(v), v), reverse=True)]
    return prefix + "\n\n".join(section for section in sections if section is not None) + "\n"


def manifests(ref):
    return {path: json.loads(blob(ref, path)) for path in
            git("ls-tree", "-r", "--name-only", ref).splitlines()
            if re.fullmatch(r"packages/[^/]+/package\.json", path)}


def prerelease(version, tag="next"):
    return re.fullmatch(rf"\d+\.\d+\.\d+-{tag}\.\d+", version) is not None


def check_staged(generated):
    if not generated:
        return
    check = run("git", "-c", "color.ui=false", "diff", "--cached", "--check",
                "--no-ext-diff", "--", *sorted(generated), check=False,
                env={**os.environ, "LC_ALL": "C"})
    if not check.returncode:
        return
    # Changesets indents multiline Markdown bullets, including empty lines.
    # Keep the generated changelog byte-for-byte; exempt only that diagnostic.
    lines = check.stdout.splitlines()
    if check.returncode == 2 and not check.stderr and lines and len(lines) % 2 == 0:
        if all(re.fullmatch(r"packages/[^/]+/CHANGELOG\.md:\d+: trailing whitespace\.", header)
               and line == "+  "
               for header, line in zip(lines[::2], lines[1::2])):
            return
    raise Blocked(f"staged diff check failed:\n{check.stdout}{check.stderr}")


def resolve_lockfile(blocked, repair_output, replay_input):
    lock = Path("pnpm-lock.yaml")
    dependency_inputs = {"package.json", "pnpm-workspace.yaml", ".npmrc"}
    can_repair = str(lock) in blocked and lock.is_file() and not lock.is_symlink() and not any(
        Path(name).name in dependency_inputs or ".pnpmfile" in Path(name).name
        or name.endswith(".patch") for name in blocked
    )
    if not can_repair:
        if replay_input is not None:
            raise Blocked("unexpected repaired lockfile for this candidate")
        return None
    if repair_output is None and replay_input is None:
        return None

    original = lock.read_bytes()
    try:
        if replay_input is not None:
            lock.write_bytes(replay_input.read_bytes())
        else:
            env = {key: value for key, value in os.environ.items()
                   if key not in {"GITHUB_ENV", "GITHUB_OUTPUT", "GITHUB_PATH", "GITHUB_STATE",
                                  "GITHUB_STEP_SUMMARY", "GH_TOKEN", "GITHUB_TOKEN"}}
            pinned = read_json(Path("package.json"))["packageManager"]
            if pinned != "pnpm@" + run("pnpm", "--version", env=env, timeout=30).stdout.strip():
                raise Blocked(f"use the lockfile's pinned package manager ({pinned})")
            for lock_mode in ("--no-frozen-lockfile", "--frozen-lockfile"):
                run("pnpm", "install", "--lockfile-only", lock_mode, "--ignore-scripts",
                    "--ignore-pnpmfile", env=env, timeout=240)
        data = lock.read_bytes()
        if not data.strip() or re.search(rb"^(?:<{7}|={7}|>{7}|\|{7})(?: |$)", data, re.M):
            raise Blocked("lockfile is empty or still has conflict markers")
    except (Blocked, OSError, subprocess.TimeoutExpired, KeyError, json.JSONDecodeError) as error:
        if replay_input is not None:
            raise
        lock.write_bytes(original)
        print("Could not repair pnpm-lock.yaml; keeping it in the conflict list:")
        print("  " + str(error)[-2000:].replace("\n", "\n  "))
        return None

    if repair_output is not None:
        repair_output.write_bytes(data)
    git("add", "--", str(lock))
    del blocked[str(lock)]
    print("Resolved pnpm-lock.yaml.")
    return hashlib.sha256(data).hexdigest()


def prepare(base, stable, *, keep_conflicts=False, repair_output=None, replay_input=None):
    next_state = json.loads(blob(base, ".changeset/pre.json"))
    if (next_state.get("mode"), next_state.get("tag")) != ("pre", "next"):
        raise Blocked("next-major is not in Changesets next prerelease mode")
    common = git("merge-base", "--all", base, stable).splitlines()
    if len(common) != 1:
        raise Blocked("expected one merge base")
    common_packages = manifests(common[0])
    next_packages, stable_packages = manifests(base), manifests(stable)

    timestamp = git("show", "-s", "--format=%cI", stable).strip()
    identity = {f"GIT_{role}_{field}": value
                for role in ("AUTHOR", "COMMITTER")
                for field, value in (("NAME", "CCC Release Sync"), ("EMAIL", "41898282+github-actions[bot]@users.noreply.github.com"), ("DATE", timestamp))}
    env = {**os.environ, **identity}
    merge = run("git", "-c", "merge.conflictStyle=merge", "-c", "rerere.enabled=false",
                "merge", "--no-commit", "--no-ff", stable, check=False, env=env)
    if run("git", "rev-parse", "--verify", "MERGE_HEAD", check=False).returncode:
        raise Blocked(f"merge did not start:\n{merge.stdout}{merge.stderr}")
    conflicts = git("diff", "--name-only", "--diff-filter=U", "-z").split("\0")[:-1]
    blocked = {}
    generated = set()
    for name in conflicts:
        file = Path(name)
        try:
            if name == ".changeset/pre.json":
                pass  # The target lane owns this file.
            elif name in next_packages and name in stable_packages:
                sides = [json.loads(git("show", f":{stage}:{name}")) for stage in (2, 1, 3)]
                if len({s["name"] for s in sides}) != 1:
                    raise Blocked("package identity changed")
                version = max((sides[0]["version"], sides[2]["version"]), key=precedence)
                for side in sides:
                    side["version"] = version
                write_json(file, merge_manifest(*sides))
                git("add", "--", name)
                generated.add(name)
            elif re.fullmatch(r"packages/[^/]+/CHANGELOG\.md", name):
                file.write_text(changelog(*(git("show", f":{stage}:{name}") for stage in (2, 1, 3))))
                git("add", "--", name)
                generated.add(name)
            else:
                raise Blocked("requires manual merge" if name != "pnpm-lock.yaml"
                              else "lockfile resolutions differ; reconcile and verify with pinned pnpm")
        except (Blocked, KeyError, TypeError, json.JSONDecodeError) as error:
            blocked[name] = str(error)
    pre_file = Path(".changeset/pre.json")
    pre_file.write_text(blob(base, str(pre_file)))
    git("add", "--", str(pre_file))

    # Also handle clean merges that would silently lower a package already on next.
    public = []
    imported_releases = set()
    adopted_stable = False
    imported_paths = git("diff", "--cached", "--name-only", "-z").split("\0")[:-1]
    for name in git("ls-files", "-z", "packages/*/package.json").split("\0"):
        if name in blocked or not re.fullmatch(r"packages/[^/]+/package\.json", name):
            continue
        path = Path(name)
        data = read_json(path)
        versions = [package["version"] for by_path in (next_packages, stable_packages)
                    if (package := by_path.get(name)) is not None]
        if len(versions) == 2:
            if next_packages[name]["name"] != stable_packages[name]["name"]:
                raise Blocked(f"{name}: package identity changed")
            version = max(versions, key=precedence)
            if (previous := common_packages.get(name)) is not None and precedence(version) < precedence(previous["version"]):
                raise Blocked(f"{name}: both branches lowered the package version")
            if data["version"] != version:
                data["version"] = version
                write_json(path, data)
                git("add", "--", name)
                generated.add(name)
        if data.get("private") is not True:
            public.append(data["name"])
            old = next_packages.get(name, {})
            if data["version"] != old.get("version") and precedence(data["version"])[3]:
                adopted_stable = True
            # A stable release can bring new content even when the greater
            # next version wins. Its stable changeset was already consumed.
            previous = common_packages.get(name)
            incoming = stable_packages.get(name)
            if previous and incoming:
                stable_version = precedence(incoming["version"])
                if (stable_version[3] and stable_version > precedence(previous["version"])
                        and any(changed.startswith(f"{path.parent}/") for changed in imported_paths)):
                    imported_releases.add(data["name"])
    if len(public) != len(set(public)):
        raise Blocked("invalid public workspace package list")
    required = set(public) if adopted_stable else imported_releases
    release_metadata_conflict = any(
        name == ".changeset/config.json" or re.fullmatch(r"packages/[^/]+/package\.json", name)
        for name in blocked
    )
    if required and not release_metadata_conflict:
        if set(read_json(Path(".changeset/config.json")).get("ignore", [])) & required:
            raise Blocked("a required public package is ignored by Changesets")
        path = Path(f".changeset/sync-master-next-major-{stable[:12]}.md")
        summary = ("publish the synchronized next-major packages together" if adopted_stable
                   else "include imported stable releases in next-major")
        with path.open("x") as file:
            file.write("---\n" + "".join(f"{json.dumps(name)}: patch\n" for name in sorted(required))
                       + f"---\n\nchore(release): {summary}\n")
        git("add", "--", str(path))
        generated.add(str(path))

    lock_digest = resolve_lockfile(blocked, repair_output, replay_input)
    if blocked and not keep_conflicts:
        raise MergeConflicts(blocked)

    # Preserve cleanly merged source and documentation byte-for-byte.
    # Only enforce whitespace on files written by this sync.
    check_staged(generated)
    if blocked:
        # Store Git's merge worktree, including text markers. For conflicts
        # without markers, keep Git's worktree choice and list the path.
        git("--literal-pathspecs", "add", "-A", "--", *sorted(blocked))
    run("git", "-c", "core.hooksPath=/dev/null", "-c", "commit.gpgsign=false",
        "commit", "-m", "chore: merge master into next-major" + (" (conflicts)" if blocked else ""),
        env=env)
    commit, parent, other = git("rev-list", "--parents", "-1", "HEAD").split()
    if (parent, other) != (base, stable):
        raise Blocked("unexpected merge commit parents")
    return commit, required, blocked, lock_digest


def workspace_public():
    return {data["name"]: (path, data) for path in Path("packages").glob("*/package.json")
            if (data := read_json(path)).get("private") is not True}


def validate(tmp, required):
    package_env = {key: value for key, value in os.environ.items()
                   if key not in {"GITHUB_ENV", "GITHUB_OUTPUT", "GITHUB_PATH",
                                  "GITHUB_STATE", "GITHUB_STEP_SUMMARY"}}

    def pnpm(*args, **kwargs):
        return run("pnpm", *args, env=package_env, **kwargs)

    pnpm_version = read_json(Path("package.json"))["packageManager"]
    if pnpm_version != "pnpm@" + pnpm("--version").stdout.strip():
        raise Blocked(f"use the lockfile's pinned package manager ({pnpm_version})")
    # pnpm pack needs workspace links installed for each public package.
    # No dependency scripts or lockfile updates are allowed.
    public = workspace_public()
    filters = [item for name in sorted(public) for item in ("--filter", name)]
    pnpm("--filter", ".", *filters, "install", "--frozen-lockfile", "--ignore-scripts")
    git("diff", "--exit-code", "--", "pnpm-lock.yaml")
    config_path = Path(".changeset/config.json")
    config = read_json(config_path)
    # Disable only changelog rendering in this throwaway directory: version planning
    # does not need a GitHub token. Source candidate is already committed.
    # Point status at the candidate itself so it sees all pending changesets
    # without requiring a local branch named dev or comparing the release lanes.
    write_json(config_path, {**config, "baseBranch": git("rev-parse", "HEAD").strip(),
                             "changelog": False, "commit": False})
    plan_path = tmp / "release-plan.json"
    pnpm("exec", "changeset", "status", "--output", str(plan_path))
    plan = read_json(plan_path)
    if (plan.get("preState", {}).get("mode"), plan.get("preState", {}).get("tag")) != ("pre", "next"):
        raise Blocked("release plan did not retain the next lane")
    releases = {release["name"]: release["newVersion"] for release in plan["releases"]
                if release["name"] in public and release["oldVersion"] != release["newVersion"]}
    if missing := required - releases.keys():
        raise Blocked("Changesets did not schedule required packages: " + ", ".join(sorted(missing)))
    if any(not prerelease(v) for v in releases.values()):
        raise Blocked("release plan includes a public version outside the next lane")
    if not releases:
        print("No public versions scheduled by Changesets.")
        return
    pnpm("exec", "changeset", "version")
    projected = workspace_public()
    fields = ("dependencies", "optionalDependencies", "peerDependencies")
    for package, version in sorted(releases.items()):
        path, manifest = projected[package]
        if manifest["version"] != version:
            raise Blocked(f"{package}: version differs from the release plan")
        bundle = tmp / "package.tgz"
        pnpm("--config.ignore-scripts=true", "pack", "--out", str(bundle), cwd=path.parent)
        with tarfile.open(bundle) as tar:
            packed = json.load(tar.extractfile("package/package.json"))
        for field in fields:
            for dep, spec in manifest.get(field, {}).items():
                if not spec.startswith("workspace:"):
                    continue
                want = projected.get(dep, (None, {}))[1].get("version")
                got = packed.get(field, {}).get(dep)
                if spec != "workspace:*" or want is None or got != want or not prerelease(want):
                    raise Blocked(f"{package}: packed {field}.{dep} is {got!r}; expected exact next version {want!r}")
        bundle.unlink()
    print(f"Validated next Changesets plan and packed internal dependencies for {len(releases)} public packages.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--next", required=True, help="exact next-major commit SHA")
    parser.add_argument("--master", required=True, help="exact master commit SHA")
    parser.add_argument("--prepare-only", action="store_true", help="skip package validation; local diagnostics only")
    parser.add_argument("--report-conflicts", action="store_true",
                        help="prepare an unvalidated draft commit when manual conflicts remain")
    lock_mode = parser.add_mutually_exclusive_group()
    lock_mode.add_argument("--repair-lockfile", type=Path, metavar="OUTPUT",
                           help="try pnpm in the preparation phase and save the repaired lockfile")
    lock_mode.add_argument("--replay-lockfile", type=Path, metavar="INPUT",
                           help="rebuild the candidate using the previously verified lockfile")
    args = parser.parse_args()
    if args.replay_lockfile and not args.prepare_only:
        parser.error("--replay-lockfile requires --prepare-only")
    repair_output = args.repair_lockfile.resolve() if args.repair_lockfile else None
    replay_input = args.replay_lockfile.resolve() if args.replay_lockfile else None
    base, stable = args.next, args.master
    for sha in (base, stable):
        if not re.fullmatch(r"[0-9a-f]{40}", sha) or git("rev-parse", f"{sha}^{{commit}}").strip() != sha:
            raise Blocked("both inputs must be full commit SHAs")
    ancestor = run("git", "merge-base", "--is-ancestor", stable, base, check=False)
    if ancestor.returncode == 0:
        print("Already synchronized; no candidate needed.")
        return
    if ancestor.returncode != 1:
        raise Blocked("could not check merge ancestry")
    cwd = Path.cwd()
    with tempfile.TemporaryDirectory(prefix="ccc-sync-") as directory:
        tmp = Path(directory)
        work = tmp / "work"
        git("worktree", "add", "--detach", str(work), base)
        try:
            os.chdir(work)
            commit, required, blocked, lock_digest = prepare(
                base, stable, keep_conflicts=args.report_conflicts,
                repair_output=repair_output, replay_input=replay_input)
            if blocked:
                print("Sync needs conflict resolution:\n  " + str(MergeConflicts(blocked)).replace("\n", "\n  "))
            elif not args.prepare_only:
                validate(tmp, required)
        finally:
            os.chdir(cwd)
            git("worktree", "remove", "--force", str(work))
    print(f"Candidate {commit}; parents: next-major {base}, master {stable}")
    if args.prepare_only:
        print("Prepared only; release and dependency validation was not run.")
    if not args.prepare_only or args.report_conflicts:
        write_output("commit", commit)
    if blocked:
        write_output("conflicts", json.dumps(sorted(blocked), separators=(",", ":")))
    if lock_digest:
        write_output("lock_digest", lock_digest)


if __name__ == "__main__":
    try:
        main()
    except (Blocked, OSError, TypeError, KeyError, json.JSONDecodeError) as error:
        # Indent error details so a filename or command output cannot become a
        # GitHub Actions workflow command. Keep diagnostics human-readable.
        print("Sync blocked:\n  " + str(error).replace("\n", "\n  "), file=sys.stderr)
        sys.exit(1)

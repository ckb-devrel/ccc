import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { selectStableManifest, verifyStableManifest } from "./stable-release-plan.mjs";

const core = { name: "@ckb-ccc/core", version: "1.25.1" };
const sphincs = { name: "@ckb-ccc/sphincs-lock", version: "0.1.0" };

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), "ccc-stable-release-"));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  git("init", "--quiet");
  git("config", "user.name", "Release tests");
  git("config", "user.email", "release-test@example.invalid");
  function writePackage(dir, manifest) {
    mkdirSync(join(cwd, "packages", dir), { recursive: true });
    writeFileSync(join(cwd, "packages", dir, "package.json"), JSON.stringify(manifest));
  }
  function commit(title) {
    git("add", ".");
    git("commit", "--quiet", "-m", title);
    return git("rev-parse", "HEAD");
  }
  writePackage("core", { ...core, version: "1.25.0" });
  const before = commit("Previous release");
  writePackage("core", core);
  writePackage("sphincs-lock", sphincs);
  const head = commit("Changesets version bump");
  writeFileSync(join(cwd, "README.md"), "An unrelated improvement.");
  const later = commit("Ordinary change");
  return { cwd, before, head, later, ref: "refs/heads/dev", forced: false };
}

test("pins a multicomponent bump including the first release of a new package", (t) => {
  const f = fixture(t);
  assert.deepEqual(selectStableManifest([core, sphincs], f), [core, sphincs]);
});

test("does not use a later ordinary commit to retry old package versions", (t) => {
  const f = fixture(t);
  assert.deepEqual(selectStableManifest([core, sphincs], {
    ...f, before: f.head, head: f.later,
  }), []);
});

test("a batched push cannot publish from a source-only tip after the version commit", (t) => {
  const f = fixture(t);
  assert.deepEqual(selectStableManifest([core, sphincs], { ...f, head: f.later }), []);
});

test("fails closed when a new bump and an older unpublished version are mixed", (t) => {
  const f = fixture(t);
  assert.throws(
    () => selectStableManifest([core, { name: "old-package", version: "1.0.0" }], f),
    /earlier push/,
  );
});

test("allows maintenance branch creation from a version commit, not dev creation or a force push", (t) => {
  const f = fixture(t);
  const before = "0".repeat(40);
  assert.deepEqual(selectStableManifest([core], { ...f, before, ref: "refs/heads/releases/v1" }), [core]);
  assert.deepEqual(selectStableManifest([core], { ...f, before }), []);
  assert.deepEqual(selectStableManifest([core], { ...f, forced: true }), []);
});

test("allows a partial retry but no additions to the pinned publish plan", () => {
  assert.doesNotThrow(() => verifyStableManifest([sphincs], [core, sphincs]));
  assert.doesNotThrow(() => verifyStableManifest([], [core, sphincs]));
  assert.throws(() => verifyStableManifest([{ ...core, version: "1.25.2" }], [core, sphincs]), /outside/);
});

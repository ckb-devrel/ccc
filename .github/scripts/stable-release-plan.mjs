import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const shaPattern = /^[0-9a-f]{40}$/;
const zero = "0".repeat(40);

function git(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

function manifestAt(ref, cwd) {
  const files = git(["ls-tree", "-r", "--name-only", ref, "--", "packages"], cwd);
  return new Map(
    files
      .split("\n")
      .filter((name) => /^packages\/[^/]+\/package\.json$/.test(name))
      .map((name) => {
        const { name: packageName, version } = JSON.parse(
          git(["show", `${ref}:${name}`], cwd),
        );
        return [packageName, version];
      }),
  );
}

export function selectStableManifest(plan, { before, head, ref, forced, cwd }) {
  if (forced || !shaPattern.test(before) || !shaPattern.test(head)) return [];
  // A newly created maintenance branch can release from its starting version
  // commit. Never treat a missing base on dev as a version bump.
  if (before === zero && !ref.startsWith("refs/heads/releases/")) return [];
  const parent = git(["rev-parse", `${head}^1`], cwd);
  const previous = manifestAt(parent, cwd);
  const beforePush = before === zero || before === parent
    ? previous
    : manifestAt(before, cwd);
  const current = manifestAt(head, cwd);
  const manifest = plan.filter(({ name, version }) =>
    current.get(name) === version &&
    beforePush.get(name) !== version &&
    previous.get(name) !== version,
  );
  if (manifest.length && manifest.length !== plan.length) {
    throw new Error("The publish plan includes versions from an earlier push; rerun the original release before publishing this one.");
  }
  return manifest;
}

function readPlan(path) {
  const { plan } = JSON.parse(readFileSync(path, "utf8"));
  return plan.flat()
    .filter(({ kind }) => kind === "publish")
    .map(({ name, version }) => ({ name, version }));
}

export function verifyStableManifest(plan, manifest) {
  if (!Array.isArray(manifest) || manifest.length === 0 ||
    plan.some(({ name, version }) => !manifest.some(
      (allowed) => allowed.name === name && allowed.version === version,
    ))) {
    throw new Error("The current publish plan includes a package version outside the pinned release manifest.");
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [command, path] = process.argv.slice(2);
  const plan = readPlan(path);
  if (command === "select") {
    const { before, forced } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
    console.log(JSON.stringify(selectStableManifest(plan, {
      before, forced, head: process.env.GITHUB_SHA, ref: process.env.GITHUB_REF,
    })));
  } else if (command === "verify") {
    verifyStableManifest(plan, JSON.parse(process.env.RELEASE_MANIFEST));
  } else {
    throw new Error("Use select or verify.");
  }
}

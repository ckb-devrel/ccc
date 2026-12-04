import { ccc } from "@ckb-ccc/ccc";
import assert from "node:assert/strict";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

assert.ok(ccc, "CCC package should be imported successfully in ESM");
assert.strictEqual(
  import.meta.resolve("@ckb-ccc/ccc"),
  pathToFileURL(
    path.join(
      path.dirname(fileURLToPath(import.meta.url)),
      "../../ccc/dist/index.js",
    ),
  ).href,
  "CCC package should be imported from dist in ESM",
);
console.log("ESM require test passed");

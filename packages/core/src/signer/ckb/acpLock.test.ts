import { describe, expect, it } from "vitest";
import { Script } from "../../ckb/index.js";
import { matchesSignerAcpLock } from "./acpLock.js";

describe("ACP argument layout", () => {
  // Synthetic scripts, with no network or transaction operations.
  const owner = Script.from({
    codeHash: `0x${"aa".repeat(32)}`,
    hashType: "type",
    args: `0x${"bb".repeat(20)}`,
  });

  it.each([
    [19, false],
    [20, true],
    [21, true],
    [22, true],
    [23, false],
  ])("recognizes %i-byte argument fields: %s", (length, expected) => {
    const lock = Script.from({
      codeHash: owner.codeHash,
      hashType: owner.hashType,
      args: `0x${"bb".repeat(length)}`,
    });
    expect(matchesSignerAcpLock(lock, owner)).toBe(expected);
  });
});

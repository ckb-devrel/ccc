import { describe, expect, it, vi } from "vitest";
import { Cell, Script, Transaction } from "../../ckb/index.js";
import {
  ClientIndexerSearchKey,
  ClientPublicTestnet,
  KnownScript,
} from "../../client/index.js";
import { SignerCkbPrivateKey } from "./signerCkbPrivateKey.js";

const offlineTransport = {
  request: async () => {
    throw new Error("Unexpected Client request");
  },
};

const txHash = `0x${"11".repeat(32)}`;

function cell(lock: Script, index: number): Cell {
  return Cell.from({
    outPoint: { txHash, index },
    cellOutput: { capacity: 100_0000_0000n, lock },
    outputData: "0x",
  });
}

async function setup() {
  const client = ClientPublicTestnet.new({ transport: offlineTransport });
  const signer = new SignerCkbPrivateKey(client, `0x${"11".repeat(32)}`);
  const secp = (await signer.getAddressObjSecp256k1()).script;
  const acp = await Script.fromKnownScript(
    client,
    KnownScript.AnyoneCanPay,
    secp.args,
  );
  const variants = ["", "01", "0102"].map((suffix) =>
    Script.from({
      codeHash: acp.codeHash,
      hashType: acp.hashType,
      args: acp.args + suffix,
    }),
  );
  const otherOwner = Script.from({
    codeHash: acp.codeHash,
    hashType: acp.hashType,
    args: `0x${"22".repeat(20)}`,
  });
  return { client, signer, secp, acp, variants, otherOwner };
}

describe("SignerCkbPublicKey ACP locks", () => {
  it("filters search results before the discovery limit and retains supported variants", async () => {
    const { client, signer, acp, secp, variants, otherOwner } = await setup();
    const locks = [...Array<Script>(11).fill(otherOwner), ...variants];
    const page = vi
      .spyOn(client, "findCellsPaged")
      .mockResolvedValue({ cells: locks.map(cell), lastCursor: "0x" });

    expect((await signer.getAddressObjs()).map(({ script }) => script)).toEqual(
      [secp, ...variants],
    );
    expect(page).toHaveBeenCalledExactlyOnceWith(
      ClientIndexerSearchKey.from({
        script: acp,
        scriptType: "lock",
        scriptSearchMode: "prefix",
        withData: false,
      }),
      "asc",
      100,
    );
  });

  it("does not fetch another page beyond the ACP discovery budget", async () => {
    const { client, signer, secp, otherOwner, acp } = await setup();
    const page = vi
      .spyOn(client, "findCellsPaged")
      .mockResolvedValueOnce({
        cells: Array<Script>(100).fill(otherOwner).map(cell),
        lastCursor: "0x01",
      })
      .mockResolvedValueOnce({ cells: [cell(acp, 100)], lastCursor: "0x02" });

    expect((await signer.getAddressObjs()).map(({ script }) => script)).toEqual(
      [secp],
    );
    expect(page).toHaveBeenCalledTimes(1);
  });

  it("charges cache results against the same budget as RPC results", async () => {
    const { client, signer, secp, acp } = await setup();
    vi.spyOn(client.cache, "findCells").mockImplementation(async function* () {
      yield cell(acp, 0);
    });
    const page = vi
      .spyOn(client, "findCellsPaged")
      .mockResolvedValue({ cells: [cell(acp, 0)], lastCursor: "0x" });

    expect((await signer.getAddressObjs()).map(({ script }) => script)).toEqual(
      [secp, acp],
    );
    expect(page).toHaveBeenCalledExactlyOnceWith(
      expect.any(ClientIndexerSearchKey),
      "asc",
      99,
    );
  });

  it("classifies supported ACP variants and ignores unrelated locks", async () => {
    const { client, signer, secp, acp, variants, otherOwner } = await setup();
    const differentHashType = Script.from({
      codeHash: acp.codeHash,
      hashType: "data",
      args: acp.args,
    });
    const tx = Transaction.default();
    for (const [index, lock] of [
      secp,
      ...variants,
      otherOwner,
      differentHashType,
    ].entries()) {
      const { outPoint, cellOutput, outputData } = cell(lock, index);
      tx.addInput({ previousOutput: outPoint, cellOutput, outputData });
    }
    const secpDeps = (
      await client.getKnownScript(KnownScript.Secp256k1Blake160)
    ).cellDeps;
    const acpDeps = (await client.getKnownScript(KnownScript.AnyoneCanPay))
      .cellDeps;
    expect(await signer.getRelatedScripts(tx)).toEqual([
      { script: secp, cellDeps: secpDeps },
      ...variants.map((script) => ({ script, cellDeps: acpDeps })),
    ]);
  });
});

import { ccc } from "@ckb-ccc/ccc";
import assert from "node:assert/strict";
import { test } from "node:test";

const offlineTransport = {
  request: async () => {
    throw new Error("Unexpected Client request");
  },
};

const secpLock = ccc.Script.from({
  codeHash: `0x${"11".repeat(32)}`,
  hashType: "type",
  args: "0x01",
});
const joyIdLock = ccc.Script.from({
  codeHash: `0x${"22".repeat(32)}`,
  hashType: "type",
  args: "0x02",
});
const secpDep = ccc.CellDep.from({
  depType: "depGroup",
  outPoint: { txHash: `0x${"33".repeat(32)}`, index: 0 },
});
const joyIdDep = ccc.CellDep.from({
  depType: "code",
  outPoint: { txHash: `0x${"44".repeat(32)}`, index: 0 },
});
const client = ccc.ClientPublicTestnet.new({
  transport: offlineTransport,
  scripts: {
    [ccc.KnownScript.Secp256k1Blake160]: {
      ...secpLock,
      cellDeps: [{ cellDep: secpDep }],
    },
    [ccc.KnownScript.JoyId]: {
      ...joyIdLock,
      cellDeps: [{ cellDep: joyIdDep }],
    },
  },
});

function txWithLock(lock: ccc.Script) {
  return ccc.Transaction.from({
    inputs: [
      {
        previousOutput: { txHash: `0x${"55".repeat(32)}`, index: 0 },
        cellOutput: { capacity: ccc.fixedPointFrom(100), lock },
        outputData: "0x",
      },
    ],
  });
}

for (const { name, signer, lock, dep, otherLock, witnessBytes } of [
  {
    name: "JoyID",
    signer: new ccc.JoyId.CkbSigner(client, "test", ""),
    lock: joyIdLock,
    dep: joyIdDep,
    otherLock: secpLock,
    witnessBytes: 1000,
  },
  {
    name: "Rei",
    signer: new ccc.Rei.ReiSigner(
      client,
      {} as ConstructorParameters<typeof ccc.Rei.ReiSigner>[1],
    ),
    lock: secpLock,
    dep: secpDep,
    otherLock: joyIdLock,
    witnessBytes: 65,
  },
  {
    name: "UTXO Global",
    signer: new ccc.UtxoGlobal.SignerCkb(
      client,
      {} as ConstructorParameters<typeof ccc.UtxoGlobal.SignerCkb>[1],
    ),
    lock: secpLock,
    dep: secpDep,
    otherLock: joyIdLock,
    witnessBytes: 65,
  },
]) {
  signer.getAddressObj = async () => ccc.Address.fromScript(lock, client);

  test(`${name} prepares dependencies by script ID and witnesses by full lock`, async () => {
    for (const inputLock of [
      otherLock,
      ccc.Script.from({ ...lock, hashType: "data" }),
    ]) {
      const unrelated = txWithLock(inputLock);
      const before = unrelated.toBytes();
      assert.deepEqual(
        (await signer.prepareTransaction(unrelated)).toBytes(),
        before,
      );
    }

    const otherAccount = await signer.prepareTransaction(
      txWithLock(ccc.Script.from({ ...lock, args: "0xff" })),
    );
    assert.deepEqual(otherAccount.cellDeps, [dep]);
    assert.deepEqual(otherAccount.witnesses, []);

    const ownInput = await signer.prepareTransaction(txWithLock(lock));
    assert.deepEqual(ownInput.cellDeps, [dep]);
    assert.equal(
      ownInput.getWitnessArgs(0)?.lock,
      `0x${"00".repeat(witnessBytes)}`,
    );
  });
}

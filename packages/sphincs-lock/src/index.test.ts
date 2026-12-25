import {
  Bytes,
  bytesFrom,
  type BytesLike,
  Cell,
  type Client,
  ClientJsonRpc,
  ClientPublicMainnet,
  ClientPublicTestnet,
  ClientTransactionResponse,
  hexFrom,
  KnownScript,
  Script,
  Transaction,
  type TransactionLike,
  WitnessArgs,
} from "@ckb-ccc/core";
import {
  slh_dsa_sha2_128f,
  slh_dsa_sha2_256f,
  slh_dsa_shake_192f,
} from "@noble/post-quantum/slh-dsa.js";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import * as entry from "./index.js";
import { PARAMETER_SETS } from "./slhDsa.js";

const { sphincsLock } = entry;
const { SignerPrivateKey, SignerPublicKey } = sphincsLock;

it("exposes short signer names only through the package namespace", () => {
  expect(Object.keys(entry)).toEqual(["sphincsLock"]);
  expect(Object.keys(sphincsLock).sort()).toEqual([
    "SignerPrivateKey",
    "SignerPublicKey",
  ]);
});

class FixtureSigner extends SignerPublicKey {
  constructor(
    client: Client,
    {
      signDigest,
      ...options
    }: entry.sphincsLock.SignerPublicKeyOptions & {
      signDigest?: (digest: Bytes) => BytesLike | Promise<BytesLike>;
    },
  ) {
    super(client, options);
    this.signer = signDigest;
  }

  private readonly signer?: (digest: Bytes) => BytesLike | Promise<BytesLike>;

  protected override signDigest(digest: Bytes): BytesLike | Promise<BytesLike> {
    return this.signer ? this.signer(digest) : super.signDigest(digest);
  }
}

const publicKey = Bytes.from({ length: 32 }, (_, i) => i);
const signature = new Bytes(7856).fill(0x5a);
const otherLock = Script.from({
  codeHash: "0x" + "7f".repeat(32),
  hashType: "type",
  args: "0x" + "dd".repeat(20),
});
const typeScript = Script.from({
  codeHash: "0x" + "2a".repeat(32),
  hashType: "type",
  args: "0x0d0f",
});

function outPoint(i: string) {
  return { txHash: "0x" + i.repeat(32), index: 0 };
}

function previousCell(
  i: string,
  output: NonNullable<TransactionLike["outputs"]>[number],
  data: string,
) {
  const transaction = Transaction.from({
    inputs: [{ outPoint: outPoint(i) }],
    outputs: [output],
    outputsData: [data],
  });
  const outPointOfCell = { txHash: transaction.hash(), index: 0 };
  return {
    response: ClientTransactionResponse.from({
      transaction,
      status: "committed",
    }),
    input: {
      outPoint: outPointOfCell,
      cellOutput: transaction.outputs[0],
      outputData: data,
    },
  };
}

async function fixture(presentEmptyOutputType = true) {
  const signDigest = vi.fn((_digest: Bytes) => signature);
  const client = new ClientPublicTestnet();
  const signer = new FixtureSigner(client, {
    parameterSet: "sha2-128s",
    publicKey,
    signDigest,
  });
  const [{ script: lock }] = await signer.getAddressObjs();
  const previous = [
    previousCell("01", { capacity: 100_00000000n, lock: otherLock }, "0x77"),
    previousCell(
      "02",
      { capacity: 120_00000000n, lock, type: typeScript },
      "0x123456",
    ),
    previousCell("03", { capacity: 100_00000000n, lock }, "0x"),
  ];
  const rpc = vi
    .spyOn(client, "getTransactionNoCache")
    .mockImplementation(
      async (hash) =>
        previous.find(({ input }) => input.outPoint.txHash === hash)?.response,
    );
  return {
    client,
    lock,
    rpc,
    signDigest,
    signer,
    previous,
    tx: Transaction.from({
      inputs: previous.map(({ input }) => input),
      outputs: [
        { capacity: 99_99980000n, lock: otherLock },
        { capacity: 220_00000000n, lock },
      ],
      witnesses: [
        "0xdeadbeef",
        WitnessArgs.from({
          inputType: "0x42",
          outputType: presentEmptyOutputType ? "0x" : undefined,
        }).toBytes(),
        "0xeeff",
        "0xaabb",
      ],
    }),
  };
}

describe("SLH-DSA-SHA2-128s CKB lock", () => {
  it("selects the registered mainnet deployment and validates the public key", async () => {
    const client = new ClientPublicMainnet();
    const signer = new FixtureSigner(client, {
      parameterSet: "sha2-128s",
      publicKey,
    });
    const mainnet = await signer.getAddressObjs();
    const deployment = await client.getKnownScript(KnownScript.Sphincs);
    expect(mainnet).toHaveLength(1);
    expect(mainnet[0].toString()).toMatch(/^ckb1/);
    expect(mainnet[0].script).toMatchObject({
      codeHash: deployment.codeHash,
      hashType: "type",
      // Independent Python hashlib BLAKE2b-256 vector over the prefix and bytes 0..31.
      args: "0x6d67c3add6d2fec27bedb0383a97abf7d0ed4084af15f85200c4e362d4201134",
    });
    expect(
      () =>
        new FixtureSigner(client, {
          parameterSet: "sha2-128s",
          publicKey: new Bytes(33),
        }),
    ).toThrow("32 bytes");
  });

  it("derives exactly one address from the registered Pudge data2 deployment", async () => {
    const client = new ClientPublicTestnet();
    const signer = new FixtureSigner(client, {
      parameterSet: "sha2-128s",
      publicKey,
    });
    const addresses = await signer.getAddressObjs();
    const deployment = await client.getKnownScript(KnownScript.Sphincs);
    expect(addresses).toHaveLength(1);
    const [data2] = addresses;
    expect(data2.script).toMatchObject({
      codeHash: deployment.codeHash,
      hashType: "data2",
    });
    expect(data2.toString()).toMatch(/^ckt1/);
    expect(await signer.getRecommendedAddress()).toBe(data2.toString());
    const restored = new FixtureSigner(client, {
      parameterSet: "sha2-128s",
      publicKey: hexFrom(publicKey),
    });
    expect(await restored.getAddresses()).toEqual([data2.toString()]);
  });

  it("uses the registered script on a custom client instead of inferring from its prefix", async () => {
    class LocalClient extends ClientJsonRpc {
      get addressPrefix() {
        return "ckt";
      }
    }
    const empty = new LocalClient("http://127.0.0.1:8114");
    await expect(
      new FixtureSigner(empty, {
        parameterSet: "sha2-128s",
        publicKey,
      }).getAddressObjs(),
    ).rejects.toThrow("No script information was found for Sphincs");
    const client = new LocalClient("http://127.0.0.1:8114", {
      scripts: {
        [KnownScript.Sphincs]: {
          codeHash: otherLock.codeHash,
          hashType: "data2",
          cellDeps: [
            { cellDep: { outPoint: outPoint("fb"), depType: "code" } },
          ],
        },
      },
    });
    const signer = new FixtureSigner(client, {
      parameterSet: "sha2-128s",
      publicKey,
    });
    const [address] = await signer.getAddressObjs();
    expect(await signer.getAddresses()).toHaveLength(1);
    expect(address.script).toMatchObject({
      codeHash: otherLock.codeHash,
      hashType: "data2",
    });
    const previous = previousCell(
      "fc",
      { capacity: 100_00000000n, lock: address.script },
      "0x",
    );
    vi.spyOn(client, "getTransactionNoCache").mockResolvedValue(
      previous.response,
    );
    const prepared = await signer.prepareTransaction({
      inputs: [previous.input],
    });
    expect(prepared.cellDeps).toHaveLength(1);
    expect(prepared.cellDeps[0].outPoint.txHash).toBe(outPoint("fb").txHash);
  });

  it("rejects a custom deployment on VM versions older than VM2", async () => {
    const client = new ClientPublicTestnet({
      scripts: {
        [KnownScript.Sphincs]: {
          codeHash: otherLock.codeHash,
          hashType: "data1",
          cellDeps: [
            { cellDep: { outPoint: outPoint("fb"), depType: "code" } },
          ],
        },
      },
    });
    const signer = new FixtureSigner(client, {
      parameterSet: "sha2-128s",
      publicKey,
    });
    await expect(signer.getAddressObjs()).rejects.toThrow(
      'SPHINCS+ requires a "data2" or "type" deployment',
    );
  });

  it("sizes the first witness and sends change to the registered data2 lock", async () => {
    const client = new ClientPublicTestnet();
    const signer = new FixtureSigner(client, {
      parameterSet: "sha2-128s",
      publicKey,
      signDigest: () => signature,
    });
    const [{ script: data2 }] = await signer.getAddressObjs();
    const previous = Transaction.from({
      inputs: [{ outPoint: outPoint("99") }],
      outputs: [data2, data2].map((lock) => ({
        capacity: 100_00000000n,
        lock,
      })),
    });
    const rpc = vi.spyOn(client, "getTransactionNoCache").mockResolvedValue(
      ClientTransactionResponse.from({
        transaction: previous,
        status: "committed",
      }),
    );
    const tx = Transaction.from({
      inputs: previous.outputs.map((cellOutput, i) => ({
        outPoint: { txHash: previous.hash(), index: i },
        cellOutput,
        outputData: "0x",
      })),
      outputs: [{ capacity: 100_00000000n, lock: otherLock }],
    });
    const feeRate = 1_234n;
    await tx.completeFeeBy(signer, feeRate, undefined, {
      shouldAddInputs: false,
    });
    expect(rpc).not.toHaveBeenCalled();
    expect(tx.outputs).toHaveLength(2);
    expect(tx.outputs[1].lock.eq(data2)).toBe(true);
    expect(tx.witnesses).toHaveLength(1);
    expect(tx.cellDeps).toHaveLength(1);
    expect(bytesFrom(tx.getWitnessArgsUnsafe(0)!.lock!).length).toBe(7893);
    const signed = await signer.signOnlyTransaction(tx);
    expect(signed.toBytes().length).toBe(tx.toBytes().length);
    expect(await signed.getFee(client)).toBe(signed.estimateFee(feeRate));
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each([
    [
      true,
      "0x6126e8c3a4f8e61fe291d101762224a9d2a7cf72b52d55e3273be213539d6283",
    ],
    [
      false,
      "0x3a718b65d1fe77899a32072483f1efc14196045b2627bbd72e302eae3be52e98",
    ],
  ])(
    "composes and signs a non-leading group (empty output type: %s)",
    async (present, expected) => {
      // Oracle: independent Molecule encoding and Python hashlib.blake2b,
      // following the upstream Rust CKB_TX_MESSAGE_ALL serialization.
      const { client, rpc, signer, signDigest, tx } = await fixture(present);
      const prepared = await signer.prepareTransaction(tx);
      expect(signDigest).not.toHaveBeenCalled();
      expect(prepared.hash()).toBe(
        "0xaa9ebc53288078c859e932d4ee9b25e9e7922a7b20b3fff165f6ac0227257653",
      );
      expect(tx.cellDeps).toHaveLength(0);
      expect(prepared.cellDeps).toHaveLength(1);
      const deployment = await client.getKnownScript(KnownScript.Sphincs);
      expect(prepared.cellDeps[0].eq(deployment.cellDeps[0].cellDep)).toBe(
        true,
      );
      const prefix = "0x8001010163" + hexFrom(publicKey).slice(2);
      expect(prepared.getWitnessArgsUnsafe(1)?.lock).toBe(
        prefix + "00".repeat(7856),
      );
      const signed = await signer.signOnlyTransaction(prepared);
      expect(signDigest).toHaveBeenCalledExactlyOnceWith(bytesFrom(expected));
      expect(signed.hash()).toBe(prepared.hash());
      expect(signed.estimateFee(1_000n)).toBe(prepared.estimateFee(1_000n));
      expect(signed.getWitnessArgsUnsafe(1)).toMatchObject({
        lock: prefix + "5a".repeat(7856),
        inputType: "0x42",
        outputType: present ? "0x" : undefined,
      });
      expect(signed.witnesses[0]).toBe(tx.witnesses[0]);
      expect(signed.witnesses.slice(2)).toEqual(tx.witnesses.slice(2));
      expect((await signer.prepareTransaction(prepared)).toBytes()).toEqual(
        prepared.toBytes(),
      );
      expect(rpc).not.toHaveBeenCalled();
    },
  );

  it("fetches only the input whose indexer data was omitted", async () => {
    const { client, lock, previous, rpc, signer, signDigest, tx } =
      await fixture();
    const indexedCell = Cell.from({ ...previous[1].input, outputData: "0x" });
    vi.spyOn(client, "findCellsPagedNoCache")
      .mockResolvedValueOnce({
        cells: [indexedCell],
        lastCursor: "",
      })
      .mockResolvedValue({ cells: [], lastCursor: "" });
    const collected: Cell[] = [];
    for await (const cell of client.findCellsByLock(lock, undefined, false)) {
      collected.push(cell);
    }
    expect(collected).toHaveLength(1);
    const [withoutData] = collected;
    await client.cache.recordCells(withoutData);
    expect((await client.getCell(withoutData.outPoint))?.outputData).toBe("0x");
    tx.inputs[1].outputData = undefined;

    const prepared = await signer.prepareTransaction(tx);
    expect(tx.inputs[1].outputData).toBeUndefined();
    expect(prepared.inputs[1].outputData).toBe("0x123456");
    expect(rpc).toHaveBeenCalledExactlyOnceWith(withoutData.outPoint.txHash);
    await signer.signOnlyTransaction(prepared);
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(signDigest).toHaveBeenCalledExactlyOnceWith(
      bytesFrom(
        "0x6126e8c3a4f8e61fe291d101762224a9d2a7cf72b52d55e3273be213539d6283",
      ),
    );
  });

  it("does not sign when a previous output cannot be resolved", async () => {
    const { rpc, signer, signDigest, tx } = await fixture();
    tx.inputs[1].outputData = undefined;
    rpc.mockResolvedValue(undefined);
    await expect(signer.signTransaction(tx)).rejects.toThrow(
      "Unable to resolve SPHINCS+ input",
    );
    expect(signDigest).not.toHaveBeenCalled();
  });

  it("does not use incomplete input data from a different previous transaction", async () => {
    const { previous, rpc, signer, signDigest, tx } = await fixture();
    tx.inputs[1].outputData = undefined;
    rpc.mockResolvedValue(previous[0].response);

    await expect(signer.signTransaction(tx)).rejects.toThrow(
      "Unable to resolve SPHINCS+ input",
    );
    expect(signDigest).not.toHaveBeenCalled();
  });

  it("estimates fees with a single placeholder for multiple inputs and change", async () => {
    const { signer, lock, rpc, signDigest } = await fixture();
    const previous = ["01", "02"].map((i) =>
      previousCell(i, { capacity: 100_00000000n, lock }, "0x"),
    );
    rpc.mockImplementation(
      async (hash) =>
        previous.find(({ input }) => input.outPoint.txHash === hash)?.response,
    );
    const tx = Transaction.from({
      inputs: previous.map(({ input }) => input),
      outputs: [{ capacity: 100_00000000n, lock: otherLock }],
    });
    await tx.completeFeeBy(signer, 1_000n, undefined, {
      shouldAddInputs: false,
    });
    expect(signDigest).not.toHaveBeenCalled();
    expect(tx.outputs).toHaveLength(2);
    expect(
      tx.outputs[1].lock.eq((await signer.getRecommendedAddressObj()).script),
    ).toBe(true);
    expect(tx.estimateFee(1_000n)).toBeGreaterThan(7_893n);
    expect(
      200_00000000n - tx.outputs[0].capacity - tx.outputs[1].capacity,
    ).toBe(tx.estimateFee(1_000n));
    expect((await signer.signOnlyTransaction(tx)).toBytes().length).toBe(
      tx.toBytes().length,
    );
  });

  it("does not prepare or sign a transaction with no matching group", async () => {
    const { signer, tx, signDigest } = await fixture();
    tx.inputs.splice(1);
    const signed = await signer.signTransaction(tx);
    expect(signDigest).not.toHaveBeenCalled();
    expect(signed.toBytes()).toEqual(tx.toBytes());
  });

  it("skips RPC for an unrelated group with attached locks", async () => {
    const { rpc, signer, tx, signDigest } = await fixture();
    tx.inputs.splice(1);
    rpc.mockResolvedValue(undefined);

    expect((await signer.prepareTransaction(tx)).toBytes()).toEqual(
      tx.toBytes(),
    );
    expect((await signer.signOnlyTransaction(tx)).toBytes()).toEqual(
      tx.toBytes(),
    );
    expect(rpc).not.toHaveBeenCalled();
    expect(signDigest).not.toHaveBeenCalled();
  });

  it("still resolves an input without an attached lock", async () => {
    const { rpc, signer, tx, signDigest } = await fixture();
    tx.inputs[1].cellOutput = undefined;
    tx.inputs.splice(2);
    const prepared = await signer.prepareTransaction(tx);
    expect(prepared.cellDeps.length).toBeGreaterThan(0);
    expect(rpc).toHaveBeenCalledWith(tx.inputs[1].previousOutput.txHash);
    expect(signDigest).not.toHaveBeenCalled();
  });

  it("fails closed if the transaction or signing backend is not ready", async () => {
    const { client, signer, tx, signDigest } = await fixture();
    await expect(signer.signOnlyTransaction(tx)).rejects.toThrow("Prepare");
    expect(signDigest).not.toHaveBeenCalled();
    const watchOnly = new SignerPublicKey(client, {
      parameterSet: "sha2-128s",
      publicKey,
    });
    const prepared = await watchOnly.prepareTransaction(tx);
    await expect(watchOnly.signOnlyTransaction(prepared)).rejects.toThrow(
      "No SPHINCS+ signing backend",
    );
    signDigest.mockReturnValueOnce(new Bytes(20));
    await expect(signer.signOnlyTransaction(prepared)).rejects.toThrow(
      "7,856 bytes",
    );
  });
});

describe("SLH-DSA parameter set support", () => {
  // Independent vectors: Nervos docs' witness prefix / FIPS 205 Table 2
  // sizes and Python hashlib.blake2b-256 prefix + public key (bytes 0..n-1).
  const vectors = [
    [
      "sha2-128f",
      "61",
      32,
      17088,
      "0xe7fa12fcbe1cd150f3ad549e155319a7bbf48d4b7b154cc903e4531f7c277585",
    ],
    [
      "sha2-128s",
      "63",
      32,
      7856,
      "0x6d67c3add6d2fec27bedb0383a97abf7d0ed4084af15f85200c4e362d4201134",
    ],
    [
      "sha2-192f",
      "65",
      48,
      35664,
      "0x9056cb4f7e66c379a9488016957f1f10ab77858253dc8c2cd602888e490103f8",
    ],
    [
      "sha2-192s",
      "67",
      48,
      16224,
      "0x27aab9918416ce1cef94fce2d4e14b44287d2574a011b29aba9ee73879fba45d",
    ],
    [
      "sha2-256f",
      "69",
      64,
      49856,
      "0xb4a435e165bb98f97b3e9c0d90fcaf4980f960986ad4209340f622d4c6679a2d",
    ],
    [
      "sha2-256s",
      "6b",
      64,
      29792,
      "0xa3b7bde9d9492cbdd4e88db972d978428280819a8f6b1076fae7856243f65363",
    ],
    [
      "shake-128f",
      "6d",
      32,
      17088,
      "0xcd6a803112a812080a11e619c2f4d0fcbf264a5e9e8953405d26f1fa982ab47d",
    ],
    [
      "shake-128s",
      "6f",
      32,
      7856,
      "0x66ca619806110abb7c5bb5d9e0f4f096376c01fde3e8852d0e6a207a391d776f",
    ],
    [
      "shake-192f",
      "71",
      48,
      35664,
      "0x888b47979025d7b19bbc09838bef22f6aaf1a5a1b0ae32de2e23e1c1438353da",
    ],
    [
      "shake-192s",
      "73",
      48,
      16224,
      "0x4edbff46653b7ec8d09f922266c5e1dd4d8053d77bd1c902e7118fafd1d85920",
    ],
    [
      "shake-256f",
      "75",
      64,
      49856,
      "0xad0c202c273ce68befeddd77d6d9e2c4ee6ae6a719c384c0f0751178e47e6a1b",
    ],
    [
      "shake-256s",
      "77",
      64,
      29792,
      "0xb17b65903524537062df2a174edac5d8c8f85e72783e9c4a321d4c1dce182cf1",
    ],
  ] as const;

  it.each(vectors)(
    "derives and signs a %s single-key group",
    async (
      parameterSet,
      witnessFlag,
      publicKeySize,
      signatureSize,
      expectedArgs,
    ) => {
      const client = new ClientPublicTestnet();
      const publicKey = Bytes.from({ length: publicKeySize }, (_, i) => i);
      const signature = new Bytes(signatureSize).fill(0xc3);
      const signDigest = vi.fn((_digest: Bytes) => signature);
      const signer = new FixtureSigner(client, {
        parameterSet,
        publicKey,
        signDigest,
      });
      const [data2] = await signer.getAddressObjs();
      expect(data2.script).toMatchObject({
        args: expectedArgs,
        hashType: "data2",
      });
      expect(
        () =>
          new FixtureSigner(client, {
            parameterSet,
            publicKey: new Bytes(publicKeySize - 1),
          }),
      ).toThrow(`${publicKeySize} bytes`);
      const previous = previousCell(
        "19",
        { capacity: 100_00000000n, lock: data2.script },
        "0x1234",
      );
      vi.spyOn(client, "getTransactionNoCache").mockResolvedValue(
        previous.response,
      );
      const tx = await signer.prepareTransaction({
        inputs: [previous.input],
        outputs: [{ capacity: 99_00000000n, lock: data2.script }],
      });
      const prefix = "0x80010101" + witnessFlag + hexFrom(publicKey).slice(2);
      expect(tx.getWitnessArgsUnsafe(0)?.lock).toBe(
        prefix + "00".repeat(signatureSize),
      );
      const signed = await signer.signOnlyTransaction(tx);
      expect(signDigest).toHaveBeenCalledExactlyOnceWith(expect.any(Bytes));
      expect(signDigest.mock.calls[0][0]).toHaveLength(32);
      expect(signed.getWitnessArgsUnsafe(0)?.lock).toBe(
        prefix + "c3".repeat(signatureSize),
      );
      expect(signed.toBytes()).toHaveLength(tx.toBytes().length);
    },
  );

  it("requires exactly one explicit, supported parameter set", () => {
    const client = new ClientPublicTestnet();
    expect(() => {
      Reflect.construct(SignerPublicKey, [client, { publicKey }]);
    }).toThrow("Specify an SLH-DSA parameter set");
    for (const parameterSet of ["sha2-128", ["sha2-128s"], "toString"]) {
      expect(() => {
        Reflect.construct(SignerPublicKey, [
          client,
          { publicKey, parameterSet },
        ]);
      }).toThrow("Unsupported SLH-DSA parameter set");
    }
  });

  it("does not prepare or sign a same-length key's other parameter set", async () => {
    const client = new ClientPublicTestnet();
    const signDigest = vi.fn((_digest: Bytes) => signature);
    const sha2 = new FixtureSigner(client, {
      publicKey,
      parameterSet: "sha2-128s",
      signDigest,
    });
    const shake = new FixtureSigner(client, {
      publicKey,
      parameterSet: "shake-128s",
    });
    const shakeAddress = await shake.getRecommendedAddressObj();
    expect(shakeAddress.script.hashType).toBe("data2");
    expect(shakeAddress.script.args).not.toBe(
      (await sha2.getRecommendedAddressObj()).script.args,
    );
    const previous = previousCell(
      "21",
      { capacity: 100_00000000n, lock: shakeAddress.script },
      "0x",
    );
    vi.spyOn(client, "getTransactionNoCache").mockResolvedValue(
      previous.response,
    );
    const tx = Transaction.from({ inputs: [previous.input] });
    expect((await sha2.signTransaction(tx)).toBytes()).toEqual(tx.toBytes());
    expect(signDigest).not.toHaveBeenCalled();
  });
});

describe("SPHINCS+ local private-key signer", () => {
  it.each([
    ["sha2-128f", slh_dsa_sha2_128f, 64],
    ["shake-192f", slh_dsa_shake_192f, 96],
    ["sha2-256f", slh_dsa_sha2_256f, 128],
  ] as const)(
    "uses an expanded %s private key and signs the transaction digest",
    async (parameterSet, algorithm, privateKeySize) => {
      const client = new ClientPublicTestnet();
      const { publicKey, secretKey } = algorithm.keygen(
        new Bytes((privateKeySize * 3) / 4).fill(7),
      );
      class RecordingSigner extends SignerPrivateKey {
        digest?: Bytes;

        protected override signDigest(digest: Bytes): Bytes {
          this.digest = digest.slice();
          return super.signDigest(digest);
        }
      }
      const signer = new RecordingSigner(client, {
        parameterSet,
        privateKey: secretKey,
      });
      // Signer owns independent bytes and does not expose a serialized private key.
      secretKey.fill(0);
      expect(signer).toBeInstanceOf(SignerPublicKey);
      expect(Object.hasOwn(signer, "privateKey")).toBe(false);
      expect({ ...signer }).not.toHaveProperty("signWithPrivateKey");
      expect(
        Object.values(signer).some((value) => ArrayBuffer.isView(value)),
      ).toBe(false);
      expect(signer.publicKey).toBe(hexFrom(publicKey));
      const watchOnly = new SignerPublicKey(client, {
        parameterSet,
        publicKey,
      });
      expect(await signer.getAddresses()).toEqual(
        await watchOnly.getAddresses(),
      );
      expect(
        () =>
          new SignerPrivateKey(client, {
            parameterSet,
            privateKey: new Bytes((privateKeySize * 3) / 4),
          }),
      ).toThrow(`${privateKeySize} bytes`);
      const { script: lock } = await signer.getRecommendedAddressObj();
      const previous = previousCell(
        "20",
        { capacity: 100_00000000n, lock },
        "0x1234",
      );
      vi.spyOn(client, "getTransactionNoCache").mockResolvedValue(
        previous.response,
      );
      const prepared = await watchOnly.prepareTransaction({
        inputs: [previous.input],
        outputs: [{ capacity: 99_00000000n, lock }],
      });
      await expect(watchOnly.signOnlyTransaction(prepared)).rejects.toThrow(
        "No SPHINCS+ signing backend",
      );
      const signed = await signer.signOnlyTransaction(prepared);
      const witness = bytesFrom(signed.getWitnessArgsUnsafe(0)?.lock ?? "0x");
      expect(signer.digest).toHaveLength(32);
      expect(
        algorithm.verify(
          witness.slice(5 + publicKey.length),
          signer.digest!,
          publicKey,
        ),
      ).toBe(true);
      expect(signed.toBytes()).toHaveLength(prepared.toBytes().length);
    },
  );

  it("does not include malformed private-key input in the error message", () => {
    const client = new ClientPublicTestnet();
    expect(
      () =>
        new SignerPrivateKey(client, {
          parameterSet: "sha2-128s",
          privateKey: [256],
        }),
    ).toThrow(/^Invalid SLH-DSA private key bytes$/);
  });
});

describe("SPHINCS+ local private-key signer disposal", () => {
  const parameterSet = "sha2-128f";

  // Records the signer-owned key passed to Noble, which is otherwise private.
  function spySign() {
    const parameters = PARAMETER_SETS[parameterSet];
    const { algorithm } = parameters;
    const sign = vi.fn(algorithm.sign);
    parameters.algorithm = { ...algorithm, sign };
    onTestFinished(() => {
      parameters.algorithm = algorithm;
    });
    return sign;
  }

  async function disposalFixture() {
    const sign = spySign();
    const client = new ClientPublicTestnet();
    const { secretKey } = slh_dsa_sha2_128f.keygen(new Bytes(48).fill(7));
    const signer = new SignerPrivateKey(client, {
      parameterSet,
      privateKey: secretKey,
    });
    const { script: lock } = await signer.getRecommendedAddressObj();
    const { input } = previousCell(
      "22",
      { capacity: 100_00000000n, lock },
      "0x",
    );
    const prepared = await signer.prepareTransaction({
      inputs: [input],
      outputs: [{ capacity: 99_00000000n, lock }],
    });
    return { client, prepared, secretKey, sign, signer };
  }

  it("zeroes only the signer-owned key and can be repeated", async () => {
    const { client, prepared, secretKey, sign, signer } =
      await disposalFixture();
    const original = secretKey.slice();
    await signer.signOnlyTransaction(prepared);
    const ownedKey = sign.mock.calls[0][1];
    expect(ownedKey).toEqual(original);
    expect(ownedKey.buffer).not.toBe(secretKey.buffer);

    expect(signer.dispose()).toBeUndefined();
    expect(ownedKey).toEqual(new Bytes(original.length));
    expect(() => signer.dispose()).not.toThrow();
    expect(secretKey).toEqual(original);

    const another = new SignerPrivateKey(client, {
      parameterSet,
      privateKey: secretKey,
    });
    await expect(another.signOnlyTransaction(prepared)).resolves.toBeInstanceOf(
      Transaction,
    );
  });

  it("does not clear an ArrayBuffer supplied by the caller", async () => {
    const { client, secretKey } = await disposalFixture();
    const { buffer } = secretKey.slice();
    new SignerPrivateKey(client, {
      parameterSet,
      privateKey: buffer,
    }).dispose();
    expect(new Bytes(buffer)).toEqual(secretKey);
  });

  it("rejects signing after disposal, even after reconnecting", async () => {
    const { prepared, sign, signer } = await disposalFixture();
    const address = await signer.getRecommendedAddress();
    signer.dispose();
    await expect(signer.signOnlyTransaction(prepared)).rejects.toThrow(
      "signer is disposed",
    );
    await signer.disconnect();
    await signer.connect();
    await expect(signer.signTransaction(prepared)).rejects.toThrow(
      "signer is disposed",
    );
    // An all-zero key would otherwise produce a well-formed signature.
    expect(sign).not.toHaveBeenCalled();
    expect(await signer.getRecommendedAddress()).toBe(address);
  });

  it("rejects a pending call that reaches the signing hook after disposal", async () => {
    const { prepared, sign, signer } = await disposalFixture();
    const pending = signer.signOnlyTransaction(prepared);
    signer.dispose();
    await expect(pending).rejects.toThrow("signer is disposed");
    expect(sign).not.toHaveBeenCalled();
  });

  it("can still sign after disconnecting and reconnecting", async () => {
    const { prepared, sign, signer } = await disposalFixture();
    await signer.disconnect();
    await signer.connect();
    await signer.signOnlyTransaction(prepared);
    expect(sign).toHaveBeenCalledTimes(1);
  });

  it("keeps the disposal closure out of shallow data copies", async () => {
    const { signer } = await disposalFixture();
    expect({ ...signer }).not.toHaveProperty("wipePrivateKey");
  });
});

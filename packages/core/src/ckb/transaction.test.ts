/* eslint-disable @typescript-eslint/unbound-method */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ccc } from "../index.js";

let client: ccc.Client;
let signer: ccc.Signer;
let lock: ccc.Script;

let type: ccc.Script;

beforeEach(async () => {
  client = ccc.ClientPublicTestnet.new({
    transport: {
      request: async () => {
        throw new Error("Unexpected request");
      },
    },
  });
  signer = new ccc.SignerCkbPublicKey(
    client,
    "0x026f3255791f578cc5e38783b6f2d87d4709697b797def6bf7b3b9af4120e2bfd9",
  );
  lock = (await signer.getRecommendedAddressObj()).script;

  type = await ccc.Script.fromKnownScript(
    client,
    ccc.KnownScript.XUdt,
    "0xf8f94a13dfe1b87c10312fb9678ab5276eefbe1e0b2c62b4841b1f393494eff2",
  );
});

describe("udtBalanceFrom", () => {
  it.each(Array.from({ length: 16 }, (_, length) => length))(
    "counts %i-byte data as zero without throwing",
    (length) => {
      const data = new Uint8Array(length).fill(0xff);
      expect(ccc.udtBalanceFrom(data)).toBe(0n);
      expect(ccc.udtBalanceFrom(ccc.hexFrom(data))).toBe(0n);
    },
  );

  it("does not interpret the reported short amount as five tokens", () => {
    expect(ccc.udtBalanceFrom("0x05")).toBe(0n);
    expect(ccc.numFromBytes("0x05")).toBe(5n);
  });

  it.each([0n, 5n, 0x123456789abcdefn, (1n << 128n) - 1n])(
    "preserves complete uint128 amount %s and ignores trailing data",
    (amount) => {
      const data = ccc.numLeToBytes(amount, 16);
      expect(ccc.udtBalanceFrom(data)).toBe(amount);
      expect(ccc.udtBalanceFrom(ccc.hexFrom(data))).toBe(amount);
      expect(ccc.udtBalanceFrom(ccc.bytesConcat(data, "0xff0102"))).toBe(
        amount,
      );
    },
  );

  it("respects a byte view's boundaries without modifying it", () => {
    const data = new Uint8Array(18).fill(0xff);
    data.set(ccc.numLeToBytes(5n, 16), 1);
    const original = data.slice();
    expect(ccc.udtBalanceFrom(data.subarray(1, 17))).toBe(5n);
    expect(ccc.udtBalanceFrom(data.subarray(1, 16))).toBe(0n);
    expect(data).toEqual(original);
  });
});

describe("Transaction", () => {
  describe("UDT balances", () => {
    it("ignores incomplete amounts and unrelated types in both inputs and outputs", async () => {
      const data = [
        ...Array.from({ length: 16 }, (_, length) =>
          new Uint8Array(length).fill(0xff),
        ),
        ccc.numLeToBytes(5n, 16),
        ccc.bytesConcat(ccc.numLeToBytes(7n, 16), "0xffff"),
        ccc.numLeToBytes(0n, 16),
      ];
      const cells = data.map((outputData, index) =>
        ccc.Cell.from({
          outPoint: { txHash: `0x${"01".repeat(32)}`, index },
          cellOutput: { lock, type },
          outputData,
        }),
      );
      for (const otherType of [
        undefined,
        { ...type, args: `${type.args}00` },
      ]) {
        cells.push(
          ccc.Cell.from({
            outPoint: { txHash: `0x${"02".repeat(32)}`, index: cells.length },
            cellOutput: { lock, type: otherType },
            outputData: ccc.numLeToBytes(900n, 16),
          }),
        );
      }
      vi.spyOn(client, "getCell").mockImplementation(async (outPoint) =>
        cells.find((cell) => cell.outPoint.eq(outPoint)),
      );
      const tx = ccc.Transaction.from({
        inputs: cells.map((cell) => ({ previousOutput: cell.outPoint })),
        outputs: cells.map((cell) => cell.cellOutput),
        outputsData: cells.map((cell) => cell.outputData),
      });

      expect(await tx.getInputsUdtBalance(client, type)).toBe(12n);
      expect(tx.getOutputsUdtBalance(type)).toBe(12n);
      // Balance accounting does not remove owner-mode cells or validate them.
      expect(tx.inputs).toHaveLength(cells.length);
      expect(tx.outputsData).toEqual(cells.map((cell) => cell.outputData));
    });
  });
  describe("calcDaoClaimEpoch", () => {
    it("does not add a cycle when deposit and withdrawal fractions are equal", () => {
      const zero32 = `0x${"00".repeat(32)}`;
      const header = (epoch: ccc.EpochLike): ccc.ClientBlockHeaderLike => ({
        version: 0n,
        compactTarget: 0n,
        timestamp: 0n,
        number: 0n,
        epoch,
        parentHash: zero32,
        transactionsRoot: zero32,
        proposalsHash: zero32,
        extraHash: zero32,
        dao: { c: 0n, ar: 0n, s: 0n, u: 0n },
        nonce: 0n,
        hash: zero32,
      });

      const result = ccc.calcDaoClaimEpoch(
        header([5n, 900n, 1800n]),
        header([185n, 900n, 1800n]),
      );

      expect([result.integer, result.numerator, result.denominator]).toEqual([
        185n,
        900n,
        1800n,
      ]);
    });
  });

  describe("addHeaderDeps", () => {
    it("adds header deps in order and skips the existing ones", () => {
      const hashes = [1, 2].map((i) => ccc.hexFrom(new Uint8Array(32).fill(i)));
      const tx = ccc.Transaction.from({ headerDeps: [hashes[0]] });

      tx.addHeaderDeps(hashes[1], ccc.bytesFrom(hashes[0]), hashes[1]);

      expect(tx.headerDeps).toEqual(hashes);
    });
  });

  describe("Nervos DAO builders", () => {
    const hashOf = (byte: number) => ccc.hexFrom(new Uint8Array(32).fill(byte));
    const header = (
      number: ccc.NumLike,
      epoch: ccc.EpochLike,
      ar: ccc.NumLike,
      hash: ccc.Hex,
    ) =>
      ccc.ClientBlockHeader.from({
        version: 0n,
        compactTarget: 0n,
        timestamp: 0n,
        number,
        epoch,
        parentHash: hashOf(0),
        transactionsRoot: hashOf(0),
        proposalsHash: hashOf(0),
        extraHash: hashOf(0),
        dao: { c: 0n, ar, s: 0n, u: 0n },
        nonce: 0n,
        hash,
      });

    const depositHeader = header(
      0x1234n,
      [5n, 900n, 1800n],
      10n ** 16n,
      hashOf(0xd1),
    );
    const laterDepositHeader = header(
      0x5678n,
      [7n, 100n, 1800n],
      10n ** 16n + 10n ** 12n,
      hashOf(0xd2),
    );
    const withdrawHeader = header(
      0x9abcn,
      [100n, 0n, 1800n],
      10n ** 16n + 10n ** 13n,
      hashOf(0xee),
    );
    const depositHeaders = [depositHeader, laterDepositHeader];

    let dao: ccc.Script;
    let daoCellDeps: ccc.CellDep[];
    let deposited: ccc.Cell[];
    let withdrawing: ccc.Cell[];

    beforeEach(async () => {
      dao = await ccc.Script.fromKnownScript(
        client,
        ccc.KnownScript.NervosDao,
        "0x",
      );
      daoCellDeps = await client.getCellDeps(
        (await client.getKnownScript(ccc.KnownScript.NervosDao)).cellDeps,
      );

      const daoCell = (txHash: ccc.Hex, outputData: ccc.BytesLike) =>
        ccc.Cell.from({
          outPoint: { txHash, index: 0 },
          cellOutput: {
            capacity: ccc.fixedPointFrom(1000),
            lock,
            type: dao,
          },
          outputData,
        });
      deposited = depositHeaders.map((_, i) =>
        daoCell(hashOf(0xa0 + i), "0x0000000000000000"),
      );
      withdrawing = depositHeaders.map(({ number }, i) =>
        daoCell(hashOf(0xb0 + i), ccc.numLeToBytes(number, 8)),
      );

      // Deposited cells are committed in their deposit blocks, withdrawing cells in the withdraw block.
      vi.spyOn(client, "getCellWithHeader").mockImplementation(
        async (outPoint) => {
          const depositedIndex = deposited.findIndex((cell) =>
            cell.outPoint.eq(outPoint),
          );
          if (depositedIndex !== -1) {
            return {
              cell: deposited[depositedIndex],
              header: depositHeaders[depositedIndex],
            };
          }

          const cell = withdrawing.find((cell) => cell.outPoint.eq(outPoint));
          return cell && { cell, header: withdrawHeader };
        },
      );
      vi.spyOn(client, "getHeaderByNumber").mockImplementation(async (number) =>
        depositHeaders.find((h) => h.number === ccc.numFrom(number)),
      );
    });

    describe("addNervosDaoDeposit", () => {
      it("adds a deposit cell with the requested capacity and the cell deps", async () => {
        const tx = ccc.Transaction.default();

        const len = await tx.addNervosDaoDeposit(client, {
          lock,
          capacity: ccc.fixedPointFrom(1000),
        });

        expect(len).toBe(1);
        expect(
          tx.outputs[0].eq({
            capacity: ccc.fixedPointFrom(1000),
            lock,
            type: dao,
          }),
        ).toBe(true);
        expect(tx.outputsData).toEqual(["0x0000000000000000"]);
        expect(tx.cellDeps).toEqual(daoCellDeps);
        expect(tx.inputs).toHaveLength(0);
        expect(await tx.getOutput(0)!.isNervosDao(client, "deposited")).toBe(
          true,
        );
      });

      it("defaults to the occupied capacity and adds the cell deps once", async () => {
        const tx = ccc.Transaction.default();

        await tx.addNervosDaoDeposit(client, { lock });
        const len = await tx.addNervosDaoDeposit(client, { lock });

        expect(len).toBe(2);
        // 8 (capacity) + 53 (lock) + 33 (type) + 8 (data)
        expect(tx.outputs.map((o) => o.capacity)).toEqual([
          ccc.fixedPointFrom(102),
          ccc.fixedPointFrom(102),
        ]);
        expect(tx.cellDeps).toEqual(daoCellDeps);
      });

      it("treats a zero capacity as the occupied minimum", async () => {
        const tx = ccc.Transaction.default();

        const len = await tx.addNervosDaoDeposit(client, {
          lock,
          capacity: 0n,
        });

        expect(len).toBe(1);
        expect(tx.outputs[0].capacity).toBe(ccc.fixedPointFrom(102));
        expect(tx.cellDeps).toEqual(daoCellDeps);
      });

      it("rejects an explicit capacity below the occupied minimum", async () => {
        const tx = ccc.Transaction.default();

        await expect(
          tx.addNervosDaoDeposit(client, {
            lock,
            capacity: ccc.fixedPointFrom(50),
          }),
        ).rejects.toThrow(/occupied minimum/);
        expect(tx.eq(ccc.Transaction.default())).toBe(true);
      });
    });

    describe("addNervosDaoWithdraw", () => {
      it("replaces a deposited cell with its withdrawing cell at the same index", async () => {
        const tx = ccc.Transaction.default();

        const len = await tx.addNervosDaoWithdraw(client, deposited[0]);

        expect(len).toBe(1);
        expect(tx.inputs[0].previousOutput.eq(deposited[0].outPoint)).toBe(
          true,
        );
        expect(tx.inputs[0].since).toBe(0n);
        expect(tx.outputs[0].eq(deposited[0].cellOutput)).toBe(true);
        expect(tx.outputs[0]).not.toBe(deposited[0].cellOutput);
        expect(tx.outputsData).toEqual(["0x3412000000000000"]);
        expect(tx.headerDeps).toEqual([depositHeader.hash]);
        expect(tx.cellDeps).toEqual(daoCellDeps);
        expect(tx.witnesses).toEqual([]);
        expect(await tx.getOutput(0)!.isNervosDao(client, "withdrew")).toBe(
          true,
        );
      });

      it("keeps every withdrawal aligned and leaves room for fee completion", async () => {
        const tx = ccc.Transaction.default();

        await tx.addNervosDaoWithdraw(client, deposited[0]);
        const len = await tx.addNervosDaoWithdraw(client, deposited[1]);
        // Whatever comes after no longer has to be aligned.
        tx.addOutput({ lock });

        expect(len).toBe(2);
        expect(
          tx.inputs.map((input, i) =>
            input.previousOutput.eq(deposited[i].outPoint),
          ),
        ).toEqual([true, true]);
        expect(tx.outputsData.slice(0, 2)).toEqual([
          "0x3412000000000000",
          "0x7856000000000000",
        ]);
        expect(tx.headerDeps).toEqual([
          depositHeader.hash,
          laterDepositHeader.hash,
        ]);
        expect(tx.cellDeps).toEqual(daoCellDeps);
      });

      it.each([
        ["an extra output", 0, 1],
        ["an extra input", 1, 0],
      ])(
        "rejects a transaction with %s instead of misaligning the cells",
        async (_, inputs, outputs) => {
          const tx = ccc.Transaction.from({
            inputs: Array.from({ length: inputs }, () => ({
              previousOutput: { txHash: hashOf(0xcc), index: 0 },
            })),
            outputs: Array.from({ length: outputs }, () => ({ lock })),
          });
          const before = tx.clone();

          await expect(
            tx.addNervosDaoWithdraw(client, deposited[0]),
          ).rejects.toThrow(/same index/);
          expect(tx.eq(before)).toBe(true);
        },
      );

      it("rejects cells that are not deposited Nervos DAO cells", async () => {
        const tx = ccc.Transaction.default();
        const plain = ccc.Cell.from({
          outPoint: { txHash: hashOf(0xcc), index: 0 },
          cellOutput: { lock },
          outputData: "0x0000000000000000",
        });

        await expect(
          tx.addNervosDaoWithdraw(client, withdrawing[0]),
        ).rejects.toThrow(/not a deposited Nervos DAO cell/);
        await expect(tx.addNervosDaoWithdraw(client, plain)).rejects.toThrow(
          /not a deposited Nervos DAO cell/,
        );
        expect(tx.eq(ccc.Transaction.default())).toBe(true);
      });

      it("rejects a withdrawing cell whose eight data bytes were not loaded", async () => {
        const tx = ccc.Transaction.default();
        const incomplete = {
          outPoint: withdrawing[0].outPoint,
          cellOutput: withdrawing[0].cellOutput,
        };

        await expect(
          tx.addNervosDaoWithdraw(client, incomplete),
        ).rejects.toThrow(/expected 8 bytes of Nervos DAO cell data/);
        expect(tx.eq(ccc.Transaction.default())).toBe(true);
      });
    });

    describe("addNervosDaoClaim", () => {
      it("fills the header deps, since and witness the Nervos DAO script checks", async () => {
        const tx = ccc.Transaction.default();

        const len = await tx.addNervosDaoClaim(client, withdrawing[0]);

        expect(len).toBe(1);
        expect(tx.inputs[0].previousOutput.eq(withdrawing[0].outPoint)).toBe(
          true,
        );
        expect(tx.headerDeps).toEqual([
          depositHeader.hash,
          withdrawHeader.hash,
        ]);
        expect(tx.getWitnessArgs(0)).toEqual(
          ccc.WitnessArgs.from({ inputType: "0x0000000000000000" }),
        );
        expect(tx.cellDeps).toEqual(daoCellDeps);
        expect(tx.outputs).toHaveLength(0);

        // Deposited at 5 + 900/1800, withdrawn at 100: the first cycle ends at 185 + 900/1800.
        const since = ccc.Since.fromNum(tx.inputs[0].since);
        expect([since.relative, since.metric]).toEqual(["absolute", "epoch"]);
        expect(since.value).toBe(
          ccc.calcDaoClaimEpoch(depositHeader, withdrawHeader).toNum(),
        );
        expect(ccc.Epoch.fromNum(since.value).eq([185n, 900n, 1800n])).toBe(
          true,
        );
      });

      it("points each witness at its own deposit header, whatever the header deps already hold", async () => {
        const tx = ccc.Transaction.from({ headerDeps: [hashOf(0x77)] });

        await tx.addNervosDaoClaim(client, withdrawing[1]);
        await tx.addNervosDaoClaim(client, withdrawing[0]);

        expect(tx.headerDeps).toEqual([
          hashOf(0x77),
          laterDepositHeader.hash,
          withdrawHeader.hash,
          depositHeader.hash,
        ]);
        expect(tx.getWitnessArgs(0)?.inputType).toBe("0x0100000000000000");
        expect(tx.getWitnessArgs(1)?.inputType).toBe("0x0300000000000000");
      });

      it("keeps the witness when the lock signature is prepared afterwards", async () => {
        const tx = ccc.Transaction.from({ headerDeps: [hashOf(0x77)] });

        await tx.addNervosDaoClaim(client, withdrawing[0]);
        await tx.prepareSighashAllWitness(lock, 65, client);

        const witness = tx.getWitnessArgs(0);
        expect(witness?.inputType).toBe("0x0100000000000000");
        expect(witness?.lock).toBe(ccc.hexFrom(new Uint8Array(65)));
      });

      it("preserves lock and output type in a shared output witness", async () => {
        const tx = ccc.Transaction.default();
        tx.addOutput({ lock });
        tx.setWitnessArgs(0, {
          lock: "0x0102",
          inputType: "0x99",
          outputType: "0x01ab",
        });

        await tx.addNervosDaoClaim(client, withdrawing[0]);

        expect(tx.getWitnessArgs(0)).toEqual(
          ccc.WitnessArgs.from({
            lock: "0x0102",
            inputType: "0x0000000000000000",
            outputType: "0x01ab",
          }),
        );
      });

      it("does not mutate the transaction when a shared witness cannot be decoded", async () => {
        const tx = ccc.Transaction.default();
        tx.addOutput({ lock });
        tx.setWitness(0, "0x01");
        const before = tx.toHex();

        await expect(
          tx.addNervosDaoClaim(client, withdrawing[0]),
        ).rejects.toThrow();

        expect(tx.toHex()).toBe(before);
      });

      it("counts the compensation as input capacity", async () => {
        const tx = ccc.Transaction.default();

        await tx.addNervosDaoClaim(client, withdrawing[0]);

        const profit = ccc.calcDaoProfit(
          withdrawing[0].capacityFree,
          depositHeader,
          withdrawHeader,
        );
        expect(profit).toBeGreaterThan(0n);
        expect(await tx.getInputsCapacityExtra(client)).toBe(profit);
        expect(await tx.getInputsCapacity(client)).toBe(
          ccc.fixedPointFrom(1000) + profit,
        );
      });

      it("rejects cells that are not withdrawing Nervos DAO cells", async () => {
        const tx = ccc.Transaction.default();

        await expect(
          tx.addNervosDaoClaim(client, deposited[0]),
        ).rejects.toThrow(/not a withdrawing Nervos DAO cell/);
        expect(tx.eq(ccc.Transaction.default())).toBe(true);
      });

      it("rejects a withdrawing cell whose eight data bytes were not loaded", async () => {
        const tx = ccc.Transaction.default();
        const incomplete = {
          outPoint: withdrawing[0].outPoint,
          cellOutput: withdrawing[0].cellOutput,
        };

        await expect(tx.addNervosDaoClaim(client, incomplete)).rejects.toThrow(
          /expected 8 bytes of Nervos DAO cell data/,
        );
        expect(tx.eq(ccc.Transaction.default())).toBe(true);
      });
    });
  });

  describe("indexed setters", () => {
    const input = (suffix: string, index = 0): ccc.CellInputLike => ({
      previousOutput: {
        txHash: `0x${"0".repeat(64 - suffix.length)}${suffix}`,
        index,
      },
    });

    it("sets output data and fills skipped positions with empty data", () => {
      const tx = ccc.Transaction.from({
        outputs: [{ lock }, { lock }, { lock }],
      });
      tx.outputsData = [];

      tx.setOutputData(2, "0x1234");

      expect(tx.outputsData).toEqual(["0x", "0x", "0x1234"]);
      expect(tx.getOutputData(2)).toBe("0x1234");
    });

    it("increases output capacity when output data grows", () => {
      const tx = ccc.Transaction.from({
        outputs: [{ lock }],
        outputsData: ["0x"],
      });

      tx.setOutputData(0, `0x${"12".repeat(100)}`);

      const actual = tx.outputs[0].capacity;
      const required = ccc.CellOutput.from(
        tx.outputs[0].clone(),
        tx.outputsData[0],
      ).capacity;
      expect(actual).toBeGreaterThanOrEqual(required);
    });

    it("does not decrease output capacity when output data shrinks", () => {
      const tx = ccc.Transaction.from({
        outputs: [{ lock }],
        outputsData: [`0x${"12".repeat(100)}`],
      });
      const capacity = tx.outputs[0].capacity;

      tx.setOutputData(0, "0x12");

      expect(tx.outputs[0].capacity).toBe(capacity);
    });

    it("preserves explicitly assigned excess capacity when setting output data", () => {
      const capacity = ccc.fixedPointFrom(1_000);
      const tx = ccc.Transaction.from({
        outputs: [{ capacity, lock }],
        outputsData: ["0x"],
      });

      tx.setOutputData(0, `0x${"12".repeat(100)}`);

      expect(tx.outputs[0].capacity).toBe(capacity);
    });

    it("increases output capacity when setting a mutated CellAny", () => {
      const tx = ccc.Transaction.from({
        outputs: [{ lock }],
        outputsData: ["0x"],
      });
      const cell = tx.getOutput(0)!;
      cell.outputData = `0x${"12".repeat(100)}`;

      tx.setOutput(0, cell);

      const actual = tx.outputs[0].capacity;
      const required = ccc.CellOutput.from(
        tx.outputs[0].clone(),
        tx.outputsData[0],
      ).capacity;
      expect(actual).toBeGreaterThanOrEqual(required);
    });

    it("replaces an output and its data", () => {
      const tx = ccc.Transaction.from({
        outputs: [{ lock }],
        outputsData: ["0x12"],
      });

      tx.setOutput(0, {
        cellOutput: { lock, type },
        outputData: "0x3456",
      });

      expect(tx.outputs).toHaveLength(1);
      expect(tx.outputs[0].type?.eq(type)).toBe(true);
      expect(tx.outputsData).toEqual(["0x3456"]);
      const actual = tx.outputs[0].capacity;
      const required = ccc.CellOutput.from(
        tx.outputs[0].clone(),
        tx.outputsData[0],
      ).capacity;
      expect(actual).toBeGreaterThanOrEqual(required);
    });

    it("appends an output when index equals the output count", () => {
      const tx = ccc.Transaction.default();

      tx.setOutput(0, { lock }, "0xab");

      expect(tx.outputs).toHaveLength(1);
      expect(tx.outputsData).toEqual(["0xab"]);
    });

    it("replaces an input without changing witnesses", () => {
      const tx = ccc.Transaction.from({
        inputs: [input("1")],
        witnesses: ["0xaa"],
      });

      tx.setInput(0, input("2", 1));

      expect(tx.inputs).toHaveLength(1);
      expect(tx.inputs[0].previousOutput.txHash).toBe(`0x${"0".repeat(63)}2`);
      expect(tx.inputs[0].previousOutput.index).toBe(1n);
      expect(tx.witnesses).toEqual(["0xaa"]);
    });

    it("appends an input while preserving witness alignment", () => {
      const tx = ccc.Transaction.from({
        inputs: [input("1")],
        witnesses: ["0xaa", "0xbb"],
      });

      tx.setInput(1, input("2"));

      expect(tx.inputs).toHaveLength(2);
      expect(tx.witnesses).toEqual(["0xaa", "0x", "0xbb"]);
    });

    it("sets and gets witness args without At suffixes", () => {
      const tx = ccc.Transaction.default();

      tx.setWitnessArgs(1, { lock: "0x1234" });

      expect(tx.getWitness(0)).toBe("0x");
      expect(tx.getWitness(1)).not.toBe("0x");
      expect(tx.getWitnessArgs(1)?.lock).toBe("0x1234");
      expect(tx.getWitnessArgsUnsafe(1)?.lock).toBe("0x1234");
    });

    it.each([-1, 0.5, NaN, 2 ** 32 - 1, Number.MAX_SAFE_INTEGER + 1])(
      "returns undefined from getters for invalid index %s",
      (index) => {
        const tx = ccc.Transaction.default();

        expect(tx.getInput(index)).toBeUndefined();
        expect(tx.getOutput(index)).toBeUndefined();
        expect(tx.getOutputData(index)).toBeUndefined();
        expect(tx.getWitness(index)).toBeUndefined();
        expect(tx.getWitnessArgs(index)).toBeUndefined();
        expect(tx.getWitnessArgsUnsafe(index)).toBeUndefined();
      },
    );

    it.each([
      ["setOutput", (tx: ccc.Transaction) => tx.setOutput(1, { lock })],
      ["setOutput", (tx: ccc.Transaction) => tx.setOutput(0.5, { lock })],
      ["setInput", (tx: ccc.Transaction) => tx.setInput(1, input("1"))],
      ["setInput", (tx: ccc.Transaction) => tx.setInput(NaN, input("1"))],
      ["setOutputData", (tx: ccc.Transaction) => tx.setOutputData(-1, "0x")],
      ["setOutputData", (tx: ccc.Transaction) => tx.setOutputData(0, "0x")],
      ["setWitness", (tx: ccc.Transaction) => tx.setWitness(-1, "0x")],
    ])("rejects invalid indices in %s", (_name, setValue) => {
      expect(() => setValue(ccc.Transaction.default())).toThrow(/Index/);
    });

    it("rejects indices above the maximum array index", () => {
      const tx = ccc.Transaction.default();
      tx.witnesses.length = 2 ** 32 - 1;

      expect(() => tx.setWitness(2 ** 32 - 1, "0x")).toThrow(
        "must be a valid array index between 0 and 4294967294",
      );
    });
  });

  describe("completeInputsByUdt", () => {
    // Mock cells with 100 UDT each (10 cells total = 1000 UDT)
    let mockUdtCells: ccc.Cell[];

    beforeEach(async () => {
      // Create mock cells after type is initialized
      mockUdtCells = Array.from({ length: 10 }, (_, i) =>
        ccc.Cell.from({
          outPoint: {
            txHash: `0x${"0".repeat(63)}${i.toString(16)}`,
            index: 0,
          },
          cellOutput: {
            capacity: ccc.fixedPointFrom(142),
            lock,
            type,
          },
          outputData: ccc.numLeToBytes(100, 16), // 100 UDT tokens
        }),
      );
    });

    beforeEach(() => {
      // Mock the findCells method to return our mock UDT cells
      vi.spyOn(signer, "findCells").mockImplementation(
        async function* (filter) {
          if (filter.script && ccc.Script.from(filter.script).eq(type)) {
            for (const cell of mockUdtCells) {
              yield cell;
            }
          }
        },
      );

      // Mock client.getCell to return the cell data for inputs
      vi.spyOn(client, "getCell").mockImplementation(async (outPoint) => {
        const cell = mockUdtCells.find((c) => c.outPoint.eq(outPoint));
        return cell;
      });
    });

    it.each(["0x", "0x05", `0x${"ff".repeat(15)}`])(
      "does not use an existing incomplete amount %s to fund outputs",
      async (outputData) => {
        mockUdtCells[0].outputData = ccc.hexFrom(outputData);
        const tx = ccc.Transaction.from({
          inputs: [{ previousOutput: mockUdtCells[0].outPoint }],
          outputs: [{ lock, type }],
          outputsData: [ccc.numLeToBytes(5n, 16)],
        });

        const addedCount = await tx.completeInputsByUdt(signer, type);

        expect(addedCount).toBe(1);
        expect(await tx.getInputsUdtBalance(client, type)).toBe(100n);
        expect(signer.findCells).toHaveBeenCalledWith(
          expect.objectContaining({
            outputDataLenRange: [16, ccc.numFrom("0xffffffff")],
          }),
          true,
        );
        expect(tx.inputs[0].previousOutput.eq(mockUdtCells[0].outPoint)).toBe(
          true,
        );
      },
    );

    it("reports insufficient balance when only an existing short amount is available", async () => {
      mockUdtCells = [mockUdtCells[0]];
      mockUdtCells[0].outputData = "0x05";
      const tx = ccc.Transaction.from({
        inputs: [{ previousOutput: mockUdtCells[0].outPoint }],
        outputs: [{ lock, type }],
        outputsData: [ccc.numLeToBytes(5n, 16)],
      });

      await expect(tx.completeInputsByUdt(signer, type)).rejects.toThrow(
        ccc.ErrorTransactionInsufficientCoin,
      );
      expect(tx.inputs).toHaveLength(1);
    });

    it("does not require funding for short output data", async () => {
      const tx = ccc.Transaction.from({
        outputs: [{ lock, type }],
        outputsData: ["0x05"],
      });
      expect(await tx.completeInputsByUdt(signer, type)).toBe(0);
      expect(tx.outputsData).toEqual(["0x05"]);
      expect(signer.findCells).not.toHaveBeenCalled();
    });

    it("should return 0 when no UDT balance is needed", async () => {
      const tx = ccc.Transaction.from({
        outputs: [],
      });

      const addedCount = await tx.completeInputsByUdt(signer, type);
      expect(addedCount).toBe(0);
    });

    it("should collect exactly the required UDT balance", async () => {
      const tx = ccc.Transaction.from({
        outputs: [
          {
            lock,
            type,
          },
        ],
        outputsData: [ccc.numLeToBytes(150, 16)], // Need 150 UDT
      });

      const addedCount = await tx.completeInputsByUdt(signer, type);

      // Should add 2 cells (200 UDT total) to have at least 2 inputs
      expect(addedCount).toBe(2);
      expect(tx.inputs.length).toBe(2);

      // Verify the inputs are UDT cells
      const inputBalance = await tx.getInputsUdtBalance(client, type);
      expect(inputBalance).toBe(ccc.numFrom(200));
    });

    it("should collect exactly one cell when amount matches exactly", async () => {
      const tx = ccc.Transaction.from({
        outputs: [
          {
            lock,
            type,
          },
        ],
        outputsData: [ccc.numLeToBytes(100, 16)], // Need exactly 100 UDT
      });

      const addedCount = await tx.completeInputsByUdt(signer, type);

      // Should add only 1 cell since it matches exactly
      expect(addedCount).toBe(1);
      expect(tx.inputs.length).toBe(1);

      const inputBalance = await tx.getInputsUdtBalance(client, type);
      expect(inputBalance).toBe(ccc.numFrom(100));
    });

    it("should handle balanceTweak parameter", async () => {
      const tx = ccc.Transaction.from({
        outputs: [
          {
            lock,
            type,
          },
        ],
        outputsData: [ccc.numLeToBytes(100, 16)], // Need 100 UDT
      });

      // Add 50 extra UDT requirement via balanceTweak
      const addedCount = await tx.completeInputsByUdt(signer, type, 50);

      // Should add 2 cells to cover 150 UDT total requirement
      expect(addedCount).toBe(2);
      expect(tx.inputs.length).toBe(2);

      const inputBalance = await tx.getInputsUdtBalance(client, type);
      expect(inputBalance).toBe(ccc.numFrom(200));
    });

    it("should return 0 when existing inputs already satisfy the requirement", async () => {
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: mockUdtCells[0].outPoint,
          },
          {
            previousOutput: mockUdtCells[1].outPoint,
          },
        ],
        outputs: [
          {
            lock,
            type,
          },
        ],
        outputsData: [ccc.numLeToBytes(150, 16)], // Need 150 UDT, already have 200
      });

      const addedCount = await tx.completeInputsByUdt(signer, type);

      // Should not add any inputs since we already have enough
      expect(addedCount).toBe(0);
      expect(tx.inputs.length).toBe(2);
    });

    it("should throw error when insufficient UDT balance available", async () => {
      const tx = ccc.Transaction.from({
        outputs: [
          {
            lock,
            type,
          },
        ],
        outputsData: [ccc.numLeToBytes(1500, 16)], // Need 1500 UDT, only have 1000 available
      });

      await expect(tx.completeInputsByUdt(signer, type)).rejects.toThrow(
        "Insufficient coin, need 500 extra coin",
      );
    });

    it("should handle multiple UDT outputs correctly", async () => {
      const tx = ccc.Transaction.from({
        outputs: [
          {
            lock,
            type,
          },
          {
            lock,
            type,
          },
        ],
        outputsData: [
          ccc.numLeToBytes(100, 16), // First output: 100 UDT
          ccc.numLeToBytes(150, 16), // Second output: 150 UDT
        ], // Total: 250 UDT needed
      });

      const addedCount = await tx.completeInputsByUdt(signer, type);

      // Should add 3 cells to cover 250 UDT requirement (300 UDT total)
      expect(addedCount).toBe(3);
      expect(tx.inputs.length).toBe(3);

      const inputBalance = await tx.getInputsUdtBalance(client, type);
      expect(inputBalance).toBe(ccc.numFrom(300));

      const outputBalance = tx.getOutputsUdtBalance(type);
      expect(outputBalance).toBe(ccc.numFrom(250));
    });

    it("should skip cells that are already used as inputs", async () => {
      // Pre-add one of the mock cells as input
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: mockUdtCells[0].outPoint,
          },
        ],
        outputs: [
          {
            lock,
            type,
          },
        ],
        outputsData: [ccc.numLeToBytes(150, 16)], // Need 150 UDT, already have 100
      });

      const addedCount = await tx.completeInputsByUdt(signer, type);

      // Should add 1 more cell (since we already have 1 input with 100 UDT)
      expect(addedCount).toBe(1);
      expect(tx.inputs.length).toBe(2);

      const inputBalance = await tx.getInputsUdtBalance(client, type);
      expect(inputBalance).toBe(ccc.numFrom(200));
    });

    it("should add two cells when user has multiple cells but only needs one to avoid change fees", async () => {
      const tx = ccc.Transaction.from({
        outputs: [
          {
            lock,
            type,
          },
        ],
        outputsData: [ccc.numLeToBytes(50, 16)], // Need only 50 UDT (less than one cell)
      });

      const addedCount = await tx.completeInputsByUdt(signer, type);

      // Should add 2 cells even though 1 cell (100 UDT) would be enough
      // This avoids the need for a change cell
      expect(addedCount).toBe(2);
      expect(tx.inputs.length).toBe(2);

      const inputBalance = await tx.getInputsUdtBalance(client, type);
      expect(inputBalance).toBe(ccc.numFrom(200));
    });

    it("should use only one cell when user has only one cell available", async () => {
      // Mock signer to return only one cell
      vi.spyOn(signer, "findCells").mockImplementation(
        async function* (filter) {
          if (filter.script && ccc.Script.from(filter.script).eq(type)) {
            yield mockUdtCells[0]; // Only yield the first cell
          }
        },
      );

      const tx = ccc.Transaction.from({
        outputs: [
          {
            lock,
            type,
          },
        ],
        outputsData: [ccc.numLeToBytes(50, 16)], // Need only 50 UDT
      });

      const addedCount = await tx.completeInputsByUdt(signer, type);

      // Should use only 1 cell since that's all that's available
      expect(addedCount).toBe(1);
      expect(tx.inputs.length).toBe(1);

      const inputBalance = await tx.getInputsUdtBalance(client, type);
      expect(inputBalance).toBe(ccc.numFrom(100));
    });

    it("should not collect a prefix-matching UDT with different args", async () => {
      const foreignCell = ccc.Cell.from({
        outPoint: {
          txHash: `0x${"f".repeat(64)}`,
          index: 0,
        },
        cellOutput: {
          capacity: ccc.fixedPointFrom(142),
          lock,
          type: {
            codeHash: type.codeHash,
            hashType: type.hashType,
            args: `${type.args}00`,
          },
        },
        outputData: ccc.numLeToBytes(900, 16),
      });
      let receivedFilter: Parameters<typeof signer.findCells>[0] | undefined;
      vi.spyOn(signer, "findCells").mockImplementation(
        async function* (filter) {
          receivedFilter = filter;
          yield mockUdtCells[0];
          const [lower, upper] = filter.scriptLenRange!;
          const foreignScriptSize = ccc.numFrom(
            foreignCell.cellOutput.type!.occupiedSize,
          );
          if (
            ccc.numFrom(lower) <= foreignScriptSize &&
            foreignScriptSize < ccc.numFrom(upper)
          ) {
            yield foreignCell;
          }
        },
      );

      const tx = ccc.Transaction.from({
        outputs: [{ lock, type }],
        outputsData: [ccc.numLeToBytes(50, 16)],
      });

      const addedCount = await tx.completeInputsByUdt(signer, type);

      expect(receivedFilter?.scriptLenRange).toEqual([
        type.occupiedSize,
        type.occupiedSize + 1,
      ]);
      expect(addedCount).toBe(1);
      expect(tx.inputs).toHaveLength(1);
      expect(tx.inputs[0].previousOutput.eq(mockUdtCells[0].outPoint)).toBe(
        true,
      );
      expect(
        tx.inputs.some((input) =>
          input.previousOutput.eq(foreignCell.outPoint),
        ),
      ).toBe(false);
    });
  });

  describe("completeFee", () => {
    // Mock cells for capacity completion (100 CKB each)
    let mockCapacityCells: ccc.Cell[];
    const cellCapacity = ccc.fixedPointFrom(100); // 100 CKB per cell
    const minChangeCapacity = ccc.fixedPointFrom(61); // Minimum capacity for a change cell

    beforeEach(async () => {
      // Create mock cells for capacity completion
      mockCapacityCells = Array.from({ length: 10 }, (_, i) =>
        ccc.Cell.from({
          outPoint: {
            txHash: `0x${"1".repeat(63)}${i.toString(16)}`,
            index: 0,
          },
          cellOutput: {
            capacity: cellCapacity,
            lock,
          },
          outputData: "0x",
        }),
      );
    });

    beforeEach(() => {
      // Mock the findCells method to return capacity cells
      vi.spyOn(signer, "findCells").mockImplementation(
        async function* (filter) {
          // Return capacity cells for general queries
          if (!filter.script || filter.scriptLenRange) {
            for (const cell of mockCapacityCells) {
              yield cell;
            }
          }
        },
      );

      // Mock client.getCell to return the cell data for inputs
      vi.spyOn(client, "getCell").mockImplementation(async (outPoint) => {
        const cell = mockCapacityCells.find((c) => c.outPoint.eq(outPoint));
        return cell;
      });

      // Mock client.getFeeRate to return a predictable fee rate
      vi.spyOn(client, "getFeeRate").mockResolvedValue(ccc.numFrom(1000)); // 1000 shannons per 1000 bytes

      // Mock signer.prepareTransaction to return the transaction as-is
      vi.spyOn(signer, "prepareTransaction").mockImplementation(async (tx) =>
        ccc.Transaction.from(tx),
      );

      // Mock signer.getRecommendedAddressObj
      vi.spyOn(signer, "getRecommendedAddressObj").mockResolvedValue({
        script: lock,
        prefix: "ckt",
      });
    });

    it("should complete fee without change when exact fee is available", async () => {
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: mockCapacityCells[0].outPoint,
          },
        ],
        outputs: [
          {
            capacity: ccc.fixedPointFrom(99.9), // Leave small amount for fee
            lock,
          },
        ],
      });

      const [addedInputs, hasChange] = await tx.completeFee(
        signer,
        (tx, capacity) => {
          // Always use all available capacity by adding to first output
          tx.outputs[0].capacity += capacity;
          return 0;
        },
        1000n, // 1000 shannons per 1000 bytes
      );

      expect(addedInputs).toBe(0); // No additional inputs needed
      expect(hasChange).toBe(true); // Change was applied (capacity added to existing output)
      expect(tx.outputs.length).toBe(1); // Original output only (no new outputs)
    });

    it("should complete fee with change when excess capacity is available", async () => {
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: mockCapacityCells[0].outPoint,
          },
          {
            previousOutput: mockCapacityCells[1].outPoint,
          },
        ],
        outputs: [
          {
            capacity: ccc.fixedPointFrom(30), // Leave 70 CKB excess
            lock,
          },
        ],
      });

      const [addedInputs, hasChange] = await tx.completeFee(
        signer,
        (tx, capacity) => {
          // Create change if capacity is sufficient
          if (capacity >= minChangeCapacity) {
            tx.addOutput({ capacity, lock });
            return 0;
          }
          return minChangeCapacity;
        },
        1000n,
      );

      expect(addedInputs).toBe(0); // No additional inputs needed
      expect(hasChange).toBe(true); // Change created
      expect(tx.outputs.length).toBe(2); // Original output + change
      expect(tx.outputs[1].capacity).toBeGreaterThan(minChangeCapacity);
    });

    it("keeps preparations made in place on the caller's transaction", async () => {
      const cellDep = {
        outPoint: { txHash: `0x${"2".repeat(64)}`, index: 0 },
        depType: "code" as const,
      };
      const dummyLock = `0x${"00".repeat(65)}`;
      vi.mocked(signer.prepareTransaction).mockImplementation(
        async (txLike) => {
          const prepared = ccc.Transaction.from(txLike);
          prepared.addCellDeps(cellDep);
          prepared.setWitnessArgs(0, { lock: dummyLock });
          return prepared;
        },
      );
      const tx = ccc.Transaction.from({
        inputs: [{ previousOutput: mockCapacityCells[0].outPoint }],
        outputs: [{ capacity: ccc.fixedPointFrom(30), lock }],
      });

      await tx.completeFeeBy(signer, 1000n);

      expect(tx.cellDeps).toHaveLength(1);
      expect(tx.getWitnessArgs(0)?.lock).toBe(dummyLock);
      expect(signer.prepareTransaction).toHaveBeenCalled();
    });

    it("copies a newly returned prepared transaction back and charges for its final size", async () => {
      const cellDep = {
        outPoint: { txHash: `0x${"3".repeat(64)}`, index: 0 },
        depType: "code" as const,
      };
      const dummyLock = `0x${"00".repeat(572)}`;
      const signedLock = `0x${"01".repeat(572)}`;
      const returnedTransactions: ccc.Transaction[] = [];
      vi.mocked(signer.prepareTransaction).mockImplementation(
        async (txLike) => {
          const original = ccc.Transaction.from(txLike);
          // A plain structural value models a Transaction supplied across a
          // package instance/runtime realm, where instanceof Transaction is false.
          const foreignRealmTxLike: ccc.TransactionLike = {
            ...original.clone(),
          };
          expect(foreignRealmTxLike).not.toBeInstanceOf(ccc.Transaction);
          const prepared = ccc.Transaction.from(foreignRealmTxLike);
          expect(prepared).not.toBe(original);
          prepared.addCellDeps(cellDep);
          prepared.setWitnessArgs(0, { lock: dummyLock });
          if (returnedTransactions.length === 0) {
            expect(original.cellDeps).toHaveLength(0);
            expect(original.getWitnessArgs(0)?.lock).toBeUndefined();
            expect(prepared.inputs[0].cellOutput).toBeDefined();
            expect(prepared.inputs[0].outputData).toBeDefined();
          }
          returnedTransactions.push(prepared);
          return prepared;
        },
      );
      const tx = ccc.Transaction.from({
        inputs: [{ previousOutput: mockCapacityCells[0].outPoint }],
        outputs: [{ capacity: ccc.fixedPointFrom(30), lock }],
      });

      await tx.completeFeeBy(signer, 1000n);

      expect(returnedTransactions.length).toBeGreaterThan(0);
      expect(tx.cellDeps).toHaveLength(1);
      expect(tx.getWitnessArgs(0)?.lock).toBe(dummyLock);
      const preparedSize = tx.toBytes().length;

      vi.spyOn(signer, "signOnlyTransaction").mockImplementation(
        async (txLike) => {
          const signed = ccc.Transaction.from(txLike);
          signed.setWitnessArgs(0, { lock: signedLock });
          return signed;
        },
      );
      const signed = await signer.signTransaction(tx);
      expect(signed.toBytes()).toHaveLength(preparedSize);
      expect(await signed.getFeeRate(client)).toBeGreaterThanOrEqual(1000n);
    });

    it("should add inputs when insufficient capacity for fee", async () => {
      const tx = ccc.Transaction.from({
        outputs: [
          {
            capacity: ccc.fixedPointFrom(50), // Need inputs to cover this
            lock,
          },
        ],
      });

      const [addedInputs, _hasChange] = await tx.completeFee(
        signer,
        (tx, capacity) => {
          if (capacity >= minChangeCapacity) {
            tx.addOutput({ capacity, lock });
            return 0;
          }
          return minChangeCapacity;
        },
        1000n,
      );

      expect(addedInputs).toBeGreaterThan(0); // Inputs were added
      expect(tx.inputs.length).toBe(addedInputs);
      expect(tx.outputs.length).toBe(2); // Original output + change
    });

    it("should handle change function requesting more capacity", async () => {
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: mockCapacityCells[0].outPoint,
          },
        ],
        outputs: [
          {
            capacity: ccc.fixedPointFrom(30), // Leave 70 CKB excess
            lock,
          },
        ],
      });

      let callCount = 0;
      const [addedInputs, hasChange] = await tx.completeFee(
        signer,
        (tx, capacity) => {
          callCount++;
          // First call: request more capacity than available (but reasonable)
          if (callCount === 1) {
            return ccc.fixedPointFrom(80); // Request 80 CKB but only ~70 available
          }
          // Second call: after more inputs added, use all available capacity
          tx.outputs[0].capacity += capacity;
          return 0;
        },
        1000n,
      );

      expect(addedInputs).toBeGreaterThan(0); // Additional inputs added
      expect(hasChange).toBe(true); // Change eventually created
    });

    it("should use provided fee rate instead of fetching from client", async () => {
      const customFeeRate = 2000n; // 2000 shannons per 1000 bytes
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: mockCapacityCells[0].outPoint,
          },
        ],
        outputs: [
          {
            capacity: ccc.fixedPointFrom(99),
            lock,
          },
        ],
      });

      await tx.completeFee(
        signer,
        (tx, capacity) => {
          // Use all available capacity
          tx.outputs[0].capacity += capacity;
          return 0;
        },
        customFeeRate,
      );

      // Verify that client.getFeeRate was not called since we provided the rate
      expect(client.getFeeRate).not.toHaveBeenCalled();
    });

    it("should respect shouldAddInputs option when set to false", async () => {
      const tx = ccc.Transaction.from({
        outputs: [
          {
            capacity: ccc.fixedPointFrom(50), // Would normally need inputs
            lock,
          },
        ],
      });

      await expect(
        tx.completeFee(signer, (_tx, _capacity) => 0, 1000n, undefined, {
          shouldAddInputs: false,
        }),
      ).rejects.toThrow("Insufficient CKB");
    });

    it("should complete a funded prepared transaction without adding inputs", async () => {
      const tx = ccc.Transaction.from({
        inputs: [
          { previousOutput: mockCapacityCells[0].outPoint },
          { previousOutput: mockCapacityCells[1].outPoint },
        ],
        outputs: [{ capacity: ccc.fixedPointFrom(30), lock }],
      });

      const [addedInputs, hasChange] = await tx.completeFeeBy(
        signer,
        1000n,
        undefined,
        { shouldAddInputs: false },
      );

      expect(addedInputs).toBe(0);
      expect(hasChange).toBe(true);
      expect(tx.inputs).toHaveLength(2);
      expect(await tx.getFeeRate(client)).toBeGreaterThanOrEqual(1000n);
    });

    it("should handle filter parameter for input selection", async () => {
      const customFilter = {
        scriptLenRange: [0, 1] as [number, number],
        outputDataLenRange: [0, 10] as [number, number],
      };

      const tx = ccc.Transaction.from({
        outputs: [
          {
            capacity: ccc.fixedPointFrom(50),
            lock,
          },
        ],
      });

      await tx.completeFee(
        signer,
        (tx, capacity) => {
          if (capacity >= minChangeCapacity) {
            tx.addOutput({ capacity, lock });
            return 0;
          }
          return minChangeCapacity;
        },
        1000n,
        customFilter,
      );

      // Verify that findCells was called with the custom filter
      expect(signer.findCells).toHaveBeenCalledWith(customFilter, true);
    });

    it("should throw error when change function doesn't use all capacity", async () => {
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: mockCapacityCells[0].outPoint,
          },
        ],
        outputs: [
          {
            capacity: ccc.fixedPointFrom(30),
            lock,
          },
        ],
      });

      await expect(
        tx.completeFee(
          signer,
          (_tx, _capacity) => {
            // Don't use the capacity but return 0 (claiming it's handled)
            return 0;
          },
          1000n,
        ),
      ).rejects.toThrow("doesn't use all available capacity");
    });

    it("should throw error when change function over-allocates capacity leaving fee below leastFee", async () => {
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: mockCapacityCells[0].outPoint,
          },
        ],
        outputs: [
          {
            capacity: ccc.fixedPointFrom(30),
            lock,
          },
        ],
      });

      await expect(
        tx.completeFee(
          signer,
          (changedTx, capacity) => {
            changedTx.addOutput({
              capacity: capacity + ccc.fixedPointFrom(1),
              lock,
            });
            return 0;
          },
          1000n,
        ),
      ).rejects.toThrow(
        "The change function doesn't use all available capacity",
      );
    });

    it("should handle fee rate from client when not provided", async () => {
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: mockCapacityCells[0].outPoint,
          },
        ],
        outputs: [
          {
            capacity: ccc.fixedPointFrom(99),
            lock,
          },
        ],
      });

      await tx.completeFee(signer, (tx, capacity) => {
        // Use all available capacity
        tx.outputs[0].capacity += capacity;
        return 0;
      });

      // Verify that client.getFeeRate was called
      expect(client.getFeeRate).toHaveBeenCalledWith(undefined, undefined);
    });

    it("should pass feeRateBlockRange option to client.getFeeRate", async () => {
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: mockCapacityCells[0].outPoint,
          },
        ],
        outputs: [
          {
            capacity: ccc.fixedPointFrom(99),
            lock,
          },
        ],
      });

      const options = {
        feeRateBlockRange: 10n,
        maxFeeRate: 5000n,
      };

      await tx.completeFee(
        signer,
        (tx, capacity) => {
          // Use all available capacity
          tx.outputs[0].capacity += capacity;
          return 0;
        },
        undefined,
        undefined,
        options,
      );

      expect(client.getFeeRate).toHaveBeenCalledWith(
        options.feeRateBlockRange,
        options,
      );
    });
  });

  describe("completeFeeChangeToOutput", () => {
    let mockCapacityCells: ccc.Cell[];
    const cellCapacity = ccc.fixedPointFrom(100);

    beforeEach(() => {
      mockCapacityCells = Array.from({ length: 10 }, (_, i) =>
        ccc.Cell.from({
          outPoint: {
            txHash: `0x${"1".repeat(63)}${i.toString(16)}`,
            index: 0,
          },
          cellOutput: {
            capacity: cellCapacity,
            lock,
          },
          outputData: "0x",
        }),
      );

      vi.spyOn(signer, "findCells").mockImplementation(
        async function* (filter) {
          if (!filter.script || filter.scriptLenRange) {
            for (const cell of mockCapacityCells) {
              yield cell;
            }
          }
        },
      );

      vi.spyOn(client, "getCell").mockImplementation(async (outPoint) => {
        return mockCapacityCells.find((c) => c.outPoint.eq(outPoint));
      });

      vi.spyOn(client, "getFeeRate").mockResolvedValue(ccc.numFrom(1000));
      vi.spyOn(signer, "prepareTransaction").mockImplementation(async (tx) =>
        ccc.Transaction.from(tx),
      );
      vi.spyOn(signer, "getRecommendedAddressObj").mockResolvedValue({
        script: lock,
        prefix: "ckt",
      });
    });

    it("should reject when output is at minimum occupied capacity and cannot pay fee without inputs (#557)", async () => {
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: { txHash: `0x${"00".repeat(32)}`, index: 0 },
            cellOutput: { capacity: ccc.fixedPointFrom(61), lock },
            outputData: "0x",
          },
        ],
        outputs: [{ capacity: ccc.fixedPointFrom(61), lock }],
      });

      vi.spyOn(signer, "findCells").mockImplementation(async function* () {});

      await expect(
        tx.completeFeeChangeToOutput(signer, 0, 1000n),
      ).rejects.toThrow(ccc.ErrorTransactionInsufficientCapacity);
    });

    it("should reject with exact fee shortage when output is at minimum capacity and shouldAddInputs is false (#557)", async () => {
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: { txHash: `0x${"00".repeat(32)}`, index: 0 },
            cellOutput: { capacity: ccc.fixedPointFrom(61), lock },
            outputData: "0x",
          },
        ],
        outputs: [{ capacity: ccc.fixedPointFrom(61), lock }],
      });

      const err: unknown = await tx
        .completeFeeChangeToOutput(signer, 0, 1000n, undefined, {
          shouldAddInputs: false,
        })
        .catch((e: unknown) => e);

      expect(err).toBeInstanceOf(ccc.ErrorTransactionInsufficientCapacity);
      if (!(err instanceof ccc.ErrorTransactionInsufficientCapacity)) {
        return;
      }
      expect(err.isForChange).toBe(false);
      expect(err.amount).toBe(tx.estimateFee(1000n));
    });

    it("should succeed normally by deducting fee when target output has enough free capacity", async () => {
      const initialCapacity = ccc.fixedPointFrom(100);
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: mockCapacityCells[0].outPoint,
            cellOutput: { capacity: initialCapacity, lock },
            outputData: "0x",
          },
        ],
        outputs: [{ capacity: initialCapacity, lock }],
      });

      const [addedInputs, hasChange] = await tx.completeFeeChangeToOutput(
        signer,
        0,
        1000n,
      );

      expect(addedInputs).toBe(0);
      expect(hasChange).toBe(true);
      expect(tx.inputs).toHaveLength(1);
      const estimatedFee = tx.estimateFee(1000n);
      expect(tx.outputs[0].capacity).toBe(initialCapacity - estimatedFee);
      expect(await tx.getFee(client)).toBe(estimatedFee);
      expect(await tx.getFeeRate(client)).toBeGreaterThanOrEqual(1000n);
    });

    it("should collect inputs when target output has no free capacity and signer has funds", async () => {
      const minCapacity = ccc.fixedPointFrom(61);
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: { txHash: `0x${"00".repeat(32)}`, index: 0 },
            cellOutput: { capacity: minCapacity, lock },
            outputData: "0x",
          },
        ],
        outputs: [{ capacity: minCapacity, lock }],
      });

      const [addedInputs, hasChange] = await tx.completeFeeChangeToOutput(
        signer,
        0,
        1000n,
      );

      expect(addedInputs).toBeGreaterThan(0);
      expect(hasChange).toBe(true);
      expect(tx.inputs.length).toBe(1 + addedInputs);
      const estimatedFee = tx.estimateFee(1000n);
      expect(await tx.getFee(client)).toBe(estimatedFee);
      expect(await tx.getFeeRate(client)).toBeGreaterThanOrEqual(1000n);
      expect(tx.outputs[0].capacity).toBeGreaterThan(minCapacity);
    });

    it("should collect inputs when target output has partial free capacity but not enough for fee", async () => {
      const minCapacity = ccc.fixedPointFrom(61);
      // Leave only 50 shannons free, fee is ~355 shannons
      const partialCapacity = minCapacity + 50n;
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: { txHash: `0x${"00".repeat(32)}`, index: 0 },
            cellOutput: { capacity: partialCapacity, lock },
            outputData: "0x",
          },
        ],
        outputs: [{ capacity: partialCapacity, lock }],
      });

      const [addedInputs, hasChange] = await tx.completeFeeChangeToOutput(
        signer,
        0,
        1000n,
      );

      expect(addedInputs).toBeGreaterThan(0);
      expect(hasChange).toBe(true);
      const estimatedFee = tx.estimateFee(1000n);
      expect(await tx.getFee(client)).toBe(estimatedFee);
      expect(await tx.getFeeRate(client)).toBeGreaterThanOrEqual(1000n);
      expect(tx.outputs[0].capacity).toBeGreaterThan(minCapacity);
    });

    it("should converge when prepareTransaction changes transaction size and balance", async () => {
      const cellDep = {
        outPoint: { txHash: `0x${"4".repeat(64)}`, index: 0 },
        depType: "code" as const,
      };
      const dummyWitness = `0x${"00".repeat(100)}`;
      vi.mocked(signer.prepareTransaction).mockImplementation(
        async (txLike) => {
          const prepared = ccc.Transaction.from(txLike);
          if (prepared.cellDeps.length === 0) {
            prepared.addCellDeps(cellDep);
            prepared.setWitnessArgs(0, { lock: dummyWitness });
          }
          return prepared;
        },
      );

      const minCapacity = ccc.fixedPointFrom(61);
      const tx = ccc.Transaction.from({
        inputs: [
          {
            previousOutput: mockCapacityCells[0].outPoint,
            cellOutput: { capacity: minCapacity, lock },
            outputData: "0x",
          },
        ],
        outputs: [{ capacity: minCapacity, lock }],
      });

      const [_addedInputs, hasChange] = await tx.completeFeeChangeToOutput(
        signer,
        0,
        1000n,
      );

      expect(hasChange).toBe(true);
      expect(tx.cellDeps).toHaveLength(1);
      const estimatedFee = tx.estimateFee(1000n);
      const actualFee = await tx.getFee(client);
      expect(actualFee).toBe(estimatedFee);
      expect(await tx.getFeeRate(client)).toBeGreaterThanOrEqual(1000n);
    });

    it("should throw error for non-existed output index", () => {
      const tx = ccc.Transaction.from({
        outputs: [{ capacity: ccc.fixedPointFrom(61), lock }],
      });

      expect(() => tx.completeFeeChangeToOutput(signer, 1, 1000n)).toThrow(
        "Non-existed output to change",
      );
      expect(() => tx.completeFeeChangeToOutput(signer, -1, 1000n)).toThrow(
        "Non-existed output to change",
      );
    });
  });

  describe("Automatic Capacity Completion", () => {
    describe("CellOutput.from", () => {
      it("should not modify capacity when data is not provided", () => {
        const cellOutput = ccc.CellOutput.from({
          capacity: 100n,
          lock,
        });

        expect(cellOutput.capacity).toBe(100n);
      });

      it("should calculate capacity automatically when capacity is 0", () => {
        const outputData = "0x1234"; // 2 bytes
        const cellOutput = ccc.CellOutput.from(
          {
            capacity: 0n,
            lock,
          },
          outputData,
        );

        const expectedCapacity = cellOutput.occupiedSize + 2; // occupiedSize + outputData length
        expect(cellOutput.capacity).toBe(ccc.fixedPointFrom(expectedCapacity));
      });

      it("should calculate capacity automatically when capacity is less than min requirement", () => {
        const outputData = "0x1234"; // 2 bytes
        const cellOutput = ccc.CellOutput.from(
          {
            capacity: 1000n,
            lock,
          },
          outputData,
        );

        const expectedCapacity = cellOutput.occupiedSize + 2; // occupiedSize + outputData length
        expect(cellOutput.capacity).toBe(ccc.fixedPointFrom(expectedCapacity));
      });

      it("should calculate capacity automatically when capacity is omitted", () => {
        const outputData = "0x5678"; // 2 bytes
        const cellOutput = ccc.CellOutput.from(
          {
            lock,
          },
          outputData,
        );

        const expectedCapacity = cellOutput.occupiedSize + 2; // occupiedSize + outputData length
        expect(cellOutput.capacity).toBe(ccc.fixedPointFrom(expectedCapacity));
      });

      it("should handle empty outputData in automatic calculation", () => {
        const outputData = "0x"; // 0 bytes
        const cellOutput = ccc.CellOutput.from(
          {
            lock,
          },
          outputData,
        );

        const expectedCapacity = cellOutput.occupiedSize; // occupiedSize + 0
        expect(cellOutput.capacity).toBe(ccc.fixedPointFrom(expectedCapacity));
      });

      it("should handle long outputData in automatic calculation", () => {
        const outputData = "0x" + "12".repeat(100); // 100 bytes
        const cellOutput = ccc.CellOutput.from(
          {
            lock,
          },
          outputData,
        );

        const expectedCapacity = cellOutput.occupiedSize + 100; // occupiedSize + outputData length
        expect(cellOutput.capacity).toBe(ccc.fixedPointFrom(expectedCapacity));
      });

      it("should calculate capacity with type script", () => {
        const outputData = "0x1234"; // 2 bytes
        const cellOutput = ccc.CellOutput.from(
          {
            lock,
            type,
          },
          outputData,
        );

        const expectedCapacity = cellOutput.occupiedSize + 2; // occupiedSize (including type) + outputData length
        expect(cellOutput.capacity).toBe(ccc.fixedPointFrom(expectedCapacity));
      });

      it("should not auto-calculate when capacity is enough even with outputData", () => {
        const outputData = "0x1234"; // 2 bytes
        const explicitCapacity = ccc.fixedPointFrom(100);
        const cellOutput = ccc.CellOutput.from(
          {
            capacity: explicitCapacity,
            lock,
          },
          outputData,
        );

        expect(cellOutput.capacity).toBe(explicitCapacity);
      });
    });

    describe("CellAny.from", () => {
      it("ensures capacity when passed a CellAny instance", () => {
        const cell = ccc.CellAny.from({
          cellOutput: { lock },
          outputData: "0x",
        });
        const initialCapacity = cell.cellOutput.capacity;
        cell.outputData = `0x${"12".repeat(100)}`;

        const result = ccc.CellAny.from(cell);

        expect(result).not.toBe(cell);
        expect(cell.cellOutput.capacity).toBe(initialCapacity);
        const actual = result.cellOutput.capacity;
        const required = ccc.CellOutput.from(
          cell.cellOutput.clone(),
          cell.outputData,
        ).capacity;
        expect(actual).toBeGreaterThanOrEqual(required);
      });
    });

    describe("Transaction.from", () => {
      it("should create transaction with automatic capacity calculation for outputs", () => {
        const outputsData = ["0x1234", "0x567890"];
        const tx = ccc.Transaction.from({
          outputs: [
            {
              lock,
            },
            {
              lock,
              type,
            },
          ],
          outputsData,
        });

        // First output: lock only + 2 bytes data
        const expectedCapacity1 = 8 + lock.occupiedSize + 2; // capacity field + lock + outputData
        expect(tx.outputs[0].capacity).toBe(
          ccc.fixedPointFrom(expectedCapacity1),
        );

        // Second output: lock + type + 3 bytes data
        const expectedCapacity2 = 8 + lock.occupiedSize + type.occupiedSize + 3; // capacity field + lock + type + outputData
        expect(tx.outputs[1].capacity).toBe(
          ccc.fixedPointFrom(expectedCapacity2),
        );

        expect(tx.outputsData).toEqual([
          ccc.hexFrom("0x1234"),
          ccc.hexFrom("0x567890"),
        ]);
      });

      it("should handle mixed explicit and automatic capacity calculation", () => {
        const outputsData = ["0x12", "0x3456"];
        const explicitCapacity = ccc.fixedPointFrom(100);
        const tx = ccc.Transaction.from({
          outputs: [
            {
              capacity: explicitCapacity,
              lock,
            },
            {
              lock,
            },
          ],
          outputsData,
        });

        // First output: explicit capacity
        expect(tx.outputs[0].capacity).toBe(explicitCapacity);

        // Second output: automatic calculation
        const expectedCapacity2 = 8 + lock.occupiedSize + 2;
        expect(tx.outputs[1].capacity).toBe(
          ccc.fixedPointFrom(expectedCapacity2),
        );
      });

      it("should automatically fill capacity considering outputData while deserialization", () => {
        const data = ccc.bytesFrom(
          "0xb30000000c000000af000000a30000001c0000002000000024000000280000002c00000095000000000000000000000000000000000000006900000008000000610000001000000018000000610000000000000000000000490000001000000030000000310000009bd7e06f3ecf4be0f2fcd2188b23f1b9fcc88e5d4b65a8637b17723bbda3cce8011400000036053c1bbc237e164137c03664fe8384b2cf9b260e0000000800000002000000123404000000",
        );
        const tx = ccc.Transaction.fromBytes(data);

        // Should use outputData for calculation
        const expectedCapacity = 8 + lock.occupiedSize + 2;
        expect(tx.outputs[0].capacity).toBe(
          ccc.fixedPointFrom(expectedCapacity),
        );
      });

      it("should handle empty outputsData array", () => {
        const tx = ccc.Transaction.from({
          outputs: [
            {
              lock,
            },
          ],
          outputsData: [],
        });

        // Should use empty data for calculation
        const expectedCapacity = 8 + lock.occupiedSize + 0;
        expect(tx.outputs[0].capacity).toBe(
          ccc.fixedPointFrom(expectedCapacity),
        );
        expect(tx.outputsData).toEqual([ccc.hexFrom("0x")]);
      });

      it("should handle missing outputsData", () => {
        const tx = ccc.Transaction.from({
          outputs: [
            {
              lock,
            },
          ],
        });

        // Should use empty data for calculation
        const expectedCapacity = 8 + lock.occupiedSize + 0;
        expect(tx.outputs[0].capacity).toBe(
          ccc.fixedPointFrom(expectedCapacity),
        );
        expect(tx.outputsData).toEqual([ccc.hexFrom("0x")]);
      });

      it("should handle more outputsData than outputs", () => {
        const outputsData = ["0x12", "0x34", "0x56"];
        const tx = ccc.Transaction.from({
          outputs: [
            {
              lock,
            },
          ],
          outputsData,
        });

        // First output should use first outputData
        const expectedCapacity = 8 + lock.occupiedSize + 1;
        expect(tx.outputs[0].capacity).toBe(
          ccc.fixedPointFrom(expectedCapacity),
        );

        // All outputsData should be preserved
        expect(tx.outputsData).toEqual([
          ccc.hexFrom("0x12"),
          ccc.hexFrom("0x34"),
          ccc.hexFrom("0x56"),
        ]);
      });
    });

    describe("Transaction.addOutput", () => {
      it("should add output with automatic capacity calculation", () => {
        const tx = ccc.Transaction.default();
        const outputData = "0x1234";

        const outputCount = tx.addOutput(
          {
            lock,
          },
          outputData,
        );

        expect(outputCount).toBe(1);
        expect(tx.outputs.length).toBe(1);

        const expectedCapacity = 8 + lock.occupiedSize + 2;
        expect(tx.outputs[0].capacity).toBe(
          ccc.fixedPointFrom(expectedCapacity),
        );
        expect(tx.outputsData[0]).toBe(ccc.hexFrom(outputData));
      });

      it("should add output with type script and automatic capacity calculation", () => {
        const tx = ccc.Transaction.default();
        const outputData = "0x567890";

        tx.addOutput(
          {
            lock,
            type,
          },
          outputData,
        );

        const expectedCapacity = 8 + lock.occupiedSize + type.occupiedSize + 3;
        expect(tx.outputs[0].capacity).toBe(
          ccc.fixedPointFrom(expectedCapacity),
        );
        expect(tx.outputsData[0]).toBe(ccc.hexFrom(outputData));
      });

      it("should add output with explicit capacity", () => {
        const tx = ccc.Transaction.default();
        const outputData = "0x12";
        const explicitCapacity = ccc.fixedPointFrom(100);

        tx.addOutput(
          {
            capacity: explicitCapacity,
            lock,
          },
          outputData,
        );

        expect(tx.outputs[0].capacity).toBe(explicitCapacity);
        expect(tx.outputsData[0]).toBe(ccc.hexFrom(outputData));
      });

      it("should add output with default empty outputData", () => {
        const tx = ccc.Transaction.default();

        tx.addOutput({
          lock,
        });

        const expectedCapacity = 8 + lock.occupiedSize + 0;
        expect(tx.outputs[0].capacity).toBe(
          ccc.fixedPointFrom(expectedCapacity),
        );
        expect(tx.outputsData[0]).toBe(ccc.hexFrom("0x"));
      });

      it("should add multiple outputs with automatic capacity calculation", () => {
        const tx = ccc.Transaction.default();

        tx.addOutput({ lock }, "0x12");
        tx.addOutput({ lock, type }, "0x3456");

        expect(tx.outputs.length).toBe(2);

        // First output
        const expectedCapacity1 = 8 + lock.occupiedSize + 1;
        expect(tx.outputs[0].capacity).toBe(
          ccc.fixedPointFrom(expectedCapacity1),
        );

        // Second output
        const expectedCapacity2 = 8 + lock.occupiedSize + type.occupiedSize + 2;
        expect(tx.outputs[1].capacity).toBe(
          ccc.fixedPointFrom(expectedCapacity2),
        );

        expect(tx.outputsData).toEqual([
          ccc.hexFrom("0x12"),
          ccc.hexFrom("0x3456"),
        ]);
      });
    });

    describe("Edge Cases and Error Handling", () => {
      it("should handle CellOutput instance passed to CellOutput.from", () => {
        const originalOutput = ccc.CellOutput.from({
          capacity: 1000n,
          lock,
        });

        const result = ccc.CellOutput.from(originalOutput);
        expect(result).toBe(originalOutput); // Should return the same instance
      });

      it("should handle Cell instance passed to Cell.from", () => {
        const originalCell = ccc.Cell.from({
          outPoint: {
            txHash: "0x" + "0".repeat(64),
            index: 0,
          },
          cellOutput: {
            capacity: 1000n,
            lock,
          },
          outputData: "0x",
        });
        const initialCapacity = originalCell.cellOutput.capacity;
        originalCell.outputData = `0x${"12".repeat(100)}`;

        const result = ccc.Cell.from(originalCell);

        expect(result).not.toBe(originalCell); // Should return a new instance when invalid
        expect(originalCell.cellOutput.capacity).toBe(initialCapacity); // Original capacity unchanged
        const actual = result.cellOutput.capacity;
        const required = ccc.CellOutput.from(
          originalCell.cellOutput.clone(),
          originalCell.outputData,
        ).capacity;
        expect(actual).toBeGreaterThanOrEqual(required);
      });

      it("should handle Transaction instance passed to Transaction.from", () => {
        const originalTx = ccc.Transaction.from({
          outputs: [{ capacity: 1000n, lock }],
          outputsData: ["0x"],
        });
        const initialCapacity = originalTx.outputs[0].capacity;
        originalTx.outputsData[0] = `0x${"12".repeat(100)}`;

        const result = ccc.Transaction.from(originalTx);

        expect(result).not.toBe(originalTx); // Should return a new instance when invalid
        expect(originalTx.outputs[0].capacity).toBe(initialCapacity); // Original capacity unchanged
        const actual = result.outputs[0].capacity;
        const required = ccc.CellOutput.from(
          originalTx.outputs[0].clone(),
          originalTx.outputsData[0],
        ).capacity;
        expect(actual).toBeGreaterThanOrEqual(required);
      });

      it("should calculate minimum capacity correctly", () => {
        // Test with minimal lock script
        const minimalLock = ccc.Script.from({
          codeHash: "0x" + "0".repeat(64),
          hashType: "data",
          args: "0x",
        });

        const cellOutput = ccc.CellOutput.from(
          {
            lock: minimalLock,
          },
          "0x",
        );

        // Minimum capacity should be 8 (capacity field) + lock.occupiedSize + 0 (empty data)
        const expectedMinCapacity = 8 + minimalLock.occupiedSize;
        expect(cellOutput.capacity).toBe(
          ccc.fixedPointFrom(expectedMinCapacity),
        );
      });

      it("should handle very large outputData", () => {
        // Create 1KB of data
        const largeData = "0x" + "ff".repeat(1024);
        const cellOutput = ccc.CellOutput.from(
          {
            lock,
          },
          largeData,
        );

        const expectedCapacity = 8 + lock.occupiedSize + 1024;
        expect(cellOutput.capacity).toBe(ccc.fixedPointFrom(expectedCapacity));
      });

      it("should handle null type script correctly", () => {
        const cellOutput = ccc.CellOutput.from(
          {
            lock,
            type: null,
          },
          "0x1234",
        );

        // Should not include type script in calculation
        const expectedCapacity = 8 + lock.occupiedSize + 2;
        expect(cellOutput.capacity).toBe(ccc.fixedPointFrom(expectedCapacity));
        expect(cellOutput.type).toBeUndefined();
      });

      it("should handle empty outputData in overloaded signature", () => {
        // This tests the overloaded signature where outputData is required
        const cellOutput = ccc.CellOutput.from(
          {
            lock,
          },
          "0x", // Empty data
        );

        // Should treat empty outputData as 0 bytes
        const expectedCapacity = 8 + lock.occupiedSize + 0;
        expect(cellOutput.capacity).toBe(ccc.fixedPointFrom(expectedCapacity));
      });

      it("should verify occupiedSize calculation includes all components", () => {
        const cellOutput = ccc.CellOutput.from({
          capacity: 1000n,
          lock,
          type,
        });

        // occupiedSize should include capacity field (8 bytes) + lock + type
        const expectedOccupiedSize = 8 + lock.occupiedSize + type.occupiedSize;
        expect(cellOutput.occupiedSize).toBe(expectedOccupiedSize);
      });

      it("should verify Cell occupiedSize includes outputData", () => {
        const outputData = "0x123456";
        const cell = ccc.Cell.from({
          outPoint: {
            txHash: "0x" + "0".repeat(64),
            index: 0,
          },
          cellOutput: {
            capacity: 1000n,
            lock,
          },
          outputData,
        });

        // Cell occupiedSize should include CellOutput occupiedSize + outputData length
        const expectedOccupiedSize = cell.cellOutput.occupiedSize + 3; // 3 bytes of data
        expect(cell.occupiedSize).toBe(expectedOccupiedSize);
      });

      it("should calculate capacityFree correctly", () => {
        const outputData = "0x1234";
        const explicitCapacity = ccc.fixedPointFrom(100);
        const cell = ccc.Cell.from({
          outPoint: {
            txHash: "0x" + "0".repeat(64),
            index: 0,
          },
          cellOutput: {
            capacity: explicitCapacity,
            lock,
          },
          outputData,
        });

        const expectedFreeCapacity =
          explicitCapacity - ccc.fixedPointFrom(cell.occupiedSize);
        expect(cell.capacityFree).toBe(expectedFreeCapacity);
      });
    });

    describe("Witness Alignment", () => {
      it("should not misalign witnesses when adding input with more outputs than inputs", () => {
        const tx = ccc.Transaction.default();
        tx.addInput({
          previousOutput: {
            txHash: "0x" + "0".repeat(64),
            index: 0,
          },
          since: 0n,
        });
        tx.addOutput({ lock });
        tx.addOutput({ lock });

        // Set witness for output 1 at index 1
        tx.setWitness(1, "0x2222");
        expect(tx.witnesses).toEqual(["0x", "0x2222"]);

        // Add input 1. Since outputs (2) > inputs (1), it should not splice "0x" at index 1.
        tx.addInput({
          previousOutput: {
            txHash: "0x" + "0".repeat(64),
            index: 1,
          },
          since: 0n,
        });

        // The witness at index 1 should remain "0x2222", aligning with both input 1 and output 1
        expect(tx.witnesses).toEqual(["0x", "0x2222"]);
      });

      it("should not misalign witnesses when adding output with more inputs than outputs", () => {
        const tx = ccc.Transaction.default();
        tx.addInput({
          previousOutput: {
            txHash: "0x" + "0".repeat(64),
            index: 0,
          },
          since: 0n,
        });
        tx.addInput({
          previousOutput: {
            txHash: "0x" + "0".repeat(64),
            index: 1,
          },
          since: 0n,
        });
        tx.addOutput({ lock });

        // Set witness for input 1 at index 1
        tx.setWitness(1, "0x1111");
        expect(tx.witnesses).toEqual(["0x", "0x1111"]);

        // Add output 1. Since inputs (2) > outputs (1), it should not splice "0x" at index 1.
        tx.addOutput({ lock });

        // The witness at index 1 should remain "0x1111", aligning with both input 1 and output 1
        expect(tx.witnesses).toEqual(["0x", "0x1111"]);
      });

      it("should splice dummy witness when witnesses length is greater than both inputs and outputs", () => {
        const tx = ccc.Transaction.default();
        tx.addInput({
          previousOutput: {
            txHash: "0x" + "0".repeat(64),
            index: 0,
          },
          since: 0n,
        });
        tx.addOutput({ lock });

        // Set an extra witness (e.g., CoBuild SighashAll) at index 1
        tx.setWitness(1, "0x3333");
        expect(tx.witnesses).toEqual(["0x", "0x3333"]);

        // Add input 1. Since inputs.length (1) >= outputs.length (1), it splices "0x" to shift the extra witness.
        tx.addInput({
          previousOutput: {
            txHash: "0x" + "0".repeat(64),
            index: 1,
          },
          since: 0n,
        });
        expect(tx.witnesses).toEqual(["0x", "0x", "0x3333"]);

        // Add output 1. Since outputs.length (1) >= inputs.length (2) is false, it does not splice.
        tx.addOutput({ lock });
        expect(tx.witnesses).toEqual(["0x", "0x", "0x3333"]);
      });
    });

    describe("Invariant Capacity Normalization", () => {
      describe("CellOutput.from", () => {
        it("returns the same instance for a valid existing instance", () => {
          const minCap = ccc.fixedPointFrom(8 + lock.occupiedSize);
          const validOutput = ccc.CellOutput.from({
            capacity: minCap + 100n,
            lock,
          });
          const result = ccc.CellOutput.from(validOutput, "0x");
          expect(result).toBe(validOutput);
        });

        it("returns a new instance when existing instance has insufficient capacity", () => {
          const insufficientOutput = ccc.CellOutput.from({
            capacity: 100n,
            lock,
          });
          const data = `0x${"12".repeat(50)}`;
          const result = ccc.CellOutput.from(insufficientOutput, data);

          expect(result).not.toBe(insufficientOutput);
          expect(insufficientOutput.capacity).toBe(100n);
          const expectedMin = ccc.fixedPointFrom(
            insufficientOutput.occupiedSize + 50,
          );
          expect(result.capacity).toBe(expectedMin);
        });

        it("preserves sufficient explicit capacity", () => {
          const explicitCapacity = ccc.fixedPointFrom(200);
          const output = ccc.CellOutput.from({
            capacity: explicitCapacity,
            lock,
          });
          const result = ccc.CellOutput.from(output, "0x1234");
          expect(result).toBe(output);
          expect(result.capacity).toBe(explicitCapacity);
        });

        it("does not reduce capacity when data shrinks", () => {
          const largeData = `0x${"12".repeat(100)}`;
          const output = ccc.CellOutput.from({ lock }, largeData);
          const initialCapacity = output.capacity;

          const result = ccc.CellOutput.from(output, "0x");
          expect(result).toBe(output);
          expect(result.capacity).toBe(initialCapacity);
        });
      });

      describe("CellAny.from", () => {
        it("returns the same instance for a valid existing instance", () => {
          const cell = ccc.CellAny.from({
            cellOutput: { lock },
            outputData: "0x1234",
          });
          const result = ccc.CellAny.from(cell);
          expect(result).toBe(cell);
        });

        it("returns a new instance when capacity is insufficient without mutating original", () => {
          const cell = ccc.CellAny.from({
            cellOutput: { lock },
            outputData: "0x",
          });
          const originalCapacity = cell.cellOutput.capacity;
          cell.outputData = `0x${"12".repeat(100)}`;

          const result = ccc.CellAny.from(cell);
          expect(result).not.toBe(cell);
          expect(cell.cellOutput.capacity).toBe(originalCapacity);
          const expectedMin = ccc.fixedPointFrom(
            cell.cellOutput.occupiedSize + 100,
          );
          expect(result.cellOutput.capacity).toBe(expectedMin);
          expect(result.outputData).toBe(cell.outputData);
        });

        it("reconstructs an invalid Cell instance as CellAny", () => {
          const outPoint = { txHash: `0x${"0".repeat(64)}`, index: 0 };
          const cell = ccc.Cell.from({
            outPoint,
            cellOutput: { lock },
            outputData: "0x",
          });
          cell.outputData = `0x${"12".repeat(100)}`;

          const result = ccc.CellAny.from(cell);
          expect(result).not.toBe(cell);
          expect(result).toBeInstanceOf(ccc.CellAny);
          expect(result).not.toBeInstanceOf(ccc.Cell);
          expect(result.outPoint).toBe(cell.outPoint);
        });
      });

      describe("Cell.from", () => {
        it("returns the same instance for a valid existing Cell", () => {
          const outPoint = { txHash: `0x${"0".repeat(64)}`, index: 0 };
          const cell = ccc.Cell.from({
            outPoint,
            cellOutput: { lock },
            outputData: "0x1234",
          });
          const result = ccc.Cell.from(cell);
          expect(result).toBe(cell);
        });

        it("returns a shallowly reconstructed corrected Cell when capacity is insufficient without modifying original", () => {
          const outPoint = { txHash: `0x${"0".repeat(64)}`, index: 0 };
          const cell = ccc.Cell.from({
            outPoint,
            cellOutput: { lock },
            outputData: "0x",
          });
          const originalCapacity = cell.cellOutput.capacity;
          const originalCellOutput = cell.cellOutput;
          cell.outputData = `0x${"12".repeat(100)}`;

          const result = ccc.Cell.from(cell);
          expect(result).not.toBe(cell);
          expect(cell.cellOutput).toBe(originalCellOutput);
          expect(cell.cellOutput.capacity).toBe(originalCapacity);
          const expectedMin = ccc.fixedPointFrom(
            cell.cellOutput.occupiedSize + 100,
          );
          expect(result.cellOutput.capacity).toBe(expectedMin);
          expect(result.outputData).toBe(cell.outputData);
          expect(result.outPoint).toBe(cell.outPoint);
          expect(result.cellOutput.lock).toBe(cell.cellOutput.lock);
        });
      });

      describe("Transaction.from", () => {
        it("returns the same instance for a valid existing transaction", () => {
          const tx = ccc.Transaction.from({
            outputs: [{ lock }],
            outputsData: ["0x1234"],
          });
          const result = ccc.Transaction.from(tx);
          expect(result).toBe(tx);
        });

        it("returns a reconstructed transaction when an output capacity is insufficient without mutating original", () => {
          const tx = ccc.Transaction.from({
            outputs: [{ lock }],
            outputsData: ["0x"],
          });
          const originalOutput = tx.outputs[0];
          const originalCapacity = originalOutput.capacity;
          tx.outputsData[0] = `0x${"12".repeat(100)}`;

          const result = ccc.Transaction.from(tx);
          expect(result).not.toBe(tx);
          expect(tx.outputs[0]).toBe(originalOutput);
          expect(tx.outputs[0].capacity).toBe(originalCapacity);
          const expectedMin = ccc.fixedPointFrom(
            originalOutput.occupiedSize + 100,
          );
          expect(result.outputs[0].capacity).toBe(expectedMin);
        });

        it("shallowly reconstructs transaction in the invalid path", () => {
          const cellDep = ccc.CellDep.from({
            outPoint: { txHash: `0x${"1".repeat(64)}`, index: 0 },
            depType: "code",
          });
          const input = ccc.CellInput.from({
            previousOutput: { txHash: `0x${"2".repeat(64)}`, index: 0 },
            since: 0,
            cellOutput: ccc.CellOutput.from({ capacity: 1000n, lock }),
          });
          const tx = ccc.Transaction.from({
            cellDeps: [cellDep],
            inputs: [input],
            outputs: [{ lock, type }],
            outputsData: ["0x"],
          });
          tx.outputsData[0] = `0x${"ab".repeat(200)}`;

          const result = ccc.Transaction.from(tx);
          expect(result).not.toBe(tx);

          // Top-level arrays and invalid outputs are reconstructed
          expect(result.outputs).not.toBe(tx.outputs);
          expect(result.outputs[0]).not.toBe(tx.outputs[0]);
          expect(result.inputs).not.toBe(tx.inputs);
          expect(result.cellDeps).not.toBe(tx.cellDeps);
          expect(result.outputsData).not.toBe(tx.outputsData);

          // Unaffected entities and scripts are shallowly reused
          expect(result.cellDeps[0]).toBe(tx.cellDeps[0]);
          expect(result.inputs[0]).toBe(tx.inputs[0]);
          expect(result.outputs[0].lock).toBe(tx.outputs[0].lock);
          expect(result.outputs[0].type).toBe(tx.outputs[0].type);

          // Original transaction and outputs are not mutated
          expect(tx.outputs[0].capacity).toBe(
            ccc.fixedPointFrom(tx.outputs[0].occupiedSize),
          );
          expect(result.outputs[0].capacity).toBe(
            ccc.fixedPointFrom(tx.outputs[0].occupiedSize + 200),
          );
        });
      });

      describe("Shared-reference regressions", () => {
        it("does not inflate input-side CellOutput when input and output share the instance", () => {
          const sharedOutput = ccc.CellOutput.from({ capacity: 1000n, lock });
          const input = ccc.CellInput.from({
            previousOutput: { txHash: `0x${"3".repeat(64)}`, index: 0 },
            since: 0,
            cellOutput: sharedOutput,
          });
          const tx = new ccc.Transaction({
            version: 0n,
            cellDeps: [],
            headerDeps: [],
            inputs: [input],
            outputs: [sharedOutput],
            outputsData: [`0x${"ff".repeat(100)}`],
            witnesses: [],
          });

          const normalized = ccc.Transaction.from(tx);

          // Original shared output and input are unchanged
          expect(sharedOutput.capacity).toBe(1000n);
          expect(tx.inputs[0].cellOutput?.capacity).toBe(1000n);
          expect(tx.outputs[0].capacity).toBe(1000n);

          // Normalized transaction has corrected output and untouched input
          const expectedMin = ccc.fixedPointFrom(
            sharedOutput.occupiedSize + 100,
          );
          expect(normalized.outputs[0].capacity).toBe(expectedMin);
          expect(normalized.inputs[0].cellOutput?.capacity).toBe(1000n);
        });

        it("independently normalizes capacities when two outputs share the same CellOutput instance", () => {
          const sharedOutput = ccc.CellOutput.from({ capacity: 1000n, lock });
          const tx = new ccc.Transaction({
            version: 0n,
            cellDeps: [],
            headerDeps: [],
            inputs: [],
            outputs: [sharedOutput, sharedOutput],
            outputsData: [`0x${"11".repeat(50)}`, `0x${"22".repeat(100)}`],
            witnesses: [],
          });

          const normalized = ccc.Transaction.from(tx);

          // Original shared output is unchanged
          expect(sharedOutput.capacity).toBe(1000n);
          expect(tx.outputs[0].capacity).toBe(1000n);
          expect(tx.outputs[1].capacity).toBe(1000n);

          // Normalized outputs get independently correct capacities
          const expectedCap0 = ccc.fixedPointFrom(
            sharedOutput.occupiedSize + 50,
          );
          const expectedCap1 = ccc.fixedPointFrom(
            sharedOutput.occupiedSize + 100,
          );
          expect(normalized.outputs[0].capacity).toBe(expectedCap0);
          expect(normalized.outputs[1].capacity).toBe(expectedCap1);
          expect(normalized.outputs[0]).not.toBe(normalized.outputs[1]);
        });
      });
    });
  });
});

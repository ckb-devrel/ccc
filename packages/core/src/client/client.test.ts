import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Cell, OutPoint, Script, Transaction } from "../ckb";
import { JsonRpcTransportHttp } from "../jsonRpc/transports/http";
import { ClientCacheMemory } from "./cache/memory";
import { ClientPublicTestnet } from "./clientPublicTestnet";
import {
  ClientTransactionResponse,
  ErrorClientResolveUnknown,
  ErrorClientVerification,
} from "./clientTypes";

describe("Client", () => {
  let client: ClientPublicTestnet;

  beforeEach(() => {
    client = ClientPublicTestnet.new({
      cache: new ClientCacheMemory(),
      transport: {
        request: async () => {
          throw new Error("Unexpected request");
        },
      },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("sendTransaction", () => {
    const input = OutPoint.from({
      txHash: `0x${"1".repeat(64)}`,
      index: 0,
    });
    const dep = OutPoint.from({ txHash: input.txHash, index: 1 });
    const lock = Script.from({
      codeHash: `0x${"0".repeat(64)}`,
      hashType: "type",
      args: "0x",
    });
    let tx: Transaction;

    function unknownOutPoint(outPoint: OutPoint) {
      return new ErrorClientResolveUnknown({ data: "" }, outPoint);
    }

    beforeEach(async () => {
      tx = Transaction.from({
        inputs: [{ previousOutput: input }],
        cellDeps: [{ outPoint: dep, depType: "code" }],
        outputs: [{ capacity: 9_999_999_000n, lock }],
      });
      await client.cache.markUsable({
        outPoint: input,
        cellOutput: { capacity: 10_000_000_000n, lock },
        outputData: "0x",
      });
    });

    it("clears stale local spends after a rejected input without resending", async () => {
      const spent = OutPoint.from({ txHash: input.txHash, index: 2 });
      const abandoned = Transaction.from({
        inputs: [{ previousOutput: spent }],
        outputs: [{ capacity: 10_000_000_000n, lock }],
      });
      await client.cache.markTransactions(abandoned);
      expect(await client.cache.isUnusable(spent)).toBe(true);

      const error = unknownOutPoint(input);
      const send = vi
        .spyOn(client, "sendTransactionNoCache")
        .mockRejectedValue(error);
      const mark = vi.spyOn(client.cache, "markTransactions");

      await expect(client.sendTransaction(tx)).rejects.toBe(error);
      expect(send).toHaveBeenCalledTimes(1);
      expect(mark).not.toHaveBeenCalled();
      expect(await client.cache.getCell(input)).toBeUndefined();
      expect(await client.cache.isUnusable(spent)).toBe(false);
      expect(
        await client.cache.getTransactionResponse(abandoned.hash()),
      ).toBeUndefined();
    });

    it.each([unknownOutPoint(dep), new Error("transport timeout")])(
      "keeps the cache on an unrelated rejection: %s",
      async (error) => {
        const send = vi
          .spyOn(client, "sendTransactionNoCache")
          .mockRejectedValue(error);
        const clear = vi.spyOn(client.cache, "clear");

        await expect(client.sendTransaction(tx)).rejects.toBe(error);
        expect(send).toHaveBeenCalledTimes(1);
        expect(clear).not.toHaveBeenCalled();
        expect(await client.cache.getCell(input)).toBeDefined();
      },
    );

    it("preserves the broadcast error even when clearing fails", async () => {
      const error = unknownOutPoint(input);
      vi.spyOn(client, "sendTransactionNoCache").mockRejectedValue(error);
      const clear = vi
        .spyOn(client.cache, "clear")
        .mockRejectedValue(new Error("cache unavailable"));

      await expect(client.sendTransaction(tx)).rejects.toBe(error);
      expect(clear).toHaveBeenCalledTimes(1);
    });

    it("does not clear the cache if bookkeeping fails after broadcast", async () => {
      const error = unknownOutPoint(input);
      const send = vi
        .spyOn(client, "sendTransactionNoCache")
        .mockResolvedValue(tx.hash());
      vi.spyOn(client.cache, "markTransactions").mockRejectedValue(error);
      const clear = vi.spyOn(client.cache, "clear");

      await expect(client.sendTransaction(tx)).rejects.toBe(error);
      expect(send).toHaveBeenCalledTimes(1);
      expect(clear).not.toHaveBeenCalled();
    });
  });

  describe("getCell", () => {
    const outPoint = OutPoint.from({
      txHash: `0x${"0".repeat(64)}`,
      index: 0,
    });
    const transaction = Transaction.from({
      outputs: [
        {
          lock: {
            codeHash: `0x${"0".repeat(64)}`,
            hashType: "type",
            args: "0x",
          },
        },
      ],
    });
    const cell = Cell.from({
      ...transaction.getOutput(0)!,
      outPoint,
    });
    const txResponse = ClientTransactionResponse.from({
      transaction,
      status: "committed",
    });

    it("should return the cell from cache if it exists", async () => {
      const cacheSpy = vi
        .spyOn(client.cache, "getCell")
        .mockResolvedValue(cell);
      const getTransactionSpy = vi.spyOn(client, "getTransaction");

      const result = await client.getCell(outPoint);

      expect(result).toEqual(cell);
      expect(cacheSpy).toHaveBeenCalledWith(outPoint);
      expect(getTransactionSpy).not.toHaveBeenCalled();
    });

    it("should fetch the cell from the transaction if not in cache", async () => {
      const cacheGetSpy = vi
        .spyOn(client.cache, "getCell")
        .mockResolvedValue(undefined);
      const cacheRecordSpy = vi
        .spyOn(client.cache, "recordCells")
        .mockResolvedValue();
      const getTransactionSpy = vi
        .spyOn(client, "getTransaction")
        .mockResolvedValue(txResponse);

      const result = await client.getCell(outPoint);

      expect(result).toEqual(cell);
      expect(cacheGetSpy).toHaveBeenCalledWith(outPoint);
      expect(getTransactionSpy).toHaveBeenCalledWith(outPoint.txHash);
      expect(cacheRecordSpy).toHaveBeenCalledWith(cell);
    });

    it("should return undefined if transaction is not found", async () => {
      vi.spyOn(client.cache, "getCell").mockResolvedValue(undefined);
      vi.spyOn(client, "getTransaction").mockResolvedValue(undefined);

      const result = await client.getCell(outPoint);

      expect(result).toBeUndefined();
    });

    it("should return undefined if output is not found in transaction", async () => {
      vi.spyOn(client.cache, "getCell").mockResolvedValue(undefined);
      const anotherTx = Transaction.from({
        outputs: [],
      });
      const anotherTxResponse = {
        transaction: anotherTx,
      } as ClientTransactionResponse;
      vi.spyOn(client, "getTransaction").mockResolvedValue(anotherTxResponse);

      const result = await client.getCell(outPoint);
      expect(result).toBeUndefined();
    });
  });

  describe("findCellsByLock", () => {
    it.each(["prefix", "exact"] as const)(
      "compares default exact matching with explicit %s secondary matching",
      async (mode) => {
        const lock = Script.from({
          codeHash: `0x${"11".repeat(32)}`,
          hashType: "type",
          args: "0xa1",
        });
        const type = Script.from({
          codeHash: `0x${"22".repeat(32)}`,
          hashType: "type",
          args: "0xb2c3",
        });
        const cell = Cell.from({
          outPoint: { txHash: `0x${"33".repeat(32)}`, index: 0 },
          cellOutput: { capacity: 100, lock, type },
          outputData: "0x",
        });
        const prefixOnly = Cell.from({
          outPoint: { txHash: cell.outPoint.txHash, index: 1 },
          cellOutput: {
            capacity: 100,
            lock,
            type: { ...type, args: "0xb2c3d4" },
          },
          outputData: "0x",
        });
        await client.cache.markUsable(prefixOnly);
        const page = vi
          .spyOn(client, "findCellsPagedNoCache")
          .mockResolvedValue({ cells: [cell], lastCursor: "0x01" });

        const cells = [];
        const matches =
          mode === "exact"
            ? client.findCellsByLock(lock, type)
            : client.findCells({
                script: lock,
                scriptType: "lock",
                scriptSearchMode: "exact",
                filter: { script: type },
              });
        for await (const matched of matches) {
          cells.push(matched);
        }

        expect(cells).toEqual(mode === "exact" ? [cell] : [prefixOnly, cell]);
        expect(page).toHaveBeenCalledTimes(1);
        const [[key, order, limit, cursor]] = page.mock.calls;
        expect(key).toMatchObject({ script: lock, scriptSearchMode: "exact" });
        expect(key.filter).toMatchObject({ script: type });
        expect(key.filter?.scriptLenRange).toEqual(
          mode === "exact" ? [35n, 36n] : undefined,
        );
        expect([order, limit, cursor]).toEqual([undefined, 10, undefined]);
      },
    );
  });

  describe("findCellsPaged", () => {
    const cell = Cell.from({
      outPoint: {
        txHash: `0x${"0".repeat(64)}`,
        index: 0,
      },
      cellOutput: {
        capacity: 100,
        lock: {
          codeHash: `0x${"0".repeat(64)}`,
          hashType: "type",
          args: "0x",
        },
      },
    });
    const key = {
      script: cell.cellOutput.lock,
      scriptType: "lock" as const,
      scriptSearchMode: "exact" as const,
    };

    it("should not cache cells returned without output data", async () => {
      vi.spyOn(client, "findCellsPagedNoCache").mockResolvedValue({
        cells: [cell],
        lastCursor: "0x",
      });
      const recordCellsSpy = vi.spyOn(client.cache, "recordCells");

      await client.findCellsPaged({ ...key, withData: false });

      expect(recordCellsSpy).not.toHaveBeenCalled();
    });

    it("should cache cells returned with output data", async () => {
      vi.spyOn(client, "findCellsPagedNoCache").mockResolvedValue({
        cells: [cell],
        lastCursor: "0x",
      });
      const recordCellsSpy = vi.spyOn(client.cache, "recordCells");

      await client.findCellsPaged({ ...key, withData: true });

      expect(recordCellsSpy).toHaveBeenCalledWith([cell]);
    });
  });

  describe("ErrorClientVerification errorCode parsing", () => {
    function makeVerificationData(errorCode: number | string): string {
      return `Verification(Error { kind: Script, inner: TransactionScriptError { source: Inputs[0].Lock, cause: ValidationFailure: see error code ${errorCode} on page https://nervosnetwork.github.io/ckb-script-error-codes/by-type-hash/0x${"0".repeat(64)}.html`;
    }

    async function getError(
      data: string,
    ): Promise<ErrorClientVerification | undefined> {
      const c = ClientPublicTestnet.new({
        transport: {
          async request({ id }) {
            return {
              jsonrpc: "2.0",
              id,
              error: { code: -302, message: "failed", data },
            };
          },
        },
      });
      try {
        await c.getTip();
      } catch (e) {
        if (e instanceof ErrorClientVerification) {
          return e;
        }
      }
      return undefined;
    }

    it("should parse single-digit positive error code", async () => {
      const error = await getError(makeVerificationData(5));
      expect(error?.errorCode).toBe(5);
    });

    it("should parse multi-digit positive error code", async () => {
      const error = await getError(makeVerificationData(42));
      expect(error?.errorCode).toBe(42);
    });

    it("should parse single-digit negative error code", async () => {
      const error = await getError(makeVerificationData(-1));
      expect(error?.errorCode).toBe(-1);
    });

    it("should parse multi-digit negative error code", async () => {
      const error = await getError(makeVerificationData(-42));
      expect(error?.errorCode).toBe(-42);
    });

    it("should parse i8 lower boundary -128", async () => {
      const error = await getError(makeVerificationData(-128));
      expect(error?.errorCode).toBe(-128);
    });

    it("should parse i8 upper boundary 127", async () => {
      const error = await getError(makeVerificationData(127));
      expect(error?.errorCode).toBe(127);
    });
  });

  describe("getFeeRateStatistics and getFeeRate JSON-RPC payload serialization", () => {
    let capturedBody: string | undefined;
    let stringifiedObjects: unknown[] = [];
    let httpClient: ClientPublicTestnet;

    beforeEach(() => {
      capturedBody = undefined;
      stringifiedObjects = [];

      const originalStringify = JSON.stringify;
      vi.spyOn(JSON, "stringify").mockImplementation(function (
        this: unknown,
        value: unknown,
        ...args: unknown[]
      ) {
        stringifiedObjects.push(value);
        // @ts-expect-error spread args to original
        return originalStringify.call(this, value, ...args);
      });

      vi.stubGlobal(
        "fetch",
        vi.fn(async (_url: string, init?: RequestInit) => {
          capturedBody = init?.body as string;
          return {
            ok: true,
            json: async () => ({
              id: 0,
              jsonrpc: "2.0",
              result: { mean: "0x400", median: "0x800" },
            }),
          };
        }),
      );

      httpClient = ClientPublicTestnet.new({
        transport: new JsonRpcTransportHttp("https://example.com"),
      });
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    function assertNoBigInt(value: unknown): void {
      if (typeof value === "bigint") {
        throw new Error("Found bigint passed to JSON.stringify");
      }
      if (typeof value === "object" && value !== null) {
        for (const v of Object.values(value)) {
          assertNoBigInt(v);
        }
      }
    }

    function parsePayload(): { method: string; params: unknown[] } {
      expect(capturedBody).toBeDefined();
      return JSON.parse(capturedBody!) as {
        method: string;
        params: unknown[];
      };
    }

    it("should serialize getFeeRateStatistics(10) to hex without BigInt serialization error", async () => {
      const res = await httpClient.getFeeRateStatistics(10);
      expect(res).toEqual({ mean: 1024n, median: 2048n });

      expect(stringifiedObjects.length).toBeGreaterThan(0);
      stringifiedObjects.forEach(assertNoBigInt);

      const parsed = parsePayload();
      expect(parsed.method).toBe("get_fee_rate_statistics");
      expect(parsed.params).toEqual(["0xa"]);
    });

    it("should serialize getFeeRateStatistics(10n) to hex without BigInt serialization error", async () => {
      const res = await httpClient.getFeeRateStatistics(10n);
      expect(res).toEqual({ mean: 1024n, median: 2048n });

      stringifiedObjects.forEach(assertNoBigInt);

      const parsed = parsePayload();
      expect(parsed.method).toBe("get_fee_rate_statistics");
      expect(parsed.params).toEqual(["0xa"]);
    });

    it("should serialize getFeeRateStatistics('0xa') to hex", async () => {
      const res = await httpClient.getFeeRateStatistics("0xa");
      expect(res).toEqual({ mean: 1024n, median: 2048n });

      stringifiedObjects.forEach(assertNoBigInt);

      const parsed = parsePayload();
      expect(parsed.method).toBe("get_fee_rate_statistics");
      expect(parsed.params).toEqual(["0xa"]);
    });

    it("should preserve omitted block range behavior", async () => {
      const res = await httpClient.getFeeRateStatistics();
      expect(res).toEqual({ mean: 1024n, median: 2048n });

      stringifiedObjects.forEach(assertNoBigInt);

      const parsed = parsePayload();
      expect(parsed.method).toBe("get_fee_rate_statistics");
      expect(parsed.params).toEqual([null]);
    });

    it("should preserve explicit undefined block range behavior", async () => {
      const res = await httpClient.getFeeRateStatistics(undefined);
      expect(res).toEqual({ mean: 1024n, median: 2048n });

      stringifiedObjects.forEach(assertNoBigInt);

      const parsed = parsePayload();
      expect(parsed.method).toBe("get_fee_rate_statistics");
      expect(parsed.params).toEqual([null]);
    });

    it("should serialize getFeeRate(10) to hex and calculate fee rate", async () => {
      const res = await httpClient.getFeeRate(10);
      expect(res).toBe(2048n);

      stringifiedObjects.forEach(assertNoBigInt);

      const parsed = parsePayload();
      expect(parsed.method).toBe("get_fee_rate_statistics");
      expect(parsed.params).toEqual(["0xa"]);
    });
  });
});

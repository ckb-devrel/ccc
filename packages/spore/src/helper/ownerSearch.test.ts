import { ccc } from "@ckb-ccc/core";
import { describe, expect, it, vi } from "vitest";
import { findSporeClusters } from "../cluster/index.js";
import { packRawClusterData } from "../codec/cluster.js";
import { packRawSporeData } from "../codec/spore.js";
import { findSpores } from "../spore/index.js";

describe("Spore owner discovery", () => {
  const cases = [
    {
      name: "spores",
      fetch: findSpores,
      data: packRawSporeData({ contentType: "text/plain", content: "0x12" }),
    },
    {
      name: "clusters",
      fetch: findSporeClusters,
      data: packRawClusterData({ name: "Sample", description: "Test" }),
    },
  ];

  it.each(cases)(
    "finds $name with an exact owner filter and a prefix primary type",
    async ({ fetch, data }) => {
      const client = ccc.ClientPublicTestnet.new({
        transport: {
          request: async () => {
            throw new Error("Unexpected RPC request");
          },
        },
      });
      const lock = ccc.Script.from({
        codeHash: `0x${"11".repeat(32)}`,
        hashType: "type",
        args: "0x12",
      });
      const info = {
        codeHash: `0x${"22".repeat(32)}`,
        hashType: "type" as const,
        cellDeps: [],
      };
      const cell = ccc.Cell.from({
        outPoint: { txHash: `0x${"33".repeat(32)}`, index: 0 },
        cellOutput: {
          capacity: 100,
          lock,
          type: { ...info, args: "0x3456" },
        },
        outputData: data,
      });
      await client.cache.markUsable(
        ccc.Cell.from({
          outPoint: { txHash: cell.outPoint.txHash, index: 1 },
          cellOutput: {
            ...cell.cellOutput,
            lock: { ...lock, args: "0x1234" },
          },
          outputData: data,
        }),
      );
      const page = vi
        .spyOn(client, "findCellsPagedNoCache")
        .mockResolvedValue({ cells: [cell], lastCursor: "0x01" });

      const result = [];
      for await (const match of fetch({
        client,
        lock,
        scriptInfos: [info],
      })) {
        result.push(match.cell);
      }

      expect(result).toEqual([cell]);
      expect(page).toHaveBeenCalledTimes(1);
      const [[key, order, limit, cursor]] = page.mock.calls;
      expect(key).toMatchObject({
        script: ccc.Script.from({ ...info, args: "0x" }),
        scriptType: "type",
        scriptSearchMode: "prefix",
      });
      expect(key.filter).toMatchObject({ script: lock });
      expect(key.filter?.scriptLenRange).toEqual([34n, 35n]);
      expect([order, limit, cursor]).toEqual([undefined, 10, undefined]);
    },
  );
});

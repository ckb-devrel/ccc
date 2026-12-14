import { ccc } from "@ckb-ccc/core";
import {
  assembleCreateSporeAction,
  assembleMeltSporeAction,
  assembleTransferSporeAction,
  prepareSporeTransaction,
} from "../advanced.js";
import { sporeTransactionForComposition } from "../cobuild/index.js";
import {
  SporeDataView,
  packRawSporeData,
  unpackToRawSporeData,
} from "../codec/index.js";
import { addSporeCodeCellDeps } from "../deployment/index.js";
import {
  findSingletonCellByArgs,
  shouldIncludeAction,
} from "../helper/index.js";
import { getMutantIds, injectMutantReferences } from "../mutant/index.js";
import {
  SporeScriptInfo,
  SporeScriptInfoLike,
  getClusterScriptInfos,
  getSporeScriptInfo,
  getSporeScriptInfos,
} from "../predefined/index.js";
import { prepareCluster } from "./advanced.js";

export async function findSpore(
  client: ccc.Client,
  id: ccc.HexLike,
  scripts?: SporeScriptInfoLike[],
): Promise<
  | {
      cell: ccc.Cell;
      spore: ccc.Cell;
      sporeData: SporeDataView;
      scriptInfo: SporeScriptInfo;
    }
  | undefined
> {
  const found = await findSingletonCellByArgs(
    client,
    id,
    scripts ?? Object.values(getSporeScriptInfos(client)),
  );
  if (!found) {
    return undefined;
  }

  return {
    cell: found.cell,
    spore: found.cell,
    sporeData: unpackToRawSporeData(found.cell.outputData),
    scriptInfo: found.scriptInfo,
  };
}

export async function assertSpore(
  client: ccc.Client,
  args: ccc.HexLike,
  scripts?: SporeScriptInfoLike[],
): Promise<{
  cell: ccc.Cell;
  sporeData: SporeDataView;
  scriptInfo: SporeScriptInfo;
}> {
  const res = await findSpore(client, args, scripts);

  if (!res) {
    throw new Error(`Spore ${ccc.hexFrom(args)} not found`);
  }

  return res;
}

async function prepareMutantDependencies(
  client: ccc.Client,
  txLike: ccc.TransactionLike | undefined,
  scriptInfo: SporeScriptInfoLike,
  contentType: string,
  copyForClusterPolicy = false,
): Promise<ccc.Transaction> {
  const tx = sporeTransactionForComposition(txLike);
  if (!scriptInfo.mutantScript) {
    return scriptInfo.codePolicy || copyForClusterPolicy ? tx.clone() : tx;
  }
  if (ccc.hashTypeFrom(scriptInfo.hashType) !== "type") {
    throw new Error("Native Mutant references require a type-bound Spore");
  }
  const prepared = tx.clone();
  await injectMutantReferences({
    client,
    tx: prepared,
    mutantIds: getMutantIds(contentType),
    scripts: [scriptInfo.mutantScript],
  });
  return prepared;
}

/**
 * Create one Spore cell with the specified Spore data.
 *
 * @param params.signer who takes the responsibility to balance and sign the transaction
 * @param params.data specific format of data required by Spore protocol
 * @param params.to owner of new spore cell, signer if no provided
 * @param params.clusterMode how to process cluster cell **(if clusterId is not provided in SporeData, this parameter will be ignored)**
 *   - undefined: error if the spore has a cluster but the clusterMode is not set
 *   - lockProxy: put a cell that uses the same lock from Cluster cell in both Inputs and Outputs
 *   - clusterCell: directly put Cluster cell in Inputs and Outputs
 *   - skip: don't handle the cluster logic
 * @param params.tx the transaction skeleton, if not provided, a new one will be created
 * @param params.scriptInfo the script info of Spore cell, if not provided, the default script info will be used
 * @param params.clusterScripts reviewed Cluster deployments, including a custom type-bound profile when needed
 * @param params.scriptInfoHash the script info hash used in cobuild
 * @param params.withIntent set false to omit optional V3 Actions. Published V2 scripts retain their required Actions.
 * @returns
 *  - **tx**: a new transaction that contains created Spore cells
 *  - **id**: the sporeId of created Spore cell
 */
export async function createSpore(params: {
  signer: ccc.Signer;
  data: SporeDataView;
  to?: ccc.ScriptLike;
  clusterMode?: "lockProxy" | "clusterCell" | "skip";
  tx?: ccc.TransactionLike;
  scriptInfo?: SporeScriptInfoLike;
  clusterScripts?: SporeScriptInfoLike[];
  scriptInfoHash?: ccc.HexLike;
  withIntent?: boolean;
}): Promise<{
  tx: ccc.Transaction;
  id: ccc.Hex;
}> {
  const { signer, data, to, clusterMode, scriptInfoHash, withIntent } = params;
  const scriptInfo = params.scriptInfo ?? getSporeScriptInfo(signer.client);
  // Cluster code validation can fail independently of the Spore deployment.
  const copyForClusterPolicy =
    !!data.clusterId &&
    (clusterMode === "clusterCell" || clusterMode === "lockProxy") &&
    (
      params.clusterScripts ??
      Object.values(getClusterScriptInfos(signer.client))
    ).some((script) => script?.codePolicy !== undefined);

  // prepare transaction
  const actions = [];
  const ids: ccc.Hex[] = [];
  const tx = await prepareMutantDependencies(
    signer.client,
    params.tx,
    scriptInfo,
    data.contentType,
    copyForClusterPolicy,
  );
  await tx.completeInputsAtLeastOne(signer);

  const { script: lock } = await signer.getRecommendedAddressObj();

  // build spore cell
  const id = ccc.hashTypeId(tx.inputs[0], tx.outputs.length);
  ids.push(id);

  const packedData = packRawSporeData(data);
  tx.addOutput(
    {
      lock: to ?? lock,
      type: {
        ...scriptInfo,
        args: id,
      },
    },
    packedData,
  );

  // create spore action
  if (shouldIncludeAction(signer.client, "Spore", scriptInfo, withIntent)) {
    const output = tx.outputs[tx.outputs.length - 1];
    const createAction = assembleCreateSporeAction(
      output,
      packedData,
      scriptInfoHash,
    );
    actions.push(createAction);
  }

  // complete cellDeps
  await addSporeCodeCellDeps(tx, signer.client, scriptInfo);

  const action = await prepareCluster(
    signer,
    tx,
    data,
    clusterMode,
    scriptInfoHash,
    withIntent,
    params.clusterScripts,
  );
  if (action) {
    actions.push(action);
  }

  return {
    tx: await prepareSporeTransaction(signer, tx, actions),
    id,
  };
}

/**
 * Transfer one Spore cell
 *
 * @param params.signer who takes the responsibility to balance and sign the transaction
 * @param params.id sporeId
 * @param params.to Spore's new owner
 * @param params.tx the transaction skeleton, if not provided, a new one will be created
 * @param params.scriptInfoHash the script info hash used in cobuild
 * @param params.withIntent set false to omit optional V3 Actions. Published V2 scripts retain their required Actions.
 * @returns
 *  - **tx**: a new transaction that contains transferred Spore cells
 */
export async function transferSpore(params: {
  signer: ccc.Signer;
  id: ccc.HexLike;
  to: ccc.ScriptLike;
  tx?: ccc.TransactionLike;
  scripts?: SporeScriptInfoLike[];
  scriptInfoHash?: ccc.HexLike;
  withIntent?: boolean;
}): Promise<{
  tx: ccc.Transaction;
}> {
  const { signer, id, to, scripts, scriptInfoHash, withIntent } = params;

  const {
    cell: sporeCell,
    sporeData,
    scriptInfo: sporeScriptInfo,
  } = await assertSpore(signer.client, id, scripts);
  const tx = await prepareMutantDependencies(
    signer.client,
    params.tx,
    sporeScriptInfo,
    sporeData.contentType,
  );
  await addSporeCodeCellDeps(tx, signer.client, sporeScriptInfo);
  tx.addInput(sporeCell);
  tx.addOutput(
    {
      lock: to,
      type: sporeCell.cellOutput.type,
    },
    sporeCell.outputData,
  );

  const actions = shouldIncludeAction(
    signer.client,
    "Spore",
    sporeScriptInfo,
    withIntent,
  )
    ? [
        assembleTransferSporeAction(
          sporeCell.cellOutput,
          tx.outputs[tx.outputs.length - 1],
          scriptInfoHash,
        ),
      ]
    : [];

  return {
    tx: await prepareSporeTransaction(signer, tx, actions),
  };
}

/**
 * Melt one Spore cell
 *
 * @param params.signer who takes the responsibility to balance and sign the transaction
 * @param params.id sporeId to be melted
 * @param params.tx the transaction skeleton, if not provided, a new one will be created
 * @param params.scriptInfoHash the script info hash used in cobuild
 * @param params.withIntent set false to omit optional V3 Actions. Published V2 scripts retain their required Actions.
 * @returns
 *  - **tx**: a new transaction that contains melted Spore cell
 */
export async function meltSpore(params: {
  signer: ccc.Signer;
  id: ccc.HexLike;
  tx?: ccc.TransactionLike;
  scripts?: SporeScriptInfoLike[];
  scriptInfoHash?: ccc.HexLike;
  withIntent?: boolean;
}): Promise<{
  tx: ccc.Transaction;
}> {
  const { signer, id, scripts, scriptInfoHash, withIntent } = params;

  // build spore cell
  const {
    cell: sporeCell,
    sporeData,
    scriptInfo: sporeScriptInfo,
  } = await assertSpore(signer.client, id, scripts);
  const tx = await prepareMutantDependencies(
    signer.client,
    params.tx,
    sporeScriptInfo,
    sporeData.contentType,
  );
  await addSporeCodeCellDeps(tx, signer.client, sporeScriptInfo);
  tx.addInput(sporeCell);

  const actions = shouldIncludeAction(
    signer.client,
    "Spore",
    sporeScriptInfo,
    withIntent,
  )
    ? [assembleMeltSporeAction(sporeCell.cellOutput, scriptInfoHash)]
    : [];

  return {
    tx: await prepareSporeTransaction(signer, tx, actions),
  };
}

/** `undefined` matches every spore. `""` matches spores with no cluster id. */
function matchClusterFilter(
  sporeClusterId: ccc.HexLike | undefined,
  clusterId: ccc.HexLike | undefined,
): boolean {
  // No filter: every spore matches.
  if (clusterId === undefined) {
    return true;
  }
  // `""` keeps public spores only. Do not pass `""` to `hexFrom`.
  if (clusterId === "" || !sporeClusterId) {
    return clusterId === "" && !sporeClusterId;
  }
  // Any other cluster id is compared as hex.
  return ccc.hexFrom(sporeClusterId) === ccc.hexFrom(clusterId);
}

/**
 * Search on-chain spores under the signer's control, if cluster provided, filter spores belonging to this cluster
 *
 * @param params.signer the owner of spores
 * @param params.order the order in creation time of spores
 * @param params.clusterId the cluster that spores belong to. "" to find public spores
 * @param params.scriptInfos the deployed script infos of spores
 * @returns specified spore cells
 */
export async function* findSporesBySigner(params: {
  signer: ccc.Signer;
  order?: "asc" | "desc";
  limit?: number;
  clusterId?: ccc.HexLike;
  scriptInfos?: SporeScriptInfoLike[];
}): AsyncGenerator<{
  cell: ccc.Cell;
  spore: ccc.Cell;
  sporeData: SporeDataView;
  scriptInfo: SporeScriptInfo;
}> {
  const { signer, clusterId, scriptInfos, limit, order } = params;
  for (const scriptInfo of scriptInfos ??
    Object.values(getSporeScriptInfos(signer.client))) {
    if (!scriptInfo) {
      continue;
    }
    for await (const spore of signer.findCells(
      {
        script: {
          ...scriptInfo,
          args: [],
        },
      },
      true,
      order,
      limit,
    )) {
      const sporeData = unpackToRawSporeData(spore.outputData);
      if (matchClusterFilter(sporeData.clusterId, clusterId)) {
        yield {
          cell: spore,
          spore,
          sporeData,
          scriptInfo: SporeScriptInfo.from(scriptInfo),
        };
      }
    }
  }
}

/**
 * Search on-chain spores under the specified lock or not, if cluster provided, filter spores belonging to this cluster
 *
 * @param params.client the client to search spores
 * @param params.lock the lock of spores
 * @param params.clusterId the cluster that spores belong to. "" to find public spores
 * @param params.scriptInfos the deployed script infos of spores
 * @param params.limit the limit of spores to search
 * @param params.order the order in creation time of spores
 * @returns specified spore cells
 */
export async function* findSpores(params: {
  client: ccc.Client;
  lock?: ccc.ScriptLike;
  clusterId?: ccc.HexLike;
  scriptInfos?: SporeScriptInfoLike[];
  limit?: number;
  order?: "asc" | "desc";
}): AsyncGenerator<{
  cell: ccc.Cell;
  spore: ccc.Cell;
  sporeData: SporeDataView;
  scriptInfo: SporeScriptInfo;
}> {
  const { client, lock, clusterId, scriptInfos, limit, order } = params;
  const filter = lock
    ? ccc.ClientIndexerSearchKeyFilter.exactScript(lock)
    : undefined;
  for (const scriptInfo of scriptInfos ??
    Object.values(getSporeScriptInfos(client))) {
    if (!scriptInfo) {
      continue;
    }
    for await (const spore of client.findCells(
      {
        script: {
          ...scriptInfo,
          args: [],
        },
        scriptType: "type",
        scriptSearchMode: "prefix",
        withData: true,
        filter,
      },
      order,
      limit,
    )) {
      const sporeData = unpackToRawSporeData(spore.outputData);
      if (matchClusterFilter(sporeData.clusterId, clusterId)) {
        yield {
          cell: spore,
          spore,
          sporeData,
          scriptInfo: SporeScriptInfo.from(scriptInfo),
        };
      }
    }
  }
}

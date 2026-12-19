import {
  type Bytes,
  bytesFrom,
  type BytesLike,
  type CellAny,
  type Client,
  HasherCkb,
  type Hex,
  KnownScript,
  numLeToBytes,
  Script,
  type Transaction,
  type WitnessArgs,
} from "@ckb-ccc/core";

export const PREFIX = "0x80010101";
export const ARGS_PERSONAL = bytesFrom("ckb-sphincs+-sct", "utf8");
const MESSAGE_PERSONAL = bytesFrom("ckb-sphincs+-msg", "utf8");

export async function getDeployment(client: Client) {
  const deployment = await client.getKnownScript(KnownScript.Sphincs);
  if (deployment.hashType !== "data2" && deployment.hashType !== "type") {
    throw new Error('SPHINCS+ requires a "data2" or "type" deployment');
  }
  return deployment;
}

export function getLock(
  { codeHash, hashType }: Awaited<ReturnType<typeof getDeployment>>,
  args: Hex,
): Script {
  return Script.from({ codeHash, hashType, args });
}

function writeBytes(hasher: HasherCkb, value: BytesLike): void {
  const bytes = bytesFrom(value);
  hasher.update(numLeToBytes(bytes.length, 4)).update(bytes);
}

function writeBytesOpt(hasher: HasherCkb, value: Hex | undefined): void {
  // Molecule BytesOpt is empty for None and Uint32(length) + bytes for Some,
  // even when the inner Bytes is empty. Hash its length as another Uint32.
  if (value === undefined) {
    hasher.update(numLeToBytes(0, 4));
    return;
  }
  const bytes = bytesFrom(value);
  hasher
    .update(numLeToBytes(bytes.length + 4, 4))
    .update(numLeToBytes(bytes.length, 4))
    .update(bytes);
}

export function messageAll(
  transaction: Transaction,
  inputs: CellAny[],
  group: number[],
  witness: WitnessArgs,
): Bytes {
  // Matches ckb-fips205-utils at 082c0a19, including resolved data for every
  // input (not just this lock group) and Uint32-LE lengths (not SighashAll).
  const hasher = new HasherCkb(32, MESSAGE_PERSONAL).update(transaction.hash());
  for (const cell of inputs) {
    hasher.update(cell.cellOutput.toBytes());
    writeBytes(hasher, cell.outputData);
  }
  writeBytesOpt(hasher, witness.inputType);
  writeBytesOpt(hasher, witness.outputType);
  for (const i of group.slice(1)) {
    const raw = transaction.witnesses[i];
    if (raw !== undefined) {
      writeBytes(hasher, raw);
    }
  }
  for (const raw of transaction.witnesses.slice(transaction.inputs.length)) {
    writeBytes(hasher, raw);
  }
  return bytesFrom(hasher.digest());
}

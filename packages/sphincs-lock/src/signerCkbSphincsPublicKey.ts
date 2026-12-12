import {
  Address,
  bytesFrom,
  type BytesLike,
  type CellAny,
  type Client,
  HasherCkb,
  type Hex,
  hexFrom,
  type Script,
  Signer,
  SignerSignType,
  SignerType,
  Transaction,
  type TransactionLike,
  WitnessArgs,
} from "@ckb-ccc/core";

import {
  algorithmName,
  PARAMETER_SETS,
  type SphincsParameterSet,
  validateParameterSet,
} from "./slhDsa.js";
import {
  ARGS_PERSONAL,
  getDeployment,
  getLock,
  messageAll,
  PREFIX,
} from "./sphincsLock.js";

/** One public key with its explicitly selected SLH-DSA parameter set. @public */
export interface SphincsLockPublicKeySignerOptions {
  readonly publicKey: BytesLike;
  readonly parameterSet: SphincsParameterSet;
}

/**
 * Watch-only signer for the deployed CKB SPHINCS+ single-key lock.
 * Arbitrary message signatures and multisig are not supported.
 * @public
 */
export class SignerCkbSphincsPublicKey extends Signer {
  public readonly publicKey: Hex;
  public readonly parameterSet: SphincsParameterSet;
  private readonly args: Hex;
  private readonly witnessPrefix: string;
  private readonly signatureSize: number;
  private readonly lockSize: number;

  constructor(
    client: Client,
    { publicKey, parameterSet }: SphincsLockPublicKeySignerOptions,
  ) {
    super(client);
    validateParameterSet(parameterSet);
    const { argsFlag, witnessFlag, algorithm } = PARAMETER_SETS[parameterSet];
    const { publicKey: publicKeySize, signature: signatureSize } =
      algorithm.lengths;
    if (publicKeySize === undefined || signatureSize === undefined) {
      throw new Error("Missing SLH-DSA algorithm sizes");
    }
    this.publicKey = hexFrom(publicKey);
    this.parameterSet = parameterSet;
    if (bytesFrom(this.publicKey).length !== publicKeySize) {
      throw new Error(
        `A ${algorithmName(parameterSet)} public key must be ${publicKeySize} bytes`,
      );
    }
    this.args = new HasherCkb(32, ARGS_PERSONAL)
      .update(PREFIX + argsFlag)
      .update(this.publicKey)
      .digest();
    this.witnessPrefix = PREFIX + witnessFlag + this.publicKey.slice(2);
    this.signatureSize = signatureSize;
    this.lockSize = 5 + publicKeySize + signatureSize;
  }

  /** Sign a raw 32-byte CKB digest with pure SLH-DSA and an empty context. */
  protected signDigest(_digest: Uint8Array): BytesLike | Promise<BytesLike> {
    throw new Error("No SPHINCS+ signing backend is available");
  }

  get type(): SignerType {
    return SignerType.CKB;
  }

  get signType(): SignerSignType {
    // No arbitrary-message signing protocol is exposed for this signer.
    return SignerSignType.Unknown;
  }

  async connect(): Promise<void> {}

  async isConnected(): Promise<boolean> {
    return true;
  }

  async getInternalAddress(): Promise<string> {
    return this.getRecommendedAddress();
  }

  async getAddressObjs(): Promise<Address[]> {
    const deployment = await getDeployment(this.client);
    return [
      Address.from({
        prefix: this.client.addressPrefix,
        script: getLock(deployment, this.args),
      }),
    ];
  }

  private async resolveInputs(tx: Transaction): Promise<CellAny[]> {
    // The Cell cache and attached input metadata may come from an indexer
    // request without data. Read the immutable, full previous transaction
    // instead and verify its raw hash before using the output bytes.
    const previous = new Map<Hex, Promise<Transaction | undefined>>();
    return Promise.all(
      tx.inputs.map(async (input) => {
        const { txHash, index } = input.previousOutput;
        let pending = previous.get(txHash);
        if (!pending) {
          pending = (async () => {
            const cached =
              await this.client.cache.getTransactionResponse(txHash);
            if (cached?.transaction.hash() === txHash) {
              return cached.transaction;
            }
            const result = await this.client.getTransaction(txHash);
            return result?.transaction.hash() === txHash
              ? result.transaction
              : undefined;
          })();
          previous.set(txHash, pending);
        }
        const output = (await pending)?.getOutput(index);
        if (!output) {
          throw new Error(
            `Unable to resolve SPHINCS+ input ${txHash}:${index}`,
          );
        }
        input.cellOutput = output.cellOutput.clone();
        input.outputData = output.outputData;
        return output;
      }),
    );
  }

  private getGroup(inputs: CellAny[], lock: Script): number[] {
    const group: number[] = [];
    inputs.forEach(({ cellOutput }, i) => {
      if (cellOutput.lock.eq(lock)) {
        group.push(i);
      }
    });
    return group;
  }

  override async prepareTransaction(
    txLike: TransactionLike,
  ): Promise<Transaction> {
    const tx = Transaction.from(txLike).clone();
    const deployment = await getDeployment(this.client);
    const group = this.getGroup(
      await this.resolveInputs(tx),
      getLock(deployment, this.args),
    );
    if (!group.length) {
      return tx;
    }
    await tx.addCellDepInfos(this.client, deployment.cellDeps);
    const { witnessPrefix, signatureSize } = this;
    const placeholder = hexFrom(witnessPrefix + "00".repeat(signatureSize));
    const [first] = group;
    const witness = tx.getWitnessArgsUnsafe(first) ?? WitnessArgs.from({});
    witness.lock = placeholder;
    tx.setWitnessArgs(first, witness);
    return tx;
  }

  override async signOnlyTransaction(
    txLike: TransactionLike,
  ): Promise<Transaction> {
    const tx = Transaction.from(txLike).clone();
    const inputs = await this.resolveInputs(tx);
    const deployment = await getDeployment(this.client);
    const group = this.getGroup(inputs, getLock(deployment, this.args));
    if (!group.length) {
      return tx;
    }
    const { witnessPrefix, lockSize, signatureSize, parameterSet } = this;
    const requiredDeps = await this.client.getCellDeps(deployment.cellDeps);
    if (
      !requiredDeps.length ||
      requiredDeps.some(
        (required) => !tx.cellDeps.some((dep) => dep.eq(required)),
      )
    ) {
      throw new Error(
        "Prepare the transaction with the SPHINCS+ signer before signing",
      );
    }
    const [first] = group;
    const witness = tx.getWitnessArgsUnsafe(first);
    if (
      !witness?.lock?.startsWith(witnessPrefix) ||
      bytesFrom(witness.lock).length !== lockSize
    ) {
      throw new Error(
        "Prepare the transaction with the SPHINCS+ signer before signing",
      );
    }
    const digest = messageAll(tx, inputs, group, witness);
    const signature = bytesFrom(await this.signDigest(digest));
    if (signature.length !== signatureSize) {
      throw new Error(
        `A ${algorithmName(parameterSet)} signature must be ${signatureSize.toLocaleString("en-US")} bytes`,
      );
    }
    witness.lock = hexFrom(witnessPrefix + hexFrom(signature).slice(2));
    tx.setWitnessArgs(first, witness);
    return tx;
  }
}

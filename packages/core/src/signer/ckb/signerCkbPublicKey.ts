import { Address } from "../../address/index.js";
import { bytesFrom } from "../../bytes/index.js";
import { Script, Transaction, TransactionLike } from "../../ckb/index.js";
import {
  CellDepInfo,
  Client,
  ClientIndexerSearchKey,
  KnownScript,
} from "../../client/index.js";
import { hashCkbShort } from "../../hasher/index.js";
import { Hex, hexFrom, HexLike } from "../../hex/index.js";
import { Signer, SignerSignType, SignerType } from "../signer/index.js";
import { matchesSignerAcpLock } from "./acpLock.js";
import { SECP256K1_SIGNATURE_LENGTH } from "./secp256k1Signing.js";

const ACP_MATCH_LIMIT = 10;
const ACP_SCAN_LIMIT = 100;

/**
 * @public
 */
export class SignerCkbPublicKey extends Signer {
  get type(): SignerType {
    return SignerType.CKB;
  }

  get signType(): SignerSignType {
    return SignerSignType.CkbSecp256k1;
  }

  public readonly publicKey: Hex;

  constructor(client: Client, publicKey: HexLike) {
    super(client);
    this.publicKey = hexFrom(publicKey);

    if (bytesFrom(this.publicKey).length !== 33) {
      throw new Error("Public key must be 33 bytes!");
    }
  }

  async connect(): Promise<void> {}

  async isConnected(): Promise<boolean> {
    return true;
  }

  async getInternalAddress(): Promise<string> {
    return this.getRecommendedAddress();
  }

  async getIdentity(): Promise<string> {
    return this.publicKey;
  }

  async getAddressObjSecp256k1(): Promise<Address> {
    return Address.fromKnownScript(
      this.client,
      KnownScript.Secp256k1Blake160,
      hashCkbShort(this.publicKey),
    );
  }

  async getRecommendedAddressObj(_preference?: unknown): Promise<Address> {
    return this.getAddressObjSecp256k1();
  }

  /**
   * Returns the default address and a bounded sample of discovered ACP
   * addresses. This is not an exhaustive enumeration of ACP addresses.
   */
  async getAddressObjs(): Promise<Address[]> {
    const secp256k1 = await this.getAddressObjSecp256k1();

    const acp = await Script.fromKnownScript(
      this.client,
      KnownScript.AnyoneCanPay,
      secp256k1.script.args,
    );

    const key = ClientIndexerSearchKey.from({
      script: acp,
      scriptType: "lock",
      scriptSearchMode: "prefix",
      withData: false,
    });
    const addresses: Address[] = [];
    let matched = 0;
    let remaining = ACP_SCAN_LIMIT;
    const add = (lock: Script) => {
      if (!matchesSignerAcpLock(lock, acp)) {
        return;
      }
      matched += 1;
      if (!addresses.some(({ script }) => script.eq(lock))) {
        addresses.push(
          Address.from({ prefix: this.client.addressPrefix, script: lock }),
        );
      }
    };

    const cachedOutPoints = [];
    for await (const cell of this.client.cache.findCells(key)) {
      cachedOutPoints.push(cell.outPoint);
      add(cell.cellOutput.lock);
      remaining -= 1;
      if (matched >= ACP_MATCH_LIMIT || remaining === 0) {
        return [secp256k1, ...addresses];
      }
    }

    // Bound the RPC scan itself. findCells() can fetch more pages before
    // yielding when it skips unusable or cached cells.
    const { cells } = await this.client.findCellsPaged(key, "asc", remaining);
    for (const cell of cells.slice(0, remaining)) {
      if (
        cachedOutPoints.some((outPoint) => outPoint.eq(cell.outPoint)) ||
        (await this.client.cache.isUnusable(cell.outPoint))
      ) {
        continue;
      }
      add(cell.cellOutput.lock);
      if (matched >= ACP_MATCH_LIMIT) {
        break;
      }
    }

    return [secp256k1, ...addresses];
  }

  async getRelatedScripts(
    txLike: TransactionLike,
  ): Promise<{ script: Script; cellDeps: CellDepInfo[] }[]> {
    const tx = Transaction.from(txLike);

    const secp256k1 = await this.getAddressObjSecp256k1();
    const acp = await Script.fromKnownScript(
      this.client,
      KnownScript.AnyoneCanPay,
      secp256k1.script.args,
    );

    const scripts: { script: Script; cellDeps: CellDepInfo[] }[] = [];
    for (const input of tx.inputs) {
      const {
        cellOutput: { lock },
      } = await input.getCell(this.client);

      if (scripts.some(({ script }) => script.eq(lock))) {
        continue;
      }

      if (lock.eq(secp256k1.script)) {
        scripts.push({
          script: lock,
          cellDeps: (
            await this.client.getKnownScript(KnownScript.Secp256k1Blake160)
          ).cellDeps,
        });
      } else if (matchesSignerAcpLock(lock, acp)) {
        scripts.push({
          script: lock,
          cellDeps: (await this.client.getKnownScript(KnownScript.AnyoneCanPay))
            .cellDeps,
        });
      }
    }

    return scripts;
  }

  async prepareTransaction(txLike: TransactionLike): Promise<Transaction> {
    const tx = Transaction.from(txLike);

    await Promise.all(
      (await this.getRelatedScripts(tx)).map(async ({ script, cellDeps }) => {
        await tx.prepareSighashAllWitness(
          script,
          SECP256K1_SIGNATURE_LENGTH,
          this.client,
        );
        await tx.addCellDepInfos(this.client, cellDeps);
      }),
    );
    return tx;
  }
}

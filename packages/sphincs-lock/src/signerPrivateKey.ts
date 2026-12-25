import { Bytes, bytesFrom, type BytesLike, type Client } from "@ckb-ccc/core";

import { SignerPublicKey } from "./signerPublicKey.js";
import {
  algorithmName,
  PARAMETER_SETS,
  type SphincsParameterSet,
  validateParameterSet,
} from "./slhDsa.js";

/** One expanded FIPS 205 private key with its explicitly selected parameter set. @public */
export interface SignerPrivateKeyOptions {
  readonly privateKey: BytesLike;
  readonly parameterSet: SphincsParameterSet;
}

/**
 * Locally signs transactions with an expanded FIPS 205 private key. The
 * caller must preserve the correct parameter-set metadata when importing
 * the key; its byte length does not distinguish same-length variants.
 * @public
 */
export class SignerPrivateKey extends SignerPublicKey {
  declare private readonly signWithPrivateKey: (digest: Bytes) => Bytes;
  declare private readonly wipePrivateKey: () => void;

  constructor(
    client: Client,
    { privateKey, parameterSet }: SignerPrivateKeyOptions,
  ) {
    validateParameterSet(parameterSet);
    const { algorithm } = PARAMETER_SETS[parameterSet];
    let raw: Bytes;
    try {
      raw = bytesFrom(privateKey);
    } catch {
      // Core's bytes decoder may include the invalid source in its error.
      throw new Error("Invalid SLH-DSA private key bytes");
    }
    const privateKeySize = algorithm.lengths.secretKey;
    if (privateKeySize === undefined) {
      throw new Error("Missing SLH-DSA private key size");
    }
    if (raw.length !== privateKeySize) {
      throw new Error(
        `A ${algorithmName(parameterSet)} private key must be ${privateKeySize} bytes`,
      );
    }
    // The FIPS 205 serialized private key includes PK.seed || PK.root.
    // Noble extracts these bytes; this does not authenticate the variant.
    super(client, { publicKey: algorithm.getPublicKey(raw), parameterSet });
    // Keep the copied key and signing capability out of shallow data copies.
    const key = Bytes.from(raw);
    let isDisposed = false;
    Object.defineProperties(this, {
      signWithPrivateKey: {
        value: (digest: Bytes) => {
          // Noble accepts an all-zero key, so a wiped key must never reach it.
          if (isDisposed) {
            throw new Error("The SPHINCS+ private-key signer is disposed");
          }
          return algorithm.sign(digest, key);
        },
      },
      wipePrivateKey: {
        value: () => {
          isDisposed = true;
          key.fill(0);
        },
      },
    });
  }

  /**
   * Zeroes the signer's own copy of the private key and permanently disables
   * signing on this instance. Repeated calls are safe. Unlike `disconnect`,
   * this cannot be undone; construct a new signer to sign again.
   *
   * This is best-effort cleanup. It does not clear the `privateKey` passed to
   * the constructor, temporary copies made while decoding or signing, or
   * copies held elsewhere.
   */
  dispose(): void {
    this.wipePrivateKey();
  }

  protected override signDigest(digest: Bytes): Bytes {
    return this.signWithPrivateKey(digest);
  }
}

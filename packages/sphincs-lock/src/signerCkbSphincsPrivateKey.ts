import { bytesFrom, type BytesLike, type Client } from "@ckb-ccc/core";

import { SignerCkbSphincsPublicKey } from "./signerCkbSphincsPublicKey.js";
import {
  algorithmName,
  PARAMETER_SETS,
  type SphincsAlgorithm,
  type SphincsParameterSet,
  validateParameterSet,
} from "./slhDsa.js";

/** One expanded FIPS 205 private key with its explicitly selected parameter set. @public */
export interface SphincsLockPrivateKeySignerOptions {
  readonly privateKey: BytesLike;
  readonly parameterSet: SphincsParameterSet;
}

/**
 * Locally signs transactions with an expanded FIPS 205 private key. The
 * caller must preserve the correct parameter-set metadata when importing
 * the key; its byte length does not distinguish same-length variants.
 * @public
 */
export class SignerCkbSphincsPrivateKey extends SignerCkbSphincsPublicKey {
  readonly #privateKey: Uint8Array;
  readonly #algorithm: SphincsAlgorithm;

  constructor(
    client: Client,
    { privateKey, parameterSet }: SphincsLockPrivateKeySignerOptions,
  ) {
    validateParameterSet(parameterSet);
    const { algorithm } = PARAMETER_SETS[parameterSet];
    let raw: Uint8Array;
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
    this.#privateKey = Uint8Array.from(raw);
    this.#algorithm = algorithm;
  }

  protected override signDigest(digest: Uint8Array): Uint8Array {
    return this.#algorithm.sign(digest, this.#privateKey);
  }
}

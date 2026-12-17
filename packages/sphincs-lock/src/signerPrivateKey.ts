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
    Object.defineProperty(this, "signWithPrivateKey", {
      value: (digest: Bytes) => algorithm.sign(digest, key),
    });
  }

  protected override signDigest(digest: Bytes): Bytes {
    return this.signWithPrivateKey(digest);
  }
}

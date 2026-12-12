import {
  slh_dsa_sha2_128f,
  slh_dsa_sha2_128s,
  slh_dsa_sha2_192f,
  slh_dsa_sha2_192s,
  slh_dsa_sha2_256f,
  slh_dsa_sha2_256s,
  slh_dsa_shake_128f,
  slh_dsa_shake_128s,
  slh_dsa_shake_192f,
  slh_dsa_shake_192s,
  slh_dsa_shake_256f,
  slh_dsa_shake_256s,
} from "@noble/post-quantum/slh-dsa.js";

// Single-key script flag bytes at Nervos verifier commit 082c0a19 (docs/simple.md),
// paired with Noble's FIPS 205 parameter implementations.
/** The twelve single-key FIPS 205 parameter sets accepted by the CKB lock. @public */
export type SphincsParameterSet =
  | "sha2-128f"
  | "sha2-128s"
  | "sha2-192f"
  | "sha2-192s"
  | "sha2-256f"
  | "sha2-256s"
  | "shake-128f"
  | "shake-128s"
  | "shake-192f"
  | "shake-192s"
  | "shake-256f"
  | "shake-256s";

export type SphincsAlgorithm = typeof slh_dsa_sha2_128s;

export const PARAMETER_SETS: Record<
  SphincsParameterSet,
  { argsFlag: string; witnessFlag: string; algorithm: SphincsAlgorithm }
> = {
  "sha2-128f": {
    argsFlag: "60",
    witnessFlag: "61",
    algorithm: slh_dsa_sha2_128f,
  },
  "sha2-128s": {
    argsFlag: "62",
    witnessFlag: "63",
    algorithm: slh_dsa_sha2_128s,
  },
  "sha2-192f": {
    argsFlag: "64",
    witnessFlag: "65",
    algorithm: slh_dsa_sha2_192f,
  },
  "sha2-192s": {
    argsFlag: "66",
    witnessFlag: "67",
    algorithm: slh_dsa_sha2_192s,
  },
  "sha2-256f": {
    argsFlag: "68",
    witnessFlag: "69",
    algorithm: slh_dsa_sha2_256f,
  },
  "sha2-256s": {
    argsFlag: "6a",
    witnessFlag: "6b",
    algorithm: slh_dsa_sha2_256s,
  },
  "shake-128f": {
    argsFlag: "6c",
    witnessFlag: "6d",
    algorithm: slh_dsa_shake_128f,
  },
  "shake-128s": {
    argsFlag: "6e",
    witnessFlag: "6f",
    algorithm: slh_dsa_shake_128s,
  },
  "shake-192f": {
    argsFlag: "70",
    witnessFlag: "71",
    algorithm: slh_dsa_shake_192f,
  },
  "shake-192s": {
    argsFlag: "72",
    witnessFlag: "73",
    algorithm: slh_dsa_shake_192s,
  },
  "shake-256f": {
    argsFlag: "74",
    witnessFlag: "75",
    algorithm: slh_dsa_shake_256f,
  },
  "shake-256s": {
    argsFlag: "76",
    witnessFlag: "77",
    algorithm: slh_dsa_shake_256s,
  },
};

export function validateParameterSet(parameterSet: SphincsParameterSet): void {
  if (parameterSet === undefined) {
    throw new Error("Specify an SLH-DSA parameter set");
  }
  if (
    typeof parameterSet !== "string" ||
    !Object.hasOwn(PARAMETER_SETS, parameterSet)
  ) {
    throw new Error("Unsupported SLH-DSA parameter set");
  }
}

export function algorithmName(parameterSet: SphincsParameterSet): string {
  return `SLH-DSA-${parameterSet.slice(0, -1).toUpperCase()}${parameterSet.slice(-1)}`;
}

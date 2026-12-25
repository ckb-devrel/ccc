<p align="center">
  <a href="https://app.ckbccc.com/">
    <img alt="Logo" src="https://raw.githubusercontent.com/ckb-devrel/ccc/dev/assets/logoAndText.svg" style="height: 8rem; max-width: 90%; padding: 0.5rem 0;" />
  </a>
</p>

<h1 align="center" style="font-size: 48px;">
  CCC's Support for the SPHINCS+ Lock
</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@ckb-ccc/sphincs-lock"><img
    alt="NPM Version" src="https://img.shields.io/npm/v/%40ckb-ccc%2Fsphincs-lock"
  /></a>
  <img alt="GitHub commit activity" src="https://img.shields.io/github/commit-activity/m/ckb-devrel/ccc" />
  <img alt="GitHub last commit" src="https://img.shields.io/github/last-commit/ckb-devrel/ccc/dev" />
  <img alt="GitHub branch check runs" src="https://img.shields.io/github/check-runs/ckb-devrel/ccc/dev" />
  <a href="https://live.ckbccc.com/"><img
    alt="Playground" src="https://img.shields.io/website?url=https%3A%2F%2Flive.ckbccc.com%2F&label=Playground"
  /></a>
  <a href="https://app.ckbccc.com/"><img
    alt="App" src="https://img.shields.io/website?url=https%3A%2F%2Fapp.ckbccc.com%2F&label=App"
  /></a>
  <a href="https://docs.ckbccc.com/"><img
    alt="Docs" src="https://img.shields.io/website?url=https%3A%2F%2Fdocs.ckbccc.com%2F&label=Docs"
  /></a>
</p>

<p align="center">
  CCC - CKBers' Codebase is a one-stop solution for your CKB JS/TS ecosystem development.
  <br />
  Empower yourself with CCC to discover the unlimited potential of CKB.
  <br />
  Interoperate with wallets from different chain ecosystems.
  <br />
  Fully enabling CKB's Turing completeness and cryptographic freedom power.
</p>

An optional CKB transaction signer for Nervos's deployed
[SPHINCS+ lock](https://github.com/nervosnetwork/quantum-resistant-lock-script/tree/082c0a19ce4e0b2c0b00f7b46f423f59a30afc71),
supporting all twelve **single-key SLH-DSA parameter sets** (FIPS 205).

## Quick Start

```ts
import { ClientPublicTestnet } from "@ckb-ccc/core";
import { sphincsLock } from "@ckb-ccc/sphincs-lock";

const clientOwner = ClientPublicTestnet.open();
const signer = new sphincsLock.SignerPrivateKey(clientOwner.value, {
  privateKey: expandedPrivateKey,
  parameterSet: "sha2-128s",
});
const watchOnly = new sphincsLock.SignerPublicKey(clientOwner.value, {
  publicKey: signer.publicKey,
  parameterSet: signer.parameterSet,
});
// Dispose clientOwner when the client is no longer needed.
```

## Keys and Parameter Sets

Each signer uses one key and one explicit parameter set. Supported sets are
`sha2-128f`, `sha2-128s`, `sha2-192f`, `sha2-192s`, `sha2-256f`,
`sha2-256s`, `shake-128f`, `shake-128s`, `shake-192f`, `shake-192s`,
`shake-256f`, and `shake-256s`. For a new key, `sha2-128s` is a compact
option. For an existing key, use its original parameter set.

The private-key class requires the expanded FIPS 205 private key
(`SK.seed || SK.prf || PK.seed || PK.root`, 64, 96, or 128 bytes), **not a
key-generation seed**. It uses Noble's pure SLH-DSA with an empty context;
the watch-only class derives addresses and prepares transactions but does
not sign. Node users need Node.js 20.19 or later, as required by Noble.

**Keep the parameter set from the key's generation or backup metadata.**
Keys from different variants can have the same size, and extracting the
embedded public key does not verify the variant or root. A wrong parameter
set can produce an address your key cannot spend. Do not select a parameter
set based on the key length alone.

## Disposing a Private-Key Signer

`SignerPrivateKey` keeps its own copy of the private key. Call `dispose()` to
zero that copy and permanently disable signing on the instance. For one-shot
signing, use `try/finally`:

```ts
const signer = new sphincsLock.SignerPrivateKey(client, {
  privateKey: expandedPrivateKey, // Uint8Array
  parameterSet: "sha2-128s",
});
try {
  signedTx = await signer.signTransaction(tx);
} finally {
  signer.dispose();
  // The signer never modifies the caller's buffer.
  expandedPrivateKey.fill(0);
}
```

Wait for pending signing calls before disposing: a call that has not reached
the signing step yet is rejected. `disconnect()` does not dispose the signer.
A disposed signer cannot be re-enabled, so construct a new one to sign again.

This is best-effort cleanup of the signer's own bytes. It does not cover
garbage-collected memory, temporary copies made while decoding the key or
signing, or copies held by the caller. Pass the key as a `Uint8Array` rather
than a hex string, since strings cannot be cleared.

## Deployments

The signer uses the code hash, hash type, and cell dependencies from the
client's `KnownScript.Sphincs` entry. Pudge uses `data2` (CKB-VM v2)
with the published verifier, and mainnet uses the `type` deployment.
`data1` addresses are not supported and are distinct from `data2` addresses.

For a custom network, register its trusted deployment under
`KnownScript.Sphincs` in the client's `scripts` configuration. The signer
requires `data2` or `type` and does not infer alternative addresses.

## Signing Transactions

`prepareTransaction` adds the deployment's code cell dep and sizes the first
witness of the matching lock group before CCC estimates fees. Once inputs,
outputs, dependencies and non-signature witness fields are final, call
`signOnlyTransaction` (or use CCC's `signTransaction` to prepare then sign).
The digest uses `CKB_TX_MESSAGE_ALL`, including all previous outputs and their
data. If an input supplies both `cellOutput` and `outputData`, the signer uses
them without another lookup. Provide the actual output and data for the
outpoint. If an indexer query used `withData: false`, leave `outputData`
undefined rather than passing its placeholder `0x`; pass `0x` only when the
data is known to be empty. For incomplete inputs the signer looks up the
previous transaction and verifies its hash.

With multiple lock groups, prepare every group before collecting signatures.
A CKB RPC may require callers to select its custom-lock output policy explicitly.

Arbitrary message signatures, multisig and account migration are out of scope.

<h3 align="center">
  Read more about CCC on <a href="https://docs.ckbccc.com">our website</a> or <a href="https://github.com/ckb-devrel/ccc">GitHub Repo</a>.
</h3>

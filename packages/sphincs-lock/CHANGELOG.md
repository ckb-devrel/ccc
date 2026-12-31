# @ckb-ccc/sphincs-lock

## 0.2.0

### Minor Changes

- [#701](https://github.com/ckb-devrel/ccc/pull/701) [`0635bc5`](https://github.com/ckb-devrel/ccc/commit/0635bc5923a119865ed32efa4431e6bbcc2c2950) Thanks [@montrose](https://github.com/montrose)! - Add `dispose()` to `sphincsLock.SignerPrivateKey`. It zeroes the signer-owned private-key copy and permanently disables signing on that instance.

## 0.1.0

### Minor Changes

- [#667](https://github.com/ckb-devrel/ccc/pull/667) [`e3b7eb1`](https://github.com/ckb-devrel/ccc/commit/e3b7eb188ff7800a13309c6a6c98b0dc45c0b33c) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Add an optional CKB SPHINCS+ lock adapter with watch-only public-key and local private-key signers for all twelve single-key SLH-DSA parameter sets.

### Patch Changes

- Updated dependencies [[`0c7c651`](https://github.com/ckb-devrel/ccc/commit/0c7c6510f5ae4d76c29d5404bb723010e11d99b2), [`5c1cbef`](https://github.com/ckb-devrel/ccc/commit/5c1cbef7b1a7d2706253f542f4c04e48235048b2)]:
  - @ckb-ccc/core@1.25.1

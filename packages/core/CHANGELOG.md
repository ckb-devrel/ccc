# @ckb-ccc/core

## 2.0.0-next.2

### Major Changes

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`cc657a1`](https://github.com/ckb-devrel/ccc/commit/cc657a177e08fdd56e14befccf1e54f556dd9db4) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Make the `JsonRpcTransportWebSocket` constructor private. Use `JsonRpcTransportWebSocket.open()` and dispose the returned owner when finished.

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`6502363`](https://github.com/ckb-devrel/ccc/commit/6502363ec6a980bf04b4b360ffba465f00d910f8) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Remove the deprecated prefix-keyed Client record overload from `Address.fromString`. Pass one Client at a time and try multiple Clients explicitly when supporting multiple networks.

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`068265f`](https://github.com/ckb-devrel/ccc/commit/068265fdfdb123bcb192a78b1290f305ec438e73) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Remove the unused `preference` parameter from `Signer.getRecommendedAddress()` and `Signer.getRecommendedAddressObj()`.

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`f085313`](https://github.com/ckb-devrel/ccc/commit/f085313fa35be3fa88989a1156126ad35a22cb3d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Remove `Client.url`. A Client may use multiple endpoints or a Transport without a URL, so applications that need an endpoint must retain that configuration separately.

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`1274029`](https://github.com/ckb-devrel/ccc/commit/1274029a23bc1913bd777af0080d0a537283dacc) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Remove the deprecated `epochFrom`, `epochFromHex`, and `epochToHex` helpers. Use `Epoch.from`, `Epoch.fromNum`, and `Epoch.from(...).toPackedHex()` instead.

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`d70cb9d`](https://github.com/ckb-devrel/ccc/commit/d70cb9d44f159d90f54c3e00551a2fe1bac557f6) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Remove the deprecated numeric `Epoch` accessors. Use the named `integer`, `numerator`, and `denominator` properties instead.

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`ed42a16`](https://github.com/ckb-devrel/ccc/commit/ed42a160b15905f7ba9cda0f07a92721262a00c1) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Remove the ineffective `verbosity` and `withCycles` parameters from Client block and header methods.

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`3cb494a`](https://github.com/ckb-devrel/ccc/commit/3cb494afe98c5755f5db223183f7725b758bfb8d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Remove the deprecated `mol` aliases for `Entity`, `codec`, `Codec`, `uint`, `uintNumber`, `CodecLike`, `DecodedType`, and `EncodableType`. Import their top-level `ccc` equivalents instead.

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`1bcc9e2`](https://github.com/ckb-devrel/ccc/commit/1bcc9e21e3aa215d8f4704929fa57ea4f00a0c24) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Remove the deprecated network preference API. Wallet integrations expose one fixed-network signer per selectable network; applications should select the desired signer directly.

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`aafb18f`](https://github.com/ckb-devrel/ccc/commit/aafb18f6903222ab6e0d510aa485da6b419f24f4) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Remove `ClientJsonRpcConfig` and the legacy public constructors for JSON-RPC Clients. Use `ClientPublicMainnet.new()` or `ClientPublicTestnet.new()` with a borrowed Transport, or use `.open()` with owned endpoint URLs.

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`332aaf1`](https://github.com/ckb-devrel/ccc/commit/332aaf19c20e6fb63ec36e3e35e697e8437bdf9f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Remove `RequestorJsonRpcConfig`, the legacy positional `RequestorJsonRpc` constructor, and `RequestorJsonRpc.url`. Use `RequestorJsonRpc.new()` with a borrowed Transport or `RequestorJsonRpc.open()` with owned endpoint URLs.

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`e066488`](https://github.com/ckb-devrel/ccc/commit/e06648840ab394240ae7f08f000a1d4fa2644b31) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Remove the deprecated transaction methods `setOutputDataAt`, `getWitnessArgsAt`, `getWitnessArgsAtUnsafe`, `setWitnessArgsAt`, and `setWitnessAt`. Use their equivalents without the `At` suffix.

- [#579](https://github.com/ckb-devrel/ccc/pull/579) [`6603a14`](https://github.com/ckb-devrel/ccc/commit/6603a14f4ceefc988e30bca8f3620dc77f457ad5) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Remove the deprecated `Transaction.stringify()` method. Use the top-level `stringify(transaction)` helper instead.

### Patch Changes

- [#637](https://github.com/ckb-devrel/ccc/pull/637) [`a449a45`](https://github.com/ckb-devrel/ccc/commit/a449a45505f50cd9672056b2607df6304ae0c89a) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Publish all public packages together after merging master into next-major so their workspace dependencies use the corresponding prerelease versions.

## 2.0.0-next.1

### Major Changes

- feat(core)!: Codec.from

- feat(joy-id): address info in identity

- feat(core)!: @codec implements a default from

- fix(core)!: `getFeeRateStatistics` may returns `null` on devnet

- feat(core): `reduce` and `reduceAsync` for `Iterable`

### Minor Changes

- feat(core): `Signer.fromSignature`

- feat(core): reduce(Async) accept single value

### Patch Changes

- fix(core): occupy witness while adding output

- fix(core): enforce minimum cell capacity after output data mutations

## 2.0.0-next.0

### Major Changes

- [#425](https://github.com/ckb-devrel/ccc/pull/425) [`584a1eb`](https://github.com/ckb-devrel/ccc/commit/584a1ebeeb083904e5c2851208bc8491914b3d34) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core)!: Codec.from

- [#424](https://github.com/ckb-devrel/ccc/pull/424) [`5ebe6b6`](https://github.com/ckb-devrel/ccc/commit/5ebe6b61e2823cbb6fdbf776bdb16ef4ab83b2f6) Thanks [@github-actions](https://github.com/apps/github-actions)! - feat(joy-id): address info in identity

- [#429](https://github.com/ckb-devrel/ccc/pull/429) [`ec643ac`](https://github.com/ckb-devrel/ccc/commit/ec643ac6bbfeacd3e444ccf5970ea070a30fce8f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core)!: @codec implements a default from

- [#424](https://github.com/ckb-devrel/ccc/pull/424) [`23110d2`](https://github.com/ckb-devrel/ccc/commit/23110d2f0c90ccaf334bd4736c3e374d07913d72) Thanks [@github-actions](https://github.com/apps/github-actions)! - fix(core)!: `getFeeRateStatistics` may returns `null` on devnet

- [#424](https://github.com/ckb-devrel/ccc/pull/424) [`5e1f8d2`](https://github.com/ckb-devrel/ccc/commit/5e1f8d2d3e6ee26002e323ff0bcd1fcf54240f0b) Thanks [@github-actions](https://github.com/apps/github-actions)! - feat(core): `reduce` and `reduceAsync` for `Iterable`

### Minor Changes

- [#424](https://github.com/ckb-devrel/ccc/pull/424) [`3dd2aea`](https://github.com/ckb-devrel/ccc/commit/3dd2aea90ce235fdcc1b0b3d1e4282391ea944fe) Thanks [@github-actions](https://github.com/apps/github-actions)! - feat(core): `Signer.fromSignature`

- [#433](https://github.com/ckb-devrel/ccc/pull/433) [`2a8f542`](https://github.com/ckb-devrel/ccc/commit/2a8f542ac2aa1f117991d5737a64da90ef3b138a) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): reduce(Async) accept single value

## 1.25.1

### Patch Changes

- [#673](https://github.com/ckb-devrel/ccc/pull/673) [`0c7c651`](https://github.com/ckb-devrel/ccc/commit/0c7c6510f5ae4d76c29d5404bb723010e11d99b2) Thanks [@flaviomartil](https://github.com/flaviomartil)! - Fixes observable `prepareTransaction` behavior in `@ckb-ccc/core`. The change ensures that lock dependencies are properly included when preparing transactions, matching the expected behavior for script-ID matching on deps and full-lock matching for witnesses.

- [#685](https://github.com/ckb-devrel/ccc/pull/685) [`5c1cbef`](https://github.com/ckb-devrel/ccc/commit/5c1cbef7b1a7d2706253f542f4c04e48235048b2) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Reset the client cache when a broadcast rejects a transaction input as an unknown outpoint. This clears stale local spend exclusions and also discards other locally cached pending-transaction records and outputs. Preserve the original error and do not retry.

## 1.25.0

### Minor Changes

- [#656](https://github.com/ckb-devrel/ccc/pull/656) [`1d180e7`](https://github.com/ckb-devrel/ccc/commit/1d180e7af7fc28c954a11a5394c5f55b41724aa5) Thanks [@dqv12908](https://github.com/dqv12908)! - feat(core): add `Transaction.addNervosDaoDeposit`, `addNervosDaoWithdraw` and `addNervosDaoClaim` to build each phase of a Nervos DAO deposit, and `Transaction.addHeaderDeps` to add header deps without duplicates

- [#670](https://github.com/ckb-devrel/ccc/pull/670) [`65ed410`](https://github.com/ckb-devrel/ccc/commit/65ed4109dbdb62390f7fc87aa4c10550735275dd) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - feat(core): register the SPHINCS+ lock for mainnet and testnet

### Patch Changes

- [#662](https://github.com/ckb-devrel/ccc/pull/662) [`f4cd47f`](https://github.com/ckb-devrel/ccc/commit/f4cd47fa3545dfef90071bbb1c4cff9b88a29de7) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - fix(core)!: match secondary scripts exactly by default
  
  BREAKING CHANGE: `findCellsByLock` now matches the complete secondary type script. `findSpores` and `findSporeClusters` likewise match the complete owner lock. If you intentionally pass a partial script, use low-level `findCells` with a prefix filter instead. JoyID's CoTA lookup now explicitly retains its prefix behavior.

- [#658](https://github.com/ckb-devrel/ccc/pull/658) [`b5fef6d`](https://github.com/ckb-devrel/ccc/commit/b5fef6d5410cd922e1ac22ea42551fa4360b3a72) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Clean up abort listeners when JSON-RPC requests leave the concurrency queue and hand released slots directly to the next waiting request.

- [#660](https://github.com/ckb-devrel/ccc/pull/660) [`01a609c`](https://github.com/ckb-devrel/ccc/commit/01a609c52a9791d653d53acca2f90eccec215772) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Validate Anyone-Can-Pay lock arguments consistently during CKB signer address discovery and transaction preparation.

## 1.24.0

### Minor Changes

- [#641](https://github.com/ckb-devrel/ccc/pull/641) [`3a465c6`](https://github.com/ckb-devrel/ccc/commit/3a465c6a6f609d7a1cc0f51f50ff1e5c6e920dea) Thanks [@LusoCryptoLabs](https://github.com/LusoCryptoLabs)! - feat(core): let a wallet sign a transaction with a pseudo input over the signer JSON-RPC. The wallet side rebuilds the cell of an input that cannot exist on chain (the only input, at out point index `0xffffffff`) from the lock of the first output, and no longer looks it up

## 1.23.1

### Patch Changes

- [#591](https://github.com/ckb-devrel/ccc/pull/591) [`153844d`](https://github.com/ckb-devrel/ccc/commit/153844d4b7a542b0389b6a58a8e52c7c36433296) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): preserve consumed outputs when marking chained transactions

- [#636](https://github.com/ckb-devrel/ccc/pull/636) [`df37b27`](https://github.com/ckb-devrel/ccc/commit/df37b2778c5b2172e2344ccdd74e7f9f5e20ea43) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Reject non-2xx HTTP responses and cancel their response bodies before parsing JSON so JSON-RPC requests can try the configured fallback endpoints.

- [`f60bb74`](https://github.com/ckb-devrel/ccc/commit/f60bb7441bf8f01fc62065df767815dee920e24e) Thanks [@LusoCryptoLabs](https://github.com/LusoCryptoLabs)! - fix(core): verify JoyID signatures against the given key and message
  
  Reject unsupported JoyID key types during message verification.
  
  Verify binary passkey challenges against their original bytes while preserving text message semantics.

- [#593](https://github.com/ckb-devrel/ccc/pull/593) [`b1771d8`](https://github.com/ckb-devrel/ccc/commit/b1771d8ab57df4e748202cec4794b1e9daf2fc7c) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): ensure every matching multisig input satisfies the configured since

- [#635](https://github.com/ckb-devrel/ccc/pull/635) [`0337906`](https://github.com/ckb-devrel/ccc/commit/0337906cdb6925f6ec46b1a4c643bb8cb042487c) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Exclude data shorter than 16 bytes from `udtBalanceFrom` and its input/output balance and input-completion callers. Short data now contributes zero instead of a partial little-endian amount, without throwing. Empty data still contributes zero; complete uint128 amounts and trailing extension data retain their existing behavior. This is balance accounting, not validation of a cell or transaction, including owner-mode transactions. Consumers using this helper to decode nonstandard short amounts should use their protocol's decoder instead.

- [#604](https://github.com/ckb-devrel/ccc/pull/604) [`917545b`](https://github.com/ckb-devrel/ccc/commit/917545b0479e22d41a95690ce4d0578776e230c4) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Document WebSocket sharing restrictions and transport ownership.

## 1.23.0

### Minor Changes

- [#575](https://github.com/ckb-devrel/ccc/pull/575) [`bb6cbf4`](https://github.com/ckb-devrel/ccc/commit/bb6cbf4ad68438c84faed61d8516530c643f3f4e) Thanks [@LusoCryptoLabs](https://github.com/LusoCryptoLabs)! - Add `AddressResolver` and `ClientConfig.addressResolver`, so `Address.fromString` can resolve representations it cannot parse, such as names, with a single Client. Passing a prefix-keyed record of Clients to `Address.fromString` is now deprecated; callers supporting multiple prefixes should try each Client themselves.

- [#578](https://github.com/ckb-devrel/ccc/pull/578) [`21bf250`](https://github.com/ckb-devrel/ccc/commit/21bf2505cd9992a000da7a0c6a18b78aac67b34a) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Generalize codec decode configuration into composable decode contexts.

  - Add a backward-compatible `Context` parameter to `Codec` and `CodecLike`.
  - Infer decoder contexts in `Codec.from` and preserve them through mapping APIs.
  - Propagate and combine child contexts across Molecule codec combinators.
  - Forward optional decode contexts through `Entity.decode` and `Entity.fromBytes`.
  - Keep `isExtraFieldIgnored` as Table-specific behavior while supporting deeply nested compatible decoding.

- [#573](https://github.com/ckb-devrel/ccc/pull/573) [`8b650f0`](https://github.com/ckb-devrel/ccc/commit/8b650f0f06853923a6fa8cf9202f2854d215cf33) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): add fixedUnion for fixed-size molecule union compositions

  - Introduce `mol.fixedUnion` to support fixed-size Molecule union extensions.
  - Require all variants to have the same positive safe integer `byteLength`.
  - Produce fixed-size codec (`byteLength = variantByteLength + 4`) that can be embedded into `mol.struct`, `mol.array`, and produces FixVec binary format in `mol.vector`.
  - Support custom tag ID mappings with strict schema validation.

- [#573](https://github.com/ckb-devrel/ccc/pull/573) [`de94e2c`](https://github.com/ckb-devrel/ccc/commit/de94e2c06778af3bcc413dd10f755806874afe45) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core)!: treat molecule union as dynamic-size type

  **BREAKING CHANGE**: In compliance with the Molecule specification (RFC 0008), standard `mol.union` is now strictly treated as a dynamic-size type (`byteLength` is `undefined`), regardless of whether all variants share identical byte lengths.

  Impact & Migration:
  - When composed inside `mol.vector`, `mol.vector(mol.union(...))` now produces the canonical Molecule dynamic vector (DynVec) binary layout (`[full_size: uint32][offset_0]...[item_0]...`) instead of fixed vector (FixVec).
  - Standalone encoding/decoding of a union item (`[item_id: uint32][payload]`) is unchanged.
  - Standard `mol.union` can no longer be nested directly inside fixed-size containers (`mol.struct`, `mol.array`, `mol.fixedItemVec`).
  - If you require fixed-size union layout for equal-length variants (FixVec in vector, or embedding in struct/array), use `mol.fixedUnion` (available via `@ckb-ccc/core`).

### Patch Changes

- [#577](https://github.com/ckb-devrel/ccc/pull/577) [`b21b27d`](https://github.com/ckb-devrel/ccc/commit/b21b27d4d29484b255d95105f6079ebb688b0e5c) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Deprecate the ineffective `verbosity` and `withCycles` parameters on Client methods.

- [#574](https://github.com/ckb-devrel/ccc/pull/574) [`a7bcb6d`](https://github.com/ckb-devrel/ccc/commit/a7bcb6d4db3e5255d9178a654a872050f86523ce) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Fix in-memory cache partial matching to support interior byte sequences.

- [#571](https://github.com/ckb-devrel/ccc/pull/571) [`6946dd1`](https://github.com/ckb-devrel/ccc/commit/6946dd123400954a21eccfa71a0fb5b4af271051) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): avoid mutating existing transaction entities during capacity normalization

  Invalid existing `CellOutput`, `Cell`, `CellAny`, and `Transaction` instances are now reconstructed instead of being repaired in place.

- [#573](https://github.com/ckb-devrel/ccc/pull/573) [`3506c09`](https://github.com/ckb-devrel/ccc/commit/3506c09a5d16f4ec33ed379b73951b47434e2370) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Reject zero-size and non-safe-integer parameters in Molecule fixed-size types.

  - Validate constructor arguments for `mol.fixedItemVec`, `mol.array`, and `mol.struct` with `Number.isSafeInteger(val) && val > 0`.
  - Reject zero-item or non-safe-integer count in `mol.array(itemCodec, 0)`.
  - Reject empty-field structs `mol.struct({})` and structs containing zero-length fields.
  - Validate that cumulative struct byte length and array byte length remain within the JavaScript safe integer range.

- [#573](https://github.com/ckb-devrel/ccc/pull/573) [`665931f`](https://github.com/ckb-devrel/ccc/commit/665931f2e040cc19503f4924453cf9d8d8bec5e8) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Validate Molecule Table and DynVec headers and offsets strictly.

  - Validate header total size matches buffer byte length.
  - Validate field offsets count, 4-byte alignment, non-decreasing order, and offsets within payload bounds.
  - Validate offsets for all fields in the Table header, including trailing fields omitted by the schema for forward compatibility.
  - Disallow non-empty Table schemas from matching empty byte buffers, while properly supporting empty Table schemas.

- [#573](https://github.com/ckb-devrel/ccc/pull/573) [`2c91baa`](https://github.com/ckb-devrel/ccc/commit/2c91baaeb7090442264c2067defaa2c34d1d067f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Validate tag length, schema, and custom field IDs in Molecule Union.

  - Reject inputs with fewer than 4 bytes during Union decoding.
  - Strictly validate custom variant ID mappings: require unique valid uint32 IDs with an exact key match to the union layout, and reject non-enumerable or prototype-inherited properties.
  - Throw structured and descriptive errors (`unknown union field index ...`) when decoding an unrecognized tag ID.

## 1.22.1

### Patch Changes

- [#565](https://github.com/ckb-devrel/ccc/pull/565) [`90891c1`](https://github.com/ckb-devrel/ccc/commit/90891c15049cba439e041acb93868d0d9865d848) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): ensure fee-completion convergence and prevent sub-occupied outputs

- [#567](https://github.com/ckb-devrel/ccc/pull/567) [`5be7663`](https://github.com/ckb-devrel/ccc/commit/5be7663ce5857f75c349d111fd6983396365f308) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Serialize `getFeeRateStatistics` block range parameter to hex to avoid BigInt serialization error.

- [#563](https://github.com/ckb-devrel/ccc/pull/563) [`99c24ee`](https://github.com/ckb-devrel/ccc/commit/99c24ee6b93ed909aa601c3b4580732d320c14ec) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Fix `fixedPointFrom` and `fixedPointToString` handling of negative fractional values.

## 1.22.0

### Minor Changes

- [#547](https://github.com/ckb-devrel/ccc/pull/547) [`3ef932a`](https://github.com/ckb-devrel/ccc/commit/3ef932a471f72704502a708241a960ee44d00377) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Add `abortSignalToPromise` for converting an abort signal into a rejecting promise.

- [#547](https://github.com/ckb-devrel/ccc/pull/547) [`0d5cd4b`](https://github.com/ckb-devrel/ccc/commit/0d5cd4bc7113686675dfa5c94a1abacfb9b3e073) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Add `waitForAvailability` for waiting until the browser page is visible and
  online, while resolving immediately in non-browser environments.

- [#547](https://github.com/ckb-devrel/ccc/pull/547) [`7d5781b`](https://github.com/ckb-devrel/ccc/commit/7d5781be9dc48dc0439d173f6aa45f2281c3ac8c) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Add per-request cancellation and timeout options to JSON-RPC transports.
  WebSocket and libp2p transports now cancel individual operations without
  interrupting unrelated requests, and JSON-RPC errors are exposed as
  `JsonRpcError` instances.

- [#547](https://github.com/ckb-devrel/ccc/pull/547) [`72309f6`](https://github.com/ckb-devrel/ccc/commit/72309f666471720d4e808c39916a630aa21891f7) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Add a cancellable retry utility with finite and repeating delay schedules.

- [#547](https://github.com/ckb-devrel/ccc/pull/547) [`4cddf9b`](https://github.com/ckb-devrel/ccc/commit/4cddf9bfad50036672dfa3d29c89baea6af1e237) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Add provider sessions and recover lost signer JSON-RPC responses with request
  retries and rate-limited `get_result` polling.

### Patch Changes

- [#549](https://github.com/ckb-devrel/ccc/pull/549) [`26f9c4d`](https://github.com/ckb-devrel/ccc/commit/26f9c4d0d77d35bfba0d74483458a24a2077fac9) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Avoid caching cell results requested without output data.

- [#541](https://github.com/ckb-devrel/ccc/pull/541) [`7680821`](https://github.com/ckb-devrel/ccc/commit/7680821e0c113a790f00e0fe53e0d69f92588ce4) Thanks [@fghdotio](https://github.com/fghdotio)! - Apply the documented `signPsbt` defaults consistently across BTC wallets.

  - UniSat and OKX now translate `SignPsbtOptions` into the wallet's own
    `{ autoFinalized, toSignInputs }` shape instead of forwarding the CCC
    options as-is, so `autoFinalized` defaults to `true` and `inputsToSign` is
    no longer silently ignored. `UniSatA.Provider.signPsbt` is now typed with
    the wallet's actual option shape, exposed as `UniSatA.SignPsbtOptions`.
  - JoyID now sends `inputsToSign` as the `toSignInputs` field it expects,
    instead of silently dropping it.
  - Xverse now finalizes the requested inputs locally when `autoFinalized` is
    enabled, since its `signPsbt` RPC returns unfinalized PSBTs and has no
    finalize option.

- [#540](https://github.com/ckb-devrel/ccc/pull/540) [`7d98b67`](https://github.com/ckb-devrel/ccc/commit/7d98b67137927b39577fa5429f1fa18a7242f88b) Thanks [@LusoCryptoLabs](https://github.com/LusoCryptoLabs)! - Document that `getCellDeps` resolves a cell dep with a type script on-chain, so a spent
  outpoint in the known-script tables is expected rather than a bug, and that a dep
  without a type script is used as written.

## 1.21.0

### Minor Changes

- [#532](https://github.com/ckb-devrel/ccc/pull/532) [`182b880`](https://github.com/ckb-devrel/ccc/commit/182b880bd6343b7ecdc1f5732c1f72cd5a22a44d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Add optional AbortSignal support to `sleep`.

## 1.20.1

### Patch Changes

- [#523](https://github.com/ckb-devrel/ccc/pull/523) [`58b3b4d`](https://github.com/ckb-devrel/ccc/commit/58b3b4d307f5eb65f5f710127cb3bd5bf3191d22) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Cache successful read-only JSON-RPC signer requests for the lifetime of the
  signer, while retrying failures and invalidating cached data on replacement.

- [#526](https://github.com/ckb-devrel/ccc/pull/526) [`fc937f0`](https://github.com/ckb-devrel/ccc/commit/fc937f08f9e33c852697831dc5b17a9423fd9e3f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Prevent UDT input selection from collecting a different type script whose args
  only prefix-match the requested UDT.

## 1.20.0

### Minor Changes

- [#498](https://github.com/ckb-devrel/ccc/pull/498) [`6cfe9e1`](https://github.com/ckb-devrel/ccc/commit/6cfe9e1db55e520cf4347b45b704df90f7dfe331) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): add `Owner.map` and `OwnerAggregated`

- [#498](https://github.com/ckb-devrel/ccc/pull/498) [`88c8df6`](https://github.com/ckb-devrel/ccc/commit/88c8df68d75b36d7adf0cfb8598091056ac0c798) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): add ownership-aware `open` APIs for JSON-RPC clients and transports

- [#496](https://github.com/ckb-devrel/ccc/pull/496) [`095fb8f`](https://github.com/ckb-devrel/ccc/commit/095fb8fc754ba54e89aec8c3e58b88b6c373ec2a) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): json rpc id can be string

- [#503](https://github.com/ckb-devrel/ccc/pull/503) [`eff7117`](https://github.com/ckb-devrel/ccc/commit/eff7117b84b008ac9b7835d355a92f85a19c634e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): add `SignerJsonRpc` and `buildSignerJsonRpcHandler` for remote
  signers, plus an `AbortSignal.any` compatibility helper.

- [#487](https://github.com/ckb-devrel/ccc/pull/487) [`5f2a6ab`](https://github.com/ckb-devrel/ccc/commit/5f2a6ab0a41b9b0c819c7fc62d6eb0b22a8288e6) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): improve JSON-RPC transport types and cleanup

  Clear HTTP/WebSocket request timers and pending state.

- [#498](https://github.com/ckb-devrel/ccc/pull/498) [`4fabb6a`](https://github.com/ckb-devrel/ccc/commit/4fabb6afbd58aee7d4bfb792660f82fe673ffbb9) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): add `OwnerRefCount` for shared resource ownership

- [#497](https://github.com/ckb-devrel/ccc/pull/497) [`235cd97`](https://github.com/ckb-devrel/ccc/commit/235cd9788543e300e4dceef20ad664a4666feba2) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core)!: replace `Buffer`-based byte encoding with `uint8array-extras`

  - Remove the legacy `ascii`, `binary`, `latin1`, `ucs2`, and `utf16le` encodings
  - Use consistent strict validation for implicit and explicit hex input

- [#498](https://github.com/ckb-devrel/ccc/pull/498) [`463846d`](https://github.com/ckb-devrel/ccc/commit/463846d99e7123846286b3c6a9811b75e5a58437) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): add `Owner` and `OwnerUnique` for explicit resource ownership

- [#494](https://github.com/ckb-devrel/ccc/pull/494) [`f6aafb2`](https://github.com/ckb-devrel/ccc/commit/f6aafb2886ad747fed24e218f9b9b54e15071ee9) Thanks [@Hanssen0](https://github.com/Hanssen0)! - refactor(core): rename JSON-RPC transport APIs with the `JsonRpcTransport` prefix

  - `Transport` is now `JsonRpcTransport`
  - `TransportHttp` is now `JsonRpcTransportHttp`
  - `TransportWebSocket` is now `JsonRpcTransportWebSocket`
  - `TransportFallback` is now `JsonRpcTransportFallback`

### Patch Changes

- [#516](https://github.com/ckb-devrel/ccc/pull/516) [`1c74033`](https://github.com/ckb-devrel/ccc/commit/1c74033df94fc11b61296c6fc00e9955ff602c72) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Fix DAO claim epoch calculation when the deposit and withdrawal epoch fractions are equal.

- [#489](https://github.com/ckb-devrel/ccc/pull/489) [`cdc5b1a`](https://github.com/ckb-devrel/ccc/commit/cdc5b1ac13ce73fa60d79b90cb0400f860f93f27) Thanks [@github-actions](https://github.com/apps/github-actions)! - perf([#495](https://github.com/ckb-devrel/ccc/issues/495)): replace `Uint8Array.slice` with `subarray`

## 1.19.1

### Patch Changes

- [#485](https://github.com/ckb-devrel/ccc/pull/485) [`9b5e9c6`](https://github.com/ckb-devrel/ccc/commit/9b5e9c6439f0bbb4c24f9e8bd99e94c3c374dff1) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(connector): expose selectable wallet networks as separate signers

## 1.19.0

### Minor Changes

- [#478](https://github.com/ckb-devrel/ccc/pull/478) [`2bec687`](https://github.com/ckb-devrel/ccc/commit/2bec687b6ec25449665c2d8e98d1a433b14b9d90) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Add `Proxy.Base` for creating wrappers that forward inherited members to an inner object

## 1.18.2

### Patch Changes

- [#419](https://github.com/ckb-devrel/ccc/pull/419) [`81ca371`](https://github.com/ckb-devrel/ccc/commit/81ca3713edd3c74968e391e48e9a36978435c45f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): occupy witness while adding output

- [#459](https://github.com/ckb-devrel/ccc/pull/459) [`efb7b77`](https://github.com/ckb-devrel/ccc/commit/efb7b7780fa793226cf4dd792c5bc11acbcde969) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): enforce minimum cell capacity after output data mutations

## 1.18.1

### Patch Changes

- [#454](https://github.com/ckb-devrel/ccc/pull/454) [`2afb50a`](https://github.com/ckb-devrel/ccc/commit/2afb50ab2059e04c9b2f0475f658a51ee02bc424) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - fix(core): Fix parsing of multi-digit CKB script error code

## 1.18.0

### Minor Changes

- [#449](https://github.com/ckb-devrel/ccc/pull/449) [`09042bb`](https://github.com/ckb-devrel/ccc/commit/09042bb3a8e4058e3ce78368284c8b0c06acf35f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): `SignerCkbAlwaysSuccess`

### Patch Changes

- [#448](https://github.com/ckb-devrel/ccc/pull/448) [`8c148af`](https://github.com/ckb-devrel/ccc/commit/8c148af2e2290630b0fe32464df62faae3f989cd) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - fix(core): Fix concurrent client requests skipping healthy RPC fallback

- [#446](https://github.com/ckb-devrel/ccc/pull/446) [`2bf3eeb`](https://github.com/ckb-devrel/ccc/commit/2bf3eeba9d903f98c538ad552c9aafb0003ad3f6) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): respect `Signer.prepareTransaction` return value in `Transaction.completeFee`

  Fix underestimated fees when `Signer.prepareTransaction` returns a new transaction, including when the transaction and signer come from different `@ckb-ccc/core` instances.

- [#452](https://github.com/ckb-devrel/ccc/pull/452) [`fd8ed22`](https://github.com/ckb-devrel/ccc/commit/fd8ed2228041a773d9baa7326dd391d312a965fa) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): release JSON-RPC concurrency slots after transport errors

## 1.17.0

### Minor Changes

- [#430](https://github.com/ckb-devrel/ccc/pull/430) [`eb806a1`](https://github.com/ckb-devrel/ccc/commit/eb806a171356a35200fccb46667da5574b350609) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): UnionMatchHandlers

- [#432](https://github.com/ckb-devrel/ccc/pull/432) [`235676f`](https://github.com/ckb-devrel/ccc/commit/235676f5a7edb0ed95a0909bf530767e35952ffa) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): union codec accepts BaseUnion

- [#438](https://github.com/ckb-devrel/ccc/pull/438) [`a85cb75`](https://github.com/ckb-devrel/ccc/commit/a85cb75134bbb81af0587aa78e1105f890f3b203) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): add indexed transaction accessors

- [#438](https://github.com/ckb-devrel/ccc/pull/438) [`4c96c9a`](https://github.com/ckb-devrel/ccc/commit/4c96c9ada3a2a626fdd976caff55356c58aa59de) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): deprecate transaction At methods

### Patch Changes

- [#437](https://github.com/ckb-devrel/ccc/pull/437) [`4cd2517`](https://github.com/ckb-devrel/ccc/commit/4cd25172b3ce89c219a0536393a62667df7edf9d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): `getFeeRateStatistics` throws when the response is `null`

- [#438](https://github.com/ckb-devrel/ccc/pull/438) [`a80ca8d`](https://github.com/ckb-devrel/ccc/commit/a80ca8dee79a97b034ff430d148eb3db896690eb) Thanks [@Hanssen0](https://github.com/Hanssen0)! - refactor: migrate deprecated transaction methods

## 1.16.1

### Patch Changes

- [#427](https://github.com/ckb-devrel/ccc/pull/427) [`48fbea0`](https://github.com/ckb-devrel/ccc/commit/48fbea094a64587fa2bd265d5c4e0a61d5a5e28b) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): molecule codec recursive error message

## 1.16.0

### Minor Changes

- [#423](https://github.com/ckb-devrel/ccc/pull/423) [`209f332`](https://github.com/ckb-devrel/ccc/commit/209f3322ffc22860b1ad43f31cbf51322493b3d9) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Args type parameter in `Constructor` type

- [#418](https://github.com/ckb-devrel/ccc/pull/418) [`ac8dba2`](https://github.com/ckb-devrel/ccc/commit/ac8dba21ab899b707e46236aa40b9e12566f9c8a) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Entity.Base extends Entity now

- [#416](https://github.com/ckb-devrel/ccc/pull/416) [`52309a4`](https://github.com/ckb-devrel/ccc/commit/52309a442a48f1c376fa65813ba56bcceb405b90) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): add `KnownScript.SUdt`

## 1.15.0

### Minor Changes

- [#392](https://github.com/ckb-devrel/ccc/pull/392) [`98597b5`](https://github.com/ckb-devrel/ccc/commit/98597b56eb6eeb029b72ea963649155dfe1f4215) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Add `bytesLen` and `bytesLenUnsafe` utilities

- [#387](https://github.com/ckb-devrel/ccc/pull/387) [`bef9d0a`](https://github.com/ckb-devrel/ccc/commit/bef9d0a037fba045eab24d7ad55400fa26fbbffd) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): relax `@ccc.codec`'s type restriction

- [#349](https://github.com/ckb-devrel/ccc/pull/349) [`8067a08`](https://github.com/ckb-devrel/ccc/commit/8067a08de041ffd7a624adea0b594eb283e2634e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): multisig Signers

- [#385](https://github.com/ckb-devrel/ccc/pull/385) [`7019a1a`](https://github.com/ckb-devrel/ccc/commit/7019a1a7f765dfa7940cdfe51474bcd347f18ec6) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): `Transaction.getWitnessArgsAtUnsafe`

- [#390](https://github.com/ckb-devrel/ccc/pull/390) [`9beee4d`](https://github.com/ckb-devrel/ccc/commit/9beee4d7f39e4b4b19919c5feb86e1c8be0e089d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): `signMessageSecp256k1`

- [#389](https://github.com/ckb-devrel/ccc/pull/389) [`0eb8435`](https://github.com/ckb-devrel/ccc/commit/0eb8435d9694602fce3b7e6a95f04f793452a88d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): `hashCkbShort`

### Patch Changes

- [#391](https://github.com/ckb-devrel/ccc/pull/391) [`2d4e701`](https://github.com/ckb-devrel/ccc/commit/2d4e701e54e9bf5247c2363490009acc5606c0ea) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: `hexFrom` passes through normalized hex; `numToHex` now throws on negative values

## 1.14.0

### Minor Changes

- [#381](https://github.com/ckb-devrel/ccc/pull/381) [`46cc045`](https://github.com/ckb-devrel/ccc/commit/46cc045a3eefe9ba6625482dc7f740a0c59c99d4) Thanks [@Hanssen0](https://github.com/Hanssen0)! - chore: bump packages

## 1.13.0

### Minor Changes

- [#337](https://github.com/ckb-devrel/ccc/pull/337) [`1148a5c`](https://github.com/ckb-devrel/ccc/commit/1148a5c403cde985fb4ba713ccfa0c163d287174) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): extract a universal `Codec` from `mol.Codec`

- [#314](https://github.com/ckb-devrel/ccc/pull/314) [`bf0f8d8`](https://github.com/ckb-devrel/ccc/commit/bf0f8d8ca011e627821445a10bc38519510e5b9d) Thanks [@phroi](https://github.com/phroi)! - feat(Epoch): transform `Epoch` into a class and add utilities

- [#346](https://github.com/ckb-devrel/ccc/pull/346) [`a803d5f`](https://github.com/ckb-devrel/ccc/commit/a803d5fba8d0e082c6aba14db156856025402e72) Thanks [@fghdotio](https://github.com/fghdotio)! - feat(core): add BTC PSBT signing support

  - Add `SignerBtc.signPsbt()`, `signAndBroadcastPsbt()`, and `broadcastPsbt()` for signing and broadcasting PSBTs
  - Add `SignPsbtOptions` and `InputToSign` for configuring PSBT signing

- [#314](https://github.com/ckb-devrel/ccc/pull/314) [`bf0f8d8`](https://github.com/ckb-devrel/ccc/commit/bf0f8d8ca011e627821445a10bc38519510e5b9d) Thanks [@phroi](https://github.com/phroi)! - feat(core): `mol.padding` for padding codec

- [#359](https://github.com/ckb-devrel/ccc/pull/359) [`6727ffe`](https://github.com/ckb-devrel/ccc/commit/6727ffe05f60e6bfb2060a565c19acb0fd0f375e) Thanks [@phroi](https://github.com/phroi)! - feat(core): add isDaoOutputLimitExceeded utility for NervosDAO 64-output guard

- [#337](https://github.com/ckb-devrel/ccc/pull/337) [`a526890`](https://github.com/ckb-devrel/ccc/commit/a5268909ea9d61c4e2f5187a43e2318327b27cae) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): add known script did ckb

- [#380](https://github.com/ckb-devrel/ccc/pull/380) [`4bb3d9d`](https://github.com/ckb-devrel/ccc/commit/4bb3d9d2ef36b3ee8820036625abd9befb1980c4) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: bump @noble packages

- [#337](https://github.com/ckb-devrel/ccc/pull/337) [`9f7ecb6`](https://github.com/ckb-devrel/ccc/commit/9f7ecb6ab8db9c6866dad029f2888e1e5cfcbe7d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): auto complete cell capacity if it's not enough

### Patch Changes

- [#379](https://github.com/ckb-devrel/ccc/pull/379) [`f01a05b`](https://github.com/ckb-devrel/ccc/commit/f01a05bab332d9f4e0cf7f84aecfd688f8e9f346) Thanks [@Hanssen0](https://github.com/Hanssen0)! - chore: bump pnpm to v11.8.0

## 1.12.5

### Patch Changes

- [#354](https://github.com/ckb-devrel/ccc/pull/354) [`a96dec6`](https://github.com/ckb-devrel/ccc/commit/a96dec6d0517113391b0edc510f1af821a45d5a8) Thanks [@RetricSu](https://github.com/RetricSu)! - chore(core): bump nostr-lock mainnet cell deps

## 1.12.4

### Patch Changes

- [#350](https://github.com/ckb-devrel/ccc/pull/350) [`b4aa99f`](https://github.com/ckb-devrel/ccc/commit/b4aa99f1b87c1d14117a15fa1fcac6f9e60b43c1) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): circular dependency due to btc.verify

## 1.12.3

### Patch Changes

- [#344](https://github.com/ckb-devrel/ccc/pull/344) [`6a3be47`](https://github.com/ckb-devrel/ccc/commit/6a3be477b40870dc40d491ce51e667f61f70965e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix: wrong capacity completion while deserializing transaction

## 1.12.2

### Patch Changes

- [`b371b07`](https://github.com/ckb-devrel/ccc/commit/b371b07e67f295129defc36190741ab4d783dd96) Thanks [@gpBlockchain](https://github.com/gpBlockchain)! - fix(core): udt mint outputData length not eq 16

## 1.12.1

### Patch Changes

- [#318](https://github.com/ckb-devrel/ccc/pull/318) [`6cb6bfc`](https://github.com/ckb-devrel/ccc/commit/6cb6bfcc24af00b460ab7d112986088a9a526ecd) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): `CellAny.outPoint` overrides existed `outPoint`

## 1.12.0

### Minor Changes

- [`12c1e6b`](https://github.com/ckb-devrel/ccc/commit/12c1e6b751de220898ed94998027c7cf07c7a7dc) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): `messageHashBtcEcdsa`

  Removed dependency on outdated `bitcoinjs-message`.

- [`50b5537`](https://github.com/ckb-devrel/ccc/commit/50b553715f150ca7c68a661c7cbf8696ec674846) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): add `CellAny`

  It's definitely a mistake to name `CellOnChain` `Cell`, but there is nothing we can do with that right now. To avoid more duplicate code, `CellAny` was added to represent a cell that's on-chain or off-chain.

### Patch Changes

- [#290](https://github.com/ckb-devrel/ccc/pull/290) [`1b9b197`](https://github.com/ckb-devrel/ccc/commit/1b9b19754002461bbd37677a7a44a15c31fd537f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - chore(deps): bump dependency version with `--latest`

- [`d382469`](https://github.com/ckb-devrel/ccc/commit/d382469ffca7934f19d0156af6939d7794808265) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): default `Signer.prepareTransaction`

## 1.11.5

### Patch Changes

- [#306](https://github.com/ckb-devrel/ccc/pull/306) [`cec9b39`](https://github.com/ckb-devrel/ccc/commit/cec9b39345fc37a6ae72c0774059b2e31efc9e89) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): nostr signature verification

- [#304](https://github.com/ckb-devrel/ccc/pull/304) [`c95913f`](https://github.com/ckb-devrel/ccc/commit/c95913f58c889c9d8c0b164014f9917501c11dbc) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): `ccc.mol.codec` decorator

  - The runtime will invoke the decorator with 2 arguments, but the decorator expects 1.
  - Decorator function return type '...' is not assignable to type '...'

## 1.11.4

### Patch Changes

- [#295](https://github.com/ckb-devrel/ccc/pull/295) [`1eb030f`](https://github.com/ckb-devrel/ccc/commit/1eb030fde95c545561a092a4025747e6d14fc8de) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): `ClientCacheMemory.findCells` never stops

## 1.11.3

### Patch Changes

- [#282](https://github.com/ckb-devrel/ccc/pull/282) [`d4fb021`](https://github.com/ckb-devrel/ccc/commit/d4fb021472a83b7871fd44824e9bb786cc412252) Thanks [@dependabot](https://github.com/apps/dependabot)! - chore(deps): bump dependency version

## 1.11.2

### Patch Changes

- [#287](https://github.com/ckb-devrel/ccc/pull/287) [`00e6d56`](https://github.com/ckb-devrel/ccc/commit/00e6d56fa027cbe0cfeea20aa72abba7b14dc606) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): update joy id info

## 1.11.1

### Patch Changes

- [#279](https://github.com/ckb-devrel/ccc/pull/279) [`e37468c`](https://github.com/ckb-devrel/ccc/commit/e37468c1527498cbd9097ebff24a13d53d747b22) Thanks [@Hanssen0](https://github.com/Hanssen0)! - chore(core): update JoyId celldeps

## 1.11.0

### Minor Changes

- [`0e7cd8f`](https://github.com/ckb-devrel/ccc/commit/0e7cd8f6ca191186852c84e44db2fc0e1bb26d9b) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): `Signer.findCellsOnChain`

- [`0008150`](https://github.com/ckb-devrel/ccc/commit/00081509e54e52af999e48feec11c90d2c649ab9) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): optional `shouldAddInputs` for `Transaction.completeFee`

- [`5061511`](https://github.com/ckb-devrel/ccc/commit/506151120fcd1a80b6d38e074b7944164047e76f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): auto capacity completion

- [`82531c9`](https://github.com/ckb-devrel/ccc/commit/82531c9357bf29ebe1c222eb000d1fd03d0a96e6) Thanks [@phroi](https://github.com/phroi)! - feat(core): make `CONFIRMED_BLOCK_TIME` configurable

- [`82f5a45`](https://github.com/ckb-devrel/ccc/commit/82f5a45fd35968673be93f09bdd59ca79a7afb6e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): multiple scripts for `SignerCkbScriptReadonly`

### Patch Changes

- [`07fc9fe`](https://github.com/ckb-devrel/ccc/commit/07fc9fe196115bf4b341e7b657927987956a6d7c) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): avoid circular dependency

- [`91f6027`](https://github.com/ckb-devrel/ccc/commit/91f60277c75773fad509f945eef8397ef1061cd1) Thanks [@Hanssen0](https://github.com/Hanssen0)! - perf(core): optimize Transaction.completeFee

- [`82531c9`](https://github.com/ckb-devrel/ccc/commit/82531c9357bf29ebe1c222eb000d1fd03d0a96e6) Thanks [@phroi](https://github.com/phroi)! - feat(mol): add support for fixed-size Union

- [`40fcd50`](https://github.com/ckb-devrel/ccc/commit/40fcd50639ce32bee1fc54497b22f4871807e98a) Thanks [@phroi](https://github.com/phroi)! - Simplify MapLru, while improving Complexity

- [`82531c9`](https://github.com/ckb-devrel/ccc/commit/82531c9357bf29ebe1c222eb000d1fd03d0a96e6) Thanks [@phroi](https://github.com/phroi)! - perf(core): imporve performance of `Script` & `OutPoint` `eq`

- [`46c61d4`](https://github.com/ckb-devrel/ccc/commit/46c61d48d5289a76385463bc7783b7cbfb05ed99) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): `Transaction.clone` should clone inputs' cache

## 1.9.1

### Patch Changes

- [`a4d1a08`](https://github.com/ckb-devrel/ccc/commit/a4d1a08700cb861e49fbd961e8e6d6b26c06dfb6) Thanks [@ashuralyk](https://github.com/ashuralyk)! - Update JoyId celldep information on testnet

## 1.9.0

### Minor Changes

- [#209](https://github.com/ckb-devrel/ccc/pull/209) [`77865cd`](https://github.com/ckb-devrel/ccc/commit/77865cd2953e5e01d6dc610823ad3eb13e128902) Thanks [@Alive24](https://github.com/Alive24)! - feat: compatible mode for molecule decode

- [#216](https://github.com/ckb-devrel/ccc/pull/216) [`46f1760`](https://github.com/ckb-devrel/ccc/commit/46f1760cdd5d6cf3d843e9fe8682f9cd4f31930d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): try to avoid extra udt occupation

- [#197](https://github.com/ckb-devrel/ccc/pull/197) [`2da4dc5`](https://github.com/ckb-devrel/ccc/commit/2da4dc5b5637b307c8010ccc22ef3f79c7dcca83) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: add support for multisig script v2

  Add support for the updated CKB system scripts, specifically the multisig script v2 that enhances handling for optional since value (PR nervosnetwork/ckb-system-scripts#99). This update addresses functional defects that caused transaction validation failures.

### Patch Changes

- [#195](https://github.com/ckb-devrel/ccc/pull/195) [`0f3aa3f`](https://github.com/ckb-devrel/ccc/commit/0f3aa3fe7798826e57fb8092a679320fb4dfc140) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): keep molecule entity class name

- [#188](https://github.com/ckb-devrel/ccc/pull/188) [`34fc83d`](https://github.com/ckb-devrel/ccc/commit/34fc83d316a99889f3019d8069c478113506fe7a) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): SignerNostrPrivateKey support nsec key

## 1.8.1

### Patch Changes

- [#205](https://github.com/ckb-devrel/ccc/pull/205) [`2e37ad7`](https://github.com/ckb-devrel/ccc/commit/2e37ad72fb98f3d7dc059299dafc9bba84dcb846) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): falsy value is not empty in mol.Option

## 1.8.0

### Minor Changes

- [#159](https://github.com/ckb-devrel/ccc/pull/159) [`80e605d`](https://github.com/ckb-devrel/ccc/commit/80e605d0645e87b4e8b5be85c63322f7a3926e38) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): stringify util

- [#171](https://github.com/ckb-devrel/ccc/pull/171) [`8c7e000`](https://github.com/ckb-devrel/ccc/commit/8c7e00069a276ac58afa4737623e95656d4852c5) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Dao related utils

- [#179](https://github.com/ckb-devrel/ccc/pull/179) [`732ad59`](https://github.com/ckb-devrel/ccc/commit/732ad59f13ea2cd47003033e30b310b8ff26f058) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix: add inputs after cobuild witness injected

- [#173](https://github.com/ckb-devrel/ccc/pull/173) [`815fb4d`](https://github.com/ckb-devrel/ccc/commit/815fb4da3432b889b848eb70943d725988fe611d) Thanks [@ashuralyk](https://github.com/ashuralyk)! - Add treatment to uncompatible XUDT data format

- [#158](https://github.com/ckb-devrel/ccc/pull/158) [`d584059`](https://github.com/ckb-devrel/ccc/commit/d584059644e8bcd3a0ea8b0314fdcbb68ee66013) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): more rpc calls cache

- [#171](https://github.com/ckb-devrel/ccc/pull/171) [`f58d398`](https://github.com/ckb-devrel/ccc/commit/f58d3980f08da1f3fa19cee45aa50c8b293294ea) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Transaction.getFee

- [#153](https://github.com/ckb-devrel/ccc/pull/153) [`1e88ad8`](https://github.com/ckb-devrel/ccc/commit/1e88ad8743428b46b28fe790bd559b96df8a6ce4) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): fee rate checks

- [#158](https://github.com/ckb-devrel/ccc/pull/158) [`6f10589`](https://github.com/ckb-devrel/ccc/commit/6f1058977e7aa113808fa74793f1ad5d672626d2) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Transaction utils

- [#182](https://github.com/ckb-devrel/ccc/pull/182) [`601a729`](https://github.com/ckb-devrel/ccc/commit/601a7291e877b39c4032c95fab421ed3d41404c2) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): SignerNostrPublicKeyReadonly

- [#171](https://github.com/ckb-devrel/ccc/pull/171) [`074b4cd`](https://github.com/ckb-devrel/ccc/commit/074b4cd3b0cdc925dc9ef99e8146564a60646f1e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): calculate Nervos DAO profit as input capacity

### Patch Changes

- [#166](https://github.com/ckb-devrel/ccc/pull/166) [`90b6e9f`](https://github.com/ckb-devrel/ccc/commit/90b6e9fee543b6ee16b96e27d6f86ff33fc57029) Thanks [@Hanssen0](https://github.com/Hanssen0)! - chore: bump @joyid/ckb version

- [#153](https://github.com/ckb-devrel/ccc/pull/153) [`def62a0`](https://github.com/ckb-devrel/ccc/commit/def62a08bf908c6a21fe91c8db2c60848a2ada52) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): uncatched websocket error

- [#159](https://github.com/ckb-devrel/ccc/pull/159) [`d7728d9`](https://github.com/ckb-devrel/ccc/commit/d7728d9edb46c9c5a2bfeb342fc68a8b1c0fec5d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - chore(core): remove ankr public node from default

- [#177](https://github.com/ckb-devrel/ccc/pull/177) [`ab195a0`](https://github.com/ckb-devrel/ccc/commit/ab195a024aeee5e21ed19d89c2cf1bf8d52bb380) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): negative number for numToByte

- [`29a2e22`](https://github.com/ckb-devrel/ccc/commit/29a2e223b902ed23523e4948ab3fca793f9e5b01) Thanks [@Hanssen0](https://github.com/Hanssen0)! - chore: bump @joyid/ckb version

## 1.5.0

### Minor Changes

- [#141](https://github.com/ckb-devrel/ccc/pull/141) [`28c211d`](https://github.com/ckb-devrel/ccc/commit/28c211d839a2d2305eca56e82ba7da144aa3df4a) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): TransportFallback

## 1.4.0

### Minor Changes

- [#140](https://github.com/ckb-devrel/ccc/pull/140) [`f429087`](https://github.com/ckb-devrel/ccc/commit/f4290874dfab3fe58844e5169673c5d47bda64e3) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): SignerNostrPrivateKey

### Patch Changes

- [#138](https://github.com/ckb-devrel/ccc/pull/138) [`3fdb2c4`](https://github.com/ckb-devrel/ccc/commit/3fdb2c477d0b2766b231e436b8f396f047b02634) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): codec should throw if byteLength mismatch

## 1.3.1

### Patch Changes

- [`a48cccf`](https://github.com/ckb-devrel/ccc/commit/a48cccfae3ce6b3456a5eb863f207e7e5a6e568f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): numFrom("0x") should be zero

## 1.3.0

### Minor Changes

- [#131](https://github.com/ckb-devrel/ccc/pull/131) [`4c76f9e`](https://github.com/ckb-devrel/ccc/commit/4c76f9e2a93a226fcfc4c32a5378bb531bfff08f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Transaction.completeInputs(Add/AtLeast)One

- [#131](https://github.com/ckb-devrel/ccc/pull/131) [`c2c4c26`](https://github.com/ckb-devrel/ccc/commit/c2c4c264e04461948e4b913b2f22054e6032ddc8) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): RequestorJsonRpc

- [#131](https://github.com/ckb-devrel/ccc/pull/131) [`b6a73fa`](https://github.com/ckb-devrel/ccc/commit/b6a73fa9628ebdff51cb8f246309654cd53e36f2) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): extra molecule codecs

- [#130](https://github.com/ckb-devrel/ccc/pull/130) [`8c97c85`](https://github.com/ckb-devrel/ccc/commit/8c97c851db4a2d940c7e59116ca7620cfd0afae1) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: SSRI & UDT SDK

### Patch Changes

- [#131](https://github.com/ckb-devrel/ccc/pull/131) [`4dbf4fd`](https://github.com/ckb-devrel/ccc/commit/4dbf4fd8021cf14d05282706a7667ea7d108fb09) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): numFrom("0x") should be 0

## 1.2.3

### Patch Changes

- [#127](https://github.com/ckb-devrel/ccc/pull/127) [`01263bd`](https://github.com/ckb-devrel/ccc/commit/01263bd8c601fa8fcdfa24be52601716e1864843) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix: numFromBytes modifies the args

## 1.2.2

### Patch Changes

- [#120](https://github.com/ckb-devrel/ccc/pull/120) [`7886e3d`](https://github.com/ckb-devrel/ccc/commit/7886e3d89e9ca8f3514a2044c6dd4e8ec6b49933) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix: support ws:// rpc

## 1.2.1

### Patch Changes

- [#118](https://github.com/ckb-devrel/ccc/pull/118) [`94e2618`](https://github.com/ckb-devrel/ccc/commit/94e26182515e09d6086ec5b653d091f117a499e6) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix: client concurrent should be FIFO

## 1.2.0

### Minor Changes

- [#116](https://github.com/ckb-devrel/ccc/pull/116) [`128e87b`](https://github.com/ckb-devrel/ccc/commit/128e87b5ca3e97bfe7842e76f786aa6aec010797) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: Client LRU cache

## 1.1.1

### Patch Changes

- [#114](https://github.com/ckb-devrel/ccc/pull/114) [`925991c`](https://github.com/ckb-devrel/ccc/commit/925991c8a24b1f34667e30b28b69812e936e3928) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix: udtBalanceFrom

## 1.1.0

### Minor Changes

- [#112](https://github.com/ckb-devrel/ccc/pull/112) [`ddc0a28`](https://github.com/ckb-devrel/ccc/commit/ddc0a281c3d1dfa6ebc990dae92994f026dfddcc) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: set maxConcurrent for ClientJsonRpc

## 1.0.1

### Patch Changes

- [#111](https://github.com/ckb-devrel/ccc/pull/111) [`719055b`](https://github.com/ckb-devrel/ccc/commit/719055b404f31b40362f51714b9f11c85b857581) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix: call stack overflow caused by spread operator

- [#109](https://github.com/ckb-devrel/ccc/pull/109) [`94caaca`](https://github.com/ckb-devrel/ccc/commit/94caaca11c63752a25282d42f51161c94397dec6) Thanks [@Hanssen0](https://github.com/Hanssen0)! - refactor: remove redundant code

## 1.0.0

### Major Changes

- [#107](https://github.com/ckb-devrel/ccc/pull/107) [`b99f55f`](https://github.com/ckb-devrel/ccc/commit/b99f55f74e64106391ce53f7d0bd0fa7522023cc) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: molecule

## 0.1.2

### Patch Changes

- [#103](https://github.com/ckb-devrel/ccc/pull/103) [`c1cb910`](https://github.com/ckb-devrel/ccc/commit/c1cb91091780c7b33fbbd683ef8edc9f11452ecd) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix: ccc core commonjs

## 0.1.1

### Patch Changes

- [#101](https://github.com/ckb-devrel/ccc/pull/101) [`d9affcc`](https://github.com/ckb-devrel/ccc/commit/d9affcc01c7b839b227e4d79bcb66e717577502a) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix: commonjs

## 0.1.0

### Minor Changes

- [#74](https://github.com/ckb-devrel/ccc/pull/74) [`f21d7e4`](https://github.com/ckb-devrel/ccc/commit/f21d7e4cf422edab4a836ef6d678b620594fef8d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - add spore package and some known scripts

### Patch Changes

- [#72](https://github.com/ckb-devrel/ccc/pull/72) [`a3d5359`](https://github.com/ckb-devrel/ccc/commit/a3d53595f6dd11f2f59cdf0086b3d7ce558a2fdd) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): reopen websocket

- [#69](https://github.com/ckb-devrel/ccc/pull/69) [`8824ff2`](https://github.com/ckb-devrel/ccc/commit/8824ff27af3b76186f1a7d6db8c907cd66f09d6a) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Client.waitTransaction

- [#88](https://github.com/ckb-devrel/ccc/pull/88) [`f07a506`](https://github.com/ckb-devrel/ccc/commit/f07a506bd6fc27fe659a17d2f7baaeec54716d81) Thanks [@ashuralyk](https://github.com/ashuralyk)! - feat: molecule codec
  feat: spore searcher

- [#70](https://github.com/ckb-devrel/ccc/pull/70) [`acfc050`](https://github.com/ckb-devrel/ccc/commit/acfc0502cd6beb48b9310dec8411dcd630507366) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): websocket transport

- [#64](https://github.com/ckb-devrel/ccc/pull/64) [`1720d5a`](https://github.com/ckb-devrel/ccc/commit/1720d5a398543f1c6e24763eeaf15d84cd2214bf) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): ckb proxy locks

- [#96](https://github.com/ckb-devrel/ccc/pull/96) [`e63a06e`](https://github.com/ckb-devrel/ccc/commit/e63a06ee75ac8595208d216dec88a4228c465e23) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: support doge signer

- [#67](https://github.com/ckb-devrel/ccc/pull/67) [`c092988`](https://github.com/ckb-devrel/ccc/commit/c092988e7765b9ac79498d6bd72a6a2f62859b6f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): auto fee rate

- [`50f2ce0`](https://github.com/ckb-devrel/ccc/commit/50f2ce08e74cb3fbeae926267d42e28b426fd7f4) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): missing mol types

- [#92](https://github.com/ckb-devrel/ccc/pull/92) [`4709384`](https://github.com/ckb-devrel/ccc/commit/4709384e37188991cb937b16f99f47ca82c912b8) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix: `epochFromHex` failed if the arg is not 7 bytes

## 0.1.0-alpha.7

### Patch Changes

- [#88](https://github.com/ckb-devrel/ccc/pull/88) [`f07a506`](https://github.com/ckb-devrel/ccc/commit/f07a506bd6fc27fe659a17d2f7baaeec54716d81) Thanks [@ashuralyk](https://github.com/ashuralyk)! - feat: molecule codec
  feat: spore searcher

## 0.1.0-alpha.6

### Patch Changes

- [#92](https://github.com/ckb-devrel/ccc/pull/92) [`4709384`](https://github.com/ckb-devrel/ccc/commit/4709384e37188991cb937b16f99f47ca82c912b8) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix: `epochFromHex` failed if the arg is not 7 bytes

## 0.1.0-alpha.5

### Patch Changes

- [`50f2ce0`](https://github.com/ckb-devrel/ccc/commit/50f2ce08e74cb3fbeae926267d42e28b426fd7f4) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): missing mol types

## 0.1.0-alpha.4

### Minor Changes

- [#74](https://github.com/ckb-devrel/ccc/pull/74) [`f21d7e4`](https://github.com/ckb-devrel/ccc/commit/f21d7e4cf422edab4a836ef6d678b620594fef8d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - add spore package and some known scripts

## 0.0.16-alpha.3

### Patch Changes

- [#72](https://github.com/ckb-devrel/ccc/pull/72) [`a3d5359`](https://github.com/ckb-devrel/ccc/commit/a3d53595f6dd11f2f59cdf0086b3d7ce558a2fdd) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): reopen websocket

## 0.0.16-alpha.2

### Patch Changes

- [#70](https://github.com/ckb-devrel/ccc/pull/70) [`acfc050`](https://github.com/ckb-devrel/ccc/commit/acfc0502cd6beb48b9310dec8411dcd630507366) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): websocket transport

## 0.0.16-alpha.1

### Patch Changes

- [#69](https://github.com/ckb-devrel/ccc/pull/69) [`8824ff2`](https://github.com/ckb-devrel/ccc/commit/8824ff27af3b76186f1a7d6db8c907cd66f09d6a) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Client.waitTransaction

- [#67](https://github.com/ckb-devrel/ccc/pull/67) [`c092988`](https://github.com/ckb-devrel/ccc/commit/c092988e7765b9ac79498d6bd72a6a2f62859b6f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): auto fee rate

## 0.0.16-alpha.0

### Patch Changes

- [#64](https://github.com/ckb-devrel/ccc/pull/64) [`1720d5a`](https://github.com/ckb-devrel/ccc/commit/1720d5a398543f1c6e24763eeaf15d84cd2214bf) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): ckb proxy locks

## 0.0.15

### Patch Changes

- [`8f2560a`](https://github.com/ckb-devrel/ccc/commit/8f2560ab0e5619654fff7c5eacda8425385f908e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): typed client errors

## 0.0.14

### Patch Changes

- [`5e942f8`](https://github.com/ckb-devrel/ccc/commit/5e942f8f1ed678abdb7ab9716f5449f0714cea53) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): numLeFromBytes should not modify args

- [`f5b5938`](https://github.com/ckb-devrel/ccc/commit/f5b5938ab8f9c0a338dfd6765fe717f7ad1b1dd8) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): ErrorClient types

  - ErrorClientRBFRejected
  - ErrorClientDuplicatedTransaction

- [#56](https://github.com/ckb-devrel/ccc/pull/56) [`f13f4d3`](https://github.com/ckb-devrel/ccc/commit/f13f4d319ca66b571029a65e945e3a038bfeea25) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Signer.findTransactions

- [#50](https://github.com/ckb-devrel/ccc/pull/50) [`7ba62a0`](https://github.com/ckb-devrel/ccc/commit/7ba62a056f17808fe5684786c00c2dff80bb7d1d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): jsonrpc id conflict

- [`2164efd`](https://github.com/ckb-devrel/ccc/commit/2164efd6d834c1917ad5f4a514dc25941f937185) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Support ACP addresses for private key signer

- [`e5bd2ad`](https://github.com/ckb-devrel/ccc/commit/e5bd2ad5de4b42a22c422ecfc42056750f69b88b) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): since encoding

- [#48](https://github.com/ckb-devrel/ccc/pull/48) [`aae3e06`](https://github.com/ckb-devrel/ccc/commit/aae3e0679fb940dd8c12ac9be12a4b53277a339d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): readable client error

## 0.0.14-alpha.2

### Patch Changes

- [#50](https://github.com/ckb-devrel/ccc/pull/50) [`7ba62a0`](https://github.com/ckb-devrel/ccc/commit/7ba62a056f17808fe5684786c00c2dff80bb7d1d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): jsonrpc id conflict

## 0.0.14-alpha.1

### Patch Changes

- [`5e942f8`](https://github.com/ckb-devrel/ccc/commit/5e942f8f1ed678abdb7ab9716f5449f0714cea53) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): numLeFromBytes should not modify args

- [`e5bd2ad`](https://github.com/ckb-devrel/ccc/commit/e5bd2ad5de4b42a22c422ecfc42056750f69b88b) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): since encoding

- [#48](https://github.com/ckb-devrel/ccc/pull/48) [`aae3e06`](https://github.com/ckb-devrel/ccc/commit/aae3e0679fb940dd8c12ac9be12a4b53277a339d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): readable client error

## 0.0.14-alpha.0

### Patch Changes

- [`f5b5938`](https://github.com/ckb-devrel/ccc/commit/f5b5938ab8f9c0a338dfd6765fe717f7ad1b1dd8) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): ErrorClient types

  - ErrorClientRBFRejected
  - ErrorClientDuplicatedTransaction

- [`2164efd`](https://github.com/ckb-devrel/ccc/commit/2164efd6d834c1917ad5f4a514dc25941f937185) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Support ACP addresses for private key signer

## 0.0.13

### Patch Changes

- [`3378e85`](https://github.com/ckb-devrel/ccc/commit/3378e85b32797f5cdc1943b9ecaca1fd1d9fad5e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): web socket

- [`8629449`](https://github.com/ckb-devrel/ccc/commit/86294490e76fc2a1cee20f827883e02fceca6e8b) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): ClientCache.clear

  replaced ClientCache.revertTransactions

- [`6d62032`](https://github.com/ckb-devrel/ccc/commit/6d620326f42f8c48eff9deb95578cf28d7bf5c97) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): recordCells should not add usableCells

- [`3658797`](https://github.com/ckb-devrel/ccc/commit/3658797e67c42c56b20fa66481d0455ed019e69f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): node.js websocket

- [#25](https://github.com/ckb-devrel/ccc/pull/25) [`69c10fd`](https://github.com/ckb-devrel/ccc/commit/69c10fdfcd507433c13b15d17015dca4687afb97) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(utxo-global): switchNetwork

- [`600cc13`](https://github.com/ckb-devrel/ccc/commit/600cc137ac6eb7c5b2533670de6df29d82f1b9e1) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): extra infos in the response of getTransaction

  - blockNumber
  - blockHash
  - cycles
  - reason (When failed)
  - txIndex (After CKB 0.118)

- [`642f731`](https://github.com/ckb-devrel/ccc/commit/642f7317f4951ef801f1245aea96c40b4b6fb73e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): custom ClientCache

- [`96dbb61`](https://github.com/ckb-devrel/ccc/commit/96dbb6107d2071b9383350ddd578557746227054) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): custom client cache

- [`0462a4e`](https://github.com/ckb-devrel/ccc/commit/0462a4ee101926f0da857173626dc4ab879e3b56) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Client.getCellLive

- [`52156f9`](https://github.com/ckb-devrel/ccc/commit/52156f9df9cae9e0b71b77b49cda0e4d73e76142) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): ClientCache.revertTransaction

- [`63606db`](https://github.com/ckb-devrel/ccc/commit/63606db908f95bfc857430083932144d1ef4deef) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(coree): typed errors

- [`44c7fee`](https://github.com/ckb-devrel/ccc/commit/44c7feed37369836268fba21884418682f15254b) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): completeInputs

- [`1043c2b`](https://github.com/ckb-devrel/ccc/commit/1043c2bc211ec283b88dba3b81feef98e4185c0e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): nervos dao script

- [`079e20e`](https://github.com/ckb-devrel/ccc/commit/079e20ef14cf9a7c06bbaddf3e92cbfbb005da11) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): more APIs. Since parsing.

- [`1f999f8`](https://github.com/ckb-devrel/ccc/commit/1f999f854beb255b3cd9dbbc5a7268e75442b3db) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): ClientCache.markTransactions

- [`a69a9dc`](https://github.com/ckb-devrel/ccc/commit/a69a9dc0c722f7b4cfa36b2ae8ecba4dcde0db90) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): completeInputsAll

- [`ed154d1`](https://github.com/ckb-devrel/ccc/commit/ed154d189e239907ad686ec51ac8133b6d5eb895) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Signer.findCells

## 0.0.13-alpha.8

### Patch Changes

- [`8629449`](https://github.com/ckb-devrel/ccc/commit/86294490e76fc2a1cee20f827883e02fceca6e8b) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): ClientCache.clear

  replaced ClientCache.revertTransactions

- [`52156f9`](https://github.com/ckb-devrel/ccc/commit/52156f9df9cae9e0b71b77b49cda0e4d73e76142) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): ClientCache.revertTransaction

- [`63606db`](https://github.com/ckb-devrel/ccc/commit/63606db908f95bfc857430083932144d1ef4deef) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(coree): typed errors

## 0.0.13-alpha.7

### Patch Changes

- [`1043c2b`](https://github.com/ckb-devrel/ccc/commit/1043c2bc211ec283b88dba3b81feef98e4185c0e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): nervos dao script

- [`079e20e`](https://github.com/ckb-devrel/ccc/commit/079e20ef14cf9a7c06bbaddf3e92cbfbb005da11) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): more APIs. Since parsing.

- [`ed154d1`](https://github.com/ckb-devrel/ccc/commit/ed154d189e239907ad686ec51ac8133b6d5eb895) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Signer.findCells

## 0.0.13-alpha.6

### Patch Changes

- [#25](https://github.com/ckb-devrel/ccc/pull/25) [`69c10fd`](https://github.com/ckb-devrel/ccc/commit/69c10fdfcd507433c13b15d17015dca4687afb97) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(utxo-global): switchNetwork

- [`44c7fee`](https://github.com/ckb-devrel/ccc/commit/44c7feed37369836268fba21884418682f15254b) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): completeInputs

## 0.0.13-alpha.5

### Patch Changes

- [`6d62032`](https://github.com/ckb-devrel/ccc/commit/6d620326f42f8c48eff9deb95578cf28d7bf5c97) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): recordCells should not add usableCells

## 0.0.13-alpha.4

### Patch Changes

- [`3658797`](https://github.com/ckb-devrel/ccc/commit/3658797e67c42c56b20fa66481d0455ed019e69f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): node.js websocket

- [`642f731`](https://github.com/ckb-devrel/ccc/commit/642f7317f4951ef801f1245aea96c40b4b6fb73e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): custom ClientCache

## 0.0.13-alpha.3

### Patch Changes

- [`1f999f8`](https://github.com/ckb-devrel/ccc/commit/1f999f854beb255b3cd9dbbc5a7268e75442b3db) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): ClientCache.markTransactions

## 0.0.13-alpha.2

### Patch Changes

- [`96dbb61`](https://github.com/ckb-devrel/ccc/commit/96dbb6107d2071b9383350ddd578557746227054) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): custom client cache

## 0.0.13-alpha.1

### Patch Changes

- [`3378e85`](https://github.com/ckb-devrel/ccc/commit/3378e85b32797f5cdc1943b9ecaca1fd1d9fad5e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): web socket

- [`a69a9dc`](https://github.com/ckb-devrel/ccc/commit/a69a9dc0c722f7b4cfa36b2ae8ecba4dcde0db90) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): completeInputsAll

## 0.0.13-alpha.0

### Patch Changes

- [`600cc13`](https://github.com/ckb-devrel/ccc/commit/600cc137ac6eb7c5b2533670de6df29d82f1b9e1) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): extra infos in the response of getTransaction

  - blockNumber
  - blockHash
  - cycles
  - reason (When failed)
  - txIndex (After CKB 0.118)

## 0.0.12

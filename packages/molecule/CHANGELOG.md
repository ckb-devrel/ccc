# @ckb-ccc/molecule

## 0.2.2

### Patch Changes

- Updated dependencies [[`0c7c651`](https://github.com/ckb-devrel/ccc/commit/0c7c6510f5ae4d76c29d5404bb723010e11d99b2), [`5c1cbef`](https://github.com/ckb-devrel/ccc/commit/5c1cbef7b1a7d2706253f542f4c04e48235048b2)]:
  - @ckb-ccc/core@1.25.1

## 0.2.1

### Patch Changes

- Updated dependencies [[`f4cd47f`](https://github.com/ckb-devrel/ccc/commit/f4cd47fa3545dfef90071bbb1c4cff9b88a29de7), [`b5fef6d`](https://github.com/ckb-devrel/ccc/commit/b5fef6d5410cd922e1ac22ea42551fa4360b3a72), [`1d180e7`](https://github.com/ckb-devrel/ccc/commit/1d180e7af7fc28c954a11a5394c5f55b41724aa5), [`65ed410`](https://github.com/ckb-devrel/ccc/commit/65ed4109dbdb62390f7fc87aa4c10550735275dd), [`01a609c`](https://github.com/ckb-devrel/ccc/commit/01a609c52a9791d653d53acca2f90eccec215772)]:
  - @ckb-ccc/core@1.25.0

## 0.2.0

### Minor Changes

- [#640](https://github.com/ckb-devrel/ccc/pull/640) [`725e33e`](https://github.com/ckb-devrel/ccc/commit/725e33eb4abb600cfc585956b78a8ae0480e27b2) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Add runtime Molecule schemas through `Schema.from`, accepting a single input or a flat array of schema strings and existing schemas. Construct custom codec collections with `new Schema(record)`. Resolve dependencies together and access codecs through `Schema.get<Encodable, Decoded, Context>()`, with `unknown` defaults and explicit caller-supplied value types. Include schema validation without a generated parser or implicit numeric type-name conversions.

### Patch Changes

- Updated dependencies [[`3a465c6`](https://github.com/ckb-devrel/ccc/commit/3a465c6a6f609d7a1cc0f51f50ff1e5c6e920dea)]:
  - @ckb-ccc/core@1.24.0

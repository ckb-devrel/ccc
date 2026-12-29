import { defineConfig, coverageConfigDefaults } from "vitest/config";

const packages = [
  "packages/btc-psbt",
  "packages/connector",
  "packages/core",
  "packages/did-ckb",
  "packages/docs",
  "packages/joy-id",
  "packages/libp2p",
  "packages/molecule",
  "packages/nip07",
  "packages/okx",
  "packages/playground",
  "packages/sphincs-lock",
  "packages/spore",
  "packages/ssri",
  "packages/type-id",
  "packages/uni-sat",
  "packages/xverse",
];

export default defineConfig({
  test: {
    projects: packages,
    coverage: {
      include: packages,
      exclude: [
        "**/dist/**",
        "**/dist.commonjs/**",
        ...coverageConfigDefaults.exclude,
      ],
    },
  },
});

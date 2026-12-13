---
"@ckb-ccc/core": patch
---

Fixes observable `prepareTransaction` behavior in `@ckb-ccc/core`. The change ensures that lock dependencies are properly included when preparing transactions, matching the expected behavior for script-ID matching on deps and full-lock matching for witnesses.

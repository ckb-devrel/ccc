---
"@ckb-ccc/core": patch
"@ckb-ccc/spore": patch
"@ckb-ccc/joy-id": patch
---

fix(core)!: match secondary scripts exactly by default

BREAKING CHANGE: `findCellsByLock` now matches the complete secondary type script. `findSpores` and `findSporeClusters` likewise match the complete owner lock. If you intentionally pass a partial script, use low-level `findCells` with a prefix filter instead. JoyID's CoTA lookup now explicitly retains its prefix behavior.

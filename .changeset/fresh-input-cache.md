---
"@ckb-ccc/core": patch
---

Reset the client cache when a broadcast rejects a transaction input as an unknown outpoint. This clears stale local spend exclusions and also discards other locally cached pending-transaction records and outputs. Preserve the original error and do not retry.

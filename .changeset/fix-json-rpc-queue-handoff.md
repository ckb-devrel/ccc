---
"@ckb-ccc/core": patch
---

Clean up abort listeners when JSON-RPC requests leave the concurrency queue and hand released slots directly to the next waiting request.

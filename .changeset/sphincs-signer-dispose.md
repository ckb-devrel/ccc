---
"@ckb-ccc/sphincs-lock": minor
---

Add `dispose()` to `sphincsLock.SignerPrivateKey`. It zeroes the signer-owned private-key copy and permanently disables signing on that instance.

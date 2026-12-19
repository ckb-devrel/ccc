---
"@ckb-ccc/joy-id": patch
"@ckb-ccc/rei": patch
"@ckb-ccc/utxo-global": patch
---

JoyID, Rei, and UTXO Global signers now add their lock dependencies only when the transaction contains an input with the corresponding lock script ID. Witness preparation still requires a full lock match.

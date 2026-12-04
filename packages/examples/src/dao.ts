// Example: Nervos DAO deposit and withdrawal
// Nervos DAO is a smart contract that allows CKB holders to earn interest on their deposits.
// The deposit/withdraw cycle has 3 phases:
//   1. Deposit: Lock CKB into the DAO
//   2. Withdraw (Phase 1): Mark the deposit for withdrawal
//   3. Claim (Phase 2): After ~30 days (180 epochs), claim CKB + interest

import { ccc } from "@ckb-ccc/ccc";
import { render, signer } from "@ckb-ccc/playground";

const { script: lock } = await signer.getRecommendedAddressObj();

// === DEPOSIT ===
// Add a DAO deposit cell together with the DAO cell deps
const depositTx = ccc.Transaction.default();
await depositTx.addNervosDaoDeposit(signer.client, {
  lock,
  capacity: ccc.fixedPointFrom(200),
});

// Complete inputs and fee
await depositTx.completeInputsByCapacity(signer);
await depositTx.completeFeeBy(signer);
await render(depositTx);

console.log("Deposit transaction ready. Outputs:", depositTx.outputs.length);

// === FIND EXISTING DAO CELLS ===
// Find all Nervos DAO cells owned by the signer, then move each one to its next phase
const daoType = await ccc.Script.fromKnownScript(
  signer.client,
  ccc.KnownScript.NervosDao,
  "0x",
);
const tip = await signer.client.getTipHeader();

const withdrawTx = ccc.Transaction.default();
const claimTx = ccc.Transaction.default();

for await (const cell of signer.findCells({
  script: daoType,
  scriptLenRange: [33, 34],
  outputDataLenRange: [8, 9],
})) {
  // Skip unconfirmed cells: they have no block header yet
  const committed = await signer.client.getCellWithHeader(cell.outPoint);
  if (!committed?.header) {
    continue;
  }

  const isDeposited = await cell.isNervosDao(signer.client, "deposited");

  console.log(
    `DAO Cell: ${cell.outPoint.txHash}:${cell.outPoint.index}`,
    `| ${ccc.fixedPointToString(cell.cellOutput.capacity)} CKB`,
    `| Phase: ${isDeposited ? "Deposited" : "Withdrew"}`,
  );

  if (isDeposited) {
    // === WITHDRAW (PHASE 1) ===
    // Turn the deposited cell into a withdrawing cell at the same index
    await withdrawTx.addNervosDaoWithdraw(signer.client, cell);
    continue;
  }

  // === CLAIM (PHASE 2) ===
  // A withdrawing cell can only be claimed after its lock period ends
  const { depositHeader, withdrawHeader } = await cell.getNervosDaoInfo(
    signer.client,
  );
  if (!depositHeader || !withdrawHeader) {
    continue;
  }

  const profit = await cell.getDaoProfit(signer.client);
  const claimEpoch = ccc.calcDaoClaimEpoch(depositHeader, withdrawHeader);
  const claimable = tip.epoch.ge(claimEpoch);
  console.log(
    `  Profit: ${ccc.fixedPointToString(profit)} CKB`,
    `| ${claimable ? "Claimable now" : `Claimable at epoch ${claimEpoch.integer}`}`,
  );

  if (claimable) {
    // Adds the header deps, the since and the witness the DAO script checks
    await claimTx.addNervosDaoClaim(signer.client, cell);
  }
}

if (withdrawTx.inputs.length > 0) {
  console.log("Withdraw transaction ready. Cells:", withdrawTx.inputs.length);

  // The fee comes from other cells: a withdrawing cell keeps the deposited capacity
  await withdrawTx.completeFeeBy(signer);
  await render(withdrawTx);
}

if (claimTx.inputs.length > 0) {
  console.log("Claim transaction ready. Cells:", claimTx.inputs.length);

  // The deposits and their profit come back as the change
  await claimTx.completeFeeBy(signer);
  await render(claimTx);
}

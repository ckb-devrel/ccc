import { Script } from "../../ckb/index.js";
import { bytesLenUnsafe } from "../../hex/index.js";

// ACP accepts a Blake160 owner hash followed by up to two optional
// one-byte minimum-amount exponents. The indexer prefix is only a lookup key.
export function matchesSignerAcpLock(lock: Script, acp: Script): boolean {
  const argsLen = bytesLenUnsafe(lock.args);
  return (
    lock.codeHash === acp.codeHash &&
    lock.hashType === acp.hashType &&
    argsLen >= 20 &&
    argsLen <= 22 &&
    lock.args.startsWith(acp.args)
  );
}

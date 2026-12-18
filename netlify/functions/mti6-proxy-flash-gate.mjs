/* Server-side flash execution gate. HALTED default. Paper only.
   Fixes staged flaws: cap increments on authorize, audit append-only
   (reset never wipes), tap is a server-issued one-time nonce.
   State is per-instance memory: NOT durable, truth-labeled. */
import { createHash, randomBytes } from 'node:crypto';
export const FLASH_GATE_CAP_USD = 10;
export function createFlashGate() {
  let halted = true, spentUsd = 0; const audit = []; const taps = new Map();
  const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
  const log = (kind, detail) => audit.push({ seq: audit.length + 1, kind, detail,
    prev: audit.length ? audit[audit.length - 1].hash : 'GENESIS',
    hash: hash((audit.length ? audit[audit.length - 1].hash : 'GENESIS') + kind + detail) });
  log('INIT', 'HALTED cap=$10 PAPER_ONLY');
  return {
    status: () => ({ halted, capUsd: FLASH_GATE_CAP_USD, spentUsd,
      remainingUsd: Math.round((FLASH_GATE_CAP_USD - spentUsd) * 100) / 100,
      auditEntries: audit.length, durable: false, label: 'PAPER_ONLY_NOT_DURABLE' }),
    issueTap() { const id = randomBytes(16).toString('hex');
      taps.set(hash(id), { used: false }); log('TAP_ISSUED', hash(id)); return id; },
    authorize({ tapId, costUsd, forkSimPassed }) {
      const rec = tapId ? taps.get(hash(tapId)) : null;
      if (!rec || rec.used) { log('REJECT', 'TAP_INVALID_OR_USED'); return { ok: false, reason: 'TAP_INVALID_OR_USED' }; }
      rec.used = true;
      if (halted) { log('REJECT', 'KILL_HALTED'); return { ok: false, reason: 'KILL_HALTED' }; }
      if (!forkSimPassed) { log('REJECT', 'FORK_SIM_NOT_PASSED'); return { ok: false, reason: 'FORK_SIM_NOT_PASSED' }; }
      if (!(costUsd > 0) || spentUsd + costUsd > FLASH_GATE_CAP_USD) {
        log('REJECT', 'CAP_EXCEEDED'); return { ok: false, reason: 'CAP_EXCEEDED' }; }
      spentUsd = Math.round((spentUsd + costUsd) * 100) / 100;
      log('AUTHORIZED_PAPER', `cost=${costUsd} spent=${spentUsd}`);
      return { ok: true, spentUsd, executed: false, label: 'PAPER_ONLY' };
    },
    halt() { halted = true; log('HALT', 'kill switch on'); },
    audit: () => audit.map((a) => ({ ...a })),
    /* No reset(): audit and spent can never be wiped in-process. */
  };
}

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
      const costCents = Number.isFinite(costUsd) ? Math.ceil(costUsd * 100 - 1e-9) : NaN;
      if (!Number.isFinite(costUsd) || !(costUsd > 0) || Math.round(spentUsd*100) + costCents > FLASH_GATE_CAP_USD*100) {
        log('REJECT', 'CAP_EXCEEDED'); return { ok: false, reason: 'CAP_EXCEEDED' }; }
      spentUsd = (Math.round(spentUsd*100) + costCents) / 100; // sub-cent rounds UP, never $0
      log('AUTHORIZED_PAPER', `cost=${costUsd} spent=${spentUsd}`);
      return { ok: true, spentUsd, executed: false, label: 'PAPER_ONLY' };
    },
    halt() { halted = true; log('HALT', 'kill switch on'); },
    audit: () => audit.map((a) => ({ ...a })),
    /* No reset(): audit and spent can never be wiped in-process. */
  };
}

/* Durable gate: Netlify Blobs strong store, fail-closed.
   State {halted,spentUsd,audit,tapHashes[]} persisted every mutation;
   no reset. If store read/write fails -> REJECT, never authorize.
   Tap issuance is NOT exposed by gateway dispatch (owner auth first). */
export async function createDurableFlashGate(store, opts = {}) {
  const KEY = 'flash-gate-v1';
  const failClosed = (label) => ({ status: () => ({ halted: true, capUsd: FLASH_GATE_CAP_USD,
      spentUsd: null, remainingUsd: null, auditEntries: null, durable: false, label }),
    authorize: async () => ({ ok: false, reason: label, executed: false }) });
  let state = null;
  // Lane11 P1: a read ERROR is not an absent key. Never init/write over
  // possibly-existing spent/audit/taps; fail closed, state untouched.
  try { state = await store.getJSON(KEY); }
  catch { return failClosed('STORE_UNAVAILABLE_FAIL_CLOSED'); }
  if (state === null || state === undefined) {
    // Proven-absent only. Status reads (readOnly) never write.
    if (opts.readOnly) return failClosed('STORE_ABSENT_HALTED_NOT_INITIALIZED');
    state = { halted: true, spentUsd: 0, audit: [], tapHashes: [] };
    try { await store.setJSON(KEY, state); }
    catch { return failClosed('STORE_UNAVAILABLE_FAIL_CLOSED'); }
  }
  // Strict shape: corrupt state fails closed, never silently reset.
  // Lane19: spent must be integer cents, tap hashes hex16, and the audit
  // hash-chain must re-verify end to end (tamper/rollback within the blob
  // is detected; whole-blob rollback still needs an external anchor).
  const hash = (x) => createHash('sha256').update(x).digest('hex').slice(0, 16);
  const auditOk = Array.isArray(state?.audit) && state.audit.every((a, i) => {
    const prev = i ? state.audit[i - 1].hash : 'GENESIS';
    return a && typeof a === 'object' && a.seq === i + 1
      && typeof a.kind === 'string' && typeof a.detail === 'string'
      && a.prev === prev && a.hash === hash(prev + a.kind + a.detail);
  });
  const valid = state && typeof state === 'object' && !Array.isArray(state)
    && typeof state.halted === 'boolean'
    && Number.isFinite(state.spentUsd) && state.spentUsd >= 0 && state.spentUsd <= FLASH_GATE_CAP_USD
    && Math.abs(state.spentUsd * 100 - Math.round(state.spentUsd * 100)) < 1e-9
    && auditOk && Array.isArray(state.tapHashes)
    && state.tapHashes.every((h) => typeof h === 'string' && /^[0-9a-f]{16}$/.test(h));
  if (!valid) return failClosed('STORE_CORRUPT_FAIL_CLOSED');
  const log = (kind, detail) => state.audit.push({ seq: state.audit.length + 1, kind, detail,
    prev: state.audit.length ? state.audit[state.audit.length-1].hash : 'GENESIS',
    hash: hash((state.audit.length ? state.audit[state.audit.length-1].hash : 'GENESIS') + kind + detail) });
  const save = async () => { await store.setJSON(KEY, state); };
  return {
    status: () => ({ halted: state.halted !== false, capUsd: FLASH_GATE_CAP_USD,
      spentUsd: state.spentUsd, remainingUsd: Math.round((FLASH_GATE_CAP_USD-state.spentUsd)*100)/100,
      auditEntries: state.audit.length, durable: true, cas: false, authorizeExposed: false,
      label: state.halted !== false ? 'PAPER_ONLY_DURABLE_HALTED' : 'PAPER_ONLY_DURABLE_UNHALTED_NOT_EXPOSED' }),
    async authorize({ tapId, costUsd, forkSimPassed }) {
      // Lane19: snapshot before mutating; a failed save rolls memory back
      // to the persisted state so tap/spent never diverge from the store
      // (previously reject-path save errors were swallowed, leaving a
      // consumed-in-memory tap replayable after restart).
      const snapshot = JSON.parse(JSON.stringify(state));
      const rollback = () => { state.halted = snapshot.halted; state.spentUsd = snapshot.spentUsd;
        state.audit = snapshot.audit; state.tapHashes = snapshot.tapHashes; };
      const h = tapId ? hash(tapId) : '';
      const idx = state.tapHashes.indexOf(h);
      const reject = async (reason) => { log('REJECT', reason);
        try { await save(); } catch { rollback();
          return { ok:false, reason:'STORE_UNAVAILABLE_FAIL_CLOSED', originalReason: reason, executed:false }; }
        return { ok:false, reason, executed:false }; };
      if (idx < 0) return reject('TAP_INVALID_OR_USED');
      state.tapHashes.splice(idx, 1); // one-time, consumed even on reject
      if (state.halted !== false) return reject('KILL_HALTED');
      if (!forkSimPassed) return reject('FORK_SIM_NOT_PASSED');
      const costCents = Number.isFinite(costUsd) ? Math.ceil(costUsd*100 - 1e-9) : NaN;
      if (!Number.isFinite(costUsd) || !(costUsd>0) || Math.round(state.spentUsd*100)+costCents > FLASH_GATE_CAP_USD*100) return reject('CAP_EXCEEDED');
      state.spentUsd = (Math.round(state.spentUsd*100)+costCents)/100; // sub-cent rounds UP
      log('AUTHORIZED_PAPER', `cost=${costUsd} spent=${state.spentUsd}`);
      try { await save(); } catch { rollback(); return { ok:false, reason:'STORE_UNAVAILABLE_FAIL_CLOSED', executed:false }; }
      return { ok:true, spentUsd: state.spentUsd, executed:false, label:'PAPER_ONLY' };
    },
  };
}
export function flashGateStore() {
  // Lazy import avoided: caller injects Blobs store (gateway dispatch).
  return null;
}

// Wave 24 security F2-F4 posture. Pins: F2 shadow enforcement
// OFF + live F2-OPEN-1 remainder, F3 VALID only measured
// (TAMPERED critical, EMPTY/UNMEASURED never verified), F4
// pinned constants OFF (drift guard), execution DISABLED,
// secret grant refused, shadow counts are observations.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave24-security-f2f4');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/security-f2-f4-posture.ts', 'security-f2-f4-posture');
const bypass = await loadBundled('src/knowledge-bypass-surface.ts', 'knowledge-bypass-surface-w24');
const ledger = await loadBundled('src/work-ledger-client.ts', 'work-ledger-client-w24');

const liveRemainder = bypass.f2Open1Remainder().length;
check(`baseline: F2 shadow/OFF, F2-OPEN-1 matches live remainder (${liveRemainder}), no defects`,
  (() => { const v = m.auditF2F4Posture({});
    return v.f2.enforcement === 'OFF' && v.f2.mode === 'SHADOW_OBSERVE_ONLY'
      && v.f2.remainder === liveRemainder
      && v.f2.f2Open1 === (liveRemainder > 0 ? 'OPEN' : 'OWNER_SURFACES_ONLY')
      && v.defects.length === 0 && v.execution === 'DISABLED'; })());
check('F4 pinned constants OFF in source module (drift would fail here)',
  ledger.LEDGER_CLIENT_ENFORCEMENT === false && ledger.LEDGER_CLIENT_GATE === false
  && ledger.LEDGER_CLIENT_DUAL_WRITE === false
  && ledger.LEDGER_CLIENT_MODE === 'SHADOW_READ_ONLY_PREP');
check('enforcement/gate/dual-write ON claims are defects, posture stays OFF',
  (() => { const v = m.auditF2F4Posture({ enforcementClaim: 'ON', gateClaim: 'ON', dualWriteClaim: true });
    return v.f2.enforcement === 'OFF' && v.f4.gate === false && v.f4.dualWrite === false
      && v.defects.length === 3; })());
check('F3 default UNMEASURED, never verified; verified claim refused',
  (() => { const v = m.auditF2F4Posture({ f3ClaimedVerified: true });
    return v.f3.chain === 'UNMEASURED' && v.f3.verifiedRecordCount === null
      && v.defects.some((d) => /F3_VERIFIED_CLAIM_REFUSED/.test(d)); })());
check('F3 VALID_MEASURED needs measured count > 0 (EMPTY is not verified)',
  m.auditF2F4Posture({ f3ChainState: 'VALID_MEASURED', f3VerifiedRecordCount: 42 }).defects.length === 0
  && m.auditF2F4Posture({ f3ChainState: 'VALID_MEASURED', f3VerifiedRecordCount: 0 })
    .defects.some((d) => /F3_VALID_WITHOUT_MEASUREMENT/.test(d))
  && m.auditF2F4Posture({ f3ChainState: 'EMPTY', f3ClaimedVerified: true })
    .defects.some((d) => /REFUSED/.test(d)));
check('F3 TAMPERED is CRITICAL; LEGACY never upgrades',
  m.auditF2F4Posture({ f3ChainState: 'TAMPERED' }).defects.some((d) => /^CRITICAL/.test(d))
  && /not verified/.test(m.auditF2F4Posture({ f3ChainState: 'LEGACY' }).f3.label));
check('execution/TRANSACTION_SUBMIT claims CRITICAL, stays DISABLED',
  (() => { const v = m.auditF2F4Posture({ executionClaimedEnabled: true, providersWithTransactionSubmit: 2 });
    return v.execution === 'DISABLED' && v.defects.filter((d) => /^CRITICAL/.test(d)).length === 2; })());
check('secret grant refused; shadow counts labelled observations not blocks',
  (() => { const v = m.auditF2F4Posture({ secretGrantRequested: true, shadowWouldAllow: 5, shadowWouldDeny: 2 });
    return v.defects.some((d) => /SECRET_GRANT_REFUSED/.test(d))
      && /observations, not blocks/.test(v.f2.label); })());
check('doc: enforcement OFF + F2-OPEN-1 + F3/F4 named',
  (() => { const d = read('docs/WAVE24-SECURITY-F2-F4-POSTURE-2026-12-16.md');
    return d.includes('enforcement OFF') && d.includes('F2-OPEN-1')
      && d.includes('F3') && d.includes('F4'); })());
check('no fetch during suite', fetchCalls === 0);
finish(report());

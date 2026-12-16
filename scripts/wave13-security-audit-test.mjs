// Wave 13 security audit depth. Pins: enforcement OFF (unruled ON
// claim refused), F2-OPEN-1 OPEN while remainder >0/unmeasured
// (live count from knowledge-bypass-surface), CLOSED claim refused
// without measured-zero + ruling, execution DISABLED critical
// defects, secret grant refused, UNMEASURED checks not zero-folded,
// shadow WOULD_* are observations not enforcement.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave13-security-audit');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/security-audit-depth.ts', 'security-audit-depth');
const bypass = await loadBundled('src/knowledge-bypass-surface.ts', 'knowledge-bypass-surface');

const liveRemainder = bypass.f2Open1Remainder().length;
check(`live F2-OPEN-1 remainder measured from bypass surface (${liveRemainder})`,
  Number.isInteger(liveRemainder) && liveRemainder >= 0
  && bypass.f2Open1State() === (liveRemainder > 0 ? 'OPEN' : 'OWNER_SURFACES_ONLY'));
check('audit with live remainder: F2-OPEN-1 flag matches measured state',
  m.auditSecurityPosture({ f2Open1RemainderCount: liveRemainder }).f2Open1
    === (liveRemainder > 0 ? 'OPEN' : 'CLOSABLE_PENDING_RULING'));
check('unmeasured remainder -> OPEN_UNMEASURED_REMAINDER (not closed, not zero)',
  m.auditSecurityPosture({}).f2Open1 === 'OPEN_UNMEASURED_REMAINDER'
  && m.auditSecurityPosture({ f2Open1RemainderCount: null }).f2Open1 === 'OPEN_UNMEASURED_REMAINDER');
check('CLOSED claim with remainder >0 refused',
  m.auditSecurityPosture({ f2Open1RemainderCount: 3, f2Open1Claim: 'CLOSED', f2Open1RulingRef: 'x' })
    .defects.some((d) => /CLOSED claim refused/.test(d)));
check('CLOSED claim at measured zero without ruling refused; with ruling no defect',
  m.auditSecurityPosture({ f2Open1RemainderCount: 0, f2Open1Claim: 'CLOSED' }).defects.length === 1
  && m.auditSecurityPosture({ f2Open1RemainderCount: 0, f2Open1Claim: 'CLOSED', f2Open1RulingRef: 'owner-2026-12-15' }).defects.length === 0);

check('enforcement OFF baseline, no defects',
  (() => { const v = m.auditSecurityPosture({ enforcementClaim: 'OFF', f2Open1RemainderCount: liveRemainder });
    return v.enforcement === 'OFF' && v.execution === 'DISABLED' && v.defects.length === 0; })());
check('unruled enforcement ON claim refused, stays OFF',
  (() => { const v = m.auditSecurityPosture({ enforcementClaim: 'ON' });
    return v.enforcement === 'OFF' && v.defects.some((d) => /UNRULED_ENFORCEMENT_CLAIM/.test(d)); })());
check('execution claimed enabled -> CRITICAL defect, stays DISABLED',
  (() => { const v = m.auditSecurityPosture({ executionClaimedEnabled: true });
    return v.execution === 'DISABLED' && v.defects.some((d) => /^CRITICAL/.test(d)); })());
check('TRANSACTION_SUBMIT providers >0 -> CRITICAL defect',
  m.auditSecurityPosture({ providersWithTransactionSubmit: 1 }).defects.some((d) => /^CRITICAL/.test(d)));
check('secret grant requested -> refused',
  m.auditSecurityPosture({ secretGrantRequested: true }).defects.some((d) => /SECRET_GRANT_REFUSED/.test(d)));
check('shadow WOULD_* labelled observations, not enforcement',
  /not blocks, not enforcement/.test(m.auditSecurityPosture({ shadowWouldAllow: 5, shadowWouldDeny: 2 }).shadowObservations.label));
check('finding census + UNMEASURED checks listed, not zero-folded',
  (() => { const v = m.auditSecurityPosture({
      findings: [{ severity: 'HIGH', title: 'a' }, { severity: 'LOW', title: 'b' }, { severity: 'LOW', title: 'c' }],
      unmeasuredChecks: ['rendered-contrast', 'galaxy-precache'],
    });
    return v.findingCensus.HIGH === 1 && v.findingCensus.LOW === 2
      && v.unmeasuredChecks.length === 2 && /UNMEASURED/.test(v.label); })());
check('doc: enforcement OFF + F2-OPEN-1 OPEN flag named',
  (() => { const d = read('docs/WAVE13-SECURITY-AUDIT-2026-12-15.md');
    return d.includes('enforcement OFF') && d.includes('F2-OPEN-1'); })());
check('no fetch during suite', fetchCalls === 0);
finish(report());

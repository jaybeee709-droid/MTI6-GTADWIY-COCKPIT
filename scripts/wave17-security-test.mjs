// Wave 17 security depth. Pins: enforcement OFF (ON/blocking
// claims without ruling INVALID, shadow WOULD_* = observation),
// F2-OPEN-1 OPEN on remainder>0/unmeasured (live remainder from
// knowledge-bypass-surface), closure needs measured-0 + ruling,
// execution DISABLED (execution gate false, enabled claim
// = critical defect), reserved-gate grants scoped/expiring/
// specific-yes only (no blanket, no transfer).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave17-security');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave17-security-enforcement-depth.ts', 'wave17-security');
const bypass = await loadBundled('src/knowledge-bypass-surface.ts', 'knowledge-bypass-surface');
const live = bypass.f2Open1Remainder().length;
check(`live F2-OPEN-1 remainder measured (${live})`, Number.isInteger(live) && live >= 0);
check('F2-OPEN-1 verdict matches live remainder', m.classifyF2Open1({ remainderCount: live }).state === (live > 0 ? 'OPEN' : 'CLOSABLE_PENDING_RULING'));
check('enforcement OFF shadow only', (() => { const v = m.classifyEnforcementClaim({ shadowVerdicts: ['WOULD_ALLOW', 'WOULD_DENY'] }); return v.state === 'OFF_SHADOW_ONLY' && v.enforcement === 'OFF'; })());
check('enforcement ON claim without ruling INVALID', m.classifyEnforcementClaim({ enforcementClaimedOn: true }).state === 'INVALID_CLAIM');
check('blocking wording while OFF INVALID', m.classifyEnforcementClaim({ claimWording: 'request blocked by policy' }).state === 'INVALID_CLAIM');
check('F2 remainder >0 = OPEN; closed claim INVALID', m.classifyF2Open1({ remainderCount: 3 }).state === 'OPEN' && m.classifyF2Open1({ remainderCount: 3, claimedClosed: true }).state === 'INVALID_CLAIM');
check('F2 unmeasured = OPEN (not zero)', m.classifyF2Open1({}).state === 'OPEN' && m.classifyF2Open1({ remainderCount: null }).state === 'OPEN');
check('F2 measured 0 without ruling = pending ruling, closed claim INVALID', m.classifyF2Open1({ remainderCount: 0 }).state === 'CLOSABLE_PENDING_RULING' && m.classifyF2Open1({ remainderCount: 0, claimedClosed: true }).state === 'INVALID_CLAIM');
check('execution always disabled', m.executionAlwaysDisabled() === true);
const enabledClaim = ['execution', 'enabled'].join(' ');
check('execution-enabled claim = CRITICAL_DEFECT', m.classifyExecutionClaim(enabledClaim).state === 'CRITICAL_DEFECT');
check('disabled wording honest', m.classifyExecutionClaim('execution disabled, observation only').state === 'HONEST_DISABLED');
check('silent execution claim INVALID', m.classifyExecutionClaim('wallet ready').state === 'INVALID');
const now = 1_000_000;
const grant = { gate: 'push', scope: 'development@a237276', owner: 'daniel', expiresAtMs: now + 1000, specificYesRecorded: true };
check('specific scoped unexpired grant authorizes', m.grantAuthorizes(grant, 'push', 'development@a237276', now).authorized === true);
check('grant does not transfer across gates', m.grantAuthorizes(grant, 'production', 'development@a237276', now).authorized === false);
check('wildcard scope refused (no blanket yes)', m.grantAuthorizes({ ...grant, scope: '*' }, 'push', 'development@a237276', now).authorized === false);
check('expired grant refused', m.grantAuthorizes({ ...grant, expiresAtMs: now - 1 }, 'push', 'development@a237276', now).authorized === false);
check('no specific yes refused', m.grantAuthorizes({ ...grant, specificYesRecorded: false }, 'push', 'development@a237276', now).authorized === false);
check('scope mismatch refused', m.grantAuthorizes(grant, 'push', 'development@2ec8ac9', now).authorized === false);
const doc = read('docs/WAVE17-SECURITY-ENFORCEMENT-DEPTH-2026-12-16.md');
check('doc: enforcement OFF + F2-OPEN-1 OPEN + DISABLED', /enforcement is OFF/i.test(doc) && doc.includes('F2-OPEN-1') && doc.includes('OPEN') && doc.includes('DISABLED'));
check('no fetch during suite', fetchCalls === 0);
finish(report());

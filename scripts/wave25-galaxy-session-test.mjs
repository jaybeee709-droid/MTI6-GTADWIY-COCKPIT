// Wave 25 Galaxy proof session prep. Pins: no evidence =
// UNMEASURED 0/5, invalid session (no build/device) refused,
// wrong-source evidence never proves, conflict pass+fail
// named and blocks PROVEN, out-of-order timestamps flagged,
// abort honest, capture checklist complete.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave25-galaxy-session');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/galaxy-proof-session-prep.ts', 'galaxy-proof-session-prep');
const g = await loadBundled('src/galaxy-proof-prep.ts', 'galaxy-proof-prep-w25');

const now = 10_000_000;
const windowMs = 7 * 24 * 60 * 60 * 1000;
const ev = (step, extra = {}) => ({
  step, source: 'GALAXY_A14_5G', buildId: 'a237276', measuredAtMs: now - 5000, passed: true, ...extra,
});
const session = (evidence, extra = {}) => ({
  buildUnderTest: 'a237276', deviceClass: 'GALAXY_A14_5G', evidence, ...extra,
});
const audit = (s) => m.auditGalaxySession(s, now, windowMs);
const allPass = () => g.GALAXY_PROOF_STEPS.map((s, i) => ev(s, { measuredAtMs: now - 5000 + i * 1000 }));

check('no evidence -> UNMEASURED 0/5, prep never passes anything',
  (() => { const v = audit(session([]));
    return v.state === 'UNMEASURED' && v.proven === 0 && v.total === 5
      && /UNMEASURED/.test(v.label) && v.execution === 'DISABLED'; })());
check('missing build or wrong device class -> INVALID_SESSION, 0 proven',
  audit({ deviceClass: 'GALAXY_A14_5G', evidence: allPass() }).state === 'INVALID_SESSION'
  && audit(session(allPass(), { deviceClass: 'EMULATOR' })).state === 'INVALID_SESSION'
  && audit(session(allPass(), { deviceClass: 'EMULATOR' })).proven === 0);
check('emulator/desktop/unit-test evidence for all steps -> still UNMEASURED 0/5',
  (() => { const v = audit(session(g.GALAXY_PROOF_STEPS.map((s) => ev(s, { source: 'EMULATOR' }))));
    return v.proven === 0 && v.state === 'UNMEASURED'; })());
check('5/5 ordered Galaxy pass on build -> PROVEN, no defects',
  (() => { const v = audit(session(allPass()));
    return v.state === 'PROVEN' && v.proven === 5 && v.defects.length === 0; })());
check('pass+fail conflict on a step -> CONFLICTED defect, PROVEN blocked',
  (() => { const v = audit(session([...allPass(),
      ev('RENDER_360PX', { passed: false, measuredAtMs: now - 6000 })]));
    return v.defects.some((d) => /CONFLICTED_EVIDENCE/.test(d)) && v.state === 'CONFLICTED'; })());
check('out-of-order timestamps flagged OUT_OF_ORDER',
  (() => { const evs = allPass();
    evs[1] = ev('RESTART_PERSISTENCE', { measuredAtMs: now - 9000 });
    return audit(session(evs)).defects.some((d) => /OUT_OF_ORDER/.test(d)); })());
check('wrong-build evidence -> not proven (STALE_BUILD via Wave 13)',
  audit(session(allPass().map((e) => ({ ...e, buildId: 'old1234' })))).proven === 0);
check('aborted partial session -> PARTIAL/UNMEASURED honest, abort defect named',
  (() => { const v = audit(session([ev('RENDER_360PX')], { aborted: true }));
    return v.proven === 1 && v.state === 'PARTIAL'
      && v.defects.some((d) => /SESSION_ABORTED/.test(d)); })());
check('measured failure -> FAILED, distinct from UNMEASURED',
  audit(session(allPass().map((e, i) => i === 0 ? { ...e, passed: false } : e))).state === 'FAILED');
check('capture checklist covers all 5 steps with build/timestamp/label fields',
  m.GALAXY_CAPTURE_CHECKLIST.length === 5
  && m.GALAXY_CAPTURE_CHECKLIST.every((c) => /build id/.test(c.record) && /timestamp/.test(c.record)));
check('doc: UNMEASURED prep, Galaxy A14 5G only named',
  (() => { const d = read('docs/WAVE25-GALAXY-PROOF-SESSION-PREP-2026-12-16.md');
    return d.includes('UNMEASURED') && d.includes('Galaxy A14 5G'); })());
check('no fetch during suite', fetchCalls === 0);
finish(report());

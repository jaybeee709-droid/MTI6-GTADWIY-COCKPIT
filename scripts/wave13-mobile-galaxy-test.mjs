// Wave 13 mobile/Galaxy proof prep. Pins: every step starts
// UNMEASURED; emulator/desktop/unit-test evidence refused as
// Galaxy proof; wrong-build and old evidence are STALE, named;
// measured failure != UNMEASURED; PROVEN only at 5/5 measured.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave13-mobile-galaxy');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/galaxy-proof-prep.ts', 'galaxy-proof-prep');

const now = 10_000_000;
const windowMs = 7 * 24 * 60 * 60 * 1000;
const ev = (step, extra = {}) => ({
  step, source: 'GALAXY_A14_5G', buildId: 'f31e08d', measuredAtMs: now - 1000, passed: true, ...extra,
});

check('no evidence -> 0/5 UNMEASURED overall',
  (() => { const v = m.classifyGalaxyProof([], 'f31e08d', now, windowMs);
    return v.state === 'UNMEASURED' && v.proven === 0 && v.total === 5; })());
check('emulator/desktop/unit-test evidence refused, step stays unmeasured',
  ['EMULATOR', 'DESKTOP_BROWSER', 'UNIT_TEST', 'OTHER_DEVICE', 'UNKNOWN'].every((source) =>
    m.classifyStep('RENDER_360PX', ev('RENDER_360PX', { source }), 'f31e08d', now, windowMs).state === 'REFUSED_WRONG_SOURCE'));
check('Galaxy evidence, right build, fresh, passed -> PROVEN_MEASURED',
  m.classifyStep('RENDER_360PX', ev('RENDER_360PX'), 'f31e08d', now, windowMs).state === 'PROVEN_MEASURED');
check('wrong build -> STALE_BUILD named',
  m.classifyStep('RENDER_360PX', ev('RENDER_360PX', { buildId: 'old1234' }), 'f31e08d', now, windowMs).state === 'STALE_BUILD');
check('old evidence -> STALE_EVIDENCE',
  m.classifyStep('RENDER_360PX', ev('RENDER_360PX', { measuredAtMs: now - windowMs - 1 }), 'f31e08d', now, windowMs).state === 'STALE_EVIDENCE');
check('future timestamp / missing fields -> INVALID',
  m.classifyStep('RENDER_360PX', ev('RENDER_360PX', { measuredAtMs: now + 1 }), 'f31e08d', now, windowMs).state === 'INVALID'
  && m.classifyStep('RENDER_360PX', ev('RENDER_360PX', { buildId: null }), 'f31e08d', now, windowMs).state === 'INVALID'
  && m.classifyStep('RENDER_360PX', ev('RENDER_360PX', { passed: null }), 'f31e08d', now, windowMs).state === 'INVALID');
check('measured failure -> FAILED_MEASURED, distinct from UNMEASURED',
  m.classifyStep('RESTART_PERSISTENCE', ev('RESTART_PERSISTENCE', { passed: false }), 'f31e08d', now, windowMs).state === 'FAILED_MEASURED');
check('partial proof reported partial with open steps named',
  (() => { const v = m.classifyGalaxyProof([ev('RENDER_360PX'), ev('WAKE_LOCK_BEHAVIOUR')], 'f31e08d', now, windowMs);
    return v.state === 'PARTIAL' && v.proven === 2 && /RESTART_PERSISTENCE/.test(v.label); })());
check('5/5 Galaxy measured -> PROVEN; 4/5 + 1 failed -> FAILED',
  m.classifyGalaxyProof(m.GALAXY_PROOF_STEPS.map((s) => ev(s)), 'f31e08d', now, windowMs).state === 'PROVEN'
  && m.classifyGalaxyProof(m.GALAXY_PROOF_STEPS.map((s, i) => ev(s, i === 0 ? { passed: false } : {})), 'f31e08d', now, windowMs).state === 'FAILED');
check('instructions exist for every step, shadow-only approve named',
  m.GALAXY_PROOF_STEPS.every((s) => typeof m.GALAXY_PROOF_INSTRUCTIONS[s] === 'string' && m.GALAXY_PROOF_INSTRUCTIONS[s].length > 20)
  && /SHADOW/.test(m.GALAXY_PROOF_INSTRUCTIONS.PREVIEW_UNLOCK_APPROVE));
check('doc: prep only, nothing claimed proven',
  read('docs/WAVE13-MOBILE-GALAXY-PROOF-PREP-2026-12-15.md').includes('UNMEASURED'));
check('no fetch during suite', fetchCalls === 0);
finish(report());

// Wave 25 mobile depth tiers + parity guard. Pins: parity
// 25/25 maintained on the real registry, tiers sum to 25,
// MEASURED_LIVE only with fresh sourced evidence (stale =
// defect + shell tier), LIVE shell state is overclaim defect,
// registry drift named, device proof UNMEASURED, execution off.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave25-mobile-depth');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('mobile/src/data/depthWave25.ts', 'mobile-depth-wave25');
const S = await loadBundled('mobile/src/data/sections.ts', 'mobile-sections-w25');

const now = 100_000_000;
const windowMs = 7 * 24 * 60 * 60 * 1000;
const opts = { nowMs: now, freshnessWindowMs: windowMs };
const base = m.mobileDepthWave25(S.sections, [], opts);

check('real registry: parity 25/25 maintained, tiers sum to 25, no defects',
  base.sectionsTotal === 25 && base.parity === '25/25' && base.parityMaintained === true
  && base.tiers.STRUCTURE_ONLY + base.tiers.RECORDED_SHELL + base.tiers.MEASURED_LIVE === 25
  && base.defects.length === 0);
check('no evidence -> MEASURED_LIVE 0 (structure/recorded only, never rounded up)',
  base.tiers.MEASURED_LIVE === 0 && base.tiers.STRUCTURE_ONLY > 0);
check('tier derivation matches shell states exactly',
  base.sections.every((c) => {
    const reg = S.sections.find((s) => s.id === c.id);
    const expected = ['NOT_CONNECTED', 'UNAVAILABLE', 'DISABLED'].includes(reg.state)
      ? 'STRUCTURE_ONLY' : 'RECORDED_SHELL';
    return c.tier === expected && c.shellState === reg.state;
  }));
check('fresh sourced evidence -> that one section MEASURED_LIVE, others unchanged',
  (() => { const v = m.mobileDepthWave25(S.sections,
      [{ sectionId: 'globe', source: 'governed-gateway-probe', measuredAtMs: now - 1000 }], opts);
    return v.tiers.MEASURED_LIVE === 1
      && v.sections.find((c) => c.id === 'globe').tier === 'MEASURED_LIVE'
      && v.defects.length === 0; })());
check('stale / future / unsourced evidence -> defect, tier stays shell-honest',
  [{ sectionId: 'globe', source: 'probe', measuredAtMs: now - windowMs - 1 },
   { sectionId: 'globe', source: 'probe', measuredAtMs: now + 1 },
   { sectionId: 'globe', measuredAtMs: now - 1 }]
    .every((ev) => { const v = m.mobileDepthWave25(S.sections, [ev], opts);
      return v.tiers.MEASURED_LIVE === 0
        && v.defects.some((d) => /STALE_OR_INVALID_DEPTH_EVIDENCE/.test(d)); }));
check('registry drift (24 or 26 sections, dup id) -> PARITY_DRIFT, parity not maintained',
  m.mobileDepthWave25(S.sections.slice(0, 24), [], opts).defects.some((d) => /PARITY_DRIFT/.test(d))
  && m.mobileDepthWave25([...S.sections, S.sections[0]], [], opts).parityMaintained === false);
check('LIVE shell state -> SHELL_STATE_OVERCLAIM defect',
  (() => { const reg = S.sections.map((s, i) => i === 0 ? { ...s, state: 'LIVE' } : s);
    return m.mobileDepthWave25(reg, [], opts).defects
      .some((d) => /SHELL_STATE_OVERCLAIM/.test(d)); })());
check('device proof UNMEASURED, execution DISABLED, canExecute false',
  base.deviceProof === 'UNMEASURED' && base.execution === 'DISABLED'
  && base.canExecute === false && m.MOBILE_DEPTH_W25_CAN_EXECUTE === false);
check('no fetch/store-write/execution path in module source',
  !/fetch\(|storageSet|AsyncStorage|canExecute:\s*true/.test(read('mobile/src/data/depthWave25.ts')));
check('doc: parity 25/25 maintained, UNMEASURED device proof named',
  (() => { const d = read('docs/WAVE25-MOBILE-DEPTH-2026-12-16.md');
    return d.includes('25/25') && d.includes('UNMEASURED') && /MEASURED_LIVE/.test(d); })());
check('no fetch during suite', fetchCalls === 0);
finish(report());

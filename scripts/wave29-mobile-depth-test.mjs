// Wave 29 mobile depth census cross-tab. Pins: parity 25/25,
// tier x target and tier x honesty partitions agree with
// Wave25/Wave14, MEASURED_LIVE 0 without evidence, claim-state
// drift named, device proof UNMEASURED, execution off.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave29-mobile-depth');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('mobile/src/data/depthWave29.ts', 'mobile-depth-wave29');
const S = await loadBundled('mobile/src/data/sections.ts', 'mobile-sections-w29');
const W25 = await loadBundled('mobile/src/data/depthWave25.ts', 'mobile-depth-w25-for-w29');
const W14 = await loadBundled('mobile/src/data/depthCensusWave14.ts', 'mobile-census-w14-for-w29');

const now = 100_000_000;
const opts = { nowMs: now, freshnessWindowMs: 7 * 24 * 60 * 60 * 1000 };
const base = m.mobileDepthWave29(S.sections, [], opts);
const w25 = W25.mobileDepthWave25(S.sections, [], opts);
const w14 = W14.mobileDepthCensusWave14(S.sections);

check('real registry: parity 25/25, partitions sum to 25, no defects',
  base.sectionsTotal === 25 && base.parity === '25/25' && base.parityMaintained === true
  && Object.values(base.tierByTarget).reduce((n, r) => n + r.total, 0) === 25
  && base.defects.length === 0 && m.mobileDepthWave29Violations().length === 0);
check('tier totals agree Wave25; honesty totals agree Wave14',
  ['STRUCTURE_ONLY', 'RECORDED_SHELL', 'MEASURED_LIVE']
    .every((t) => base.tierByTarget[t].total === w25.tiers[t]
      && base.tierByTarget[t].tab + base.tierByTarget[t].stack === w25.tiers[t])
  && base.honesty.GAP_PRESENT_NOT_LIVE === w14.gapSections
  && base.honesty.UNPROVEN_NOT_LIVE === w14.unprovenSections
  && base.honesty.CLAIM_STATE_DRIFT === w14.claimStateSections);
check('no evidence -> MEASURED_LIVE 0, claim drift 0 (never rounded up)',
  base.measuredLive === 0 && base.honesty.CLAIM_STATE_DRIFT === 0
  && base.honesty.GAP_PRESENT_NOT_LIVE + base.honesty.UNPROVEN_NOT_LIVE === 25);
check('fresh sourced evidence -> exactly one MEASURED_LIVE in cross-tab',
  (() => { const v = m.mobileDepthWave29(S.sections,
      [{ sectionId: 'globe', source: 'governed-gateway-probe', measuredAtMs: now - 1000 }], opts);
    return v.measuredLive === 1 && v.tierByTarget.MEASURED_LIVE.total === 1
      && v.defects.length === 0; })());
check('stale evidence -> defect, MEASURED_LIVE stays 0',
  (() => { const v = m.mobileDepthWave29(S.sections,
      [{ sectionId: 'globe', source: 'probe', measuredAtMs: now - opts.freshnessWindowMs - 1 }], opts);
    return v.measuredLive === 0 && v.defects.length > 0; })());
check('claim shell state -> CLAIM_STATE_DRIFT defect named',
  (() => { const reg = S.sections.map((s, i) => i === 0 ? { ...s, state: 'LIVE' } : s);
    const v = m.mobileDepthWave29(reg, [], opts);
    return v.honesty.CLAIM_STATE_DRIFT === 1
      && v.defects.some((d) => /CLAIM_STATE_DRIFT|SHELL_STATE_OVERCLAIM/.test(d)); })());
check('registry drift -> parity not maintained',
  m.mobileDepthWave29(S.sections.slice(0, 24), [], opts).parityMaintained === false);
check('device proof UNMEASURED, execution DISABLED, canExecute false',
  base.deviceProof === 'UNMEASURED' && base.execution === 'DISABLED'
  && base.canExecute === false && m.MOBILE_DEPTH_W29_CAN_EXECUTE === false
  && base.label.includes('UNMEASURED'));
check('no fetch/store-write/execution path in module source',
  !/fetch\(|storageSet|AsyncStorage|canExecute:\s*true/.test(read('mobile/src/data/depthWave29.ts')));
check('doc: parity 25/25, UNMEASURED device proof named',
  (() => { const d = read('docs/WAVE29-MOBILE-CRYPTO-WORLDMAP-2026-12-16.md');
    return d.includes('25/25') && d.includes('UNMEASURED'); })());
check('no fetch during suite', fetchCalls === 0);
finish(report());

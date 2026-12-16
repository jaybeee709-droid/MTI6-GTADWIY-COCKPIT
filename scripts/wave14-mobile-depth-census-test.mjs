/* Wave 14 mobile depth census cross-tab checker.
 * Parity 25/25 is structure; this pins the derived cross-tab
 * (mobile/src/data/depthCensusWave14.ts) to the section
 * registry so gap/unproven sections can never be rounded up
 * to live, claim states (LIVE/VERIFIED/DEMO/STALE) stay
 * absent, Galaxy device proof stays UNMEASURED, and execution
 * stays DISABLED. No new section.
 * Run: node scripts/wave14-mobile-depth-census-test.mjs */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const D = await loadBundled('mobile/src/data/depthCensusWave14.ts', 'wave14-mobile-census');
const S = await loadBundled('mobile/src/data/sections.ts', 'wave14-mobile-sections');
const { check, report } = makeChecks('Wave14 mobile depth census');
const read = (p) => readFileSync(p, 'utf8');
const census = D.mobileDepthCensusWave14();
const approx = (a, b) => Math.abs(a - b) < 1e-9;

check('parity derived 25/25 preserved, sections total from registry',
  census.sectionsTotal === S.sections.length
  && census.sectionsTotal === 25
  && census.parityLabel === '25/25'
  && census.parityPreserved === true
  && census.parityExpected === 25);
check('cross-tab exact census: 11 NOT_CONNECTED + 1 UNAVAILABLE + 3 UNKNOWN + 10 UNVERIFIED',
  census.crossTab.length === 4
  && census.crossTab.find((r) => r.state === 'NOT_CONNECTED').total === 11
  && census.crossTab.find((r) => r.state === 'UNAVAILABLE').total === 1
  && census.crossTab.find((r) => r.state === 'UNKNOWN').total === 3
  && census.crossTab.find((r) => r.state === 'UNVERIFIED').total === 10
  && census.crossTab.reduce((a, r) => a + r.total, 0) === 25
  && census.crossTab.every((r) => r.tab + r.stack === r.total));
check('honesty partition: gap 12 present-not-live, unproven 13, claim-state 0',
  census.gapSections === 12
  && census.unprovenSections === 13
  && census.claimStateSections === 0
  && census.gapSections + census.unprovenSections + census.claimStateSections === 25
  && approx(census.gapShare, 12 / 25)
  && census.crossTab.filter((r) => r.honesty === 'GAP_PRESENT_NOT_LIVE')
    .reduce((a, r) => a + r.total, 0) === 12
  && census.crossTab.filter((r) => r.honesty === 'UNPROVEN_NOT_LIVE')
    .reduce((a, r) => a + r.total, 0) === 13);
check('no section rounded up: no LIVE/VERIFIED/DEMO/STALE shell state anywhere',
  S.sections.every((s) => !['LIVE', 'VERIFIED', 'DEMO', 'STALE'].includes(s.state))
  && census.crossTab.every((r) => r.honesty !== 'CLAIM_STATE_DRIFT'));
check('registry integrity: unique ids/titles/targets, subtitles + glyphs present',
  census.registryIntegrity.uniqueIds === true
  && census.registryIntegrity.uniqueTitles === true
  && census.registryIntegrity.uniqueTargets === true
  && census.registryIntegrity.subtitlesPresent === true
  && census.registryIntegrity.glyphsPresent === true);
check('dimensions/steps owner-gated census derived, device proof UNMEASURED',
  census.dimensionsTotal === 6
  && census.dimensionsOwnerGated === 4
  && census.nextStepsTotal === 4
  && census.nextStepsOwnerGated === 2
  && census.deviceProofState === 'UNMEASURED'
  && census.execution === 'DISABLED' && census.canExecute === false
  && D.MOBILE_DEPTH_CENSUS_CAN_EXECUTE === false);
check('self-check clean on real registry, fires on mutated census (negative controls)',
  D.mobileDepthCensusWave14Violations().length === 0
  && D.mobileDepthCensusWave14Violations({ ...census, sectionsTotal: 26 })
    .includes('sections-total-drift')
  && D.mobileDepthCensusWave14Violations({ ...census, canExecute: true })
    .includes('execution-surface')
  && D.mobileDepthCensusWave14Violations({ ...census, claimStateSections: 1 })
    .includes('claim-state-present')
  && D.mobileDepthCensusWave14Violations(
    { ...census, deviceProofState: 'VERIFIED' })
    .includes('device-proof-not-unmeasured'));
check('claim-state registry mutation is flagged, never adopted (negative control)',
  (() => {
    const mutated = S.sections.map((s, i) =>
      i === 0 ? { ...s, state: 'LIVE' } : s);
    const c = D.mobileDepthCensusWave14(mutated);
    return c.claimStateSections === 1
      && D.mobileDepthCensusWave14Violations(c, mutated)
        .includes('claim-state-present');
  })());
check('panel mounted in Cockpit Status, no new section, labels exact',
  read('mobile/src/screens/CockpitStatusScreen.tsx').includes('<MobileDepthCensusPanel />')
  && read('mobile/src/screens/CockpitStatusScreen.tsx').includes('<MobileDepthPanel />')
  && (read('mobile/src/data/sections.ts').match(/target: \{ kind:/g) || []).length === 25
  && read('mobile/src/components/MobileDepthCensusPanel.tsx')
    .includes('structure, not live depth')
  && read('mobile/src/components/MobileDepthCensusPanel.tsx')
    .includes('mobileDepthCensusWave14'));
check('no overclaim / no fetch / no store write / no execution path in census surface',
  !/persistence (is )?proven|installed on (the|his|Daniel's) Galaxy|restart proof (is )?(done|complete|passed)/i
    .test(read('mobile/src/data/depthCensusWave14.ts')
      + read('mobile/src/components/MobileDepthCensusPanel.tsx')
      + read('docs/WAVE14-MOBILE-DEPTH-CENSUS-2026-12-16.md'))
  && !/fetch\(|storageSet|AsyncStorage|canExecute:\s*true/.test(
    read('mobile/src/data/depthCensusWave14.ts')
    + read('mobile/src/components/MobileDepthCensusPanel.tsx')));
check('doc states parity-is-structure, UNMEASURED device proof, counts unchanged',
  read('docs/WAVE14-MOBILE-DEPTH-CENSUS-2026-12-16.md')
    .includes('Parity is structure, not depth')
  && read('docs/WAVE14-MOBILE-DEPTH-CENSUS-2026-12-16.md').includes('UNMEASURED')
  && read('docs/WAVE14-MOBILE-DEPTH-CENSUS-2026-12-16.md').includes('25/25'));

report();

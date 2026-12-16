/* Wave 10 mobile depth beyond parity checker.
 * Parity 25/25 is structure; this pins the derived depth
 * census (mobile/src/data/depthBeyondParity.ts) to the section
 * registry so NOT_CONNECTED/UNAVAILABLE sections can never be
 * rounded up to live, Galaxy device proof stays UNMEASURED /
 * owner-gated, and execution stays DISABLED. No new section.
 * Run: node scripts/wave10-mobile-depth-test.mjs */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const D = await loadBundled('mobile/src/data/depthBeyondParity.ts', 'wave10-mobile-depth');
const S = await loadBundled('mobile/src/data/sections.ts', 'wave10-mobile-sections');
const { check, report } = makeChecks('Wave10 mobile depth');
const read = (p) => readFileSync(p, 'utf8');
const census = D.mobileDepthCensus();

check('census derived from registry: 25 sections, tab+stack sums, by-state sums',
  census.sectionsTotal === S.sections.length
  && census.sectionsTotal === 25
  && census.tabSections + census.stackSections === 25
  && census.byState.reduce((a, r) => a + r.sections, 0) === 25);
check('gap partition exact: NOT_CONNECTED/UNAVAILABLE/DISABLED are gaps, rest non-gap',
  census.depthGapSections.length + census.nonGapSections === 25
  && census.depthGapSections.every((g) =>
    ['NOT_CONNECTED', 'UNAVAILABLE', 'DISABLED'].includes(g.state))
  && S.sections.filter((s) => ['NOT_CONNECTED', 'UNAVAILABLE', 'DISABLED'].includes(s.state))
    .every((s) => census.depthGapSections.some((g) => g.id === s.id))
  && census.depthGapSections.length > 0);
check('no section rounded up: no LIVE/VERIFIED shell state in census',
  census.byState.every((r) => r.state !== 'LIVE' && r.state !== 'VERIFIED')
  && S.sections.every((s) => s.state !== 'LIVE' && s.state !== 'VERIFIED'));
check('dimensions honest: structure measured, storage on-device only, live NOT_CONNECTED',
  census.dimensions.find((d) => d.id === 'structure-parity').state === 'MEASURED_FROM_REGISTRY'
  && census.dimensions.find((d) => d.id === 'storage').state === 'MEASURED_ON_DEVICE_ONLY'
  && census.dimensions.find((d) => d.id === 'live-seams').state === 'NOT_CONNECTED'
  && census.dimensions.find((d) => d.id === 'shared-registries').state === 'RECORDED');
check('device proof UNMEASURED + owner-gated, execution DISABLED canExecute false',
  census.dimensions.find((d) => d.id === 'device-proof').state === 'UNMEASURED'
  && census.dimensions.find((d) => d.id === 'device-proof').ownerGated === true
  && census.execution === 'DISABLED' && census.canExecute === false
  && D.MOBILE_DEPTH_CAN_EXECUTE === false);
check('next steps ordered, Galaxy proof first and owner-gated, seam wiring owner-gated',
  census.nextDepthSteps[0].id === 'galaxy-proof'
  && census.nextDepthSteps[0].ownerGated === true
  && census.nextDepthSteps.find((s) => s.id === 'seam-by-seam').ownerGated === true
  && census.nextDepthSteps.length === 4);
check('self-check clean on real registry, fires on mutated census (negative control)',
  D.mobileDepthViolations().length === 0
  && D.mobileDepthViolations({ ...census, sectionsTotal: 26 }).includes('sections-total-drift')
  && D.mobileDepthViolations({ ...census, canExecute: true }).includes('execution-surface'));
check('panel mounted in Cockpit Status, no new section, labels exact',
  read('mobile/src/screens/CockpitStatusScreen.tsx').includes('<MobileDepthPanel />')
  && read('mobile/src/screens/CockpitStatusScreen.tsx').includes('Depth beyond parity')
  && (read('mobile/src/data/sections.ts').match(/target: \{ kind:/g) || []).length === 25
  && read('mobile/src/components/MobileDepthPanel.tsx').includes('structure is not live depth')
  && read('mobile/src/components/MobileDepthPanel.tsx').includes('mobileDepthCensus'));
check('no overclaim / no fetch / no store write / no execution path in depth surface',
  !/persistence (is )?proven|installed on (the|his|Daniel's) Galaxy|restart proof (is )?(done|complete|passed)/i
    .test(read('mobile/src/data/depthBeyondParity.ts') + read('mobile/src/components/MobileDepthPanel.tsx')
      + read('docs/WAVE10-MOBILE-DEPTH-2026-12-15.md'))
  && !/fetch\(|storageSet|AsyncStorage|canExecute:\s*true/.test(
    read('mobile/src/data/depthBeyondParity.ts') + read('mobile/src/components/MobileDepthPanel.tsx')));
check('doc states parity-is-structure, UNMEASURED device proof, counts unchanged',
  read('docs/WAVE10-MOBILE-DEPTH-2026-12-15.md').includes('Parity is structure, not depth')
  && read('docs/WAVE10-MOBILE-DEPTH-2026-12-15.md').includes('UNMEASURED')
  && read('docs/WAVE10-MOBILE-DEPTH-2026-12-15.md').includes('25/25'));

report();

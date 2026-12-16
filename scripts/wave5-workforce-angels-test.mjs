// Wave5 lane WORKFORCE-ANGELS checker (2026-12-15): census
// single-home assembled from real registries, Angels approval
// != activity, detector designs design/record only, bots
// presentation-only, workers unmeasured != 0. Manasseh/Dan +
// Runtime labels FLAG ONLY — no canonicalization, no gate
// flip, no runtime activation.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const read = (p) => readFileSync(p, 'utf8');
const { check, report } = makeChecks('Wave5 workforce-angels');
const parked = [];
const park = (id, line) => { parked.push(id); console.log(`PARKED ${id}: ${line}`); };

const t = await loadBundled('src/workforce-truth.ts', 'workforce-truth-w5');
const {
  workersActiveLine, angelApprovalLine, detectorDesignLine,
  workforceTruthCensus, workforceTruthViolations, WORKFORCE_TRUTH_FLAGS,
} = t;

/* Angels: remainder disclosed, never silently unaccounted. */
check('angels remainder: 1 ACTIVE 5 STANDBY of 7 names remaining 1 not asserted',
  angelApprovalLine(7, 1, 5).includes('1 ACTIVE, 5 STANDBY') &&
  angelApprovalLine(7, 1, 5).includes('remaining 1 not accounted') &&
  angelApprovalLine(7, 1, 5).includes('not asserted active'));
check('angels full accounting adds no remainder note',
  !angelApprovalLine(7, 0, 7).includes('remaining') &&
  !angelApprovalLine(7, 1, 6).includes('remaining'));
check('workers unmeasured still never 0 (regression)',
  workersActiveLine(null).includes('unmeasured') &&
  !/active 0/.test(workersActiveLine(null)));

/* Detectors: design/record only in every state. */
check('detectors 14 designs 0 connected, authority NONE, not monitoring',
  detectorDesignLine(14, 0).includes('14 oversight detector designs recorded') &&
  detectorDesignLine(14, 0).includes('design/record only, 0 connected, authority NONE') &&
  detectorDesignLine(14, 0).includes('not monitoring'));
check('detectors unmeasured designs/connected invent nothing',
  detectorDesignLine(null, null).includes('unmeasured') &&
  detectorDesignLine(14, null).includes('connected count unmeasured') &&
  detectorDesignLine(14, null).includes('never assumed monitoring'));
check('detectors connected claim >0 = UNVERIFIED, monitoring not asserted',
  detectorDesignLine(14, 2).includes('UNVERIFIED') &&
  detectorDesignLine(14, 2).includes('monitoring is not asserted'));
check('detectors invalid counts = unmeasured, never a claim',
  detectorDesignLine(1.5, 0).includes('unmeasured') &&
  detectorDesignLine(14, -1).includes('unmeasured'));

/* Census: detector line opt-in, Wave4 5-line shape unchanged. */
const base = {
  workersActiveMeasured: null, angelsApproved: 7, angelsActive: 0,
  angelsStandby: 7, botsAssigned: 58, botsTotal: 58, tribeSeats: 12,
};
const five = workforceTruthCensus(base);
const six = workforceTruthCensus({ ...base, detectorDesigns: 14, detectorsConnected: 0 });
check('census without detector input stays 5 lines; with it, 6 incl design/record',
  five.lines.length === 5 && six.lines.length === 6 &&
  six.lines.some((l) => l.includes('design/record only, 0 connected')) &&
  six.violations.length === 0 && six.dispatch === 'HOLD_WF_1A_3' &&
  six.canExecute === false);
check('census violations scan covers flag lines too (flags fabricate nothing)',
  workforceTruthViolations(WORKFORCE_TRUTH_FLAGS.map((f) => f.line)).length === 0 &&
  six.violations.length === 0);

/* Fabrication scan Wave5 synonyms. */
check('scan catches angels watching / detectors monitoring / bots online / 58 bots live',
  [
    'the Angels are watching', 'detectors are monitoring the wallet',
    'bots online now', '58 bots live', 'Tribe principals are active',
    'STAR is dispatching missions', 'missions are executing',
    'runtime is open', 'workforce is operational', 'Angels on duty',
  ].every((line) => workforceTruthViolations([line]).length >= 1));
check('scan passes honest detector/angel/bot wording',
  workforceTruthViolations([
    detectorDesignLine(14, 0), angelApprovalLine(7, 1, 5),
    'bots 58/58 presenters (presentation only, never live)',
    ...six.lines,
  ]).length === 0);

/* Oversight audit: orphan records visible, never dropped. */
const A = await loadBundled('src/angel-oversight-detectors.ts', 'angel-oversight-w5');
const cold = A.angelOversightAudit([]);
check('oversight cold: 7/0/7, 14 designs, 0 connected, 0 alerts, INTACT, workers unmeasured',
  cold.angelsApproved === 7 && cold.angelsActive === 0 && cold.angelsStandby === 7 &&
  cold.designs === 14 && cold.detectorsConnected === 0 &&
  cold.alertsRecorded === 0 && cold.alertsUnassignedOpen === 0 &&
  cold.alertsOrphaned === 0 && cold.integrity === 'INTACT' &&
  cold.workersMeasured === null && cold.canExecute === false &&
  cold.note.includes('7 APPROVED is registry approval, not activity'));
const intake = A.angelOversightAudit([
  { id: 'i1', state: 'DETECTED', assignedAngelId: null },
  { id: 'i2', state: 'RESOLVED', assignedAngelId: null },
]);
check('unassigned open intake counted, makes no Angel ACTIVE, not a violation',
  intake.alertsUnassignedOpen === 1 && intake.angelsActive === 0 &&
  intake.integrity === 'INTACT');
const orphan = A.angelOversightAudit([
  { id: 'o1', state: 'VERIFYING', assignedAngelId: 'angel-invented' },
  { id: 'o2', state: 'BOGUS', assignedAngelId: 'angel-michael' },
  { id: 'o1', state: 'DETECTED', assignedAngelId: 'angel-gabriel' },
]);
check('orphan/unknown-state/duplicate alerts are violations, never silently dropped',
  orphan.integrity === 'VIOLATIONS_FOUND' && orphan.alertsOrphaned === 2 &&
  orphan.violations.some((v) => v.startsWith('alert-assigned-unknown-angel:o1')) &&
  orphan.violations.some((v) => v.startsWith('alert-state-unknown:o2')) &&
  orphan.violations.some((v) => v.startsWith('duplicate-alert-id:o1')));
check('proposal evidence kind must match recorded design kind',
  A.detectorProposalRecord('det-michael-evidence-gap', {
    summary: 'gap observed', source: 'register', evidenceKind: 'PROVIDER_NOTICE',
  }).state === 'REFUSED' &&
  A.detectorProposalRecord('det-michael-evidence-gap', {
    summary: 'gap observed', source: 'register', evidenceKind: 'LOG_EXCERPT',
  }).state === 'PROPOSED_NOT_RECORDED');
check('proposal control characters refused; writes no alert either way',
  A.detectorProposalRecord('det-michael-evidence-gap', {
    summary: 'gap\u0007observed', source: 'register', evidenceKind: 'LOG_EXCERPT',
  }).state === 'REFUSED');

/* Census adapter: real registries, one assembly point. */
const C = await loadBundled('src/workforce-census.ts', 'workforce-census-w5');
const censusCold = C.workforceCensus();
const joined = censusCold.census.lines.join('\n');
check('adapter cold: 7 approved 0/7, bots 58/58, 12 seats, 14 designs 0 connected',
  censusCold.angelsApproved === 7 && censusCold.angelsActive === 0 &&
  censusCold.angelsStandby === 7 && censusCold.botsAssigned === 58 &&
  censusCold.botsTotal === 58 && censusCold.tribeSeats === 12 &&
  censusCold.detectorDesigns === 14 && censusCold.detectorsConnected === 0);
check('adapter cold lines: workers unmeasured (never 0), approval!=activity, clean scan',
  joined.includes('workers active — (unmeasured') &&
  !/workers active 0|58 live/.test(joined) &&
  joined.includes('Approval is not activity') &&
  joined.includes('presentation only, never live') &&
  joined.includes('design/record only, 0 connected') &&
  censusCold.census.violations.length === 0 &&
  censusCold.dispatch === 'HOLD_WF_1A_3' && censusCold.canExecute === false &&
  censusCold.workersActiveMeasured === null);
const censusAlert = C.workforceCensus(
  [{ id: 'a1', state: 'VERIFYING', assignedAngelId: 'angel-michael' }], 0);
check('adapter with open alert + measured workers 0: 1 ACTIVE 6 STANDBY, census 0',
  censusAlert.angelsActive === 1 && censusAlert.angelsStandby === 6 &&
  censusAlert.census.lines.join(' ').includes('workers active 0 · NOT_CONNECTED') &&
  censusAlert.census.violations.length === 0);
check('adapter is pure assembly: no storage/clock/network/spawn in source',
  !/localStorage|fetch\(|Date\.now|Math\.random|setInterval|spawn/.test(
    read('src/workforce-census.ts')));

/* FLAG ONLY: Manasseh/Runtime unchanged, dispatch still refuses. */
const manasseh = WORKFORCE_TRUTH_FLAGS.find((f) => f.id === 'W3-4-MANASSEH-FLAG');
const runtime = WORKFORCE_TRUTH_FLAGS.find((f) => f.id === 'W3-4-RUNTIME-HOLD-FLAG');
check('Manasseh PARKED + Runtime HOLD flags intact, both flag-only',
  manasseh?.state === 'PARKED' && manasseh.line.includes('FLAG ONLY') &&
  runtime?.state === 'HOLD' && runtime.line.includes('no gate flipped'));
park('W3-4-MANASSEH-FLAG', manasseh.line);
park('W3-4-RUNTIME-HOLD-FLAG', runtime.line);
check('mission dispatch still always refuses (no runtime activation)',
  read('src/workforce/mission-engine.ts').includes('Dispatch refused — Runtime is HOLD (WF-1A-3)'));
check('canonical tribe roster still 12 (unchanged by this lane)',
  [...read('packages/knowledge-data/src/principal-registry.ts')
    .match(/CANONICAL_TRIBE = \[([^\]]+)\]/)[1]
    .matchAll(/'([A-Z]+)'/g)].length === 12);
check('KNOWN GAP named: CityModePanel hardcodes workersActive 0 (screens slice)',
  read('src/worlds/CityModePanel.tsx').includes('workersActive: 0'));
park('W4-CITYMODE-HARDCODED-0',
  'src/worlds/CityModePanel.tsx passes workersActive: 0 unmeasured; screens-family slice must pass heartbeat census or null (workforceCensus adapter now exists to feed it).');

console.log(`\nwave5-workforce-angels: ${parked.length} parked (${parked.join(', ')})`);
report();

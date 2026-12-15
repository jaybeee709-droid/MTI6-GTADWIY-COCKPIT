// Wave4 lane WORKFORCE-TRUTH checker (2026-12-15): census
// single-home depth over W3-4. Angels approval != activity,
// workers unmeasured != 0, bots presentation-only, Tribe seats
// are records. Manasseh/Dan + Runtime labels FLAG ONLY — this
// lane changes no canonicalization and flips no gate.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const read = (p) => readFileSync(p, 'utf8');
const { check, report } = makeChecks('Wave4 workforce-truth');
const parked = [];
const park = (id, line) => { parked.push(id); console.log(`PARKED ${id}: ${line}`); };

const t = await loadBundled('src/workforce-truth.ts', 'workforce-truth-w4');
const {
  workersActiveLine, angelApprovalLine, botsPresentationLine,
  tribeRosterLine, workforceTruthCensus, workforceTruthViolations,
  WORKFORCE_TRUTH_FLAGS,
} = t;

/* Workers: unmeasured/invalid never 0; measured 0 is a census. */
check('workers null = unmeasured —, never 0',
  workersActiveLine(null).includes('unmeasured') && !/active 0/.test(workersActiveLine(null)));
check('workers non-integer/negative/NaN = unmeasured, never a claim',
  [1.5, -1, NaN, Infinity].every((n) => workersActiveLine(n).includes('unmeasured')));
check('workers measured 0 / >0 keep census wording',
  workersActiveLine(0).includes('workers active 0 · NOT_CONNECTED') &&
  workersActiveLine(3).includes('workers active 3') &&
  workersActiveLine(3).includes('fresh heartbeat'));

/* Angels: approval != activity; inconsistent counts not asserted. */
check('angels unmeasured status, approval is not activity',
  angelApprovalLine(7, null, null).includes('7 Angels APPROVED') &&
  angelApprovalLine(7, null, null).includes('Approval is not activity'));
check('angels derived 0 ACTIVE / 7 STANDBY from recorded alerts',
  angelApprovalLine(7, 0, 7).includes('0 ACTIVE, 7 STANDBY'));
check('angels active+standby > approved = UNVERIFIED, not asserted',
  angelApprovalLine(7, 5, 5).includes('UNVERIFIED') &&
  !angelApprovalLine(7, 5, 5).includes('5 ACTIVE'));
check('angels approved unmeasured = no invented 7',
  angelApprovalLine(null, null, null).includes('unmeasured') &&
  !angelApprovalLine(null, null, null).includes('7 Angels'));

/* Bots: presentation only; inconsistent presence UNVERIFIED. */
check('bots 58/58 presenters, presentation only, never live',
  botsPresentationLine(58, 58).includes('bots 58/58 presenters') &&
  botsPresentationLine(58, 58).includes('presentation only, never live'));
check('bots unmeasured = —, never assumed live or 0',
  botsPresentationLine(null, null).includes('unmeasured') &&
  botsPresentationLine(58, 0).includes('unmeasured'));
check('bots assigned > total = UNVERIFIED presence',
  botsPresentationLine(59, 58).includes('UNVERIFIED'));

/* Tribes: seats are records; no canonical seat named. */
check('tribe seats recorded, seat is not activity, flag named',
  tribeRosterLine(12).includes('12 Tribe seats recorded') &&
  tribeRosterLine(12).includes('not activity') &&
  tribeRosterLine(12).includes('W3-4-MANASSEH-FLAG'));
check('tribe line names no canonical Manasseh/Dan seat',
  !/MANASSEH canonical|DAN (legacy|canonical)/.test(tribeRosterLine(12)));
check('tribe seats unmeasured = —',
  tribeRosterLine(null).includes('unmeasured'));

/* Census: one home, own lines pass fabrication scan. */
const cold = workforceTruthCensus({
  workersActiveMeasured: null, angelsApproved: 7, angelsActive: null,
  angelsStandby: null, botsAssigned: 58, botsTotal: 58, tribeSeats: 12,
});
check('cold census: 5 lines, 0 violations, HOLD dispatch, canExecute false',
  cold.lines.length === 5 && cold.violations.length === 0 &&
  cold.dispatch === 'HOLD_WF_1A_3' && cold.canExecute === false);
check('cold census never claims workers active 0 or 58 live',
  !/workers active 0|58 live/.test(cold.lines.join(' ')));
const measured = workforceTruthCensus({
  workersActiveMeasured: 0, angelsApproved: 7, angelsActive: 0,
  angelsStandby: 7, botsAssigned: 58, botsTotal: 58, tribeSeats: 12,
});
check('measured census: workers 0 census + angels derived, still clean',
  measured.lines.join(' ').includes('workers active 0 · NOT_CONNECTED') &&
  measured.lines.join(' ').includes('0 ACTIVE, 7 STANDBY') &&
  measured.violations.length === 0);
check('census carries both parked flags, ruling needed',
  cold.flags.filter((f) => f.rulingNeeded).length === 2);

/* Fabrication scan depth: new patterns caught, honest lines clean. */
check('scan catches bots live / all Angels active / workers online / Tribes working / STAR executing',
  [
    'the bots are live', 'all Angels are active', 'workers online now',
    'the Tribes are working', 'STAR is executing missions',
    'presenters are live',
  ].every((line) => workforceTruthViolations([line]).length >= 1));
check('scan passes honest census + presentation wording',
  workforceTruthViolations([...cold.lines, ...measured.lines]).length === 0);

/* Wiring: audits carry truth fields; legacy 0 named sentinel. */
const audit = await loadBundled('src/workforce-assignments-audit.ts', 'wf-assign-audit-w4');
const bots = audit.botRegistryAudit();
check('botRegistryAudit: 58/58 botsLine, workersMeasured null, workersLine unmeasured',
  bots.botsLine.includes('bots 58/58 presenters') &&
  bots.workersMeasured === null &&
  bots.workersLine.includes('unmeasured') && bots.canExecute === false);
const asg = audit.assignmentsAudit({});
check('assignmentsAudit: workersMeasured null, line unmeasured, dispatch HOLD',
  asg.workersMeasured === null && asg.workersLine.includes('unmeasured') &&
  asg.dispatch === 'HOLD_WF_1A_3' && asg.activityClaim === 'NONE_RECORDS_ONLY');
check('legacy workers sentinel documented as not-a-census in source',
  read('src/workforce-assignments-audit.ts').includes('Legacy sentinel retained for screen compat — NOT a census'));
const scw = read('src/star-command-workers.ts');
check('rosterSummary routes workers line through workforce-truth',
  scw.includes('workersActiveLine(workersActive)'));
check('missions/worker-tasks comments no longer claim 0 workers active',
  !/0 workers active/.test(read('src/missions.ts')) &&
  !/0 workers active/.test(read('src/worker-tasks.ts')));
const angelAudit = await loadBundled(
  'packages/knowledge-data/src/angel-oversight-detectors.ts', 'angel-oversight-w4');
const oa = angelAudit.angelOversightAudit([]);
check('angel oversight: 7 approved, workersMeasured null, note unmeasured',
  oa.angelsApproved === 7 && oa.workersMeasured === null &&
  oa.note.includes('Workers unmeasured here') && oa.canExecute === false);

/* FLAG ONLY: canonicalization + Runtime labels untouched. */
const manasseh = WORKFORCE_TRUTH_FLAGS.find((f) => f.id === 'W3-4-MANASSEH-FLAG');
const runtime = WORKFORCE_TRUTH_FLAGS.find((f) => f.id === 'W3-4-RUNTIME-HOLD-FLAG');
check('Manasseh flag PARKED + Runtime flag HOLD, both flag-only',
  manasseh?.state === 'PARKED' && manasseh.line.includes('FLAG ONLY') &&
  runtime?.state === 'HOLD' && runtime.line.includes('no gate flipped'));
park('W3-4-MANASSEH-FLAG', manasseh.line);
park('W3-4-RUNTIME-HOLD-FLAG', runtime.line);
check('mission dispatch still always refuses (HOLD behaviour unchanged)',
  read('src/workforce/mission-engine.ts').includes('Dispatch refused — Runtime is HOLD (WF-1A-3)'));
check('canonical tribe roster still 12 (unchanged by this lane)',
  [...read('packages/knowledge-data/src/principal-registry.ts')
    .match(/CANONICAL_TRIBE = \[([^\]]+)\]/)[1]
    .matchAll(/'([A-Z]+)'/g)].length === 12);

/* Remaining hardcoded workers-0 inventory (named, not hidden):
 * screens/worlds family untouched in background lanes. */
const city = read('src/worlds/CityModePanel.tsx');
check('KNOWN GAP named: CityModePanel hardcodes workersActive 0 (screens slice)',
  city.includes('workersActive: 0'));
park('W4-CITYMODE-HARDCODED-0',
  'src/worlds/CityModePanel.tsx passes workersActive: 0 unmeasured; screens-family slice must pass heartbeat census or null. OperationsScreen still renders legacy workers sentinel; migrate to workersLine there.');

console.log(`\nwave4-workforce-truth: ${parked.length} parked (${parked.join(', ')})`);
report();

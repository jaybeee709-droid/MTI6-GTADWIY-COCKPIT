// Mission Control doctrine + mobile/tablet parity (2026-12-13,
// Daniel authorized, Master Spec V2). Proves: docs/MISSION-CONTROL.md
// records the spec (Life OS / Dream Engine / Discovery World,
// goals=missions, statuses, categories, bot guardrails never
// spend/sign/complete, $3M Sovereign Campus LOCKED trigger,
// Florida/Texas, land requirements, property discovery, acquisition
// workflow, Roam/Vehicle modes, qualitative property bands, future
// overlay, campus phases 1-9, equipment states, AI Help, auto
// to-dos, motor/manufacturing stages) with a LIVE vs STRUCTURED vs
// PLANNED vs NOT_CONNECTED honesty table and nothing self-declared
// LIVE; spec numeric scores/wealth figures implemented as
// qualitative/UNKNOWN; the Expo panel is mounted in Operations with
// 5 sections, 44px targets, phone=tablet setup and honest
// UNKNOWN/NO_DATA states. On-device render proof remains Daniel's
// pending step and is NOT claimed here.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const { check, report } = makeChecks('mission-control-doctrine');
const read = (f) => readFileSync(f, 'utf8');
const doc = read('docs/MISSION-CONTROL.md');
const panel = read('mobile/src/components/MissionControlPanel.tsx');
const ops = read('mobile/src/screens/OperationsScreen.tsx');

// --- Doctrine completeness ---
for (const needle of [
  'Life OS',
  'Dream Engine',
  'Discovery World',
  'Goals = missions',
  'WAITING_ON_DANIEL',
  'never spend, sign, or complete',
  'Daniel approves and Daniel acts',
  '$3,000,000',
  'LOCKED',
  'Florida',
  'Texas',
  'Land requirements',
  'Property discovery',
  'Acquisition workflow',
  'Roam mode',
  'Vehicle mode',
  'qualitative bands',
  'Future overlay',
  'phases 1–9',
  'Equipment states',
  'AI Help',
  'Auto to-dos',
  'Motor / manufacturing stages',
  'UNKNOWN is never zero',
  'No numeric scores',
  'qualitative bands or UNKNOWN',
  'LIVE vs STRUCTURED vs PLANNED vs NOT_CONNECTED honesty table',
  'nothing\nself-declares LIVE',
  '53/58 live + 2 structured',
  'bots present **58/58**',
  'STAR is male — he/him',
  'JUDAH, REUBEN, GAD, ASHER',
  'World Engine Map',
  'Crypto Globe',
  'Mobile / tablet parity',
  'Integration point',
  'DISABLED by design',
  'OWNER APPROVAL',
]) {
  check(`doctrine covers: ${needle}`, doc.toLowerCase().includes(needle.toLowerCase()));
}
check('doctrine declares no capability LIVE',
  !/\|\s*\*\*LIVE\*\*/.test(doc) && doc.includes('NOT_CONNECTED') &&
  doc.includes('STRUCTURED') && doc.includes('PLANNED'));
check('doctrine: funded amount UNKNOWN, never zero/percentage',
  doc.includes('funded amount is **UNKNOWN**') && doc.includes('never a progress bar'));
check('doctrine: completion is Daniel-only',
  doc.includes('COMPLETED only on Daniel') || doc.includes('only on Daniel'));

// --- Shared-structure module (self-contained; integration point noted) ---
const mc = await loadBundled('mobile/src/data/missionControl.ts', 'mission-control');
check('5 sections in order',
  mc.MISSION_CONTROL_SECTIONS.join(',') === 'Missions,Campus,Discovery,Equipment,Making');
check('9 statuses incl. WAITING_ON_DANIEL + PREPARED',
  mc.MISSION_STATUSES.length === 9 &&
  mc.MISSION_STATUSES.includes('WAITING_ON_DANIEL') &&
  mc.MISSION_STATUSES.includes('PREPARED'));
check('COMPLETED/ACTIVE/PARKED are Daniel-only (bots never complete)',
  mc.MISSION_STATUS_OWNER.COMPLETED === 'DANIEL_ONLY' &&
  mc.MISSION_STATUS_OWNER.ACTIVE === 'DANIEL_ONLY' &&
  mc.MISSION_STATUS_OWNER.PARKED === 'DANIEL_ONLY');
check('8 categories', mc.MISSION_CATEGORIES.length === 8);
check('$3M trigger LOCKED, funded UNKNOWN',
  mc.CAMPUS_TRIGGER_USD === 3000000 && mc.CAMPUS_TRIGGER_STATE === 'LOCKED' &&
  mc.CAMPUS_FUNDED_AMOUNT === 'UNKNOWN');
check('regions Florida,Texas', mc.TARGET_REGIONS.join(',') === 'Florida,Texas');
check('campus phases 1-9 ladder intact',
  mc.CAMPUS_PHASES.length === 9 &&
  mc.CAMPUS_PHASES.every((p, i) => p.phase === i + 1));
check('property bands qualitative, every dimension has UNKNOWN',
  mc.PROPERTY_BANDS.length === 6 &&
  mc.PROPERTY_BANDS.every((b) => b.bands.includes('UNKNOWN')));
check('equipment + manufacturing + acquisition vocabularies',
  mc.EQUIPMENT_STATES.includes('WAITING_ON_DANIEL') &&
  mc.MANUFACTURING_STAGES.join(',') === 'CONCEPT,DESIGN,PROTOTYPE,REFINE,PRODUCE,SUSTAIN' &&
  mc.ACQUISITION_WORKFLOW[mc.ACQUISITION_WORKFLOW.length - 1] === 'WAITING_ON_DANIEL');
check('guardrails name never spend/sign/complete',
  mc.BOT_GUARDRAILS.some((g) => g.includes('never spend')) &&
  mc.BOT_GUARDRAILS.some((g) => g.includes('never sign')) &&
  mc.BOT_GUARDRAILS.some((g) => g.includes('never complete')));
check('no structural violations', mc.missionControlViolations().length === 0,
  mc.missionControlViolations().join('; '));
check('no section claims LIVE/VERIFIED',
  Object.values(mc.MISSION_SECTION_STATE).every(
    (s) => ['NOT_CONNECTED', 'UNKNOWN', 'UNVERIFIED'].includes(s.state)));

// --- Expo panel wiring + parity ---
check('panel mounted in OperationsScreen',
  ops.includes("import MissionControlPanel from '../components/MissionControlPanel'") &&
  ops.includes('<MissionControlPanel />'));
check('panel uses shared responsive parity + 44px touch floor',
  panel.includes('useResponsive') && panel.includes('touch.min') &&
  panel.includes('layout.isTablet'));
check('panel renders all 5 sections from the single definition',
  panel.includes('MISSION_CONTROL_SECTIONS.map'));
check('panel honest NO_DATA / NOT_CONNECTED / UNKNOWN states',
  panel.includes('NO_DATA') && panel.includes('NOT_CONNECTED') && panel.includes('UNKNOWN'));
check('panel shows LOCKED $3M trigger + UNKNOWN funded amount',
  panel.includes('CAMPUS_TRIGGER_STATE') && panel.includes('$3M verified funds') &&
  panel.includes('UNKNOWN (—)'));
check('panel states guardrails + STAR he/him + phases + categories',
  panel.includes('never spend, never sign, never complete') &&
  panel.includes('he/him') && panel.includes('CAMPUS_PHASES.map') &&
  panel.includes('MISSION_CATEGORIES.map'));
check('panel seeds no missions/balances/listings (no fake data literals)',
  !/missions:\s*\[\s*\{/.test(panel) && !/\$\d{2,}/.test(panel) &&
  !/balance:|askingPrice|acreage:/.test(panel));
check('panel has no numeric score / execution affordance',
  !/score\s*[:=]\s*\d/i.test(panel) && !/\bEXECUTE\b|BUY NOW|MAKE OFFER/.test(panel));

finish(report);

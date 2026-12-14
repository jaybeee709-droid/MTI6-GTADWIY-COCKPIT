// AGI presence/districts + doctrine + mobile/tablet parity
// (Daniel 2026-12-13): 8 Globe districts, 4 facilities,
// "STAR, show me the X team" headquarters overlay from
// recorded state only, no geographic pins/fake activity,
// Delivery + Real Estate NOT_CONNECTED, Traditional AI vs
// MTI6 AGI World doctrine with LIVE vs PLANNED honesty,
// never-fake-work, canonical Tribe, STAR he/him, UNKNOWN
// never zero, no score, execution DISABLED, Expo parity via
// the shared single-home contract.
import { readFileSync } from 'node:fs';
import { finish, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('AGI districts');
const read = (f) => readFileSync(f, 'utf8');
const m = await loadBundled('packages/knowledge-data/src/agi-districts.ts', 'agi-districts');

check('8 districts in Daniel order',
  m.AGI_DISTRICTS.map((d) => d.label).join(',') ===
  'Research,Security,Crypto,Infrastructure,Delivery,Commerce,Real Estate,Government');
check('no geographic pins, overlay only, execution DISABLED, no red accent',
  m.AGI_DISTRICTS.every((d) => d.geoPin === null &&
    d.placement === 'HEADQUARTERS_OVERLAY_ONLY' && d.execution === 'DISABLED' &&
    !/^#ff3b30$/i.test(d.accent)) &&
  m.AGI_FACILITIES.every((f) => f.geoPin === null && f.execution === 'DISABLED'));
check('Delivery + Real Estate NOT_CONNECTED, Commerce/Government PLANNED',
  m.districtById('delivery').state === 'NOT_CONNECTED' &&
  m.districtById('real-estate').state === 'NOT_CONNECTED' &&
  m.districtById('commerce').state === 'PLANNED' &&
  m.districtById('government').state === 'PLANNED' &&
  /NOT_CONNECTED \/ PLANNED/.test(m.districtById('delivery').stateBasis));
check('4 named facilities in their districts',
  m.AGI_FACILITIES.map((f) => f.label).join(',') ===
  'Research Facility,Engineering Workshop,Security Ops Center,Global Network Ops' &&
  m.facilitiesForDistrict('research')[0].id === 'research-facility' &&
  m.facilitiesForDistrict('security')[0].id === 'security-ops-center' &&
  m.facilitiesForDistrict('infrastructure').length === 2 &&
  m.AGI_FACILITIES.find((f) => f.id === 'global-network-ops').state === 'PLANNED');

const unknown = m.districtSummary('research', { assignments: null });
check('unmeasured assignments: team UNKNOWN, count null (never zero), no seats',
  unknown.teamState === 'UNKNOWN' && unknown.teamCount === null && unknown.team.length === 0 &&
  unknown.supervisor.name === 'STAR' && unknown.supervisor.pronouns === 'he/him');
const empty = m.districtSummary('research', { assignments: {} });
check('recorded-but-empty: NO_TEAM_RECORDED measured zero seats',
  empty.teamState === 'NO_TEAM_RECORDED' && empty.teamCount === 0 &&
  m.starShowMeTeamLine(empty).includes('NO_TEAM_RECORDED'));

const recorded = m.districtSummary('research', {
  assignments: { 'tribe-judah': 'Research', 'tribe-gad': 'Security', 'tribe-levi': 'Knowledge' },
  tasks: { 'tribe-judah': 'Recorded encyclopedia review' },
  presence: null, openTasks: null,
});
check('team seated only from recorded assignments, canonical names, UNKNOWN task/presence/open',
  recorded.team.map((t) => t.name).join(',') === 'JUDAH,LEVI' &&
  recorded.team[0].taskState === 'RECORDED' &&
  recorded.team[1].taskState === 'UNKNOWN' && recorded.team[1].task === null &&
  recorded.team.every((t) => t.presenceState === 'UNKNOWN' && t.openTasks === null) &&
  m.starShowMeTeamLine(recorded).includes('JUDAH') &&
  m.starShowMeTeamLine(recorded).includes('Execution stays DISABLED'));

const security = m.districtSummary('security', {
  assignments: { 'tribe-gad': 'Security' },
});
check('Security seats recorded Tribe + approved Angel registry, never Tribe angels',
  security.team.filter((t) => t.kind === 'TRIBE').map((t) => t.name).join(',') === 'GAD' &&
  security.team.filter((t) => t.kind === 'ANGEL').map((t) => t.name).join(',') ===
  'MICHAEL,GABRIEL,RAPHAEL,URIEL,RAGUEL,SARIEL,REMIEL' &&
  security.tone !== 'red');
check('red only Security + CONFIRMED/ACTIVE flag',
  m.districtSummary('security', { assignments: {}, confirmedActiveAlert: true }).tone === 'red' &&
  m.districtSummary('research', { assignments: {}, confirmedActiveAlert: true }).tone !== 'red' &&
  m.districtSummary('delivery', { assignments: {}, confirmedActiveAlert: true }).tone === 'amber');
check('Delivery summon line refuses invented team/pin/activity',
  m.starShowMeTeamLine(m.districtSummary('delivery', { assignments: {} }))
    .includes('NOT_CONNECTED / PLANNED') &&
  m.starShowMeTeamLine(m.districtSummary('real-estate', { assignments: null }))
    .includes('will not invent'));

check('summon parser: all district aliases, no guessing, no bare-word fire',
  m.parseShowMeTeamQuery('STAR, show me the research team') === 'research' &&
  m.parseShowMeTeamQuery('show me the security team') === 'security' &&
  m.parseShowMeTeamQuery('STAR show me crypto team') === 'crypto' &&
  m.parseShowMeTeamQuery('open the infrastructure headquarters') === 'infrastructure' &&
  m.parseShowMeTeamQuery('show me the delivery team') === 'delivery' &&
  m.parseShowMeTeamQuery('show me the commerce team') === 'commerce' &&
  m.parseShowMeTeamQuery('show me the real estate team') === 'real-estate' &&
  m.parseShowMeTeamQuery('show me the government team') === 'government' &&
  m.parseShowMeTeamQuery('show me the moon team') === null &&
  m.parseShowMeTeamQuery('research is interesting') === null);

check('doctrine Traditional AI vs MTI6 AGI World, LIVE vs PLANNED, execution NOT_CONNECTED, no score',
  m.AGI_DOCTRINE.length >= 6 &&
  m.AGI_DOCTRINE.every((r) => r.traditionalAi && r.mti6AgiWorld && r.basis && !('score' in r)) &&
  m.AGI_DOCTRINE.find((r) => r.id === 'execution').state === 'NOT_CONNECTED' &&
  m.AGI_DOCTRINE.find((r) => r.id === 'districts').state === 'PLANNED' &&
  m.AGI_DOCTRINE.some((r) => r.state === 'LIVE_RECORDED') &&
  m.NEVER_FAKE_WORK_RULE.includes('Never fake work'));
check('whole-contract honesty audit clean', m.agiDistrictsViolations().length === 0,
  m.agiDistrictsViolations().join(','));

check('mobile/tablet parity layout: phone single 2-col, tablet two-pane 4-col, floors 44/10',
  m.agiPanelLayout(390, 844).panes === 'single' &&
  m.agiPanelLayout(390, 844).columns === 2 &&
  m.agiPanelLayout(1024, 1366).panes === 'two-pane' &&
  m.agiPanelLayout(1024, 1366).columns === 4 &&
  m.agiPanelLayout(390, 844).touchTargetMin >= 44 &&
  m.agiPanelLayout(390, 844).textSizeFloor >= 10);

// --- Wiring: single home, web Globe overlay, STAR chat, Expo panel ---
check('web shim single-homes shared contract + package export',
  read('src/agi-districts.ts').includes('packages/knowledge-data/src/agi-districts') &&
  JSON.parse(read('packages/knowledge-data/package.json')).exports['./agi-districts'] ===
  './src/agi-districts.ts');
const web = read('src/worlds/AgiHeadquarters.tsx');
check('web headquarters overlay: summon, no pins, he/him, doctrine, recorded presence',
  web.includes('parseShowMeTeamQuery') && web.includes('starShowMeTeamLine') &&
  web.includes('no geographic pins') && web.includes('he/him') &&
  web.includes('AGI_DOCTRINE') && web.includes('fetchServerBotStatus') &&
  web.includes('loadAssignments') && web.includes('Execution DISABLED') &&
  !web.includes('Risk Bot'));
check('Globe mounts headquarters with confirmed-active flag only',
  read('src/worlds/WorldGlobe-core.tsx').includes('<AgiHeadquarters') &&
  read('src/worlds/WorldGlobe-core.tsx').includes('confirmedActiveAlert={redAlerts.length > 0}'));
check('STAR chat intent answers district summon + doctrine from records',
  read('src/star-local-intents.ts').includes('export function agiDistrictAnswer') &&
  read('src/star-local-core.ts').includes('agiDistrictAnswer(q)'));
const mobile = read('mobile/src/components/AgiDistrictsPanel.tsx');
check('Expo panel consumes shared contract, UNKNOWN team, tablet two-pane, 44/10 floors',
  mobile.includes('packages/knowledge-data/src/agi-districts') &&
  mobile.includes('assignments: null') && mobile.includes('UNKNOWN') &&
  mobile.includes("panel.panes === 'two-pane'") &&
  mobile.includes('touch.min') && mobile.includes('fontSize.floor') &&
  mobile.includes('he/him') && mobile.includes('no geographic pins'));
check('mobile Globe mounts AGI Districts sheet',
  read('mobile/src/screens/GlobeScreen.tsx').includes('<AgiDistrictsPanel />') &&
  read('mobile/src/screens/GlobeScreen.tsx').includes("'AGI Districts'"));
const doc = read('docs/AGI-OPERATING-MODEL.md');
check('doctrine doc: distinction, never-fake-work, districts/facilities, LIVE vs PLANNED',
  doc.includes('Traditional AI') && doc.includes('MTI6 AGI World') &&
  doc.includes('never-fake-work') && doc.includes('Research Facility') &&
  doc.includes('Global Network Ops') && doc.includes('NOT_CONNECTED') &&
  doc.includes('UNKNOWN is never zero') && doc.includes('Execution is DISABLED') &&
  doc.includes('he/him'));

finish(report());

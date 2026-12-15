/* Mission Control UI + Sovereign Campus test (Track B, Dec 13 2026).
 * Run: node scripts/mission-control-ui-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const M = await loadBundled('src/mission-control-data.ts', 'mission-control-data');
const { check, report } = makeChecks('Mission Control UI + Sovereign Campus');
const panel = readFileSync('src/worlds/MissionControlPanel.tsx', 'utf8');
const settings = readFileSync('src/worlds/OtherWorlds-settings.tsx', 'utf8');
const data = readFileSync('src/mission-control-data.ts', 'utf8');

check('header fields all 14 spec fields', M.HEADER_FIELDS.length === 14
  && ['Net Worth','Liquid Capital','MTI6 Platform Value','Monthly Income','Passive Income',
      'Mission Completion','Active Missions','Upcoming Unlocks','Recommended Actions',
      'STAR Recommendations','Bot Alerts','Opportunities','Recent Discoveries','Risk Alerts']
      .every((f) => M.HEADER_FIELDS.includes(f)));
check('snapshot all UNKNOWN null, never 0', Object.values(M.EMPTY_SNAPSHOT).every((v) => v === null));
check('no $0 fake wealth in panel', !panel.includes('$0') || panel.includes('never shown as $0'));
check('campus locked on unknown wealth', M.campusUnlocked(null) === false);
const W = (amountUsd, truthState, extra = {}) => ({ amountUsd, source: 'bank statement', provenance: 'owner-recorded 2026-12-15', recordedAt: '2026-12-15', truthState, ...extra });
check('campus locked below $3M verified', M.campusUnlocked(W(2_999_999, 'VERIFIED')) === false);
check('campus unlocks only at verified $3M', M.campusUnlocked(W(3_000_000, 'VERIFIED')) === true);
check('4A UNVERIFIED $3M stays locked (no adapter assertion)', M.campusUnlocked(W(3_000_000, 'UNVERIFIED')) === false);
check('4A UNKNOWN truthState stays locked', M.campusUnlocked(W(9_000_000, 'UNKNOWN')) === false);
check('4A missing provenance stays locked', M.campusUnlocked(W(3_000_000, 'VERIFIED', { provenance: '' })) === false);
check('4A validateWealthRecord requires provenance', M.validateWealthRecord(W(1, 'UNVERIFIED', { provenance: ' ' })).length > 0
  && M.validateWealthRecord(W(1, 'UNVERIFIED')).length === 0 && M.validateWealthRecord(null).length === 0);
check('4A wealthLabel honest states', M.wealthLabel(null) === 'UNKNOWN'
  && M.wealthLabel(W(5, 'UNVERIFIED')).includes('UNVERIFIED')
  && M.wealthLabel(W(5, 'VERIFIED')).includes('VERIFIED'));
check('4A no asserted VERIFIED / fabricated provenance in data module',
  !data.includes("truthState: 'VERIFIED'") && !data.includes('provenance: verified'));
check('Florida primary places exact', M.CAMPUS_REGIONS[0].tier === 'PRIMARY'
  && M.CAMPUS_REGIONS[0].places.join() === 'Ocala,Dunnellon,Crystal River,Inverness,High Springs,Rainbow Springs');
check('Texas secondary places exact', M.CAMPUS_REGIONS[1].tier === 'SECONDARY'
  && M.CAMPUS_REGIONS[1].places.join() === 'New Braunfels,San Marcos,Wimberley,Boerne,Kerrville,Fredericksburg');
check('land requirements complete', M.LAND_REQUIREMENTS.length === 12
  && M.LAND_REQUIREMENTS.join(' ').includes('20 acres minimum')
  && M.LAND_REQUIREMENTS.join(' ').includes('50 preferred')
  && M.LAND_REQUIREMENTS.join(' ').includes('100+ ideal'));
check('campus phases 1-9 exact', M.CAMPUS_PHASES.join() ===
  'Land,House / Command,Workshop,Manufacturing,Food,Fish,Livestock,Robotics,Vehicles');
check('overlay 15 items, SIMULATION/PLANNED labelled', M.CAMPUS_OVERLAY.length === 15
  && panel.includes('SIMULATION / PLANNED'));
check('motor tree 4 stages all PLANNED', M.MOTOR_TREE.length === 4
  && M.MOTOR_TREE.every((m) => m.state === 'PLANNED')
  && M.MOTOR_TREE.map((m) => m.stage).join() === 'Hand-built,Assisted,Robotic,Automated cell');
check('equipment program all PLANNED', M.EQUIPMENT_PROGRAM.every((e) => e.state === 'PLANNED'));
check('progress UNKNOWN without recorded tasks', M.MISSION_GOALS.every((g) => M.missionProgressPercent(g) === null)
  && M.progressLabel(M.MISSION_GOALS[0]) === 'UNKNOWN');
check('progress % only from recorded tasks', M.missionProgressPercent(
  { ...M.MISSION_GOALS[0], tasksRecorded: 4, tasksComplete: 1 }) === 25);
check('no goal COMPLETE/ACTIVE faked', M.MISSION_GOALS.every((g) => g.status === 'LOCKED' || g.status === 'PLANNED'));
check('canonical Tribe 12', M.CANONICAL_TRIBE.length === 12 && M.CANONICAL_TRIBE[0] === 'JUDAH');
check('counts preserved 53/58+2 modes31 bots58/58', M.COUNTS_LINE.includes('53/58')
  && M.COUNTS_LINE.includes('2 structured') && M.COUNTS_LINE.includes('31') && M.COUNTS_LINE.includes('58/58'));
check('mounted via Settings tab, no competing nav', settings.includes("'Mission Control'")
  && settings.includes('<MissionControlPanel />'));
check('full-screen environment', panel.includes('fixed inset-0') && panel.includes('role="dialog"'));
check('44px targets', panel.includes('min-h-[44px]') && panel.includes('min-w-[44px]'));
check('STAR he/him, bots never spend/sign/complete', panel.includes('he has no recorded')
  && panel.includes('bots never spend, sign, or complete'));
check('absence never green / no green or red in panel', !panel.includes('#32D74B') && !panel.includes('#FF3B30'));
check('violet STAR accent', panel.includes('#8B5CFF'));
check('seam noted for Track A integrator', data.includes('SEAM FOR INTEGRATOR'));
check('no property/price claims', panel.includes('No property, parcel, or price is claimed'));
report();

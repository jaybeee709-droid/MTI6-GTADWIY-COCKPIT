/* Earnings Ventures + Mission Control to-dos test (Daniel,
 * Dec 13 2026 night). Run: node scripts/earnings-ventures-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const V = await loadBundled('src/earnings-ventures.ts', 'earnings-ventures');
const { check, report } = makeChecks('Earnings Ventures + Mission Control To-Dos');
const panel = readFileSync('src/worlds/EarningsVenturesPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const missionPanel = readFileSync('src/worlds/MissionControlPanel.tsx', 'utf8');
const mobilePanel = readFileSync('mobile/src/components/EarningsVenturesPanel.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const mobileMission = readFileSync('mobile/src/components/MissionControlPanel.tsx', 'utf8');
const doc = readFileSync('docs/EARNINGS-VENTURES.md', 'utf8');

const s = V.venturesSummary();
check('6 ventures: 2 STRUCTURED + 4 PLANNED, none LIVE',
  s.ventures === 6 && s.structured === 2 && s.planned === 4
  && V.VENTURES.every((v) => v.state === 'STRUCTURED' || v.state === 'PLANNED'));
check('venture ids exact chain set',
  V.VENTURES.map((v) => v.id).join() === [
    'venture-land-acquisition', 'venture-build-houses-hotels',
    'venture-rent-sell-operations', 'venture-cars-ourselves',
    'venture-farm-aquaculture', 'venture-restaurants-farm-to-table',
  ].join());
check('12 missions, 68 to-dos, Daniel-approval stops counted',
  s.missions === 12 && s.todos === 68 && s.danielApprovalTodos > 0
  && V.VENTURE_TODO_LIST.length === 68);
check('no mission ACTIVE/COMPLETED, locked majority honest',
  V.VENTURE_MISSIONS.every((m) => ['LOCKED', 'PLANNING', 'RESEARCHING'].includes(m.status))
  && s.lockedMissions === 9);
check('land -> build -> rent/sell chain',
  V.ventureById('venture-build-houses-hotels').dependsOnVentures.includes('venture-land-acquisition')
  && V.ventureById('venture-rent-sell-operations').dependsOnVentures.includes('venture-build-houses-hotels'));
check('farm -> sell + land/farm -> restaurant meals chain',
  V.ventureById('venture-farm-aquaculture').dependsOnVentures.includes('venture-land-acquisition')
  && V.ventureById('venture-restaurants-farm-to-table').dependsOnVentures.join()
    === 'venture-land-acquisition,venture-farm-aquaculture'
  && V.ventureMissionById('mission-venture-sell-produce').dependencies[0].id
    === 'mission-venture-farm-aquaculture'
  && V.ventureMissionById('mission-venture-restaurant-meals').dependencies.map((d) => d.id).join()
    === 'mission-venture-restaurant-build,mission-venture-farm-aquaculture');
check('cars ourselves: buy/build then sell/rent fleet mission locked behind it',
  V.ventureMissionById('mission-venture-car-fleet-operations').status === 'LOCKED'
  && V.ventureMissionById('mission-venture-car-fleet-operations').dependencies[0].id
    === 'mission-venture-cars');
check('presenters canonical Tribe, STAR above, no Angels',
  V.VENTURES.every((v) => ['JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'].includes(v.presenter))
  && V.ventureScreen('venture-land-acquisition').presenterLine.includes('STAR (he/him) orchestrates'));
check('cost + revenue UNKNOWN never zero everywhere',
  V.VENTURES.every((v) => v.estimatedCost.low === 'UNKNOWN' && v.estimatedCost.high === 'UNKNOWN' && v.revenue === 'UNKNOWN')
  && V.VENTURE_MISSIONS.every((m) => m.budget === 'UNKNOWN' && m.estimatedCost.low === 'UNKNOWN'));
check('NO_PINS: no map locations recorded anywhere',
  V.VENTURES.every((v) => v.mapLocations.length === 0)
  && V.VENTURE_MISSIONS.every((m) => m.mapLocations.length === 0)
  && V.ventureScreen('venture-land-acquisition').mapLabel.includes('NO_PINS'));
check('profits gate LOCKED on UNKNOWN',
  V.evaluateProfitsGate(null).state === 'LOCKED_UNKNOWN'
  && V.evaluateProfitsGate(V.UNKNOWN_PROFITS).profitsUsd === 'UNKNOWN');
check('profits gate LOCKED on UNVERIFIED/incomplete/zero',
  V.evaluateProfitsGate({ profitsUsd: 500000, source: 'x', provenance: 'y', recordedAt: 't', truthState: 'UNVERIFIED' }).state === 'LOCKED_UNVERIFIED'
  && V.evaluateProfitsGate({ profitsUsd: 0, source: 'x', provenance: 'y', recordedAt: 't', truthState: 'VERIFIED' }).state === 'LOCKED_UNVERIFIED'
  && V.evaluateProfitsGate({ profitsUsd: 500000, source: '', provenance: 'y', recordedAt: 't', truthState: 'VERIFIED' }).state === 'LOCKED_UNVERIFIED');
check('profits gate verified = Daniel review only, execution DISABLED',
  (() => { const g = V.evaluateProfitsGate({ profitsUsd: 500000, source: 'bank record', provenance: 'recorded by Daniel', recordedAt: '2026-12-13', truthState: 'VERIFIED' });
    return g.state === 'READY_FOR_DANIEL_REVIEW' && g.execution === 'DISABLED' && g.reason.includes('nothing auto-spends'); })());
check('$3M Sovereign trigger LOCKED on UNKNOWN/UNVERIFIED/below, review-only at verified $3M',
  V.ventureSovereignLink().triggerState === 'LOCKED_UNKNOWN'
  && V.ventureSovereignLink({ amountUsd: 3000000, source: 'x', provenance: 'y', recordedAt: 't', truthState: 'UNVERIFIED' }).triggerState === 'LOCKED_UNVERIFIED'
  && V.ventureSovereignLink({ amountUsd: 2999999, source: 'x', provenance: 'y', recordedAt: 't', truthState: 'VERIFIED' }).triggerState === 'LOCKED_BELOW_THRESHOLD'
  && V.ventureSovereignLink({ amountUsd: 3000000, source: 'x', provenance: 'y', recordedAt: 't', truthState: 'VERIFIED' }).triggerState === 'UNLOCKED'
  && V.ventureSovereignLink().campusMission.status === 'LOCKED');
check('every venture links Sovereign Campus + Daniel gate + profits gate where spend-shaped',
  V.VENTURES.every((v) => v.sovereignCampusLink.includes('$3M') || v.sovereignCampusLink.includes('$3,000,000'))
  && V.VENTURES.every((v) => v.gates.some((g) => g.includes('Daniel approves'))));
check('permits/legal/tax/insurance research to-dos present',
  V.VENTURE_TASKS.some((t) => /permits\/legal\/tax\/insurance/i.test(t.title))
  && V.VENTURE_TASKS.filter((t) => /insurance/i.test(t.title)).length >= 5
  && V.VENTURE_TASKS.filter((t) => /permit/i.test(t.title)).length >= 4);
check('STOP to-dos all require Daniel approval; no task completed/active',
  V.VENTURE_TASKS.filter((t) => t.title.startsWith('STOP:')).every((t) => t.requiresDanielApproval)
  && V.VENTURE_TASKS.every((t) => t.status === 'LOCKED' || t.status === 'AVAILABLE'));
check('task dependencies resolve and chain across missions',
  V.VENTURE_TASKS.every((t) => t.dependencies.every((d) => V.VENTURE_TASKS.some((x) => x.id === d)))
  && V.VENTURE_TASKS.find((t) => t.id === 'mission-venture-land-acquisition-todo-due-diligence')
    .dependencies.length === 2);
check('immersive screen content: sections, pinnable sublayers, missions, todos, related',
  V.VENTURES.every((v) => { const sc = V.ventureScreen(v.id);
    return sc.sections.length >= 4 && sc.sublayers.length >= 4
      && sc.sublayers.every((x) => x.pinnable) && sc.missions.length >= 1
      && sc.todos.length >= 4 && sc.related.length >= 1
      && sc.costLabel.includes('UNKNOWN') && sc.revenueLabel.includes('UNKNOWN'); }));
check('progress qualitative band, no percentage/score fields',
  V.VENTURE_MISSIONS.every((m) => m.progress.band === 'NOT_STARTED')
  && !/apy|expectedReturn|confidencePercent|"score"/i.test(JSON.stringify(V.VENTURES)));
check('violations guard clean', V.ventureViolations().length === 0, V.ventureViolations().join(','));
check('counts preserved 53/58+5 modes31 bots58/58',
  s.cryptoCounts.includes('53/58') && s.cryptoCounts.includes('5 structured')
  && s.cryptoCounts.includes('31') && s.cryptoCounts.includes('58/58'));
check('web panel mounted in Earnings + Mission Control Ventures tab',
  earnings.includes('<EarningsVenturesPanel />')
  && missionPanel.includes("'Ventures & To-Dos'") && missionPanel.includes('<EarningsVenturesPanel />'));
check('web panel 44px, pinnable sublayers, absence never green/red',
  panel.includes('min-h-[44px]') && panel.includes('Pin in-session') || panel.includes('pin in-session')
  && !panel.includes('#32D74B') && !panel.includes('#FF3B30'));
check('mobile panel same shared contract, mounted Earnings + Mission Control, 44px',
  mobilePanel.includes("packages/knowledge-data/src/earnings-ventures")
  && mobilePanel.includes('touch.min') && mobilePanel.includes('phone and tablet')
  && mobileEarnings.includes('<EarningsVenturesPanel />')
  && mobileMission.includes('<EarningsVenturesPanel />'));
check('doctrine explicit: chains, gates, all 68 to-do ids listed',
  doc.includes('Land → Build → Rent/Sell') && doc.includes('Profits-only funding gate')
  && doc.includes('$3M Sovereign Campus trigger')
  && V.VENTURE_TASKS.every((t) => doc.includes(t.id))
  && V.VENTURE_MISSIONS.every((m) => doc.includes(m.id) || doc.includes(m.name.split(' — ')[0])));
check('no fake property/price/revenue claims in panel or doc',
  panel.includes('Nothing here is owned, built, priced or earning')
  && doc.includes('No fake properties'));
report();

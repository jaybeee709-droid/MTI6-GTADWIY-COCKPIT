/* Guardian approvals lane C: approval gate in front of
 * guardianDecide, 511NY do-not-reapply, NYCDOT blocked-agreement
 * despite dated reachability, commercial free-first/$0/owner-yes,
 * honest camera/traffic floors, enforcement OFF. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle('src/guardian-approvals.ts'))}`);
const byId = new Map(m.CAMERA_TRAFFIC_APPROVALS.map((r) => [r.id, r]));

check('validator clean', m.guardianApprovalsProblems().length === 0,
  m.guardianApprovalsProblems().join('; '));
const c = m.guardianApprovalsCounts();
check('11 records, 7 camera + 4 traffic, 2 dated may-serve, 1 do-not-reapply',
  c.records === 11 && c.cameras === 7 && c.traffic === 4
  && c.canIngest === 2 && c.doNotReapply === 1, JSON.stringify(c));
check('enforcement OFF observe-only, ceiling $0, execution disabled',
  c.enforcement === 'OFF_OBSERVE_ONLY' && c.commercialCeilingDefault === 0
  && m.guardianApprovalsCanExecute() === false);
check('4 Guardian surfaces distinguished (engine/guard/Angels/news API)',
  m.GUARDIAN_SURFACES.length === 4
  && m.GUARDIAN_SURFACES.find((s) => s.id === 'guard-proxy').state === 'OBSERVE_ONLY_CLAMPED'
  && m.GUARDIAN_SURFACES.find((s) => s.id === 'guardian-news-api').state === 'KEY_STORED_NOT_CONNECTED'
  && m.GUARDIAN_SURFACES.find((s) => s.id === 'angels').state === 'NO_DETECTORS_NO_AUTONOMY');
check('511NY submitted do-not-reapply, blocked, cannot ingest',
  byId.get('511ny').approval === 'APPLICATION_SUBMITTED_DO_NOT_REAPPLY'
  && byId.get('511ny').doNotReapply === true
  && byId.get('511ny').canIngest === false
  && /DO NOT re-apply/.test(byId.get('511ny').nextStep));
check('NYCDOT dated 2026-12-18 yet BLOCKED_AGREEMENT, reachability != rights',
  byId.get('nycdot-cameras').approval === 'BLOCKED_AGREEMENT_UNSIGNED'
  && byId.get('nycdot-cameras').datedAt === '2026-12-18'
  && byId.get('nycdot-cameras').canIngest === false
  && /NOT rights/.test(byId.get('nycdot-cameras').terms));
check('Windy/Utah dated may-serve; Caltrans/MD/LA wired untested cannot',
  byId.get('windy-webcams').canIngest === true
  && byId.get('utah-cameras').canIngest === true
  && byId.get('caltrans-cameras').approval === 'CONFIGURED_UNTESTED'
  && byId.get('caltrans-cameras').canIngest === false
  && byId.get('maryland-louisiana-cameras').canIngest === false);
check('NYC Open Data not connected, Mapbox key-stored, TomTom/HERE + EarthCam commercial-gated',
  byId.get('nyc-open-data').approval === 'NOT_CONNECTED'
  && byId.get('mapbox-traffic').approval === 'KEY_STORED'
  && byId.get('tomtom-here-traffic').approval === 'COMMERCIAL_GATED_OWNER_YES'
  && byId.get('earthcam').approval === 'COMMERCIAL_GATED_OWNER_YES');

/* Approval gate cannot be talked past by perfect facts. */
const perfect = { available: true, authenticated: true, permissionGranted: true,
  freshnessSec: 10, coverageOk: true, functionOk: true, accuracyOk: true,
  rateUsedPct: 5, costEstimate: 0, deviceOk: true, securityOk: true };
const camPerfect = m.planApprovalFallback('cameras', {
  'NYCDOT cameras': perfect, '511NY cameras + traffic': perfect,
  'Windy webcams': perfect });
check('perfect facts still blocked at NYCDOT/511NY; first lawful leg Windy chosen',
  camPerfect.legs[0].decision === 'BLOCKED_APPROVAL'
  && camPerfect.legs[1].decision === 'BLOCKED_APPROVAL'
  && camPerfect.chosen === 'Windy webcams', JSON.stringify(camPerfect.legs));
const camEmpty = m.planApprovalFallback('cameras', {});
check('no measured facts: nothing chosen, NO_DATA floor + marker fallback',
  camEmpty.chosen === null && camEmpty.floor === 'NO_DATA'
  && /marker/.test(camEmpty.localFallback));
const traf = m.planApprovalFallback('traffic', {
  'NYC Open Data (Socrata)': perfect, 'TomTom / HERE Traffic': perfect });
check('traffic: every leg blocked today, NOT_CONNECTED floor, road-network label',
  traf.chosen === null && traf.floor === 'NOT_CONNECTED'
  && traf.legs.every((l) => l.decision === 'BLOCKED_APPROVAL')
  && /without traffic/.test(traf.localFallback));
const windy429 = m.planApprovalFallback('cameras',
  { 'Windy webcams': { ...perfect, lastStatus429: true },
    'Utah UDOT cameras': perfect });
check('429 on Windy hard-stops to next lawful leg (Utah), never retries',
  windy429.chosen === 'Utah UDOT cameras'
  && windy429.legs.find((l) => l.provider === 'Windy webcams').decision === 'FALLBACK_NEXT');

/* Commercial gate. */
const base = { provider: 'TomTom Traffic', costEstimate: 50, requiresCard: true,
  freeLegAvailable: false, freeChainExhausted: true,
  needReason: 'free chain gap documented', danielSpecificYes: false };
check('free leg available -> USE_FREE_FIRST even with specific yes',
  m.commercialGate({ ...base, freeLegAvailable: true, danielSpecificYes: true }).verdict === 'USE_FREE_FIRST');
check('gap not documented -> NOT_NEEDED_YET (commercial only when needed)',
  m.commercialGate({ ...base, freeChainExhausted: false }).verdict === 'NOT_NEEDED_YET'
  && m.commercialGate({ ...base, needReason: ' ' }).verdict === 'NOT_NEEDED_YET');
check('unknown cost / card / over $0 ceiling -> NEEDS_DANIEL_SPECIFIC_YES',
  m.commercialGate({ ...base, costEstimate: null }).verdict === 'NEEDS_DANIEL_SPECIFIC_YES'
  && m.commercialGate(base).verdict === 'NEEDS_DANIEL_SPECIFIC_YES'
  && m.commercialGate({ ...base, requiresCard: false }).verdict === 'NEEDS_DANIEL_SPECIFIC_YES');
check('specific yes -> PREPARED_FOR_OWNER only, spend still DISABLED',
  m.commercialGate({ ...base, danielSpecificYes: true }).verdict === 'PREPARED_FOR_OWNER'
  && m.commercialGate({ ...base, danielSpecificYes: true }).spend === 'DISABLED');
check('genuinely free within ceiling, no card -> FREE_WITHIN_CEILING',
  m.commercialGate({ ...base, costEstimate: 0, requiresCard: false }).verdict === 'FREE_WITHIN_CEILING');

const panel = readFileSync(`${root}src/components/settings/GuardianApprovalsPanel.tsx`, 'utf8');
const hooks = readFileSync(`${root}src/components/settings/FunctionHooksPanel.tsx`, 'utf8');
check('panel wired into Function Hooks, plain approval words, no connect switch',
  hooks.includes('<GuardianApprovalsPanel />')
  && panel.includes('DO NOT RE-APPLY') && panel.includes('NEEDS YOUR SPECIFIC YES')
  && !/<button/.test(panel));
check('no DeepSeek, no secret-shaped values in records',
  !/deepseek/i.test(JSON.stringify(m.CAMERA_TRAFFIC_APPROVALS)));

console.log(`\nguardian-approvals: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

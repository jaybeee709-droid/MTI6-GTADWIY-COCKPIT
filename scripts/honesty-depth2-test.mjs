// Honesty depth 2 (2026-12-15, Overnight Lane 26 test coverage 2).
// Behavioural pins for the Dec 14 registries that prior suites only
// string-matched or left unpinned:
//   - Screens: WORLDS source of truth = 25 unique ids, labels match
//     the route-smoke ROUTES list (unit/smoke gap closed).
//   - GTADWIY: checkpoint load/save/clear behaviour (corrupt store,
//     unknown place, cap), honesty labels NOT_CONNECTED, buildings
//     interiors never claimed, menu/movement vocabularies.
//   - Runtime: permission ceiling, authority ceiling, grant ->
//     revoke -> fail-closed recheck, heartbeat boundary at exactly
//     60s, WORKERS ACTIVE fresh-only, DAN alias spawn canonicalizes.
//   - PCC: alert counts derived from recorded alerts only (empty =
//     honest zero of recorded, verifiedActive subset), layer census
//     sums, view modes alias real globe modes, NOT_CONNECTED modes
//     never LIVE.
//   - Mining/earnings UNKNOWN-never-zero: reality projection with
//     UNKNOWN cost/gross yields UNKNOWN net (never 0), cloud
//     rankable = VERIFIED only (0 today), earning summary verified
//     stays 0 with closed entries carrying no join path, prepare
//     gate refuses referral/guaranteed/no-provenance.
//   - Count copies: rendered count strings in src/mobile/packages
//     must equal measured values or sit on the dated allowlist.
// App code is never weakened to make this pass; a failure here is
// a drift or honesty regression to fix in the app, not the test.
// Run from the worktree root: node scripts/honesty-depth2-test.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const { check, report } = makeChecks('Honesty depth 2');

/* --- Screens: WORLDS = 28, labels match smoke ROUTES ------------- */
const appTypes = readFileSync(path.join(WORKTREE, 'src/app-types.tsx'), 'utf8');
const worldsBlock = appTypes.slice(appTypes.indexOf('export const WORLDS'));
const worldsOnly = worldsBlock.slice(0, worldsBlock.indexOf('\n];'));
const worldEntries = [...worldsOnly.matchAll(/\{\s*id:\s*'([^']+)',\s*label:\s*(?:'([^']+)'|"([^"]+)")/g)]
  .map((m) => ({ id: m[1], label: m[2] ?? m[3] }));
check('WORLDS has 28 screens (recount 2027-01-02 cycle5 laneB)', worldEntries.length === 28, `got ${worldEntries.length}`);
check('WORLDS ids unique', new Set(worldEntries.map((w) => w.id)).size === 28);
check('WORLDS labels unique', new Set(worldEntries.map((w) => w.label)).size === 28);
check('GTADWIY is a real screen', worldEntries.some((w) => w.id === 'gtadwiy'));
const smoke = readFileSync(path.join(WORKTREE, 'scripts/route-smoke-test.mjs'), 'utf8');
const routesBlock = smoke.slice(smoke.indexOf('const ROUTES = ['), smoke.indexOf('];', smoke.indexOf('const ROUTES = [')));
const routeLabels = [...routesBlock.matchAll(/\[\s*(?:'([^']+)'|"([^"]+)")\s*,/g)].map((m) => m[1] ?? m[2]);
check('smoke ROUTES = 28', routeLabels.length === 28, `got ${routeLabels.length}`);
check('smoke labels match WORLDS labels exactly',
  JSON.stringify([...routeLabels].sort()) === JSON.stringify(worldEntries.map((w) => w.label).sort()));

/* --- GTADWIY behaviour ------------------------------------------- */
const g = await loadBundled('src/gtadwiy.ts', 'gtadwiy-depth2');
const mem = () => { const s = new Map(); return {
  getItem: (k) => s.get(k) ?? null, setItem: (k, v) => s.set(k, String(v)),
  removeItem: (k) => s.delete(k), _s: s }; };
check('checkpoints empty store = empty (never fabricated)', g.loadCheckpoints(mem()).length === 0);
check('checkpoints null storage = empty', g.loadCheckpoints(null).length === 0);
const corrupt = mem(); corrupt.setItem(g.GTADWIY_CHECKPOINT_KEY, '{not json');
check('checkpoints corrupt store = empty, no throw', g.loadCheckpoints(corrupt).length === 0);
const bogus = mem();
bogus.setItem(g.GTADWIY_CHECKPOINT_KEY, JSON.stringify([
  { id: 'a', label: 'x', placeId: 'no-such-place', savedAt: '2026-12-15T00:00:00Z' },
  { id: 'b', label: 'y', placeId: g.GTADWIY_PLACES[0].id, savedAt: '2026-12-15T00:00:00Z' },
  { nope: true },
]));
const loaded = g.loadCheckpoints(bogus);
check('checkpoints drop unknown-place + malformed, keep recorded',
  loaded.length === 1 && loaded[0].id === 'b');
const store = mem();
const saved = g.saveCheckpoint(store, g.GTADWIY_PLACES[0], new Date('2026-12-15T05:00:00Z'));
check('saveCheckpoint records + persists', saved.length === 1 && g.loadCheckpoints(store).length === 1);
g.clearCheckpoints(store);
check('clearCheckpoints empties', g.loadCheckpoints(store).length === 0);
check('checkpoint cap is 50', g.GTADWIY_MAX_CHECKPOINTS === 50);
check('places interiors all NOT_CONNECTED', g.GTADWIY_PLACES.every((p) => p.interior === 'NOT_CONNECTED'));
check('buildings interiors all NOT_CONNECTED', g.GTADWIY_BUILDINGS.every((b) => b.interior === 'NOT_CONNECTED'));
check('honesty labels name NOT_CONNECTED interiors + shopping',
  g.GTADWIY_HONESTY.interiors.includes('NOT_CONNECTED') && g.GTADWIY_HONESTY.shopping.includes('NOT_CONNECTED'));
check('menu has FREE ROAM + EXIT TO COCKPIT',
  g.GTADWIY_MENU.includes('FREE ROAM') && g.GTADWIY_MENU.includes('EXIT TO COCKPIT'));
check('movement modes are navigation modes, not simulated travel',
  g.GTADWIY_MOVEMENT_MODES.every((m) => m.state === 'NAVIGATION_MODE'));
check('presence label says visual representation',
  g.GTADWIY_PRESENCE_LABEL.includes('visual representation'));

/* --- Runtime depth ----------------------------------------------- */
localStorage.setItem('mti6_missions_v1', JSON.stringify({ missions: [{ id: 'mission-depth2' }] }));
const rc = await loadBundled('src/runtime-core.ts', 'runtime-core-depth2');
check('ceiling: unknown permission denied', rc.checkPermissionCeiling(['BOGUS'], ['READ_ONLY']).ok === false);
check('ceiling: TRANSACTIONAL never grantable even if parent holds it',
  rc.checkPermissionCeiling(['TRANSACTIONAL'], ['TRANSACTIONAL']).ok === false);
check('ceiling: above parent denied', rc.checkPermissionCeiling(['READ_ONLY'], ['INFORMATIONAL']).ok === false);
check('ceiling: within parent ok + deduped',
  (() => { const r = rc.checkPermissionCeiling(['READ_ONLY', 'READ_ONLY'], ['READ_ONLY']);
    return r.ok && r.value.length === 1; })());
check('authorityCeiling(0) is observer-grade (no TRANSACTIONAL)',
  !rc.authorityCeiling(0).includes('TRANSACTIONAL'));
check('authorityCeiling owner level still excludes UNAVAILABLE',
  !rc.authorityCeiling(5).includes('UNAVAILABLE'));
const T0 = Date.parse('2026-12-15T05:00:00Z');
const spawned = rc.spawnWorker({
  canonicalName: 'Jacob', parentPrincipalId: 'tribe-dan', missionId: 'mission-depth2',
  parentPermissions: ['INFORMATIONAL', 'READ_ONLY'], permissions: ['INFORMATIONAL', 'READ_ONLY'], now: T0,
});
check('spawn under DAN alias canonicalizes to MANASSEH',
  spawned.ok && spawned.value.parentPrincipalId === 'tribe-manasseh',
  spawned.ok ? spawned.value.parentPrincipalId : spawned.error);
const wid = spawned.value.workerId;
check('no heartbeat = NOT_CONNECTED, active 0',
  rc.workerConnection(spawned.value, T0) === 'NOT_CONNECTED' && rc.workersActive(T0).count === 0);
rc.recordHeartbeat(wid, T0);
const fresh = rc.getWorker(wid);
check('heartbeat at exactly 60s still CONNECTED (boundary inclusive)',
  rc.workerConnection(fresh, T0 + rc.HEARTBEAT_FRESH_MS) === 'CONNECTED');
check('heartbeat at 60s+1ms NOT_CONNECTED',
  rc.workerConnection(fresh, T0 + rc.HEARTBEAT_FRESH_MS + 1) === 'NOT_CONNECTED');
check('WORKERS ACTIVE counts fresh only',
  rc.workersActive(T0 + 1000).count === 1 && rc.workersActive(T0 + rc.HEARTBEAT_FRESH_MS + 1).count === 0);
const grant = rc.grantTool(wid, { toolId: 'search', permissionClass: 'READ_ONLY',
  grantedBy: 'owner', parentToolIds: ['search'], now: T0 });
check('grant within ceilings ok', grant.ok);
check('checkToolGrant live grant ok', rc.checkToolGrant(rc.getWorker(wid), 'search').ok);
const revoked = rc.revokeTool(wid, 'search', 'owner', T0 + 5000);
check('revokeTool stamps revokedAt', revoked.ok && revoked.value.revokedAt !== null);
check('after revoke, grant check fail-closed',
  rc.checkToolGrant(rc.getWorker(wid), 'search').ok === false);
check('double revoke refused', rc.revokeTool(wid, 'search').ok === false);
check('revoke unknown worker refused', rc.revokeTool('worker-nope', 'search').ok === false);
check('MISSIONS_KEY canonical', rc.MISSIONS_KEY === 'mti6_missions_v1' && rc.WORKERS_KEY === 'mti6_workers_v1');

/* --- PCC derived counts ------------------------------------------ */
const pcc = await loadBundled('packages/knowledge-data/src/planetary-control-center.ts', 'pcc-depth2');
const empty = pcc.pccAlertCounts([]);
check('alert counts empty = recorded zero, verifiedActive 0',
  empty.total === 0 && empty.verifiedActive === 0
  && Object.values(empty.by).every((n) => n === 0));
const counts = pcc.pccAlertCounts([
  { id: '1', category: 'weather', title: 'a', state: 'ACTIVE', verifiedActive: true },
  { id: '2', category: 'weather', title: 'b', state: 'ACTIVE', verifiedActive: false },
  { id: '3', category: 'security', title: 'c', state: 'RECORDED', verifiedActive: false },
]);
check('alert counts derived per category, verifiedActive subset only',
  counts.total === 3 && counts.by.weather === 2 && counts.by.security === 1 && counts.verifiedActive === 1);
const census = pcc.pccLayerCensus();
check('layer census sums to total',
  census.live + census.partial + census.notConnected === census.total && census.total === pcc.PCC_LAYERS.length);
check('PCC worlds = 8 incl GTADWIY',
  pcc.PCC_WORLDS.length === 8 && pcc.PCC_WORLDS.some((w) => w.worldId === 'gtadwiy'));
check('PCC view modes alias globe modes (globeModeId present)',
  pcc.PCC_VIEW_MODES.every((m) => typeof m.globeModeId === 'string' && m.globeModeId.length > 0));
check('NOT_CONNECTED layers carry seam provenance',
  pcc.PCC_LAYERS.filter((l) => l.state === 'NOT_CONNECTED').every((l) => (l.seam ?? l.note ?? '').length > 0));

/* --- Mining / earnings UNKNOWN-never-zero ------------------------ */
const mp = await loadBundled('packages/knowledge-data/src/mining-perfection.ts', 'mining-perfection-depth2');
const unknownCost = mp.projectReality({ grossDailyUsd: 1, electricityDailyUsd: null,
  wearDailyUsd: 0, internetDailyUsd: 0, poolFeePct: 1 });
check('reality: UNKNOWN cost => net UNKNOWN, never 0',
  unknownCost.netDailyUsd === null || unknownCost.netDailyUsd === undefined
  || String(unknownCost.netDailyUsd).includes('UNKNOWN'),
  JSON.stringify(unknownCost));
const unknownGross = mp.projectReality({ grossDailyUsd: null, electricityDailyUsd: 0.1,
  wearDailyUsd: 0, internetDailyUsd: 0, poolFeePct: 1 });
check('reality: UNKNOWN gross => net UNKNOWN, never 0',
  unknownGross.netDailyUsd === null || unknownGross.netDailyUsd === undefined
  || String(unknownGross.netDailyUsd).includes('UNKNOWN'));
check('cloud rankable = VERIFIED only, 0 today', mp.rankableCloud().length === 0);
check('cloud UNKNOWN/UNVERIFIED never rankable (synthetic)',
  mp.rankableCloud([
    { id: 'a', label: 'a', status: 'UNKNOWN', note: '' },
    { id: 'b', label: 'b', status: 'UNVERIFIED', note: '' },
    { id: 'c', label: 'c', status: 'AVOID', note: '' },
  ]).length === 0);
check('mobile mining facts: none SAFE_VERIFIED today',
  mp.MOBILE_MINING_FACTS.every((f) => f.safety !== 'SAFE_VERIFIED'));
const es = await loadBundled('packages/knowledge-data/src/earning-sources.ts', 'earning-sources-depth2');
const summary = es.earningSourcesSummary();
check('earning summary: verified 0, categories sum to total',
  summary.verified === 0
  && Object.values(summary.byCategory).reduce((a, b) => a + b, 0) === summary.total);
check('earning summary parts sum to total',
  summary.joinableByOwner + summary.closedDoNotJoin + summary.unconfirmed === summary.total);
check('closed sources carry no joinable state',
  es.EARNING_SOURCES.filter((s) => s.state === 'CLOSED_DO_NOT_JOIN').length === summary.closedDoNotJoin
  && summary.closedDoNotJoin > 0);
check('prepare gate: referral refused',
  es.prepareEarningCandidate({ name: 'X', officialUrl: 'https://x.example/?ref=abc', provenance: 'probe' }).ok === false);
check('prepare gate: guaranteed return refused',
  es.prepareEarningCandidate({ name: 'X', officialUrl: 'https://x.example/', provenance: 'probe', claimsGuaranteedReturn: true }).ok === false);
check('prepare gate: no provenance refused',
  es.prepareEarningCandidate({ name: 'X', officialUrl: 'https://x.example/', provenance: ' ' }).ok === false);
check('prepare gate: clean candidate PREPARED terminal',
  (() => { const r = es.prepareEarningCandidate({ name: 'X', officialUrl: 'https://x.example/', provenance: 'probe 2026-12-15' });
    return r.ok && r.state === 'PREPARED'; })());

/* --- Count copies drift scan ------------------------------------- */
// Measured values are the law; any rendered copy restating them
// must match. Dated evidence strings are allowlisted by file.
const ALLOWLIST = new Set([
  'packages/knowledge-data/src/earnings-sitemap.ts', // dated evidence string
  'packages/knowledge-data/src/federated-data.ts', // dated evidence string
  'src/project-knowledge.ts', // dated census record
  'packages/knowledge-data/src/world-globe-x.ts', // "51/58 at b8130785" dated head record
]);
const STALE = [
  { id: 'dex58-stale', re: /\b(5[0-24-79]|4\d)\/58\b/ }, // truth 53/58 live-leg (+58/58 bots)
  { id: 'modes-stale', re: /\bMODES (?:[0-9]|[12][0-9]|3[02-9])\b/ },
  { id: 'api-stale', re: /(?<![\d-])\b(6\d|7\d|8[0-35-9]) (?:keyless|providers)\b/ }, // truth 84 keyless + 7 keyed; (?<![\d-]) excludes line refs like :10-80 keyless
  { id: 'encyc-stale', re: /\b2,[0-6]\d\d\b(?=[^\n]*(?:records|UNVERIFIED|encyclopedia))/i },
  { id: 'screens-stale', re: /\b2[0-46-9] screens\b/ },
];
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name.startsWith('.')) continue;
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}
const files = [...walk(path.join(WORKTREE, 'src')),
  ...walk(path.join(WORKTREE, 'mobile/src')),
  ...walk(path.join(WORKTREE, 'packages'))];
check('count-copy scan non-vacuous (files > 200)', files.length > 200, `got ${files.length}`);
const hits = [];
for (const f of files) {
  const rel = path.relative(WORKTREE, f);
  if (ALLOWLIST.has(rel)) continue;
  const text = readFileSync(f, 'utf8');
  text.split('\n').forEach((line, i) => {
    for (const { id, re } of STALE) if (re.test(line)) hits.push(`${rel}:${i + 1} ${id}`);
  });
}
check('no stale count copies outside dated allowlist', hits.length === 0, hits.slice(0, 12).join('; '));
// Synthetic fixtures: regexes must catch stale, pass current.
check('stale regex catches 56/58, passes 53/58',
  STALE[0].re.test('56/58 LIVE') && !STALE[0].re.test('53/58 LIVE-LEG')
  && !STALE[0].re.test('58/58 BOTS'));
check('stale regex catches 78 keyless, passes 84 keyless',
  STALE[2].re.test('78 keyless providers') && !STALE[2].re.test('84 keyless providers'));
check('stale regex catches MODES 28, passes MODES 31',
  STALE[1].re.test('MODES 28') && !STALE[1].re.test('MODES 31'));
check('stale regex catches 24 screens, passes 25 screens',
  STALE[4].re.test('24 screens') && !STALE[4].re.test('25 screens'));

/* --- Mining registry gaps (worker audit) ------------------------- */
const ms = await loadBundled('packages/knowledge-data/src/mining-sources.ts', 'mining-sources-depth2');
const msSum = ms.miningSourcesSummary();
check('mining sources exact census 67', msSum.total === 67, `got ${msSum.total}`);
check('miningSourcesByKind partitions registry',
  Object.keys(msSum.byKind).every((k) => ms.miningSourcesByKind(k).length === msSum.byKind[k])
  && ms.miningSourcesByKind('NO_SUCH_KIND').length === 0);
check('KEY_REQUIRED entries: API_KEY auth, no secret in endpoint',
  ms.MINING_SOURCES.filter((x) => x.state === 'KEY_REQUIRED')
    .every((x) => x.auth === 'API_KEY' && !(x.endpoint ?? '').match(/key=|token=|secret/i)));
check('no referral params in mining source official urls',
  ms.MINING_SOURCES.every((x) => !/[?&](ref|referral|aff|invite)=/i.test(x.officialUrl)));
const gift = await loadBundled('packages/knowledge-data/src/mining-gift-discovery.ts', 'mining-gift-depth2');
check('gift summary verified derived = 0 today, total 16',
  gift.miningGiftSummary().verified === 0 && gift.miningGiftSummary().total === 16);
check('prepareMiningCandidate: referral flagged, never prepared',
  gift.prepareMiningCandidate({ name: 'X', type: 'REAL_MINING', officialUrl: 'https://x.example/?ref=abc',
    sourceUrl: 'https://news.example/x', claimText: 'mine' }).state === 'FLAGGED_NOT_CATALOGUED');
check('prepareMiningCandidate: closed type flagged, never joinable',
  gift.prepareMiningCandidate({ name: 'X', type: 'CLOSED_DO_NOT_JOIN', officialUrl: 'https://x.example/',
    sourceUrl: 'https://news.example/x', claimText: 'closed' }).state === 'FLAGGED_NOT_CATALOGUED');
check('prepareMiningCandidate: clean stops at PREPARED_FOR_OWNER_REVIEW',
  gift.prepareMiningCandidate({ name: 'X', type: 'REAL_MINING', officialUrl: 'https://x.example/',
    sourceUrl: 'https://news.example/x', claimText: 'mine' }).state === 'PREPARED_FOR_OWNER_REVIEW');
check('earning census exact 101 (kashkick row), closed 5',
  summary.total === 101 /* kashkick row, wave5 EARNING-8 */ && summary.closedDoNotJoin === 5,
  `total ${summary.total} closed ${summary.closedDoNotJoin}`);
check('UNCONFIRMED earning entries carry no referral link',
  es.EARNING_SOURCES.filter((s) => s.state === 'UNCONFIRMED')
    .every((s) => !/[?&](ref|referral|aff|invite)=/i.test(s.officialUrl ?? '')));

report();

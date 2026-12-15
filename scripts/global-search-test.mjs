// Global search depth (2026-12-14, Lane K).
// Verifies: honest indexed denominators (58 workspaces, 2,784
// encyclopedia, 7 Angels, 12 Tribes, 43 earnings records, API
// panel >60), exact/alias identity hits (MICHAEL APPROVED,
// SARAQAEL → the one SARIEL entry, JUDAH), cross-kind hits that
// keep their recorded truth state (encyclopedia UNVERIFIED,
// discovery seam NOT_CONNECTED), NO_DATA / EMPTY_QUERY honesty,
// the 6-per-group display cap with honest totals, provenance +
// truthState + targetWorld on every hit, no hit claiming LIVE
// or VERIFIED, and flattenHits preserving group display order.
import { loadBundled, makeChecks, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();

// loadBundled joins the entry onto the worktree root, so the
// packages/ path loads directly — no src/ re-export needed.
const { deepSearch, flattenHits, resolveSearchTarget, mobileSectionForSearchHit, SEARCH_TARGET_MOBILE_SECTION } =
  await loadBundled('packages/knowledge-data/src/global-search.ts', 'global-search');

const { check, report } = makeChecks('Global search');

const SCREENS = [
  { id: 'earnings', label: 'Earnings', accent: '#D9A441' },
  { id: 'bots', label: 'Bot Ops', accent: '#8B5CFF' },
];
const groupOf = (result, kind) => result.groups.find((g) => g.kind === kind);

// --- indexed denominators (honest, from the registries) ---
const empty = deepSearch('', SCREENS);
check('indexed denominators: workspace 58, encyclopedia 2784, angel 7, tribe 12, earnings 43, api >60',
  empty.indexed.workspace === 58 && empty.indexed.encyclopedia === 2784 &&
  empty.indexed.angel === 7 && empty.indexed.tribe === 12 &&
  empty.indexed.earnings === 43 && empty.indexed.api > 60 &&
  empty.indexed.screen === SCREENS.length,
  JSON.stringify(empty.indexed));

// --- empty / whitespace query ---
check('empty query → EMPTY_QUERY, no groups, totalHits 0',
  empty.state === 'EMPTY_QUERY' && empty.groups.length === 0 && empty.totalHits === 0);
const blank = deepSearch('   ', SCREENS);
check('whitespace-only query → EMPTY_QUERY', blank.state === 'EMPTY_QUERY' && blank.totalHits === 0);

// --- nonsense query ---
const nonsense = deepSearch('zzqqxxyynomatch', SCREENS);
check('nonsense query → NO_DATA, totalHits 0, no groups (never fake-filled)',
  nonsense.state === 'NO_DATA' && nonsense.totalHits === 0 && nonsense.groups.length === 0,
  JSON.stringify({ state: nonsense.state, totalHits: nonsense.totalHits }));

// --- Angel identity: exact + alias ---
const michael = deepSearch('michael', SCREENS);
const michaelAngel = groupOf(michael, 'angel');
check("'michael' → EXACT angel hit, truthState APPROVED",
  michael.state === 'RESULTS' && !!michaelAngel &&
  michaelAngel.hits.some((h) => h.title === 'MICHAEL' &&
    h.matchBand === 'EXACT' && h.truthState === 'APPROVED'),
  JSON.stringify(michaelAngel?.hits));

const saraqael = deepSearch('saraqael', SCREENS);
const saraqaelAngel = groupOf(saraqael, 'angel');
check("'saraqael' → exactly one angel entry, SARIEL (alias, not a duplicate)",
  !!saraqaelAngel && saraqaelAngel.total === 1 &&
  saraqaelAngel.hits[0].id === 'angel:angel-sariel' &&
  /SARIEL/.test(saraqaelAngel.hits[0].title) &&
  saraqaelAngel.hits[0].truthState === 'APPROVED',
  JSON.stringify(saraqaelAngel));

// --- Tribe identity ---
const judah = deepSearch('judah', SCREENS);
const judahTribe = groupOf(judah, 'tribe');
check("'judah' → tribe hit JUDAH, EXACT, RECORDED",
  !!judahTribe && judahTribe.hits.some((h) => h.id === 'tribe:tribe-judah' &&
    h.title === 'JUDAH' && h.matchBand === 'EXACT' && h.truthState === 'RECORDED'),
  JSON.stringify(judahTribe?.hits));

// --- cross-kind: workspace + encyclopedia, truth kept ---
const lending = deepSearch('lending', SCREENS);
const lendingWs = groupOf(lending, 'workspace');
const lendingEnc = groupOf(lending, 'encyclopedia');
check("'lending' → workspace hit (Lending Center) + encyclopedia hits",
  !!lendingWs && lendingWs.hits.some((h) => h.id === 'workspace:lending') &&
  !!lendingEnc && lendingEnc.total > 0,
  JSON.stringify(lending.groups.map((g) => [g.kind, g.total])));
check('encyclopedia hits stay UNVERIFIED (search never upgrades)',
  !!lendingEnc && lendingEnc.hits.every((h) => h.truthState === 'UNVERIFIED'));

// --- discovery seam truth state ---
const franchises = deepSearch('franchises', SCREENS);
const seamHit = flattenHits(franchises).find((h) => h.id === 'earnings-seam:FRANCHISES');
check("seam hit ('franchises') carries truthState NOT_CONNECTED",
  !!seamHit && seamHit.kind === 'earnings' && seamHit.truthState === 'NOT_CONNECTED',
  JSON.stringify(seamHit));

// --- screen kind from caller-passed screens ---
const earningsScreen = groupOf(deepSearch('earnings', SCREENS), 'screen');
check("passed-in screens are indexed ('earnings' → screen hit, targetWorld = screen id)",
  !!earningsScreen && earningsScreen.hits.some((h) =>
    h.id === 'screen:earnings' && h.targetWorld === 'earnings' && h.accent === '#D9A441'),
  JSON.stringify(earningsScreen?.hits));

// --- group cap with honest totals ---
const broad = deepSearch('a', SCREENS);
check('group cap respected: every group shows ≤6 hits',
  broad.groups.length > 0 && broad.groups.every((g) => g.hits.length <= 6),
  JSON.stringify(broad.groups.map((g) => [g.kind, g.hits.length, g.total])));
check('cap hides display only: some group total exceeds shown hits, totals stay honest',
  broad.groups.some((g) => g.total > g.hits.length) &&
  broad.totalHits === broad.groups.reduce((n, g) => n + g.total, 0) &&
  broad.groups.every((g) => g.total >= g.hits.length),
  JSON.stringify({ totalHits: broad.totalHits, groups: broad.groups.map((g) => [g.kind, g.total]) }));

// --- every hit fully labelled; no LIVE / VERIFIED claims ---
const sampled = [michael, saraqael, judah, lending, franchises, broad]
  .flatMap((r) => flattenHits(r));
check('every hit has provenance + truthState + targetWorld (+ id/title/accent)',
  sampled.length > 0 && sampled.every((h) =>
    h.id.trim() && h.title.trim() && h.provenance.trim() &&
    h.truthState.trim() && h.targetWorld.trim() && h.accent.trim() &&
    ['EXACT', 'PREFIX', 'WORD', 'CONTAINS'].includes(h.matchBand)));
check('no hit truthState claims LIVE or VERIFIED (exact states; UNVERIFIED is not VERIFIED)',
  sampled.every((h) => h.truthState !== 'LIVE' && h.truthState !== 'VERIFIED'),
  JSON.stringify([...new Set(sampled.map((h) => h.truthState))]));

// --- flattenHits order = group display order ---
const flatIds = flattenHits(broad).map((h) => h.id);
const groupIds = broad.groups.flatMap((g) => g.hits.map((h) => h.id));
check('flattenHits order matches groups order exactly',
  JSON.stringify(flatIds) === JSON.stringify(groupIds) && flatIds.length > 0);
check('flattenHits of NO_DATA / EMPTY_QUERY is empty',
  flattenHits(nonsense).length === 0 && flattenHits(empty).length === 0);

// --- Lane 10: target resolution + mobile parity map ---
const KNOWN_WORLDS = ['globe','crypto','earnings','bots','wallet','opportunities','positions','encyclopedia','security','settings','cockpit-status','knowledge','mission-tasks','mission-projects','resource-tracker','crypto-market','bot-profile','operations','accounts-finance','web-bot-work','data-analytics','crypto-workspaces','money-radar','opportunity-dashboard','gtadwiy'];
const known = resolveSearchTarget('encyclopedia', KNOWN_WORLDS);
check('known target resolves known, no notice',
  known.known && known.world === 'encyclopedia' && known.notice === null);
const unknown = resolveSearchTarget('no-such-world', KNOWN_WORLDS);
check('unknown target → globe + NAMED notice (never silent)',
  !unknown.known && unknown.world === 'globe' && /UNKNOWN WORLD 'no-such-world'/.test(unknown.notice),
  JSON.stringify(unknown));

const MOBILE_SECTIONS = ['globe','crypto-world','bot-ops','opportunities','earnings','positions','encyclopedia','operations','accounts','security','settings'];
check('every one of the 25 web worlds maps to a real mobile section',
  KNOWN_WORLDS.every((w) => MOBILE_SECTIONS.includes(SEARCH_TARGET_MOBILE_SECTION[w])),
  JSON.stringify(KNOWN_WORLDS.filter((w) => !MOBILE_SECTIONS.includes(SEARCH_TARGET_MOBILE_SECTION[w]))));
// Every deepSearch hit kind target resolves on mobile (enabled, not dead):
const parityHits = ['lending', 'michael', 'judah', 'franchises', 'earnings']
  .flatMap((q) => flattenHits(deepSearch(q, SCREENS)));
check('workspace/encyclopedia/angel/tribe/earnings hits all resolve to mobile sections',
  parityHits.length > 0 && parityHits.every((h) => mobileSectionForSearchHit(h, MOBILE_SECTIONS).known),
  JSON.stringify(parityHits.map((h) => [h.kind, h.targetWorld])));
const wsHit = parityHits.find((h) => h.kind === 'workspace');
check('workspace hit → crypto-world section (CommandBar enabled)',
  !!wsHit && mobileSectionForSearchHit(wsHit, MOBILE_SECTIONS).world === 'crypto-world');
const encHit = parityHits.find((h) => h.kind === 'encyclopedia');
check('encyclopedia hit → encyclopedia section (CommandBar enabled)',
  !!encHit && mobileSectionForSearchHit(encHit, MOBILE_SECTIONS).world === 'encyclopedia');
const orphan = mobileSectionForSearchHit({ targetWorld: 'no-such-world' }, MOBILE_SECTIONS);
check('unhosted target → globe + named notice',
  !orphan.known && orphan.world === 'globe' && /No mobile section hosts/.test(orphan.notice));

report();

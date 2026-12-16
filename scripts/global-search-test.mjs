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
const { deepSearch, flattenHits, resolveSearchTarget, mobileSectionForSearchHit, SEARCH_TARGET_MOBILE_SECTION, SEARCH_PHASE_GATES, searchIndexCensus, describeSearchState } =
  await loadBundled('packages/knowledge-data/src/global-search.ts', 'global-search');
const { WEB_SEARCH_LEG, webSearchUrl, isWebSearchUrl } =
  await loadBundled('src/search-web-leg.ts', 'search-web-leg');
const { TOOL_CLASSES } =
  await loadBundled('src/tool-router-vocab.ts', 'tool-router-vocab');
import { readFileSync } from 'node:fs';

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

// --- Wave 8 W8-8 safe-phase prep: gates, census, state copy ---
check('phase gates: 1 open manual, 2/3 owner-gated, 4 blocked; only phase 1 executable from search',
  SEARCH_PHASE_GATES.length === 4 &&
  SEARCH_PHASE_GATES[0].state === 'OPEN_MANUAL' && SEARCH_PHASE_GATES[0].executableFromSearch === true &&
  SEARCH_PHASE_GATES[1].state === 'SHADOW_OWNER_GATED' && SEARCH_PHASE_GATES[1].executableFromSearch === false &&
  SEARCH_PHASE_GATES[2].state === 'GOVERNED_OWNER_GATED' && SEARCH_PHASE_GATES[2].executableFromSearch === false &&
  SEARCH_PHASE_GATES[3].state === 'BLOCKED_NOT_BUILT' && SEARCH_PHASE_GATES[3].executableFromSearch === false &&
  SEARCH_PHASE_GATES.every((g) => g.label.trim() && g.gate.trim()),
  JSON.stringify(SEARCH_PHASE_GATES));

const census = searchIndexCensus(empty);
check('index census: 7 labelled kinds, derived denominators sum to indexed total',
  census.length === 7 && census.every((r) => r.label.trim() && r.indexed === empty.indexed[r.kind]) &&
  census.reduce((n, r) => n + r.indexed, 0) ===
    Object.values(empty.indexed).reduce((a, b) => a + b, 0),
  JSON.stringify(census));

const noDataCopy = describeSearchState(nonsense);
check('NO_DATA copy names the derived denominator, never claims nothing exists',
  noDataCopy.state === 'NO_DATA' && /NO_DATA/.test(noDataCopy.headline) &&
  noDataCopy.detail.includes(Object.values(nonsense.indexed).reduce((a, b) => a + b, 0).toLocaleString()) &&
  /not proof nothing exists/.test(noDataCopy.detail),
  JSON.stringify(noDataCopy));
const notLoadedCopy = describeSearchState({
  query: 'x', groups: [], totalHits: 0,
  indexed: { screen: 0, workspace: 0, encyclopedia: 0, angel: 0, tribe: 0, earnings: 0, api: 0 },
  state: 'INDEX_NOT_LOADED',
});
check('INDEX_NOT_LOADED copy: not NO_DATA, no denominator claimed',
  notLoadedCopy.state === 'INDEX_NOT_LOADED' &&
  /not NO_DATA/.test(notLoadedCopy.detail) && !/\b0 records\b/.test(notLoadedCopy.detail),
  JSON.stringify(notLoadedCopy));
check('EMPTY_QUERY / RESULTS copy states pass through honestly',
  describeSearchState(empty).state === 'EMPTY_QUERY' &&
  describeSearchState(michael).state === 'RESULTS' &&
  /recorded truth state/.test(describeSearchState(michael).detail));

// Duplicate-id honesty: broad query hit ids unique per group.
check('no duplicate hit ids within any group (totals not inflated)',
  broad.groups.every((g) => new Set(g.hits.map((h) => h.id)).size === g.hits.length));

// --- web-leg seam: provider in ONE place, capability respect ---
check('web leg is link-out only, keyless, no account, bot capability UNAVAILABLE',
  WEB_SEARCH_LEG.mode === 'LINK_OUT_ONLY' && WEB_SEARCH_LEG.keyless === true &&
  WEB_SEARCH_LEG.accountRequired === false && WEB_SEARCH_LEG.botCapability === 'UNAVAILABLE' &&
  WEB_SEARCH_LEG.capabilityClass === 'web');
const webClass = TOOL_CLASSES.find((c) => c.id === WEB_SEARCH_LEG.capabilityClass);
check('capability router respect: seam botCapability mirrors router web class availability',
  !!webClass && webClass.defaultAvailability === WEB_SEARCH_LEG.botCapability &&
  webClass.accessKinds.includes('NETWORK'),
  JSON.stringify(webClass));
check('webSearchUrl encodes the query; isWebSearchUrl matches only seam URLs',
  webSearchUrl('a b&c').endsWith(encodeURIComponent('a b&c')) &&
  isWebSearchUrl(webSearchUrl('x')) && !isWebSearchUrl('https://example.com/?q=x'));
const fieldSrc = readFileSync(new URL('../src/app-search-field.tsx', import.meta.url), 'utf8');
const stateSrc = readFileSync(new URL('../src/app-search-state.ts', import.meta.url), 'utf8');
const typesSrc = readFileSync(new URL('../src/app-types.tsx', import.meta.url), 'utf8');
check('no provider hard-coding in search screens/state/types (seam label only)',
  !/duckduckgo/i.test(fieldSrc) && !/duckduckgo/i.test(stateSrc) &&
  !/duckduckgo/i.test(typesSrc) && /WEB_SEARCH_LEG\.providerLabel/.test(fieldSrc));
check('web select resolves targets with named notice (no blind WorldId cast)',
  /resolveSearchTarget\(hit\.targetWorld/.test(stateSrc) &&
  !/hit\.targetWorld as WorldId/.test(stateSrc) &&
  /INDEX_NOT_LOADED/.test(stateSrc));

report();

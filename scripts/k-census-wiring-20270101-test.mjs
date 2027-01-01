/* Lane B census/k-handler recount 2027-01-01: pins 227/140 +
 * matrix 197 recounted from source actually present; 15 K legs
 * + 5 Jan-1 legs all unwired gaps, none promoted. No fetch. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`);
  ok ? pass++ : fail++;
};
const root = new URL('../', import.meta.url).pathname;
const out = buildSync({
  entryPoints: [`${root}src/k-census-wiring-20270101.ts`],
  bundle: true, format: 'esm', write: false,
}).outputFiles[0].text;
const m = await import(
  `data:text/javascript,${encodeURIComponent(out)}`);

/* Dispatcher + guard lists from the actual .mjs source. */
const proxy = readFileSync(
  `${root}netlify/functions/mti6-proxy.mjs`, 'utf8');
const listed = [...proxy.match(/actions: \[(.*?)\]/s)[1]
  .matchAll(/"([^"]+)"/g)].map((x) => x[1]);
const cased = [...proxy.matchAll(/case "([^"]+)":/g)]
  .map((x) => x[1]);
const guard = readFileSync(
  `${root}netlify/functions/mti6-proxy-guard.mjs`, 'utf8');
const tiered = [...guard.match(/ACTION_TIERS = \{(.*?)\n\};/s)[1]
  .matchAll(/"([^"]+)":/g)].map((x) => x[1]);

const r = m.buildKCensusWiringRecount({
  dispatcherActions: listed, guardTierActions: tiered,
});

check('validator clean with dispatcher+guard supplied',
  m.kCensusWiringProblems(r, {
    dispatcherActions: listed, guardTierActions: tiered,
  }).length === 0,
  m.kCensusWiringProblems(r, {
    dispatcherActions: listed, guardTierActions: tiered,
  }).join('; '));
check('census recount = pin 227 actions / 158 families',
  r.census.actions === 227 && r.census.uniqueActions === 227
  && r.census.families === 158 && r.pinsMatch.censusActions
  && r.pinsMatch.censusFamilies);
check('census family split sums: 52 keyed + 106 keyless/internal',
  r.census.keyedFamilies === 52
  && r.census.keylessOrInternalFamilies === 106
  && r.census.keyedFamilies
    + r.census.keylessOrInternalFamilies === 158);
check('dispatcher allowlist = switch = guard tiers = 227',
  listed.length === 227 && cased.length === 227
  && tiered.length === 227
  && r.dispatcher.actions === 227 && r.dispatcher.unique === 227
  && r.guard.tiered === 227 && r.guard.unique === 227
  && [...listed].sort().join() === [...cased].sort().join()
  && [...listed].sort().join() === [...tiered].sort().join());
check('matrix recount = pin 179, parts 158+6+33 sum to 197',
  r.matrix.rows === 197 && r.pinsMatch.matrixRows
  && r.matrix.censusFamilyRows === 158
  && r.matrix.orphanRows === 6
  && r.matrix.masterOnlyRows === 33
  && 158 + 6 + 33 === r.matrix.rows);
check('matrix coverage: 158 families / 6 orphans / 227 actions',
  r.matrix.censusFamiliesCovered === 158
  && r.matrix.orphansCovered === 6
  && r.matrix.gatewayActionsCovered === 227
  && r.matrix.masterIdsCovered === 62
  && r.matrix.rowsWithNoGatewayAction === 39);
check('matrix byStatus sums to 197',
  Object.values(r.matrix.byStatus).reduce((s, v) => s + v, 0)
    === 197
  && r.matrix.byStatus.KEY_STORED === 25
  && r.matrix.byStatus.RECORDED_LIVE === 19
  && r.matrix.byStatus.NOT_CONNECTED === 38);
check('K legs: 15 handlers = 15 census rows, 14 providers',
  r.kLegs.handlers === 15 && r.kLegs.censusRows === 15
  && r.kLegs.providers === 14 && r.pinsMatch.kLegs);
check('K legs: 11 topic families, 14 prefixes, 13 RO + 2 QO',
  r.kLegs.topicFamilies === 11 && r.kLegs.prefixes === 14
  && r.kLegs.readOnly === 13 && r.kLegs.quoteOnly === 2
  && r.kLegs.configuredUntested === 15);
check('Jan-1 legs: 5, all CONFIGURED_UNTESTED',
  r.jan1Legs.legs === 5 && r.jan1Legs.configuredUntested === 5
  && r.pinsMatch.jan1Legs);
check('all 20 legs wired in census/matrix/dispatcher/guard',
  r.kLegs.inCensus === 15 && r.jan1Legs.inCensus === 5
  && r.unwiredTotal === 20 && r.unwired.length === 20
  && r.unwired.every((u) => u.inCensus
    && u.inMatrixGatewayActions
    && u.inDispatcher === true && u.inGuardTiers === true));
check('unwired origins sum: 15 K + 5 Jan-1 = 20',
  r.unwired.filter((u) => u.origin === 'K_HANDLER').length === 15
  && r.unwired.filter((u) => u.origin === 'JAN1_RESEARCH')
    .length === 5);
check('exact unwired action set, handler/research order kept',
  r.unwired.map((u) => u.action).join(',') === [
    'worldbank.indicator', 'unesco.indicator', 'who.indicator',
    'cdc.dataset', 'gdelt.articles', 'panoramax.search',
    'overture.catalog', 'copernicus.stac', 'digitraffic.trains',
    'wikivoyage.search', 'celestrak.group', 'dexscreener.search',
    'geckoterminal.trending', 'rss.feed', 'rss.parse',
    'coinmarketcap.keyless', 'uogw.weather', 'perilscore.hazard',
    'sofia.gtfs', 'orcapot.aibot',
  ].join(','));
check('digitraffic joins existing family, others new',
  r.unwired.every((u) => u.prefixFamilyAlreadyInCensus));
check('projection realized: 227/158, no new families left',
  r.projectionIfWired.actions === 227
  && r.projectionIfWired.families === 158
  && r.projectionIfWired.newFamilies === 0
  && r.projectionIfWired.matrixRows
    === 'UNKNOWN_ROW_DESIGN_OWED');
check('every wired leg: gaps+evidence, unpromoted, DISABLED',
  r.unwired.every((u) => u.gaps.length >= 1 && u.evidence
    && u.state === 'CONFIGURED_UNTESTED'
    && u.liveClaim === false && u.connectionTested === false
    && u.execution === 'DISABLED')
  && r.execution === 'DISABLED'
  && m.K_CENSUS_WIRING_CAN_EXECUTE === false);
check('default recount keeps dispatcher/guard UNKNOWN (null)',
  m.K_CENSUS_WIRING_RECOUNT.dispatcher === null
  && m.K_CENSUS_WIRING_RECOUNT.guard === null
  && m.K_CENSUS_WIRING_RECOUNT.unwired
    .every((u) => u.inDispatcher === null
      && u.inGuardTiers === null)
  && m.kCensusWiringProblems().length === 0);
const src = readFileSync(
  `${root}src/k-census-wiring-20270101.ts`, 'utf8');
check('module fetches nothing, reads no env, no LIVE claim',
  !/\bfetch\(|process\.env|import\.meta\.env/.test(src));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

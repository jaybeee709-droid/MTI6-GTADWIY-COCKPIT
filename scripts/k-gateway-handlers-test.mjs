/* K gateway handlers: design contract only. NO live fetch —
 * every payload below is a local fixture; the module itself
 * must contain no fetch/env/key access. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORKTREE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0; let failed = 0;
const check = (name, ok) => {
  if (ok) { passed += 1; console.log(`PASS ${name}`); }
  else { failed += 1; console.log(`FAIL ${name}`); }
};

async function loadModule() {
  const entry = path.join(WORKTREE, 'src/k-gateway-handlers.ts');
  const esbuild = path.join(WORKTREE, 'node_modules/.bin/esbuild');
  if (!existsSync(esbuild)) return import(pathToFileURL(entry).href);
  const out = path.join(
    mkdtempSync(path.join(tmpdir(), 'k-gateway-')), 'handlers.mjs');
  execFileSync(esbuild, [entry, '--bundle', '--format=esm',
    '--platform=node', `--outfile=${out}`]);
  return import(pathToFileURL(out).href);
}

const M = await loadModule();
const H = M.K_GATEWAY_HANDLERS;
const byAction = Object.fromEntries(H.map((h) => [h.action, h]));
const url = (action, params) => {
  const r = M.buildKRequest(action, params);
  return r.ok ? r.request.url : `ERR:${r.error}:${r.detail}`;
};

check('15 legs / 14 providers, counts honest (0 live, DISABLED)',
  H.length === 15 && M.K_GATEWAY_COUNT === 15
  && M.K_GATEWAY_COUNTS.providers === 14
  && M.K_GATEWAY_COUNTS.readOnly === 13
  && M.K_GATEWAY_COUNTS.quoteOnly === 2
  && M.K_GATEWAY_COUNTS.liveClaims === 0
  && M.K_GATEWAY_COUNTS.starRoutingAuthorized === 0
  && M.K_GATEWAY_COUNTS.execution === 'DISABLED'
  && M.K_CAN_EXECUTE === false);
check('exact leg set (RSS = feed + parse)',
  ['worldbank.indicator', 'unesco.indicator', 'who.indicator',
    'cdc.dataset', 'gdelt.articles', 'panoramax.search',
    'overture.catalog', 'copernicus.stac', 'digitraffic.trains',
    'wikivoyage.search', 'celestrak.group', 'dexscreener.search',
    'geckoterminal.trending', 'rss.feed', 'rss.parse']
    .every((a) => byAction[a]));
check('all keyless CONFIGURED_UNTESTED, probe owed, fallback NO_DATA',
  H.every((h) => h.auth === 'KEYLESS'
    && h.state === 'CONFIGURED_UNTESTED'
    && h.execution === 'DISABLED' && /probe owed/i.test(h.probeOwed)
    && /NO_DATA/.test(h.fallback[h.fallback.length - 1])
    && h.attribution && h.licence && h.truth));
check('validator clean; catches promotion/dup/quote-only drift', (() => {
  const bad = H.map((h) => ({ ...h, fallback: [...h.fallback] }));
  bad[0].state = 'LIVE_VERIFIED';
  bad[1].action = bad[0].action;
  bad[11].accessMode = 'READ_ONLY';
  return M.kGatewayProblems().length === 0
    && M.kGatewayProblems(bad).length >= 3;
})());

/* request builders: exact hosts, clamping, rejection */
check('worldbank url + per_page clamp',
  url('worldbank.indicator',
    { country: 'us', indicator: 'NY.GDP.MKTP.CD', perPage: 9999 })
  === 'https://api.worldbank.org/v2/country/US/indicator/'
    + 'NY.GDP.MKTP.CD?format=json&per_page=100');
check('unesco/who urls (OData filter encoded)',
  url('unesco.indicator', { indicator: 'CR.1', geoUnit: 'USA' })
    .startsWith('https://api.uis.unesco.org/api/public/data/indicators?')
  && url('who.indicator', { indicator: 'WHOSIS_000001', country: 'USA' })
    === 'https://ghoapi.azureedge.net/api/WHOSIS_000001'
      + '?$filter=SpatialDimension%20eq%20\'USA\'');
check('cdc fail-closed: no allowlist = denied, allowlisted = url',
  M.buildKRequest('cdc.dataset', { dataset: 'abcd-1234' }).error
    === 'NOT_ALLOWLISTED'
  && url('cdc.dataset',
    { dataset: 'abcd-1234', limit: 5, allowlist: ['abcd-1234'] })
    === 'https://data.cdc.gov/resource/abcd-1234.json?$limit=5'
  && M.buildKRequest('cdc.dataset',
    { dataset: '../etc', allowlist: ['../etc'] }).error === 'BAD_PARAMS');
check('gdelt/panoramax urls, bbox + records clamped/validated',
  url('gdelt.articles', { query: 'Bronx', maxRecords: 999 })
    .includes('maxrecords=50')
  && url('panoramax.search', { bbox: [-74, 40, -73, 41], limit: 5 })
    === 'https://api.panoramax.xyz/api/search?bbox=-74,40,-73,41&limit=5'
  && M.buildKRequest('panoramax.search', { bbox: [10, 50, 5, 60] })
    .error === 'BAD_PARAMS'
  && M.buildKRequest('panoramax.search', { bbox: [0, 0, 999, 10] })
    .error === 'BAD_PARAMS');
check('overture catalog + copernicus STAC POST body',
  url('overture.catalog', {})
    === 'https://stac.overturemaps.org/catalog.json'
  && (() => {
    const r = M.buildKRequest('copernicus.stac',
      { collection: 'sentinel-2-l2a', bbox: [0, 50, 1, 51], limit: 3 });
    return r.ok && r.request.method === 'POST'
      && r.request.url === 'https://stac.dataspace.copernicus.eu/v1/search'
      && JSON.parse(r.request.body).collections[0] === 'sentinel-2-l2a';
  })());
check('digitraffic header + wikivoyage/celestrak urls',
  (() => {
    const r = M.buildKRequest('digitraffic.trains', { station: 'HKI' });
    return r.ok && r.request.headers['Digitraffic-User'] === 'MTI6-gateway'
      && r.request.url.endsWith('/live-trains/station/HKI');
  })()
  && url('wikivoyage.search', { query: 'Bronx', limit: 5 })
    .startsWith('https://en.wikivoyage.org/w/api.php?action=query')
  && url('celestrak.group', { group: 'stations' })
    === 'https://celestrak.org/NORAD/elements/gp.php'
      + '?GROUP=stations&FORMAT=json');
check('dex legs QUOTE_ONLY urls; injection-ish params rejected',
  byAction['dexscreener.search'].accessMode === 'QUOTE_ONLY'
  && byAction['geckoterminal.trending'].accessMode === 'QUOTE_ONLY'
  && url('dexscreener.search', { query: 'ETH' })
    .startsWith('https://api.dexscreener.com/latest/dex/search?q=ETH')
  && url('geckoterminal.trending', { network: 'base' })
    .includes('/networks/base/trending_pools')
  && M.buildKRequest('geckoterminal.trending',
    { network: '../admin' }).error === 'BAD_PARAMS'
  && M.buildKRequest('gdelt.articles', { query: '<script>' })
    .error === 'BAD_PARAMS'
  && M.buildKRequest('nope.leg', {}).error === 'UNKNOWN_ACTION');
check('every built url host matches spec upstreamHost', (() => {
  const samples = {
    'worldbank.indicator': { country: 'US', indicator: 'SP.POP.TOTL' },
    'unesco.indicator': { indicator: 'CR.1' },
    'who.indicator': { indicator: 'WHOSIS_000001' },
    'cdc.dataset': { dataset: 'abcd-1234', allowlist: ['abcd-1234'] },
    'gdelt.articles': { query: 'world' },
    'panoramax.search': { bbox: [0, 0, 1, 1] },
    'overture.catalog': {},
    'copernicus.stac': { collection: 'sentinel-2-l2a', bbox: [0, 0, 1, 1] },
    'digitraffic.trains': { station: 'HKI' },
    'wikivoyage.search': { query: 'Bronx' },
    'celestrak.group': { group: 'stations' },
    'dexscreener.search': { query: 'ETH' },
    'geckoterminal.trending': { network: 'base' },
  };
  return Object.entries(samples).every(([a, p]) => {
    const r = M.buildKRequest(a, p);
    return r.ok && new URL(r.request.url).hostname
      === byAction[a].upstreamHost
      && r.request.timeoutMs > 0 && r.request.cacheTtlSec > 0;
  });
})());

/* RSS legs */
const feeds = [{ id: 'fixture', publisher: 'Fixture News',
  url: 'https://example.com/feed.xml' }];
check('rss.feed allowlist-only, public https, no credentials/SSRF',
  url('rss.feed', { feedId: 'fixture', allowlist: feeds })
    === 'https://example.com/feed.xml'
  && M.buildKRequest('rss.feed', { feedId: 'x', allowlist: feeds })
    .error === 'NOT_ALLOWLISTED'
  && M.buildKRequest('rss.feed', { feedId: 'a', allowlist:
    [{ id: 'a', publisher: 'x', url: 'http://127.0.0.1/admin' }] })
    .error === 'NOT_ALLOWLISTED'
  && M.buildKRequest('rss.feed', { feedId: 'a', allowlist:
    [{ id: 'a', publisher: 'x', url: 'https://user:pw@example.com/f' }] })
    .error === 'NOT_ALLOWLISTED'
  && M.buildKRequest('rss.parse', {}).error === 'BAD_PARAMS');
check('rss.parse RSS+Atom fixtures, entities/CDATA, https links only',
  (() => {
    const xml = '<rss><channel>'
      + '<item><title><![CDATA[A &amp; B]]></title>'
      + '<link>https://example.com/1</link>'
      + '<pubDate>Wed, 30 Dec 2026 00:00:00 GMT</pubDate></item>'
      + '<item><title>Two &lt;Three&gt;</title>'
      + '<link>javascript:alert(1)</link></item>'
      + '</channel></rss>';
    const items = M.parseRssItems(xml);
    const atom = M.parseRssItems('<feed><entry><title>E</title>'
      + '<link href="https://example.com/e"/>'
      + '<updated>2026-12-30T00:00:00Z</updated></entry></feed>');
    return items.length === 2 && items[0].title === 'A & B'
      && items[0].link === 'https://example.com/1'
      && items[1].title === 'Two <Three>' && items[1].link === null
      && atom.length === 1 && atom[0].link === 'https://example.com/e'
      && M.parseRssItems(null).length === 0
      && M.parseRssItems(xml, 1).length === 1;
  })());

/* normalization fixtures (no network) */
check('normalize shapes: WB tuple, WHO value, GDELT, STAC, DEX',
  M.normalizeKResponse('worldbank.indicator',
    [{ page: 1 }, [{ value: null }, { value: 3 }]]).rowCount === 2
  && M.normalizeKResponse('worldbank.indicator',
    [{ page: 1 }, null]).state === 'NO_DATA'
  && M.normalizeKResponse('who.indicator', { value: [{}, {}] })
    .rowCount === 2
  && M.normalizeKResponse('gdelt.articles', { articles: [{}] })
    .state === 'OK'
  && M.normalizeKResponse('copernicus.stac', { features: [{}] })
    .rowCount === 1
  && M.normalizeKResponse('dexscreener.search', { pairs: null })
    .state === 'NO_DATA'
  && M.normalizeKResponse('geckoterminal.trending', { data: [{}] })
    .rowCount === 1
  && M.normalizeKResponse('wikivoyage.search',
    { query: { search: [{}] } }).rowCount === 1);
check('normalize caps rows, bad shape = UPSTREAM_ERROR, nulls kept',
  (() => {
    const many = M.normalizeKResponse('celestrak.group',
      Array.from({ length: 250 }, (_, i) => ({ i })));
    const wb = M.normalizeKResponse('worldbank.indicator',
      [{}, [{ value: null }]]);
    return many.rowCount === 100 && many.truncated === true
      && wb.rows[0].value === null
      && M.normalizeKResponse('who.indicator', { nope: 1 }).state
        === 'UPSTREAM_ERROR'
      && M.normalizeKResponse('rss.feed', {}).state === 'UPSTREAM_ERROR';
  })());
check('error mapping: 429 hard stop, 404 NO_DATA, 5xx no retry',
  M.kUpstreamError(429).hardStop === true
  && M.kUpstreamError(429).retry === false
  && M.kUpstreamError(404).state === 'NO_DATA'
  && M.kUpstreamError(502).state === 'UPSTREAM_ERROR'
  && M.kUpstreamError(502).retry === false);

const src = readFileSync(
  path.join(WORKTREE, 'src/k-gateway-handlers.ts'), 'utf8');
check('no fetch/env/key/execution surface in module',
  !/fetch\(|XMLHttpRequest|process\.env|import\.meta\.env/.test(src)
  && !/(api[_-]?key|authorization)\s*[:=]/i.test(src)
  && !H.some((h) => /deepseek/i.test(h.action + h.provider)));

console.log(`\nK gateway handlers: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

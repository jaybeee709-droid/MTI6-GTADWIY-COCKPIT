/* 20 keyless legs fixture tests, zero network. */
import assert from 'node:assert';
import { KEYLESS20270101_ACTIONS, handleKeyless20270101Leg, parseRssItems, keyless20270101CanExecute } from '../netlify/functions/mti6-proxy-keyless20270101.mjs';
let pass = 0; const t = async (name, fn) => { await fn(); pass++; console.log('ok', name); };
const unwrap = async (r) => ({ status: r.status, body: await r.json() });
const jsonRes = (data, status = 200) => async () => ({ ok: status < 300, status, text: async () => JSON.stringify(data), arrayBuffer: async () => new Uint8Array() });
await t('20 actions, execution disabled', () => { assert.equal(KEYLESS20270101_ACTIONS.length, 20); assert.equal(keyless20270101CanExecute(), false); });
await t('worldbank fixture rows null preserved', async () => {
  const r = await unwrap(await handleKeyless20270101Leg('worldbank.indicator', { country: 'US', indicator: 'SP.POP.TOTL' },
    jsonRes([{ page: 1 }, [{ value: null, date: '2024' }, { value: 0, date: '2023' }]])));
  assert.equal(r.status, 200); assert.equal(r.body.data.rows[0].value, null); assert.equal(r.body.data.rows[1].value, 0);
  assert.equal(r.body.data.connection, 'CONFIGURED_UNTESTED'); assert.ok(!/LIVE/.test(r.body.data.freshness) || /NOT_LIVE/.test(r.body.data.freshness));
});
await t('bad params zero upstream', async () => {
  let calls = 0; const f = async () => { calls++; throw new Error('no'); };
  const r = await unwrap(await handleKeyless20270101Leg('worldbank.indicator', { country: 'USA!', indicator: 'x' }, f));
  assert.equal(r.status, 400); assert.equal(calls, 0);
});
await t('429 hard stop one call', async () => {
  let calls = 0; const f = async () => { calls++; return { ok: false, status: 429, text: async () => '' }; };
  const r = await unwrap(await handleKeyless20270101Leg('coinmarketcap.keyless', {}, f));
  assert.equal(calls, 1); assert.equal(r.body.error.code, 'RATE_LIMITED');
});
await t('cdc/rss fail closed empty allowlist', async () => {
  let calls = 0; const f = async () => { calls++; throw new Error('no'); };
  assert.equal((await handleKeyless20270101Leg('cdc.dataset', { dataset: 'abcd-1234' }, f)).status, 403);
  assert.equal((await handleKeyless20270101Leg('rss.feed', { feed: 'x', allowlist: ['https://evil.example'] }, f)).status, 400);
  assert.equal(calls, 0);
});
await t('rss parse strips markup, drops non-https', () => {
  const items = parseRssItems('<rss><item><title><b>Hi</b></title><link>http://x.example/a</link></item><item><title>Yo</title><link>https://x.example/b</link></item></rss>');
  assert.equal(items[0].title, 'Hi'); assert.equal(items[0].link, null); assert.equal(items[1].link, 'https://x.example/b');
});
await t('orcapot verdict only no list', async () => {
  const f = async () => ({ ok: true, status: 200, text: async () => '1.2.3.4\n5.6.7.8\n' });
  const r = await unwrap(await handleKeyless20270101Leg('orcapot.aibot', { ip: '1.2.3.4' }, f));
  assert.equal(r.body.data.rows[0].verdict, 'LISTED_ALERT_ONLY');
  assert.ok(!JSON.stringify(r.body).includes('5.6.7.8'));
});
await t('sofia binary entity count no positions', async () => {
  const bytes = new Uint8Array([0x12, 0x02, 0x08, 0x01, 0x12, 0x02, 0x08, 0x02]);
  const f = async () => ({ ok: true, status: 200, arrayBuffer: async () => bytes.buffer, text: async () => '' });
  const r = await unwrap(await handleKeyless20270101Leg('sofia.gtfs', {}, f));
  assert.equal(r.body.data.rows[0].entityCount, 2); assert.equal(r.body.data.rows[0].positionsDecoded, false);
});
/* Lane J 2027-01-01 Lane A shape-gap fixtures (zero network;
 * dated upstream recheck owed, no LIVE claim). */
const capRes = (data, seen) => async (url) => { seen.url = String(url);
  return { ok: true, status: 200, text: async () => JSON.stringify(data) }; };
await t('who SpatialDim filter (not SpatialDimension), OData value[] rows', async () => {
  const seen = {};
  const r = await unwrap(await handleKeyless20270101Leg('who.indicator',
    { indicator: 'WHOSIS_000001', country: 'USA' },
    capRes({ value: [{ SpatialDim: 'USA', TimeDim: 2021, NumericValue: null },
      { SpatialDim: 'USA', TimeDim: 2020, NumericValue: 0 }] }, seen)));
  assert.ok(seen.url.includes("$filter=SpatialDim%20eq%20'USA'"), seen.url);
  assert.ok(!seen.url.includes('SpatialDimension'), seen.url);
  assert.equal(r.body.data.count, 2);
  assert.equal(r.body.data.rows[0].NumericValue, null);
  assert.equal(r.body.data.rows[1].NumericValue, 0);
  assert.ok(/dated recheck owed/.test(r.body.data.probeStatus));
});
await t('unesco records[] rows (Lane A: was 1 empty row)', async () => {
  const r = await unwrap(await handleKeyless20270101Leg('unesco.indicator',
    { indicator: 'CR.1', geoUnit: 'USA' },
    jsonRes({ hints: [], records: [{ indicatorId: 'CR.1', geoUnit: 'USA', year: 2022, value: null },
      { indicatorId: 'CR.1', geoUnit: 'USA', year: 2021, value: 0 }], indicatorMetadata: [] })));
  assert.equal(r.body.data.count, 2);
  assert.equal(r.body.data.rows[0].value, null);
  assert.equal(r.body.data.rows[1].value, 0);
  assert.equal(r.body.data.rows[0].geoUnit, 'USA');
});
await t('wikivoyage query.search[] rows (was {batchcomplete} only)', async () => {
  const r = await unwrap(await handleKeyless20270101Leg('wikivoyage.search',
    { query: 'Bronx', limit: 5 },
    jsonRes({ batchcomplete: '', continue: { sroffset: 5 },
      query: { searchinfo: { totalhits: 2 }, search: [
        { ns: 0, title: 'Bronx', pageid: 123, snippet: null },
        { ns: 0, title: 'South Bronx', pageid: 124, snippet: 'x' }] } })));
  assert.equal(r.body.data.count, 2);
  assert.equal(r.body.data.rows[0].title, 'Bronx');
  assert.equal(r.body.data.rows[0].snippet, null);
  assert.ok(!('batchcomplete' in r.body.data.rows[0]));
  const empty = await unwrap(await handleKeyless20270101Leg('wikivoyage.search',
    { query: 'zzzz', limit: 5 }, jsonRes({ batchcomplete: '', query: { search: [] } })));
  assert.equal(empty.body.data.state, 'NO_DATA'); assert.equal(empty.body.data.count, 0);
  const badShape = await handleKeyless20270101Leg('wikivoyage.search',
    { query: 'Bronx', limit: 5 }, jsonRes({ batchcomplete: '' }));
  assert.equal(badShape.status, 502);
});
await t('panoramax nested properties/geometry flattened, licence kept', async () => {
  const r = await unwrap(await handleKeyless20270101Leg('panoramax.search',
    { bbox: '2.35,48.85,2.36,48.86', limit: 5 },
    jsonRes({ features: [{ id: 'pic1', type: 'Feature', collection: 'col1', stac_version: '1.0.0',
      geometry: { type: 'Point', coordinates: [2.3522, 48.8566] },
      properties: { datetime: '2026-01-01T00:00:00Z', license: 'CC-BY-SA-4.0', 'geovisio:producer': null },
      assets: { hd: { href: 'https://example.invalid/hd.jpg' } },
      links: [{ rel: 'self', href: 'https://example.invalid/' }] }], links: [] })));
  const row = r.body.data.rows[0];
  assert.equal(r.body.data.count, 1);
  assert.equal(row.id, 'pic1');
  assert.equal(row['properties.license'], 'CC-BY-SA-4.0');
  assert.equal(row['properties.datetime'], '2026-01-01T00:00:00Z');
  assert.equal(row['properties.geovisio:producer'], null);
  assert.equal(row['geometry.coordinates.0'], 2.3522);
  assert.equal(row['geometry.coordinates.1'], 48.8566);
  assert.ok(Object.keys(row).length <= 56);
});
await t('geckoterminal nested attributes/relationships flattened, bounded', async () => {
  const attrs = { name: 'WETH / USDC', address: '0xabc', base_token_price_usd: '3000.5',
    reserve_in_usd: '123456.7', fdv_usd: null, market_cap_usd: '0',
    price_change_percentage: { h1: '0.1', h24: '-2.5' },
    volume_usd: { h24: '999.9' }, transactions: { h24: { buys: 10, sells: 0 } } };
  for (let i = 0; i < 40; i++) attrs['junk' + i] = 'x'.repeat(400);
  const r = await unwrap(await handleKeyless20270101Leg('geckoterminal.trending',
    { network: 'base' },
    jsonRes({ data: [{ id: 'base_0xabc', type: 'pool', attributes: attrs,
      relationships: { base_token: { data: { id: 'base_0xdef', type: 'token' } },
        dex: { data: { id: 'uniswap-v3-base', type: 'dex' } } } }] })));
  const row = r.body.data.rows[0];
  assert.equal(row.id, 'base_0xabc');
  assert.equal(row['attributes.name'], 'WETH / USDC');
  assert.equal(row['attributes.reserve_in_usd'], '123456.7');
  assert.equal(row['attributes.fdv_usd'], null);
  assert.equal(row['attributes.market_cap_usd'], '0');
  assert.equal(row['attributes.price_change_percentage.h24'], '-2.5');
  assert.equal(row['attributes.volume_usd.h24'], '999.9');
  assert.equal(row['attributes.transactions.h24.sells'], 0);
  assert.equal(row['relationships.base_token.data.id'], 'base_0xdef');
  assert.ok(Object.keys(row).length <= 56, String(Object.keys(row).length));
  assert.ok(Object.values(row).every((v) => typeof v !== 'string' || v.length <= 300));
});
console.log(`keyless20270101-legs: ${pass} pass, 0 fail`);

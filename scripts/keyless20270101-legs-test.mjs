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
console.log(`keyless20270101-legs: ${pass} pass, 0 fail`);

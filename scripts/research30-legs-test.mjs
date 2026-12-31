/* Research Dec 30 lane A: fixture-only (no network, Node
 * type-stripping imports the registry .ts). All 6 actions,
 * absent=null (reported 0 stays 0), REFERENCE/DAILY +
 * attribution link, aggregator simulated/stale surfacing,
 * licensed-subset-only env streams, historical-only floods,
 * link-out headlines, warn-tier phish verdict, catalog-faded
 * Noozra/OAIO/zachlagden, 429/402 hard stop, validation
 * before upstream, CONFIGURED_UNTESTED, execution off. */
import { handleResearch30Leg, RESEARCH30_ACTIONS,
  ENVSTREAMS_LICENSED_SOURCES, research30CanExecute }
  from '../netlify/functions/mti6-proxy-research30.mjs';
import * as reg from '../src/research30-legs.ts';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const resp = (status, body, isText = false) => ({ ok: status >= 200 && status < 300, status,
  headers: { get: () => null },
  json: async () => body, text: async () => isText ? body : JSON.stringify(body) });
function fixture(status, body, isText = false) { const calls = [];
  const fn = async (url, init) => { calls.push({ url, init }); return resp(status, body, isText); };
  fn.calls = calls; return fn; }
const body = async (r) => r.json();

{ const f = fixture(200, { result: 'success', base_code: 'USD', date: '2026-12-30',
    time_last_update_utc: 'Wed, 30 Dec 2026 15:00:00 GMT',
    time_next_update_utc: 'Thu, 31 Dec 2026 15:00:00 GMT',
    attribution: 'Exchange rates by AllRatesToday — https://allratestoday.com',
    rates: { USD: 1, EUR: 0.89, GBP: null, JPY: 157.87 } });
  const b = await body(await handleResearch30Leg('allratestoday.ecb', {}, f));
  check('allratestoday REFERENCE_DAILY, attribution link required, absent rate null never 0, 1/min noted',
    b.data.cadence === 'REFERENCE_DAILY_NOT_LIVE' && b.data.attributionRequired === true
    && b.data.attributionUrl === 'https://allratestoday.com' && b.data.rateDate === '2026-12-30'
    && b.data.rows.find((r) => r.code === 'GBP').rate === null
    && b.data.rows.find((r) => r.code === 'USD').rate === 1
    && /1 request\/minute/.test(b.data.rateLimit)
    && f.calls[0].url === 'https://allratestoday.com/api/open/latest/USD');
  const badF = fixture(200, {});
  const bad = await handleResearch30Leg('allratestoday.ecb', { base: 'US' }, badF);
  check('allratestoday bad base refused before upstream', bad.status === 400 && badF.calls.length === 0); }

{ const f = fixture(200, { source_kind: 'simulated', status: 'degraded',
    observed_at: '2026-12-30T00:00:00Z', generated_at: '2026-12-30T01:00:00Z',
    fallback_reason: 'upstream down', points: [{ lat: 1, sst_c: 0 }, { lat: 2 }] });
  const b = await body(await handleResearch30Leg('pocketworld.earth', { kind: 'sst', limit: 1 }, f));
  check('pocketworld simulated surfaced never LIVE, reported 0 kept, bounded rows',
    b.data.freshness === 'SIMULATED' && b.data.simulated === true && b.data.sourceKind === 'simulated'
    && b.data.count === 1 && b.data.rows[0].sst_c === 0 && b.data.reportedTotal === 2
    && !/blanket/i.test(b.data.freshness)
    && f.calls[0].url === 'https://pocketworld.org/api/sst');
  const g = fixture(200, { items: [{ id: 'q1', magnitude: 5.1 }] });
  const gb = await body(await handleResearch30Leg('pocketworld.earth', { kind: 'quakes' }, g));
  check('pocketworld no freshness proof = UNKNOWN_FRESHNESS, simulated/stale null',
    gb.data.freshness === 'UNKNOWN_FRESHNESS' && gb.data.simulated === null && gb.data.stale === null);
  const badF = fixture(200, {});
  const bad = await handleResearch30Leg('pocketworld.earth', { kind: 'webcams' }, badF);
  check('pocketworld Windy webcam kind refused before upstream',
    bad.status === 400 && badF.calls.length === 0); }

{ const f = fixture(200, {
    caltrans: { operator: 'California DOT', streams: 1675 },
    iowa_dot: { operator: 'Iowa DOT', streams: 543 },
    mdsha: { operator: 'Maryland SHA', streams: 404 },
    vegvesen_video: { operator: 'Statens vegvesen', streams: 106 },
    tdx_city_cctv: { operator: 'Keelung City', streams: 63 },
    vdot: { operator: 'Virginia DOT', streams: 1174 },
    mndot: { operator: 'Minnesota DOT', streams: 973 } });
  const b = await body(await handleResearch30Leg('envstreams.licensed', {}, f));
  check('envstreams exactly 5 licensed sources, 19-style unlicensed excluded, no rebroadcast claim',
    b.data.count === 5 && b.data.excludedUnlicensed === 2
    && b.data.rows.every((r) => ENVSTREAMS_LICENSED_SOURCES.includes(r.id))
    && !JSON.stringify(b.data.rows).includes('vdot')
    && /live-footage rebroadcast/.test(b.data.licence)
    && f.calls[0].url.endsWith('/Live-Environment-Streams/main/sources.json')); }

{ const f = fixture(200, { totals: { reports: 31, floods: 4, flash_floods: 27, episodes: 20, start_dates: 20 },
    months: [{ month: 6, reports: 5 }], years: [{ year: 2020, reports: 3 }],
    events: [{ event_id: 1, start_date: '2020-06-01' }, { event_id: 2, start_date: '2021-01-01' }] });
  const b = await body(await handleResearch30Leg('dryscout.flood', { area: 'TX-085', limit: 1 }, f));
  check('dryscout historical 2016-2025, CC BY + NOAA cite, totals kept separate, bounded events',
    b.data.coverage === 'HISTORICAL_2016_2025_NOT_LIVE' && b.data.totals.reports === 31
    && b.data.count === 1 && b.data.reportedTotal === 2 && /CC BY 4.0/.test(b.data.licence)
    && /NOAA\/NCEI/.test(b.data.attribution) && /NOT live alerts/.test(b.data.note)
    && f.calls[0].url === 'https://waterdamagerestorationplanotexas.com/api/v1/areas/TX-085.json');
  const badF = fixture(200, {});
  const bad = await handleResearch30Leg('dryscout.flood', { state: 'TX', area: 'TX-085' }, badF);
  check('dryscout state+area together refused before upstream', bad.status === 400 && badF.calls.length === 0); }

{ const f = fixture(200, { object: 'news_list', count: 2, items: [
      { headline: 'Chipmakers report record demand', url: 'https://example.com/story',
        source: 'bbc', source_name: 'BBC News', published_at: '2026-12-30T08:30:00Z',
        snippet: 'Short summary.', category: 'technology', language: 'en', image: 'https://example.com/i.jpg' },
      { headline: 'Insecure link dropped', url: 'http://example.com/x', source: 'x' }],
    attribution: { text: 'News via AlterLab', url: 'https://alterlab.io/news-api', required: true },
    next_action: { type: 'scrape', endpoint: 'POST /api/v1/scrape' } });
  const b = await body(await handleResearch30Leg('alterlab.headlines', { category: 'technology', limit: 10 }, f));
  check('alterlab link-out only, http dropped, attribution required, scrape next_action not surfaced',
    b.data.count === 1 && b.data.rows[0].url === 'https://example.com/story'
    && b.data.attributionRequired === true && !('image' in b.data.rows[0])
    && !JSON.stringify(b.data).includes('next_action') && !JSON.stringify(b.data).includes('/api/v1/scrape')
    && f.calls[0].url.startsWith('https://api.alterlab.io/api/v1/news?')); }

{ const f = fixture(200, 'evil-phish.example\nwww.bad-wallet.example\n0.0.0.0 hosts-style.example\n', true);
  const b = await body(await handleResearch30Leg('phishfeed.check', { domain: 'Bad-Wallet.example', slice: 'crypto' }, f));
  check('phishfeed www listed warn, corroborating-only authority, defensive-use licence',
    b.data.verdict === 'LISTED_WARN' && b.data.wwwListed === true && b.data.listedTotal === 3
    && b.data.authority === 'CORROBORATING_WARN_ONLY_NEVER_SOLE_BLOCK'
    && /defensive use/.test(b.data.licence)
    && f.calls[0].url === 'https://feed.risingsunsolutions.com/phishfeed_crypto.hosts');
  const g = fixture(200, 'evil-phish.example\n', true);
  const gb = await body(await handleResearch30Leg('phishfeed.check', { domain: 'clean-example.org' }, g));
  check('phishfeed not-listed never claims safe',
    gb.data.verdict === 'NOT_LISTED' && /never proof/.test(gb.data.note)); }

/* hard stops + validation + unknown action */
{ const f = fixture(429, {});
  const r = await handleResearch30Leg('allratestoday.ecb', {}, f);
  check('429 hard stop, exactly one call, no fallback hop',
    r.status === 429 && f.calls.length === 1 && /hard stop/.test(JSON.stringify(await body(r))));
  const q = fixture(402, {});
  const qr = await handleResearch30Leg('alterlab.headlines', {}, q);
  check('402 quota hard stop, one call', qr.status === 402 && q.calls.length === 1);
  const badF = fixture(200, '');
  const bad = await handleResearch30Leg('phishfeed.check', { domain: 'https://evil.example/path' }, badF);
  check('scheme/path domain refused before upstream', bad.status === 400 && badF.calls.length === 0);
  check('unknown action returns null for integrator dispatch fallthrough',
    await handleResearch30Leg('nope.nope', {}, fixture(200, {})) === null);
  for (const a of ['noozra.headlines', 'oaio.sentiment', 'zachlagden.check']) {
    check(`catalog-only ${a} has no handler`, await handleResearch30Leg(a, {}, fixture(200, {})) === null);
  } }

/* registry + catalog honesty */
{ const counts = reg.research30Counts();
  check('6 actions match registry, problems empty, cannot execute, counts derived sum',
    RESEARCH30_ACTIONS.length === 6
    && reg.RESEARCH30_LEGS.map((l) => l.action).join() === RESEARCH30_ACTIONS.join()
    && reg.research30Problems().length === 0
    && reg.RESEARCH30_CAN_EXECUTE === false && research30CanExecute() === false
    && reg.RESEARCH30_LEGS.every((l) => l.state === 'CONFIGURED_UNTESTED' && l.auth === 'KEYLESS' && l.fallback)
    && counts.wiredConfiguredUntested + counts.catalogFaded === counts.total,
    JSON.stringify(counts));
  const ids = reg.RESEARCH30_CATALOG.map((c) => c.id);
  check('catalog faded: noozra key+card, oaio licence UNKNOWN, zachlagden mixed/size, windy skipped, 19 unlicensed',
    ['noozra-headlines', 'oaio-sentiment', 'zachlagden-malicious',
     'pocketworld-windy-webcams', 'envstreams-unlicensed-19'].every((id) => ids.includes(id))
    && reg.RESEARCH30_CATALOG.every((c) => c.faded && c.inert && c.canExecute === false
      && c.flags.includes('NOT_WIRED'))
    && reg.RESEARCH30_LICENSED_ENV_SOURCES.length === 5
    && reg.RESEARCH30_LICENSED_ENV_SOURCES.join() === ENVSTREAMS_LICENSED_SOURCES.join()); }
console.log(`\nresearch30-legs: ${pass}/${pass + fail} passed`);
if (fail) process.exit(1);

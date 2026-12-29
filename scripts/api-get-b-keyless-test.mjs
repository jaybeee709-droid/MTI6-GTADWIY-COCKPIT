/* API get lane B keyless legs: fixture-only (no network).
 * Normalization, absent=null (reported 0 stays 0), per-item
 * licence/rights, attribution, 429 hard stop (one call, no
 * fallback hop), validation before upstream, wiring pins,
 * dated CONNECTION_TESTED (6) / UPSTREAM_ERROR 502 (commons,
 * loc) honesty, skipped duplicates/key-required/
 * deferred named, execution disabled. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import { handleKeylessGetBLeg, KEYLESS_GET_B_ACTIONS, keylessGetBCanExecute }
  from '../netlify/functions/mti6-proxy-keyless-getb.mjs';

let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const resp = (status, body) => ({
  ok: status >= 200 && status < 300, status,
  headers: { get: () => null }, json: async () => body,
});
function fixture(status, body) {
  const calls = [];
  const fn = async (url, init) => { calls.push({ url, init }); return resp(status, body); };
  fn.calls = calls; return fn;
}
const body = async (r) => r.json();

/* Commons / Openverse: per-file/work licence, HTML stripped */
{
  const f = fixture(200, { query: { searchinfo: { totalhits: 42 }, pages: [
    { title: 'File:Bridge.jpg', imageinfo: [{ url: 'https://upload.wikimedia.org/b.jpg',
      thumburl: 'https://upload.wikimedia.org/thumb/b.jpg', descriptionurl: 'https://commons.wikimedia.org/wiki/File:Bridge.jpg',
      width: 4000, height: null, mime: 'image/jpeg',
      extmetadata: { LicenseShortName: { value: 'CC BY-SA 4.0' },
        LicenseUrl: { value: 'https://creativecommons.org/licenses/by-sa/4.0' },
        Artist: { value: '<a href="//commons.wikimedia.org/wiki/User:X">Jane Doe</a>' } } }] },
    { title: 'File:Unknown.jpg', imageinfo: [{}] },
  ] } });
  const b = await body(await handleKeylessGetBLeg('commons.search', { query: 'bridge' }, f));
  check('commons licence/artist carried, absent height/licence null; later success CONFIGURED_UNTESTED with upstreamErrorAt 2026-12-27, not retro-tested',
    b.data.connection === 'CONFIGURED_UNTESTED' && b.data.upstreamErrorAt === '2026-12-27'
    && b.data.execution === 'DISABLED'
    && b.data.reportedTotal === 42 && b.data.rows[0].licence === 'CC BY-SA 4.0'
    && b.data.rows[0].artist === 'Jane Doe' && b.data.rows[0].height === null
    && b.data.rows[1].licence === null && b.data.licence === null
    && f.calls[0].url.includes('gsrnamespace=6'));
  const g = fixture(200, { result_count: 7, results: [{ id: 'i1', title: 'Cat',
    creator: 'Ann', license: 'by', license_version: '2.0',
    license_url: 'https://creativecommons.org/licenses/by/2.0/',
    attribution: '"Cat" by Ann is licensed under CC BY 2.0.',
    foreign_landing_url: 'https://example.org/cat', url: 'https://example.org/cat.jpg',
    width: null, height: 600 }] });
  const ob = await body(await handleKeylessGetBLeg('openverse.images',
    { query: 'cat', licenseType: 'commercial' }, g));
  check('openverse attribution/licence carried, width null, anon page cap in URL, CONNECTION_TESTED dated',
    ob.data.connection === 'CONNECTION_TESTED' && ob.data.connectionTested === '2026-12-27'
    && ob.data.rows[0].attribution.includes('CC BY 2.0') && ob.data.rows[0].width === null
    && g.calls[0].url.includes('license_type=commercial')
    && /does not verify/.test(ob.data.note));
  const badF = fixture(200, {});
  const bad = await handleKeylessGetBLeg('openverse.images', { query: 'cat', limit: 21 }, badF);
  check('openverse limit>20 refused before upstream', bad.status === 400 && badF.calls.length === 0);
}
/* openFDA / LOC */
{
  const f = fixture(200, { meta: { last_updated: '2026-12-20',
    disclaimer: 'Do not rely on openFDA to make decisions regarding medical care.',
    results: { total: 99 } },
    results: [{ recall_number: 'D-1', product_description: 'Widget',
      reason_for_recall: 'Labeling', classification: 'Class II', status: 'Ongoing',
      report_date: '20261217', city: null, state: 'NY', country: 'US' }] });
  const b = await body(await handleKeylessGetBLeg('openfda.enforcement', { limit: 5 }, f));
  check('openfda total/disclaimer flag, city null, CC0, no api_key sent',
    b.data.reportedTotal === 99 && b.data.disclaimerPresent === true
    && b.data.rows[0].city === null && /CC0/.test(b.data.licence)
    && !f.calls[0].url.includes('api_key'));
  const g = fixture(200, { pagination: { of: 1234 }, results: [
    { title: 'Old photo', date: '1900', url: 'https://www.loc.gov/item/1/',
      image_url: 'https://tile.loc.gov/1.jpg', contributor: ['Smith'] },
    { title: 'Map', url: 'https://www.loc.gov/item/2/', rights_advisory: 'No known restrictions' },
  ] });
  const lb = await body(await handleKeylessGetBLeg('loc.search', { query: 'bridge' }, g));
  check('loc rights null=UNKNOWN vs carried, format endpoint not /search/',
    lb.data.reportedTotal === 1234 && lb.data.rows[0].rights === null
    && lb.data.rows[1].rights === 'No known restrictions'
    && g.calls[0].url.startsWith('https://www.loc.gov/photos/?'));
}
/* Sunrise / volcanoes / SWPC */
{
  const f = fixture(200, { status: 'OK', results: {
    sunrise: '2026-12-27T12:18:00+00:00', sunset: '2026-12-27T21:32:00+00:00',
    solar_noon: '2026-12-27T16:55:00+00:00', day_length: 32400 } });
  const b = await body(await handleKeylessGetBLeg('sunrise.times', { lat: 40.71, lon: -74.01 }, f));
  check('sunrise times + required attribution, absent twilight null',
    b.data.dayLengthSeconds === 32400 && b.data.civilTwilightBeginUtc === null
    && b.data.attribution.includes('https://sunrise-sunset.org'));
  const badF = fixture(200, {});
  const bad = await handleKeylessGetBLeg('sunrise.times', { lat: 999, lon: 0 }, badF);
  check('sunrise bad point refused before upstream', bad.status === 400 && badF.calls.length === 0);
  const g = fixture(200, []);
  const vb = await body(await handleKeylessGetBLeg('usgs.volcanoes', {}, g));
  check('volcanoes empty list = measured zero elevated, not UNKNOWN',
    vb.data.state === 'NO_ELEVATED_REPORTED' && vb.data.reportedTotal === 0
    && vb.data.count === 0 && /measured zero/.test(vb.data.note));
  const h = fixture(200, [{ vnum: '332010', volcano_name: 'Kilauea',
    observatory: 'Hawaiian Volcano Observatory', color_code: 'ORANGE',
    alert_level: 'WATCH', notice_identifier: 'DOI-1' }]);
  const hb = await body(await handleKeylessGetBLeg('usgs.volcanoes', { limit: 5 }, h));
  check('volcano row normalized, absent lat/lon null',
    hb.data.rows[0].name === 'Kilauea' && hb.data.rows[0].colorCode === 'ORANGE'
    && hb.data.rows[0].lat === null && hb.data.rows[0].noticeUrl === null);
  const k = fixture(200, [
    { time_tag: '2026-12-27T00:00:00', Kp: 0, a_running: 0, station_count: 8 },
    { time_tag: '2026-12-27T03:00:00', Kp: null, a_running: null, station_count: null }]);
  const kb = await body(await handleKeylessGetBLeg('swpc.kp', { limit: 2 }, k));
  check('swpc reported Kp 0 stays 0, absent Kp null, latest is last row',
    kb.data.rows[0].kp === 0 && kb.data.rows[1].kp === null
    && kb.data.latest.timeTag === '2026-12-27T03:00:00');
}
/* Grants POST shape + UNKNOWN eligibility/amount */
{
  const f = fixture(200, { data: { hitCount: 55, oppHits: [
    { id: 12345, number: 'ABC-1', title: 'Workforce grant', agency: 'DOL',
      oppStatus: 'posted', openDate: '12/01/2026', closeDate: '' }] } });
  const b = await body(await handleKeylessGetBLeg('grants.search', { keyword: 'workforce' }, f));
  const sent = JSON.parse(f.calls[0].init.body);
  check('grants search2 POST, eligibility/amount null UNKNOWN, empty closeDate null',
    f.calls[0].init.method === 'POST' && sent.oppStatuses === 'posted|forecasted'
    && b.data.reportedTotal === 55 && b.data.rows[0].eligibility === null
    && b.data.rows[0].awardAmount === null && b.data.rows[0].closeDate === null
    && b.data.rows[0].url === 'https://www.grants.gov/search-results-detail/12345');
  const badF = fixture(200, {});
  const bad = await handleKeylessGetBLeg('grants.search', { oppStatuses: 'bogus' }, badF);
  check('grants bad status refused before upstream', bad.status === 400 && badF.calls.length === 0);
}
/* 429 hard stop + 403 WAF honesty */
{
  const f = fixture(429, {});
  const r = await handleKeylessGetBLeg('openverse.images', { query: 'cat' }, f);
  const b = await body(r);
  check('429 RATE_LIMITED, one upstream call only',
    r.status === 429 && b.error.code === 'RATE_LIMITED' && f.calls.length === 1);
  const g = fixture(403, {});
  const gr = await handleKeylessGetBLeg('usgs.volcanoes', {}, g);
  check('volcano 403 -> UPSTREAM_ERROR NO_DATA, no retry', gr.status === 502 && g.calls.length === 1);
}
/* Wiring pins + registry + skipped named */
{
  const proxy = readFileSync(`${root}netlify/functions/mti6-proxy.mjs`, 'utf8');
  const guard = readFileSync(`${root}netlify/functions/mti6-proxy-guard.mjs`, 'utf8');
  check('all 8 actions dispatched + guard-tiered keyless + budgeted',
    KEYLESS_GET_B_ACTIONS.length === 8
    && KEYLESS_GET_B_ACTIONS.every((a) => proxy.includes(`"${a}"`)
      && guard.includes(`"${a}": "keyless"`))
    && ['wikimediaCommons', 'openverse', 'openfda', 'libraryOfCongress',
      'sunriseSunset', 'usgsVolcanoes', 'noaaSwpc', 'grantsGov']
      .every((p) => guard.includes(`${p}:`)));
  const out = buildSync({ entryPoints: [`${root}src/api-get-b-keyless.ts`],
    bundle: true, format: 'esm', write: false }).outputFiles[0].text;
  const m = await import(`data:text/javascript,${encodeURIComponent(out)}`);
  check('registry clean: 6 CONNECTION_TESTED + commons/loc UPSTREAM_ERROR, skipped named, execution disabled',
    m.apiGetBProblems().length === 0 && m.API_GET_B_CAN_EXECUTE === false
    && keylessGetBCanExecute() === false
    && m.API_GET_B_COUNTS.connectionTested === 6
    && m.API_GET_B_COUNTS.upstreamError === 2
    && m.API_GET_B_LEGS.every((l) => l.fallback
      && (['commons.search', 'loc.search'].includes(l.action)
        ? l.state === 'UPSTREAM_ERROR' : l.state === 'CONNECTION_TESTED'))
    && m.API_GET_B_SKIPPED.map((s) => s.provider).join()
      === 'Frankfurter,USAspending,REST Countries,CDC Socrata (data.cdc.gov)');
}
console.log(`\n${pass}/${pass + fail} api-get-b-keyless checks passed`);
process.exit(fail ? 1 : 0);

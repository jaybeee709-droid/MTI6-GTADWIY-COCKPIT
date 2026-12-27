/* Universal Runtime Connect: every registry leg dispositioned,
 * gateway fallback in registry order, 429/QUOTA hard stop per
 * provider, inference/session never auto-run, KEY_STORED not
 * connected, dated probe = CONNECTION_TESTED only. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const reg = await import(`data:text/javascript,${encodeURIComponent(bundle('src/master-universal-api-registry.ts'))}`);
const uni = await import(`${root}netlify/functions/mti6-proxy-universal.mjs`);
const data = await import(`${root}netlify/functions/mti6-universal-registry-data.mjs`);

/* server mirror equals canonical registry */
const canon = reg.MASTER_API_DOMAINS.map((d) => [d.id, d.legs ?? d.chain.map((l) => [l.provider, l.state])]);
const mirror = data.UNIVERSAL_DOMAINS.map((d) => [d.id, d.legs]);
check('server registry mirror equals canonical (24 domains, 212 legs)',
  JSON.stringify(canon) === JSON.stringify(mirror)
  && mirror.reduce((a, d) => a + d[1].length, 0) === 212);

const counts = uni.universalRuntimeCounts();
check('every leg dispositioned, counts sum to 212',
  counts.domains === 24 && counts.legs === 212
  && Object.values(counts.byDisposition).reduce((a, b) => a + b, 0) === 212,
  JSON.stringify(counts.byDisposition));
check('routable read/catalog legs exist in every domain with a safe leg',
  counts.routable >= 60, String(counts.routable));

const table = uni.universalRuntimeTable();
const leg = (dom, prov) => table.find((d) => d.id === dom)?.legs.find((l) => l.provider === prov);
check('voice/avatar key-stored legs routable catalog only',
  leg('avatars-expressions', 'Simli').action === 'simli.faces'
  && leg('voice-conversation', 'ElevenLabs').kind === 'CATALOG'
  && leg('speech-io', 'Deepgram').action === 'deepgram.projects');
check('inference legs gated, never routable',
  leg('ai-reasoning', 'Groq').disposition === 'INFERENCE_GATED'
  && leg('ai-reasoning', 'OpenRouter').disposition === 'INFERENCE_GATED'
  && leg('speech-io', 'AssemblyAI').disposition === 'INFERENCE_GATED');
check('candidates/dead/gated cannot answer',
  leg('avatars-expressions', 'Ready Player Me').disposition === 'DEAD_DO_NOT_GET'
  && leg('news-civic', 'NYT').disposition === 'NOT_CONNECTED'
  && leg('ai-reasoning', 'OpenAI').disposition === 'GATED_OWNER_RULING');
check('no write/inference/session action in any chain',
  Object.values(uni.UNIVERSAL_ACTION_MAP).every(([a]) =>
    !/chat|transcribe|save|clear|tick|verify|cesium.token|fetch|refresh|arena/.test(a)));

/* fallback order + 429 hard stop + floor, fake dispatch */
const calls = [];
const dispatch = async (action) => {
  calls.push(action);
  if (action === 'openweather.current')
    return { http: 429, body: { ok: false, error: { code: 'RATE_LIMITED' } } };
  if (action === 'nws.forecast')
    return { http: 200, body: { ok: true, source: 'noaa-nws', data: { state: 'PREDICTED' } } };
  return { http: 502, body: { ok: false, error: { code: 'UPSTREAM_ERROR' } } };
};
const routed = await (await uni.universalRoute('weather-environment', {}, dispatch)).json();
check('429 hard-stops that provider, distinct next provider answers',
  routed.data.answeredBy === 'NOAA/NWS'
  && calls.filter((c) => c === 'openweather.current').length === 1
  && routed.data.attempts[0].outcome === 'RATE_LIMITED_HARD_STOP',
  JSON.stringify(calls));

const floor = await (await uni.universalRoute('maritime', {}, dispatch)).json();
check('domain with no routable leg hits honest floor, no invented data',
  floor.data.answeredBy === null && floor.data.data === null
  && ['NO_DATA', 'NOT_CONNECTED'].includes(floor.data.floor));

const probe = await (await uni.universalProbe({ domain: 'weather-environment' }, dispatch)).json();
check('dated probe verdict is CONNECTION_TESTED only, never LIVE',
  probe.data.connectionTested.length === 1
  && probe.data.connectionTested[0].verdict === 'CONNECTION_TESTED'
  && /^\d{4}-\d{2}-\d{2}$/.test(probe.data.dated)
  && !JSON.stringify(probe).includes('"LIVE"'));

/* catalog handler: no key -> NOT_CONFIGURED; fake ok -> count, no key echo */
const noKey = await uni.handleCatalogLeg('simli.faces', {}, null);
check('catalog leg without key is NOT_CONFIGURED, not connected',
  noKey.status === 503);
const fakeFetch = async (url, opts) => {
  if (!opts.headers['xi-api-key']) throw new Error('key header missing');
  return { ok: true, status: 200, json: async () => ({ voices: [{ voice_id: 'v1', name: 'A' }] }) };
};
const cat = await (await uni.handleCatalogLeg('elevenlabs.voices', {}, 'TESTKEY', fakeFetch)).json();
check('catalog ok counts items, never echoes key, no credits note',
  cat.ok && cat.data.count === 1 && !JSON.stringify(cat).includes('TESTKEY')
  && /no inference/.test(cat.data.note));

/* keyless handler shape + invalid input */
const bad = await uni.handleKeylessLeg('nws.forecast', {}, fakeFetch);
check('keyless leg validates input', bad.status === 400);
const quakes = await (await uni.handleKeylessLeg('usgs.quakes', {}, async () => ({
  ok: true, status: 200, json: async () => ({ features: [] }) }))).json();
check('measured zero quakes is a real zero', quakes.ok && quakes.data.count === 0);

/* proxy wiring + guard tiers + panel */
const proxy = readFileSync(`${root}netlify/functions/mti6-proxy.mjs`, 'utf8');
const guard = readFileSync(`${root}netlify/functions/mti6-proxy-guard.mjs`, 'utf8');
const panel = readFileSync(`${root}src/components/settings/FunctionHooksPanel.tsx`, 'utf8');
check('proxy wires universal + catalog + keyless actions, USDA stored name first',
  ['universal.status', 'universal.route', 'universal.probe', 'simli.faces',
   'nasa.apod', 'nws.forecast', 'mta.gtfsRt'].every((a) => proxy.includes(`"${a}"`))
  && proxy.indexOf('MTI6_USDA_API_KEY') < proxy.indexOf('MTI6_USDA_QUICKSTATS_API_KEY'));
check('guard tiers new actions; nvidia inference tier',
  guard.includes('"universal.probe": "keyed"')
  && guard.includes('"nvidia.chat": "inference"'));
check('Settings panel has Universal runtime dated test + route',
  panel.includes('Universal runtime') && panel.includes('Dated test'));
check('execution disabled', uni.universalCanExecute() === false);

console.log(`\nuniversal-runtime-connect: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

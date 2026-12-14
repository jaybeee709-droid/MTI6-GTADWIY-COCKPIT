/* Keyed-provider pipeline seams (2026-12-14) contract test.
 * Pure fixtures + source pins — no network, no keys anywhere.
 * Pins: 7 seams registered with exact env var names, exact cost
 * class FREE_KEY_REQUIRED (never blanket free), gateway actions
 * allowlisted server-side, NOT_CONFIGURED is an answered state
 * naming the env var (never NO_DATA confusion, never zero),
 * quote-only wall on LI.FI/Relay (no recipient/refund fields, no
 * executable material in client parsers), panel renders the seam
 * registry separately from the 60 keyless count. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const K = await loadBundled('src/live-data-keyed-seams.ts', 'live-data-keyed-seams');
const { check, report } = makeChecks('Keyed seams');

check('7 keyed seams registered', K.KEYED_SEAMS.length === 7);
check('seam ids are the seven owner-named providers',
  ['lifi', 'relay', 'openaq', 'nasa-firms', 'coinmarketcap', 'helius', 'locationiq']
    .every((id) => K.KEYED_SEAMS.some((s) => s.id === id)));
check('env var names exact, names only',
  K.KEYED_SEAMS.map((s) => s.envVar).join(',') ===
  'MTI6_LIFI_API_KEY,MTI6_RELAY_API_KEY,MTI6_OPENAQ_API_KEY,MTI6_NASA_FIRMS_MAP_KEY,MTI6_CMC_API_KEY,MTI6_HELIUS_API_KEY,MTI6_LOCATIONIQ_KEY');
check('cost classes exact: all FREE_KEY_REQUIRED with limits UNKNOWN noted',
  K.KEYED_SEAMS.every((s) => s.costClass === 'FREE_KEY_REQUIRED' && s.limitsNote.includes('UNKNOWN')));
check('quote-only exactly on LI.FI + Relay',
  K.KEYED_SEAMS.filter((s) => s.quoteOnly).map((s) => s.id).join(',') === 'lifi,relay');

const src = readFileSync('src/live-data-keyed-seams.ts', 'utf8');
check('no key material / secret / execution surface in client module',
  !/privateKey|seed phrase|sendTransaction|broadcastTransaction|apiKey\s*[:=]\s*['"][A-Za-z0-9]/.test(src));
check('client never calls providers directly (gateway only)',
  src.includes("fetch('/api/mti6'") && !/li\.quest|api\.relay\.link|api\.openaq\.org|firms\.modaps/.test(src));
check('NOT_CONFIGURED surfaced as answered state naming env var',
  src.includes("state: 'NOT_CONFIGURED'") && src.includes('envVar: s.envVar'));
check('barrel re-exports seams',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-keyed-seams'"));

const proxy = readFileSync('netlify/functions/mti6-proxy.mjs', 'utf8');
check('gateway allowlists every seam action',
  K.KEYED_SEAMS.flatMap((s) => s.gatewayActions)
    .every((a) => proxy.includes(`"${a}"`)));
check('gateway.status reports configured presence for all seven seams',
  ['lifi:', 'relay:', 'openaq:', 'nasaFirms:', 'coinmarketcap:', 'helius:', 'locationiq:']
    .every((k) => proxy.includes(k)));
const freequeue = readFileSync('netlify/functions/mti6-proxy-freequeue.mjs', 'utf8');
check('freequeue legs NOT_CONFIGURED-honest with env names, quote-only wall server-side',
  freequeue.includes('NOT_CONFIGURED') && freequeue.includes('MTI6_LIFI_API_KEY')
  && freequeue.includes('QUOTE_ONLY') && freequeue.includes('transactionRequest'));

const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel renders seam registry + live configured state, separate from keyless count',
  panel.includes('KEYED_SEAMS.map') && panel.includes('NOT_CONFIGURED')
  && panel.includes('Not counted in the'));
check('panel mounts OpenAQ + FIRMS seam fetchers + seam status',
  ['fetchOpenAqLocationsSeam', 'fetchNasaFirmsAreaSeam', 'fetchKeyedSeamStatus']
    .every((f) => panel.includes(f)));

/* --- parsers: gateway-normalized shapes, nulls never zero --- */
const lifi = K.parseLifiQuoteData({ state: 'QUOTE', tool: 'across', fromChain: 1, toChain: 8453,
  fromAmount: '50000000', toAmount: '49900000', toAmountMin: '49800000',
  fromAmountUsd: '50.00', toAmountUsd: '49.90', executionDurationSeconds: 12,
  transactionRequest: { data: 'some_calldata' } });
check('lifi parses quote fields', lifi.toAmount === '49900000' && lifi.tool === 'across');
check('lifi executable material never carried',
  !/some_calldata|transactionRequest/.test(JSON.stringify(lifi)));
check('lifi missing amounts null, never 0',
  K.parseLifiQuoteData({ state: 'NO_DATA' }).toAmount === null);

const relay = K.parseRelayQuoteData({ state: 'QUOTE', originChainId: 1, destinationChainId: 8453,
  tradeType: 'EXACT_INPUT', amountIn: '50000000', amountOut: '49950000',
  minimumAmountOut: '49850000', rate: '0.999', timeEstimateSeconds: 8,
  steps: [{ data: 'some_steps' }] });
check('relay parses quote fields', relay.amountOut === '49950000' && relay.rate === '0.999');
check('relay steps never carried', !/some_steps|steps/.test(JSON.stringify(relay)));
check('relay missing amounts null, never 0',
  K.parseRelayQuoteData({ state: 'NO_DATA' }).amountOut === null);

const aq = K.parseOpenAqLocationsData({ reportedFound: 3, locations: [
  { id: 1, name: 'Station A', locality: 'Bronx', countryCode: 'US', isMonitor: true,
    sensorCount: 4, datetimeLastUtc: '2026-12-13T00:00:00Z' },
  { id: 2 },
] });
check('openaq parses found + rows, missing null',
  aq.reportedFound === 3 && aq.locations[0].sensorCount === 4 && aq.locations[1].name === null);
check('openaq answered-empty value',
  K.parseOpenAqLocationsData({ reportedFound: 0, locations: [] }).locations.length === 0);

const firms = K.parseNasaFirmsAreaData({ source: 'VIIRS_SNPP_NRT', dayRange: 1,
  detections: 0, latestAcquisition: null, satellites: [] });
check('firms zero detections is a reported value, latest null UNKNOWN',
  firms.detections === 0 && firms.latestAcquisition === null);
check('firms missing detections null, never 0',
  K.parseNasaFirmsAreaData({}).detections === null);

/* --- seam status parser --- */
const status = K.parseKeyedSeamStatus({ providersConfigured: {
  lifi: false, relay: false, openaq: true, nasaFirms: false,
  coinmarketcap: true, helius: true, locationiq: false } });
check('seam status maps all seven, presence only',
  status.configured.lifi === false && status.configured.openaq === true
  && status.configured['nasa-firms'] === false && status.configured.locationiq === false);
check('seam status unreported seam is null UNKNOWN, never assumed',
  K.parseKeyedSeamStatus({}).configured.lifi === null);

report();

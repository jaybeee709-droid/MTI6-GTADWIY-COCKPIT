/* Wave 9 lane group D (2026-12-15): provider registry truth
 * (KEY STORED != CONNECTED chain, DeepSeek excluded everywhere),
 * API key-seam inventory (NAMES ONLY, cross-checked against the
 * proxy's actual env reads and the registry catalogs), and
 * preservation/backup prep (plan + read-only set check, uploads
 * refused). No network, no credentials, no upload, execution
 * DISABLED. */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/provider-connection-truth.ts', 'provider-connection-truth');
const I = await loadBundled('src/api-key-seam-inventory.ts', 'api-key-seam-inventory');
const { check, report } = makeChecks('Wave9 provider/preservation');

const ev = (over = {}) => ({
  keyStored: false, backendConfigured: false, connectionTested: false,
  providerAvailable: false, starRoutingAuthorized: false, ...over,
});
const assess = (evidence, id = 'gemini', name = 'Google Gemini') =>
  T.assessProviderConnection({ providerId: id, providerName: name, evidence });

// --- Chain truth ---
check('chain order is the standing five stages',
  T.PROVIDER_CONNECTION_STAGES.join('>') ===
  'KEY_STORED>BACKEND_CONFIGURED>CONNECTION_TESTED>PROVIDER_AVAILABLE>STAR_ROUTING_AUTHORIZED');
check('key stored alone is KEY_STORED_ONLY, never connected',
  (() => { const a = assess(ev({ keyStored: true }));
    return a.verdict === 'KEY_STORED_ONLY' && a.isConnected === false
      && a.stageReached === 'KEY_STORED' && a.nextGate === 'BACKEND_CONFIGURED'
      && a.keyStoredCountsAsConnected === false && a.execution === 'DISABLED'; })());
check('backend configured without a test is still not connected',
  assess(ev({ keyStored: true, backendConfigured: true })).verdict ===
  'BACKEND_CONFIGURED_NOT_TESTED');
check('connected only at CONNECTION_TESTED contiguously',
  (() => { const a = assess(ev({ keyStored: true, backendConfigured: true, connectionTested: true }));
    return a.isConnected === true && a.verdict === 'CONNECTED_NOT_AVAILABLE'
      && a.nextGate === 'PROVIDER_AVAILABLE'; })());
check('available is not STAR routing authorized',
  assess(ev({ keyStored: true, backendConfigured: true, connectionTested: true, providerAvailable: true }))
    .verdict === 'AVAILABLE_NOT_ROUTING_AUTHORIZED');
check('full chain reaches STAR_ROUTING_AUTHORIZED, execution still DISABLED',
  (() => { const a = assess(ev({ keyStored: true, backendConfigured: true, connectionTested: true, providerAvailable: true, starRoutingAuthorized: true }));
    return a.verdict === 'STAR_ROUTING_AUTHORIZED' && a.nextGate === null
      && a.execution === 'DISABLED'; })());
check('claims behind a gap do not advance the stage',
  (() => { const a = assess(ev({ keyStored: true, connectionTested: true, starRoutingAuthorized: true }));
    return a.stageReached === 'KEY_STORED' && a.isConnected === false
      && a.claimsBehindGap.join(',') === 'CONNECTION_TESTED,STAR_ROUTING_AUTHORIZED'; })());
check('UNKNOWN breaks the chain without counting as absent',
  (() => { const a = assess(ev({ keyStored: 'UNKNOWN' }));
    return a.verdict === 'UNMEASURED' && a.stageReached === null
      && a.unmeasuredStages.includes('KEY_STORED') && a.isConnected === false; })());
check('nothing stored is NOT_STORED, distinct from UNMEASURED',
  assess(ev()).verdict === 'NOT_STORED');
check('registry CONFIGURED maps to KEY_STORED at most, never connected',
  (() => { const a = assess(T.evidenceFromRegistryKeyStatus('CONFIGURED'));
    return a.stageReached === 'KEY_STORED' && a.isConnected === false
      && a.unmeasuredStages.length === 3; })());
check('registry NOT_CONFIGURED is not stored',
  assess(T.evidenceFromRegistryKeyStatus('NOT_CONFIGURED')).verdict === 'NOT_STORED');
check('invalid evidence values are refused, not coerced',
  assess(ev({ keyStored: 'yes' })).verdict === 'REFUSED_INVALID_INPUT');

// --- DeepSeek excluded + names only ---
check('DeepSeek refused by id, by name, and case-insensitively',
  assess(ev({ keyStored: true }), 'deepseek-chat', 'Chat').verdict === 'REFUSED_EXCLUDED_PROVIDER'
  && assess(ev({ keyStored: true }), 'x', 'DeepSeek API').verdict === 'REFUSED_EXCLUDED_PROVIDER'
  && T.isExcludedProvider('DEEPSEEK') === true);
check('value-shaped fields refused and never echoed',
  (() => { const a = T.assessProviderConnection({
      providerId: 'gemini', providerName: 'Gemini',
      evidence: ev({ keyStored: true }), apiKey: 'should-never-appear' });
    return a.verdict === 'REFUSED_KEY_MATERIAL'
      && !JSON.stringify(a).includes('should-never-appear'); })());
check('summary counts derived from assessments',
  (() => { const s = T.summarizeProviderConnections([
      assess(ev({ keyStored: true })), assess(ev()),
      assess(ev({ keyStored: 'UNKNOWN' })),
      assess(ev({ keyStored: true }), 'deepseek', 'DeepSeek')]);
    return s.total === 4 && s.connected === 0 && s.keyStoredOnly === 1
      && s.notStored === 1 && s.unmeasured === 1 && s.refused === 1
      && s.execution === 'DISABLED'; })());

// --- Key-seam inventory, cross-checked against reality ---
const proxySrc = readFileSync('netlify/functions/mti6-proxy.mjs', 'utf8');
const proxyEnvNames = [...new Set(
  [...proxySrc.matchAll(/(?:env|process\.env)\.([A-Z][A-Z0-9_]*)/g)].map((m) => m[1]),
)].filter((n) => !['CONTEXT', 'MTI6_CONTROL_PLANE_URL',
  'VITE_MTI6_CONTROL_PLANE_URL', 'MTI6_STAR_BASE_URL', 'MTI6_STAR_MODEL'].includes(n));
const inventoryProxyNames = I.API_KEY_SEAMS
  .filter((s) => s.readSite === 'netlify/functions/mti6-proxy.mjs')
  .map((s) => s.envName);
check('inventory covers exactly the proxy env names (no more, no less)',
  [...proxyEnvNames].sort().join(',') === [...inventoryProxyNames].sort().join(','),
  `proxy=${proxyEnvNames.sort()} inventory=${inventoryProxyNames.sort()}`);
const catalogSrc = [1, 2, 3].map((n) =>
  readFileSync(`packages/knowledge-data/src/api-registry-catalog-${n}.ts`, 'utf8')).join('\n');
const registryNames = [...new Set(
  [...catalogSrc.matchAll(/keyName: '([A-Z0-9_]+)'/g)].map((m) => m[1]))];
check('registryRecorded flags match the catalogs exactly',
  registryNames.sort().join(',') ===
  I.API_KEY_SEAMS.filter((s) => s.registryRecorded).map((s) => s.envName).sort().join(','));
check('registry gaps derived: 63 proxy seams the registry does not record (recount 2027-01-02)',
  I.REGISTRY_GAP_SEAMS.map((s) => s.envName).sort().join(',') ===
  'COINBASE_CDP_API_KEY_NAME,COINBASE_CDP_API_PRIVATE_KEY,COINBASE_PORTFOLIO_UUID,COINBASE_VIEW_ONLY,COINGECKO_API_KEY,MTI6_ALPHAVANTAGE_API_KEY,MTI6_ALPHAVANTAGE_KEY,MTI6_ALPHA_VANTAGE_API_KEY,MTI6_ANAM_API_KEY,MTI6_ASSEMBLYAI_API_KEY,MTI6_CARTESIA_API_KEY,MTI6_CENSUS_API_KEY,MTI6_CESIUM_ION_TOKEN,MTI6_COINBASE_CDP_API_KEY_NAME,MTI6_COINBASE_CDP_API_PRIVATE_KEY,MTI6_COINBASE_PORTFOLIO_UUID,MTI6_COINBASE_VIEW_ONLY,MTI6_CONGRESS_API_KEY,MTI6_COURTLISTENER_API_KEY,MTI6_DEEPGRAM_API_KEY,MTI6_DEXPAPRIKA_API_KEY,MTI6_DEXPAPRIKA_KEY,MTI6_EDENAI_API_KEY,MTI6_EIA_API_KEY,MTI6_ELEVENLABS_API_KEY,MTI6_FINNHUB_API_KEY,MTI6_FINNHUB_KEY,MTI6_FRED_API_KEY,MTI6_GNEWS_API_KEY,MTI6_GROQ_API_KEY,MTI6_GUARDIAN_API_KEY,MTI6_HUGGINGFACE_API_KEY,MTI6_LIFI_API_KEY,MTI6_MAPBOX_PUBLIC_TOKEN,MTI6_NASA_API_KEY,MTI6_NASA_FIRMS_MAP_KEY,MTI6_NPS_API_KEY,MTI6_NREL_API_KEY,MTI6_NSW_API_KEY,MTI6_NVIDIA_API_KEY,MTI6_NYT_API_KEY,MTI6_OLLAMA_API_KEY,MTI6_OPENAQ_API_KEY,MTI6_OPENAQ_KEY,MTI6_OPENCHARGEMAP_API_KEY,MTI6_OPENWEATHER_API_KEY,MTI6_OPENWEATHER_KEY,MTI6_OSM_CONTACT,MTI6_OSM_REFERER,MTI6_RELAY_API_KEY,MTI6_RIDB_API_KEY,MTI6_SERPAPI_API_KEY,MTI6_SERPAPI_KEY,MTI6_SIMLI_API_KEY,MTI6_TAVUS_API_KEY,MTI6_TOMTOM_API_KEY,MTI6_TWITCH_CLIENT_SECRET,MTI6_USDA_API_KEY,MTI6_USDA_QUICKSTATS_API_KEY,MTI6_WS_RELAY_TOKEN,MTI6_WS_RELAY_URL,VITE_MTI6_GOOGLE_CLIENT_ID,VITE_MTI6_REOWN_PROJECT_ID');
check('every seam: UNKNOWN stored, KEY_STORED ceiling, not connected, DISABLED',
  I.API_KEY_SEAMS.every((s) => s.storedState === 'UNKNOWN'
    && s.claimCeiling === 'KEY_STORED'
    && s.keyStoredCountsAsConnected === false && s.execution === 'DISABLED'));
check('owner-lock names are not provider seams',
  I.PROVIDER_KEY_SEAMS.every((s) => !s.envName.startsWith('MTI6_APP_LOCK'))
  && I.summarizeApiKeySeams().ownerLockNames === 2);
check('no DeepSeek seam anywhere; validator clean',
  !/deepseek/i.test(JSON.stringify(I.API_KEY_SEAMS))
  && I.validateApiKeySeams().length === 0);
check('validator catches duplicates, DeepSeek, values, softened pins',
  I.validateApiKeySeams([...I.API_KEY_SEAMS, I.API_KEY_SEAMS[0]]).length > 0
  && I.validateApiKeySeams([{ ...I.API_KEY_SEAMS[0], provider: 'DeepSeek' }]).length > 0
  && I.validateApiKeySeams([{ ...I.API_KEY_SEAMS[0], value: 'x' }]).length > 0
  && I.validateApiKeySeams([{ ...I.API_KEY_SEAMS[0], keyStoredCountsAsConnected: true }]).length > 0
  && I.validateApiKeySeams([{ ...I.API_KEY_SEAMS[0], execution: 'ENABLED' }]).length > 0);
check('summary counts are relations over the seam array',
  (() => { const s = I.summarizeApiKeySeams();
    return s.totalNames === I.API_KEY_SEAMS.length
      && s.providerSeams === I.PROVIDER_KEY_SEAMS.length
      && s.registryGaps === I.REGISTRY_GAP_SEAMS.length
      && s.registryRecorded + s.registryGaps === s.providerSeams
      && s.storedState === 'UNKNOWN'; })());

// --- Preservation prep script ---
const run = (args) => spawnSync(process.execPath,
  ['scripts/preservation-backup-prep.mjs', ...args], { encoding: 'utf8' });
const plan = run(['--plan', '--ref', 'e2056f6']);
const planJson = JSON.parse(plan.stdout || '{}');
check('plan: six-file set, no upload, no credentials, DISABLED',
  plan.status === 0 && planJson.files?.length === 6
  && planJson.files[0].includes('e2056f6-full-history.bundle')
  && planJson.uploadsPerformed === false && planJson.credentialsRead === false
  && planJson.execution === 'DISABLED'
  && planJson.uploadGate.includes('PARENT/OWNER ONLY'));
check('upload/push flags refused with exit 2',
  run(['--plan', '--ref', 'e2056f6', '--upload']).status === 2
  && run(['--push']).status === 2);
check('non-hex ref refused (no shell, no git exec)',
  run(['--plan', '--ref', 'main; rm -rf /']).status === 2);
const dir = mkdtempSync(path.join(tmpdir(), 'w9-backup-set-'));
check('check on empty dir: incomplete, exit 1, all six missing',
  (() => { const r = run(['--check', dir, '--ref', 'e2056f6']);
    const j = JSON.parse(r.stdout || '{}');
    return r.status === 1 && j.complete === false && j.missing.length === 6; })());
for (const f of planJson.files) writeFileSync(path.join(dir, f), `fixture ${f}\n`);
check('check on complete fixture set: sizes + sha256, still UNVERIFIED legs',
  (() => { const r = run(['--check', dir, '--ref', 'e2056f6']);
    const j = JSON.parse(r.stdout || '{}');
    return r.status === 0 && j.complete === true
      && j.entries.every((e) => e.present && e.bytes > 0 && /^[0-9a-f]{64}$/.test(e.sha256))
      && j.note.includes('UNVERIFIED') && j.uploadsPerformed === false; })());
writeFileSync(path.join(dir, '.env'), 'fixture\n');
check('secret-named file in set refuses completeness',
  (() => { const r = run(['--check', dir, '--ref', 'e2056f6']);
    const j = JSON.parse(r.stdout || '{}');
    return r.status === 1 && j.complete === false
      && j.secretNamedFilesRefused.includes('.env'); })());

report();

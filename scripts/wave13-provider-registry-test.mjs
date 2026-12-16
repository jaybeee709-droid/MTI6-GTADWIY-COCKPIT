// Wave 13 provider registry KEY_STORED chain audit. Pins: chain
// order, KEY_STORED != connected, DeepSeek excluded defect,
// names-only (value-shaped fields + suspect env names refused,
// never echoed), duplicates, overstated claims, UNKNOWN census.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave13-provider-registry');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/provider-registry-chain-audit.ts', 'provider-registry-chain-audit');

const ev = (extra = {}) => ({
  keyStored: false, backendConfigured: false, connectionTested: false,
  providerAvailable: false, starRoutingAuthorized: false, ...extra,
});
const entry = (id, extra = {}) => ({
  providerId: id, providerName: id, envName: `MTI6_${id.toUpperCase()}_API_KEY`,
  evidence: ev(), ...extra,
});

const audit = m.auditProviderRegistry([
  entry('coingecko', { evidence: ev({ keyStored: true }), claimedStatus: 'CONNECTED' }),
  entry('groq', { evidence: ev({ keyStored: true, backendConfigured: true, connectionTested: true }) }),
  entry('gemini', { evidence: ev({ keyStored: true, backendConfigured: true, connectionTested: true, providerAvailable: true, starRoutingAuthorized: true }), claimedStatus: 'STAR ROUTING' }),
  entry('unknownprov', { evidence: ev({ keyStored: 'UNKNOWN' }) }),
]);
const byId = Object.fromEntries(audit.entries.map((e) => [e.providerId, e]));
check('KEY_STORED only -> KEY_STORED_ONLY, not connected, next gate named',
  byId.coingecko.verdict === 'KEY_STORED_ONLY' && byId.coingecko.isConnected === false
  && byId.coingecko.nextGate === 'BACKEND_CONFIGURED');
check('claimed CONNECTED at KEY_STORED_ONLY -> OVERSTATED_CLAIM defect',
  byId.coingecko.defects.includes('OVERSTATED_CLAIM'));
check('CONNECTION_TESTED contiguous -> connected, not yet available',
  byId.groq.isConnected === true && byId.groq.verdict === 'CONNECTED_NOT_AVAILABLE');
check('full chain -> STAR_ROUTING_AUTHORIZED, claim not overstated',
  byId.gemini.verdict === 'STAR_ROUTING_AUTHORIZED' && !byId.gemini.defects.includes('OVERSTATED_CLAIM'));
check('UNKNOWN key evidence -> UNMEASURED census, not zero/absent',
  byId.unknownprov.verdict === 'UNMEASURED' && audit.census.UNMEASURED === 1);
check('census + counts honest; execution DISABLED',
  audit.connectedCount === 2 && audit.starRoutingAuthorizedCount === 1 && audit.execution === 'DISABLED');

const ds = m.auditProviderRegistry([entry('deepseek', { evidence: ev({ keyStored: true, backendConfigured: true, connectionTested: true, providerAvailable: true, starRoutingAuthorized: true }) })]);
check('DeepSeek entry -> EXCLUDED_PROVIDER_PRESENT, refused, never connected/routed',
  ds.entries[0].defects.includes('EXCLUDED_PROVIDER_PRESENT')
  && ds.entries[0].verdict === 'REFUSED_EXCLUDED_PROVIDER'
  && ds.connectedCount === 0 && ds.starRoutingAuthorizedCount === 0);

const secret = 'sk-testvalue1234567890';
const km = m.auditProviderRegistry([entry('leaky', { apiKey: secret, evidence: ev({ keyStored: true }) })]);
check('value-shaped field -> KEY_MATERIAL_REFUSED, value never echoed',
  km.entries[0].defects.includes('KEY_MATERIAL_REFUSED')
  && !JSON.stringify(km).includes(secret));
check('env name that looks like a value -> ENV_NAME_SUSPECT_VALUE',
  m.auditProviderRegistry([entry('sus', { envName: 'aBc123xYz-not-a-name' })]).entries[0].defects.includes('ENV_NAME_SUSPECT_VALUE'));
check('proper env NAME accepted (names only)',
  !m.auditProviderRegistry([entry('ok', { envName: 'MTI6_COINGECKO_API_KEY' })]).entries[0].defects.includes('ENV_NAME_SUSPECT_VALUE'));

const dup = m.auditProviderRegistry([entry('a'), entry('a'), entry('b', { envName: 'MTI6_A_API_KEY' })]);
check('duplicate provider id + duplicate env name flagged',
  dup.entries[0].defects.includes('DUPLICATE_PROVIDER_ID')
  && dup.entries[2].defects.includes('DUPLICATE_ENV_NAME'));
check('claims behind a gap flagged, stage does not advance',
  (() => { const v = m.auditProviderRegistry([entry('gap', { evidence: ev({ connectionTested: true, providerAvailable: true }) })]);
    return v.entries[0].defects.includes('CLAIMS_BEHIND_GAP') && v.entries[0].isConnected === false; })());
check('doc: chain + DeepSeek excluded + names only',
  (() => { const d = read('docs/WAVE13-PROVIDER-REGISTRY-CHAIN-2026-12-15.md');
    return d.includes('KEY_STORED') && /DeepSeek/.test(d) && /names only/i.test(d); })());
check('no fetch during suite', fetchCalls === 0);
finish(report());

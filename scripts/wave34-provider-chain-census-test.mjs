/* Wave34 provider chain census: KEY_STORED!=CONNECTED, DeepSeek excluded. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave34-provider-chain-census.ts', 'w34-provider');
const { check, report } = makeChecks('Wave34 provider chain census');
const now = 100_000_000, windowMs = 7 * 864e5;
const ev = (x = {}) => ({ keyStored: false, backendConfigured: false, connectionTested: false, providerAvailable: false, starRoutingAuthorized: false, ...x });
const snap = (id, evidence, extra = {}) => ({ providerId: id, providerName: id, evidence, ...extra });
const full = ev({ keyStored: true, backendConfigured: true, connectionTested: true, providerAvailable: true, starRoutingAuthorized: true });
const recs = [
  { stage: 'BACKEND_CONFIGURED', measuredAtMs: now - 3000 },
  { stage: 'CONNECTION_TESTED', measuredAtMs: now - 2000 },
  { stage: 'PROVIDER_AVAILABLE', measuredAtMs: now - 1000 },
  { stage: 'STAR_ROUTING_AUTHORIZED', measuredAtMs: now - 500, rulingRef: 'owner-ruling-test' },
];
const pairs = [
  { before: snap('stored-only', ev({ keyStored: true })), after: snap('stored-only', ev({ keyStored: true })) },
  { before: snap('full-chain', ev({ keyStored: true })), after: snap('full-chain', full, { records: recs }) },
  { before: snap('deepseek', full, { records: recs }), after: snap('deepseek', full, { records: recs }) },
  { before: snap('skipper', ev({ keyStored: true })), after: snap('skipper', full) },
  { before: snap('stored-only', ev({ keyStored: true })), after: snap('stored-only', ev({ keyStored: true })) },
];
const c = M.providerChainCensus(pairs, { nowMs: now, freshnessWindowMs: windowMs });
check('KEY_STORED only never connected, named separately',
  c.keyStoredOnlyIds.includes('stored-only') && !c.connectedIds.includes('stored-only')
  && c.keyStoredCountsAsConnected === false && c.label.includes('never connected'));
check('full chain + records + owner ruling is the only STAR-authorized',
  c.starRoutingAuthorizedIds.join() === 'full-chain' && c.connectedIds.join() === 'full-chain');
check('DeepSeek refused/excluded, never connected or STAR',
  c.refusedIds.includes('deepseek') && !c.connectedIds.includes('deepseek')
  && c.defectsByKind.REFUSED_EXCLUDED_PROVIDER === 1 && c.deepSeekExcluded === true);
check('stage skip without records not connected, defect counted',
  !c.connectedIds.includes('skipper') && c.defectsByKind.STAGE_SKIP_WITHOUT_RECORDS >= 1);
check('duplicate provider ids named, partitions sum to total',
  c.duplicateProviderIds.join() === 'stored-only' && c.total === 5
  && Object.values(c.byMovement).reduce((n, x) => n + x, 0) === 5
  && Object.values(c.byHonestStage).reduce((n, x) => n + x, 0) === 5);
check('next gate derived: stored-only -> BACKEND_CONFIGURED, refused -> no gate',
  c.byNextGate.BACKEND_CONFIGURED >= 2 && c.byNextGate.REFUSED_NO_GATE === 1);
check('empty input NO_INPUT_SUPPLIED, nothing claimed connected',
  (() => { const e = M.providerChainCensus([], { nowMs: now, freshnessWindowMs: windowMs });
    return e.state === 'NO_INPUT_SUPPLIED' && e.connectedIds.length === 0
      && e.label.includes('KEY_STORED != CONNECTED'); })());
check('violations clean honest; tampered census caught',
  M.providerChainCensusViolations(c).length === 0
  && M.providerChainCensusViolations({ ...c, connectedIds: [...c.connectedIds, 'stored-only'] })
    .includes('key-stored-counted-connected'));
check('execution DISABLED, source connects/calls/spends nothing',
  c.execution === 'DISABLED'
  && !/fetch\(|WebSocket|new Worker/.test(readFileSync('src/wave34-provider-chain-census.ts', 'utf8')));
report();

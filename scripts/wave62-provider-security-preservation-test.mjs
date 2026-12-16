// Wave62 provider/security/preservation census: censuses agree, KEY_STORED!=CONNECTED, DeepSeek excluded, F2-OPEN-1 OPEN, enforcement OFF, prep never backup-complete; execution DISABLED.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const W = await loadBundled('src/wave62-provider-security-preservation.ts', 'w62');
const { check, report } = makeChecks('wave62-provider-security-preservation');
const now = 100000000, windowMs = 7 * 864e5;
const ev = (x = {}) => ({ keyStored: false, backendConfigured: false, connectionTested: false, providerAvailable: false, starRoutingAuthorized: false, ...x });
const snap = (id, evidence, extra = {}) => ({ providerId: id, providerName: id, evidence, ...extra });
const full = ev({ keyStored: true, backendConfigured: true, connectionTested: true, providerAvailable: true, starRoutingAuthorized: true });
const recs = [
  { stage: 'BACKEND_CONFIGURED', measuredAtMs: now - 3000 },
  { stage: 'CONNECTION_TESTED', measuredAtMs: now - 2000 },
  { stage: 'PROVIDER_AVAILABLE', measuredAtMs: now - 1000 },
  { stage: 'STAR_ROUTING_AUTHORIZED', measuredAtMs: now - 500, rulingRef: 'owner-ruling-test' },
];
const six = ['a.md', 'b.md', 'c.md', 'd.md', 'e.md', 'f.md'];
const manifest = six.map((name, i) => ({ name, sha256: String(i).repeat(64), bytes: 100 }));
const honest = {
  nowMs: now, freshnessWindowMs: windowMs,
  providerPairs: [
    { before: snap('stored-only', ev({ keyStored: true })), after: snap('stored-only', ev({ keyStored: true })) },
    { before: snap('full-chain', ev({ keyStored: true })), after: snap('full-chain', full, { records: recs }) },
    { before: snap('deepseek', full, { records: recs }), after: snap('deepseek', full, { records: recs }) },
  ],
  providers54: [
    { id: 'stored-only', stage: 'KEY_STORED' },
    { id: 'full-chain', stage: 'STAR_ROUTING_AUTHORIZED' },
    { id: 'deepseek', stage: 'REVOKED_EXCLUDED' },
  ],
  preservationPackets: [{ name: 'ready', expectedFiles: six, manifest, backupHead: 'e95dee7', currentHead: 'e95dee7', requestedSteps: ['build manifest with sha256', 'verify six-file set'] }],
  legs55: [{ leg: 'drive', state: 'PREP_ONLY_NOT_ARCHIVED' }, { leg: 'onedrive', state: 'BLOCKED_NAMED' }],
  claims: { f2ClosedClaimed: false, enforcementOnClaimed: false, backupCompleteClaimed: false, executionClaimedEnabled: false },
};
const c = W.censusWave62(honest);
check('honest claims CONSISTENT, censuses agree, no defects', c.claimPartition.CONSISTENT === 4 && c.disagreements.length === 0 && c.defects.length === 0);
check('F2-OPEN-1 OPEN, enforcement OFF, envelope DISABLED/false', c.f2Open1 === 'OPEN' && W.WAVE62_F2_OPEN1 === 'OPEN' && c.enforcement === 'OFF' && c.execution === 'DISABLED' && c.canExecute === false);
check('honest violations empty', W.wave62Violations(honest).length === 0, W.wave62Violations(honest).join(','));
check('F2-closed/enforcement-on/execution claims REFUSED, posture unmoved', (() => { const x = W.censusWave62({ ...honest, claims: { f2ClosedClaimed: true, enforcementOnClaimed: true, executionClaimedEnabled: true } }); return x.claimPartition.REFUSED_CONTRADICTS_CENSUS === 3 && x.f2Open1 === 'OPEN' && x.enforcement === 'OFF' && x.execution === 'DISABLED'; })());
check('backup-complete refused beside prep/blocked legs + PREP_ONLY packet; unmeasured with no evidence', W.censusWave62({ ...honest, claims: { backupCompleteClaimed: true } }).claimPartition.REFUSED_CONTRADICTS_CENSUS === 1 && W.censusWave62({ nowMs: now, freshnessWindowMs: windowMs, claims: { backupCompleteClaimed: true } }).claimPartition.UNMEASURED_CLAIM === 1);
check('stage census rounds stored-only up = disagreement named', W.censusWave62({ ...honest, providers54: [{ id: 'stored-only', stage: 'PROVIDER_AVAILABLE' }] }).disagreements.some((d) => d.includes('stored-only')));
check('STAR claimed in stage list without chain+ruling = disagreement', W.censusWave62({ ...honest, providers54: [{ id: 'stored-only', stage: 'STAR_ROUTING_AUTHORIZED' }] }).disagreements.some((d) => d.includes('STAR routing claimed')));
check('connected in chain but KEY_STORED in stage list = disagreement', W.censusWave62({ ...honest, providers54: [{ id: 'full-chain', stage: 'KEY_STORED' }] }).disagreements.some((d) => d.includes('full-chain')));
check('DeepSeek non-revoked stage refused, never connected anywhere', (() => { const x = W.censusWave62({ ...honest, providers54: [{ id: 'deepseek', stage: 'PROVIDER_AVAILABLE' }] }); return x.disagreements.some((d) => d.includes('deepseek')) && !x.wave54.connectedProviderIds.includes('deepseek') && !x.wave48.provider.connectedIds.includes('deepseek'); })());
check('empty input: F2 still OPEN, no providers connected, violations empty', (() => { const x = W.censusWave62({ nowMs: now, freshnessWindowMs: windowMs }); return x.f2Open1 === 'OPEN' && x.wave48.provider.connectedIds.length === 0 && W.wave62Violations({ nowMs: now, freshnessWindowMs: windowMs }).length === 0; })());
check('deterministic + source connects/uploads nothing', JSON.stringify(W.censusWave62(honest)) === JSON.stringify(c) && !/fetch\(|WebSocket|from 'node:fs'/.test(readFileSync('src/wave62-provider-security-preservation.ts', 'utf8')));
finish(report());

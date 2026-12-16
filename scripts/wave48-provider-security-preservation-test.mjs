// Wave48 provider/security/preservation census: KEY_STORED!=CONNECTED, DeepSeek excluded, F2-OPEN-1 OPEN enforcement OFF, preservation prep only; execution DISABLED.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const W = await loadBundled('src/wave48-provider-security-preservation.ts', 'w48');
const { check, report } = makeChecks('wave48-provider-security-preservation');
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
  preservationPackets: [{ name: 'ready', expectedFiles: six, manifest, backupHead: '3f35e5f', currentHead: '3f35e5f', requestedSteps: ['build manifest with sha256', 'verify six-file set'] }],
};
const c = W.censusWave48(honest);
check('KEY_STORED only never connected; full chain only STAR-authorized', c.provider.keyStoredOnlyIds.includes('stored-only') && !c.provider.connectedIds.includes('stored-only') && c.provider.starRoutingAuthorizedIds.join() === 'full-chain' && c.provider.keyStoredCountsAsConnected === false);
check('DeepSeek refused/excluded, never connected or STAR', c.provider.refusedIds.includes('deepseek') && !c.provider.connectedIds.includes('deepseek') && c.provider.deepSeekExcluded === true);
check('F2-OPEN-1 OPEN, enforcement OFF, shadow not enforcement, F4 OFF', c.security.f2Open1 === 'OPEN' && c.security.remainder.length > 0 && c.security.enforcement === 'OFF' && c.security.shadowIsEnforcement === false && c.security.posture.f4.gate === false && c.security.posture.f4.dualWrite === false);
check('preservation PREP only, legs READY_TO_ASK, none DONE/APPROVED', c.preservation.state === 'PREP_ONLY' && c.preservation.packetsFullyReadyToAsk === 1 && c.preservation.anyLegDoneOrApproved === false && !JSON.stringify(c.preservation.packets).includes('"DONE"'));
check('ready-beside-F2-open contradiction named, not rounded away', c.contradictions.some((x) => x.startsWith('preservation-ready-beside-f2-open1')));
check('envelope DISABLED/false', c.execution === 'DISABLED' && c.canExecute === false && W.WAVE48_EXECUTION === 'DISABLED');
check('honest violations empty', W.wave48Violations(honest).length === 0, W.wave48Violations(honest).join(','));
check('empty input: NO_INPUT provider+preservation, F2 still OPEN', (() => { const e = W.censusWave48({ nowMs: now, freshnessWindowMs: windowMs }); return e.provider.state === 'NO_INPUT_SUPPLIED' && e.preservation.state === 'NO_INPUT_SUPPLIED' && e.security.f2Open1 === 'OPEN' && e.provider.connectedIds.length === 0; })());
check('outward preservation step refused at census level', W.censusWave48({ ...honest, preservationPackets: [{ ...honest.preservationPackets[0], requestedSteps: ['sync the set to Drive'] }] }).preservation.state === 'REFUSED_OUTWARD_ACTION');
check('enforcement/execution claims are defects, posture stays OFF/DISABLED', (() => { const v = W.censusWave48({ ...honest, posture: { enforcementClaim: 'ON', executionClaimedEnabled: true } }); return v.security.enforcement === 'OFF' && v.execution === 'DISABLED' && v.security.defects.length >= 2 && v.contradictions.some((x) => x.startsWith('star-authorized-beside')); })());
check('secret-shaped manifest entry refused, name withheld', (() => { const v = W.censusWave48({ ...honest, preservationPackets: [{ ...honest.preservationPackets[0], manifest: [...manifest.slice(0, 5), { name: 'prod-secret.pem', sha256: '8'.repeat(64), bytes: 10 }] }] }); return v.preservation.secretShapedEntriesRefused === 1 && !JSON.stringify(v.preservation.packets).includes('prod-secret'); })());
check('deterministic + source connects/uploads nothing', JSON.stringify(W.censusWave48(honest)) === JSON.stringify(c) && !/fetch\(|WebSocket|from 'node:fs'/.test(readFileSync('src/wave48-provider-security-preservation.ts', 'utf8')));
finish(report());

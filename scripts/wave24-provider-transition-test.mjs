// Wave 24 provider chain transition audit. Pins: sequential
// advance ok, multi-stage skip without intermediate records
// refused, STAR needs owner ruling ref, stale connection
// evidence falls back, silent regression defect, UNKNOWN
// movement UNMEASURED, DeepSeek refused, names-only.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave24-provider-transition');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/provider-chain-transition-audit.ts', 'provider-chain-transition-audit');

const now = 100_000_000;
const windowMs = 7 * 24 * 60 * 60 * 1000;
const ev = (extra = {}) => ({
  keyStored: false, backendConfigured: false, connectionTested: false,
  providerAvailable: false, starRoutingAuthorized: false, ...extra,
});
const snap = (evidence, extra = {}) => ({
  providerId: 'groq', providerName: 'Groq', evidence, ...extra,
});
const full = ev({ keyStored: true, backendConfigured: true, connectionTested: true, providerAvailable: true, starRoutingAuthorized: true });
const fullRecords = [
  { stage: 'BACKEND_CONFIGURED', measuredAtMs: now - 3000 },
  { stage: 'CONNECTION_TESTED', measuredAtMs: now - 2000 },
  { stage: 'PROVIDER_AVAILABLE', measuredAtMs: now - 1000 },
  { stage: 'STAR_ROUTING_AUTHORIZED', measuredAtMs: now - 500, rulingRef: 'owner-2026-12-15' },
];
const audit = (b, a, extra = {}) =>
  m.auditProviderTransition(b, a, { nowMs: now, freshnessWindowMs: windowMs, ...extra });

check('one-stage advance KEY_STORED->BACKEND_CONFIGURED clean, still not connected',
  (() => { const v = audit(snap(ev({ keyStored: true })), snap(ev({ keyStored: true, backendConfigured: true })));
    return v.movement === 'ADVANCED' && v.defects.length === 0 && v.isConnected === false
      && v.honestStage === 'BACKEND_CONFIGURED'; })());
check('jump KEY_STORED->STAR with no intermediate records -> STAGE_SKIP, not connected/routed',
  (() => { const v = audit(snap(ev({ keyStored: true })), snap(full));
    return v.defects.includes('STAGE_SKIP_WITHOUT_RECORDS')
      && v.defects.includes('STAR_WITHOUT_OWNER_RULING')
      && v.isConnected === false && v.starRoutingAuthorized === false; })());
check('full chain with per-stage records + owner ruling -> STAR authorized, connected',
  (() => { const v = audit(snap(ev({ keyStored: true })), snap(full, { records: fullRecords }));
    return v.defects.length === 0 && v.isConnected === true
      && v.starRoutingAuthorized === true && v.honestStage === 'STAR_ROUTING_AUTHORIZED'; })());
check('full chain records but no ruling ref -> STAR_WITHOUT_OWNER_RULING, routing false',
  (() => { const recs = fullRecords.map((r) => ({ ...r, rulingRef: null }));
    const v = audit(snap(ev({ keyStored: true })), snap(full, { records: recs }));
    return v.defects.includes('STAR_WITHOUT_OWNER_RULING') && v.starRoutingAuthorized === false; })());
check('stale CONNECTION_TESTED evidence -> fallback to BACKEND_CONFIGURED, not connected',
  (() => { const recs = fullRecords.map((r) => r.stage === 'CONNECTION_TESTED'
      ? { ...r, measuredAtMs: now - windowMs - 1 } : r);
    const v = audit(snap(ev({ keyStored: true, backendConfigured: true })), snap(full, { records: recs }));
    return v.defects.includes('STALE_CONNECTION_EVIDENCE')
      && v.honestStage === 'BACKEND_CONFIGURED' && v.isConnected === false; })());
check('regression with reason is honest; without reason SILENT_REGRESSION',
  (() => { const b = snap(ev({ keyStored: true, backendConfigured: true, connectionTested: true }));
    const a = snap(ev({ keyStored: true }));
    return audit(b, a, { regressionReason: 'key revoked by owner' }).defects.length === 0
      && audit(b, a, { regressionReason: 'key revoked by owner' }).movement === 'REGRESSED'
      && audit(b, a).defects.includes('SILENT_REGRESSION'); })());
check('UNKNOWN -> claimed stage without measurement record -> UNMEASURED_TRANSITION',
  (() => { const v = audit(snap(ev({ keyStored: 'UNKNOWN' })), snap(ev({ keyStored: true, backendConfigured: true })));
    return v.defects.includes('UNMEASURED_TRANSITION') && v.movement === 'UNMEASURED'; })());
check('DeepSeek snapshot refused, excluded, never connected',
  (() => { const ds = { providerId: 'deepseek', providerName: 'DeepSeek', evidence: full, records: fullRecords };
    const v = audit(ds, ds);
    return v.movement === 'REFUSED' && v.defects.includes('REFUSED_EXCLUDED_PROVIDER')
      && v.isConnected === false && v.starRoutingAuthorized === false; })());
check('value-shaped field refused, value never echoed; execution DISABLED',
  (() => { const secret = ['sk', 'probevalue'].join('-');
    const v = audit(snap(ev({ keyStored: true })), snap(full, { apiKey: secret }));
    return v.defects.includes('REFUSED_KEY_MATERIAL')
      && !JSON.stringify(v).includes(secret) && v.execution === 'DISABLED'; })());
check('unchanged snapshot -> UNCHANGED, KEY_STORED never connected label',
  (() => { const v = audit(snap(ev({ keyStored: true })), snap(ev({ keyStored: true })));
    return v.movement === 'UNCHANGED' && /never connected/.test(v.label); })());
check('doc: chain + DeepSeek excluded + owner ruling named',
  (() => { const d = read('docs/WAVE24-PROVIDER-CHAIN-TRANSITION-2026-12-16.md');
    return d.includes('KEY_STORED') && d.includes('STAR_ROUTING_AUTHORIZED')
      && /DeepSeek/.test(d) && /owner ruling/i.test(d); })());
check('no fetch during suite', fetchCalls === 0);
finish(report());

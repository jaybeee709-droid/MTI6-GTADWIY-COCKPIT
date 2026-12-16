// Wave 40 — infra depth 2 cross-checks. Pins: shard union is a
// partition of the sweep, CI file/run/pass are distinct, PWA
// waiting != applied, provider stages cannot skip, shadow !=
// enforcement, verified bundle != uploaded backup.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave40-infra-depth2');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave40-infra-depth2.ts', 'w40-infra');

const shard = (id, suites, extra = {}) => ({ id, suites, passed: suites.length, failed: 0, skippedUnmeasured: 0, ...extra });
check('disjoint shard union = discovered, all pass -> COMPLETE_PASS',
  m.classifyShardUnion({ discovered: 3, shards: [shard('1/2', ['a', 'c']), shard('2/2', ['b'])] }).state === 'COMPLETE_PASS');
check('suite in two shards -> INVALID partition, duplicate named',
  (() => { const v = m.classifyShardUnion({ discovered: 2, shards: [shard('1/2', ['a', 'b']), shard('2/2', ['b'])] });
    return v.state === 'INVALID' && v.duplicates.join() === 'b'; })());
check('missing shard coverage -> INCOMPLETE_UNMEASURED with count',
  (() => { const v = m.classifyShardUnion({ discovered: 5, shards: [shard('1/2', ['a', 'b'])] });
    return v.state === 'INCOMPLETE_UNMEASURED' && v.unaccounted === 3; })());
check('skipped inside complete union still not passed; failure dominates as COMPLETE_FAIL',
  m.classifyShardUnion({ discovered: 2, shards: [shard('1/1', ['a', 'b'], { passed: 1, skippedUnmeasured: 1 })] }).state === 'INCOMPLETE_UNMEASURED'
  && m.classifyShardUnion({ discovered: 2, shards: [shard('1/1', ['a', 'b'], { passed: 1, failed: 1 })] }).state === 'COMPLETE_FAIL');
check('shard list/verdict disagreement and empty evidence never pass',
  m.classifyShardUnion({ discovered: 2, shards: [shard('1/1', ['a', 'b'], { passed: 1 })] }).state === 'INVALID'
  && m.classifyShardUnion({}).state === 'UNMEASURED'
  && m.classifyShardUnion({ discovered: 0, shards: [] }).state === 'UNMEASURED');

check('CI: workflow present without run, and path-skip, are UNMEASURED not green',
  m.classifyCiClaim({ workflowPresent: true }).state === 'UNMEASURED'
  && m.classifyCiClaim({ workflowPresent: true, pathFilterSkipped: true, runRecorded: true, conclusion: 'success', headMatchesRun: true }).state === 'SKIPPED_UNMEASURED');
check('CI: run at other/unknown head is STALE; exact-head success/failure measured',
  m.classifyCiClaim({ workflowPresent: true, runRecorded: true, conclusion: 'success' }).state === 'STALE'
  && m.classifyCiClaim({ workflowPresent: true, runRecorded: true, conclusion: 'success', headMatchesRun: true }).state === 'MEASURED_PASS'
  && m.classifyCiClaim({ workflowPresent: true, runRecorded: true, conclusion: 'failure', headMatchesRun: true }).state === 'MEASURED_FAIL');
check('CI: PREP diff marked applied is INVALID',
  m.classifyCiClaim({ workflowPresent: true, prepDiffApplied: true }).state === 'INVALID');
const workflows = readdirSync(path.join(WORKTREE, '.github/workflows'))
  .map((f) => readFileSync(path.join(WORKTREE, '.github/workflows', f), 'utf8')).join('\n');
check('workflows untouched by Wave 40, no deploy/production step added',
  !/wave40|wave40-infra/.test(workflows) && !/netlify deploy|deploy.*production/i.test(workflows));

check('PWA: waiting worker = old shell until measured reload',
  m.classifyPwaUpdateDepth({ controllingVersion: 'v1', waitingVersion: 'v2' }).state === 'UPDATE_WAITING_OLD_SHELL'
  && m.classifyPwaUpdateDepth({ controllingVersion: 'v1', waitingVersion: 'v1' }).state === 'INVALID'
  && m.classifyPwaUpdateDepth({}).state === 'UNMEASURED');
check('PWA: precache list != offline; quota excess degrades; measured offline shell only',
  m.classifyPwaUpdateDepth({ controllingVersion: 'v2', precacheEntries: 40 }).state === 'UNMEASURED'
  && m.classifyPwaUpdateDepth({ controllingVersion: 'v2', cacheQuotaExceeded: true, offlineReloadMeasured: true }).state === 'DEGRADED'
  && /no sync claim/.test(m.classifyPwaUpdateDepth({ controllingVersion: 'v2', offlineReloadMeasured: true }).label));

check('provider: KEY STORED is not connected; skipping stages INVALID',
  /not connected/.test(m.classifyProviderTransition({ providerId: 'x', stage: 'KEY_STORED' }).label)
  && m.classifyProviderTransition({ providerId: 'x', previousStage: 'KEY_STORED', stage: 'PROVIDER_AVAILABLE' }).state === 'INVALID_SKIP'
  && m.classifyProviderTransition({ providerId: 'x', previousStage: 'KEY_STORED', stage: 'BACKEND_CONFIGURED' }).state === 'BACKEND_CONFIGURED');
check('provider: revoked/expired blocks, DeepSeek excluded, sensitive needs ZDR-only',
  m.classifyProviderTransition({ providerId: 'x', stage: 'PROVIDER_AVAILABLE', keyRevokedOrExpired: true }).state === 'BLOCKED_REVOKED'
  && m.classifyProviderTransition({ providerId: 'deepseek-chat', stage: 'PROVIDER_AVAILABLE' }).state === 'EXCLUDED'
  && m.classifyProviderTransition({ providerId: 'x', stage: 'STAR_ROUTING_AUTHORIZED', sensitiveData: true }).state === 'BLOCKED_SENSITIVE'
  && m.classifyProviderTransition({ providerId: 'x', stage: 'STAR_ROUTING_AUTHORIZED', sensitiveData: true, zdrOnlyRouting: true }).state === 'STAR_ROUTING_AUTHORIZED'
  && m.classifyProviderTransition({ providerId: 'x' }).state === 'NOT_CONNECTED');

check('security: WOULD_ALLOW is shadow only; enforcement/execution claims INVALID',
  m.classifySecurityPostureDepth({ shadowVerdict: 'WOULD_ALLOW', approveRecorded: true }).state === 'SHADOW_ONLY'
  && /not a live fetch/.test(m.classifySecurityPostureDepth({ shadowVerdict: 'WOULD_ALLOW', approveRecorded: true }).label)
  && m.classifySecurityPostureDepth({ enforcementOn: true }).state === 'INVALID'
  && m.classifySecurityPostureDepth({ executionClaimed: true }).state === 'INVALID'
  && m.classifySecurityPostureDepth({}).state === 'UNMEASURED');

const pres = (extra = {}) => m.classifyPreservationDepth({
  manifestComplete: true, bundleVerified: true, hashesMatch: true,
  backupHead: '3f35e5f', currentHead: '3f35e5f', ...extra,
});
check('preservation: verified local bundle != uploaded; legs recorded only when listed',
  pres().state === 'VERIFIED_LOCAL_ONLY'
  && pres({ uploadedLegs: ['drive'] }).state === 'LEGS_RECORDED'
  && /unlisted legs remain owed/.test(pres({ uploadedLegs: ['drive'] }).label));
check('preservation: stale/unknown head, partial, hash mismatch, secret entry all block',
  pres({ backupHead: '5373c23' }).state === 'STALE_BACKUP'
  && pres({ backupHead: null }).state === 'UNMEASURED'
  && pres({ manifestComplete: false }).state === 'PARTIAL'
  && pres({ hashesMatch: false }).state === 'INVALID'
  && pres({ secretShapedEntry: true }).state === 'REFUSED'
  && pres({ bundleVerified: false }).state === 'PREP_ONLY');

check('module pure: no fs/network/timer/secret read; execution DISABLED',
  !/from 'node:|fetch\(|setTimeout|process\.env/.test(read('src/wave40-infra-depth2.ts'))
  && m.WAVE40_EXECUTION === 'DISABLED'
  && read('src/wallet-pipeline.ts').includes('export const CAN_EXECUTE = false as const'));
const doc = read('docs/WAVE40-INFRA-DEPTH2-2026-12-16.md');
check('doc: base, DISABLED, watch files and owed legs named',
  doc.includes('3f35e5f') && doc.includes('9ebb96e') && doc.includes('Execution **DISABLED**')
  && doc.includes('SKIPPED-UNMEASURED') && doc.includes('KEY STORED ≠ connected')
  && doc.includes('integrator-only'));
check('no fetch during suite', fetchCalls === 0);
finish(report());

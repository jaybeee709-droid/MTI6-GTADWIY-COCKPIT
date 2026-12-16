// Wave 17 provider registry transition depth. Pins: chain order,
// KEY_STORED != connected, one-step evidenced advances only
// (skips/no-evidence REFUSED), downgrades immediate (revoked/
// expired/failed test), DeepSeek excluded defect, names only
// (value-shaped refused, never echoed), claim wording audited.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave17-provider-registry');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave17-provider-transition-depth.ts', 'wave17-provider');
check('chain order fixed', m.PROVIDER_CHAIN.join('>') === 'NOT_CONNECTED>KEY_STORED>BACKEND_CONFIGURED>CONNECTION_TESTED>PROVIDER_AVAILABLE>STAR_ROUTING_AUTHORIZED');
check('KEY_STORED may not claim connected', m.mayClaimConnected('KEY_STORED') === false && m.mayClaimAvailable('KEY_STORED') === false && m.mayRouteStar('KEY_STORED') === false);
check('CONNECTION_TESTED may claim connected, not available/routed', m.mayClaimConnected('CONNECTION_TESTED') === true && m.mayClaimAvailable('CONNECTION_TESTED') === false && m.mayRouteStar('CONNECTION_TESTED') === false);
check('one-step evidenced advance legal', m.classifyTransition({ providerName: 'gemini', from: 'KEY_STORED', to: 'BACKEND_CONFIGURED', evidenceRecorded: true }).state === 'LEGAL_ADVANCE');
check('skip KEY_STORED->PROVIDER_AVAILABLE REFUSED', (() => { const v = m.classifyTransition({ providerName: 'gemini', from: 'KEY_STORED', to: 'PROVIDER_AVAILABLE', evidenceRecorded: true }); return v.state === 'REFUSED_SKIP' && v.resultingStep === 'KEY_STORED'; })());
check('advance without evidence REFUSED', m.classifyTransition({ providerName: 'gemini', from: 'BACKEND_CONFIGURED', to: 'CONNECTION_TESTED' }).state === 'REFUSED_NO_EVIDENCE');
check('revoked downgrade immediate to NOT_CONNECTED', m.classifyTransition({ providerName: 'gemini', from: 'PROVIDER_AVAILABLE', to: 'NOT_CONNECTED', reason: 'REVOKED' }).state === 'LEGAL_DOWNGRADE');
check('failed test downgrade legal', m.classifyTransition({ providerName: 'groq', from: 'CONNECTION_TESTED', to: 'BACKEND_CONFIGURED', reason: 'CONNECTION_TEST_FAILED' }).state === 'LEGAL_DOWNGRADE');
check('no-change named', m.classifyTransition({ providerName: 'groq', from: 'KEY_STORED', to: 'KEY_STORED' }).state === 'NO_CHANGE');
const excluded = ['deep', 'seek'].join('');
check('excluded provider transition = defect', m.classifyTransition({ providerName: excluded, from: 'NOT_CONNECTED', to: 'KEY_STORED', evidenceRecorded: true }).state === 'DEFECT_EXCLUDED_PROVIDER');
check('excluded provider entry = defect', m.auditEntryNamesOnly({ providerName: excluded, step: 'KEY_STORED' }).state === 'DEFECT_EXCLUDED_PROVIDER');
check('names-only entry OK', m.auditEntryNamesOnly({ providerName: 'gemini', envName: 'MTI6_GEMINI_API_KEY', step: 'KEY_STORED' }).state === 'OK_NAMES_ONLY');
check('value-shaped envName refused, not echoed', (() => { const v = m.auditEntryNamesOnly({ providerName: 'gemini', envName: 'sk-live-123', step: 'KEY_STORED' }); return v.state === 'REFUSED_VALUE_SHAPED' && !v.label.includes('sk-live-123'); })());
check('value-shaped extra field refused, not echoed', (() => { const v = m.auditEntryNamesOnly({ providerName: 'gemini', step: 'KEY_STORED', apiKeyValue: 'hunter2' }); return v.state === 'REFUSED_VALUE_SHAPED' && !v.label.includes('hunter2'); })());
check('connected claim at KEY_STORED = OVERCLAIM', m.auditClaimWording('KEY_STORED', 'Gemini connected').state === 'OVERCLAIM');
check('available claim at CONNECTION_TESTED = OVERCLAIM', m.auditClaimWording('CONNECTION_TESTED', 'provider available').state === 'OVERCLAIM');
check('STAR routing claim before authorization = OVERCLAIM', m.auditClaimWording('PROVIDER_AVAILABLE', 'STAR routing live').state === 'OVERCLAIM');
check('honest stored wording passes', m.auditClaimWording('KEY_STORED', 'key stored, not yet tested').state === 'HONEST');
const doc = read('docs/WAVE17-PROVIDER-REGISTRY-TRANSITIONS-2026-12-16.md');
check('doc: KEY_STORED chain + excluded + names only', doc.includes('KEY_STORED') && /DeepSeek/.test(doc) && /names only/i.test(doc));
check('no fetch during suite', fetchCalls === 0);
finish(report());

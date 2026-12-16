// Wave16 F4 ledger shadow client prep: relayed shadow-row batch
// audit; enforcement/gate/dual-write OFF; writes never sent.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = () => { fetchCalls += 1; throw new Error('TRIPWIRE'); };
const C = await loadBundled('src/work-ledger-client.ts', 'w16-ledger');
const { check, report } = makeChecks('wave16-ledger-shadow-client');
const now = Date.now();
const row = { at: now - 1000, actorKind: 'star', actorId: 'star', action: 'approve', workId: null, verdict: 'WOULD-DENY', rule: 'r', ownerAuthorized: false, proceeded: false };
const clean = C.auditLedgerShadowBatch([row, { ...row, verdict: 'ALLOW', proceeded: true, ownerAuthorized: true }, { ...row, verdict: 'WOULD-DENY', proceeded: true, ownerAuthorized: true }], now);
check('honest shadow combinations pass', clean.honestCount === 3 && clean.violations.length === 0, clean.violations.join(';'));
check('enforcement/gate/dual-write OFF, sent false', clean.enforcement === false && clean.gate === false && clean.dualWrite === false && clean.sent === false && clean.mode === 'SHADOW_READ_ONLY_PREP');
const forged = C.auditLedgerShadowBatch([
  { ...row, verdict: 'DENY', proceeded: true },
  { ...row, proceeded: true },
  { ...row, at: now + 86_400_000 },
  { ...row, enforcement: true },
  { ...row, dualWrite: true, sent: true },
  { ...row, actorId: '' },
  'junk',
], now);
check('every forged row named, none honest', forged.honestCount === 0 && forged.violations.length >= 7, forged.violations.join(';'));
check('deny-proceeded + unauthorized-proceed named', forged.violations.some((v) => v.includes('deny-proceeded')) && forged.violations.some((v) => v.includes('would-deny-proceeded-unauthorized')));
// Client prep still refuses writes without transport.
let transportCalls = 0;
const client = C.createWorkLedgerReadClient({ endpoint: 'https://cp.example.test/', getSessionToken: () => 'session-token', transport: async () => { transportCalls += 1; throw new Error('must not send'); } });
const plan = client.planWrite({ action: 'create' }, { title: 'x' });
check('planWrite sends nothing, proceeded false', plan.ok === false && plan.sent === false && plan.proceeded === false && transportCalls === 0);
const status = C.createWorkLedgerReadClient({}).status();
check('own status audits clean (Wave12 audit intact)', C.auditLedgerClientStatus(status).length === 0);
check('fetch tripwire exactly 0', fetchCalls === 0);
finish(report());

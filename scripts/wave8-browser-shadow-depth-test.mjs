// Wave 8 W8-4 Browser Manager Stage 0 shadow depth checker.
//
// Shadow-only hardening beyond Wave5 (no-credentials-in-records,
// encoded separators, gateway parity):
//  1. Credential-free records on EVERY caller-controlled field:
//     question, originating instruction, actor id, mission id,
//     permission reason, grant scope, forged proposal id/question/
//     URL, gateway missionWorkId + unknown-parameter name.
//  2. Gate numeric bypasses closed: NaN/negative/Infinity quota
//     counters and NaN/inverted scope windows refuse (UNMEASURED
//     is not 0); empty question refuses at step 7.
//  3. Exact scope: toolSet/accessKinds supersets (WRITE, extra
//     tools) refuse; actor kind exact (owner/star only).
//  4. Allowlist exactness: raw/blame branch-bearing routes,
//     ..;/ dot-segment parameters refused client + gateway parity.
//  5. WOULD_ALLOW/WOULD_DENY recorded in Ledger + Audit on both
//     verdicts, allowed always false, fetchPlan always null,
//     excerpt always null, fetch tripwire exactly 0. No sign-in,
//     forms, or submissions exist in the shadow modules (static).
//
// WHAT THIS DOES NOT PROVE: live fetch (withheld by design; needs
// a separate Daniel ruling), rendered preview, Daniel's live
// unlock-and-approve click. Gateway refusals are exercised with
// injected deps; its fetch stub must stay at 0 on every refusal.
//
// Run: node scripts/wave8-browser-shadow-depth-test.mjs
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish, freshPorts,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE live fetch ${String(a[0]).slice(0, 60)}`); };

const { check, report } = makeChecks('wave8-browser-shadow-depth');
const ports = await loadBundled('src/workforce/ports.ts', 'ports');
const browser = await loadBundled('src/workforce/browser-manager.ts', 'browser-manager');
const surface = await loadBundled('src/workforce/browser-chat-surface.ts', 'browser-chat-surface');
const gateway = await import(path.join(WORKTREE, 'netlify/functions/mti6-proxy-browser.mjs'));
const REPO = 'jaybeee709-droid/MTI6-GTADWIY-COCKPIT';
const GOOD = `https://github.com/${REPO}/tree/development/README.md`;
const SECRET = 'ghp_' + 'W8'.repeat(10);
const base = {
  actor: { kind: 'owner', id: 'owner', verifiedIdentity: false },
  missionWorkId: 'work-1', missionApproved: true, missionNamesThisFetch: true,
  url: GOOD,
  scope: { actor: 'owner', toolSet: ['browser-fetch'], accessKinds: ['READ'], missionBinding: 'work-1', notBefore: null, notAfter: null, revoked: false },
  counters: { missionFetchesThisHour: 0, actorFetchesToday: 0, hostFetchesThisHour: 0 },
  question: 'What does the README say?',
};
const { permission } = freshPorts(ports);
browser.enableBrowserFetchClass(browser.BROWSER_FETCH_SHADOW_GRANT);
const gate = (over) => browser.runBrowserFetchGate({ ...base, ...over }, permission);

// --- 5. Shadow verdicts recorded, execution withheld ------------
{
  const { ledger, audit, permission: perm } = freshPorts(ports);
  const ok = browser.requestBrowserFetch(ledger, audit, perm, {
    ...base, originatingInstruction: 'read it', instructionSource: 'DANIEL_DIRECT',
  });
  check('WOULD_ALLOW recorded: allowed=false, fetchPlan=null, WITHHELD_SHADOW, Ledger SUBTASK + Audit SUCCESS',
    ok.allowed === false && ok.verdict === 'WOULD_ALLOW' && ok.fetchPlan === null
    && ok.execution === 'WITHHELD_SHADOW'
    && ledger.getWorkItem(ok.subtaskWorkId)?.kind === 'SUBTASK'
    && audit.entries.some((e) => e.action === 'BROWSER_FETCH' && e.result === 'SUCCESS'
      && JSON.stringify(e).includes('WOULD_ALLOW')));
  const deny = browser.requestBrowserFetch(ledger, audit, perm, {
    ...base, url: 'https://example.com/x', originatingInstruction: 'read it', instructionSource: 'DANIEL_DIRECT',
  });
  check('WOULD_DENY recorded: allowed=false, fetchPlan=null, Ledger SUBTASK + Audit DENIED',
    deny.allowed === false && deny.verdict === 'WOULD_DENY' && deny.fetchPlan === null
    && ledger.getWorkItem(deny.subtaskWorkId)?.kind === 'SUBTASK'
    && audit.entries.some((e) => e.action === 'BROWSER_FETCH' && e.result === 'DENIED'
      && JSON.stringify(e).includes('WOULD_DENY')));
  check('allowlist exact: seed still exactly 2 entries, version 1',
    browser.BROWSER_FETCH_ALLOWLIST_SEED.entries.length === 2
    && browser.BROWSER_FETCH_ALLOWLIST_SEED.version === 1
    && browser.BROWSER_FETCH_ALLOWLIST_SEED.entries.map((e) => e.host).join(',')
      === 'github.com,raw.githubusercontent.com');
}

// --- 1. Credential-free records, every caller field -------------
{
  const { ledger, audit, permission: perm } = freshPorts(ports);
  const r = browser.requestBrowserFetch(ledger, audit, perm, {
    ...base,
    actor: { kind: 'owner', id: SECRET, verifiedIdentity: false },
    scope: { ...base.scope, actor: SECRET },
    missionWorkId: SECRET,
    question: `use ${SECRET}`,
    originatingInstruction: `do ${SECRET}`,
    instructionSource: 'DANIEL_DIRECT',
  });
  check('secret actor/mission/question/instruction: WOULD_DENY, value absent from Ledger+Audit+result',
    r.verdict === 'WOULD_DENY' && !JSON.stringify(ledger.listWorkItems()).includes(SECRET)
    && !JSON.stringify(audit.entries).includes(SECRET) && !JSON.stringify(r).includes(SECRET));
  const g = gate({ actor: { kind: 'owner', id: SECRET, verifiedIdentity: false }, scope: { ...base.scope, actor: SECRET } });
  check('secret actor id absent from decision record', !JSON.stringify(g.decisionRecord).includes(SECRET));
  const echoPerm = { enforcementOff: true, decide: () => ({ verdict: 'WOULD_DENY', wouldBe: 'DENY', reason: `denied ${SECRET}`, rule: 'x', levelHeld: null, levelRequired: 'READ', shadowMode: true }) };
  const g2 = browser.runBrowserFetchGate(base, echoPerm);
  check('permission reason never echoed secret-shaped into gate reason/record',
    g2.verdict === 'WOULD_DENY' && !g2.reason.includes(SECRET)
    && !JSON.stringify(g2.decisionRecord).includes(SECRET));
  const cap = browser.capFetchReturn('hello', GOOD, SECRET, 'q?', 0);
  check('capFetchReturn provenance sourceRef credential-free',
    !JSON.stringify(cap).includes(SECRET));
  // Wave9 security superseded Wave8's mask-and-enable: a grant whose
  // scope/reason/channel is secret-shaped is REFUSED outright (valid
  // approvedAt here, so the secret shape alone causes refusal) —
  // enabling on a masked '(unrecorded)' scope would record an
  // authorization whose scope is unknown. State stays byte-identical
  // to the prior shadow grant; credential absent from state + return.
  const stateBefore = JSON.stringify(browser.getBrowserFetchClassState());
  const grantAttempts = [
    { approvedBy: 'owner', scope: SECRET, reason: SECRET, channel: SECRET, approvedAt: Date.now() },
    { approvedBy: 'owner', scope: SECRET, reason: 'r', channel: 'chat', approvedAt: Date.now() },
    { approvedBy: 'owner', scope: 'Stage 0 shadow/observe only', reason: SECRET, channel: 'chat', approvedAt: Date.now() },
    { approvedBy: 'owner', scope: 'Stage 0 shadow/observe only', reason: 'r', channel: SECRET, approvedAt: Date.now() },
  ].map((grant) => browser.enableBrowserFetchClass(grant));
  check('grant scope/reason/channel credential-free in state + return (secret-shaped grant refused, state unchanged)',
    grantAttempts.every((en) => en.enabled === false && en.mode === 'SHADOW_OBSERVE'
      && !JSON.stringify(en).includes(SECRET))
    && JSON.stringify(browser.getBrowserFetchClassState()) === stateBefore
    && !stateBefore.includes(SECRET)
    && browser.getBrowserFetchClassState().execution === 'WITHHELD_SHADOW');
  browser.enableBrowserFetchClass(browser.BROWSER_FETCH_SHADOW_GRANT);
}
{
  // Forged proposal: createBrowserReadProposal never ran.
  const { ledger, audit } = freshPorts(ports);
  const forged = {
    proposalId: SECRET, url: `https://user:${SECRET}@github.com/${REPO}/tree/development`,
    question: `use ${SECRET}`, proposedBy: 'star', proposedAt: 0, state: 'PROPOSED',
    allowlistPreview: browser.checkBrowserFetchUrl(GOOD), excerpt: null, execution: 'NOT_REQUESTED',
  };
  const d = surface.decideBrowserReadProposal(forged, 'APPROVE', { ledger, audit }, base.counters);
  check('forged secret proposal APPROVE: WOULD_DENY SECRET_SHAPED, no mission, value absent everywhere',
    d.verdict === 'WOULD_DENY' && d.refusalCode === 'REFUSED_SECRET_SHAPED' && d.excerpt === null
    && ledger.listWorkItems().length === 0
    && !JSON.stringify(d).includes(SECRET) && !JSON.stringify(audit.entries).includes(SECRET));
  const d2 = surface.decideBrowserReadProposal(forged, 'DENY', { ledger, audit }, base.counters);
  check('forged secret proposal DENY: recorded credential-free, gate not run, verdict null',
    d2.verdict === null && !JSON.stringify(d2).includes(SECRET)
    && !JSON.stringify(audit.entries).includes(SECRET));
  const sess = surface.getBrowserChatSession();
  surface.recordBrowserChatDecision(sess, { ...d2, ownerDecision: 'APPROVE', url: `https://${SECRET.toLowerCase()}.evil.example/x` });
  check('session host counters key only allowlisted hosts',
    !JSON.stringify(sess.approvedByHost).toLowerCase().includes(SECRET.toLowerCase()));
}

// --- 2/3. Numeric bypasses, exact scope/actor, empty question ---
for (const [name, over, step, code] of [
  ['NaN mission counter', { counters: { ...base.counters, missionFetchesThisHour: NaN } }, 6, 'REFUSED_QUOTA'],
  ['negative actor counter', { counters: { ...base.counters, actorFetchesToday: -5 } }, 6, 'REFUSED_QUOTA'],
  ['Infinity host counter', { counters: { ...base.counters, hostFetchesThisHour: Infinity } }, 6, 'REFUSED_QUOTA'],
  ['NaN scope notAfter', { scope: { ...base.scope, notAfter: NaN } }, 5, 'REFUSED_OUT_OF_SCOPE'],
  ['Infinity scope notBefore', { scope: { ...base.scope, notBefore: Infinity } }, 5, 'REFUSED_OUT_OF_SCOPE'],
  ['inverted scope window', { scope: { ...base.scope, notBefore: Date.now() + 10000, notAfter: Date.now() - 10000 } }, 5, 'REFUSED_OUT_OF_SCOPE'],
  ['scope superset WRITE', { scope: { ...base.scope, accessKinds: ['READ', 'WRITE'] } }, 5, 'REFUSED_NOT_STAGE_0'], // Wave12: WRITE is not Stage 0
  ['scope superset extra tool', { scope: { ...base.scope, toolSet: ['browser-fetch', 'browser-navigate'] } }, 5, 'REFUSED_NOT_STAGE_0'], // Wave12: navigate is not Stage 0
  ['scope duplicate READ', { scope: { ...base.scope, accessKinds: ['READ', 'READ'] } }, 5, 'REFUSED_OUT_OF_SCOPE'],
  ['unknown actor kind', { actor: { kind: 'bot', id: 'bot-1', verifiedIdentity: false } }, 1, 'REFUSED_NO_ACTOR'],
  ['empty question', { question: '   ' }, 7, 'REFUSED_OUT_OF_SCOPE'],
]) {
  const g = gate(over);
  check(`gate refuses ${name} (step ${step} ${code}, WOULD_DENY, allowed=false)`,
    g.verdict === 'WOULD_DENY' && g.allowed === false && g.stepFailed === step && g.refusalCode === code,
    JSON.stringify({ v: g.verdict, s: g.stepFailed, c: g.refusalCode }));
}
check('exact scope + finite counters still WOULD_ALLOW (no over-refusal)',
  gate({}).verdict === 'WOULD_ALLOW');

// --- 4. Allowlist exactness + gateway parity --------------------
for (const [name, url] of [
  ['github raw/main', `https://github.com/${REPO}/raw/main/README.md`],
  ['github blame/main', `https://github.com/${REPO}/blame/main/README.md`],
  ['github ..;/ traversal', `https://github.com/${REPO}/tree/development/..;/main/README.md`],
  ['raw ..;/ traversal', `https://raw.githubusercontent.com/${REPO}/development/..;/main/README.md`],
]) {
  const c = browser.checkBrowserFetchUrl(url);
  const gw = gateway.checkBrowserFetchAllowlist(url);
  check(`allowlist refuses ${name} client+gateway parity`, c.ok === false && gw.ok === false,
    JSON.stringify({ c, gw: { ok: gw.ok, code: gw.code } }));
}
check('github raw/development + blame/development still in allowlist shape',
  browser.checkBrowserFetchUrl(`https://github.com/${REPO}/raw/development/README.md`).ok === true
  && gateway.checkBrowserFetchAllowlist(`https://github.com/${REPO}/blame/development/README.md`).ok === true);
{
  let gwFetches = 0;
  const deps = {
    fetchImpl: async () => { gwFetches += 1; return { status: 200, ok: true, headers: { get: () => null }, text: async () => 'hi' }; },
    lookupFn: (h, o, cb) => cb(null, [{ address: '140.82.112.3' }]),
  };
  for (const [name, payload] of [
    ['secret missionWorkId', { url: GOOD, missionWorkId: SECRET, question: 'q?' }],
    ['secret unknown parameter name', { url: GOOD, missionWorkId: 'work-1', question: 'q?', [SECRET]: 1 }],
    ['raw/main branch', { url: `https://github.com/${REPO}/raw/main/README.md`, missionWorkId: 'work-1', question: 'q?' }],
    ['..;/ traversal', { url: `https://raw.githubusercontent.com/${REPO}/development/..;/main/x`, missionWorkId: 'work-1', question: 'q?' }],
  ]) {
    const res = await gateway.handleBrowserFetch(payload, deps);
    const body = JSON.stringify(await res.json());
    check(`gateway refuses ${name}: 0 fetches, secret absent`,
      res.ok === false && gwFetches === 0 && !body.includes(SECRET), body.slice(0, 160));
  }
}

// --- Static: no live-fetch / sign-in / form surface in shadow ---
{
  const mgr = readFileSync(path.join(WORKTREE, 'src/workforce/browser-manager.ts'), 'utf8');
  const surf = readFileSync(path.join(WORKTREE, 'src/workforce/browser-chat-surface.ts'), 'utf8');
  const code = (mgr + surf).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  check('shadow modules contain no fetch/XHR/WebSocket/form/submit calls (comments stripped)',
    !/(?<![\w.])fetch\s*\(|XMLHttpRequest|WebSocket|<form|requestSubmit|\.submit\s*\(/.test(code));
  check('Stage 1/2 vocabulary absent list intact (NAVIGATE/CLICK/TYPE/SESSION/VAULT/SIGN_IN/SUBMIT_FORM)',
    ['NAVIGATE', 'CLICK', 'TYPE', 'SESSION', 'COOKIE_JAR', 'VAULT', 'SIGN_IN', 'SUBMIT_FORM']
      .every((v) => browser.STAGE_1_2_ABSENT.includes(v)));
}

check('NO LIVE FETCH: tripwire exactly 0', fetchCalls === 0);
globalThis.fetch = realFetch;
console.log('UNMEASURED  live fetch (withheld, separate ruling), rendered preview, Daniel live approve click — not claimed.');
finish(report());

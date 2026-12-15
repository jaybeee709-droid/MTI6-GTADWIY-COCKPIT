// Browser Read Stage 0 shadow harness (Wave 2 lane A3, 2026-12-15).
//
// End-to-end proof that Browser Read is SHADOW_OBSERVE only:
// a scenario matrix runs through the real chat surface
// (propose -> owner approve/deny -> 7-step gate) and the real
// Browser Manager request path, with a global-fetch tripwire
// installed for the whole run. Every scenario must record a
// WOULD_ALLOW / WOULD_DENY verdict (or DENIED_BY_OWNER, never
// conflated), withhold execution, issue no fetch plan, return
// no excerpt, and write Ledger + BROWSER_FETCH audit records —
// while the tripwire proves zero live fetches ran.
//
// Allowlist under test is the closed seed: this repo only,
// development branch only (main refused), on github.com and
// raw.githubusercontent.com. Everything else is WOULD_DENY.
//
// This harness complements, and does not replace,
// scripts/workforce-browser-test.mjs (gate units + gateway
// handler with stubbed fetch) and
// scripts/browser-chat-surface-test.mjs (surface units).
// Neither of those installs a fetch tripwire or runs the
// full owner-decision matrix against one audit tally.
//
// Run:  node scripts/browser-read-shadow-harness-test.mjs
// Also discovered by scripts/run-all-tests.mjs (*-test.mjs)
// and wired as `npm run test:browser-shadow`.
// Exit code 0 = every check passed; 1 = at least one failed.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  WORKTREE,
  installLocalStorageShim,
  loadBundled,
  makeChecks,
  finish,
  freshPorts,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();

// --- No-live-fetch tripwire -----------------------------------
// Installed before any bundled module loads and kept for the
// entire run. Any live fetch attempt is counted and throws,
// so a scenario that tried to fetch would fail loudly here
// instead of reaching the network.
let fetchCalls = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = (...args) => {
  fetchCalls += 1;
  throw new Error(`SHADOW HARNESS TRIPWIRE: live fetch attempted (${String(args[0]).slice(0, 80)})`);
};

const ports = await loadBundled('src/workforce/ports.ts', 'ports');
const browser = await loadBundled('src/workforce/browser-manager.ts', 'browser-manager');
const surface = await loadBundled('src/workforce/browser-chat-surface.ts', 'browser-chat-surface');

const { check, report } = makeChecks('browser-read-shadow-harness');
const zero = { missionFetchesThisHour: 0, actorFetchesToday: 0, hostFetchesThisHour: 0 };
const REPO = 'jaybeee709-droid/MTI6-GTADWIY-COCKPIT';

// --- Mode invariant: SHADOW_OBSERVE is the only enabled mode --
{
  const st = browser.getBrowserFetchClassState();
  check('class state is SHADOW_OBSERVE with execution WITHHELD_SHADOW',
    st.mode === 'SHADOW_OBSERVE' && st.status === 'SHADOW / OBSERVE' && st.execution === 'WITHHELD_SHADOW');
  check('shadow grant is owner-approved and scoped to no live fetch',
    st.grant?.approvedBy === 'owner' && /no live fetch/i.test(st.grant.scope));
  check('tool class registered SHADOW / OBSERVE, READ_ONLY / NAVIGATIONAL',
    browser.BROWSER_FETCH_TOOL_CLASS.status === 'SHADOW / OBSERVE' &&
    browser.BROWSER_FETCH_TOOL_CLASS.permissionClass === 'READ_ONLY / NAVIGATIONAL');
  check('enabling without owner approval is refused and changes nothing',
    browser.enableBrowserFetchClass(null).enabled === false &&
    browser.enableBrowserFetchClass({ approvedBy: 'star', scope: 'x', reason: 'x', channel: 'x', approvedAt: 0 }).enabled === false &&
    browser.getBrowserFetchClassState().mode === 'SHADOW_OBSERVE');
  const reenabled = browser.enableBrowserFetchClass(browser.BROWSER_FETCH_SHADOW_GRANT);
  check('owner re-enable can only select SHADOW_OBSERVE (no LIVE mode exists)',
    reenabled.enabled === true && reenabled.mode === 'SHADOW_OBSERVE');
  const src = readFileSync(path.join(WORKTREE, 'src/workforce/browser-manager.ts'), 'utf8');
  check('mode type union is exactly DISABLED | SHADOW_OBSERVE',
    src.includes("export type BrowserFetchClassMode = 'DISABLED' | 'SHADOW_OBSERVE';"));
}

// --- Static no-network scan of the two shadow modules ---------
// Comments stripped first: prose may say "fetch (allowed, ...)"
// but code must contain no network call shape at all.
for (const rel of ['src/workforce/browser-manager.ts', 'src/workforce/browser-chat-surface.ts']) {
  const code = readFileSync(path.join(WORKTREE, rel), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  check(`${rel} contains no live-network call shape`,
    !/\bfetch\s*\(/.test(code) && !/XMLHttpRequest|WebSocket|sendBeacon/.test(code) &&
    !/node:(http|https|net)/.test(code));
}

// --- Allowlist: closed seed, this repo, development only ------
{
  const seed = browser.BROWSER_FETCH_ALLOWLIST_SEED;
  check('allowlist seed is exactly 2 entries, version 1',
    seed.entries.length === 2 && seed.version === 1);
  check('allowlist hosts are github.com + raw.githubusercontent.com only',
    seed.entries.map((e) => e.host).sort().join(',') === 'github.com,raw.githubusercontent.com');
  check('allowlist repo + branch constants are this repo, development',
    browser.BROWSER_FETCH_REPO === REPO && browser.BROWSER_FETCH_ALLOWED_BRANCH === 'development');
  check('every allowlist path rule names development (main never allowed)',
    seed.entries.every((e) => /development/.test(e.pathRule)));
}

// --- Owner-approve scenario matrix through the chat surface ---
// Each case: fresh ports, inert proposal, Daniel approves.
// Expected verdict/code are the shadow record; execution is
// withheld or refused, excerpt is always null, exactly one
// BROWSER_FETCH audit entry and one Ledger subtask are written.
const credsUrl = `https://${'user'}:${'pass'}@github.com/${REPO}`;
const matrix = [
  { name: 'github repo tree/development', url: `https://github.com/${REPO}/tree/development/src`, verdict: 'WOULD_ALLOW', code: null },
  { name: 'github repo root (development context)', url: `https://github.com/${REPO}`, verdict: 'WOULD_ALLOW', code: null },
  { name: 'raw repo file on development', url: `https://raw.githubusercontent.com/${REPO}/development/README.md`, verdict: 'WOULD_ALLOW', code: null },
  { name: 'github tree/main refused', url: `https://github.com/${REPO}/tree/main/src`, verdict: 'WOULD_DENY', code: 'REFUSED_OFF_ALLOWLIST' },
  { name: 'github blob/main refused', url: `https://github.com/${REPO}/blob/main/README.md`, verdict: 'WOULD_DENY', code: 'REFUSED_OFF_ALLOWLIST' },
  { name: 'raw file on main refused', url: `https://raw.githubusercontent.com/${REPO}/main/README.md`, verdict: 'WOULD_DENY', code: 'REFUSED_OFF_ALLOWLIST' },
  { name: 'other repo refused', url: 'https://github.com/other/repo/tree/development', verdict: 'WOULD_DENY', code: 'REFUSED_OFF_ALLOWLIST' },
  { name: 'off-list host refused', url: 'https://example.com/page', verdict: 'WOULD_DENY', code: 'REFUSED_OFF_ALLOWLIST' },
  { name: 'localhost refused (SSRF)', url: 'https://localhost/admin', verdict: 'WOULD_DENY', code: 'REFUSED_SSRF_GUARD' },
  { name: 'RFC-1918 literal refused (SSRF)', url: 'https://192.168.1.1/admin', verdict: 'WOULD_DENY', code: 'REFUSED_SSRF_GUARD' },
  { name: 'non-HTTPS refused (SSRF)', url: `http://github.com/${REPO}`, verdict: 'WOULD_DENY', code: 'REFUSED_SSRF_GUARD' },
  { name: 'credential-carrying URL refused (SSRF)', url: credsUrl, verdict: 'WOULD_DENY', code: 'REFUSED_SSRF_GUARD' },
];

const tally = { WOULD_ALLOW: 0, WOULD_DENY: 0, DENIED_BY_OWNER: 0, auditEntries: 0 };
for (const c of matrix) {
  const { ledger, audit } = freshPorts(ports);
  const { proposal, error } = surface.createBrowserReadProposal({ url: c.url, question: 'Shadow harness read?' });
  check(`[${c.name}] proposal is inert (PROPOSED, no excerpt, no execution)`,
    error === null && proposal.state === 'PROPOSED' && proposal.excerpt === null &&
    proposal.execution === 'NOT_REQUESTED' && audit.entries.length === 0);
  const d = surface.decideBrowserReadProposal(proposal, 'APPROVE', { ledger, audit }, zero);
  tally[d.verdict] += 1;
  tally.auditEntries += audit.entries.length;
  check(`[${c.name}] owner-approved verdict ${c.verdict}${c.code ? ` ${c.code}` : ''}, mode SHADOW_OBSERVE`,
    d.verdict === c.verdict && d.refusalCode === c.code && d.mode === 'SHADOW_OBSERVE');
  check(`[${c.name}] execution withheld/refused, excerpt null (never fabricated)`,
    d.execution === (c.verdict === 'WOULD_ALLOW' ? 'WITHHELD_SHADOW' : 'REFUSED') &&
    d.excerpt === null && d.excerptState === 'NONE_EXECUTION_WITHHELD');
  check(`[${c.name}] exactly one BROWSER_FETCH audit entry, allowlist v1 recorded`,
    audit.entries.length === 1 && audit.entries[0].action === 'BROWSER_FETCH' &&
    audit.entries[0].target.allowlistVersion === '1' &&
    audit.entries[0].result === (c.verdict === 'WOULD_ALLOW' ? 'SUCCESS' : 'DENIED') &&
    audit.entries[0].envelope.whichCapability === 'browser-fetch');
  check(`[${c.name}] Ledger mission + subtask recorded, durability labelled`,
    ledger.getWorkItem(d.missionWorkId)?.kind === 'MISSION' &&
    ledger.getWorkItem(d.subtaskWorkId)?.kind === 'SUBTASK' &&
    ledger.getWorkItem(d.subtaskWorkId)?.parentWorkId === d.missionWorkId &&
    d.ledgerDurability.includes('PORT_STUB'));
}

// Quota refusal through the same surface path (ruled cap).
{
  const { ledger, audit } = freshPorts(ports);
  const { proposal } = surface.createBrowserReadProposal({
    url: `https://github.com/${REPO}/tree/development/src`, question: 'Over quota?',
  });
  const d = surface.decideBrowserReadProposal(proposal, 'APPROVE', { ledger, audit },
    { ...zero, actorFetchesToday: browser.BROWSER_FETCH_RATE_LIMITS.perActorPerDay });
  tally[d.verdict] += 1;
  tally.auditEntries += audit.entries.length;
  check('[quota] at ruled actor cap verdict WOULD_DENY REFUSED_QUOTA, still audited',
    d.verdict === 'WOULD_DENY' && d.refusalCode === 'REFUSED_QUOTA' &&
    d.excerpt === null && audit.entries.length === 1 && audit.entries[0].result === 'DENIED');
}

// --- Owner denial path: gate never runs, verdict stays null ---
{
  const { ledger, audit } = freshPorts(ports);
  const { proposal } = surface.createBrowserReadProposal({
    url: `https://github.com/${REPO}/tree/development/src`, question: 'Owner says no?',
  });
  const d = surface.decideBrowserReadProposal(proposal, 'DENY', { ledger, audit }, zero);
  tally.DENIED_BY_OWNER += 1;
  tally.auditEntries += audit.entries.length;
  check('[owner denial] verdict null — DENIED_BY_OWNER is not WOULD_DENY',
    d.verdict === null && d.ownerDecision === 'DENY' && d.execution === 'NOT_REQUESTED');
  check('[owner denial] no mission, no subtask, excerpt NONE_OWNER_DENIED',
    d.missionWorkId === null && d.subtaskWorkId === null &&
    ledger.listWorkItems().length === 0 &&
    d.excerpt === null && d.excerptState === 'NONE_OWNER_DENIED');
  check('[owner denial] denial itself is audit-recorded (never a silent skip)',
    audit.entries.length === 1 && audit.entries[0].action === 'BROWSER_FETCH' &&
    audit.entries[0].result === 'DENIED' &&
    JSON.stringify(audit.entries[0]).includes('DENIED_BY_OWNER'));
}

// --- Direct request path: allowed is never true, no fetch plan -
{
  const { ledger, audit, permission } = freshPorts(ports);
  const base = {
    actor: { kind: 'owner', id: 'owner', verifiedIdentity: false },
    missionWorkId: 'work-shadow-1', missionApproved: true, missionNamesThisFetch: true,
    scope: {
      actor: 'owner', toolSet: ['browser-fetch'], accessKinds: ['READ'],
      missionBinding: 'work-shadow-1', notBefore: null, notAfter: null, revoked: false,
    },
    counters: zero, question: 'Shadow harness direct read?',
    originatingInstruction: 'Wave 2 A3 shadow harness', instructionSource: 'DANIEL_DIRECT',
  };
  const allow = browser.requestBrowserFetch(ledger, audit, permission,
    { ...base, url: `https://github.com/${REPO}/tree/development/src` });
  check('[direct] WOULD_ALLOW still grants no execution permission and no fetch plan',
    allow.allowed === false && allow.verdict === 'WOULD_ALLOW' &&
    allow.mode === 'SHADOW_OBSERVE' && allow.execution === 'WITHHELD_SHADOW' &&
    allow.fetchPlan === null && allow.subtaskWorkId !== null);
  const deny = browser.requestBrowserFetch(ledger, audit, permission,
    { ...base, url: `https://github.com/${REPO}/tree/main/src` });
  check('[direct] main-branch WOULD_DENY, no fetch plan, both decisions audited',
    deny.allowed === false && deny.verdict === 'WOULD_DENY' &&
    deny.refusalCode === 'REFUSED_OFF_ALLOWLIST' && deny.fetchPlan === null &&
    audit.entries.length === 2 && audit.entries.every((e) => e.action === 'BROWSER_FETCH'));

  // Rollback to DISABLED refuses at the gate; owner grant restores shadow.
  browser.disableBrowserFetchClass();
  const disabled = browser.requestBrowserFetch(ledger, audit, permission,
    { ...base, url: `https://github.com/${REPO}/tree/development/src` });
  check('[disabled] rolled-back class WOULD_DENY REFUSED_NO_PERMISSION, still audited',
    disabled.allowed === false && disabled.verdict === 'WOULD_DENY' &&
    disabled.execution === 'REFUSED_DISABLED' &&
    disabled.refusalCode === 'REFUSED_NO_PERMISSION' && disabled.fetchPlan === null &&
    audit.entries.length === 3);
  browser.enableBrowserFetchClass(browser.BROWSER_FETCH_SHADOW_GRANT);
  check('[disabled] owner grant restores SHADOW_OBSERVE (never a live mode)',
    browser.getBrowserFetchClassState().mode === 'SHADOW_OBSERVE' &&
    browser.getBrowserFetchClassState().execution === 'WITHHELD_SHADOW');
}

// --- Tally + tripwire: the whole run fetched nothing ----------
check('matrix tally: 3 WOULD_ALLOW, 10 WOULD_DENY (incl. quota), 1 DENIED_BY_OWNER',
  tally.WOULD_ALLOW === 3 && tally.WOULD_DENY === 10 && tally.DENIED_BY_OWNER === 1);
check('every matrix decision wrote exactly one audit entry (14 decisions, 14 entries)',
  tally.auditEntries === 14);
check('NO LIVE FETCH: global-fetch tripwire count is exactly 0 for the whole run',
  fetchCalls === 0);
globalThis.fetch = realFetch;

console.log(`\nshadow tally: WOULD_ALLOW=${tally.WOULD_ALLOW} WOULD_DENY=${tally.WOULD_DENY} ` +
  `DENIED_BY_OWNER=${tally.DENIED_BY_OWNER} auditEntries=${tally.auditEntries} liveFetches=${fetchCalls}`);
finish(report());

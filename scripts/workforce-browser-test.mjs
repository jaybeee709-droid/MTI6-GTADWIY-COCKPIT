// Workforce Browser Manager Stage 0 test (Workstream D, PLAN §11).
//
// - Allowlist seed = 2 GitHub entries only; off-list URL refused;
//   SSRF guard (private/resolved-private/redirect-off-list/
//   non-HTTPS refused); gate steps in frozen order; DENIED blocks
//   the fetch (binding); secret-shaped content refused
//   recursively; every fetch (incl. refusals) produces Ledger +
//   Audit entries; Stage 1/2 capabilities absent (no
//   NAVIGATE/CLICK/TYPE vocabulary, no session, no vault).
// - Gateway handler (netlify/functions/mti6-proxy-browser.mjs):
//   allowlist before resolving, resolved-private refused,
//   redirect off-list refused, response capped, secret-shaped
//   refused.
//
// Run:  node scripts/workforce-browser-test.mjs
// Exit code 0 = every check passed; 1 = at least one failed.

import {
  installLocalStorageShim,
  loadBundled,
  makeChecks,
  finish,
  freshPorts,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();

const ports = await loadBundled('src/workforce/ports.ts', 'ports');
const browser = await loadBundled('src/workforce/browser-manager.ts', 'browser-manager');
const gateway = await import('../netlify/functions/mti6-proxy-browser.mjs');

const { check, report } = makeChecks('workforce-browser');
const { ledger, audit, permission } = freshPorts(ports);

// Allowlist seed.
check('allowlist seed is exactly 2 GitHub entries', browser.BROWSER_FETCH_ALLOWLIST_SEED.entries.length === 2);
check('allowlist seed hosts are github.com + raw.githubusercontent.com', (() => {
  const hosts = browser.BROWSER_FETCH_ALLOWLIST_SEED.entries.map((e) => e.host);
  return hosts.includes('github.com') && hosts.includes('raw.githubusercontent.com');
})());
check('allowlist is versioned (version 1)', browser.BROWSER_FETCH_ALLOWLIST_SEED.version === 1);
check('in-scope repo URL at development passes', browser.checkBrowserFetchUrl('https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/tree/development/src').ok);
check('in-scope raw URL at development passes', browser.checkBrowserFetchUrl('https://raw.githubusercontent.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/development/README.md').ok);
check('main branch refused', !browser.checkBrowserFetchUrl('https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/tree/main/src').ok);
check('other repo refused', !browser.checkBrowserFetchUrl('https://github.com/other/repo').ok);
check('off-list host refused', browser.checkBrowserFetchUrl('https://example.com/page').code === 'REFUSED_OFF_ALLOWLIST');
check('non-HTTPS refused (SSRF guard)', browser.checkBrowserFetchUrl('http://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT').code === 'REFUSED_SSRF_GUARD');
check('localhost refused (SSRF guard)', browser.checkBrowserFetchUrl('https://localhost/admin').code === 'REFUSED_SSRF_GUARD');
check('RFC-1918 literal refused (SSRF guard)', browser.checkBrowserFetchUrl('https://192.168.1.1/admin').code === 'REFUSED_SSRF_GUARD');
check('URL carrying credentials refused (SSRF guard)', browser.checkBrowserFetchUrl('https://user:pass@github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT').code === 'REFUSED_SSRF_GUARD');
check('raw URL on another branch refused', !browser.checkBrowserFetchUrl('https://raw.githubusercontent.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/main/README.md').ok);

// Gate: frozen order, binding, disabled-first.
const baseGateInput = {
  actor: { kind: 'owner', id: 'owner', verifiedIdentity: false },
  missionWorkId: 'work-1', missionApproved: true, missionNamesThisFetch: true,
  url: 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/tree/development/src',
  scope: {
    actor: 'owner', toolSet: ['browser-fetch'], accessKinds: ['READ'],
    missionBinding: 'work-1', notBefore: null, notAfter: null, revoked: false,
  },
  counters: { missionFetchesThisHour: 0, actorFetchesToday: 0, hostFetchesThisHour: 0 },
  question: 'What does the README say?',
};
check('browser-fetch class is DISABLED / UNAVAILABLE with grant null', browser.BROWSER_FETCH_TOOL_CLASS.status === 'DISABLED / UNAVAILABLE' && browser.BROWSER_FETCH_TOOL_CLASS.grant === null);
check('gate refuses at step 2 while the class is disabled (binding)', (() => {
  const g = browser.runBrowserFetchGate(baseGateInput, permission);
  return g.allowed === false && g.stepFailed === 2 && g.refusalCode === 'REFUSED_NO_PERMISSION';
})());
check('gate refuses with no actor (step 1, frozen order first)', (() => {
  const g = browser.runBrowserFetchGate({ ...baseGateInput, actor: { kind: 'owner', id: '', verifiedIdentity: false } }, permission);
  return g.stepFailed === 1 && g.refusalCode === 'REFUSED_NO_ACTOR';
})());
check('gate refuses with no mission (step 3)', (() => {
  browser.enableBrowserFetchClass({ approvedBy: 'owner', scope: 'Stage 0 test', reason: 'test', channel: 'chat', approvedAt: Date.now() });
  const g = browser.runBrowserFetchGate({ ...baseGateInput, missionWorkId: null }, permission);
  browser.disableBrowserFetchClass();
  return g.stepFailed === 3 && g.refusalCode === 'REFUSED_NO_MISSION';
})());
check('gate refuses off-list URL (step 4)', (() => {
  browser.enableBrowserFetchClass({ approvedBy: 'owner', scope: 'Stage 0 test', reason: 'test', channel: 'chat', approvedAt: Date.now() });
  const g = browser.runBrowserFetchGate({ ...baseGateInput, url: 'https://example.com/page' }, permission);
  browser.disableBrowserFetchClass();
  return g.stepFailed === 4 && g.refusalCode === 'REFUSED_OFF_ALLOWLIST';
})());
check('gate refuses expired scope (step 5)', (() => {
  browser.enableBrowserFetchClass({ approvedBy: 'owner', scope: 'Stage 0 test', reason: 'test', channel: 'chat', approvedAt: Date.now() });
  const g = browser.runBrowserFetchGate({ ...baseGateInput, scope: { ...baseGateInput.scope, notAfter: Date.now() - 1000 } }, permission);
  browser.disableBrowserFetchClass();
  return g.stepFailed === 5 && g.refusalCode === 'REFUSED_OUT_OF_SCOPE';
})());
check('gate refuses over quota (step 6)', (() => {
  browser.enableBrowserFetchClass({ approvedBy: 'owner', scope: 'Stage 0 test', reason: 'test', channel: 'chat', approvedAt: Date.now() });
  const g = browser.runBrowserFetchGate({ ...baseGateInput, counters: { missionFetchesThisHour: 20, actorFetchesToday: 0, hostFetchesThisHour: 0 } }, permission);
  browser.disableBrowserFetchClass();
  return g.stepFailed === 6 && g.refusalCode === 'REFUSED_QUOTA';
})());
check('gate passes all 7 steps when the class is enabled by Daniel\'s ruling', (() => {
  browser.enableBrowserFetchClass({ approvedBy: 'owner', scope: 'Stage 0 test', reason: 'test', channel: 'chat', approvedAt: Date.now() });
  const g = browser.runBrowserFetchGate(baseGateInput, permission);
  browser.disableBrowserFetchClass();
  return g.allowed === true && g.stepFailed === null;
})());
check('enabling without an owner approval is refused', browser.enableBrowserFetchClass(null).enabled === false);
check('rate limits are RULED (Daniel, 2026-12-08)', browser.BROWSER_FETCH_RATE_LIMITS.status.includes('RULED'));
check('ruled rate limits are 20/mission/hr, 100/actor/day, 60/host/hr, 1500 cap', browser.BROWSER_FETCH_RATE_LIMITS.perMissionPerHour === 20 && browser.BROWSER_FETCH_RATE_LIMITS.perActorPerDay === 100 && browser.BROWSER_FETCH_RATE_LIMITS.perHostPerHour === 60 && browser.BROWSER_FETCH_RATE_LIMITS.responseCapChars === 1500);
check('no silent retry is the ruled retry policy', browser.BROWSER_FETCH_RATE_LIMITS.retry.includes('No silent retry'));
check('counters are labelled ESTIMATE, not measured', browser.BROWSER_FETCH_RATE_LIMITS.counterBasis.includes('ESTIMATE') && browser.BROWSER_FETCH_RATE_LIMITS.counterBasis.includes('not measured'));
check('gate refuses over actor quota (step 6)', (() => {
  browser.enableBrowserFetchClass({ approvedBy: 'owner', scope: 'Stage 0 test', reason: 'test', channel: 'chat', approvedAt: Date.now() });
  const g = browser.runBrowserFetchGate({ ...baseGateInput, counters: { missionFetchesThisHour: 0, actorFetchesToday: 100, hostFetchesThisHour: 0 } }, permission);
  browser.disableBrowserFetchClass();
  return g.stepFailed === 6 && g.refusalCode === 'REFUSED_QUOTA' && g.decisionRecord.inputs.counterBasis.includes('ESTIMATE');
})());
check('gate refuses over host quota (step 6)', (() => {
  browser.enableBrowserFetchClass({ approvedBy: 'owner', scope: 'Stage 0 test', reason: 'test', channel: 'chat', approvedAt: Date.now() });
  const g = browser.runBrowserFetchGate({ ...baseGateInput, counters: { missionFetchesThisHour: 0, actorFetchesToday: 0, hostFetchesThisHour: 60 } }, permission);
  browser.disableBrowserFetchClass();
  return g.stepFailed === 6 && g.refusalCode === 'REFUSED_QUOTA';
})());
check('class returns to DISABLED after test enablement (shadow not enabled)', browser.isBrowserFetchEnabled() === false);

// requestBrowserFetch: every fetch (incl. refusals) → Ledger + Audit.
const auditBefore = audit.entries.length;
const refused = browser.requestBrowserFetch(ledger, audit, permission, {
  ...baseGateInput,
  originatingInstruction: 'Fetch the README',
  instructionSource: 'DANIEL_DIRECT',
});
check('refused fetch still produces a Ledger SUBTASK entry', (() => {
  const sub = ledger.getWorkItem(refused.subtaskWorkId);
  return sub !== null && sub.kind === 'SUBTASK' && sub.capabilitiesRequired.includes('browser-fetch');
})());
check('refused fetch produces a BROWSER_FETCH audit entry', audit.entries.length > auditBefore && audit.entries.some((e) => e.action === 'BROWSER_FETCH' && e.result === 'DENIED'));
check('refused fetch has no fetch plan', refused.allowed === false && refused.fetchPlan === null);
const allowedReq = (() => {
  browser.enableBrowserFetchClass({ approvedBy: 'owner', scope: 'Stage 0 test', reason: 'test', channel: 'chat', approvedAt: Date.now() });
  const r = browser.requestBrowserFetch(ledger, audit, permission, {
    ...baseGateInput,
    originatingInstruction: 'Fetch the README',
    instructionSource: 'DANIEL_DIRECT',
  });
  browser.disableBrowserFetchClass();
  return r;
})();
check('allowed fetch produces a fetch plan with allowlist version + cap', allowedReq.allowed === true && allowedReq.fetchPlan !== null && allowedReq.fetchPlan.allowlistVersion === 1 && allowedReq.fetchPlan.capChars === 1500);
check('allowed fetch produces a BROWSER_FETCH audit entry (SUCCESS)', audit.entries.some((e) => e.action === 'BROWSER_FETCH' && e.result === 'SUCCESS'));

// capFetchReturn: capped, raw/UNVERIFIED, secret-shaped refused.
check('fetch return is capped at 1,500 chars', browser.capFetchReturn('x'.repeat(5000), 'https://github.com/x', 'work-1', 'q?', Date.now()).excerpt.length === 1500);
check('fetch return is raw/UNVERIFIED with provenance', (() => {
  const r = browser.capFetchReturn('hello', 'https://github.com/x', 'work-1', 'q?', Date.now());
  return r.provenance.truth === 'UNVERIFIED' && r.provenance.freshness === 'LIVE' && r.secretRefused === null;
})());
check('secret-shaped fetch return refused recursively', (() => {
  const r = browser.capFetchReturn('token ghp_abc123def456', 'https://github.com/x', 'work-1', 'q?', Date.now());
  return r.secretRefused !== null && r.excerpt === '';
})());

// Stage 1/2 capabilities absent.
check('no NAVIGATE/CLICK/TYPE vocabulary, no session, no vault', (() => {
  const absent = browser.STAGE_1_2_ABSENT;
  return absent.includes('NAVIGATE') && absent.includes('CLICK') && absent.includes('TYPE') && absent.includes('SESSION') && absent.includes('VAULT');
})());

// Gateway handler.
const stubFetch = async (url) => ({
  status: 200,
  ok: true,
  headers: { get: () => null },
  text: async () => '# MTI6\nHello.',
});
const stubLookup = (host, opts, cb) => cb(null, [{ address: '140.82.114.4' }]);
const okRes = await gateway.handleBrowserFetch(
  { url: 'https://raw.githubusercontent.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/development/README.md', missionWorkId: 'work-1', question: 'What does the README say?' },
  { fetchImpl: stubFetch, lookupFn: stubLookup },
);
const okBody = await okRes.json();
check('gateway fetch succeeds for an in-allowlist URL', okRes.ok === true && okBody?.data?.excerpt === '# MTI6\nHello.');
check('gateway return carries UNVERIFIED provenance + allowlist version', okBody?.data?.provenance?.truth === 'UNVERIFIED' && okBody?.data?.allowlistVersion === 1);
check('gateway refuses a fetch with no mission binding', (await gateway.handleBrowserFetch(
  { url: 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT' },
  { fetchImpl: stubFetch, lookupFn: stubLookup },
)).ok === false);
check('gateway refuses an off-list URL', (await gateway.handleBrowserFetch(
  { url: 'https://example.com/page', missionWorkId: 'work-1' },
  { fetchImpl: stubFetch, lookupFn: stubLookup },
)).ok === false);
check('gateway refuses a host resolving privately (DNS rebinding)', (await gateway.handleBrowserFetch(
  { url: 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT', missionWorkId: 'work-1' },
  { fetchImpl: stubFetch, lookupFn: (h, o, cb) => cb(null, [{ address: '10.0.0.5' }]) },
)).ok === false);
check('gateway refuses a redirect leaving the allowlist', (await gateway.handleBrowserFetch(
  { url: 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT', missionWorkId: 'work-1' },
  {
    fetchImpl: async () => ({ status: 302, ok: false, headers: { get: (n) => (n === 'location' ? 'https://example.com/evil' : null) }, text: async () => '' }),
    lookupFn: stubLookup,
  },
)).ok === false);
check('gateway refuses secret-shaped content', (await gateway.handleBrowserFetch(
  { url: 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT', missionWorkId: 'work-1' },
  {
    fetchImpl: async () => ({ status: 200, ok: true, headers: { get: () => null }, text: async () => 'api_key=sk-live-abc123' }),
    lookupFn: stubLookup,
  },
)).ok === false);
check('gateway caps long responses at 1,500 chars', (await (await gateway.handleBrowserFetch(
  { url: 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT', missionWorkId: 'work-1' },
  {
    fetchImpl: async () => ({ status: 200, ok: true, headers: { get: () => null }, text: async () => 'y'.repeat(5000) }),
    lookupFn: stubLookup,
  },
)).json()).data?.excerpt?.length === 1500);

finish(report());

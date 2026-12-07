// F3 Part 1 — hash-chain + append-only + bot-browser merge verification.
//
// Runs the src/ modules in Node (esbuild bundles, in-memory localStorage
// shim) and checks: the hash chain verifies, content/link tampering is
// detected, legacy records verify as LEGACY, protected records survive
// the cap, the quota guard lands records by eviction, the production
// clear/reset functions refuse (TEST-ONLY variants still clear), the
// grant stream protects evidence, the bot-browser log merges into the
// audit trail, and audit timestamps normalize ISO -> ms on load.
//
// Run:  node scripts/f3-audit-chain-test.mjs   (from the worktree root)
// Exit code 0 = every check passed; 1 = at least one failed.
// Builds bundles into a temp dir; writes nothing into the repo.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WORKTREE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ESBUILD = path.join(WORKTREE, 'node_modules', '.bin', 'esbuild');
const TMP = mkdtempSync(path.join(tmpdir(), 'f3-chain-test-'));
const bundle = (entry, out) =>
  execFileSync(
    ESBUILD,
    [path.join(WORKTREE, entry), '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`],
    { stdio: 'pipe' },
  );
bundle('src/audit-trail.ts', path.join(TMP, 'audit-trail.mjs'));
bundle('src/tool-router.ts', path.join(TMP, 'tool-router.mjs'));
bundle('src/bot-browser.ts', path.join(TMP, 'bot-browser.mjs'));
for (const m of ['knowledge-events', 'registry-events', 'mission-events']) {
  bundle(`src/${m}.ts`, path.join(TMP, `${m}.js`));
}


const store = new Map();
let byteLimit = Infinity;
const warnings = [];
const origWarn = console.warn;
console.warn = (...args) => {
  warnings.push(args.join(' '));
};

globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => {
    if (String(v).length > byteLimit) {
      const e = new Error('QuotaExceededError: storage quota exceeded');
      e.name = 'QuotaExceededError';
      throw e;
    }
    store.set(k, String(v));
  },
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
  get length() {
    return store.size;
  },
  key: (i) => [...store.keys()][i] ?? null,
};

globalThis.window = globalThis;

const audit = await import('file://' + path.join(TMP, 'audit-trail.mjs'));
const settle = () => new Promise((r) => setTimeout(r, 50));
const router = await import('file://' + path.join(TMP, 'tool-router.mjs'));
const browser = await import('file://' + path.join(TMP, 'bot-browser.mjs'));

let pass = 0;
let fail = 0;
function check(name, cond, extra = '') {
  if (cond) {
    pass += 1;
    console.log(`PASS ${name}`);
  } else {
    fail += 1;
    console.log(`FAIL ${name} ${extra}`);
  }
}

const AUDIT_KEY = 'mti6_audit_trail_v1';
const DECISIONS_KEY = 'mti6_tool_decisions_v1';
const GRANTS_KEY = 'mti6_tool_grants_v1';
const BROWSER_LOG_KEY = 'mti6_bot_browser_log_v1';

function seedAudit(records) {
  store.set(AUDIT_KEY, JSON.stringify(records));
}
function readAuditRaw() {
  return JSON.parse(store.get(AUDIT_KEY) ?? '[]');
}
function baseRecord(overrides) {
  return {
    recordId: `audit-test-${Math.random().toString(36).slice(2, 8)}`,
    at: 1700000000000,
    actor: { kind: 'owner' },
    target: { kind: 'system' },
    action: 'MISSION_CREATED',
    inputs: {},
    outputs: {},
    result: 'SUCCESS',
    reason: 'test',
    approval: null,
    gateType: 'Confirmation',
    retention: 'operational',
    ...overrides,
  };
}

/* --- A. Chain basics --- */
store.clear();
audit.recordAuditEvent({
  actor: { kind: 'owner' },
  target: { kind: 'system' },
  action: 'MISSION_CREATED',
  inputs: {},
  outputs: {},
  result: 'SUCCESS',
  reason: 'chain test 1',
  approval: null,
  gateType: 'Confirmation',
});
audit.recordAuditEvent({
  actor: { kind: 'owner' },
  target: { kind: 'system' },
  action: 'APPROVAL_GRANTED',
  inputs: {},
  outputs: {},
  result: 'SUCCESS',
  reason: 'chain test 2',
  approval: {
    approvedBy: 'owner',
    approvedAt: 1700000000000,
    scope: 'test',
    reason: 'test',
    channel: 'chat',
  },
  gateType: 'Approval',
});
audit.recordAuditEvent({
  actor: { kind: 'star' },
  target: { kind: 'knowledge', domain: 'test' },
  action: 'KNOWLEDGE_DENIED',
  inputs: {},
  outputs: {},
  result: 'DENIED',
  reason: 'chain test 3',
  approval: null,
  gateType: 'Read',
});
await audit.flushAuditChain();
let events = audit.loadAuditEvents();
check('A1 three records stored', events.length === 3, `got ${events.length}`);
check(
  'A2 genesis prevHash',
  events[0].prevHash === 'GENESIS',
  `got ${events[0].prevHash}`,
);
check(
  'A3 chain links',
  events[1].prevHash === events[0].hash && events[2].prevHash === events[1].hash,
);
check('A4 hashes are 64-hex', events.every((e) => /^[0-9a-f]{64}$/.test(e.hash)));
let v = await audit.verifyAuditChain();
check('A5 verify VALID', v.status === 'VALID' && v.checked === 3 && v.legacy === 0, JSON.stringify(v));

/* --- A6. Tamper: content --- */
let raw = readAuditRaw();
raw[1].reason = 'TAMPERED REASON';
store.set(AUDIT_KEY, JSON.stringify(raw));
v = await audit.verifyAuditChain();
check('A6 content tamper detected', v.status === 'TAMPERED' && v.firstBadIndex === 1, JSON.stringify(v));

/* --- A7. Tamper: link --- */
raw = readAuditRaw();
raw[1].reason = 'chain test 2';
raw[2].prevHash = 'deadbeef'.repeat(8);
store.set(AUDIT_KEY, JSON.stringify(raw));
v = await audit.verifyAuditChain();
check('A7 link tamper detected', v.status === 'TAMPERED' && v.firstBadIndex === 2, JSON.stringify(v));

/* --- B. Legacy prefix --- */
store.clear();
seedAudit([
  baseRecord({ recordId: 'audit-legacy-1', reason: 'legacy 1' }),
  baseRecord({ recordId: 'audit-legacy-2', reason: 'legacy 2' }),
]);
audit.recordAuditEvent({
  actor: { kind: 'owner' },
  target: { kind: 'system' },
  action: 'MISSION_CREATED',
  inputs: {},
  outputs: {},
  result: 'SUCCESS',
  reason: 'first chained',
  approval: null,
  gateType: 'Confirmation',
});
await audit.flushAuditChain();
events = audit.loadAuditEvents();
check('B1 legacy + new stored', events.length === 3, `got ${events.length}`);
v = await audit.verifyAuditChain();
check(
  'B2 verify LEGACY (2 legacy, 1 checked)',
  v.status === 'LEGACY' && v.legacy === 2 && v.checked === 1,
  JSON.stringify(v),
);

/* --- C. Retention / cap --- */
store.clear();
const seeded = [];
for (let i = 0; i < 205; i += 1) {
  seeded.push(baseRecord({ recordId: `audit-op-${i}`, reason: `op ${i}` }));
}
seeded.push(
  baseRecord({
    recordId: 'audit-prot-1',
    action: 'APPROVAL_GRANTED',
    retention: 'protected',
    approval: {
      approvedBy: 'owner',
      approvedAt: 1700000000000,
      scope: 'test',
      reason: 'test',
      channel: 'chat',
    },
  }),
);
seeded.push(
  baseRecord({
    recordId: 'audit-prot-2',
    action: 'DEPLOYMENT_APPROVED',
    retention: 'protected',
  }),
);
seedAudit(seeded);
audit.recordAuditEvent({
  actor: { kind: 'owner' },
  target: { kind: 'system' },
  action: 'MISSION_CREATED',
  inputs: {},
  outputs: {},
  result: 'SUCCESS',
  reason: 'new operational',
  approval: null,
  gateType: 'Confirmation',
});
await audit.flushAuditChain();
events = audit.loadAuditEvents();
const prot = events.filter((e) => e.retention === 'protected');
const op = events.filter((e) => e.retention === 'operational');
check('C1 protected never evicted', prot.length === 2, `got ${prot.length}`);
check('C2 operational capped at 200', op.length === 200, `got ${op.length}`);
check(
  'C3 newest operational kept',
  op[op.length - 1].reason === 'new operational',
  `last: ${op[op.length - 1]?.reason}`,
);

/* --- D. Quota guard --- */
store.clear();
const quotaSeed = [];
for (let i = 0; i < 10; i += 1) {
  quotaSeed.push(baseRecord({ recordId: `audit-q-${i}`, reason: `quota ${i}` }));
}
seedAudit(quotaSeed);
const fullLen = store.get(AUDIT_KEY).length;
byteLimit = Math.floor(fullLen * 0.7);
audit.recordAuditEvent({
  actor: { kind: 'owner' },
  target: { kind: 'system' },
  action: 'MISSION_CREATED',
  inputs: {},
  outputs: {},
  result: 'SUCCESS',
  reason: 'quota test record',
  approval: null,
  gateType: 'Confirmation',
});
await audit.flushAuditChain();
byteLimit = Infinity;
events = audit.loadAuditEvents();
check(
  'D1 quota: new record landed via eviction',
  events.some((e) => e.reason === 'quota test record'),
  `stored ${events.length}`,
);
check(
  'D2 quota: store shrank (eviction happened)',
  events.length < 11,
  `stored ${events.length}`,
);

/* --- E. Clear stubs refuse; ForTests clear --- */
store.clear();
const decisionEntry = {
  at: 1700000000000,
  toolId: 'knowledge',
  classId: 'knowledge',
  intent: 'read',
  decision: 'ALLOWED',
  reason: 'test',
  permission: 'READ_ONLY',
  approvalRequired: false,
  accessKinds: ['READ'],
  requestedAccessKinds: ['READ'],
  actor: { kind: 'owner' },
  deniedBy: null,
  decidedBy: 'router',
  scope: null,
  scopeMatch: 'no-scope',
};
store.set(DECISIONS_KEY, JSON.stringify([decisionEntry]));
const grantEntry = {
  at: 1700000000000,
  kind: 'SCOPE_GRANTED',
  scopeId: 'scope-1',
  actor: { kind: 'owner' },
  toolIds: ['knowledge'],
  accessKinds: ['READ'],
  reason: 'test grant',
};
store.set(GRANTS_KEY, JSON.stringify([grantEntry]));
warnings.length = 0;
check('E1 clearDecisionLog refuses', router.clearDecisionLog() === false);
check(
  'E2 decision log intact after refused clear',
  router.loadToolDecisions().length === 1,
);
check('E3 clearGrantEvents refuses', router.clearGrantEvents() === false);
check('E4 grant stream intact after refused clear', router.loadToolGrantEvents().length === 1);
check('E5 resetRegistry refuses', router.resetRegistry() === false);
check(
  'E6 logs intact after refused reset',
  router.loadToolDecisions().length === 1 && router.loadToolGrantEvents().length === 1,
);
check(
  'E7 stubs warned',
  warnings.some((w) => w.includes('append-only')),
  warnings.join(' | '),
);
check('E8 clearDecisionLogForTests clears', router.clearDecisionLogForTests() === true);
check('E9 decision log empty after test clear', router.loadToolDecisions().length === 0);
check('E10 clearGrantEventsForTests clears', router.clearGrantEventsForTests() === true);
check('E11 grant stream empty after test clear', router.loadToolGrantEvents().length === 0);
store.set(DECISIONS_KEY, JSON.stringify([decisionEntry]));
store.set(GRANTS_KEY, JSON.stringify([grantEntry]));
check('E12 resetRegistryForTests clears', router.resetRegistryForTests() === true);
check(
  'E13 both keys gone after test reset',
  router.loadToolDecisions().length === 0 && router.loadToolGrantEvents().length === 0,
);

/* --- E14. Grant-stream cap protects evidence --- */
store.clear();
const grants = [];
for (let i = 0; i < 205; i += 1) {
  grants.push({
    at: 1700000000000 + i,
    kind: 'SCOPE_PROPOSED',
    scopeId: `scope-p-${i}`,
    actor: { kind: 'owner' },
    toolIds: ['knowledge'],
    accessKinds: ['READ'],
    reason: 'proposed',
  });
}
grants.unshift({
  at: 1700000000000,
  kind: 'SCOPE_GRANTED',
  scopeId: 'scope-keep',
  actor: { kind: 'owner' },
  toolIds: ['knowledge'],
  accessKinds: ['READ'],
  reason: 'keep me',
});
store.set(GRANTS_KEY, JSON.stringify(grants));
const loadedGrants = router.loadToolGrantEvents();
check(
  'E14 grant evidence protected from cap',
  loadedGrants.some((g) => g.scopeId === 'scope-keep'),
  `loaded ${loadedGrants.length}`,
);
check(
  'E15 grant stream capped (evidence + 200 others)',
  loadedGrants.length === 201,
  `loaded ${loadedGrants.length}`,
);

/* --- F. Bot-browser merge --- */
store.clear();
browser.approveBuildForBrowser('build-1');
await settle();
events = audit.loadAuditEvents();
check(
  'F1 build-item approval in trail',
  events.some(
    (e) =>
      e.action === 'APPROVAL_GRANTED' &&
      e.inputs.browserApproval === true &&
      e.approval !== null,
  ),
  `trail: ${events.map((e) => e.action).join(',')}`,
);
const returned = browser.recordBrowserAction({
  principalId: 'star',
  buildItemId: 'build-1',
  action: 'open pulls',
  page: '/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/pulls',
  result: 'OPENED_FOR_OWNER',
  detail: 'Opened for the owner.',
});
check(
  'F2 recordBrowserAction returns entry immediately (pending)',
  returned.length === 1 && returned[0].result === 'OPENED_FOR_OWNER',
  `returned ${returned.length}`,
);
await settle();
events = audit.loadAuditEvents();
const bbTrail = events.filter((e) => e.inputs.browserAction === true);
check('F3 page-open mirrored in trail', bbTrail.length === 1, `trail browser: ${bbTrail.length}`);
check(
  'F4 page-open action is APPROVAL_GRANTED (no BROWSER_* action)',
  bbTrail[0].action === 'APPROVAL_GRANTED' && bbTrail[0].result === 'SUCCESS',
  bbTrail[0].action,
);
check(
  'F5 no BROWSER_* action exists in trail',
  events.every((e) => !e.action.startsWith('BROWSER')),
);
const logAfterFlush = browser.loadBrowserLog();
check(
  'F6 loadBrowserLog dedupes pending vs stored',
  logAfterFlush.length === 1,
  `log: ${logAfterFlush.length}`,
);
check('F7 log entry keeps bb id + numeric at', typeof logAfterFlush[0].at === 'number');
browser.recordBrowserAction({
  principalId: null,
  buildItemId: null,
  action: 'open pulls',
  page: '/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/pulls',
  result: 'REFUSED_NO_BUILD_TASK',
  detail: 'No build task.',
});
await settle();
events = audit.loadAuditEvents();
const refusals = events.filter(
  (e) => e.inputs.browserAction === true && e.action === 'APPROVAL_DENIED',
);
check('F8 refusal mirrored as APPROVAL_DENIED', refusals.length === 1, `refusals: ${refusals.length}`);
check(
  'F9 refusal result is DENIED',
  refusals[0]?.result === 'DENIED',
  refusals[0]?.result,
);
/* Legacy log entry (pre-F3, ISO at) still reads, normalized to ms. */
const legacyEntry = {
  id: 'bb-legacy-1',
  at: '2026-12-01T10:00:00.000Z',
  principalId: 'star',
  buildItemId: 'build-0',
  action: 'open tree',
  page: '/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/tree/development',
  result: 'OPENED_FOR_OWNER',
  detail: 'legacy entry',
};
store.set(BROWSER_LOG_KEY, JSON.stringify([legacyEntry]));
const logWithLegacy = browser.loadBrowserLog();
check(
  'F10 legacy log entry reads, at normalized to ms',
  logWithLegacy.some((a) => a.id === 'bb-legacy-1' && a.at === Date.parse('2026-12-01T10:00:00.000Z')),
  `log ids: ${logWithLegacy.map((a) => a.id).join(',')}`,
);
check(
  'F11 log newest-first',
  logWithLegacy[0].at >= logWithLegacy[logWithLegacy.length - 1].at,
);
browser.revokeBuildForBrowser('build-1');
await settle();
events = audit.loadAuditEvents();
check(
  'F12 revoke mirrored as APPROVAL_REVOKED',
  events.some((e) => e.action === 'APPROVAL_REVOKED' && e.inputs.browserApproval === true),
);

/* --- G. Timestamp normalization on load (lazy migration) --- */
const knowledge = await import('file://' + path.join(TMP, 'knowledge-events.js'));
const registry = await import('file://' + path.join(TMP, 'registry-events.js'));
const missionEvents = await import('file://' + path.join(TMP, 'mission-events.js'));

store.clear();
store.set(
  'mti6_knowledge_events_v1',
  JSON.stringify([
    {
      kind: 'KNOWLEDGE_DENIED',
      at: '2026-12-01T10:00:00.000Z',
      principalId: 'star',
      by: 'star',
      detail: 'legacy iso',
    },
  ]),
);
let ke = knowledge.loadKnowledgeEvents();
check(
  'G1 knowledge ISO at normalizes to ms',
  ke.length === 1 && ke[0].at === Date.parse('2026-12-01T10:00:00.000Z'),
  `at: ${ke[0]?.at}`,
);
knowledge.recordKnowledgeEvent({
  kind: 'KNOWLEDGE_FAILED',
  principalId: 'star',
  by: 'star',
  detail: 'new event',
});
ke = knowledge.loadKnowledgeEvents();
check(
  'G2 knowledge writer emits ms number',
  ke.some((e) => e.kind === 'KNOWLEDGE_FAILED' && typeof e.at === 'number'),
);

store.set(
  'mti6_registry_events_v1',
  JSON.stringify([
    {
      kind: 'REGISTRY_PERMISSION_SET',
      at: '2026-12-01T11:00:00.000Z',
      principalId: 'star',
      by: 'owner',
      detail: 'legacy iso',
    },
  ]),
);
let re = registry.loadRegistryEvents();
check(
  'G3 registry ISO at normalizes to ms',
  re.length === 1 && re[0].at === Date.parse('2026-12-01T11:00:00.000Z'),
);
registry.recordRegistryEvent({
  kind: 'REGISTRY_KNOWLEDGE_SET',
  principalId: 'star',
  by: 'owner',
  detail: 'new event',
});
re = registry.loadRegistryEvents();
check(
  'G4 registry writer emits ms number',
  re.some((e) => e.kind === 'REGISTRY_KNOWLEDGE_SET' && typeof e.at === 'number'),
);

store.set(
  'mti6_mission_events_v1',
  JSON.stringify([
    {
      eventId: 'evt-legacy-1',
      missionId: 'mission-1',
      kind: 'MISSION_CREATED',
      at: '2026-12-01T12:00:00.000Z',
      by: 'owner',
      from: null,
      to: 'DRAFT',
      note: 'legacy iso',
    },
  ]),
);
let me = missionEvents.loadMissionEvents();
check(
  'G5 mission ISO at normalizes to ms',
  me.length === 1 && me[0].at === Date.parse('2026-12-01T12:00:00.000Z'),
);
missionEvents.recordMissionEvent({
  missionId: 'mission-1',
  kind: 'MISSION_STATE',
  by: 'owner',
  from: 'DRAFT',
  to: 'READY',
  note: 'new event',
});
me = missionEvents.loadMissionEvents();
check(
  'G6 mission writer emits ms number',
  me.some((e) => e.kind === 'MISSION_STATE' && typeof e.at === 'number'),
);

console.log(`\n${pass} passed, ${fail} failed`);
rmSync(TMP, { recursive: true, force: true });
process.exit(fail === 0 ? 0 : 1);

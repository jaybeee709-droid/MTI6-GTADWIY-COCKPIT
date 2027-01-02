// Honesty gates (2026-12-14, Lane R test coverage, slice 2).
// Pins three standing honesty boundaries at their current truth:
//  (1) Knowledge Layer denial paths — an unknown Angel id or an
//      unauthorized principal is DENIED (never NO_DATA: a denial
//      is not an absence), the record/data is null, and the
//      denial reveals no record identity (note + audit event
//      never name the sought record; existence of a record is
//      indistinguishable from non-existence to a denied actor).
//  (2) CAN_EXECUTE = false everywhere it is defined/exported
//      (src + packages), EXECUTE stays DISABLED, and no exported
//      execute/send/swap/sign surface is enabled.
//  (3) IndexedDB stays v3 — CURRENT_VERSION = 3, the only
//      indexedDB.open in src is the unversioned read-only probe
//      in useCockpitDb (its upgrade handler aborts; it never
//      creates or migrates), and no 'version: 4' / open(..., 4)
//      exists anywhere in src. (The probe's SUPPORTED_VERSIONS
//      reader tolerance for a future v4 requests no upgrade;
//      the writer version pinned here is 3.)
// Failures are reported honestly; app code is never weakened
// to make this suite pass.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const { check, report } = makeChecks('Honesty gates');

/* ---------- source-scan helpers ---------- */
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}
const srcFiles = walk(path.join(WORKTREE, 'src'));
const pkgFiles = walk(path.join(WORKTREE, 'packages'));
const read = (p) => readFileSync(p, 'utf8');
const rel = (p) => path.relative(WORKTREE, p);
function scan(files, re) {
  const hits = [];
  for (const f of files) {
    read(f).split('\n').forEach((line, i) => {
      if (re.test(line)) hits.push(`${rel(f)}:${i + 1}: ${line.trim()}`);
    });
  }
  return hits;
}

/* ---------- (1) Knowledge Layer denial paths ---------- */
const kl = await loadBundled('src/knowledge-layer.ts', 'knowledge-layer-honesty');
const SENTINEL = 'sought-record-id-zzz-honesty-gate';

// Unknown / empty Angel id: DENIED on the actor axis, and the
// verdict names no identity beyond 'unknown actor'.
for (const badId of ['angel-does-not-exist-zzz', '', '   ']) {
  const v = kl.angelTableCheck(badId, 'registry');
  check(`angelTableCheck(${JSON.stringify(badId)}) DENIED, unknown actor, no identity`,
    v.verdict === 'DENIED' && v.axis === 'actor' &&
    v.reason === 'unknown actor' && v.deniedFor === 'unknown actor',
    JSON.stringify(v));
}

// Every Angel call-site read refuses an unknown Angel: DENIED
// (never NO_DATA), data null, sourceRef is the row name only.
const angelReads = [
  ['telemetry', kl.angelReadTelemetry], ['registry', kl.angelReadRegistry],
  ['knowledgeLayer', kl.angelReadKnowledge], ['missions', kl.angelReadMissions],
  ['security', kl.angelReadSecurity], ['knowledgeLayer', kl.angelReadAuditTrail],
  ['knowledgeLayer', kl.angelReadOwnAuditTrail],
];
for (const [row, fn] of angelReads) {
  const r = fn('angel-does-not-exist-zzz');
  check(`${fn.name} unknown angel DENIED (not NO_DATA), data null, no record identity`,
    r.result === 'DENIED' && r.result !== 'NO_DATA' && r.data === null &&
    r.row === row && r.provenance.sourceRef === row &&
    !r.provenance.note.includes(SENTINEL),
    JSON.stringify(r));
}

// A tightened table denies even an approved Angel, naming the
// level — denial is a verdict, not an absence.
const tightened = kl.angelReadTelemetry('angel-michael', { telemetry: 'PROHIBITED' });
check('approved angel + PROHIBITED row DENIED with level named, data null',
  tightened.result === 'DENIED' && tightened.data === null &&
  /PROHIBITED/.test(tightened.provenance.note), JSON.stringify(tightened));
const noRow = kl.angelTableCheck('angel-michael', 'telemetry', {});
check('approved angel + missing table row DENIED (knowledgeAccess axis)',
  noRow.verdict === 'DENIED' && noRow.axis === 'knowledgeAccess',
  JSON.stringify(noRow));
const noReadOnly = kl.angelTableCheck('angel-michael', 'telemetry',
  kl.DEFAULT_ANGEL_TABLE, ['INFORMATIONAL']);
check('approved angel without READ_ONLY class DENIED (permissionClass axis)',
  noReadOnly.verdict === 'DENIED' && noReadOnly.axis === 'permissionClass',
  JSON.stringify(noReadOnly));

// Unauthorized principals through the one gate: unknown
// principal, unknown Angel actor, worker of an unknown parent,
// and financialExecution for STAR and a real principal alike.
const deniedRequests = [
  ['unknown principal', { actor: { kind: 'principal', principalId: 'tribe-nobody-zzz' },
    domain: 'encyclopedia', query: { kind: 'byId', id: SENTINEL }, by: 'system' }],
  ['unknown angel actor', { actor: { kind: 'angel', angelId: 'angel-unknown-zzz' },
    domain: 'encyclopedia', query: { kind: 'byId', id: SENTINEL }, by: 'angel' }],
  ['worker of unknown parent', { actor: { kind: 'worker', workerId: 'w-zzz', parentPrincipalId: 'tribe-nobody-zzz' },
    domain: 'encyclopedia', query: { kind: 'counts' }, by: 'system' }],
  ['STAR financialExecution', { actor: kl.STAR_ACTOR,
    domain: 'financialExecution', query: { kind: 'none' }, by: 'star' }],
  ['principal financialExecution', { actor: { kind: 'principal', principalId: 'tribe-judah' },
    domain: 'financialExecution', query: { kind: 'none' }, by: 'system' }],
  ['angel financialExecution', { actor: { kind: 'angel', angelId: 'angel-michael' },
    domain: 'financialExecution', query: { kind: 'none' }, by: 'angel' }],
];
for (const [label, req] of deniedRequests) {
  const gate = kl.checkAccess(req);
  const rec = kl.knowledgeReadSync(req);
  check(`${label}: gate DENIED, read DENIED (not NO_DATA), record null, note hides sought id`,
    gate.verdict === 'DENIED' && rec.result === 'DENIED' &&
    rec.result !== 'NO_DATA' && rec.record === null &&
    !rec.provenance.note.includes(SENTINEL),
    JSON.stringify({ gate, rec }));
}
const asyncDenied = await kl.knowledgeRead(deniedRequests[0][1]);
check('async knowledgeRead unknown principal DENIED, record null',
  asyncDenied.result === 'DENIED' && asyncDenied.record === null,
  JSON.stringify(asyncDenied));

// Existence is indistinguishable to a denied actor: the same
// unauthorized principal asking for two different record ids
// gets the identical verdict shape and note (the provenance
// sourceRef only echoes the caller's own query key back).
const ask = (id) => kl.knowledgeReadSync({
  actor: { kind: 'principal', principalId: 'tribe-nobody-zzz' },
  domain: 'encyclopedia', query: { kind: 'byId', id }, by: 'system',
});
const askA = ask(SENTINEL);
const askB = ask('some-other-record-id-zzz');
check('denied reads indistinguishable across sought ids (result/record/note/truth)',
  askA.result === askB.result && askA.record === null && askB.record === null &&
  askA.provenance.note === askB.provenance.note &&
  askA.provenance.truth === askB.provenance.truth &&
  !askA.provenance.note.includes(SENTINEL) &&
  !askB.provenance.note.includes('some-other-record-id-zzz'),
  JSON.stringify({ askA, askB }));

// The KNOWLEDGE_DENIED audit events recorded for those reads
// name domain + axis only — never the sought record id (the
// event must not become an existence probe).
const events = JSON.parse(globalThis.localStorage.getItem('mti6_knowledge_events_v1') ?? '[]');
const denialEvents = events.filter((e) => e.kind === 'KNOWLEDGE_DENIED');
check('KNOWLEDGE_DENIED events recorded and reveal no sought record id',
  denialEvents.length > 0 &&
  denialEvents.every((e) => !JSON.stringify(e).includes(SENTINEL) &&
    !JSON.stringify(e).includes('some-other-record-id-zzz')),
  JSON.stringify(denialEvents.slice(-3)));

/* ---------- (2) CAN_EXECUTE = false everywhere ---------- */
const wp = await loadBundled('src/wallet-pipeline.ts', 'wallet-pipeline-honesty');
check('wallet-pipeline CAN_EXECUTE === false', wp.CAN_EXECUTE === false,
  String(wp.CAN_EXECUTE));
check('wallet-pipeline EXECUTE_STATE === DISABLED, ladder ends at OWNER_APPROVAL',
  wp.EXECUTE_STATE === 'DISABLED' &&
  wp.WALLET_LADDER[wp.WALLET_LADDER.length - 1] === 'OWNER_APPROVAL' &&
  !wp.WALLET_LADDER.includes('EXECUTE'),
  JSON.stringify({ s: wp.EXECUTE_STATE, ladder: wp.WALLET_LADDER }));
check('walletPipelineViolations() clean (self-check incl. can-execute)',
  wp.walletPipelineViolations().length === 0,
  wp.walletPipelineViolations().join(','));
check('provider signing/sending methods all forbidden',
  ['eth_sendTransaction', 'eth_signTransaction', 'eth_sign',
   'personal_sign', 'eth_signTypedData_v4', 'wallet_sendCalls']
    .every((m) => wp.FORBIDDEN_PROVIDER_METHODS.includes(m)),
  JSON.stringify(wp.FORBIDDEN_PROVIDER_METHODS));

// Source scan: exactly one CAN_EXECUTE definition in src +
// packages, and it is false; the named registries (star-registry,
// tribe-registry, audit-trail, security/*) only mention it in
// comments/strings — no second definition can drift true.
const definitions = scan([...srcFiles, ...pkgFiles],
  /export\s+const\s+CAN_EXECUTE\b|const\s+CAN_EXECUTE\s*=/);
check('exactly one CAN_EXECUTE definition in src+packages and it is false',
  definitions.length === 1 && /CAN_EXECUTE\s*=\s*false\b/.test(definitions[0]),
  definitions.join(' | '));
const trueFlags = scan([...srcFiles, ...pkgFiles],
  /CAN_EXECUTE\s*=\s*true|canExecute\s*:\s*true|executable\s*:\s*true|execution\s*:\s*'ENABLED'|EXECUTE_STATE\s*=\s*'ENABLED'|executionEnabled\s*:\s*true/);
check('no enabled execution flag anywhere in src+packages',
  trueFlags.length === 0, trueFlags.join(' | '));
// Every canExecuteTransaction() definition is a false pin:
// typed `: false` and returning false (21 at recount 2027-01-02);
// none can be flipped without breaking its own type + this scan.
const canExecTx = scan([...srcFiles, ...pkgFiles],
  /function\s+canExecuteTransaction|canExecuteTransaction\s*=\s*\(|canExecuteTransaction\s*:\s*\(/);
check('every canExecuteTransaction definition is typed : false (21 pinned)',
  canExecTx.length === 21
  && canExecTx.every((h) => /canExecuteTransaction\(\): false/.test(h)),
  canExecTx.join(' | '));

// Structured-bridge readiness registry: execution DISABLED on
// every band (no execute/send/swap surface enabled there).
const sb = await loadBundled('src/structured-bridges.ts', 'structured-bridges-honesty');
const readiness = Object.keys(sb.STRUCTURED_BRIDGES)
  .map((id) => sb.structuredBridgeReadiness(id));
check('structured bridges: execution DISABLED on every readiness band',
  readiness.length === 2 && readiness.every((r) => r.execution === 'DISABLED'),
  JSON.stringify(readiness.map((r) => r.execution)));

/* ---------- (3) IndexedDB stays v3 ---------- */
const hook = read(path.join(WORKTREE, 'src/hooks/useCockpitDb.ts'));
check('useCockpitDb CURRENT_VERSION = 3 (writer version pinned)',
  /const CURRENT_VERSION = 3;/.test(hook));
check('useCockpitDb opens unversioned (no upgrade requested)',
  /indexedDB\.open\(DB_NAME\)/.test(hook));
check('useCockpitDb upgrade handler aborts (never creates/migrates schema)',
  /onupgradeneeded/.test(hook) && /tx\.abort\(\)/.test(hook));

const opens = scan(srcFiles, /indexedDB\.open\s*\(/);
check('only indexedDB.open in src is the unversioned useCockpitDb probe',
  opens.length === 1 && opens[0].startsWith('src/hooks/useCockpitDb.ts') &&
  /indexedDB\.open\(DB_NAME\)/.test(opens[0]),
  opens.join(' | '));
const versionedOpens = scan([...srcFiles, ...pkgFiles],
  /indexedDB\.open\s*\([^)]*,/);
check('no versioned indexedDB.open(..., N) anywhere in src+packages',
  versionedOpens.length === 0, versionedOpens.join(' | '));
const v4 = scan(srcFiles, /version\s*:\s*4\b|open\s*\([^)]*,\s*4\s*\)/);
check("no 'version: 4' / open(..., 4) anywhere in src",
  v4.length === 0, v4.join(' | '));
const versionConsts = scan([...srcFiles, ...pkgFiles],
  /(?:CURRENT_VERSION|DB_VERSION|DATABASE_VERSION)\s*=\s*\d+/);
check('every DB version constant in src+packages is 3',
  versionConsts.length >= 1 &&
  versionConsts.every((l) => /=\s*3\b/.test(l)),
  versionConsts.join(' | '));

report();

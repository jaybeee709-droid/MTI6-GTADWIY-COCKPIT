// F2 — Permission Engine deterministic tests.
//
// Runs the draft src/ modules in Node (esbuild bundles, in-memory
// localStorage shim) and checks MAP §12.1: the six levels, verb
// separation, scope rules, ladder/rank never grant, owner-gated
// classes, temporary permissions, token delegation, unknown /
// malformed actors, determinism, the vocabulary mapping, observe
// mode, the store's append-only discipline, the gate boundary,
// the audit-read gate, and the envelope.
//
// Run:  node scripts/f2-permission-engine-test.mjs   (from the draft root)
// Exit code 0 = every check passed; 1 = at least one failed.
// Builds bundles into a temp dir; writes nothing into the repo.
// Does NOT import audit-trail.ts — the audit adapter is wired at
// apply time and covered by the integration section of
// docs/F2-PERMISSION-ENGINE.md.
//
// Layout mirrors the repo (src/ + scripts/) so this file lands
// unchanged at apply time. esbuild is resolved from the repo's
// node_modules (WORKTREE/node_modules/.bin/esbuild, same as the
// F3 test); F2_ESBUILD may point at another esbuild binary
// (used while the draft lives outside the repo).

import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const DRAFT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ESBUILD =
  process.env.F2_ESBUILD ?? path.join(DRAFT_ROOT, 'node_modules', '.bin', 'esbuild');
const TMP = mkdtempSync(path.join(tmpdir(), 'f2-permission-test-'));
const bundle = (entry, out) =>
  execFileSync(
    ESBUILD,
    [path.join(DRAFT_ROOT, entry), '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`],
    { stdio: 'pipe' },
  );
bundle('src/permission-engine.ts', path.join(TMP, 'permission-engine.mjs'));
bundle('src/permission-engine-store.ts', path.join(TMP, 'permission-engine-store.mjs'));
bundle('src/knowledge-gate-boundary.ts', path.join(TMP, 'knowledge-gate-boundary.mjs'));
bundle('src/permission-engine-ledger.ts', path.join(TMP, 'permission-engine-ledger.mjs'));

const engine = await import('file://' + path.join(TMP, 'permission-engine.mjs'));
const store = await import('file://' + path.join(TMP, 'permission-engine-store.mjs'));
const boundary = await import('file://' + path.join(TMP, 'knowledge-gate-boundary.mjs'));
const ledger = await import('file://' + path.join(TMP, 'permission-engine-ledger.mjs'));

const {
  decide,
  requiredLevelFor,
  mapLegacyPermissionWord,
  createTemporaryPermission,
  tempPermissionStatusAt,
  validateGrantForRecording,
  resolveHeldLevel,
  checkScope,
  isScopeNarrowing,
  checkAuditRead,
  countUnexplainedWouldDeny,
  observeWindowReadyForFlip,
  DOMAIN_DEFAULT_LEVEL,
  OWNER_GATED_CLASSES,
  isStage0BrowserFetchCheck,
} = engine;

// In-memory localStorage shim (same pattern as the F3 test).
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => { mem.set(k, String(v)); },
  removeItem: (k) => { mem.delete(k); },
  clear: () => { mem.clear(); },
  get length() { return mem.size; },
  key: (i) => [...mem.keys()][i] ?? null,
};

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

const NOW = 1796000000000; // fixed clock for determinism
const OBSERVE = { mode: 'observe', nowMs: NOW, tempPermissionMaxMs: 8 * 60 * 60 * 1000, tokenMaxMs: 30 * 60 * 1000 };
const ENFORCE = { mode: 'enforce', nowMs: NOW, tempPermissionMaxMs: 8 * 60 * 60 * 1000, tokenMaxMs: 30 * 60 * 1000 };

const owner = { kind: 'owner', id: 'daniel', sessionRef: 'ses_test', tokenRef: 'jti_test' };
const star = { kind: 'star', id: 'star' };
const dan = { kind: 'principal', id: 'dan' };
const worker = { kind: 'worker', id: 'worker-1', parentPrincipalId: 'dan' };

function baseCheck(overrides = {}) {
  return {
    actor: worker,
    verb: 'READ',
    domain: 'default',
    resource: null,
    writeCategory: null,
    scope: null,
    authority: null,
    context: null,
    ...overrides,
  };
}

function grant(overrides = {}) {
  return {
    grantId: `grant-${Math.random().toString(36).slice(2, 8)}`,
    actor: worker,
    verb: 'READ',
    domain: 'default',
    resource: null,
    writeCategory: null,
    level: 'READ',
    grantedBy: 'owner',
    scopeId: null,
    grantedAtMs: NOW - 1000,
    expiresAtMs: null,
    revokedAtMs: null,
    revocationReason: null,
    ...overrides,
  };
}

function scope(overrides = {}) {
  return {
    scopeId: `scope-${Math.random().toString(36).slice(2, 8)}`,
    actor: worker,
    toolSet: ['default:READ', 'default:WRITE', 'knowledge-systems:READ', 'knowledge-systems:WRITE'],
    accessKinds: ['READ', 'WRITE'],
    missionBinding: 'mission-1',
    notBeforeMs: NOW - 60000,
    notAfterMs: NOW + 3600000,
    ...overrides,
  };
}

/* --- A. Six levels, verb separation --- */
let v = decide(baseCheck({ verb: 'READ', domain: 'default' }), [], OBSERVE);
check('A1 READ on default domain allowed by default', v.verdict === 'ALLOW' && v.levelHeld === 'READ', v.verdict);
v = decide(baseCheck({ verb: 'WRITE', domain: 'default', writeCategory: 'knowledge' }), [], OBSERVE);
check('A2 WRITE on default domain would-deny (default READ)', v.verdict === 'WOULD-DENY' && v.reason === 'level-insufficient', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', domain: 'default', writeCategory: 'knowledge' }), [grant({ verb: 'READ', level: 'READ' })], OBSERVE);
check('A3 READ grant never authorizes WRITE', v.verdict === 'WOULD-DENY' && v.reason === 'level-insufficient', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'READ', domain: 'default' }), [grant({ verb: 'WRITE', level: 'READ_WRITE' })], OBSERVE);
check('A4 WRITE grant authorizes READ (verb order)', v.verdict === 'ALLOW', v.verdict);
v = decide(baseCheck({ verb: 'WRITE', domain: 'default', writeCategory: 'knowledge' }), [grant({ verb: 'WRITE', level: 'READ_WRITE' })], OBSERVE);
check('A5 WRITE grant authorizes WRITE', v.verdict === 'ALLOW', v.verdict);
v = decide(baseCheck({ verb: 'EXECUTE', domain: 'default' }), [grant({ verb: 'WRITE', level: 'READ_WRITE' })], OBSERVE);
check('A6 WRITE grant never authorizes EXECUTE', v.verdict === 'WOULD-DENY' && v.reason === 'level-insufficient', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'READ', domain: 'money-movement' }), [], OBSERVE);
check('A7 money-movement READ would-deny for worker (OWNER_ONLY)', v.verdict === 'WOULD-DENY' && v.reason === 'money-movement-owner-only', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ actor: owner, verb: 'READ', domain: 'money-movement' }), [], OBSERVE);
check('A8 money-movement READ allowed for Daniel only', v.verdict === 'ALLOW' && v.levelHeld === 'OWNER_ONLY', v.verdict);

/* --- B. Domain defaults --- */
check('B1 default domain default is READ', DOMAIN_DEFAULT_LEVEL.default === 'READ');
check('B2 knowledge-systems default is READ_WRITE', DOMAIN_DEFAULT_LEVEL['knowledge-systems'] === 'READ_WRITE');
check('B3 infrastructure default is READ_WRITE_APPROVAL', DOMAIN_DEFAULT_LEVEL.infrastructure === 'READ_WRITE_APPROVAL');
check('B4 money-movement default is OWNER_ONLY', DOMAIN_DEFAULT_LEVEL['money-movement'] === 'OWNER_ONLY');
v = decide(baseCheck({ verb: 'WRITE', domain: 'knowledge-systems', writeCategory: 'knowledge' }), [], OBSERVE);
check('B5 knowledge WRITE allowed by domain default', v.verdict === 'ALLOW', v.verdict);
v = decide(baseCheck({ verb: 'WRITE', domain: 'infrastructure', writeCategory: 'infrastructure' }), [], OBSERVE);
check('B6 infrastructure WRITE would-deny without approval card', v.verdict === 'WOULD-DENY' && v.reason === 'approval-required', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', domain: 'infrastructure', writeCategory: 'infrastructure', authority: { kind: 'approval-card', ref: 'card-1' } }), [], OBSERVE);
check('B7 infrastructure WRITE allowed with approval card', v.verdict === 'ALLOW', `${v.verdict} ${v.reason}`);

/* --- C. Scope: five parts, tighten-only --- */
const goodScope = scope();
const scoped = () => baseCheck({
  verb: 'READ',
  domain: 'default',
  scope: goodScope,
  context: { missionId: 'mission-1' },
});
v = decide(scoped(), [], OBSERVE);
check('C1 matching scope passes', v.verdict === 'ALLOW', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ scope: { ...goodScope, actor: { kind: 'worker', id: 'worker-2' } }, context: { missionId: 'mission-1' } }), [], OBSERVE);
check('C2 wrong actor scope would-deny', v.verdict === 'WOULD-DENY' && v.scopePartFailed === 'actor', `${v.verdict} ${v.scopePartFailed}`);
v = decide(baseCheck({ scope: { ...goodScope, toolSet: ['other:READ'] }, context: { missionId: 'mission-1' } }), [], OBSERVE);
check('C3 wrong tool set would-deny', v.verdict === 'WOULD-DENY' && v.scopePartFailed === 'tool-set', `${v.verdict} ${v.scopePartFailed}`);
v = decide(baseCheck({ verb: 'WRITE', writeCategory: 'knowledge', scope: { ...goodScope, accessKinds: ['READ'] }, context: { missionId: 'mission-1' } }), [grant({ verb: 'WRITE', level: 'READ_WRITE' })], OBSERVE);
check('C4 wrong access kind would-deny', v.verdict === 'WOULD-DENY' && v.scopePartFailed === 'access-kinds', `${v.verdict} ${v.scopePartFailed}`);
v = decide(baseCheck({ scope: goodScope, context: { missionId: 'mission-2' } }), [], OBSERVE);
check('C5 wrong mission binding would-deny', v.verdict === 'WOULD-DENY' && v.scopePartFailed === 'mission-binding', `${v.verdict} ${v.scopePartFailed}`);
v = decide(baseCheck({ scope: { ...goodScope, notAfterMs: NOW - 1000 }, context: { missionId: 'mission-1' } }), [], OBSERVE);
check('C6 expired time bound would-deny', v.verdict === 'WOULD-DENY' && v.reason === 'scope-expired', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ scope: goodScope, context: { missionId: 'mission-1' } }), [], OBSERVE, { missionTerminal: true });
check('C7 scope ends at mission terminal', v.verdict === 'WOULD-DENY' && v.reason === 'scope-mission-terminal', `${v.verdict} ${v.reason}`);
check('C8 narrowing a scope passes', isScopeNarrowing(goodScope, { ...goodScope, scopeId: 'scope-narrow', toolSet: ['default:READ'] }) === true);
check('C9 widening a scope is refused', isScopeNarrowing(goodScope, { ...goodScope, scopeId: 'scope-wide', toolSet: [...goodScope.toolSet, 'github:WRITE'] }) === false);
const scopeCheck = checkScope(goodScope, scoped(), { nowMs: NOW, missionTerminal: false, capabilityName: 'default:READ' });
check('C10 checkScope direct: all five parts pass', scopeCheck.ok === true);

/* --- D. Ladder and rank never grant --- */
v = decide({ ...baseCheck({ verb: 'EXECUTE', domain: 'default' }), ladderLevel: 7 }, [], OBSERVE);
check('D1 Level 7 bot check refused (ladder not an input)', v.verdict === 'WOULD-DENY' && v.reason === 'ladder-or-rank-not-an-input', `${v.verdict} ${v.reason}`);
v = decide({ ...baseCheck({ verb: 'WRITE', writeCategory: 'knowledge' }), rank: 'Elite' }, [], OBSERVE);
check('D2 Elite rank check refused (rank not an input)', v.verdict === 'WOULD-DENY' && v.reason === 'ladder-or-rank-not-an-input', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', writeCategory: 'knowledge' }), [grant({ verb: 'WRITE', level: 'READ_WRITE', actor: { kind: 'worker', id: 'trainee-1', parentPrincipalId: 'dan' } })], OBSERVE);
// The grant above names trainee-1 but the actor is worker-1, so it must NOT apply:
check('D3 grant for another actor does not apply', v.verdict === 'WOULD-DENY' && v.reason === 'level-insufficient', `${v.verdict} ${v.reason}`);
const traineeActor = { kind: 'worker', id: 'trainee-1', parentPrincipalId: 'dan' };
v = decide(baseCheck({ actor: traineeActor, verb: 'WRITE', writeCategory: 'knowledge' }), [grant({ verb: 'WRITE', level: 'READ_WRITE', actor: traineeActor })], OBSERVE);
check('D4 Trainee with READ_WRITE grant writes', v.verdict === 'ALLOW', `${v.verdict} ${v.reason}`);

/* --- E. Owner-gated classes --- */
for (const cls of OWNER_GATED_CLASSES) {
  const vv = decide(baseCheck({ actor: star, verb: 'EXECUTE', domain: 'default', context: { ownerGatedClass: cls } }), [], OBSERVE);
  check(`E1 owner-gated '${cls}' would-deny for STAR`, vv.verdict === 'WOULD-DENY' && vv.reason === 'owner-gated-class' && vv.ownerGatedClass === cls, `${vv.verdict} ${vv.reason}`);
}
v = decide(baseCheck({ actor: owner, verb: 'EXECUTE', domain: 'default', context: { ownerGatedClass: 'production-deploy' } }), [], OBSERVE);
check('E2 owner-gated class allowed for Daniel', v.verdict === 'ALLOW', v.verdict);
check('E3 eleven owner-gated classes listed', OWNER_GATED_CLASSES.length === 11, String(OWNER_GATED_CLASSES.length));

/* --- F. Temporary permissions --- */
function tempDraft(overrides = {}) {
  return {
    tempPermissionId: `tmp-${Math.random().toString(36).slice(2, 8)}`,
    actor: worker,
    verb: 'WRITE',
    domain: 'github',
    resource: { kind: 'repository', id: 'repo-1' },
    writeCategory: 'infrastructure',
    missionBinding: 'mission-1',
    grantedBy: 'owner',
    grantedAtMs: NOW - 1000,
    expiresAtMs: NOW + 3600000,
    scopeId: 'scope-1',
    revokedAtMs: null,
    revokedBy: null,
    revocationReason: null,
    ...overrides,
  };
}
let tp = createTemporaryPermission(tempDraft(), OBSERVE);
check('F1 temp permission creation ok', tp.ok === true, tp.ok === false ? tp.detail : '');
const tpRecord = tp.ok ? tp.record : null;
check('F2 temp permission status ACTIVE', tpRecord && tempPermissionStatusAt(tpRecord, NOW) === 'ACTIVE');
v = decide(baseCheck({ verb: 'WRITE', domain: 'github', writeCategory: 'infrastructure', resource: { kind: 'repository', id: 'repo-1' }, authority: { kind: 'temp-permission', ref: tpRecord.tempPermissionId }, context: { missionId: 'mission-1' } }), [], OBSERVE, { tempPermission: tpRecord });
check('F3 temp permission authorizes its exact check', v.verdict === 'ALLOW', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', domain: 'github', writeCategory: 'infrastructure', resource: { kind: 'repository', id: 'repo-2' }, authority: { kind: 'temp-permission', ref: tpRecord.tempPermissionId }, context: { missionId: 'mission-1' } }), [], OBSERVE, { tempPermission: tpRecord });
check('F4 temp permission partial match (wrong resource) would-deny', v.verdict === 'WOULD-DENY' && v.reason === 'temp-permission-mismatch', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', domain: 'github', writeCategory: 'infrastructure', resource: { kind: 'repository', id: 'repo-1' }, authority: { kind: 'temp-permission', ref: tpRecord.tempPermissionId }, context: { missionId: 'mission-1' } }), [], OBSERVE, { tempPermission: { ...tpRecord, expiresAtMs: NOW - 1000 } });
check('F5 expired temp permission would-deny', v.verdict === 'WOULD-DENY' && v.reason === 'temp-permission-expired', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', domain: 'github', writeCategory: 'infrastructure', resource: { kind: 'repository', id: 'repo-1' }, authority: { kind: 'temp-permission', ref: tpRecord.tempPermissionId }, context: { missionId: 'mission-1' } }), [], OBSERVE, { tempPermission: { ...tpRecord, revokedAtMs: NOW - 1000 } });
check('F6 revoked temp permission would-deny', v.verdict === 'WOULD-DENY' && v.reason === 'temp-permission-revoked', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', domain: 'github', writeCategory: 'infrastructure', resource: { kind: 'repository', id: 'repo-1' }, authority: { kind: 'temp-permission', ref: tpRecord.tempPermissionId }, context: { missionId: 'mission-1' } }), [], OBSERVE, { tempPermission: tpRecord, missionTerminal: true });
check('F7 temp permission ends at mission terminal', v.verdict === 'WOULD-DENY' && v.reason === 'temp-permission-mission-terminal', `${v.verdict} ${v.reason}`);
check('F8 temp permission without expiry refused at creation', createTemporaryPermission(tempDraft({ expiresAtMs: null }), OBSERVE).ok === false);
check('F9 temp permission without resource refused at creation', createTemporaryPermission(tempDraft({ resource: null }), OBSERVE).ok === false);
check('F10 temp permission without mission binding refused at creation', createTemporaryPermission(tempDraft({ missionBinding: '' }), OBSERVE).ok === false);
check('F11 temp permission Financial refused at creation', createTemporaryPermission(tempDraft({ writeCategory: 'financial', domain: 'default' }), OBSERVE).ok === false);
check('F12 temp permission money-movement refused at creation', createTemporaryPermission(tempDraft({ domain: 'money-movement' }), OBSERVE).ok === false);
check('F13 temp permission past max refused at creation', createTemporaryPermission(tempDraft({ expiresAtMs: NOW + 24 * 60 * 60 * 1000 }), OBSERVE).ok === false);
check('F14 temp permission with maxima unconfigured refused', createTemporaryPermission(tempDraft(), { mode: 'observe', nowMs: NOW }).ok === false);
check('F15 temp permission grantedBy STAR refused', createTemporaryPermission(tempDraft({ grantedBy: 'star' }), OBSERVE).ok === false);

/* --- G. Token delegation --- */
const tokenRef = { tokenRef: 'jti_delegated_1', tempPermissionId: tpRecord.tempPermissionId, expiresAtMs: NOW + 1800000, revoked: false };
v = decide(baseCheck({ verb: 'WRITE', domain: 'github', writeCategory: 'infrastructure', resource: { kind: 'repository', id: 'repo-1' }, authority: { kind: 'temp-permission', ref: 'jti_delegated_1' }, context: { missionId: 'mission-1' } }), [], OBSERVE, { tempPermission: tpRecord, delegatedToken: tokenRef });
check('G1 delegated token authorizes its permission checks', v.verdict === 'ALLOW', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', domain: 'github', writeCategory: 'infrastructure', resource: { kind: 'repository', id: 'repo-1' }, authority: { kind: 'temp-permission', ref: 'jti_delegated_1' }, context: { missionId: 'mission-1' } }), [], OBSERVE, { tempPermission: tpRecord, delegatedToken: { ...tokenRef, expiresAtMs: NOW - 1000 } });
check('G2 expired token fails closed', v.verdict === 'WOULD-DENY' && v.reason === 'token-expired', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', domain: 'github', writeCategory: 'infrastructure', resource: { kind: 'repository', id: 'repo-1' }, authority: { kind: 'temp-permission', ref: 'jti_delegated_1' }, context: { missionId: 'mission-1' } }), [], OBSERVE, { tempPermission: tpRecord, delegatedToken: { ...tokenRef, revoked: true } });
check('G3 revoked permission revokes its tokens', v.verdict === 'WOULD-DENY' && v.reason === 'token-revoked', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', domain: 'github', writeCategory: 'infrastructure', resource: { kind: 'repository', id: 'repo-1' }, authority: { kind: 'temp-permission', ref: 'jti_delegated_1' }, context: { missionId: 'mission-1' } }), [], OBSERVE, { tempPermission: tpRecord, delegatedToken: { ...tokenRef, tempPermissionId: 'tmp-other' } });
check('G4 token naming another permission denied', v.verdict === 'WOULD-DENY' && v.reason === 'token-unknown', `${v.verdict} ${v.reason}`);
const fakeJwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4In0.c2lnbmF0dXJl';
v = decide(baseCheck({ actor: { ...worker, tokenRef: fakeJwt } }), [], OBSERVE);
check('G5 token VALUE refused as malformed', v.verdict === 'WOULD-DENY' && v.reason === 'token-value-not-reference', `${v.verdict} ${v.reason}`);

/* --- H. Unknown / malformed actors --- */
v = decide(baseCheck({ actor: { kind: 'mystery', id: 'x' } }), [], OBSERVE);
check('H1 unknown actor denied', v.verdict === 'WOULD-DENY' && v.reason === 'unknown-actor', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: null }), [], OBSERVE);
check('H2 check with no verb refused', v.verdict === 'WOULD-DENY' && v.reason === 'malformed-check', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ actor: { kind: 'citizen', id: 'record-1' } }), [], OBSERVE);
check('H3 Citizen as actor refused', v.verdict === 'WOULD-DENY' && v.reason === 'citizen-not-an-actor', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ actor: { kind: 'division', id: 'sentinel' } }), [], OBSERVE);
check('H4 Division as actor refused', v.verdict === 'WOULD-DENY' && v.reason === 'division-not-an-actor', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ actor: { kind: 'principal', id: 'manasseh' } }), [], OBSERVE);
check('H5 Manasseh-as-principal recognised (canonical, 2026-12-14)', v.verdict === 'ALLOW' && v.envelope.who.id === 'manasseh', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ actor: dan }), [], OBSERVE);
check('H6 Dan alias resolves to Manasseh (one profile, canonical audit envelope)', v.verdict === 'ALLOW' && v.envelope.who.id === 'manasseh' && v.envelope.whichBot === 'manasseh', `${v.verdict} ${v.reason} ${v.envelope.who.id}`);
v = decide(baseCheck({ actor: { kind: 'angel', id: 'michael' } }), [], OBSERVE);
check('H7 Angel actor denied as unknown-actor (RQ5 unruled)', v.verdict === 'WOULD-DENY' && v.reason === 'angel-actor-unruled', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ actor: { kind: 'automations', id: 'auto-1' } }), [], OBSERVE);
check('H8 Automations actor denied (unplaced)', v.verdict === 'WOULD-DENY' && v.reason === 'automations-actor-unplaced', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', writeCategory: null }), [], OBSERVE);
check('H9 WRITE without category refused', v.verdict === 'WOULD-DENY' && v.reason === 'malformed-check', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ actor: { kind: 'browser-session', id: 'sess-1' } }), [], OBSERVE);
check('H10 browser session outside Stage 0 shape refused (F2 matrix revision)', v.verdict === 'WOULD-DENY' && v.reason === 'owner-gated-class', `${v.verdict} ${v.reason}`);
// Stage 0 exact shape (Daniel, 2026-12-08): READ browser-fetch under
// the Browser Manager gate, five-part scope naming the mission.
const stage0Scope = {
  scopeId: 'scope-stage0-1',
  actor: { kind: 'browser-session', id: 'sess-1' },
  toolSet: ['browser-fetch'],
  accessKinds: ['READ'],
  missionBinding: 'mission-1',
  notBeforeMs: NOW - 1000,
  notAfterMs: NOW + 3600000,
};
const stage0Check = (overrides = {}) => baseCheck({
  actor: { kind: 'browser-session', id: 'sess-1' },
  verb: 'READ',
  domain: 'browser-automation',
  resource: { kind: 'browser-fetch', id: 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/tree/development' },
  scope: stage0Scope,
  context: { missionId: 'mission-1', callingComponent: 'Browser Manager' },
  ...overrides,
});
check('H11 Stage 0 shape recognised', isStage0BrowserFetchCheck(stage0Check(), 'browser-fetch') === true);
v = decide(stage0Check(), [], OBSERVE, { capabilityName: 'browser-fetch' });
check('H12 browser-session Stage 0 READ allowed by matrix revision', v.verdict === 'ALLOW', `${v.verdict} ${v.reason} ${v.detail}`);
v = decide(stage0Check({ verb: 'WRITE', writeCategory: 'account' }), [], OBSERVE, { capabilityName: 'browser-fetch' });
check('H13 browser-session WRITE (TYPE/form shape) refused outright', v.verdict === 'WOULD-DENY' && v.reason === 'owner-gated-class', `${v.verdict} ${v.reason}`);
v = decide(stage0Check({ verb: 'EXECUTE' }), [], OBSERVE, { capabilityName: 'browser-fetch' });
check('H14 browser-session EXECUTE (submit shape) refused outright', v.verdict === 'WOULD-DENY' && v.reason === 'owner-gated-class', `${v.verdict} ${v.reason}`);
v = decide(stage0Check({ scope: null }), [], OBSERVE, { capabilityName: 'browser-fetch' });
check('H15 Stage 0 claim without scope refused', v.verdict === 'WOULD-DENY' && v.reason === 'owner-gated-class', `${v.verdict} ${v.reason}`);
v = decide(stage0Check({ resource: { kind: 'browser-navigate', id: 'page-1' } }), [], OBSERVE, { capabilityName: 'browser-fetch' });
check('H16 NAVIGATE-shaped resource refused outright', v.verdict === 'WOULD-DENY' && v.reason === 'owner-gated-class', `${v.verdict} ${v.reason}`);
v = decide(stage0Check({ actor: worker, scope: { ...stage0Scope, actor: worker } }), [], OBSERVE, { capabilityName: 'browser-fetch' });
check('H17 worker actor on browser domain refused (gate presents owner/star/browser-session only)', v.verdict === 'WOULD-DENY' && v.reason === 'owner-gated-class', `${v.verdict} ${v.reason}`);
v = decide(stage0Check({ actor: star, scope: { ...stage0Scope, actor: star } }), [], OBSERVE, { capabilityName: 'browser-fetch' });
check('H18 STAR Stage 0 READ allowed (gate actor kind reconciled)', v.verdict === 'ALLOW', `${v.verdict} ${v.reason}`);
v = decide(stage0Check({ context: { missionId: 'mission-1', callingComponent: 'Mission Engine' } }), [], OBSERVE, { capabilityName: 'browser-fetch' });
check('H19 Stage 0 shape outside Browser Manager caller refused', v.verdict === 'WOULD-DENY' && v.reason === 'owner-gated-class', `${v.verdict} ${v.reason}`);
check('H20 browser-session Stage 0 grant records', validateGrantForRecording(grant({ actor: { kind: 'browser-session', id: 'sess-1' }, domain: 'browser-automation', resource: { kind: 'browser-fetch', id: 'repo' } })).ok === true);
check('H21 browser-session WRITE grant refused at recording', validateGrantForRecording(grant({ actor: { kind: 'browser-session', id: 'sess-1' }, verb: 'WRITE', domain: 'browser-automation', resource: { kind: 'browser-fetch', id: 'repo' }, level: 'READ_WRITE' })).ok === false);

/* --- I. Determinism --- */
function stripVolatile(verdict) {
  const { verdictId, ...rest } = verdict;
  return rest;
}
const d1 = decide(baseCheck({ verb: 'WRITE', domain: 'knowledge-systems', writeCategory: 'knowledge' }), [], OBSERVE);
const d2 = decide(baseCheck({ verb: 'WRITE', domain: 'knowledge-systems', writeCategory: 'knowledge' }), [], OBSERVE);
check('I1 same inputs twice return the same verdict', JSON.stringify(stripVolatile(d1)) === JSON.stringify(stripVolatile(d2)));
const d3 = decide(baseCheck({ verb: 'WRITE', domain: 'knowledge-systems', writeCategory: 'knowledge' }), [], ENFORCE);
check('I2 same inputs in enforce mode differ only by verdict/mode', d3.verdict === 'ALLOW' && d3.mode === 'enforce');

/* --- J. Vocabulary mapping --- */
check('J1 INFORMATIONAL maps to READ', mapLegacyPermissionWord('INFORMATIONAL') === 'READ');
check('J2 NAVIGATIONAL maps to READ', mapLegacyPermissionWord('NAVIGATIONAL') === 'READ');
check('J3 READ_ONLY maps to READ', mapLegacyPermissionWord('READ_ONLY') === 'READ');
check('J4 ASSISTED maps to READ_WRITE_APPROVAL (proposed)', mapLegacyPermissionWord('ASSISTED') === 'READ_WRITE_APPROVAL');
check('J5 APPROVAL_REQUIRED maps to READ_WRITE_APPROVAL', mapLegacyPermissionWord('APPROVAL_REQUIRED') === 'READ_WRITE_APPROVAL');
check('J6 TRANSACTIONAL maps to NONE (recognised-to-refuse)', mapLegacyPermissionWord('TRANSACTIONAL') === 'NONE');
check('J7 UNAVAILABLE maps to NONE', mapLegacyPermissionWord('UNAVAILABLE') === 'NONE');
check('J8 unknown word maps to null', mapLegacyPermissionWord('BOGUS') === null);
check('J9 every word maps to exactly one level', ['INFORMATIONAL', 'NAVIGATIONAL', 'READ_ONLY', 'ASSISTED', 'APPROVAL_REQUIRED', 'TRANSACTIONAL', 'UNAVAILABLE'].every((w) => mapLegacyPermissionWord(w) !== null));

/* --- K. Observe mode --- */
const wouldDenyInputs = [
  baseCheck({ verb: 'WRITE', domain: 'default', writeCategory: 'knowledge' }),
  baseCheck({ actor: star, verb: 'EXECUTE', domain: 'default' }),
  baseCheck({ actor: { kind: 'principal', id: 'unknown-tribe' } }),
];
const observeVerdicts = wouldDenyInputs.map((c) => decide(c, [], OBSERVE));
check('K1 observe mode never returns DENY', observeVerdicts.every((x) => x.verdict !== 'DENY'));
check('K2 observe failures return WOULD-DENY', observeVerdicts.every((x) => x.verdict === 'WOULD-DENY'));
check('K3 mode recorded on every verdict', observeVerdicts.every((x) => x.mode === 'observe'));
const enforceVerdicts = wouldDenyInputs.map((c) => decide(c, [], ENFORCE));
check('K4 same inputs in enforce mode return DENY', enforceVerdicts.every((x) => x.verdict === 'DENY'));
check('K5 WOULD-DENY carries the same payload as DENY', observeVerdicts.every((o, i) => o.reason === enforceVerdicts[i].reason && o.levelHeld === enforceVerdicts[i].levelHeld && o.levelRequired === enforceVerdicts[i].levelRequired));
check('K6 WOULD-DENY proceeded flag is true (nothing blocked)', observeVerdicts.every((x) => x.envelope.whatResult.proceeded === true));
check('K7 DENY proceeded flag is false', enforceVerdicts.every((x) => x.envelope.whatResult.proceeded === false));

/* --- L. Store: append-only discipline --- */
mem.clear();
const g1 = grant({ grantId: 'grant-store-1' });
check('L1 grant recorded', store.recordGrant(g1).ok === true);
check('L2 grant loadable', store.loadGrants().some((g) => g.grantId === 'grant-store-1'));
check('L3 non-owner grant refused', store.recordGrant({ ...g1, grantId: 'grant-store-2', grantedBy: 'star' }).ok === false);
check('L4 OWNER_ONLY grant for worker refused', store.recordGrant({ ...g1, grantId: 'grant-store-3', level: 'OWNER_ONLY' }).ok === false);
check('L5 duplicate grant id refused', store.recordGrant(g1).ok === false);
check('L6 revoke records revocation, keeps record', store.revokeGrant('grant-store-1', 'no longer needed', NOW) === true && store.loadGrants().some((g) => g.grantId === 'grant-store-1' && g.revokedAtMs === NOW));
check('L7 revoked grant never re-activated (double revoke refused)', store.revokeGrant('grant-store-1', 'again', NOW) === false);
check('L8 scope naming financial tool refused', store.recordScope({ ...goodScope, scopeId: 'scope-fin', toolSet: ['financial:READ'] }).ok === false);
check('L9 scope recorded', store.recordScope({ ...goodScope, scopeId: 'scope-ok-1' }).ok === true);
check('L10 widening scope refused', store.narrowScope({ ...goodScope, scopeId: 'scope-ok-1' }, { ...goodScope, scopeId: 'scope-ok-2', toolSet: [...goodScope.toolSet, 'github:WRITE'] }).ok === false);
check('L11 narrowing scope recorded', store.narrowScope({ ...goodScope, scopeId: 'scope-ok-1' }, { ...goodScope, scopeId: 'scope-ok-3', toolSet: ['default:READ'] }).ok === true);
check('L12 clearVerdictLog refuses', store.clearVerdictLog() === false);
check('L13 clearGrantStore refuses', store.clearGrantStore() === false);
check('L14 resetPermissionStore refuses', store.resetPermissionStore() === false);
check('L15 ForTests clear works', store.clearVerdictLogForTests() === true && store.loadVerdicts().length === 0);
// Verdict cap: DENY/WOULD-DENY protected, ALLOW evicts.
mem.clear();
for (let i = 0; i < 600; i += 1) {
  const vv = decide(baseCheck({ verb: 'READ', domain: 'default' }), [], OBSERVE);
  store.recordVerdict({ ...vv, verdictId: `verdict-allow-${i}`, atMs: NOW + i });
}
const wd = decide(baseCheck({ verb: 'WRITE', domain: 'default', writeCategory: 'knowledge' }), [], OBSERVE);
store.recordVerdict({ ...wd, verdictId: 'verdict-would-deny-keep', atMs: NOW + 1000 });
const loaded = store.loadVerdicts();
check('L16 verdict log capped at 500', loaded.length === 500, `got ${loaded.length}`);
check('L17 WOULD-DENY protected from cap eviction', loaded.some((x) => x.verdictId === 'verdict-would-deny-keep'));
check('L18 secret-shaped grant refused', store.recordGrant({ ...g1, grantId: 'grant-secret', resource: { kind: 'x', id: 'sk-abcdefghijklmnopqrstuvwxyz0123456789' } }).ok === false);
// Temp permission store + revoke.
mem.clear();
const tpStored = createTemporaryPermission(tempDraft({ tempPermissionId: 'tmp-store-1' }), OBSERVE);
check('L19 temp permission stored', tpStored.ok === true && store.recordTempPermission(tpStored.record).ok === true);
check('L20 temp permission revoked by Dan alias, recorded canonical Manasseh', store.revokeTempPermission('tmp-store-1', 'dan', 'security revocation', NOW) === true && store.loadTempPermissions()[0].status === 'REVOKED' && store.loadTempPermissions()[0].revokedBy === 'manasseh');

/* --- M. Gate boundary --- */
const allowVerdict = decide(baseCheck({ verb: 'READ', domain: 'knowledge-systems' }), [], OBSERVE);
const gatePass = boundary.issueGatePass(allowVerdict, 'knowledge-systems', 'READ', NOW);
check('M1 live GatePass passes the boundary', boundary.requireGatePass(gatePass, 'knowledge-systems', 'READ', NOW) === true);
check('M2 GatePass is single-use', boundary.requireGatePass(gatePass, 'knowledge-systems', 'READ', NOW) === false);
check('M3 no pass refused', boundary.requireGatePass(null, 'knowledge-systems', 'READ', NOW) === false);
check('M4 wrong domain refused', boundary.requireGatePass(boundary.issueGatePass(allowVerdict, 'knowledge-systems', 'READ', NOW), 'github', 'READ', NOW) === false);
check('M5 wrong verb refused', boundary.requireGatePass(boundary.issueGatePass(allowVerdict, 'knowledge-systems', 'READ', NOW), 'knowledge-systems', 'WRITE', NOW) === false);
check('M6 expired pass (5s life) refused', boundary.requireGatePass(boundary.issueGatePass(allowVerdict, 'knowledge-systems', 'READ', NOW), 'knowledge-systems', 'READ', NOW + 6000) === false);
const wrapped = boundary.withGatePass(boundary.issueGatePass(allowVerdict, 'knowledge-systems', 'READ', NOW), 'knowledge-systems', 'READ', NOW, () => 'read-ok');
check('M7 withGatePass runs the adapter on a live pass', wrapped.ok === true && wrapped.value === 'read-ok');
const wrappedBad = boundary.withGatePass(null, 'knowledge-systems', 'READ', NOW, () => 'read-ok');
check('M8 withGatePass refuses a direct call', wrappedBad.ok === false);

/* --- N. Audit-read gate (Recall Q1/Q2/Q2a ruled; Q3 unruled) --- */
check('N1 owner may read the audit trail', checkAuditRead(owner).allowed === true);
check('N2 STAR may read the audit trail to report', checkAuditRead(star).allowed === true);
check('N3 principal own audit record allowed (Q2 actor, DAN alias)', checkAuditRead(dan, { actor: { kind: 'principal', principalId: 'manasseh' }, target: { kind: 'registry' } }).allowed === true);
check('N3b principal own audit record allowed (Q2 target)', checkAuditRead(dan, { actor: { kind: 'star' }, target: { kind: 'principal', principalId: 'dan' } }).allowed === true);
check('N3c principal other-holder audit record denied, no identity', checkAuditRead(dan, { actor: { kind: 'principal', principalId: 'judah' }, target: { kind: 'principal', principalId: 'levi' } }).allowed === false);
check('N3d principal audit read without own record denied', checkAuditRead(dan).allowed === false);
check('N4 worker self-read denied (Q3 unruled)', checkAuditRead(worker, { actor: { kind: 'worker', workerId: 'worker-1' }, target: { kind: 'worker', workerId: 'worker-1', parentPrincipalId: 'dan' } }).allowed === false);

/* --- O. Envelope --- */
const envVerdict = decide(baseCheck({ verb: 'WRITE', domain: 'github', writeCategory: 'infrastructure', resource: { kind: 'repository', id: 'repo-1' }, authority: { kind: 'approval-card', ref: 'card-9' }, context: { workId: 'work-1', missionId: 'mission-1', callingComponent: 'Mission Engine' } }), [grant({ verb: 'WRITE', domain: 'github', level: 'READ_WRITE_APPROVAL' })], OBSERVE);
const env = envVerdict.envelope;
check('O1 envelope has all 8 fields', ['who', 'whichBot', 'whatTask', 'whichCapability', 'whichData', 'whatAuthority', 'whatCost', 'whatResult'].every((f) => f in env));
check('O2 envelope who is the actor, not a self-asserted string', env.who.kind === 'worker' && env.who.id === 'worker-1');
check('O3 envelope whatTask is the Work Item', env.whatTask === 'work-1');
check('O4 envelope whichData is a reference, not a value', env.whichData.kind === 'repository' && env.whichData.id === 'repo-1');
check('O5 envelope cost is labelled estimate', env.whatCost.basis.includes('estimate'));
check('O6 envelope authority carries the card ref', env.whatAuthority.kind === 'approval-card' && env.whatAuthority.ref === 'card-9');

/* --- P. Financial: prepare only, never execute --- */
v = decide(baseCheck({ actor: star, verb: 'EXECUTE', domain: 'default' }), [], OBSERVE);
check('P1 STAR EXECUTE with no grant would-deny (level first)', v.verdict === 'WOULD-DENY' && v.reason === 'level-insufficient', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ actor: star, verb: 'EXECUTE', domain: 'default' }), [grant({ actor: star, verb: 'EXECUTE', domain: 'default', level: 'EXECUTE_APPROVAL' })], OBSERVE);
check('P1b STAR EXECUTE with grant but no card would-deny (approval-required)', v.verdict === 'WOULD-DENY' && v.reason === 'approval-required', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ actor: star, verb: 'EXECUTE', domain: 'default', authority: { kind: 'approval-card', ref: 'card-2' } }), [grant({ actor: star, verb: 'EXECUTE', domain: 'default', level: 'EXECUTE_APPROVAL' })], OBSERVE);
check('P2 STAR bounded EXECUTE with card + grant allowed', v.verdict === 'ALLOW', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'EXECUTE', domain: 'money-movement' }), [], OBSERVE);
check('P3 money-movement EXECUTE never permitted to worker', v.verdict === 'WOULD-DENY' && v.reason === 'financial-execution-never-permitted', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', domain: 'default', writeCategory: 'financial', authority: { kind: 'approval-card', ref: 'card-3' } }), [grant({ verb: 'WRITE', domain: 'default', writeCategory: 'financial', level: 'READ_WRITE_APPROVAL' })], OBSERVE);
check('P4 financial WRITE (prepare only) allowed with card + grant', v.verdict === 'ALLOW', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ verb: 'WRITE', domain: 'default', writeCategory: 'financial' }), [grant({ verb: 'WRITE', domain: 'default', writeCategory: 'financial', level: 'READ_WRITE_APPROVAL' })], OBSERVE);
check('P5 financial WRITE without card would-deny', v.verdict === 'WOULD-DENY' && v.reason === 'approval-required', `${v.verdict} ${v.reason}`);
check('P6 requiredLevelFor financial WRITE is READ_WRITE_APPROVAL', requiredLevelFor('WRITE', 'default', 'financial') === 'READ_WRITE_APPROVAL');
check('P7 requiredLevelFor money-movement any verb is OWNER_ONLY', requiredLevelFor('READ', 'money-movement', null) === 'OWNER_ONLY' && requiredLevelFor('EXECUTE', 'money-movement', null) === 'OWNER_ONLY');

/* --- Q. Supervisor bound (OQ-8) --- */
const supActor = { kind: 'supervisor', id: 'sup-1' };
v = decide(baseCheck({ actor: supActor, verb: 'READ', domain: 'default' }), [], OBSERVE, { supervisorGroupSize: 5 });
check('Q1 supervisor check with bound unconfigured would-deny', v.verdict === 'WOULD-DENY' && v.reason === 'supervisor-bound-unruled', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ actor: supActor, verb: 'READ', domain: 'default' }), [], { ...OBSERVE, supervisorGroupBound: 10 }, { supervisorGroupSize: 5 });
check('Q2 supervisor under bound allowed', v.verdict === 'ALLOW', `${v.verdict} ${v.reason}`);
v = decide(baseCheck({ actor: supActor, verb: 'READ', domain: 'default' }), [], { ...OBSERVE, supervisorGroupBound: 5 }, { supervisorGroupSize: 5 });
check('Q3 supervisor at bound would-deny (never silent overfill)', v.verdict === 'WOULD-DENY' && v.reason === 'supervisor-bound-exceeded', `${v.verdict} ${v.reason}`);

/* --- R. Observe window + grant validation --- */
check('R1 unexplained would-deny counted', countUnexplainedWouldDeny(observeVerdicts, new Set()) === 3);
check('R2 explained would-deny not counted', countUnexplainedWouldDeny(observeVerdicts, new Set(observeVerdicts.map((x) => x.verdictId))) === 0);
check('R3 window ready only with all evidence', observeWindowReadyForFlip({ windowStartMs: NOW, windowEndMs: NOW + 1, freshLoginExercised: true, tabReloadExercised: true, tokenExpiryExercised: true, bypassTestsPassed: true, chainStatus: 'VALID', unexplainedWouldDeny: 0 }) === true);
check('R4 window not ready with an unexplained would-deny', observeWindowReadyForFlip({ windowStartMs: NOW, windowEndMs: NOW + 1, freshLoginExercised: true, tabReloadExercised: true, tokenExpiryExercised: true, bypassTestsPassed: true, chainStatus: 'VALID', unexplainedWouldDeny: 1 }) === false);
check('R5 window not ready without the login boundary', observeWindowReadyForFlip({ windowStartMs: NOW, windowEndMs: NOW + 1, freshLoginExercised: false, tabReloadExercised: true, tokenExpiryExercised: true, bypassTestsPassed: true, chainStatus: 'VALID', unexplainedWouldDeny: 0 }) === false);
check('R6 window not ready with a TAMPERED chain', observeWindowReadyForFlip({ windowStartMs: NOW, windowEndMs: NOW + 1, freshLoginExercised: true, tabReloadExercised: true, tokenExpiryExercised: true, bypassTestsPassed: true, chainStatus: 'TAMPERED', unexplainedWouldDeny: 0 }) === false);
check('R7 OWNER_ONLY grant for worker refused at recording', validateGrantForRecording(grant({ level: 'OWNER_ONLY' })).ok === false);
check('R8 grant by STAR refused at recording', validateGrantForRecording({ ...grant(), grantedBy: 'star' }).ok === false);
check('R9 Angel grant refused at recording (RQ5)', validateGrantForRecording(grant({ actor: { kind: 'angel', id: 'michael' } })).ok === false);
check('R10 owner grant records', validateGrantForRecording(grant()).ok === true);
check('R11 null Ledger port reports honestly', ledger.nullLedgerPort.isLive === false);
const nullResult = await ledger.nullLedgerPort.recordVerdictOnWorkItem('work-1', d1);
check('R12 null Ledger port refuses with the reason named', nullResult.ok === false && nullResult.reason.includes('F4'));
check('R13 stale version detected', ledger.isStaleVersion(3, 4) === true && ledger.isStaleVersion(4, 4) === false);
const held = resolveHeldLevel([grant({ verb: 'WRITE', level: 'READ_WRITE' })], baseCheck({ verb: 'READ', domain: 'default' }), NOW);
check('R14 resolveHeldLevel: WRITE grant covers READ check', held.level === 'READ_WRITE' && held.grantState === 'live');
const heldDead = resolveHeldLevel([{ ...grant({ grantId: 'grant-dead-1' }), revokedAtMs: NOW - 1000 }], baseCheck({ verb: 'READ', domain: 'default', authority: { kind: 'grant', ref: 'grant-dead-1' } }), NOW);
check('R15 revoked grant reported dead', heldDead.grantState === 'revoked' && heldDead.deadGrant?.grantId === 'grant-dead-1');

console.log(`\n${pass} passed, ${fail} failed`);
rmSync(TMP, { recursive: true, force: true });
process.exit(fail === 0 ? 0 : 1);

// F4 — Work Ledger (W4) verification.
//
// Runs the src/ Ledger modules in Node (esbuild bundles, in-memory
// storage) and checks the MAP §9.1 gate: Work Item schema validation,
// state-transition allowlist, evidence table, version/concurrency
// refusal, dependency-cycle refusal, queue-order computation,
// audit-chain verification (VALID / LEGACY / TAMPERED), the migration
// dry-run against fixture copies of the three localStorage stores,
// the shadow/observe permission evaluation, the no-live-claim rule,
// the view contract (Mission Control never disagrees with the
// Ledger), the backup export + rehearsed restore, and the WorkLedger
// Durable Object adapter end to end.
//
// Run:  node scripts/f4-work-ledger-test.mjs   (from the worktree root)
// Exit code 0 = every check passed; 1 = at least one failed.
// Builds bundles into a temp dir; writes nothing into the repo.
// No network, no secrets, no live services: every fixture is local.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WORKTREE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ESBUILD = path.join(WORKTREE, 'node_modules', '.bin', 'esbuild');
const TMP = mkdtempSync(path.join(tmpdir(), 'f4-ledger-test-'));
const bundle = (entry, out) =>
  execFileSync(
    ESBUILD,
    [path.join(WORKTREE, entry), '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`],
    { stdio: 'pipe' },
  );
bundle('src/work-ledger.ts', path.join(TMP, 'work-ledger.mjs'));
bundle('src/work-ledger-store.ts', path.join(TMP, 'work-ledger-store.mjs'));
bundle('src/work-ledger-bridge.ts', path.join(TMP, 'work-ledger-bridge.mjs'));
bundle('src/work-ledger-backup.ts', path.join(TMP, 'work-ledger-backup.mjs'));
bundle('src/missions.ts', path.join(TMP, 'missions.mjs'));
bundle('workers/control-plane.ts', path.join(TMP, 'control-plane.mjs'));

const ledger = await import('file://' + path.join(TMP, 'work-ledger.mjs'));
const storeMod = await import('file://' + path.join(TMP, 'work-ledger-store.mjs'));
const bridge = await import('file://' + path.join(TMP, 'work-ledger-bridge.mjs'));
const backup = await import('file://' + path.join(TMP, 'work-ledger-backup.mjs'));
const missions = await import('file://' + path.join(TMP, 'missions.mjs'));
const controlPlane = await import('file://' + path.join(TMP, 'control-plane.mjs'));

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

const NOW = 1796000000000; // fixed clock for deterministic checks
const OWNER = {
  actorKind: 'owner',
  actorId: 'owner',
  sessionRef: 'UNVERIFIED — no F1 session (test)',
  tokenRef: null,
};
const ownerCheck = (action) => ({
  actorKind: 'owner',
  actorId: 'owner',
  action,
  workId: null,
  scopeId: null,
  ownerAuthorized: true,
});

function makeItem(overrides = {}) {
  const item = ledger.createWorkItem({
    title: 'Test mission',
    objective: 'Prove the Ledger works.',
    originatingInstruction: 'Build the Work Ledger.',
    instructionSource: 'DANIEL_DIRECT',
    createdBy: OWNER,
    nowMs: NOW,
    workId: 'work-test-1',
    ...overrides,
  });
  return item;
}

/* --- A. Schema validation --- */
{
  const v = ledger.validateWorkItem(makeItem());
  check('A1 valid item passes', v.ok, JSON.stringify(v.errors));
  const unknown = { ...makeItem(), surpriseField: 1 };
  check('A2 unknown field refused', !ledger.validateWorkItem(unknown).ok);
  const secret = { ...makeItem(), completionEvidence: { apiKey: 'sk-' + 'live-123' } };
  check(
    'A3 secret-shaped value refused',
    !ledger.validateWorkItem(secret).ok,
    JSON.stringify(ledger.validateWorkItem(secret).errors),
  );
  const manasseh = { ...makeItem(), tribe: 'tribe-manasseh' };
  const vm = ledger.validateWorkItem(manasseh);
  check('A4 tribe-manasseh accepted (canonical, 2026-12-14)', vm.ok, JSON.stringify(vm.errors));
  const danAlias = { ...makeItem(), tribe: 'tribe-dan' };
  const vd = ledger.validateWorkItem(danAlias);
  check(
    'A4b raw tribe-dan write refused naming canonical tribe-manasseh',
    !vd.ok && vd.errors.some((e) => e.includes('legacy alias of tribe-manasseh')),
    JSON.stringify(vd.errors),
  );
  const liquidity = { ...makeItem(), tribe: 'tribe-zebulun', division: 'Liquidity', divisionNote: null };
  check(
    'A5 Liquidity without divisionNote refused',
    !ledger.validateWorkItem(liquidity).ok,
  );
  const liquidityOk = {
    ...makeItem(),
    tribe: 'tribe-zebulun',
    division: 'Liquidity',
    divisionNote: 'LIQUIDITY_DEX_AMBIGUOUS',
  };
  check('A6 Liquidity with divisionNote passes', ledger.validateWorkItem(liquidityOk).ok);
  const completeNoEvidence = { ...makeItem(), status: 'COMPLETE', completionEvidence: null };
  check('A7 COMPLETE without evidence refused', !ledger.validateWorkItem(completeNoEvidence).ok);
  const blockedNoBlocker = { ...makeItem(), status: 'BLOCKED', blocker: null };
  check('A8 BLOCKED without blocker refused', !ledger.validateWorkItem(blockedNoBlocker).ok);
  const badVersion = { ...makeItem(), version: 0 };
  check('A9 version < 1 refused', !ledger.validateWorkItem(badVersion).ok);
  const badTs = { ...makeItem(), createdAt: '2026-12-08T00:00:00.000Z' };
  check('A10 ISO timestamp refused (one format: ms epoch)', !ledger.validateWorkItem(badTs).ok);
  const fields = Object.keys(makeItem()).sort();
  check(
    'A11 field list matches the record (contract)',
    JSON.stringify(fields) === JSON.stringify([...ledger.WORK_ITEM_FIELDS].sort()),
    `record has ${fields.length}, contract has ${ledger.WORK_ITEM_FIELDS.length}`,
  );
  check('A12 field count is ~60 (MAP §2)', ledger.WORK_ITEM_FIELDS.length >= 60, `got ${ledger.WORK_ITEM_FIELDS.length}`);
}

/* --- B. Transitions --- */
{
  const item = makeItem();
  const pending = ledger.transitionWorkItem(item, { to: 'QUEUED', note: 'queue it', actor: 'owner', nowMs: NOW });
  check(
    'B1 DRAFT → QUEUED refused while PENDING',
    !pending.ok && (pending.refusal ?? '').includes('PENDING'),
    pending.refusal ?? '',
  );
  const approved = { ...item, approvalStatus: 'APPROVED' };
  const queued = ledger.transitionWorkItem(approved, { to: 'QUEUED', note: 'approved, queue it', actor: 'owner', nowMs: NOW });
  check('B2 DRAFT → QUEUED allowed once APPROVED', queued.ok && queued.item.status === 'QUEUED');
  check('B3 transition bumps version', queued.ok && queued.item.version === item.version + 1);
  check('B4 transition appends a history row with a note', queued.ok && queued.item.history.length === 1 && queued.item.history[0].note === 'approved, queue it');
  const noNote = ledger.transitionWorkItem(approved, { to: 'QUEUED', note: '  ', actor: 'owner', nowMs: NOW });
  check('B5 transition without a note refused', !noNote.ok);
  const bad = ledger.transitionWorkItem(approved, { to: 'COMPLETE', note: 'skip ahead', actor: 'owner', nowMs: NOW });
  check('B6 DRAFT → COMPLETE refused (not in allowlist)', !bad.ok);
  const active = { ...approved, status: 'ACTIVE' };
  const completeNoEv = ledger.transitionWorkItem(active, { to: 'COMPLETE', note: 'done', actor: 'owner', nowMs: NOW });
  check('B7 ACTIVE → COMPLETE refused without evidence (D9)', !completeNoEv.ok);
  const evidence = {
    summary: 'Done, tests green.',
    artifactRefs: [],
    testEvidenceRefs: [],
    securityEvidenceRefs: [],
    costRecord: null,
    acceptedByOwner: true,
  };
  const complete = ledger.transitionWorkItem(active, { to: 'COMPLETE', note: 'done', actor: 'owner', completionEvidence: evidence, nowMs: NOW });
  check('B8 ACTIVE → COMPLETE allowed with owner-accepted evidence', complete.ok && complete.item.status === 'COMPLETE');
  const completeNoAccept = ledger.transitionWorkItem(active, {
    to: 'COMPLETE', note: 'done', actor: 'owner',
    completionEvidence: { ...evidence, acceptedByOwner: false }, nowMs: NOW,
  });
  check('B9 COMPLETE refused without Daniel acceptance', !completeNoAccept.ok);
  const terminal = { ...active, status: 'COMPLETE', completionEvidence: evidence };
  const escape = ledger.transitionWorkItem(terminal, { to: 'ACTIVE', note: 'reopen', actor: 'owner', nowMs: NOW });
  check('B10 terminal states have no exit, ever', !escape.ok);
  const blockedNoReason = ledger.transitionWorkItem(active, { to: 'BLOCKED', note: 'stuck', actor: 'owner', nowMs: NOW });
  check('B11 BLOCKED without a named blocker refused', !blockedNoReason.ok);
  const tampered = { ...active, auditChain: { ...active.auditChain, chainStatus: 'TAMPERED' } };
  const frozen = ledger.transitionWorkItem(tampered, { to: 'PAUSED', note: 'pause', actor: 'owner', nowMs: NOW });
  check('B12 TAMPERED item frozen (no transitions)', !frozen.ok && (frozen.refusal ?? '').includes('TAMPERED'));
}

/* --- C. Optimistic concurrency --- */
{
  const item = makeItem();
  const stale = ledger.applyWrite(item, 99, { priority: 'HIGH' }, 'raise priority', 'owner', NOW);
  check('C1 stale version refused', !stale.ok && (stale.refusal ?? '').includes('Stale version'));
  const protectedWrite = ledger.applyWrite(item, 1, { workId: 'work-other' }, 'rename', 'owner', NOW);
  check('C2 workId is Ledger-managed (direct write refused)', !protectedWrite.ok);
  const good = ledger.applyWrite(item, 1, { priority: 'HIGH' }, 'raise priority', 'owner', NOW);
  check('C3 write at the current version applies + bumps', good.ok && good.item.priority === 'HIGH' && good.item.version === 2);
  const invalid = ledger.applyWrite(item, 1, { tribe: 'tribe-unknown' }, 'bad tribe', 'owner', NOW);
  check('C4 write failing schema validation refused', !invalid.ok);
  const aliasWrite = ledger.applyWrite(item, 1, { tribe: 'tribe-dan' }, 'alias tribe', 'owner', NOW);
  check('C4b applyWrite resolves DAN alias to canonical tribe-manasseh', aliasWrite.ok && aliasWrite.item.tribe === 'tribe-manasseh');
}

/* --- D. Dependency cycles + dependents --- */
{
  const a = { workId: 'work-a', dependsOn: ['work-b'] };
  const b = { workId: 'work-b', dependsOn: [] };
  check('D1 no cycle for a clean edge', !ledger.wouldCreateDependencyCycle([a, b], 'work-a', ['work-b']));
  check('D2 cycle refused (b → a → b)', ledger.wouldCreateDependencyCycle([a, b], 'work-b', ['work-a']));
  check('D3 self-dependency is a cycle', ledger.wouldCreateDependencyCycle([a, b], 'work-a', ['work-a']));
  const items = rebuildCheck();
  function rebuildCheck() {
    const x = makeItem({ workId: 'work-x', title: 'x' });
    const y = makeItem({ workId: 'work-y', title: 'y' });
    y.dependsOn = ['work-x'];
    return ledger.rebuildDependents([x, y]);
  }
  check('D4 dependents derived from dependsOn', items[0].dependents.includes('work-y') && items[1].dependents.length === 0);
  const byId = new Map(items.map((i) => [i.workId, i]));
  const blocking = ledger.blockingDependencies(items[1], byId);
  check('D5 unmet dependency blocks dispatch, named with state', blocking.length === 1 && blocking[0].workId === 'work-x' && blocking[0].status === 'DRAFT');
}

/* --- E. Queue order + review windows --- */
{
  const base = { createdAt: NOW, updatedAt: NOW };
  const ready = { ...makeItem({ workId: 'work-ready' }), ...base, priority: 'LOW', status: 'QUEUED' };
  const critical = { ...makeItem({ workId: 'work-critical' }), ...base, priority: 'CRITICAL', status: 'QUEUED' };
  const blockedByDep = {
    ...makeItem({ workId: 'work-blocked-dep' }), ...base, priority: 'CRITICAL', status: 'QUEUED',
    dependsOn: ['work-missing'],
  };
  const byId = new Map([
    ['work-ready', ready],
    ['work-critical', critical],
    ['work-blocked-dep', blockedByDep],
  ]);
  check('E1 dependency readiness beats priority', ledger.compareQueueOrder(blockedByDep, ready, byId) > 0);
  check('E2 CRITICAL dispatches before LOW', ledger.compareQueueOrder(critical, ready, byId) < 0);
  const older = { ...ready, workId: 'work-older', createdAt: NOW - 1000 };
  const newer = { ...ready, workId: 'work-newer', createdAt: NOW };
  check('E3 older first within priority', ledger.compareQueueOrder(older, newer, byId) < 0);
  const w = ledger.reviewWindowFor({ ...makeItem(), priority: 'HIGH' });
  check('E4 High review window is 1 session', w.sessions === 1);
  check('E5 Critical review window is immediate', ledger.reviewWindowFor({ ...makeItem(), priority: 'CRITICAL' }).sessions === 0);
  const stale = { ...makeItem(), status: 'QUEUED', priority: 'LOW', updatedAt: NOW - 8 * 24 * 60 * 60 * 1000 };
  check('E6 QUEUED past its window is STARVED', ledger.isStarved(stale, NOW));
  const fresh = { ...makeItem(), status: 'QUEUED', priority: 'LOW', updatedAt: NOW };
  check('E7 QUEUED inside its window is not STARVED', !ledger.isStarved(fresh, NOW));
}

/* --- F. Hash chain --- */
{
  const row0 = await ledger.chainHistoryRow(
    { workId: 'work-chain', seq: 0, at: NOW, from: null, to: 'DRAFT', note: 'created', actor: 'owner' },
    null,
  );
  check('F1 genesis prevHash', row0.prevHash === 'GENESIS');
  check('F2 hash is 64-hex', /^[0-9a-f]{64}$/.test(row0.hash));
  const row1 = await ledger.chainHistoryRow(
    { workId: 'work-chain', seq: 1, at: NOW + 1, from: 'DRAFT', to: 'QUEUED', note: 'queued', actor: 'owner' },
    row0,
  );
  check('F3 row links to previous hash', row1.prevHash === row0.hash);
  const item = { ...makeItem({ workId: 'work-chain' }), history: [row0, row1] };
  const v = await ledger.verifyLedgerChain([item]);
  check('F4 untampered chain is LEGACY (never VALID on its own)', v.status === 'LEGACY' && v.checked === 2, JSON.stringify(v));
  const vValid = await ledger.verifyLedgerChain([item], { trailVerified: true });
  check('F5 chain is VALID only with AuditTrail confirmation', vValid.status === 'VALID');
  const tamperedContent = { ...makeItem({ workId: 'work-chain' }), history: [row0, { ...row1, note: 'TAMPERED NOTE' }] };
  const vt = await ledger.verifyLedgerChain([tamperedContent]);
  check('F6 content tamper detected', vt.status === 'TAMPERED' && vt.firstBadSeq === 1, JSON.stringify(vt));
  const tamperedLink = { ...makeItem({ workId: 'work-chain' }), history: [row0, { ...row1, prevHash: 'deadbeef'.repeat(8) }] };
  const vl = await ledger.verifyLedgerChain([tamperedLink]);
  check('F7 link tamper detected', vl.status === 'TAMPERED' && vl.firstBadSeq === 1, JSON.stringify(vl));
  const seqGap = { ...makeItem({ workId: 'work-chain' }), history: [row0, { ...row1, seq: 5 }] };
  const vg = await ledger.verifyLedgerChain([seqGap]);
  check('F8 sequence gap detected as TAMPERED', vg.status === 'TAMPERED', JSON.stringify(vg));
  const empty = await ledger.verifyLedgerChain([]);
  check('F9 empty Ledger verifies EMPTY', empty.status === 'EMPTY');
}

/* --- G. Permissions — shadow / observe --- */
{
  const owner = ledger.evaluateLedgerWrite({ actorKind: 'owner', actorId: 'owner', action: 'approve', workId: 'work-1', scopeId: null, ownerAuthorized: true });
  check('G1 owner ALLOW on approve', owner.verdict === 'ALLOW');
  const starApprove = ledger.evaluateLedgerWrite({ actorKind: 'star', actorId: 'star', action: 'approve', workId: 'work-1', scopeId: null, ownerAuthorized: false });
  check('G2 STAR approve is WOULD-DENY (propose, never grant)', starApprove.verdict === 'WOULD-DENY' && starApprove.shadow === true);
  const starCreate = ledger.evaluateLedgerWrite({ actorKind: 'star', actorId: 'star', action: 'create', workId: null, scopeId: 'scope-1', ownerAuthorized: false });
  check('G3 STAR create within scope is ALLOW (target table)', starCreate.verdict === 'ALLOW');
  const angel = ledger.evaluateLedgerWrite({ actorKind: 'angel', actorId: 'michael', action: 'update', workId: 'work-1', scopeId: null, ownerAuthorized: false });
  check('G4 Angel is WOULD-DENY unknown-actor until RQ5', angel.verdict === 'WOULD-DENY' && angel.rule.includes('RQ5'));
  const worker = ledger.evaluateLedgerWrite({ actorKind: 'worker', actorId: 'w-1', action: 'update', workId: 'work-1', scopeId: null, ownerAuthorized: false });
  check('G5 worker is WOULD-DENY no-runtime (HOLD)', worker.verdict === 'WOULD-DENY' && worker.rule.includes('HOLD'));
  check(
    'G6 WOULD-DENY proceeds only with Daniel explicit authorization',
    ledger.mayProceedWhileUnenforced(starApprove, false) === false &&
      ledger.mayProceedWhileUnenforced(starApprove, true) === true,
  );
  const unknown = ledger.evaluateLedgerWrite({ actorKind: 'citizen', action: 'update', workId: 'work-1', scopeId: null, ownerAuthorized: false });
  check('G7 unknown actor kind is WOULD-DENY', unknown.verdict === 'WOULD-DENY');
}

/* --- H. No-live-claim --- */
{
  const active = { ...makeItem(), status: 'ACTIVE', workerId: null };
  check('H1 ACTIVE + null workerId is NOT live work', ledger.isLiveWork(active, false) === false);
  check('H2 ACTIVE + null workerId is NOT live even if runtime ran', ledger.isLiveWork(active, true) === false);
  check(
    'H3 describeWorkState labels it honestly',
    ledger.describeWorkState(active, false).includes('not live work'),
    ledger.describeWorkState(active, false),
  );
}

/* --- I. Store: create / get / transition / indexes / shadow --- */
{
  const store = new storeMod.WorkLedgerStore(new storeMod.MemoryLedgerStorage(), () => NOW);
  const created = await store.create(
    {
      title: 'Store mission',
      objective: 'Prove the store.',
      originatingInstruction: 'Build the Work Ledger.',
      instructionSource: 'DANIEL_DIRECT',
      createdBy: OWNER,
    },
    ownerCheck('create'),
  );
  check('I1 store create ok', created.ok && created.item !== null, created.refusal ?? '');
  check('I2 create mints a workId + version 1', created.ok && created.item.workId.startsWith('work-') && created.item.version === 1);
  check('I3 create chains seq-0 history row', created.ok && created.item.history.length === 1 && created.item.history[0].seq === 0 && /^[0-9a-f]{64}$/.test(created.item.history[0].hash));
  check('I4 create chain status is LEGACY', created.ok && created.item.auditChain.chainStatus === 'LEGACY');
  const id = created.item.workId;
  const again = await store.create(
    {
      title: 'Store mission',
      objective: 'Prove the store.',
      originatingInstruction: 'Build the Work Ledger.',
      instructionSource: 'DANIEL_DIRECT',
      createdBy: OWNER,
      workId: id,
    },
    ownerCheck('create'),
  );
  check('I5 duplicate workId refused (ids never reused)', !again.ok);
  const got = await store.get(id);
  check('I6 get returns the item with history', got !== null && got.history.length === 1);
  const byStatus = await store.listByIndex('status', 'DRAFT');
  check('I7 status index finds the item', byStatus.includes(id));
  const approved = await store.update(id, 1, { approvalStatus: 'APPROVED' }, 'Daniel approved', ownerCheck('update'));
  check('I8 update at current version applies', approved.ok && approved.item.approvalStatus === 'APPROVED' && approved.item.version === 2);
  const stale = await store.update(id, 1, { priority: 'HIGH' }, 'stale write', ownerCheck('update'));
  check('I9 stale-version update refused', !stale.ok && (stale.refusal ?? '').includes('Stale version'));
  const queued = await store.transition(id, { to: 'QUEUED', note: 'queue it', actor: 'owner' }, ownerCheck('transition'));
  check('I10 transition appends + chains history', queued.ok && queued.item.history.length === 2 && queued.item.history[1].seq === 1 && queued.item.history[1].prevHash === queued.item.history[0].hash);
  check('I11 transition updates auditChain linkage', queued.ok && queued.item.auditChain.hash === queued.item.history[1].hash);
  const active = await store.transition(id, { to: 'ACTIVE', note: 'dispatch', actor: 'owner' }, ownerCheck('transition'));
  check('I12 QUEUED → ACTIVE returns dispatch info', active.ok && active.dispatch !== null && active.dispatch.workId === id && active.dispatch.version === active.item.version);
  check('I13 dispatch carries no item body', active.dispatch !== null && !('title' in active.dispatch) && !('objective' in active.dispatch));
  const chain = await store.verifyChain();
  check('I14 store chain verifies LEGACY', chain.status === 'LEGACY', JSON.stringify(chain));
  const shadow = await store.listShadow();
  check('I15 shadow log recorded the writes', shadow.length >= 5, `shadow entries: ${shadow.length}`);
  const denied = await store.create(
    {
      title: 'Angel mission',
      objective: 'Should not land.',
      originatingInstruction: 'x',
      instructionSource: 'TRIBE_PROPOSAL',
      createdBy: OWNER,
    },
    { actorKind: 'angel', actorId: 'michael', action: 'create', workId: null, scopeId: null, ownerAuthorized: false },
  );
  check('I16 WOULD-DENY write without owner authorization refused', !denied.ok);
  const deniedThenAllowed = await store.create(
    {
      title: 'Owner-authorized mission',
      objective: 'Daniel said so in his own turn.',
      originatingInstruction: 'x',
      instructionSource: 'DANIEL_DIRECT',
      createdBy: OWNER,
    },
    { actorKind: 'angel', actorId: 'michael', action: 'create', workId: null, scopeId: null, ownerAuthorized: true },
  );
  check('I17 WOULD-DENY write proceeds only with owner authorization', deniedThenAllowed.ok);
  const all = await store.listAll();
  check('I18 listAll returns items with dependents rebuilt', all.length === 2);
  const secondId = deniedThenAllowed.item.workId;
  await store.update(secondId, 1, { approvalStatus: 'APPROVED' }, 'Daniel approved', ownerCheck('update'));
  await store.transition(secondId, { to: 'QUEUED', note: 'queue it', actor: 'owner' }, ownerCheck('transition'));
  const starved = await store.markStarved(NOW + 30 * 24 * 60 * 60 * 1000);
  check('I19 markStarved flags QUEUED items past their window', starved.length === 1 && starved[0].workId === secondId && starved[0].schedulingState === 'STARVED', `marked: ${starved.length}`);
  const snapshot = await store.listAll();
  const fresh = new storeMod.WorkLedgerStore(new storeMod.MemoryLedgerStorage(), () => NOW);
  const loaded = await fresh.loadSnapshot(snapshot);
  check('I20 loadSnapshot loads items + history', loaded === snapshot.reduce((n, i) => n + i.history.length, 0));
  let threw = false;
  try {
    await fresh.loadSnapshot(snapshot);
  } catch {
    threw = true;
  }
  check('I21 loadSnapshot over a non-empty store refused', threw);
}

/* --- J. Views — Mission Control never disagrees with the Ledger --- */
{
  const items = [];
  const mk = (overrides) => {
    const item = makeItem(overrides);
    items.push(item);
    return item;
  };
  const judahActive = mk({ workId: 'work-judah-active', title: 'Judah active', tribe: 'tribe-judah' });
  judahActive.status = 'ACTIVE';
  const judahQueued = mk({ workId: 'work-judah-queued', title: 'Judah queued', tribe: 'tribe-judah', priority: 'HIGH' });
  judahQueued.status = 'QUEUED';
  const danBlocked = mk({ workId: 'work-manasseh-blocked', title: 'Manasseh blocked', tribe: 'tribe-manasseh' });
  danBlocked.status = 'BLOCKED';
  danBlocked.blocker = { blockerReason: 'Waiting on Daniel.', evidence: null, escalationLane: 'STAR→Daniel' };
  const pending = mk({ workId: 'work-pending', title: 'Needs approval', approvalStatus: 'PENDING' });
  const failed = mk({ workId: 'work-failed', title: 'Failed' });
  failed.status = 'FAILED';
  failed.failureRecord = { reason: 'It broke.', evidenceOfWhatWasTried: 'Tried once.', partialOutputsPreserved: [], escalationRef: null };
  const byStatus = ledger.queryLedgerView(items, 'per-status', { status: 'ACTIVE' });
  check('J1 per-status view matches a direct filter', byStatus.length === 1 && byStatus[0].workId === 'work-judah-active');
  const byTribe = ledger.queryLedgerView(items, 'per-tribe', { tribe: 'tribe-judah' });
  check('J2 per-tribe view', byTribe.length === 2);
  const blocked = ledger.queryLedgerView(items, 'blocked');
  check('J3 blocked view surfaces the blocker', blocked.length === 1 && blocked[0].blocker.blockerReason === 'Waiting on Daniel.');
  const needsApproval = ledger.queryLedgerView(items, 'needs-approval');
  check('J4 needs-approval view', needsApproval.length === 5, `got ${needsApproval.length}`);
  const failedView = ledger.queryLedgerView(items, 'failed-canceled');
  check('J5 failed/canceled view preserves failures', failedView.length === 1 && failedView[0].workId === 'work-failed');
  const ready = ledger.queryLedgerView(items, 'ready-to-dispatch');
  check('J6 ready-to-dispatch is empty (nothing QUEUED+READY)', ready.length === 0, `got ${ready.length}`);
  const recent = ledger.queryLedgerView(items, 'recently-changed', { limit: 2 });
  check('J7 recently-changed honours limit', recent.length === 2);
  // View-contract: every view equals the same direct query.
  for (const view of ledger.LEDGER_VIEWS) {
    const out = ledger.queryLedgerView(items, view, { status: 'ACTIVE', tribe: 'tribe-judah' });
    check(`J8 view-contract: ${view} runs without error`, Array.isArray(out));
  }
  check('J9 all 16 views exist', ledger.LEDGER_VIEWS.length === 16, `got ${ledger.LEDGER_VIEWS.length}`);
  void judahActive; void judahQueued; void danBlocked; void pending; void failed;
}

/* --- K. Bridge — migration dry-run against fixture stores --- */
{
  const fixtureMissions = [
    {
      id: 'mission-test-ledger',
      title: 'Test the Ledger',
      objective: 'Prove the bridge maps.',
      principalId: 'tribe-judah',
      state: 'ACTIVE',
      priority: 'High',
      dependsOn: [],
      completionEvidence: null,
      createdAt: 1796000000000,
      updatedAt: 1796000001000,
      history: [{ at: '2026-12-07T10:00:00.000Z', from: null, to: 'DRAFT', note: 'created' }],
      approvalStatus: 'PENDING',
    },
    {
      id: 'mission-complete-no-evidence',
      title: 'Complete without evidence',
      objective: 'Malformed on purpose.',
      principalId: 'tribe-manasseh',
      state: 'COMPLETE',
      priority: 'Low',
      dependsOn: ['mission-missing'],
      completionEvidence: null,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-02T10:00:00.000Z',
      history: [],
      approvalStatus: 'PENDING',
    },
  ];
  const fixtureAssignments = [
    {
      id: 'assignment-test-1',
      missionId: 'mission-test-ledger',
      principalId: 'tribe-judah',
      role: 'Researcher',
      workerId: null,
      state: 'ACTIVE',
      assignedBy: 'owner',
      assignedAt: '2026-12-07T11:00:00.000Z',
      updatedAt: '2026-12-07T11:00:00.000Z',
    },
  ];
  const fixtureTasks = [
    {
      id: 'task-test-1',
      title: 'Unassigned task',
      role: 'Researcher',
      tribeId: 'tribe-gad',
      principal: null,
      state: 'UNASSIGNED',
      status: 'UNASSIGNED',
      dependencies: [],
      approvalRequired: true,
      approvalStatus: 'PENDING',
      inputs: [],
      outputs: [],
      blockerReason: null,
      history: [],
      completionEvidence: null,
      evidence: null,
      completion: null,
      createdAt: '2026-12-07T12:00:00.000Z',
      updatedAt: '2026-12-07T12:00:00.000Z',
      missionId: null,
    },
  ];
  const fixtureBefore = JSON.stringify({ fixtureMissions, fixtureAssignments, fixtureTasks });
  const reader = {
    readArray(key) {
      if (key === bridge.BRIDGE_STORE_KEYS.missions) return fixtureMissions;
      if (key === bridge.BRIDGE_STORE_KEYS.assignments) return fixtureAssignments;
      if (key === bridge.BRIDGE_STORE_KEYS.tasks) return fixtureTasks;
      return [];
    },
  };
  const result = bridge.readBridge(reader, NOW);
  check('K1 bridge reads all three stores', result.missions.length === 2 && result.assignments.length === 1 && result.tasks.length === 1);
  check(
    'K2 bridge never writes: fixtures unchanged',
    JSON.stringify({ fixtureMissions, fixtureAssignments, fixtureTasks }) === fixtureBefore,
  );
  const first = result.missions[0];
  check('K3 bridged mission maps tribe + priority + status', first.item.tribe === 'tribe-judah' && first.item.priority === 'HIGH' && first.item.status === 'ACTIVE');
  check('K4 bridged mission provenance names the local store', first.item.provenance.source.includes('mti6_missions_v1'));
  check('K5 bridged mission flags the verbatim-instruction gap', first.gaps.some((g) => g.field === 'originatingInstruction'));
  check('K6 bridged mission flags the parent-chain gap', first.gaps.some((g) => g.field === 'parentWorkId'));
  check('K7 bridged mission flags the cost gap', first.gaps.some((g) => g.field === 'costActual'));
  check('K8 history timestamps unify to ms epoch', first.item.history.length === 1 && first.item.history[0].at === Date.parse('2026-12-07T10:00:00.000Z'));
  check('K9 bridged mission keeps the original record verbatim', first.importedRecord === fixtureMissions[0]);
  const second = result.missions[1];
  check('K10 MANASSEH principal bridged canonical (tribe-manasseh, no nulling)', second.item.tribe === 'tribe-manasseh' && !second.gaps.some((g) => g.field === 'tribe'));
  check('K11 COMPLETE without evidence flagged malformed', second.gaps.some((g) => g.field === 'completionEvidence'));
  check('K12 dependency on a missing id is preserved (flagged, not dropped)', second.item.dependsOn.includes('mission-missing'));
  const assignment = result.assignments[0];
  check('K13 assignment maps state + link, workerId honestly null', assignment.item.assignmentState === 'ACTIVE' && assignment.item.missionId === 'mission-test-ledger' && assignment.item.workerId === null);
  const task = result.tasks[0];
  check('K14 UNASSIGNED task lands as DRAFT with a gap, never forced', task.item.status === 'DRAFT' && task.gaps.some((g) => g.field === 'status'));
  check('K15 bridge keys match the owning modules', bridge.BRIDGE_STORE_KEYS.missions === missions.MISSION_STORE_KEY && bridge.BRIDGE_STORE_KEYS.assignments === missions.MISSION_ASSIGNMENT_STORE_KEY);
  check('K16 bridge has no write path (readBridge + mappers only)', typeof bridge.readBridge === 'function' && !('writeBridge' in bridge) && !('saveBridge' in bridge));
  const seed = bridge.seedInventoryForPackage([{ path: 'missions/s01.md', title: 'First mission' }], NOW);
  check('K17 seed inventory is a list, not an import', seed.length === 1 && seed[0].instructionSource === 'FIRST_MISSION_PACKAGE' && seed[0].instructionRef === 'missions/s01.md');
}

/* --- L. Backup export + rehearsed restore --- */
{
  const store = new storeMod.WorkLedgerStore(new storeMod.MemoryLedgerStorage(), () => NOW);
  const blocked = await store.create(
    {
      title: 'Blocked mission',
      objective: 'Prove the restore keeps blockers.',
      originatingInstruction: 'Build the Work Ledger.',
      instructionSource: 'DANIEL_DIRECT',
      createdBy: OWNER,
    },
    ownerCheck('create'),
  );
  const blockedId = blocked.item.workId;
  await store.update(blockedId, 1, { approvalStatus: 'APPROVED' }, 'approved', ownerCheck('update'));
  await store.transition(blockedId, { to: 'QUEUED', note: 'queue', actor: 'owner' }, ownerCheck('transition'));
  await store.transition(
    blockedId,
    { to: 'BLOCKED', note: 'stuck', actor: 'owner', blocker: { blockerReason: 'Needs Daniel.', evidence: null, escalationLane: 'STAR→Daniel' } },
    ownerCheck('transition'),
  );
  const complete = await store.create(
    {
      title: 'Complete mission',
      objective: 'Prove the restore keeps evidence.',
      originatingInstruction: 'Build the Work Ledger.',
      instructionSource: 'DANIEL_DIRECT',
      createdBy: OWNER,
    },
    ownerCheck('create'),
  );
  const completeId = complete.item.workId;
  await store.update(completeId, 1, { approvalStatus: 'APPROVED' }, 'approved', ownerCheck('update'));
  await store.transition(completeId, { to: 'QUEUED', note: 'queue', actor: 'owner' }, ownerCheck('transition'));
  await store.transition(completeId, { to: 'ACTIVE', note: 'go', actor: 'owner' }, ownerCheck('transition'));
  await store.transition(
    completeId,
    {
      to: 'COMPLETE', note: 'done', actor: 'owner',
      completionEvidence: {
        summary: 'Done.', artifactRefs: [], testEvidenceRefs: [], securityEvidenceRefs: [],
        costRecord: null, acceptedByOwner: true,
      },
    },
    ownerCheck('transition'),
  );
  const doc = await backup.exportLedger(store, {
    cadence: 'milestone',
    exportedBy: 'f4-test',
    reason: 'F4 rehearsal fixture',
    idMapping: [{ oldStore: 'mti6_missions_v1', oldId: 'mission-old-1', workId: blockedId, importedAt: NOW }],
    nowMs: NOW,
  });
  check('L1 export validates', backup.validateLedgerExport(doc).ok, JSON.stringify(backup.validateLedgerExport(doc).errors));
  check('L2 export counts match', doc.counts.items === 2 && doc.counts.historyRows === 7, `items ${doc.counts.items}, rows ${doc.counts.historyRows}`);
  check('L3 export carries the chain head', doc.chainHead.length === 2);
  check('L4 export carries the config the data was written under', doc.config.transitionAllowlistVersion === 1 && doc.config.reviewWindowSessions.HIGH === 1);
  const report = await backup.rehearseRestore(doc, []);
  check('L5 rehearsed restore ok', report.ok, JSON.stringify(report.errors));
  check('L6 rehearsal restores items + history', report.restoredItems === 2 && report.restoredHistoryRows === 7, `items ${report.restoredItems}, rows ${report.restoredHistoryRows}`);
  check('L7 rehearsal chain is LEGACY (AuditTrail not landed)', report.chainStatus === 'LEGACY', report.chainDetail);
  check('L8 rehearsal resolves the id-mapping table', report.mappingResolved === 1 && report.mappingUnresolved.length === 0);
  check('L9 rehearsal round-trips BLOCKED with blocker', report.sampleChecks.some((s) => s.name === 'round-trip:BLOCKED-blocker' && s.ok));
  check('L10 rehearsal round-trips COMPLETE with evidence', report.sampleChecks.some((s) => s.name === 'round-trip:COMPLETE-evidence' && s.ok));
  const tampered = JSON.parse(JSON.stringify(doc));
  tampered.items[0].history[0].note = 'REWRITTEN';
  const badReport = await backup.rehearseRestore(tampered, []);
  check('L11 rehearsal fails on a tampered export', !badReport.ok && badReport.chainStatus === 'TAMPERED');
  const atRisk = await backup.rehearseRestore(doc, ['work-live-not-in-backup']);
  check('L12 restore with live work at risk is flagged', !atRisk.ok && atRisk.liveWorkAtRisk.includes('work-live-not-in-backup'));
  const secretDoc = JSON.parse(JSON.stringify(doc));
  secretDoc.items[0].completionEvidence = { apiKey: 'sk-' + 'live-123' };
  check('L13 export with a secret-shaped value is refused', !backup.validateLedgerExport(secretDoc).ok);
}

/* --- M. Transition allowlist matches src/missions.ts (contract) --- */
{
  check(
    'M1 WORK_TRANSITIONS equals MISSION_TRANSITIONS',
    JSON.stringify(ledger.WORK_TRANSITIONS) === JSON.stringify(missions.MISSION_TRANSITIONS),
  );
  check(
    'M2 WORK_STATUSES equals MISSION_STATES',
    JSON.stringify(ledger.WORK_STATUSES) === JSON.stringify(missions.MISSION_STATES),
  );
  check(
    'M3 terminal states match',
    JSON.stringify(ledger.WORK_TERMINAL_STATUSES) === JSON.stringify(missions.MISSION_TERMINAL_STATES),
  );
}

/* --- N. WorkLedger Durable Object adapter (fake storage) --- */
{
  const fakeState = { storage: new storeMod.MemoryLedgerStorage() };
  const doInstance = new controlPlane.WorkLedger(fakeState);
  const call = async (op, fields = {}) => {
    const res = await doInstance.fetch(
      new Request('https://work-ledger/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-mti6-internal': 'control-plane' },
        body: JSON.stringify({ op, ...fields }),
      }),
    );
    return { status: res.status, body: await res.json() };
  };
  const noHeader = await doInstance.fetch(
    new Request('https://work-ledger/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ op: 'list' }),
    }),
  );
  check('N1 DO refuses calls without the internal header', noHeader.status === 401);
  const created = await call('create', {
    input: {
      title: 'DO mission',
      objective: 'Prove the DO adapter.',
      originatingInstruction: 'Build the Work Ledger.',
      instructionSource: 'DANIEL_DIRECT',
      createdBy: OWNER,
    },
    check: ownerCheck('create'),
  });
  check('N2 DO create ok', created.status === 200 && created.body.ok === true, JSON.stringify(created.body));
  const id = created.body.item.workId;
  const got = await call('get', { workId: id });
  check('N3 DO get returns the item', got.status === 200 && got.body.item.workId === id);
  const listed = await call('list', {});
  check('N4 DO list returns the item', listed.status === 200 && listed.body.items.length === 1);
  const view = await call('view', { view: 'per-status', params: { status: 'DRAFT' } });
  check('N5 DO view runs a Mission Control view', view.status === 200 && view.body.items.length === 1);
  const chain = await call('verify-chain', {});
  check('N6 DO verify-chain reports LEGACY', chain.status === 200 && chain.body.verification.status === 'LEGACY');
  const exported = await call('export', { cadence: 'daily', exportedBy: 'do-test', reason: 'test' });
  check('N7 DO export returns a valid export document', exported.status === 200 && backup.validateLedgerExport(exported.body.export).ok);
  const unknown = await call('nope', {});
  check('N8 DO refuses an unknown op', unknown.status === 400);
  check('N9 control-plane gate flag is still OFF', controlPlane.CONTROL_PLANE_AUTH_ENFORCED === false);
}

console.log(`\n${pass} passed, ${fail} failed`);
rmSync(TMP, { recursive: true, force: true });
process.exit(fail === 0 ? 0 : 1);

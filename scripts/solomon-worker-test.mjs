// Lane 13: Solomon first governed worker — MANUAL, deterministic,
// archive-only, fail-closed, heartbeat evidence, Bot DNA,
// maxWorkers 0, audit trail. Run: node scripts/solomon-worker-test.mjs
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('Solomon worker (Lane 13)');
const sw = await loadBundled('src/solomon-worker.ts', 'solomon-worker');
const rc = await loadBundled('src/runtime-core.ts', 'runtime-core-sol');
const T0 = Date.parse('2026-12-15T06:30:00Z');
const parentPerms = ['INFORMATIONAL', 'READ_ONLY', 'ASSISTED', 'APPROVAL_REQUIRED'];
localStorage.setItem('mti6_missions_v1', JSON.stringify({ missions: [{ id: 'mission-archive-1' }, { id: 'mission-b' }] }));

check('ships unspawned, NOT_CONNECTED, active 0',
  sw.solomonStatus(T0).spawned === false && sw.solomonStatus(T0).connection === 'NOT_CONNECTED' &&
  sw.solomonStatus(T0).workersActive === 0);
check('run before spawn denied', sw.runSolomonArchive({ ownerApproved: true, now: T0 }).ok === false);
check('spawn without owner approval refused',
  sw.spawnSolomon({ missionId: 'mission-archive-1', ownerApproved: false, parentPermissions: parentPerms, now: T0 }).ok === false);
check('spawn with unknown mission refused (C5)',
  sw.spawnSolomon({ missionId: 'nope', ownerApproved: true, parentPermissions: parentPerms, now: T0 }).ok === false);
const spawned = sw.spawnSolomon({ missionId: 'mission-archive-1', ownerApproved: true, parentPermissions: parentPerms, now: T0 });
check('Solomon spawns under JUDAH MANUAL deterministic archive-only maxWorkers 0',
  spawned.ok && spawned.worker.parentPrincipalId === 'tribe-judah' &&
  spawned.worker.autonomyLevel === 'MANUAL' && spawned.worker.deterministic === true &&
  spawned.worker.archiveOnly === true && spawned.worker.maxWorkers === 0 &&
  spawned.worker.toolGrants.length === 0);
check('duplicate spawn refused',
  sw.spawnSolomon({ missionId: 'mission-b', ownerApproved: true, parentPermissions: parentPerms, now: T0 }).ok === false);
check('spawned but no heartbeat = NOT_CONNECTED active 0',
  sw.solomonStatus(T0).connection === 'NOT_CONNECTED' && sw.solomonStatus(T0).workersActive === 0);
check('Bot DNA present, budget UNKNOWN never zero',
  sw.solomonStatus(T0).dna?.canonicalName === 'Solomon' &&
  sw.solomonStatus(T0).dna?.budgetCeiling === null &&
  sw.solomonStatus(T0).dna?.economy.costStatus === 'UNKNOWN');
check('run without owner trigger denied (MANUAL)',
  sw.runSolomonArchive({ ownerApproved: false, now: T0 }).ok === false);
const run1 = sw.runSolomonArchive({ ownerApproved: true, now: T0 + 1000 });
check('manual archive run succeeds with manifest', run1.ok && run1.bundle.recordCount === 2 && !!run1.bundle.manifestHash);
check('heartbeat evidence: CONNECTED within 60s, active 1',
  sw.solomonStatus(T0 + 30_000).connection === 'CONNECTED' && sw.solomonStatus(T0 + 30_000).workersActive === 1);
check('stale heartbeat: NOT_CONNECTED after 60s, active 0',
  sw.solomonStatus(T0 + 120_000).connection === 'NOT_CONNECTED' && sw.solomonStatus(T0 + 120_000).workersActive === 0);
const run2 = sw.runSolomonArchive({ ownerApproved: true, now: T0 + 200_000 });
check('deterministic: same inputs same manifest hash',
  run2.ok && run2.bundle.manifestHash === run1.bundle.manifestHash && run2.bundle.bundleId === run1.bundle.bundleId);
check('canonical key only, archive bundle recorded',
  !!localStorage.getItem('mti6_workers_v1') && !localStorage.getItem('mti6_runtime_workers_v1') &&
  sw.listArchiveBundles().length === 1);
check('child spawn under Solomon refused (maxWorkers 0)',
  rc.spawnWorker({ canonicalName: 'Jacob', parentPrincipalId: 'tribe-judah', parentWorkerId: 'worker-solomon', missionId: 'mission-b', parentPermissions: parentPerms }).ok === false);
check('archiveWorker terminal: run after archive denied',
  rc.archiveWorker('worker-solomon', 'test retire', 'owner', T0 + 300_000).ok === true &&
  sw.runSolomonArchive({ ownerApproved: true, now: T0 + 301_000 }).ok === false &&
  sw.solomonStatus(T0 + 301_000).connection === 'NOT_CONNECTED');
finish(report);

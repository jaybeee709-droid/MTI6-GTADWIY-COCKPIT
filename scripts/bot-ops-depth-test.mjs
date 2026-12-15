// Bot Ops depth (Overnight Lane 37, 2026-12-15): departments
// board, worker-adapter orphan bucket, heartbeat board.
// Honesty: WORKERS ACTIVE fresh <=60s only; orphans named never
// filtered; department NOT RECORDED = UNKNOWN; divisions never
// increment roster 20.
import { readFileSync } from 'node:fs';
import { finish, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Bot Ops Depth');
/* Module imports TRIBE_PRINCIPAL_IDS from principal-registry
 * (single home) — bundle with esbuild. */
const m = await loadBundled('packages/knowledge-data/src/bot-ops-depth.ts', 'bot-ops-depth');
const panel = readFileSync('src/worlds/BotOpsDepthPanel.tsx', 'utf8');
const ops = readFileSync('src/worlds/BotOperations.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/BotOpsDepthPanel.tsx', 'utf8');
const mobileScreen = readFileSync('mobile/src/screens/BotOperationsScreen.tsx', 'utf8');

check('freshness value pinned 60000 (drift to 90s fails)',
  m.BOT_OPS_HEARTBEAT_FRESH_MS === 60_000);
check('canonical parents STAR + 12 Tribes, MANASSEH in, DAN/Angels out',
  m.BOT_OPS_CANONICAL_PARENTS.length === 13
  && m.BOT_OPS_CANONICAL_PARENTS.includes('tribe-manasseh')
  && !m.BOT_OPS_CANONICAL_PARENTS.includes('tribe-dan')
  && !m.BOT_OPS_CANONICAL_PARENTS.some((p) => p.includes('angel')));

const now = 1_800_000_000_000;
const row = (over) => ({
  workerId: 'w', name: 'Solomon', parentPrincipalId: 'tribe-judah',
  parentWorkerId: null, missionId: 'mission-a', department: null,
  lifecycle: 'SPAWNED', lastHeartbeatAt: null, source: 'mti6_workers_v1', ...over,
});

check('adapter normalizes runtime worker, drops nothing silently to invented values',
  (() => {
    const a = m.adaptRuntimeWorker({ workerId: 'w1', canonicalName: 'Solomon', parentPrincipalId: 'tribe-judah', parentWorkerId: null, missionId: 'm1', lifecycle: 'SPAWNED', lastHeartbeatAt: now });
    return a.name === 'Solomon' && a.department === null && a.source === 'mti6_workers_v1'
      && m.adaptRuntimeWorker(null) === null && m.adaptRuntimeWorker({}) === null
      && m.adaptRuntimeWorker({ workerId: 'w2', lifecycle: 'WEIRD' }).lifecycle === 'UNKNOWN';
  })());

check('heartbeat boundary: exactly 60s fresh, 60s+1 stale, future skew never active',
  m.heartbeatState(row({ lastHeartbeatAt: now - 60_000 }), now) === 'ACTIVE_FRESH'
  && m.heartbeatState(row({ lastHeartbeatAt: now - 60_001 }), now) === 'STALE'
  && m.heartbeatState(row({ lastHeartbeatAt: now + 5_000 }), now) === 'FUTURE_SKEW'
  && m.heartbeatState(row({}), now) === 'NEVER'
  && m.heartbeatState(row({ lifecycle: 'ARCHIVED', lastHeartbeatAt: now }), now) === 'ARCHIVED');

check('empty board ships WORKERS ACTIVE 0 NOT_CONNECTED',
  (() => { const b = m.deriveHeartbeatBoard([], now);
    return b.workersActive === 0 && b.line.includes('WORKERS ACTIVE 0') && b.line.includes('NOT_CONNECTED'); })());

check('active counts fresh only among mixed rows',
  (() => { const b = m.deriveHeartbeatBoard([
      row({ workerId: 'a', lastHeartbeatAt: now - 1_000 }),
      row({ workerId: 'b', lastHeartbeatAt: now - 999_000 }),
      row({ workerId: 'c' }),
    ], now);
    return b.workersActive === 1 && b.recorded === 3; })());

check('orphan bucket: unknown parent, missing parent worker, missionless, dangling named',
  (() => { const o = m.deriveOrphanBucket([
      row({ workerId: 'a', parentPrincipalId: 'angel-michael' }),
      row({ workerId: 'b', parentWorkerId: 'ghost' }),
      row({ workerId: 'c', missionId: null }),
      row({ workerId: 'd', missionId: 'mission-gone' }),
      row({ workerId: 'e' }),
    ], new Set(['mission-a']));
    const cats = o.rows.map((r) => r.category).sort();
    return o.rows.length === 4
      && cats.join(',') === 'DANGLING_MISSION,MISSING_PARENT_WORKER,MISSIONLESS,UNKNOWN_PARENT'
      && o.line.includes('never silently filtered'); })());

check('unreadable mission store: dangling not judged, UNKNOWN named',
  (() => { const o = m.deriveOrphanBucket([row({ missionId: 'anything' })], null);
    return o.rows.length === 0 && o.line.includes('UNKNOWN'); })());

check('archived workers are history, not orphans; department UNKNOWN not bucketed',
  (() => { const o = m.deriveOrphanBucket([
      row({ workerId: 'a', lifecycle: 'ARCHIVED', parentPrincipalId: 'nobody', missionId: null }),
      row({ workerId: 'b' }),
    ], new Set(['mission-a']));
    return o.rows.length === 0 && o.departmentState === 'NOT_RECORDED_UNKNOWN'; })());

check('unregistered server workers bucketed only when server scope read',
  m.deriveOrphanBucket([row({ workerId: 'a' })], new Set(['mission-a']), ['a', 'srv-1'])
    .rows.some((r) => r.category === 'UNREGISTERED_SERVER')
  && !m.deriveOrphanBucket([row({ workerId: 'a' })], new Set(['mission-a']))
    .rows.some((r) => r.category === 'UNREGISTERED_SERVER'));

check('departments: registered distinguished from recorded, UNKNOWN never 0-active',
  (() => { const divs = [
      { tribeId: 'judah', tribeName: 'Judah', divisionId: 'compass', divisionName: 'Compass Division' },
      { tribeId: 'manasseh', tribeName: 'Manasseh', divisionId: 'sentinel', divisionName: 'Sentinel Division' },
    ];
    const none = m.deriveDepartmentBoard(divs, [row({})]);
    const some = m.deriveDepartmentBoard(divs, [row({ department: 'compass' })]);
    return none.registeredDivisions === 2 && none.tribes === 2
      && none.rows[0].recordedWorkers === null && none.line.includes('UNKNOWN')
      && some.rows[0].recordedWorkers === 1 && some.rows[1].recordedWorkers === 0
      && some.line.includes('roster stays 1+12+7=20'); })());

check('panel mounted in Bot Ops, re-ages, colour law (no red), 44px rows',
  ops.includes('<BotOpsDepthPanel />')
  && panel.includes('setInterval') && panel.includes('15_000')
  && panel.includes('#8B5CFF') && panel.includes('#FFB020')
  && !panel.includes('#FF3B30') && panel.includes('min-h-[44px]'));

check('mobile parity honest UNKNOWN/NOT_MIRRORED, mounted, no faked 0',
  mobileScreen.includes('<BotOpsDepthPanel />')
  && mobile.includes('NOT_MIRRORED') && mobile.includes('UNKNOWN')
  && mobile.includes('bot-ops-depth'));

finish(report);

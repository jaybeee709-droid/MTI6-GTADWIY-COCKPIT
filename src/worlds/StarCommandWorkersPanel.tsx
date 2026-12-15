/**
 * STAR Command — worker surface (Lane V, owner ruling Dec 14,
 * 2026: "Open the runtime gate").
 *
 * Roster (STAR + 12 Tribes + 7 Angels + recorded workers),
 * spawn/assign/archive PREPARE flows (owner approves;
 * execution belongs to the runtime core), heartbeat/status
 * board with honest NOT_CONNECTED, mission linkage, and audit
 * attribution. No fabricated activity: WORKERS ACTIVE counts
 * only fresh heartbeat evidence; opening the gate does not
 * invent a live worker.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { CANONICAL_ROSTER } from '../bot-presence-v4';
import { ANGEL_REGISTRY } from '../angel-registry';
import { firstWorkerPermissionLookup, listWorkers } from '../runtime-core';
import { loadAssignments } from '../principal-assignments';
import { TRIBES } from '../workforce/tribes';
import { dnaDepthCards, heartbeatSummary, hierarchyDepth, prepareMissionDispatch, tribeAssignmentBoard, type Depth2Worker } from '../star-command-depth2';
import { loadMissions } from '../missions';
import { auditActorLabel, loadAuditView, recordAuditEvent } from '../audit-trail';
import {
  APPROVED_WORKER_NAMES,
  STAR_COMMAND_GATE,
  NAME_RULING,
  auditAttributionLine,
  authorityClassFor,
  botDnaCard,
  hierarchyView,
  deriveWorkerBoard,
  missionLinkage,
  prepareArchive,
  prepareAssign,
  prepareSpawn,
  rosterSummary,
  workerAuditRows,
  type HeartbeatEvidence,
  type PreparePackage,
  type RosterEntryInput,
} from '../star-command-workers';

const VIOLET = '#8B5CFF';
const GOLD = '#D9A441';
const GREEN = '#32D74B';
const AMBER = '#FFB020';
const CYAN = '#00B7FF';

function buildRoster(): { roster: RosterEntryInput[]; heartbeats: HeartbeatEvidence[] } {
  const workers = listWorkers();
  const assignments = loadAssignments();
  const roster: RosterEntryInput[] = [
    ...CANONICAL_ROSTER.map((r) => ({
      id: r.id,
      name: r.name,
      kind: r.kind,
      role: r.kind === 'ANGEL'
        ? ANGEL_REGISTRY.find((a) => a.id === r.id)?.role ?? null
        : r.kind === 'STAR'
          ? 'Command — above the Tribes, reports to the owner'
          : null,
      parentId: null,
      missionId: null,
      lifecycle: null,
    })),
    ...workers.map((w) => ({
      id: w.workerId,
      name: w.canonicalName,
      kind: 'WORKER' as const,
      role: null, // runtime-core: role is assignment, recorded elsewhere
      parentId: w.parentPrincipalId,
      missionId: w.missionId,
      lifecycle: w.lifecycle,
    })),
  ];
  const heartbeats: HeartbeatEvidence[] = workers
    .filter((w) => w.lastHeartbeatAt !== null)
    .map((w) => ({ workerId: w.workerId, lastBeatAt: w.lastHeartbeatAt as number, source: 'runtime-core mti6_workers_v1 heartbeat record' }));
  return { roster, heartbeats };
}

const STATE_COLOR: Record<string, string> = {
  ACTIVE: CYAN, // presence/fresh heartbeat — green is verified/profit only
  STALE_HEARTBEAT: AMBER,
  ASSIGNED_NO_HEARTBEAT: CYAN,
  NOT_CONNECTED: '#8a8a9a',
  ARCHIVED: '#5a5a6a',
};

export function StarCommandWorkersPanel() {
  const [{ roster, heartbeats }] = useState(buildRoster);
  const [missions] = useState(() => loadMissions());
  const [audit] = useState(() => loadAuditView());
  const [selected, setSelected] = useState<RosterEntryInput | null>(null);
  const [pkg, setPkg] = useState<PreparePackage | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [approvedNote, setApprovedNote] = useState<string | null>(null);
  const [spawnName, setSpawnName] = useState<string>('');
  const [spawnParent, setSpawnParent] = useState<string>('tribe-judah');
  const [spawnRole, setSpawnRole] = useState<string>('');
  const [spawnMission, setSpawnMission] = useState<string>('');
  const [assignWorker, setAssignWorker] = useState<string>('');
  const [assignMission, setAssignMission] = useState<string>('');
  const [archiveWorker, setArchiveWorker] = useState<string>('');
  const [archiveReason, setArchiveReason] = useState<string>('');
  const [dispatchMission, setDispatchMission] = useState<string>('');
  const [dispatchTribe, setDispatchTribe] = useState<string>('tribe-judah');

  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setTick(Date.now()), 15_000); return () => clearInterval(t); }, []);
  const board = useMemo(() => deriveWorkerBoard(roster, heartbeats, tick), [roster, heartbeats, tick]);
  const depth2Workers: Depth2Worker[] = useMemo(() => listWorkers().map((w) => ({
    workerId: w.workerId, name: w.canonicalName, parentPrincipalId: w.parentPrincipalId,
    missionId: w.missionId, lifecycle: w.lifecycle, lastHeartbeatAt: w.lastHeartbeatAt,
    permissions: w.permissions, maxWorkers: w.maxWorkers,
  })), [tick]);
  const assignmentBoard = useMemo(() => tribeAssignmentBoard(loadAssignments(), missions, depth2Workers, tick), [missions, depth2Workers, tick]);
  const hbSummary = useMemo(() => heartbeatSummary(depth2Workers, tick), [depth2Workers, tick]);
  const dnaCards = useMemo(() => dnaDepthCards(depth2Workers, tick), [depth2Workers, tick]);
  const deptCount = TRIBES.reduce((n, t) => n + t.divisions.length, 0);
  const solomonLookup = firstWorkerPermissionLookup();
  const summary = useMemo(() => rosterSummary(roster, board), [roster, board]);
  const links = useMemo(() => missionLinkage(missions, roster), [missions, roster]);
  const auditRows = useMemo(
    () => workerAuditRows(audit.map((a) => ({
      recordId: a.recordId,
      at: a.at,
      actorKind: a.actor.kind,
      actorId: auditActorLabel(a.actor),
      action: a.action,
      result: a.result,
      reason: a.reason,
    }))),
    [audit],
  );
  const workerEntries = roster.filter((r) => r.kind === 'WORKER');
  const parentOptions = roster.filter((r) => r.kind === 'STAR' || r.kind === 'TRIBE');

  const show = (r: { pkg: PreparePackage | null; refusal: string | null }) => {
    setPkg(r.pkg);
    setRefusal(r.refusal);
    setApprovedNote(null);
  };

  const approvePrepared = () => {
    if (!pkg) return;
    recordAuditEvent({
      actor: { kind: 'owner' },
      target: { kind: 'workforce', component: 'star-command-workers' },
      action: 'WORKFORCE_REGISTRY_CHANGE',
      inputs: { prepareKind: pkg.kind, ...pkg.detail },
      outputs: { state: 'OWNER_APPROVED_PREPARED', execution: 'RUNTIME_CORE' },
      result: 'PENDING',
      reason: `Owner approved prepared ${pkg.kind} package: ${pkg.summary}. Execution belongs to the runtime core; this approval alone spawns/assigns/archives nothing.`,
      approval: { approvedBy: 'owner', approvedAt: Date.now(), scope: pkg.summary, reason: 'UNKNOWN', channel: 'UNKNOWN' },
      gateType: 'Approval',
    });
    setApprovedNote('Owner approval recorded in the audit trail (PENDING execution by the runtime core). Nothing was spawned, assigned, or archived by this tap alone.');
  };

  const chip = (r: RosterEntryInput) => (
    <button
      key={r.id}
      type="button"
      onClick={() => setSelected(r)}
      className="flex min-h-[44px] items-center rounded-full border px-3 py-1 font-mono text-[10px] font-bold text-white"
      style={{
        borderColor: r.kind === 'STAR' ? VIOLET : r.kind === 'ANGEL' ? CYAN : r.kind === 'WORKER' ? GOLD : 'rgba(255,255,255,0.25)',
        background: r.kind === 'STAR' ? 'rgba(139,92,255,0.18)' : 'rgba(5,5,5,0.7)',
      }}
    >
      {r.kind === 'STAR' ? '★ ' : ''}{r.name}
    </button>
  );

  const selectCls = 'min-h-[44px] w-full rounded border border-white/20 bg-[#050505] px-2 font-mono text-[11px] text-white';
  const btnCls = 'flex min-h-[44px] items-center rounded border px-3 font-mono text-[10px] font-bold text-white';

  return (
    <div className="rounded-xl border p-4 space-y-4" style={{ borderColor: `${VIOLET}66`, background: 'linear-gradient(160deg,#0b0b1e 0%,#050510 60%,#0a0a14 100%)' }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold tracking-wide" style={{ color: VIOLET }}>
          ★ STAR COMMAND — WORKERS
        </span>
        <span className="rounded px-2 py-0.5 font-mono text-[10px] font-bold" style={{ color: GOLD, border: `1px solid ${GOLD}66` }}>
          RUNTIME GATE: {STAR_COMMAND_GATE.gate}
        </span>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        {STAR_COMMAND_GATE.ruling}. {summary.line}. Heartbeat: {STAR_COMMAND_GATE.heartbeatEvidence}.
        Spawn / assign / archive are prepare flows — the owner approves, the runtime core executes.
        Financial execution stays off (CAN_EXECUTE = false); workers prepare, the owner signs.
      </p>

      {/* Sovereign hierarchy */}
      <div className="space-y-1.5">
        <p className="font-mono text-[10px] font-bold text-white">SOVEREIGN HIERARCHY — Owner → STAR → Tribes → Departments → Workers → Micro Workers</p>
        <div className="flex flex-wrap items-stretch gap-1.5">
          {hierarchyView(roster).map((h, i) => (
            <div key={h.level} className="flex items-center gap-1.5">
              <div className="rounded border border-white/10 bg-[#050505] px-2.5 py-1.5" title={h.line}>
                <p className="font-mono text-[10px] font-bold" style={{ color: i === 1 ? VIOLET : i === 0 ? GOLD : '#fff' }}>{h.label} · {h.count}</p>
                <p className="max-w-[180px] font-mono text-[8px] leading-tight text-[#8a8a9a]">{h.line}</p>
              </div>
              {i < 5 && <span className="font-mono text-[10px] text-[#8a8a9a]">→</span>}
            </div>
          ))}
        </div>
        <p className="font-mono text-[9px]" style={{ color: AMBER }}>
          NAME RULING {NAME_RULING.status}: {NAME_RULING.line} ATHENA / TITAN / VULCAN / MERCURY / ORACLE /
          SENTINEL / LEDGER / ARGUS / VOYAGER / HARBOR / FORGE / ARCHIVIST map as role assignments only.
          Truth before appearance. Permission before execution. Capability before claim. Audit before trust.
        </p>
      </div>

      {/* Roster */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] font-bold text-white">ROSTER — tap any seat for detail</p>
        <div className="flex flex-wrap gap-1.5">{roster.filter((r) => r.kind === 'STAR').map(chip)}</div>
        <div className="flex flex-wrap gap-1.5">{roster.filter((r) => r.kind === 'TRIBE').map(chip)}</div>
        <div className="flex flex-wrap gap-1.5">{roster.filter((r) => r.kind === 'ANGEL').map(chip)}</div>
        {workerEntries.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">{workerEntries.map(chip)}</div>
        ) : (
          <p className="font-mono text-[10px] text-[#8a8a9a]">
            0 workers recorded — the roster fills only as workers are created through missions. No worker is invented here.
          </p>
        )}
      </div>

      {/* Heartbeat / status board */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] font-bold text-white">HEARTBEAT / STATUS BOARD</p>
        {board.length === 0 ? (
          <p className="rounded border border-white/10 bg-[#050505] px-3 py-2 font-mono text-[10px] text-[#B8B8B8]">
            WORKERS ACTIVE 0 · NOT_CONNECTED — no worker records, no heartbeat evidence. A worker reads
            ACTIVE only with a fresh heartbeat record; assignment alone is never activity.
          </p>
        ) : board.map((b) => (
          <div key={b.workerId} className="rounded border border-white/10 bg-[#050505] px-3 py-2">
            <p className="font-mono text-[10px] text-white">
              {b.name} · <span style={{ color: STATE_COLOR[b.state] }}>{b.state}</span>
              {b.parentId ? ` · parent ${b.parentId}` : ''}
              {b.missionId ? ` · mission ${b.missionId}` : ''}
              {b.lastBeatAt ? ` · last beat ${new Date(b.lastBeatAt).toLocaleTimeString('en-US', { hour12: false })}` : ' · last beat NEVER'}
            </p>
            <p className="font-mono text-[9px] text-[#B8B8B8]">{b.derivation}</p>
          </div>
        ))}
      </div>

      {/* Prepare flows */}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-2 rounded border border-white/10 bg-[#050505] p-3">
          <p className="font-mono text-[10px] font-bold" style={{ color: VIOLET }}>PREPARE SPAWN</p>
          <select aria-label="Worker name" className={selectCls} value={spawnName} onChange={(e) => setSpawnName(e.target.value)}>
            <option value="">NAME_PENDING (no approved name yet)</option>
            {APPROVED_WORKER_NAMES.map((n) => <option key={n} value={n}>{n} (approved)</option>)}
          </select>
          <select aria-label="Parent principal" className={selectCls} value={spawnParent} onChange={(e) => setSpawnParent(e.target.value)}>
            {parentOptions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <input aria-label="Role" className={selectCls} placeholder="Role (assignment, never a rename)" value={spawnRole} onChange={(e) => setSpawnRole(e.target.value)} />
          <select aria-label="First mission" className={selectCls} value={spawnMission} onChange={(e) => setSpawnMission(e.target.value)}>
            <option value="">First mission — required</option>
            {missions.map((m) => <option key={m.id} value={m.id}>{m.title} ({m.state})</option>)}
          </select>
          {missions.length === 0 && (
            <p className="font-mono text-[9px]" style={{ color: AMBER }}>
              No missions recorded yet — record a mission first; spawn without a first mission is refused.
            </p>
          )}
          <button type="button" className={btnCls} style={{ borderColor: `${VIOLET}99` }}
            onClick={() => show(prepareSpawn({
              name: spawnName || null, parentPrincipalId: spawnParent,
              role: spawnRole.trim() || null, firstMissionId: spawnMission || null,
              permissions: [], roster, nowMs: Date.now(),
            }))}>
            PREPARE SPAWN PACKAGE
          </button>
        </div>

        <div className="space-y-2 rounded border border-white/10 bg-[#050505] p-3">
          <p className="font-mono text-[10px] font-bold" style={{ color: CYAN }}>PREPARE ASSIGN</p>
          <select aria-label="Worker to assign" className={selectCls} value={assignWorker} onChange={(e) => setAssignWorker(e.target.value)}>
            <option value="">Worker — none recorded yet</option>
            {workerEntries.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
          <select aria-label="Mission to assign" className={selectCls} value={assignMission} onChange={(e) => setAssignMission(e.target.value)}>
            <option value="">Mission</option>
            {missions.map((m) => <option key={m.id} value={m.id}>{m.title} ({m.state})</option>)}
          </select>
          <button type="button" className={btnCls} style={{ borderColor: `${CYAN}99` }}
            onClick={() => show(prepareAssign({ workerId: assignWorker, missionId: assignMission || null, roster, nowMs: Date.now() }))}>
            PREPARE ASSIGN PACKAGE
          </button>
        </div>

        <div className="space-y-2 rounded border border-white/10 bg-[#050505] p-3">
          <p className="font-mono text-[10px] font-bold" style={{ color: GOLD }}>PREPARE ARCHIVE</p>
          <select aria-label="Worker to archive" className={selectCls} value={archiveWorker} onChange={(e) => setArchiveWorker(e.target.value)}>
            <option value="">Worker — none recorded yet</option>
            {workerEntries.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
          <input aria-label="Archive reason" className={selectCls} placeholder="Reason (required, recorded)" value={archiveReason} onChange={(e) => setArchiveReason(e.target.value)} />
          <button type="button" className={btnCls} style={{ borderColor: `${GOLD}99` }}
            onClick={() => show(prepareArchive({ workerId: archiveWorker, reason: archiveReason, roster, nowMs: Date.now() }))}>
            PREPARE ARCHIVE PACKAGE
          </button>
          <p className="font-mono text-[9px] text-[#8a8a9a]">Archive preserves history — never deleted, never re-keyed.</p>
        </div>
      </div>

      {refusal && (
        <p className="rounded border px-3 py-2 font-mono text-[10px]" style={{ borderColor: `${AMBER}88`, color: AMBER }}>{refusal}</p>
      )}
      {pkg && (
        <div className="space-y-2 rounded border p-3" style={{ borderColor: `${GOLD}88`, background: 'rgba(217,164,65,0.06)' }}>
          <p className="font-mono text-[10px] font-bold" style={{ color: GOLD }}>
            {pkg.kind} PACKAGE · {pkg.state} · {pkg.approvalGate}
          </p>
          <p className="font-mono text-[11px] text-white">{pkg.summary}</p>
          <p className="font-mono text-[9px] text-[#B8B8B8]">{pkg.execution}</p>
          {!approvedNote && (
            <button type="button" className={btnCls} style={{ borderColor: GOLD }} onClick={approvePrepared}>
              OWNER APPROVE — RECORD DECISION
            </button>
          )}
          {approvedNote && <p className="font-mono text-[10px]" style={{ color: GREEN }}>{approvedNote}</p>}
        </div>
      )}

      {/* STAR Command depth 2 (Lane 16) */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] font-bold" style={{ color: VIOLET }}>★ STAR COMMAND DEPTH 2 — ASSIGNMENT BOARDS · HEARTBEAT · DNA · DISPATCH</p>
        <p className="font-mono text-[10px] text-[#B8B8B8]">{hbSummary.display}. First worker lookup: {solomonLookup.worker} under {solomonLookup.parent.line} · within ceiling: {solomonLookup.withinCeiling ? 'YES' : 'NO'}.</p>
        <div className="flex flex-wrap gap-1.5">
          {hierarchyDepth(depth2Workers, deptCount).map((h) => (
            <span key={h.level} className="rounded border border-white/10 bg-[#050505] px-2 py-1 font-mono text-[9px] text-white" title={h.line}>{h.level} · {h.count ?? 'UNKNOWN'}</span>
          ))}
        </div>
        <div className="grid gap-1.5 md:grid-cols-2">
          {assignmentBoard.map((r) => (
            <p key={r.id} className="rounded border border-white/10 bg-[#050505] px-3 py-2 font-mono text-[9px] text-[#B8B8B8]">{r.display}</p>
          ))}
        </div>
        {dnaCards.length === 0 ? (
          <p className="font-mono text-[9px] text-[#8a8a9a]">Bot DNA depth: no worker recorded — DNA cards appear from runtime records, cost UNKNOWN / reputation UNMEASURED until evidence.</p>
        ) : dnaCards.map((c) => (
          <p key={c.workerId} className="rounded border border-white/10 bg-[#050505] px-3 py-2 font-mono text-[9px] text-[#B8B8B8]">{c.line}</p>
        ))}
        <div className="grid gap-2 md:grid-cols-3">
          <select aria-label="Dispatch mission" className={selectCls} value={dispatchMission} onChange={(e) => setDispatchMission(e.target.value)}>
            <option value="">Dispatch mission — required</option>
            {missions.map((m) => <option key={m.id} value={m.id}>{m.title} ({m.state})</option>)}
          </select>
          <select aria-label="Dispatch Tribe" className={selectCls} value={dispatchTribe} onChange={(e) => setDispatchTribe(e.target.value)}>
            {assignmentBoard.map((r) => <option key={r.id} value={r.id}>{r.name} · {r.recordedAssignment}</option>)}
          </select>
          <button type="button" className={btnCls} style={{ borderColor: `${VIOLET}99` }}
            onClick={() => { const r = prepareMissionDispatch({ missionId: dispatchMission || null, missionTitle: missions.find((m) => m.id === dispatchMission)?.title ?? '', tribeId: dispatchTribe, workerName: null, permissions: [], nowMs: Date.now() }); setPkg(r.pkg as unknown as PreparePackage | null); setRefusal(r.refusal); setApprovedNote(null); }}>
            PREPARE MISSION DISPATCH
          </button>
        </div>
        <p className="font-mono text-[9px] text-[#8a8a9a]">Dispatch is prepare-only: STAR drafts, owner approves, runtime core executes. Role names (ATHENA…) are proposed assignments — a seat reads assigned only from a recorded assignment.</p>
      </div>

      {/* Mission linkage */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] font-bold text-white">MISSION LINKAGE</p>
        {links.length === 0 ? (
          <p className="font-mono text-[10px] text-[#8a8a9a]">No missions recorded — linkage appears as missions are recorded. Nothing is linked by assumption.</p>
        ) : links.slice(0, 8).map((l) => (
          <div key={l.missionId} className="rounded border border-white/10 bg-[#050505] px-3 py-2">
            <p className="font-mono text-[10px] text-white">{l.title} · {l.state}{l.principalId ? ` · ${l.principalId}` : ' · UNASSIGNED'}</p>
            <p className="font-mono text-[9px] text-[#B8B8B8]">{l.line}</p>
          </div>
        ))}
      </div>

      {/* Audit attribution */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] font-bold text-white">AUDIT ATTRIBUTION — WORKER / WORKFORCE</p>
        {auditRows.length === 0 ? (
          <p className="font-mono text-[10px] text-[#8a8a9a]">
            No worker/workforce audit records in the recent trail — attribution appears when actions are recorded. Denials and refusals are recorded too, never folded into silence.
          </p>
        ) : auditRows.slice(0, 8).map((a) => (
          <p key={a.recordId} className="rounded border border-white/10 bg-[#050505] px-3 py-2 font-mono text-[9px] text-[#B8B8B8]">
            {new Date(a.at).toLocaleString('en-US', { hour12: false })} · {auditAttributionLine(a)}
          </p>
        ))}
      </div>

      {/* Pop-up detail */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label={`${selected.name} detail`}
          onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}
          onKeyDown={(e) => { if (e.key === 'Escape') setSelected(null); }}>
          <div className="w-full max-w-md space-y-2 rounded-xl border p-4" style={{ borderColor: `${VIOLET}88`, background: '#0b0b1e' }}>
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-sm font-bold text-white">{selected.kind === 'STAR' ? '★ ' : ''}{selected.name}</p>
              <span className="rounded px-2 py-0.5 font-mono text-[9px] font-bold" style={{ color: VIOLET, border: `1px solid ${VIOLET}66` }}>{selected.kind}</span>
            </div>
            <p className="font-mono text-[10px] text-[#B8B8B8]">ID: {selected.id}</p>
            <p className="font-mono text-[10px]"><span className="rounded px-1.5 py-0.5 font-bold" style={{ color: GOLD, border: `1px solid ${GOLD}66` }}>{authorityClassFor(selected).badge}</span></p>
            <p className="font-mono text-[10px] text-[#B8B8B8]">{authorityClassFor(selected).line}</p>
            <div className="rounded border border-white/10 bg-[#050505] px-3 py-2 space-y-1">
              <p className="font-mono text-[9px] font-bold" style={{ color: VIOLET }}>BOT DNA — recorded evidence only</p>
              <p className="font-mono text-[10px] text-[#B8B8B8]">{botDnaCard(selected, null).costLine}</p>
              <p className="font-mono text-[10px] text-[#B8B8B8]">{botDnaCard(selected, null).reputationLine}</p>
              <p className="font-mono text-[9px] text-[#8a8a9a]">Born with identity, purpose, permissions, worker ceiling, tools, knowledge access, reporting chain, audit trail.</p>
            </div>
            <p className="font-mono text-[10px] text-[#B8B8B8]">Role: {selected.role ?? 'UNASSIGNED — role is an assignment, never a rename'}</p>
            {selected.kind === 'WORKER' && (
              <>
                <p className="font-mono text-[10px] text-[#B8B8B8]">Parent: {selected.parentId ?? 'UNKNOWN'}</p>
                <p className="font-mono text-[10px] text-[#B8B8B8]">Mission: {selected.missionId ?? 'none recorded'}</p>
                <p className="font-mono text-[10px] text-[#B8B8B8]">
                  Board: {board.find((b) => b.workerId === selected.id)?.derivation ?? 'NOT_CONNECTED — no heartbeat evidence'}
                </p>
              </>
            )}
            {selected.kind === 'ANGEL' && (
              <p className="font-mono text-[10px] text-[#B8B8B8]">Separate oversight registry — never a Tribe member, never a worker parent.</p>
            )}
            <button type="button" autoFocus className={btnCls} style={{ borderColor: `${VIOLET}99` }} onClick={() => setSelected(null)}>
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

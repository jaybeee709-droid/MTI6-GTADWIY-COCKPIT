// Operations — migrated from js/modules/operations.js
//
// The Operations shell: Mission Control, Resource Tracker,
// Infrastructure, System Health, API / Data Health, and Automation
// Status. Every status is real state. Infrastructure shows NOT
// CONNECTED because no infrastructure system reports to it. System
// Health reads the live connection (navigator.onLine — a real
// browser value); the service-worker state and cached app version
// are UNKNOWN in this build because they are read from the deployed
// vanilla service worker, which this React build does not verify.
// Automation Status is honest: nothing runs in the background except
// the approved encyclopedia import at boot.

import React from 'react';
import { Settings } from 'lucide-react';
import { EmptyState, MonoLine, Panel, ScreenHeader, StatusPill } from './shared';
import { ScreenControlDeckStrip } from './ScreenControlDeckStrip';
import { MissionTelemetryPanel } from './MissionTelemetryPanel';
import { MISSION_STATES, loadMissionAssignments, loadMissions, principalDisplayName, type MissionState } from '../missions';
import { ASSIGNMENT_STORE_KEY, loadAssignments } from '../principal-assignments';
import { assignmentsAudit, botRegistryAudit } from '../workforce-assignments-audit';
import { loadTasks } from '../worker-tasks';
import { loadMissionEvents } from '../mission-events';
import { allPrincipalRecords, loadRegistryAuditEvents, loadRegistryRows, registrySummary } from '../tribe-registry';

export const OperationsScreen: React.FC = () => {
  const online = typeof navigator !== 'undefined' ? navigator.onLine : false;
  // WF-2: the Mission Control panel reads the live mission store
  // at render — counts by state + the newest mission. A fresh
  // device shows 0 missions, never a seeded demo.
  const missions = loadMissions();
  const missionCounts = (MISSION_STATES as readonly MissionState[]).reduce(
    (acc, state) => ({ ...acc, [state]: missions.filter((m) => m.state === state).length }),
    {} as Record<MissionState, number>,
  );
  const newestMission = missions[0] ?? null;
  // Tribe Registry — one summary line, read live from the same
  // join Bot Operations uses (assignments + registry rows +
  // missions + tasks + events). A fresh device shows 12 unassigned.
  const registrySummaryLine = (() => {
    const s = registrySummary(
      allPrincipalRecords({
        assignments: loadAssignments(),
        registryRows: loadRegistryRows(),
        missions,
        missionAssignments: loadMissionAssignments(),
        tasks: loadTasks(),
        missionEvents: loadMissionEvents(),
        registryEvents: loadRegistryAuditEvents(),
        workers: [],
      }),
    );
    return `TRIBE REGISTRY — ${s.countsLine} — ${s.holdingMissions} principals hold missions`;
  })();
  // Wave2-F2 honesty audit: assignment records are not activity,
  // dropped snapshot rows are named, bots 58/58 is presentation.
  const assignmentsAuditLine = (() => {
    let raw: string | null = null;
    try { raw = localStorage.getItem(ASSIGNMENT_STORE_KEY); } catch { raw = null; }
    const a = assignmentsAudit(loadAssignments(), raw);
    const b = botRegistryAudit();
    const dropped = a.snapshot ? a.snapshot.dropped.length : 0;
    return `ASSIGNMENTS AUDIT (measured) — ${a.rowsRecorded} rows recorded of ${a.seats} seats · `
      + `${a.withRole} with role (${a.legacyRole} legacy) · ${dropped} snapshot rows dropped on load (named in audit) · `
      + `records only, not activity · workers ${a.workers} ${a.runtimeState} · dispatch HOLD (WF-1A-3) · `
      + `bots ${b.presentersAssigned}/${b.workspaces} presenters (presentation only, never live)`;
  })();

  return (
    <div className="space-y-5 text-white">
      <ScreenHeader
        icon={Settings}
        title="Operations"
        subtitle="Mission Control, resources, infrastructure, and system health"
        note="Statuses below are real — unknown means unknown, never guessed."
      />

      <ScreenControlDeckStrip screenId="operations" />

      <Panel title="Mission Control">
        <p className="text-xs text-[#B8B8B8]">
          Tasks and Projects live here. The four mission executors run from Bot Operations; every
          run is recorded below. Missions are managed in Bot Operations — the summary below is
          live, read from the mission store on this device.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-lg bg-[#151515] px-3 py-1.5 text-xs text-[#B8B8B8]">Tasks</span>
          <span className="rounded-lg bg-[#151515] px-3 py-1.5 text-xs text-[#B8B8B8]">Projects</span>
        </div>
        <p className="mt-3 text-xs text-[#B8B8B8]">
          {missions.length === 0
            ? 'Missions: 0 — no missions yet. Create one in Bot Operations; nothing is seeded.'
            : `Missions: ${missions.length} · ${(MISSION_STATES as readonly MissionState[])
                .map((s) => `${s} ${missionCounts[s] ?? 0}`)
                .join(' · ')}`}
        </p>
        {newestMission && (
          <p className="mt-1 text-xs text-[#B8B8B8]">
            Newest: {newestMission.title} ({newestMission.state}
            {newestMission.principalId ? ` · ${principalDisplayName(newestMission.principalId)}` : ' · UNASSIGNED'})
          </p>
        )}
        <p className="mt-3 text-xs text-[#B8B8B8]">{registrySummaryLine}</p>
        <p className="mt-1 text-xs text-[#B8B8B8]">{assignmentsAuditLine}</p>
        <MissionTelemetryPanel />
      </Panel>

      <Panel title="Resource Tracker">
        <p className="text-xs text-[#B8B8B8]">Spending and resources, stored locally on this device.</p>
        <p className="mt-2 text-xs text-[#B8B8B8]">
          The Resource Tracker screen holds the ledger; its totals are UNAVAILABLE in this build (store not
          connected), never zero.
        </p>
      </Panel>

      <Panel title="Infrastructure">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[#B8B8B8]">
            Infrastructure appears here only when a real system reports it.
          </p>
          <StatusPill status="NOT CONNECTED" />
        </div>
        <MonoLine>INFRASTRUCTURE: NOT_CONNECTED · NO_DATA</MonoLine>
      </Panel>

      <Panel title="System Health">
        <div className="space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#151515] p-3">
            <span className="text-[#B8B8B8]">Connection</span>
            <span className="font-semibold">{online ? 'Online' : 'Offline'}</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#151515] p-3">
            <span className="text-[#B8B8B8]">Service worker</span>
            <span className="font-semibold">UNKNOWN — not verified in this build</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#151515] p-3">
            <span className="text-[#B8B8B8]">Cached app version</span>
            <span className="font-semibold">UNKNOWN — not read from the deployed service worker here</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#151515] p-3">
            <span className="text-[#B8B8B8]">Background workers</span>
            <span className="font-semibold">None connected</span>
          </div>
        </div>
      </Panel>

      <Panel title="API / Data Health">
        <p className="text-xs text-[#B8B8B8]">
          Live API usage counts live on the Cockpit Status dashboard (API Health &amp; Usage panel) — which
          reports NO_DATA in this build, because no usage store is wired.
        </p>
      </Panel>

      <Panel title="Automation Status">
        <EmptyState>
          No automation is running. Approved encyclopedia imports run once at app boot; nothing else runs in the
          background.
        </EmptyState>
      </Panel>
    </div>
  );
};

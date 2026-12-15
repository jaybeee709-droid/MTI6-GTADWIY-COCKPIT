/**
 * Angels Panel (v247, owner direction #7, 2026-11-25; all
 * seven Angels approved Dec 14, 2026) — the seven approved
 * Angels with
 * their honest active states, the AngelSecurity lifecycle
 * summary, and the conditional parallel-execution policy line.
 *
 * Angels are a SEPARATE registry — never Tribe members. An
 * Angel reads ACTIVE only while it holds open alert work
 * (assigned, before RESOLVED); otherwise STANDBY. No alerts
 * are invented here: everything shown
 * comes from the AngelSecurity store, which holds only
 * owner-recorded alerts.
 */
import React, { useEffect, useState } from 'react';
import { angelRosterSummary, angelStatus, type AngelStatusView } from '../angel-registry';
import {
  SAFE_REMEDIATIONS,
  alertCounts,
  domainSummary,
  lifecycleSummary,
  loadAngelStore,
  starSecuritySummary,
  type SecurityAlert,
} from '../angel-security';
import { PARALLEL_POLICY, parallelStatus } from '../worker-runtime';
import { angelOversightAudit } from '../angel-oversight-detectors';
import { AngelFigure } from './BotEmbodiment';

export function AngelsPanel() {
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [mode, setMode] = useState(parallelStatus());

  useEffect(() => {
    setAlerts(loadAngelStore().alerts);
    setMode(parallelStatus());
  }, []);

  const status = angelStatus(alerts);
  const counts = alertCounts(alerts);
  const domains = domainSummary(alerts);
  const lifecycle = lifecycleSummary(alerts);
  const posture = starSecuritySummary(alerts);
  const oversight = angelOversightAudit(alerts);
  const approved: AngelStatusView[] = status.angels.filter((a) => a.approval === 'APPROVED');
  const unverified: AngelStatusView[] = status.angels.filter((a) => a.approval !== 'APPROVED');
  const openAlerts = alerts.filter((a) => a.state !== 'RESOLVED' && a.state !== 'POST_INCIDENT_REVIEW').length;
  const stateOrder = ['DETECTED', 'VERIFYING', 'CONFIRMED', 'ACTIVE', 'MITIGATING', 'RESOLVED', 'POST_INCIDENT_REVIEW'];

  return (
    <div className="rounded-lg border border-[#2a2a3a] bg-[#0b0b12] p-4">
      <div className="mb-1 text-sm font-bold tracking-wide text-white">ANGELS — APPROVED FOR SECURITY &amp; ALERT WORK (APPROVAL ≠ ACTIVITY)</div>
      <p className="mb-3 text-xs leading-relaxed text-zinc-400">
        The {angelRosterSummary().total} Angels are a separate registry — never Tribe members. {status.active} active · {status.standby} on
        standby. An Angel is ACTIVE only while it holds open alert work;
        otherwise it stands by. Angels act only through the existing alert lifecycle (DETECTED → VERIFYING →
        CONFIRMED → ACTIVE → MITIGATING → RESOLVED → POST_INCIDENT_REVIEW); assignment never moves a state and
        never auto-verifies anything. The owner remains the recorded actor for owner actions.
      </p>

      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Approved Angels — dark shiny metal robots">
        {approved.map((angel) => (
          <div key={`fig-${angel.id}`} className="rounded-md border border-[#2a2a3a] bg-[#050505] p-2 text-center">
            <AngelFigure angelId={angel.id} size={86} active={angel.status === 'ACTIVE'} />
            <span className="block font-mono text-[11px] font-bold text-white">{angel.name}</span>
            <span className="block font-mono text-[11px] text-zinc-400">
              {angel.id === 'angel-raphael' ? 'dark metal · TEAL glow' : 'dark metal · blue glow'} · {angel.status}
            </span>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {approved.map((angel) => (
          <div key={angel.id} className="rounded-md border border-[#2a2a3a] bg-[#12121c] p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-white">{angel.name}</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[11px] font-bold tracking-wide ${
                  angel.status === 'ACTIVE' ? 'bg-[#00B7FF]/15 text-[#00B7FF]' : 'bg-zinc-700/40 text-zinc-400'
                }`}
              >
                {angel.status}
              </span>
              <span className="text-[11px] text-zinc-400">
                approved ({angel.sourceTier}) · {angel.sourceReference ?? 'source book UNKNOWN — approval never invents a source'}
                {angel.alsoReferencedIn.length ? ` · also ${angel.alsoReferencedIn.join(', ')}` : ''} · {angel.role}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-zinc-300">
              {angel.openAlertCount > 0
                ? `Holding ${angel.openAlertCount} open alert(s): ${angel.openAlertIds.join(', ')}`
                : 'No open alert work.'}
              {angel.totalAssignedAlertIds.length > angel.openAlertCount
                ? ` (${angel.totalAssignedAlertIds.length - angel.openAlertCount} assigned alert(s) already resolved or in post-incident review.)`
                : ''}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <div className="mb-1 text-xs font-bold tracking-wide text-zinc-200">
          ALERT LIFECYCLE — {alerts.length} alert(s), {openAlerts} open
        </div>
        <p className="text-xs leading-relaxed text-zinc-400">
          {stateOrder.map((s) => `${s} ${counts[s] ?? 0}`).join(' · ')}
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
          Alerts exist only because the owner recorded them — there are no detectors behind this surface, and nothing
          here invents an alert.
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
          Oversight detectors (design/record only): {oversight.designs} designs recorded, {oversight.detectorsConnected} connected,
          authority {oversight.authority} — a future detector may only propose a DETECTED record for owner confirmation;
          it can never confirm, activate, remediate, or execute. {oversight.angelsApproved} APPROVED · {oversight.angelsActive} ACTIVE
          (open recorded alert work) · {oversight.angelsStandby} STANDBY — approval is not activity.
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
          Evidence gate: {lifecycle.alarmVisible} alarm-visible (confirmed with evidence) · {lifecycle.recordOnly}{' '}
          record-only · {lifecycle.inconsistent} inconsistent · {lifecycle.withoutEvidence} without evidence ·{' '}
          {lifecycle.verifiedActive} verified-active (Globe red). An alert without recorded evidence cannot be
          CONFIRMED or ACTIVE and never paints the Globe red.
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
          <span className="font-semibold text-zinc-200">STAR security summary — {posture.posture}: </span>
          {posture.line}
        </p>
      </div>

      <div className="mt-4">
        <div className="mb-1 text-xs font-bold tracking-wide text-zinc-200">
          SECURITY DOMAINS — CATEGORIES, NOT DETECTORS
        </div>
        <div className="space-y-2">
          {domains.map((d) => (
            <div key={d.id} className="rounded-md border border-[#2a2a3a] bg-[#12121c] p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-white">{d.label}</span>
                <span className="rounded bg-zinc-700/40 px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-zinc-300">
                  {d.posture === 'QUIET_NO_ALERTS_RECORDED' ? 'QUIET — NO ALERTS RECORDED' : 'RECORDED ALERTS PRESENT'}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">{d.scope}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                {d.total} recorded · {d.open} open · {d.alarmVisible} alarm-visible · {d.verifiedActive}{' '}
                verified-active · {d.withoutEvidence} without evidence. Quiet is a recorded absence, not a measured
                all-clear — no detector is connected.
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1 text-xs font-bold tracking-wide text-zinc-200">
          SAFE REMEDIATIONS — PREPARE-ONLY, OWNER-APPROVED, NOTHING EXECUTES
        </div>
        <p className="text-[11px] leading-relaxed text-zinc-400">
          {SAFE_REMEDIATIONS.map((r) => r.label).join(' · ')}. Every step is reversible and owner-performed where
          it touches an account or credential; the platform prepares the checklist and records the outcome. Bots
          prepare, the owner signs.
        </p>
      </div>

      {unverified.length > 0 && (
        <div className="mt-4">
          <div className="mb-1 text-xs font-bold tracking-wide text-zinc-200">
            NOT ACTIVATED — UNVERIFIED, CANNOT BE ASSIGNED
          </div>
          <p className="text-xs leading-relaxed text-zinc-400">
            {unverified.map((a) => `${a.name} (UNVERIFIED / NOT ACTIVATED)`).join(' · ')} — these require
            verification before any use and cannot hold alert work.
          </p>
        </div>
      )}

      <p className="mt-4 border-t border-[#2a2a3a] pt-3 text-[11px] leading-relaxed text-zinc-400">
        <span className="font-semibold text-zinc-300">Parallel execution — {mode.mode}: </span>
        {PARALLEL_POLICY}
        {mode.lastDecisionAt
          ? ` Last decision: ${mode.mode} for a batch of ${mode.lastBatchSize} (${mode.reason})`
          : ' No parallel batch has been decided yet this session — rotation is running.'}
      </p>
    </div>
  );
}

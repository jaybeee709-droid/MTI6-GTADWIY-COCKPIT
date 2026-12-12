/* Structured honest panel (2026-12-12, package 2 rest) — renders
 * src/workspace-structured-panels.ts inside a workspace detail for
 * the 23 workspaces with no governed live source: honest state,
 * mission, evidence needed, Tribe assignment. Recorded local
 * counts (opportunities/positions) render where they are the
 * owner's own records — measured, never invented. */
import React from 'react';
import { MonoLine, Panel } from './shared';
import { structuredPanelFor } from '../workspace-structured-panels';

function recordedCounts(): { opportunities: number; positions: number } {
  try {
    const opps: unknown = JSON.parse(localStorage.getItem('mti6_opportunities_v1') ?? '[]');
    const poss: unknown = JSON.parse(localStorage.getItem('mti6_positions_v1') ?? '[]');
    return {
      opportunities: Array.isArray(opps) ? opps.length : 0,
      positions: Array.isArray(poss) ? poss.length : 0,
    };
  } catch {
    return { opportunities: 0, positions: 0 };
  }
}

export const WorkspaceStructuredPanel: React.FC<{ id: string }> = ({ id }) => {
  const p = structuredPanelFor(id);
  if (!p) return null;
  const counts = recordedCounts();
  return (
    <Panel title="Structured panel — honest state (no governed live source yet)">
      <div className="space-y-2">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold text-white">
            {p.tribe} — {p.assignment} (assignment only; identity permanent)
          </span>
          <span className="shrink-0 font-mono text-[11px] font-semibold text-[#FFB020]">{p.state}</span>
        </div>
        <MonoLine>WHY NO LIVE FIGURE: {p.gap.toUpperCase()}</MonoLine>
        <MonoLine>MISSION: {p.mission.toUpperCase()}</MonoLine>
        <div className="space-y-1">
          <p className="font-mono text-[9px] text-[#00B7FF]">EVIDENCE NEEDED BEFORE ANY FIGURE MAY SHOW</p>
          {p.evidenceNeeded.map((e) => (
            <p key={e} className="font-mono text-[11px] text-[#B8B8B8]">· {e}</p>
          ))}
        </div>
        {(id === 'opportunities' || id === 'positions' || id === 'portfolio') && (
          <MonoLine>
            RECORDED ON THIS DEVICE (OWNER RECORDS ONLY): {counts.opportunities} OPPORTUNITY
            RECORD(S) · {counts.positions} POSITION RECORD(S) — MEASURED FROM LOCAL STORES,
            NOT PLATFORM DATA, NOT A BALANCE.
          </MonoLine>
        )}
        <MonoLine>
          NO_DATA / NOT_CONNECTED IS SHOWN AS ITSELF, NEVER AS ZERO AND NEVER FILLED FROM
          ANOTHER FEED. EXECUTION DISABLED.
        </MonoLine>
      </div>
    </Panel>
  );
};

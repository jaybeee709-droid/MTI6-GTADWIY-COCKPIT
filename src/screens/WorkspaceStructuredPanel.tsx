/* Structured honest panel (2026-12-12, package 2 rest) — renders
 * src/workspace-structured-panels.ts inside a workspace detail for
 * the 23 workspaces with no governed live source: honest state,
 * mission, evidence needed, Tribe assignment. Recorded local
 * counts (opportunities/positions) render where they are the
 * owner's own records — measured, never invented. */
import React, { useState } from 'react';
import { MonoLine, Panel } from './shared';
import { structuredPanelFor } from '../workspace-structured-panels';
import { scannerBoard } from '../opportunity-scanner';
import {
  ENCYCLOPEDIA_FAMILY_COUNT, ENCYCLOPEDIA_TOTALS, ENCYCLOPEDIA_TRUTH_FILTERS,
  GATED_SEAT_DEPTH, OPPORTUNITY_NO_DATA_LANES, OPPORTUNITY_PIPELINE,
  RISK_PENDING_DIMENSIONS, encyclopediaSearch, globeRegistryCounts,
  opportunitySummaryRows, riskEvidenceMatrix,
} from '../structured-depth';

const Row: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="break-words rounded bg-[#151515] px-2 py-1.5 font-mono text-[11px] text-[#B8B8B8]">{children}</p>
);
const Head: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="font-mono text-[9px] text-[#00B7FF]">{children}</p>
);

/** Package-3 depth per structured workspace — recorded/registry
 *  truth only; gated seats stay gated, nothing mounts. */
const StructuredDepth: React.FC<{ id: string }> = ({ id }) => {
  const [query, setQuery] = useState('');
  const [truth, setTruth] = useState<string>('ALL');
  if (id === 'opportunities') {
    const board = scannerBoard(8);
    const rows = opportunitySummaryRows(board.entries);
    return (
      <div className="space-y-1.5">
        <Head>SCANNER BOARD SUMMARY — {board.signalCount} SIGNAL(S) · {board.candidateCount} CANDIDATE(S) RECORDED; PIPELINE ENDS AT PREPARED, NEVER EXECUTED; NO RETURN FIGURE CARRIED</Head>
        {rows.length === 0
          ? <Row>NO_DATA — no recorded signals or candidates yet. Run a Money Radar scan; nothing is invented to fill the board.</Row>
          : rows.map((r) => (
            <Row key={`${r.kind}-${r.title}`}>
              [{r.lane}] {r.title} — {r.boardState} · evidence {r.evidenceCount} · sources {r.sourceCount} · {r.supportStatus} · freshness {r.freshness} · cap {r.pipelineCap}
            </Row>
          ))}
        <MonoLine>PIPELINE: {OPPORTUNITY_PIPELINE.join(' → ')}</MonoLine>
        <MonoLine>NO_DATA LANES (NO SOURCE CONNECTED): {OPPORTUNITY_NO_DATA_LANES.join(', ').toUpperCase()}</MonoLine>
      </div>
    );
  }
  if (id === 'risk') {
    const matrix = riskEvidenceMatrix();
    return (
      <div className="space-y-1.5">
        <Head>19-DIMENSION EVIDENCE MATRIX — PROFILED BY DIMENSION, NO SINGLE SCORE, NO GRADE</Head>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {matrix.map((r) => (
            <Row key={r.dimension}>
              <span className="text-white">{r.dimension}</span> — {r.state}<br />{r.evidence}
            </Row>
          ))}
        </div>
        <MonoLine>
          PENDING (NOT USABLE DIMENSION KEYS UNTIL BATCH D):{' '}
          {RISK_PENDING_DIMENSIONS.map((d) => `${d.code} ${d.status}`).join(' · ')}
        </MonoLine>
      </div>
    );
  }
  if (id === 'encyclopedia') {
    const res = encyclopediaSearch(query, truth);
    return (
      <div className="space-y-1.5">
        <Head>
          CANONICAL-60 SEARCH — {ENCYCLOPEDIA_TOTALS.total} RECORDED ENTRIES UNDER THE 60
          ({ENCYCLOPEDIA_FAMILY_COUNT} FAMILIES · {ENCYCLOPEDIA_TOTALS.types} TYPES ·{' '}
          {ENCYCLOPEDIA_TOTALS.strategies} STRATEGIES · {ENCYCLOPEDIA_TOTALS.actions} ACTIONS)
        </Head>
        <div className="flex flex-wrap gap-1.5">
          <input aria-label="Search canonical 60" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title / definition / family…"
            className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-white/20 bg-[#050505] px-2 font-mono text-[11px] text-white" />
          <select aria-label="Filter by truthState" value={truth} onChange={(e) => setTruth(e.target.value)}
            className="min-h-[44px] rounded-lg border border-white/20 bg-[#050505] px-2 font-mono text-[11px] text-white">
            {ENCYCLOPEDIA_TRUTH_FILTERS.map((t) => <option key={t} value={t}>truthState: {t}</option>)}
          </select>
        </div>
        <MonoLine>{res.rows.length} OF {res.total} CANONICAL RECORDS — {res.note.toUpperCase()}</MonoLine>
        <div className="max-h-64 space-y-1.5 overflow-y-auto">
          {res.rows.map((r) => (
            <Row key={r.id}>
              <span className="text-white">{r.title}</span> — truthState {r.truthState} · {r.family} · {r.workspace}<br />{r.definition}
            </Row>
          ))}
          {res.rows.length === 0 && <Row>NO_DATA — no canonical record matches; the backbone is never padded with invented entries.</Row>}
        </div>
      </div>
    );
  }
  if (id === 'globe') {
    const g = globeRegistryCounts();
    return (
      <div className="space-y-1.5">
        <Head>REGISTRY COUNTS (MEASURED FROM THE 58-WORKSPACE REGISTRY)</Head>
        <Row>
          {g.total} workspaces · {g.livePanels} with governed live panel · {g.structuredPanels} structured
          honest panel · {g.gatedSeats} owner-gated seats
        </Row>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {g.byGroup.map((grp) => <Row key={grp.label}>{grp.label}: {grp.count}</Row>)}
        </div>
        <MonoLine>
          COVERAGE MEASURED AGAINST THE REGISTRY: UNCOVERED {g.uncovered.length} · LIVE/STRUCTURED
          OVERLAP {g.overlap.length} · STRAY IDS {g.stray.length} — COUNTS NEVER INFLATED BY A
          DUPLICATE OR NON-REGISTRY ID.
        </MonoLine>
        <MonoLine>VERIFIED CRYPTO LOCATIONS: {g.verifiedCryptoLocations} — NO PINS CLAIMED.</MonoLine>
        <MonoLine>{g.d6.toUpperCase()}</MonoLine>
      </div>
    );
  }
  const seat = GATED_SEAT_DEPTH[id];
  if (seat) {
    return (
      <div className="space-y-1.5">
        <Head>OWNER_GATED SUBLAYER / EVIDENCE CHECKLIST — NOTHING MOUNTED, SEAT NOT OPENED</Head>
        {seat.checklist.map((c) => (
          <Row key={c.item}>
            <span className="text-white">{c.item}</span> — {c.state}<br />{c.evidenceNeeded}
          </Row>
        ))}
      </div>
    );
  }
  return null;
};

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
        <StructuredDepth id={id} />
        <MonoLine>
          NO_DATA / NOT_CONNECTED IS SHOWN AS ITSELF, NEVER AS ZERO AND NEVER FILLED FROM
          ANOTHER FEED. EXECUTION DISABLED.
        </MonoLine>
      </div>
    </Panel>
  );
};

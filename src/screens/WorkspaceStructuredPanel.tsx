/* Structured honest panel (2026-12-12, package 2 rest) — renders
 * src/workspace-structured-panels.ts inside a workspace detail for
 * the 7 workspaces with no governed live source (51/58 live,
 * measured — see workspacePanelCoverage): honest state,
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
} from '../structured-depth';
import {
  ENCYCLOPEDIA_DRILL_LEVELS, encyclopediaDrill, opportunityStageBoard,
  recordRiskEvidence, riskEvidenceSubjects, riskProfileForSubject,
} from '../platform-evidence-depth';
import { RISK_DIMENSIONS } from '../cost-risk-data';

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
  const [drillLevel, setDrillLevel] = useState<string>('ALL');
  const [riskSubject, setRiskSubject] = useState('');
  const [riskDimension, setRiskDimension] = useState<string>(RISK_DIMENSIONS[0]);
  const [riskState, setRiskState] = useState<string>('PRESENT');
  const [riskEvidence, setRiskEvidence] = useState('');
  const [riskProvenance, setRiskProvenance] = useState('');
  const [riskTick, setRiskTick] = useState(0);
  const [riskMsg, setRiskMsg] = useState('');
  if (id === 'opportunities') {
    const board = scannerBoard(60);
    const stageBoard = opportunityStageBoard(board.entries);
    return (
      <div className="space-y-1.5">
        <Head>OPPORTUNITY STAGE BOARD — {board.signalCount} SIGNAL(S) · {board.candidateCount} CANDIDATE(S) RECORDED; PIPELINE ENDS AT PREPARED, NEVER EXECUTED; NO RETURN FIGURE CARRIED</Head>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {stageBoard.stages.map((s) => (
            <Row key={s.stage}><span className="text-white">{s.stage}</span> — {s.count} recorded</Row>
          ))}
        </div>
        {stageBoard.rows.length === 0
          ? <Row>NO_DATA — no recorded signals or candidates yet. Run a Money Radar scan; nothing is invented to fill the board.</Row>
          : stageBoard.rows.slice(0, 12).map((r) => (
            <Row key={r.id}>
              [{r.lane}] {r.title} — stage {r.stage}
              {r.nextStage ? ` · next ${r.nextStage} (Daniel's gate)` : ' · at PREPARED cap'}
              {r.cappedFrom ? ` · recorded state ${r.cappedFrom} capped/flagged, never shown as executed` : ''}
              {' '}· evidence {r.evidenceCount} · sources {r.sourceCount} · {r.supportStatus} · freshness {r.freshness}
            </Row>
          ))}
        <MonoLine>{stageBoard.note.toUpperCase()}</MonoLine>
        <MonoLine>PIPELINE: {OPPORTUNITY_PIPELINE.join(' → ')}</MonoLine>
        <MonoLine>NO_DATA LANES (NO SOURCE CONNECTED): {OPPORTUNITY_NO_DATA_LANES.join(', ').toUpperCase()}</MonoLine>
      </div>
    );
  }
  if (id === 'risk') {
    void riskTick;
    const subjects = riskEvidenceSubjects();
    const matrix = riskProfileForSubject(riskSubject);
    const inputCls = 'min-h-[44px] min-w-0 flex-1 rounded-lg border border-white/20 bg-[#050505] px-2 font-mono text-[11px] text-white';
    return (
      <div className="space-y-1.5">
        <Head>19-DIMENSION EVIDENCE RECORDER — PER SUBJECT, PROFILED BY DIMENSION, NO SINGLE SCORE, NO GRADE; UNKNOWN UNTIL EVIDENCE + PROVENANCE RECORDED</Head>
        <div className="flex flex-wrap gap-1.5">
          <input aria-label="Risk subject" value={riskSubject} onChange={(e) => setRiskSubject(e.target.value)}
            placeholder="Subject (e.g. protocol / asset / opportunity name)…" className={inputCls} />
          <select aria-label="Risk dimension" value={riskDimension} onChange={(e) => setRiskDimension(e.target.value)} className={inputCls}>
            {RISK_DIMENSIONS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select aria-label="Recorded state" value={riskState} onChange={(e) => setRiskState(e.target.value)} className={inputCls}>
            <option value="PRESENT">PRESENT</option>
            <option value="ABSENT">ABSENT</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <input aria-label="Evidence" value={riskEvidence} onChange={(e) => setRiskEvidence(e.target.value)}
            placeholder="Evidence observed…" className={inputCls} />
          <input aria-label="Provenance" value={riskProvenance} onChange={(e) => setRiskProvenance(e.target.value)}
            placeholder="Provenance (source + when)…" className={inputCls} />
          <button type="button" className="min-h-[44px] rounded-lg border border-white/20 px-3 font-mono text-[11px] text-white"
            onClick={() => {
              const rec = recordRiskEvidence({ subject: riskSubject, dimension: riskDimension, state: riskState, evidence: riskEvidence, provenance: riskProvenance });
              setRiskMsg(rec ? `Recorded ${rec.dimension} = ${rec.state} for ${rec.subject}.` : 'Refused — subject, known dimension, evidence AND provenance are all required; nothing written.');
              if (rec) { setRiskEvidence(''); setRiskProvenance(''); setRiskTick((n) => n + 1); }
            }}>
            Record evidence
          </button>
        </div>
        {riskMsg && <MonoLine>{riskMsg.toUpperCase()}</MonoLine>}
        <MonoLine>
          SUBJECTS WITH RECORDED EVIDENCE ON THIS DEVICE: {subjects.length ? subjects.join(' · ').toUpperCase() : 'NONE YET — EVERY DIMENSION READS UNKNOWN'}
        </MonoLine>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {matrix.map((r) => (
            <Row key={r.dimension}>
              <span className="text-white">{r.dimension}</span> — {r.state}<br />{r.evidence}
              <br />Provenance: {r.provenance}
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
        {(() => {
          const drill = encyclopediaDrill({ query, level: drillLevel, truthFilter: truth, limit: 24 });
          return (
            <div className="space-y-1.5">
              <Head>DRILL BENEATH THE 60 — TYPES / STRATEGIES / ACTIONS / SUB-ACTIONS, ALL UNVERIFIED</Head>
              <select aria-label="Filter drill by level" value={drillLevel} onChange={(e) => setDrillLevel(e.target.value)}
                className="min-h-[44px] rounded-lg border border-white/20 bg-[#050505] px-2 font-mono text-[11px] text-white">
                <option value="ALL">level: ALL</option>
                {ENCYCLOPEDIA_DRILL_LEVELS.map((l) => <option key={l} value={l}>level: {l}</option>)}
              </select>
              <MonoLine>{drill.rows.length} SHOWN OF {drill.total} MATCHING DRILL RECORDS — {drill.note.toUpperCase()}</MonoLine>
              <div className="max-h-64 space-y-1.5 overflow-y-auto">
                {drill.rows.map((r) => (
                  <Row key={r.id}>
                    <span className="text-white">{r.title}</span> — {r.level} · truthState {r.truthState} · under {r.majorTitle}<br />{r.definition}
                  </Row>
                ))}
                {drill.rows.length === 0 && <Row>NO_DATA — no drill record matches; nothing is invented beneath the backbone.</Row>}
              </div>
            </div>
          );
        })()}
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

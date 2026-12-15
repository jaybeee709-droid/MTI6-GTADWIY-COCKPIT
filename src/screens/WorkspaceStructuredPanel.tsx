/* Structured honest panel (2026-12-12, package 2 rest) — renders
 * src/workspace-structured-panels.ts inside a workspace detail for
 * the 2 workspaces with no governed live source (53/58 live-leg + 3 gated/no-feed + 0 no-live-leg,
 * measured — see workspacePanelCoverage): honest state,
 * mission, evidence needed, Tribe assignment. Recorded local
 * counts (opportunities/positions) render where they are the
 * owner's own records — measured, never invented.
 *
 * Immersive upgrade (2026-12-13): each structured screen is a
 * themed focus environment (src/structured-immersive.ts) —
 * layered depth, presenter ribbon (assignment principal + STAR
 * supervising, he/him; the embodied presenter stage above stays
 * the 58/58 figure), mission/progress from recorded state only,
 * and a sub-layer dock (Recorded Depth / Mission / Evidence +
 * Unlock / Related) with session pin + resize. Presentation
 * only: no live figure claimed on these 2, absence never
 * green, red never used, reduced-motion respected (no ambient
 * animation; transitions disabled under motion-reduce). */
import React, { useState } from 'react';
import { MonoLine } from './shared';
import { structuredPanelFor } from '../workspace-structured-panels';
import {
  DOCK_SIZE_CLASS, STAR_VIOLET, STRUCTURED_DOCK_LAYERS,
  relatedScreensFor, structuredImmersiveFor, toggleDockPin,
  type DockSize, type StructuredDockLayerId,
} from '../structured-immersive';
import { loadCommandProgress } from '../crypto-progress';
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
import { EncyclopediaEvidenceSection } from './EncyclopediaEvidencePanel';
import {
  structuredBridgeFor, structuredBridgeReadiness,
  type BridgeReadinessInputs,
} from '../structured-bridges';
import { structuredSeatDossier } from '../structured-two-depth';

const Row: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="break-words rounded bg-[#151515] px-2 py-1.5 font-mono text-[11px] text-[#B8B8B8]">{children}</p>
);
const Head: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="font-mono text-[9px] text-[#00B7FF]">{children}</p>
);

/** Package-3 depth per workspace — recorded/registry truth only;
 *  identity/gamefi/socialfi opened 2026-12-14 and mount live. Exported so the
 *  opportunities/risk recorded depth (stage board, 19-dimension
 *  recorder) keeps rendering under their live panels after the
 *  2026-12-14 mount — live context never replaces recorded depth. */
export const StructuredDepth: React.FC<{ id: string }> = ({ id }) => {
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
        <EncyclopediaEvidenceSection />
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

interface DockState { active: StructuredDockLayerId; pinned: string[]; size: DockSize }
const dockKey = (id: string) => `mti6_structured_dock_${id}`;
function loadDock(id: string): DockState {
  const fallback: DockState = { active: 'depth', pinned: [], size: 'M' };
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(dockKey(id)) ?? 'null');
    if (!raw || typeof raw !== 'object') return fallback;
    const r = raw as Partial<DockState>;
    return {
      active: STRUCTURED_DOCK_LAYERS.some((l) => l.id === r.active)
        ? (r.active as StructuredDockLayerId) : 'depth',
      pinned: Array.isArray(r.pinned)
        ? r.pinned.filter((x): x is string =>
            STRUCTURED_DOCK_LAYERS.some((l) => l.id === x)) : [],
      size: r.size === 'S' || r.size === 'L' ? r.size : 'M',
    };
  } catch { return fallback; }
}

export const WorkspaceStructuredPanel: React.FC<{
  id: string;
  onOpen?: (id: string) => void;
}> = ({ id, onOpen }) => {
  const p = structuredPanelFor(id);
  const env = structuredImmersiveFor(id);
  const [dock, setDock] = useState<DockState>(() => loadDock(id));
  if (!p || !env) return null;
  const counts = recordedCounts();
  const progress = loadCommandProgress().perWorkspace[id];
  const related = relatedScreensFor(id);
  const saveDock = (next: DockState) => {
    setDock(next);
    try { sessionStorage.setItem(dockKey(id), JSON.stringify(next)); } catch { /* session only */ }
  };
  const shownLayers: StructuredDockLayerId[] = [
    dock.active,
    ...(dock.pinned.filter((l) => l !== dock.active) as StructuredDockLayerId[]),
  ];

  const layerBody = (layer: StructuredDockLayerId) => {
    if (layer === 'depth') return (
      <div className="space-y-2">
        {(id === 'opportunities' || id === 'positions' || id === 'portfolio') && (
          <MonoLine>
            RECORDED ON THIS DEVICE (OWNER RECORDS ONLY): {counts.opportunities} OPPORTUNITY
            RECORD(S) · {counts.positions} POSITION RECORD(S) — MEASURED FROM LOCAL STORES,
            NOT PLATFORM DATA, NOT A BALANCE.
          </MonoLine>
        )}
        <StructuredDepth id={id} />
      </div>
    );
    if (layer === 'mission') return (
      <div className="space-y-2">
        <MonoLine>WHY NO LIVE FIGURE: {p.gap.toUpperCase()}</MonoLine>
        <MonoLine>MISSION: {p.mission.toUpperCase()}</MonoLine>
        <MonoLine>
          PROGRESS (RECORDED ON THIS DEVICE ONLY): MASTERY {progress?.mastery ?? 'UNKNOWN'} ·
          RECORDED VISITS {progress?.visits ?? 'UNKNOWN'} · RECORDED PRACTICE OUTCOMES{' '}
          {progress?.practiceOutcomes ?? 'UNKNOWN'} — GROWS ONLY FROM RECORDED VISITS AND
          PRACTICE, NEVER FROM TIME PASSING OR FIGURES INVENTED.
        </MonoLine>
      </div>
    );
    if (layer === 'unlock') return (
      <div className="space-y-2">
        <p className="font-mono text-[9px] text-[#00B7FF]">
          WHAT UNLOCKS LIVE — {env.unlock.kind.replace(/_/g, ' ')} GATE
        </p>
        <p className="font-mono text-[11px] leading-relaxed text-white">{env.unlock.gate}</p>
        {env.unlock.steps.map((s, i) => (
          <p key={s} className="font-mono text-[11px] text-[#B8B8B8]">{i + 1}. {s}</p>
        ))}
        <p className="font-mono text-[9px] text-[#00B7FF]">EVIDENCE NEEDED BEFORE ANY FIGURE MAY SHOW</p>
        {p.evidenceNeeded.map((e) => (
          <p key={e} className="font-mono text-[11px] text-[#B8B8B8]">· {e}</p>
        ))}
        <MonoLine>
          UNTIL THAT GATE IS MET THIS SCREEN STAYS {p.state} — STRUCTURED, HONEST, AND NEVER
          RELABELLED LIVE.
        </MonoLine>
        {(() => {
          const bridge = structuredBridgeFor(id);
          if (!bridge) return null;
          const inputs: BridgeReadinessInputs = {};
          if (id === 'encyclopedia') {
            inputs.encyclopediaEntries = ENCYCLOPEDIA_TOTALS.total;
            inputs.encyclopediaVerified = 0;
          } else if (id === 'globe') {
            inputs.registryTotal = globeRegistryCounts().total;
            inputs.verifiedLocations = 0;
          }
          const readiness = structuredBridgeReadiness(id, inputs);
          return (
            <div className="space-y-2">
              <p className="font-mono text-[9px] text-[#00B7FF]">
                PIPELINE BRIDGE — {bridge.bridgeState.replace(/_/g, ' ')} · READINESS{' '}
                {readiness?.band.replace(/_/g, ' ')} (QUALITATIVE, NO SCORE)
              </p>
              {readiness?.lines.map((line) => (
                <p key={line} className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">{line}</p>
              ))}
              {bridge.candidates.map((c) => (
                <Row key={c.provider}>
                  <span className="text-white">{c.provider}</span> — {c.downState} ON THIS SCREEN
                  <br />Would observe: {c.observes}
                  <br />Access {c.access} · cost {c.costClass} · shape: {c.endpointShape}
                  <br />Provenance per row: {c.provenanceFields.join(' · ')}
                  <br />Fallback: {c.fallback} · cache TTL {c.cacheTtlSeconds}s
                  <br />Probe first: {c.probeFirst}
                  {c.probeRecord && (
                    <>
                      <br />Probe evidence recorded {c.probeRecord.probedAt} · registry{' '}
                      {c.probeRecord.registryIds.join(', ')}
                      {c.probeRecord.endpoints.map((e) => (
                        <span key={e.label}>
                          <br />· {e.label}: HTTP {e.httpStatus}, CORS {e.cors}, {e.bytesObserved.toLocaleString()} B — {e.shapeNote}
                        </span>
                      ))}
                      <br />{c.probeRecord.limitsNote}
                      <br />Still not mounted: {c.probeRecord.notLiveBecause}
                    </>
                  )}
                </Row>
              ))}
              <MonoLine>
                A NAMED CANDIDATE IS A PIPELINE, NOT COVERAGE — NOTHING MOUNTS UNTIL IT IS
                REGISTRY-RECORDED FOR THIS WORKSPACE AND PROBED KEYLESS.
              </MonoLine>
              {(id === 'encyclopedia' || id === 'globe') && (() => {
                const dossier = structuredSeatDossier(id, {
                  encyclopediaVerified: inputs.encyclopediaVerified,
                  verifiedLocations: inputs.verifiedLocations,
                });
                return (
                  <div className="space-y-2">
                    <p className="font-mono text-[9px] text-[#00B7FF]">
                      FLIP CRITERIA DOSSIER — {dossier.flipEligible ? 'ELIGIBLE' : 'NOT ELIGIBLE'} · NO SCORE
                    </p>
                    {dossier.criteria.map((c) => (
                      <Row key={c.criterion}>
                        <span className={c.state === 'MET' ? 'text-[#00B7FF]' : 'text-[#FFB020]'}>
                          {c.state.replace(/_/g, ' ')}
                        </span>{' '}
                        <span className="text-white">{c.criterion}</span>
                        <br />Evidence: {c.evidence}
                        <br />Satisfied by: {c.satisfiedBy}
                      </Row>
                    ))}
                    <MonoLine>{dossier.countLine}</MonoLine>
                  </div>
                );
              })()}
            </div>
          );
        })()}
      </div>
    );
    return (
      <div className="space-y-1.5">
        <MonoLine>RELATIONSHIP = A RECORDED REGISTRY/COVERAGE JOIN — NOT A LIVE LINK.</MonoLine>
        {related.map((r) => (
          <button key={r.id} type="button" disabled={!onOpen}
            onClick={() => onOpen?.(r.id)}
            className="block min-h-[44px] w-full rounded-lg border border-white/10 bg-[#050505]/80 px-3 py-2 text-left transition hover:border-white/30 motion-reduce:transition-none disabled:opacity-70">
            <span className="font-mono text-[11px] text-white">{r.title}</span>
            {r.structured && (
              <span className="ml-2 font-mono text-[9px] text-[#FFB020]">STRUCTURED</span>
            )}
            <span className="block font-mono text-[9px] text-[#B8B8B8]">{r.basis}</span>
          </button>
        ))}
      </div>
    );
  };

  return (
    <section
      aria-label={`${env.environment} — structured focus environment, state ${p.state}`}
      className="overflow-hidden rounded-3xl border bg-[#050505] shadow-[0_0_50px_rgba(139,92,255,0.18)]"
      style={{
        borderColor: `${env.accent}66`,
        backgroundImage:
          `radial-gradient(720px 360px at 50% -10%, ${env.accent}2e, transparent 65%),` +
          `radial-gradient(560px 320px at 85% 110%, ${STAR_VIOLET}26, transparent 60%),` +
          'radial-gradient(1px 1px at 18% 22%, rgba(255,255,255,.55), transparent 100%),' +
          'radial-gradient(1px 1px at 72% 14%, rgba(255,255,255,.4), transparent 100%),' +
          'radial-gradient(1.5px 1.5px at 88% 38%, rgba(255,255,255,.35), transparent 100%),' +
          'radial-gradient(1px 1px at 34% 64%, rgba(255,255,255,.3), transparent 100%)',
      }}>
      <div className="space-y-3 p-3 sm:p-5">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[9px] tracking-[0.25em]" style={{ color: env.accent }}>
              STRUCTURED FOCUS ENVIRONMENT · NO GOVERNED LIVE SOURCE YET
            </p>
            <h3 className="mt-1 break-words text-xl font-bold text-white sm:text-2xl">
              {env.environment}
            </h3>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#B8B8B8]">
              {env.atmosphere}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-[#FFB020]/60 bg-[#FFB020]/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-[#FFB020]">
            {p.state}
          </span>
        </div>
        <div className="rounded-2xl border bg-[#0b0b12]/90 p-3"
          style={{ borderColor: `${STAR_VIOLET}66` }}>
          <p className="font-mono text-[11px] font-semibold text-white">
            {p.tribe} — {p.assignment} (assignment only; identity permanent) ·{' '}
            <span style={{ color: STAR_VIOLET }}>STAR SUPERVISES</span>
          </p>
          <p className="mt-1 font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
            {env.presenterNote}
          </p>
          <p className="mt-2 font-mono text-[10px] text-[#B8B8B8]">
            MASTERY {progress?.mastery ?? 'UNKNOWN'} · RECORDED VISITS{' '}
            {progress?.visits ?? 'UNKNOWN'} · RECORDED PRACTICE{' '}
            {progress?.practiceOutcomes ?? 'UNKNOWN'} (THIS DEVICE) · EXECUTION DISABLED
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {env.depthLayers.map((layer) => (
            <div key={layer.id}
              className="rounded-2xl border border-white/10 bg-[#101010]/85 p-3 backdrop-blur-sm">
              <p className="font-mono text-[11px] font-semibold text-white">{layer.title}</p>
              <p className="mt-0.5 font-mono text-[9px] font-semibold text-[#FFB020]">
                {layer.state}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#B8B8B8]">{layer.detail}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="tablist"
          aria-label="Structured sub-layers">
          {STRUCTURED_DOCK_LAYERS.map((l) => (
            <button key={l.id} type="button" role="tab"
              aria-selected={dock.active === l.id}
              onClick={() => saveDock({ ...dock, active: l.id })}
              className={`min-h-[44px] rounded-full border px-3 font-mono text-[10px] transition motion-reduce:transition-none ${
                dock.active === l.id
                  ? 'font-bold text-black'
                  : 'border-white/20 bg-[#101010]/85 text-white'}`}
              style={dock.active === l.id ? { backgroundColor: env.accent } : undefined}>
              {l.label}{dock.pinned.includes(l.id) ? ' 📌' : ''}
            </button>
          ))}
          <span className="ml-auto flex flex-wrap items-center gap-1.5">
            <button type="button"
              onClick={() => saveDock({ ...dock, pinned: toggleDockPin(dock.pinned, dock.active) })}
              className="min-h-[44px] rounded-full border border-white/20 bg-[#101010]/85 px-3 font-mono text-[10px] text-white">
              {dock.pinned.includes(dock.active) ? 'UNPIN LAYER' : 'PIN LAYER'}
            </button>
            {(['S', 'M', 'L'] as DockSize[]).map((s) => (
              <button key={s} type="button" aria-label={`Resize sub-layer dock ${s}`}
                aria-pressed={dock.size === s}
                onClick={() => saveDock({ ...dock, size: s })}
                className={`min-h-[44px] min-w-[44px] rounded-full border px-2.5 font-mono text-[10px] ${
                  dock.size === s ? 'text-white' : 'border-white/20 bg-[#101010]/85 text-white'}`}
                style={dock.size === s ? { backgroundColor: STAR_VIOLET } : undefined}>
                {s}
              </button>
            ))}
          </span>
        </div>
        {shownLayers.map((layer) => (
          <div key={layer}
            className={`overflow-y-auto rounded-2xl border border-white/10 bg-[#0b0b0b]/90 p-3 ${DOCK_SIZE_CLASS[dock.size]}`}>
            <p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-[#00B7FF]">
              {STRUCTURED_DOCK_LAYERS.find((l) => l.id === layer)?.label}
              {dock.pinned.includes(layer) && layer !== dock.active ? ' · PINNED' : ''}
            </p>
            {layerBody(layer)}
          </div>
        ))}
        <MonoLine>
          NO_DATA / NOT_CONNECTED IS SHOWN AS ITSELF, NEVER AS ZERO AND NEVER FILLED FROM
          ANOTHER FEED. UNKNOWN IS NEVER ZERO. EXECUTION DISABLED — NOTHING SIGNS HERE.
        </MonoLine>
      </div>
    </section>
  );
};

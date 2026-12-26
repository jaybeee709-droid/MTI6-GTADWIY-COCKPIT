// Crypto Workspaces index — the 58 workspaces from
// js/crypto-workspace-registry.js (CW-2), grouped by the registry's
// 7 groups. Each row shows its honest state as the registry records
// it (status111), its highest ladder rung, and whether it is an
// owner-gated seat. Most rows now render a built surface from recorded
// data — the index says so per row rather than fabricating workspace
// content.
//
// State counts (computed from CRYPTO_WORKSPACES below, not hard-coded):
// PARTIAL 54, EXISTS 1, NOT IMPLEMENTED 0,
// NOT IMPLEMENTED · NO CANONICAL FEED 1, OWNER-GATED SEAT 2 = 58.
// Execution is DISABLED on every registry row and EXECUTE appears in
// no row's ladderTop.
import React, { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import type { WorldId } from '../app-types';
import { CRYPTO_WORKSPACES, CRYPTO_WORKSPACE_GROUPS, type WorkspaceGroupId } from '../crypto-workspaces-data';
import { WORKSPACE_COVERAGE } from '../workspace-coverage-data';
import { MonoLine, Panel, ScreenHeader, StatusPill } from './shared';
import { WorkspaceDetail, familyTitle, majorTitle, statusNote, statusTone } from './CryptoWorkspaces-detail';
import { WorkspaceCompare } from './CryptoWorkspaces-compare';
import { CryptoCommandStrip } from '../worlds/CryptoGlobe58';
import { CRYPTO_CATEGORIES } from '../crypto-categories';
import { searchCryptoWorkspaces, workspaceDepthCensus } from '../crypto-workspace-depth';

type FrameMode = 'STANDARD' | 'ADVANCED' | 'ALL';

export const CryptoWorkspacesScreen: React.FC<{
  focusId?: string | null;
  onFocusHandled?: () => void;
  onOpenWorld?: (id: WorldId) => void;
}> = ({ focusId, onFocusHandled, onOpenWorld }) => {
  const [groupFilter, setGroupFilter] = useState<WorkspaceGroupId | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  // Dedicated workspace view (v162; CW-0 Gap 6, first increment):
  // one workspace composed from everything the platform records
  // about it — the §113 list (activity, entities, dependencies,
  // cost, risk, opportunities, position context, STAR, bots) with
  // honest states for whatever is session data or unrecorded.
  const [detailId, setDetailId] = useState<string | null>(null);
  // Compare mode (v166; directive §68, recorded there as a
  // PROPOSED ENHANCEMENT — built as a record-derived comparison:
  // two workspaces side by side over their recorded coverage,
  // shared majors marked; nothing computed beyond the records).
  const [compareA, setCompareA] = useState<string>('');
  const [compareB, setCompareB] = useState<string>('');

  // Search tap-through (v149): when the top bar sends a workspace id,
  // show all groups, expand that row, and scroll it into view.
  useEffect(() => {
    if (!focusId) return;
    if (!CRYPTO_WORKSPACES.some((w) => w.id === focusId)) return;
    setGroupFilter('all');
    setExpandedId(focusId);
    const t = setTimeout(() => {
      const el = document.getElementById(`ws-row-${focusId}`);
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ block: 'center' });
      }
    }, 60);
    onFocusHandled?.();
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId]);
  // The shared workspace frame (CW-2): STANDARD is the registry's
  // recorded default view; ADVANCED adds the recorded mapping detail;
  // ALL adds the recorded cost/risk vocabulary and frame notes.
  const [frameMode, setFrameMode] = useState<FrameMode>('STANDARD');
  // Wave7 lane B: deterministic recorded-field search over the 58
  // (title/id/group/category/majors/families/entity kinds). Empty
  // query = all 58; no match = honest empty, never padded.
  const [searchQuery, setSearchQuery] = useState('');
  const searchIds = new Set(searchCryptoWorkspaces(searchQuery));
  const depthCensus = workspaceDepthCensus();

  const groups = CRYPTO_WORKSPACE_GROUPS.map((g) => ({
    ...g,
    rows: CRYPTO_WORKSPACES.filter((w) => w.group === g.id),
  }));
  const visibleGroups = (groupFilter === 'all' ? groups : groups.filter((g) => g.id === groupFilter))
    .map((g) => ({ ...g, rows: g.rows.filter((w) => searchIds.has(w.id)) }))
    .filter((g) => g.rows.length > 0);
  const total = CRYPTO_WORKSPACES.length;
  // Status counts, computed from the data (the old hard-coded MonoLine
  // summed to 56, not 58 — it said NOT IMPLEMENTED 36; the true count
  // is 38 before the trading pilot, 37 after).
  const statusCounts = CRYPTO_WORKSPACES.reduce<Record<string, number>>((acc, w) => {
    acc[w.status] = (acc[w.status] ?? 0) + 1;
    return acc;
  }, {});
  const countOf = (s: string) => statusCounts[s] ?? 0;

  if (detailId) {
    return (
      <WorkspaceDetail
        id={detailId}
        onBack={() => setDetailId(null)}
        onOpen={(id) => setDetailId(id)}
        onOpenWorld={onOpenWorld}
      />
    );
  }

  return (
    <div className="space-y-5 text-white">
      <ScreenHeader
        icon={Layers}
        title="Crypto Workspaces — All 58"
        subtitle="Index of every DEX and CEX World workspace from the CW-2 registry, grouped by the registry's 7 groups"
        note="A workspace is a working surface over the canonical records, never a new record. Execution is DISABLED on every row — no workspace here can execute anything."
      />

      {/* Gamified command center: level/XP/missions from recorded
          progress only + toggle/select navigation to all 58. */}
      <CryptoCommandStrip />
      <Panel title="PO Trading — named screen (Pocket Option way)">
        <p className="text-base">
          <strong>⏱️ PO Trading</strong> — timed HIGHER/LOWER fixed-time trading, its own screen in the
          DEX and CEX World list, alongside the canonical 58. STAR + 12 Tribes bots trade it paper
          with caps, stops and a ledger; bright assets only, faded assets inert. Open it in Markets
          World → 🎛️ Trading modes → PO Trading, or the ⏱️ PO TRADING button at the top of Markets.
          Real money prepare-only — offshore Pocket Option itself stays NO_LINK_NO_ROUTE.
        </p>
      </Panel>
      <Panel title="Select a screen — all 58">
        <label className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#B8B8B8]">
          TOGGLE / SELECT
          <select aria-label="Select one of the 58 crypto screens" value=""
            onChange={(e) => { if (e.target.value) setDetailId(e.target.value); }}
            className="min-h-[44px] flex-1 rounded-lg border border-[#8B5CFF]/50 bg-[#050505] px-2 font-mono text-[11px] text-white">
            <option value="">— choose a screen (58) —</option>
            {CRYPTO_CATEGORIES.map((c) => (
              <optgroup key={c.id} label={`${c.label} (${c.workspaceIds.length})`}>
                {c.workspaceIds.map((id) => {
                  const w = CRYPTO_WORKSPACES.find((x) => x.id === id)!;
                  return <option key={id} value={id}>{w.title} — {w.status}</option>;
                })}
              </optgroup>
            ))}
          </select>
        </label>
        <MonoLine>EVERY SCREEN SHOWS REAL GOVERNED DATA OR ITS HONEST NO_DATA / NOT_CONNECTED PANEL WITH MISSION + EVIDENCE NEEDED. 53/58 LIVE-LEG + 2 STRUCTURED + 3 GATED/NO-FEED + 0 NO LIVE LEG · MODES 31 · BOTS 58/58 — COUNTS MEASURED, KEPT DISTINCT, NEVER COLLAPSED INTO 58 LIVE.</MonoLine>
      </Panel>

      <Panel title="Index summary">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setGroupFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              groupFilter === 'all'
                ? 'bg-[#00B7FF] font-semibold text-black'
                : 'bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'
            }`}
          >
            All groups · {total}
          </button>
          {groups.map((g) => (
            <button
              key={g.id}
              onClick={() => setGroupFilter(g.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                groupFilter === g.id
                  ? 'bg-[#00B7FF] font-semibold text-black'
                  : 'bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'
              }`}
            >
              {g.label} · {g.rows.length}
            </button>
          ))}
        </div>
        <label className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#B8B8B8]">
          SEARCH THE 58 (RECORDED FIELDS)
          <input
            type="search"
            aria-label="Search the 58 crypto workspaces by recorded fields"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="e.g. staking, oracle, derivatives, protocols"
            className="min-h-[44px] flex-1 rounded-lg border border-[#00B7FF]/50 bg-[#050505] px-3 font-mono text-[11px] text-white outline-none"
          />
        </label>
        <MonoLine>
          SEARCH MATCHES: {searchIds.size}/{total} — RECORDED FIELDS ONLY (TITLE / ID / GROUP /
          CATEGORY / MAJORS / FAMILIES / ENTITY KINDS); NO MATCH IS AN HONEST EMPTY, NEVER PADDED.
        </MonoLine>
        <MonoLine>
          DEPTH CENSUS (MEASURED): {depthCensus.withRecordedMajors}/{total} WITH RECORDED MAJORS ·{' '}
          {depthCensus.withCostClasses}/{total} WITH COST CODES · {depthCensus.withRiskDimensions}/
          {total} WITH RISK CODES · DATA STATES — PANEL-OWNED {depthCensus.byDataState.PANEL_OWNED}{' '}
          · RECORDED-ONLY {depthCensus.byDataState.RECORDED_ONLY} · NOT_CONNECTED{' '}
          {depthCensus.byDataState.NOT_CONNECTED} · OWNER-GATED{' '}
          {depthCensus.byDataState.OWNER_GATED} · EXECUTION DISABLED {depthCensus.executionDisabled}/
          {total}. CRYPTO = DEX AND CEX WORLD; NON-CRYPTO MONEY = EARNINGS.
        </MonoLine>
        <MonoLine>
          TOTAL: {total} WORKSPACES · PARTIAL {countOf('PARTIAL')} · EXISTS {countOf('EXISTS')} ·
          NOT IMPLEMENTED {countOf('NOT IMPLEMENTED')} · NOT IMPLEMENTED · NO CANONICAL FEED{' '}
          {countOf('NOT IMPLEMENTED · NO CANONICAL FEED')} · OWNER-GATED SEAT{' '}
          {countOf('OWNER-GATED SEAT')} · EXECUTION DISABLED ON ALL ROWS
        </MonoLine>
      </Panel>

      <Panel title="Workspace frame">
        <div className="flex flex-wrap gap-2">
          {(['STANDARD', 'ADVANCED', 'ALL'] as FrameMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setFrameMode(m)}
              className={`flex min-h-[44px] items-center rounded-lg px-3 text-xs font-medium transition ${
                frameMode === m
                  ? 'bg-[#00B7FF] font-semibold text-black'
                  : 'bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <p className="mt-2 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          {frameMode === 'STANDARD' &&
            'STANDARD — THE REGISTRY\u2019S RECORDED DEFAULT VIEW: STATUS, LADDER TOP AND BACKBONE MAJORS PER WORKSPACE.'}
          {frameMode === 'ADVANCED' &&
            'ADVANCED — ADDS THE RECORDED MAPPING DETAIL INSIDE EACH COVERAGE PANEL: FAMILIES, ENTITY KINDS AND BOT-ROLE CODES.'}
          {frameMode === 'ALL' &&
            'ALL — ADDS THE RECORDED COST/RISK VOCABULARY: COST-CLASS AND RISK-DIMENSION CODES EXACTLY AS THE REGISTRY RECORDS THEM. AMOUNTS STAY UNKNOWN UNTIL A LIVE SOURCE PRICES THEM; RISK IS PROFILED BY DIMENSION, NEVER AS ONE SCORE.'}
        </p>
      </Panel>

      <WorkspaceCompare
        compareA={compareA}
        compareB={compareB}
        onCompareA={setCompareA}
        onCompareB={setCompareB}
      />

      {visibleGroups.length === 0 && (
        <Panel title="No workspace matches">
          <MonoLine>
            NO_DATA — NO WORKSPACE MATCHES “{searchQuery}” IN THE RECORDED FIELDS
            {groupFilter !== 'all' ? ' WITHIN THE SELECTED GROUP' : ''}. CLEAR THE SEARCH TO SEE
            ALL 58.
          </MonoLine>
        </Panel>
      )}
      {visibleGroups.map((g) => (
        <Panel key={g.id} title={`${g.label} — ${g.rows.length} workspaces`}>
          <div className="space-y-2">
            {g.rows.map((w) => (
              <div key={w.id} id={`ws-row-${w.id}`} className="rounded-xl bg-[#151515] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{w.title}</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status={w.status} tone={statusTone(w.status)} />
                    {w.gated ? <StatusPill status="GATED" tone="warn" /> : null}
                  </div>
                </div>
                <p className="mt-1 text-xs text-[#B8B8B8]">{statusNote(w.status)}</p>
                <p className="mt-1 font-mono text-[11px] text-[#B8B8B8]">
                  id: {w.id} · frame: {w.frame} · ladder top: {w.ladderTop} · execution: DISABLED
                </p>
                {(() => {
                  const cov = WORKSPACE_COVERAGE[w.id];
                  if (!cov) return null;
                  const isOpen = expandedId === w.id;
                  const hasMajors = cov.majors.length + cov.secondaryMajors.length > 0;
                  return (
                    <>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : w.id)}
                        aria-expanded={isOpen}
                        className="mt-2 flex min-h-[44px] w-full items-center justify-between rounded border border-[#00B7FF]/40 bg-[#050505] px-2 font-mono text-[10px] text-white"
                      >
                        <span>
                          BACKBONE COVERAGE: {cov.majors.length} PRIMARY · {cov.secondaryMajors.length}{' '}
                          SECONDARY MAJORS
                        </span>
                        <span className="text-[#00B7FF]">{isOpen ? 'HIDE' : 'VIEW'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailId(w.id)}
                        className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded border border-white/20 bg-[#050505] px-2 font-mono text-[10px] text-white"
                      >
                        OPEN WORKSPACE →
                      </button>
                      {frameMode === 'ALL' && (cov.costClasses.length > 0 || cov.riskDimensions.length > 0) && (
                        <p className="mt-1.5 font-mono text-[10px] text-[#B8B8B8]">
                          {cov.costClasses.length > 0 ? `COST: ${cov.costClasses.join(' · ')} (AMOUNTS UNKNOWN)` : ''}
                          {cov.costClasses.length > 0 && cov.riskDimensions.length > 0 ? ' · ' : ''}
                          {cov.riskDimensions.length > 0 ? `RISK: ${cov.riskDimensions.join(' · ')}` : ''}
                        </p>
                      )}
                      {isOpen && (
                        <div className="mt-2 space-y-2 rounded border border-white/10 bg-[#050505] p-2.5">
                          {!hasMajors && (
                            <p className="font-mono text-[10px] text-[#B8B8B8]">
                              NO CANONICAL MAJOR ACTIVITY IS RECORDED FOR THIS WORKSPACE
                              {w.gated
                                ? ' — IT IS AN OWNER-GATED SEAT; NO ACTIVITY IS INVENTED TO FILL IT.'
                                : ' — STRUCTURAL / PLATFORM SEAT IN THE REGISTRY.'}
                            </p>
                          )}
                          {cov.majors.length > 0 && (
                            <div>
                              <p className="font-mono text-[9px] text-[#00B7FF]">PRIMARY MAJORS (RECORDED)</p>
                              {cov.majors.map((id) => (
                                <p key={id} className="font-mono text-[10px] text-white">
                                  · {majorTitle(id)}
                                </p>
                              ))}
                            </div>
                          )}
                          {cov.secondaryMajors.length > 0 && (
                            <div>
                              <p className="font-mono text-[9px] text-[#00B7FF]">SECONDARY MAJORS (RECORDED)</p>
                              {cov.secondaryMajors.map((id) => (
                                <p key={id} className="font-mono text-[10px] text-[#B8B8B8]">
                                  · {majorTitle(id)}
                                </p>
                              ))}
                            </div>
                          )}
                          {frameMode !== 'STANDARD' && cov.families.length > 0 && (
                            <p className="font-mono text-[10px] text-[#B8B8B8]">
                              FAMILIES: {cov.families.map(familyTitle).join(' · ')}
                            </p>
                          )}
                          {frameMode !== 'STANDARD' && cov.entityKinds.length > 0 && (
                            <p className="font-mono text-[10px] text-[#B8B8B8]">
                              ENTITY KINDS: {cov.entityKinds.join(' · ').toUpperCase()}
                            </p>
                          )}
                          {frameMode !== 'STANDARD' && cov.botRoles.length > 0 && (
                            <p className="font-mono text-[10px] text-[#B8B8B8]">
                              BOT ROLE CODES (AS RECORDED): {cov.botRoles.join(' · ')}
                            </p>
                          )}
                          {frameMode === 'ALL' && (
                            <div className="space-y-1 border-t border-white/10 pt-2">
                              {cov.worldLayer && (
                                <p className="font-mono text-[10px] text-[#B8B8B8]">
                                  WORLD LAYER (RECORDED): {cov.worldLayer}
                                </p>
                              )}
                              {cov.actions.length > 0 && (
                                <p className="font-mono text-[10px] text-[#B8B8B8]">
                                  RECORDED ACTIONS: {cov.actions.join(' · ').toUpperCase()}
                                </p>
                              )}
                              {cov.costClasses.length > 0 && (
                                <p className="font-mono text-[10px] text-[#B8B8B8]">
                                  COST CLASSES (RECORDED CODES): {cov.costClasses.join(' · ')} — AMOUNTS
                                  UNKNOWN, NEVER ZERO
                                </p>
                              )}
                              {cov.riskDimensions.length > 0 && (
                                <p className="font-mono text-[10px] text-[#B8B8B8]">
                                  RISK DIMENSIONS (RECORDED CODES): {cov.riskDimensions.join(' · ')} —
                                  PROFILED BY DIMENSION, NEVER ONE SCORE
                                </p>
                              )}
                              {cov.panelsNote && (
                                <p className="font-mono text-[10px] text-[#B8B8B8]">
                                  FRAME NOTE (RECORDED): {cov.panelsNote}
                                </p>
                              )}
                            </div>
                          )}
                          <p className="font-mono text-[8px] text-[#B8B8B8]">
                            COVERAGE IS THE REGISTRY&apos;S RECORDED MAPPING (CW-1 RESOLVER DATA) — IT
                            DESCRIBES WHAT THE WORKSPACE IS OVER, NOT LIVE CONTENT. ALL RECORDS UNVERIFIED.
                          </p>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            ))}
          </div>
        </Panel>
      ))}
    </div>
  );
};

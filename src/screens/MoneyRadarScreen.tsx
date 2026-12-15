/* MoneyRadarScreen — the Money Radar scan surface (Lane 2 build,
 * Dec 4, 2026; spec MTI6-Money-Radar-Opportunity-Dashboard-Spec-
 * Draft-2026-12-04.md §2).
 *
 * A read surface over MoneySignal records and the governed yields
 * feed, diffed against the stored baseline. Signals are
 * observations, not predictions: a falling APY or TVL move is an
 * observed signal, never a liquidation or earnings claim.
 *
 * NOT a trading screen, a wallet screen, or an execution surface.
 * No supply / borrow / repay / withdraw / claim action. No amount
 * entry. No wallet connect. Scans run on owner initiation (RUN
 * SCAN, spec D-2 choice: owner-initiated only, no schedule
 * invented). A scan that has never run renders NEVER RUN, not
 * zero signals; a feed that answers NO DATA records the scan with
 * outcome NO_DATA and the reason, never carrying forward the
 * previous scan's numbers.
 *
 * Globe improvements (§6) and Operations screens (§7) are follow-on
 * spec sections — SPEC ONLY, not built here.
 */
import React, { useMemo, useState } from 'react';
import { Radar } from 'lucide-react';
import { fmtTime, fmtUsd, useObservation } from '../live-data';
import { fetchYields, WATCHED_PROJECTS } from '../live-data-defillama';
import {
  boardStateAt,
  dismissSignal,
  listRadarCandidates,
  loadBaseline,
  loadOpps,
  loadScanHistory,
  loadSignals,
  moneyRadarSummary,
  rebaselineRadar,
  runMoneyRadarScan,
  RADAR_CATEGORY_STATES,
  RADAR_TYPES,
  type MoneySignal,
  type RadarScanHistoryEntry,
} from '../money-radar';
import { ProvenanceChip } from '../ProvenanceChip';

const LANE_ORDER: string[] = [
  'Lending',
  'Borrowing',
  ...RADAR_TYPES.filter((t) => t !== 'Lending' && t !== 'Borrowing'),
  'Market',
  'Discovery',
];

function fmtAge(at: number | null): string {
  if (at === null) return 'never';
  const mins = Math.max(0, Math.round((Date.now() - at) / 60_000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function laneOf(s: MoneySignal): string {
  return s.radarType;
}

const BOARD_BADGE: Record<string, string> = {
  NEW: 'border-[#00B7FF]/50 text-white',
  HOT: 'border-[#FFB020]/60 text-white',
  GROWING: 'border-[#00B7FF]/50 text-white', // signal, not verified profit
  DECLINING: 'border-[#FFB020]/60 text-white',
  STALE: 'border-white/25 text-[#B8B8B8]',
  EXPIRED: 'border-white/25 text-[#B8B8B8]',
};

export const MoneyRadarScreen: React.FC<{
  onAskStar: (question: string) => void;
  onViewCandidate: (candidateId: string) => void;
}> = ({ onAskStar, onViewCandidate }) => {
  const [signals, setSignals] = useState<MoneySignal[]>(() => loadSignals());
  const [baseline, setBaseline] = useState(() => loadBaseline());
  const [summary, setSummary] = useState(() => moneyRadarSummary());
  const [history, setHistory] = useState<RadarScanHistoryEntry[]>(() => loadScanHistory());
  const [laneFilter, setLaneFilter] = useState('ALL');
  const [showBaseline, setShowBaseline] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanMsg, setScanMsg] = useState('');
  const [rebaseReason, setRebaseReason] = useState('');
  const [rebaseMsg, setRebaseMsg] = useState('');
  const [dismissMsg, setDismissMsg] = useState('');

  /* Yields feed state — the same governed observation the scan
   * diffs against (10-min TTL). In this build the feed is the
   * DefiLlama yields endpoint while it answers; see the feed-
   * health cell for the deprecation and the Hybrid direction. */
  const { obs: feedObs, refresh: refreshFeed, loading: feedLoading } = useObservation(
    () => fetchYields(),
    [],
  );

  const refreshAll = () => {
    setSignals(loadSignals());
    setBaseline(loadBaseline());
    setSummary(moneyRadarSummary());
    setHistory(loadScanHistory());
  };

  /* signal id -> candidate record id (candidates carry the signal
   * ids behind them on the record's radar block). */
  const candidateBySignal = useMemo(() => {
    const map = new Map<string, string>();
    for (const opp of loadOpps()) {
      const ids = opp.radar?.signalIds ?? [];
      for (const sid of ids) map.set(sid, opp.id);
    }
    return map;
  }, [signals]);

  const radarCandidates = useMemo(() => listRadarCandidates(), [signals]);

  const lanes = useMemo(() => {
    const present = new Set(signals.map(laneOf));
    return LANE_ORDER.filter((l) => present.has(l));
  }, [signals]);

  const visibleSignals = laneFilter === 'ALL' ? signals : signals.filter((s) => laneOf(s) === laneFilter);

  const grouped = useMemo(() => {
    const map = new Map<string, MoneySignal[]>();
    for (const s of visibleSignals) {
      const l = laneOf(s);
      map.set(l, [...(map.get(l) ?? []), s]);
    }
    return [...map.entries()].sort(
      ([a], [b]) => LANE_ORDER.indexOf(a) - LANE_ORDER.indexOf(b),
    );
  }, [visibleSignals]);

  const noDataCategories = RADAR_CATEGORY_STATES.filter((c) => c.state === 'NO_DATA');

  const runScan = async () => {
    setScanning(true);
    setScanMsg('');
    try {
      const r = await runMoneyRadarScan();
      refreshAll();
      refreshFeed();
      if (r.poolsObserved === 0) {
        setScanMsg(
          `Scan recorded: the yields feed answered ${r.status} with no pools — no signals recorded, no candidates created, nothing dispatched. The previous scan's numbers were NOT carried forward.`,
        );
      } else {
        setScanMsg(
          `Scan complete (${r.status}, ${r.poolsObserved} watched pools): ${r.signals.length} new signal(s), ${r.candidatesCreated} new DISCOVERED candidate(s) (${r.candidatesExisting} already recorded), ${r.dispatched.length} work order(s) dispatched to the Tribe queue.`,
        );
      }
    } finally {
      setScanning(false);
    }
  };

  const doRebaseline = async () => {
    setRebaseMsg('');
    const r = await rebaselineRadar(rebaseReason);
    setRebaseMsg(r.message);
    if (r.ok) setRebaseReason('');
    refreshAll();
  };

  const doDismiss = (id: string) => {
    setSignals(dismissSignal(id));
    setSummary(moneyRadarSummary());
    setDismissMsg(
      'Dismissed — the observation is hidden from the board. A future scan may surface it again if the move persists.',
    );
  };

  const lastScan = history[0] ?? null;
  const feedState = feedObs.status;
  const truthChip =
    feedState === 'LIVE' ? 'LIVE' : feedState === 'CACHED' ? 'CACHED' : feedState === 'STALE' ? 'STALE' : 'NO DATA';

  return (
    <div className="space-y-5 text-white">
      {/* Header — spec §19 contract */}
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00B7FF]/15 text-[#00B7FF] border border-[#00B7FF]/30">
              <Radar className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">MONEY RADAR</h2>
              <p className="text-xs text-[#B8B8B8]">
                Scan surface — what moved since the last baseline
              </p>
              <p className="text-xs text-[#B8B8B8] mt-0.5">
                Signals are observations, not predictions. The radar observes and surfaces only — it never
                moves money, and nothing here executes.
              </p>
            </div>
          </div>
          <span className="rounded border border-[#00B7FF]/50 px-2 py-0.5 font-mono text-[9px] text-white">
            YIELDS FEED: {truthChip}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={runScan}
            disabled={scanning}
            className="flex min-h-[44px] items-center rounded-lg bg-[#00B7FF] px-4 text-xs font-semibold text-black disabled:opacity-50"
          >
            {scanning ? 'SCANNING…' : 'RUN SCAN'}
          </button>
          <button
            type="button"
            onClick={() => setShowBaseline((v) => !v)}
            className="flex min-h-[44px] items-center rounded-lg border border-[#00B7FF]/50 px-3 font-mono text-[10px] text-white"
          >
            {showBaseline ? 'HIDE BASELINE' : 'VIEW BASELINE'}
          </button>
          <select
            value={laneFilter}
            onChange={(e) => setLaneFilter(e.target.value)}
            aria-label="Filter signals by lane"
            className="flex min-h-[44px] items-center rounded-lg border border-white/15 bg-[#050505] px-3 font-mono text-[10px] text-white outline-none"
          >
            <option value="ALL">FILTER: ALL LANES</option>
            {lanes.map((l) => (
              <option key={l} value={l}>
                LANE: {l.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
        {scanMsg && <p className="mt-3 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{scanMsg}</p>}
        <p className="mt-3 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          MONEY RADAR: {summary.totalSignals} SIGNAL(S) · {summary.poolsTracked} WATCHED POOL(S) ·{' '}
          {summary.radarCandidates} CANDIDATE(S) · {summary.dispatchedOpen} WORK ORDER(S) OPEN · SCANS ARE
          OWNER-INITIATED ONLY — NO SCHEDULE IS RECORDED
        </p>
      </div>

      {/* Feed status strip — current state first (spec §2.3.1) */}
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#101010] p-4">
          <p className="font-mono text-[9px] text-[#B8B8B8]">YIELDS FEED</p>
          <p className="mt-1 text-sm font-semibold">{feedLoading ? 'FETCHING…' : feedState}</p>
          <p className="mt-0.5 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
            {feedObs.source ?? 'DefiLlama Yields'} · fetched {fmtTime(feedObs.fetchedAt)} · TTL 10 min
          </p>
          {feedObs.status === 'NO_DATA' && (
            <p className="mt-1 font-mono text-[9px] leading-relaxed text-[#FFB020]">
              NO DATA — {feedObs.note || 'the feed did not answer.'} No stale number is carried forward.
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#101010] p-4">
          <p className="font-mono text-[9px] text-[#B8B8B8]">BASELINE</p>
          <p className="mt-1 text-sm font-semibold">
            {baseline ? fmtAge(baseline.observedAt) : 'NEVER RUN'}
          </p>
          <p className="mt-0.5 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
            {baseline
              ? `baseline from ${fmtTime(baseline.observedAt)} · ${baseline.pools.length} pool(s) · ${baseline.source ?? ''}`
              : 'No baseline recorded — the first scan establishes it silently.'}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#101010] p-4">
          <p className="font-mono text-[9px] text-[#B8B8B8]">LAST SCAN</p>
          <p className="mt-1 text-sm font-semibold">{lastScan ? fmtAge(lastScan.at) : 'NEVER RUN'}</p>
          <p className="mt-0.5 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
            {lastScan
              ? `last scan ${fmtTime(lastScan.at)} — ${lastScan.newSignals} new signal(s), ${lastScan.candidatesCreated} candidate(s) created, ${lastScan.dispatched} dispatched (${lastScan.status})`
              : 'No scan has been recorded yet.'}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#101010] p-4">
          <p className="font-mono text-[9px] text-[#B8B8B8]">FEED HEALTH</p>
          <p className="mt-1 text-sm font-semibold">DEPRECATED SOURCE</p>
          <p className="mt-0.5 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
            DefiLlama free yields endpoint is deprecated — “will shut down soon”, no announced date; still
            answering Dec 3 (HTTP 200, 15,849 rows). Owner decision Dec 3, 2026 21:24 EST: Hybrid
            Architecture — Phase A keep DefiLlama while operational; Phase B protocol-native adapters
            (DORMANT — not revived by this build, owner decision B1 pending); Phase C Native → Aggregator
            → NO DATA. DefiLlama Pro is NOT the primary plan. Decision record:
            MTI6-Supply-Feed-Decision-2026-12-03.md.
          </p>
        </div>
      </div>

      {/* Baseline viewer — the stored baseline, never silently re-based */}
      {showBaseline && (
        <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 space-y-3">
          <h3 className="text-sm font-semibold">STORED BASELINE</h3>
          {!baseline ? (
            <p className="text-xs text-[#B8B8B8]">
              No baseline recorded — run a scan. The first scan establishes the baseline silently; later
              scans diff against it.
            </p>
          ) : (
            <>
              <p className="font-mono text-[10px] text-[#B8B8B8]">
                Observed {fmtTime(baseline.observedAt)} · source {baseline.source ?? '—'} · status{' '}
                {baseline.status} · {baseline.pools.length} watched pool(s). APY below is source-reported
                and variable — an observation, not a promise, and never copied into an opportunity record.
              </p>
              <div className="space-y-1.5">
                {baseline.pools.map((p) => (
                  <div
                    key={p.key}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#151515] px-3 py-2"
                  >
                    <span className="text-xs font-medium break-words">
                      {p.project} · {p.symbol} ({p.chain})
                    </span>
                    <span className="font-mono text-[10px] text-[#B8B8B8]">
                      TVL {fmtUsd(p.tvlUsd)} · APY {p.apy.toFixed(2)}% (observed)
                      {typeof p.volumeUsd1d === 'number' ? ` · 24h vol ${fmtUsd(p.volumeUsd1d)}` : ''}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
            <input
              value={rebaseReason}
              onChange={(e) => setRebaseReason(e.target.value)}
              placeholder="Re-baseline reason (required — recorded with the re-baseline)"
              aria-label="Re-baseline reason"
              className="h-9 min-w-0 flex-1 rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#00B7FF]"
            />
            <button
              type="button"
              onClick={doRebaseline}
              className="flex min-h-[44px] items-center rounded-lg border border-[#FFB020]/60 px-3 font-mono text-[10px] text-white"
            >
              RE-BASELINE (OWNER ONLY)
            </button>
          </div>
          {rebaseMsg && <p className="font-mono text-[10px] text-[#B8B8B8]">{rebaseMsg}</p>}
          <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
            The baseline is never silently re-based by viewing this screen. Re-basing records the current
            governed observation as the new baseline without minting signals; the reason is recorded in
            scan history with actor “owner”.
          </p>
        </div>
      )}

      {/* Signal board — grouped by lane (spec §2.3.2, §2.4) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">SIGNAL BOARD</h3>
          <span className="font-mono text-[10px] text-[#B8B8B8]">
            {summary.totalSignals} signal(s) · board: NEW {summary.byBoard.NEW} · HOT {summary.byBoard.HOT} ·{' '}
            GROWING {summary.byBoard.GROWING} · DECLINING {summary.byBoard.DECLINING} · STALE{' '}
            {summary.byBoard.STALE} · EXPIRED {summary.byBoard.EXPIRED}
          </span>
        </div>
        {dismissMsg && <p className="font-mono text-[10px] text-[#B8B8B8]">{dismissMsg}</p>}
        {signals.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
            <p className="text-sm font-semibold">No signals recorded yet.</p>
            <p className="mt-1 text-xs text-[#B8B8B8]">
              {feedObs.status === 'NO_DATA'
                ? 'The yields feed answered NO DATA — nothing was recorded, and no previous numbers were carried forward. Run a scan when the feed answers.'
                : 'Run a scan to fetch the governed yields observation and diff it against the stored baseline. Signals arrive here only from real observations.'}
            </p>
          </div>
        ) : (
          grouped.map(([lane, laneSignals]) => (
            <div key={lane} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-mono text-[11px] font-semibold tracking-wide text-white">
                  {lane.toUpperCase()} LANE
                  {lane === 'Lending' ? ' — PHASE 2 OF THE LENDING SPEC' : ''}
                </h4>
                <span className="font-mono text-[10px] text-[#B8B8B8]">
                  {laneSignals.length} signal(s)
                  {lane === 'Lending'
                    ? ` · ${radarCandidates.length} candidate(s) on the Opportunity dashboard`
                    : ''}
                </span>
              </div>
              {laneSignals.map((s) => {
                const state = boardStateAt(s, Date.now());
                const candidateId = candidateBySignal.get(s.id);
                return (
                  <div
                    key={s.id}
                    className="rounded-2xl border border-white/10 bg-[#101010] p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold break-words">{s.entity}</span>
                      <span className="flex flex-wrap gap-1.5">
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[9px] ${BOARD_BADGE[state] ?? 'border-white/25 text-[#B8B8B8]'}`}
                        >
                          {state}
                        </span>
                        <span className="rounded border border-white/15 px-2 py-0.5 font-mono text-[9px] text-[#B8B8B8]">
                          {s.signalType}
                        </span>
                        {candidateId && (
                          <span className="rounded border border-[#00B7FF]/50 px-2 py-0.5 font-mono text-[9px] text-white">
                            BECAME CANDIDATE
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {s.evidence.map((line, i) => (
                        <p key={i} className="text-xs leading-relaxed text-[#B8B8B8] break-words">
                          {line}
                        </p>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[9px] text-[#B8B8B8]">
                        Freshness: {s.freshness} · Evidence {s.evidenceCount} · Sources {s.sourceCount} ·{' '}
                        {s.supportStatus}
                      </span>
                      <ProvenanceChip
                        obs={{
                          value: null,
                          status:
                            s.freshness === 'STALE'
                              ? 'STALE'
                              : s.freshness === 'CURRENT'
                                ? 'CACHED'
                                : 'NO_DATA',
                          source: s.source,
                          fetchedAt: s.observedAt,
                          chain: [s.source],
                          note: `Signal observed ${fmtTime(s.observedAt)} — an observation from ${s.source}, never a prediction.`,
                        }}
                      />
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {candidateId && (
                        <button
                          type="button"
                          onClick={() => onViewCandidate(candidateId)}
                          className="flex min-h-[44px] items-center rounded-lg bg-[#00B7FF] px-3 font-mono text-[10px] font-semibold text-black"
                        >
                          VIEW CANDIDATE
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => doDismiss(s.id)}
                        className="flex min-h-[44px] items-center rounded-lg border border-white/15 px-3 font-mono text-[10px] text-[#B8B8B8]"
                      >
                        DISMISS
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onAskStar(
                            `Money Radar signal: ${s.signalType} — ${s.entity} (${state}, observed ${fmtTime(s.observedAt)}). ${s.evidence[0] ?? ''} What should I look at here?`,
                          )
                        }
                        className="flex min-h-[44px] items-center rounded-lg border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white"
                      >
                        ASK STAR
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>

      {/* Watchlist strip — the watched set as recorded (spec §2.3.3) */}
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 space-y-3">
        <h3 className="text-sm font-semibold">WATCHLIST — PROJECTS AS RECORDED</h3>
        <div className="flex flex-wrap gap-2">
          {[...WATCHED_PROJECTS].map((project) => {
            const row = summary.protocolRadar.find((p) => p.protocol === project);
            return (
              <span
                key={project}
                className="rounded-lg border border-white/15 bg-[#151515] px-3 py-2 font-mono text-[10px] text-white"
              >
                {project} · {row?.pools ?? 0} pool(s)
                {row ? ` · ${row.signals} signal(s)` : ' · not in baseline yet'}
              </span>
            );
          })}
        </div>
        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          The watched set is owner-governed. Adding a project (aave-v4, morpho-blue, sky-lending,
          sparklend — spec D-4) is an owner decision, not a UI default. Morpho and SparkLend have
          frozen entity records (entity-batch-3, Dec 4, 2026) — their catalog joins resolve; they
          stay out of the watched set until the owner's D-4 decision. Kamino concentrated-liquidity
          vaults are NOT curated lending vaults.
        </p>
      </div>

      {/* Categories without a source — honest NO_DATA, not an empty card */}
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 space-y-2">
        <h3 className="text-sm font-semibold">CATEGORIES WITHOUT A CONNECTED SOURCE</h3>
        <p className="text-xs text-[#B8B8B8]">
          These radar categories read NO_DATA until a source connects — the radar reports nothing rather
          than inventing activity:
        </p>
        <div className="space-y-1">
          {noDataCategories.map((c) => (
            <p key={c.name} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
              {c.name} — NO DATA · {c.note}
            </p>
          ))}
        </div>
      </div>

      {/* Scan history — lifecycle, collapsed by default (spec §2.3.4) */}
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 space-y-3">
        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          aria-expanded={showHistory}
          className="flex w-full items-center justify-between text-left"
        >
          <h3 className="text-sm font-semibold">SCAN HISTORY</h3>
          <span className="font-mono text-[10px] text-[#B8B8B8]">
            {showHistory ? 'HIDE' : 'SHOW'} · {history.length} entr{history.length === 1 ? 'y' : 'ies'}
          </span>
        </button>
        {showHistory &&
          (history.length === 0 ? (
            <p className="text-xs text-[#B8B8B8]">
              No scans recorded yet — history starts when a scan runs. History is scan lifecycle;
              run diagnostics stay in Operations.
            </p>
          ) : (
            <div className="space-y-1.5">
              {history.map((h, i) => (
                <div
                  key={`${h.at}-${i}`}
                  className="rounded-lg border border-white/10 bg-[#151515] px-3 py-2 font-mono text-[10px] leading-relaxed text-[#B8B8B8]"
                >
                  <span className="text-white">
                    {h.kind} · {fmtTime(h.at)} · {h.status}
                  </span>{' '}
                  · {h.poolsObserved} pool(s) · {h.newSignals} new signal(s) · {h.totalSignals} total ·{' '}
                  {h.candidatesCreated} candidate(s) created ({h.candidatesExisting} already recorded) ·{' '}
                  {h.dispatched} dispatched · by {h.by}
                  {h.reason && <span className="block text-[#FFB020]">Reason: {h.reason}</span>}
                </div>
              ))}
            </div>
          ))}
      </div>
    </div>
  );
};

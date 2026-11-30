/* money-radar-candidates.ts — read-side views over the stored
 * signals and candidates: board state at read time, the D6
 * dry-run candidate list, and the radar summary (+ text).
 */
import { loadTasks } from './worker-tasks';
import { loadBaseline, loadOpps, loadSignals } from './money-radar-signals';
import {
  RADAR_BOARD_STATES,
  RADAR_CATEGORY_STATES,
  type MoneySignal,
  type RadarBoardState,
  type RadarCandidate,
  type RadarSummary,
} from './money-radar-types';

/* Board state at read time: a signal's recorded state stands
 * while it is young; past 7 days unrefreshed it reads STALE,
 * past 30 days EXPIRED — the STAR Opportunity Board states. */
export function boardStateAt(signal: MoneySignal, now: number): RadarBoardState {
  const ageDays = (now - signal.observedAt) / 86_400_000;
  if (ageDays > 30) return 'EXPIRED';
  if (ageDays > 7) return 'STALE';
  return signal.boardState;
}

export function listRadarCandidates(): RadarCandidate[] {
  const opps = loadOpps();
  return opps
    .filter((r) => r.radar && typeof r.radar === 'object')
    .map((r) => ({
      id: String(r.id ?? ''),
      asset: String(r.radar?.asset ?? ''),
      boardState: String(r.radar?.boardState ?? ''),
      signalIds: Array.isArray(r.radar?.signalIds) ? (r.radar.signalIds as unknown[]).map(String) : [],
      evidenceCount: Number(r.radar?.evidenceCount ?? 0),
      freshness: String(r.radar?.freshness ?? ''),
    }))
    .filter((c) => c.asset)
    .sort((a, b) => b.evidenceCount - a.evidenceCount);
}

export function moneyRadarSummary(): RadarSummary {
  const now = Date.now();
  const signals = loadSignals();
  const byBoard: Record<RadarBoardState, number> = { NEW: 0, HOT: 0, GROWING: 0, DECLINING: 0, STALE: 0, EXPIRED: 0 };
  for (const s of signals) byBoard[boardStateAt(s, now)] += 1;
  const baseline = loadBaseline();
  const opps = loadOpps();
  const radarOpps = opps.filter((r) => r.radar && typeof r.radar === 'object');
  const tasks = loadTasks();
  const dispatchedOpen = tasks.filter(
    (t) => t.title.startsWith('Money Radar:') && !['COMPLETE', 'FAILED', 'CANCELED'].includes(t.state),
  ).length;
  const assetMap = new Map<string, { protocols: Set<string>; networks: Set<string>; pools: number }>();
  for (const p of baseline?.pools ?? []) {
    const row = assetMap.get(p.symbol) ?? { protocols: new Set<string>(), networks: new Set<string>(), pools: 0 };
    row.protocols.add(p.project);
    row.networks.add(p.chain);
    row.pools += 1;
    assetMap.set(p.symbol, row);
  }
  const assetRadar = [...assetMap.entries()].map(([asset, row]) => ({
    asset,
    protocols: [...row.protocols],
    networks: [...row.networks],
    pools: row.pools,
    opportunities: radarOpps.filter((r) => r.radar?.asset === asset).length,
  }));
  const protocolMap = new Map<string, { pools: number; watchedTvlUsd: number }>();
  for (const p of baseline?.pools ?? []) {
    const row = protocolMap.get(p.project) ?? { pools: 0, watchedTvlUsd: 0 };
    row.pools += 1;
    row.watchedTvlUsd += p.tvlUsd;
    protocolMap.set(p.project, row);
  }
  const protocolRadar = [...protocolMap.entries()].map(([protocol, row]) => ({
    protocol,
    pools: row.pools,
    watchedTvlUsd: row.watchedTvlUsd,
    signals: signals.filter((s) => s.protocol === protocol).length,
  }));
  return {
    totalSignals: signals.length,
    byBoard,
    latest: signals.slice(0, 6),
    lastScanAt: baseline?.observedAt ?? null,
    poolsTracked: baseline?.pools.length ?? 0,
    radarCandidates: radarOpps.length,
    dispatchedOpen,
    assetRadar,
    protocolRadar,
  };
}

export function moneyRadarSummaryText(): string {
  const s = moneyRadarSummary();
  const active = RADAR_CATEGORY_STATES.filter((c) => c.state === 'ACTIVE').map((c) => c.name);
  const noData = RADAR_CATEGORY_STATES.filter((c) => c.state === 'NO_DATA').map((c) => c.name);
  if (s.totalSignals === 0) {
    return `From the platform's own records: Money Radar is built — the Opportunity Intelligence layer between the World Engine and Opportunities — and it has recorded no signals yet. Say "run money radar" and a worker fetches the governed yields observation, diffs it against the stored baseline, records the money-movement signals, generates opportunity candidates, and dispatches the follow-up work to the Tribe as queue orders. Active radars today: ${active.join(', ')}. Reading NO_DATA until a source connects: ${noData.join(', ')}. The radar observes and surfaces only — it never moves money.`;
  }
  const board = RADAR_BOARD_STATES.map((b) => `${b} ${s.byBoard[b]}`).join(' · ');
  const latest = s.latest
    .map((x) => `${x.signalType} — ${x.entity} (${boardStateAt(x, Date.now())}, evidence ${x.evidenceCount}, ${x.supportStatus})`)
    .join(' · ');
  return `From the platform's own records: Money Radar holds ${s.totalSignals} signal(s) over ${s.poolsTracked} tracked watched pools — board: ${board}. ${s.radarCandidates} radar opportunity candidate(s) sit in the opportunity store at DISCOVERED / UNVERIFIED for your review, and ${s.dispatchedOpen} radar work order(s) are open in the Bot Work Queue for the Tribe. Latest signals: ${latest}. Signals come only from governed observations (DefiLlama Yields, the BTC/ETH/SOL price chains, the DefiLlama protocol index, the DefiLlama DEX and fees overviews, and Snapshot governance — the diffed sources scan-over-scan, the reported-move sources baseline-guarded); categories without a source read NO_DATA. The radar ranks and explains — acting on a candidate is your step, outside the platform.`;
}

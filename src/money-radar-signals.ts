/* money-radar-signals.ts — signal/baseline/opportunity storage
 * (localStorage), role routing, and the eight per-source signal
 * scans. Each scan helper is one block moved verbatim out of
 * runMoneyRadarScan (same order, same signals pushed into the
 * shared list, same baseline fragment returned); the scan
 * itself lives in money-radar-scan.ts and calls them in the
 * original order.
 */
import {
  fetchDexVolumes,
  fetchGovernanceProposals,
  fetchPendleMarkets,
  fetchPerpFunding,
  fetchProtocolFees,
  fetchPrice,
  fetchProtocolIndex,
  fetchStablecoins,
  fmtTime,
  fmtUsd,
} from './live-data';
import { classifyCategory } from './classification';
import { freshnessFromObsStatus, isSaneYieldPct } from './lending-yield-honesty';
import { loadAssignments } from './principal-assignments';
import { TRIBE_PRINCIPALS } from './worlds-data';
import {
  BASELINE_KEY,
  MAX_SCAN_HISTORY,
  MAX_SIGNALS,
  OPP_KEY,
  SCAN_HISTORY_KEY,
  SIGNALS_KEY,
  slug,
  type MoneySignal,
  type RadarBaseline,
  type RadarScanHistoryEntry,
} from './money-radar-types';

export function loadBaseline(): RadarBaseline | null {
  try {
    const raw = localStorage.getItem(BASELINE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RadarBaseline;
    if (!parsed || !Array.isArray(parsed.pools)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveBaseline(b: RadarBaseline): void {
  try {
    localStorage.setItem(BASELINE_KEY, JSON.stringify(b));
  } catch {
    /* storage unavailable — the next scan simply re-baselines */
  }
}

export function loadSignals(): MoneySignal[] {
  try {
    const raw = localStorage.getItem(SIGNALS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is MoneySignal =>
        !!s && typeof s === 'object' && typeof s.id === 'string' && typeof s.signalType === 'string',
    );
  } catch {
    return [];
  }
}

export function saveSignals(signals: MoneySignal[]): void {
  try {
    localStorage.setItem(SIGNALS_KEY, JSON.stringify(signals.slice(0, MAX_SIGNALS)));
  } catch {
    /* storage unavailable */
  }
}

/* DISMISS (owner action, Dec 4, 2026 build): hides one signal
 * observation from the board by removing it from the stored
 * list. It is a board action, not a deletion of evidence — the
 * baseline still holds the pool, so a future scan may surface
 * the observation again if the move persists. No actor log
 * exists for signals; the screen states the dismiss plainly
 * when it happens. */
export function dismissSignal(id: string): MoneySignal[] {
  const next = loadSignals().filter((s) => s.id !== id);
  saveSignals(next);
  return next;
}

export function loadScanHistory(): RadarScanHistoryEntry[] {
  try {
    const raw = localStorage.getItem(SCAN_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is RadarScanHistoryEntry =>
        !!e && typeof e === 'object' && typeof e.at === 'number' && typeof e.kind === 'string',
    );
  } catch {
    return [];
  }
}

export function recordScanHistory(entry: RadarScanHistoryEntry): void {
  try {
    const next = [entry, ...loadScanHistory()].slice(0, MAX_SCAN_HISTORY);
    localStorage.setItem(SCAN_HISTORY_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — the scan still ran; its history
     * entry is lost, and the screen shows no entry for it */
  }
}

export interface OppRecordLoose {
  id: string;
  title: string;
  radar?: {
    asset?: string;
    type?: string;
    boardState?: string;
    signalIds?: string[];
    evidenceCount?: number;
    sourceCount?: number;
    supportStatus?: string;
    freshness?: string;
  };
  [k: string]: unknown;
}

export function loadOpps(): OppRecordLoose[] {
  try {
    const raw = localStorage.getItem(OPP_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as OppRecordLoose[]) : [];
  } catch {
    return [];
  }
}

/* The principal currently holding a role assignment receives
 * that role's radar work orders; when nobody holds the role the
 * order lands in the UNASSIGNED POOL — routing follows the
 * recorded assignments, never an invented roster. */
export function principalForRole(role: string): { id: string; name: string } | null {
  const map = loadAssignments();
  for (const p of TRIBE_PRINCIPALS) {
    if (map[p.id]?.currentRole === role) return { id: p.id, name: p.displayName };
  }
  return null;
}

export async function scanPriceSignals(
  baseline: RadarBaseline | null, observedAt: number, signals: MoneySignal[],
): Promise<Record<string, { price: number; change24h: number | null }>> {
  /* Price movement (v194) — the governed BTC/ETH/SOL chains.
   * The signal rests on the source's own reported 24h change in
   * a single observation; the baseline guard keeps re-scans
   * quiet unless the reported change itself moved a full point. */
  const priceObs: Record<string, { price: number; change24h: number | null }> = { ...(baseline?.prices ?? {}) };
  for (const sym of ['BTC', 'ETH', 'SOL']) {
    try {
      const p = await fetchPrice(sym);
      if (!p.value) continue;
      const change = p.value.change24h;
      priceObs[sym] = { price: p.value.price, change24h: change };
      if (change === null || Math.abs(change) < 5) continue;
      const prevChange = baseline?.prices?.[sym]?.change24h;
      if (prevChange !== undefined && prevChange !== null && Math.abs(change - prevChange) < 1) continue;
      const at = p.fetchedAt ?? observedAt;
      signals.push({
        id: `radar-${change >= 0 ? 'price-surge' : 'price-drop'}-${slug(sym)}-${at}`,
        signalType: change >= 0 ? 'PRICE_SURGE' : 'PRICE_DROP',
        source: p.source ?? 'price chain',
        entity: sym,
        asset: sym,
        protocol: null,
        network: null,
        poolKey: null,
        radarType: 'Market',
        boardState: Math.abs(change) >= 10 ? 'HOT' : change >= 0 ? 'GROWING' : 'DECLINING',
        observedAt: at,
        evidence: [
          `${p.source ?? 'Price chain'} reports ${sym} at ${fmtUsd(p.value.price)} with a 24h change of ${change >= 0 ? '+' : ''}${change.toFixed(2)}% (${p.status}, fetched ${fmtTime(p.fetchedAt)})`,
          'A source-reported market move — intelligence for review, never a trade signal the platform acts on',
        ],
        evidenceCount: 2,
        sourceCount: 1,
        supportStatus: 'OBSERVED',
        freshness: p.status === 'STALE' ? 'STALE' : p.status === 'LIVE' || p.status === 'CACHED' ? 'CURRENT' : 'UNKNOWN',
      });
    } catch {
      /* a failed price chain mints nothing */
    }
  }
  return priceObs;
}

export async function scanProtocolDiscovery(
  baseline: RadarBaseline | null, observedAt: number, signals: MoneySignal[],
): Promise<{ protocolSlugs: string[] | undefined; newDexNames: string[] }> {
  /* Protocol discovery (v194) — the governed DefiLlama protocol
   * index diffed against the baseline slug set. New protocols
   * surface as Discovery signals carrying their deterministic
   * classification as evidence; the first scan only baselines. */
  let protocolSlugs: string[] | undefined = baseline?.protocolSlugs;
  let newDexNames: string[] = [];
  try {
    const idx = await fetchProtocolIndex();
    if (idx.value && idx.value.length > 0) {
      const currentSlugs = idx.value.map((e) => e.slug);
      if (protocolSlugs !== undefined) {
        const knownSlugs = new Set(protocolSlugs);
        const fresh = idx.value.filter((e) => !knownSlugs.has(e.slug)).slice(0, 20);
        for (const entry of fresh) {
          const cls = classifyCategory(entry.category);
          if (cls.cls === 'DEX') newDexNames.push(entry.name);
          signals.push({
            id: `radar-new-protocol-${slug(entry.slug)}-${idx.fetchedAt ?? observedAt}`,
            signalType: 'NEW_PROTOCOL',
            source: idx.source ?? 'DefiLlama Protocols',
            entity: entry.name,
            asset: entry.symbol,
            protocol: entry.name,
            network: entry.chains[0] ?? null,
            poolKey: null,
            radarType: 'Discovery',
            boardState: 'NEW',
            observedAt: idx.fetchedAt ?? observedAt,
            evidence: [
              `${entry.name} appears in the ${idx.source ?? 'DefiLlama Protocols'} index at ${fmtTime(idx.fetchedAt ?? observedAt)} and was absent from the radar baseline slug set`,
              `Source category "${entry.category ?? 'not reported'}" classifies deterministically as ${cls.cls}${cls.subclass ? ` / ${cls.subclass}` : ''} — a candidate for the placement pipeline, not canonical truth`,
            ],
            evidenceCount: 2,
            sourceCount: 1,
            supportStatus: 'OBSERVED',
            freshness: idx.status === 'STALE' ? 'STALE' : idx.status === 'LIVE' || idx.status === 'CACHED' ? 'CURRENT' : 'UNKNOWN',
          });
        }
      }
      protocolSlugs = currentSlugs;
    }
  } catch {
    /* a failed index fetch mints nothing and keeps the old baseline set */
  }
  return { protocolSlugs, newDexNames };
}

export async function scanGovernanceSignals(
  baseline: RadarBaseline | null, signals: MoneySignal[],
): Promise<{ governanceIds: string[] | undefined; newProposals: { spaceName: string; title: string }[] }> {
  /* Governance (v195) — Snapshot proposals across the watched
   * spaces, diffed against the baseline id set. A new proposal
   * is a Governance signal; voting itself is never touched —
   * the radar observes governance, it does not participate. */
  let governanceIds: string[] | undefined = baseline?.governanceIds;
  const newProposals: { spaceName: string; title: string }[] = [];
  try {
    const gov = await fetchGovernanceProposals();
    if (gov.value && gov.value.length > 0) {
      const currentIds = gov.value.map((p) => p.id);
      if (governanceIds !== undefined) {
        const seen = new Set(governanceIds);
        const fresh = gov.value.filter((p) => !seen.has(p.id)).slice(0, 12);
        for (const p of fresh) {
          newProposals.push({ spaceName: p.spaceName, title: p.title });
          signals.push({
            id: `radar-governance-${slug(p.spaceId)}-${p.id.slice(0, 16)}`,
            signalType: 'GOVERNANCE_PROPOSAL',
            source: gov.source ?? 'Snapshot GraphQL',
            entity: `${p.spaceName} — ${p.title}`,
            asset: null,
            protocol: p.spaceName,
            network: null,
            poolKey: null,
            radarType: 'Governance',
            boardState: 'NEW',
            observedAt: p.created * 1000,
            evidence: [
              `Snapshot proposal "${p.title}" in the ${p.spaceName} space (${p.spaceId}), state ${p.state}, created ${fmtTime(p.created * 1000)}, voting ends ${fmtTime(p.end * 1000)}`,
              'Governance intelligence for the owner\u2019s review — the platform observes proposals; it never votes or signs',
            ],
            evidenceCount: 2,
            sourceCount: 1,
            supportStatus: 'OBSERVED',
            freshness: gov.status === 'STALE' ? 'STALE' : gov.status === 'LIVE' || gov.status === 'CACHED' ? 'CURRENT' : 'UNKNOWN',
          });
        }
      }
      governanceIds = [...currentIds, ...(governanceIds ?? []).filter((id) => !currentIds.includes(id))].slice(0, 600);
    }
  } catch {
    /* a failed governance fetch mints nothing and keeps the old baseline set */
  }
  return { governanceIds, newProposals };
}

export async function scanDexVolumeSignals(
  baseline: RadarBaseline | null, observedAt: number, signals: MoneySignal[],
): Promise<Record<string, number>> {
  /* DEX volume (v207) — the governed DefiLlama DEX overview.
   * The source reports each DEX's 24h volume and the prior
   * day's, so the move rests on the source's own pair of
   * observations. Watched set: 24h volume ≥ $1M, top 150 by
   * volume. A signal mints at a ±30% day-over-day move (HOT at
   * ±100%) only when the move itself shifted 5+ points since
   * the baseline — re-scans of the same observation stay
   * quiet, exactly like the price guard. Minting is capped at
   * the 12 largest qualifying DEXes per scan (materiality
   * first) — a market-wide volume day must not flood the
   * board; the baseline still records all 150 watched. */
  let dexVolumes: Record<string, number> = { ...(baseline?.dexVolumes ?? {}) };
  try {
    const dv = await fetchDexVolumes();
    if (dv.value && dv.value.length > 0) {
      const watched = dv.value.filter((e) => e.total24h >= 1_000_000).slice(0, 150);
      const next: Record<string, number> = {};
      const qualifying = watched.filter((e) => {
        if (e.changePct === null) return false;
        next[e.slug] = e.changePct;
        if (Math.abs(e.changePct) < 30) return false;
        const prevChange = baseline?.dexVolumes?.[e.slug];
        return !(prevChange !== undefined && Math.abs(e.changePct - prevChange) < 5);
      });
      qualifying.sort((a, b) => b.total24h - a.total24h);
      for (const e of qualifying.slice(0, 12)) {
        const changePct = e.changePct ?? 0;
        const up = changePct >= 0;
        signals.push({
          id: `radar-dex-volume-${up ? 'surge' : 'drop'}-${slug(e.slug)}-${dv.fetchedAt ?? observedAt}`,
          signalType: up ? 'DEX_VOLUME_INCREASE' : 'DEX_VOLUME_DECREASE',
          source: dv.source ?? 'DefiLlama DEX Overview',
          entity: e.name,
          asset: null,
          protocol: e.name,
          network: e.chains[0] ?? null,
          poolKey: null,
          radarType: 'Market',
          boardState: Math.abs(changePct) >= 100 ? 'HOT' : up ? 'GROWING' : 'DECLINING',
          observedAt: dv.fetchedAt ?? observedAt,
          evidence: [
            `${dv.source ?? 'DefiLlama DEX Overview'} reports ${e.name} 24h volume ${fmtUsd(e.total24h)} vs ${e.prev24h !== null ? fmtUsd(e.prev24h) : 'not reported'} the prior day (${changePct >= 0 ? '+' : ''}${changePct.toFixed(1)}%), across ${e.chains.length} chain(s) (${dv.status})`,
            'An observation of flow, not earnings — intelligence for review, never a trade signal the platform acts on',
          ],
          evidenceCount: 2,
          sourceCount: 1,
          supportStatus: 'OBSERVED',
          freshness: dv.status === 'STALE' ? 'STALE' : dv.status === 'LIVE' || dv.status === 'CACHED' ? 'CURRENT' : 'UNKNOWN',
        });
      }
      dexVolumes = next;
    }
  } catch {
    /* a failed overview feed mints nothing */
  }
  return dexVolumes;
}

export async function scanProtocolFeeSignals(
  baseline: RadarBaseline | null, observedAt: number, signals: MoneySignal[],
): Promise<Record<string, number>> {
  /* Protocol fees (v208) — the governed DefiLlama fees
   * overview, the DEX-volume block's sibling. Watched set:
   * 24h fees ≥ $100K, top 100 by fees (all baselined). Same
   * ±30% mint threshold (HOT ±100%), same 5-point baseline
   * guard, same 12-per-scan materiality cap. Fees are a
   * protocol's own revenue observation — the evidence says
   * plainly they are not the platform's or Daniel's earnings. */
  let protocolFees: Record<string, number> = { ...(baseline?.protocolFees ?? {}) };
  try {
    const pf = await fetchProtocolFees();
    if (pf.value && pf.value.length > 0) {
      const watched = pf.value.filter((e) => e.total24h >= 100_000).slice(0, 100);
      const next: Record<string, number> = {};
      const qualifying = watched.filter((e) => {
        if (e.changePct === null) return false;
        next[e.slug] = e.changePct;
        if (Math.abs(e.changePct) < 30) return false;
        const prevChange = baseline?.protocolFees?.[e.slug];
        return !(prevChange !== undefined && Math.abs(e.changePct - prevChange) < 5);
      });
      qualifying.sort((a, b) => b.total24h - a.total24h);
      for (const e of qualifying.slice(0, 12)) {
        const changePct = e.changePct ?? 0;
        const up = changePct >= 0;
        signals.push({
          id: `radar-protocol-fees-${up ? 'surge' : 'drop'}-${slug(e.slug)}-${pf.fetchedAt ?? observedAt}`,
          signalType: up ? 'FEES_INCREASE' : 'FEES_DECREASE',
          source: pf.source ?? 'DefiLlama Fees Overview',
          entity: e.name,
          asset: null,
          protocol: e.name,
          network: e.chains[0] ?? null,
          poolKey: null,
          radarType: 'Market',
          boardState: Math.abs(changePct) >= 100 ? 'HOT' : up ? 'GROWING' : 'DECLINING',
          observedAt: pf.fetchedAt ?? observedAt,
          evidence: [
            `${pf.source ?? 'DefiLlama Fees Overview'} reports ${e.name} 24h protocol fees ${fmtUsd(e.total24h)} vs ${e.prev24h !== null ? fmtUsd(e.prev24h) : 'not reported'} the prior day (${changePct >= 0 ? '+' : ''}${changePct.toFixed(1)}%) (${pf.status})`,
            "Protocol fees are that protocol's own revenue observation — not the platform's earnings and not Daniel's. Intelligence for review only",
          ],
          evidenceCount: 2,
          sourceCount: 1,
          supportStatus: 'OBSERVED',
          freshness: pf.status === 'STALE' ? 'STALE' : pf.status === 'LIVE' || pf.status === 'CACHED' ? 'CURRENT' : 'UNKNOWN',
        });
      }
      protocolFees = next;
    }
  } catch {
    /* a failed fees feed mints nothing */
  }
  return protocolFees;
}

export async function scanStablecoinSignals(
  baseline: RadarBaseline | null, observedAt: number, signals: MoneySignal[],
): Promise<Record<string, number>> {
  /* Stablecoins (v221) — the governed DefiLlama Stablecoins
   * feed, top 12 by circulating supply. A peg is a promise
   * the market tests every block: a drift of 0.5%+ mints a
   * signal (HOT at 2%+), guarded by the baseline so a
   * persistent drift does not shout on every re-scan. The
   * evidence names the drift and the circulating supply —
   * never a claim the stablecoin is broken, only that its
   * market price is off its peg right now. */
  let stablecoinDrift: Record<string, number> = { ...(baseline?.stablecoinDrift ?? {}) };
  try {
    const sc = await fetchStablecoins();
    if (sc.value && sc.value.length > 0) {
      const next: Record<string, number> = {};
      const qualifying = sc.value.filter((s) => {
        if (s.pegDeviationPct === null) return false;
        next[s.symbol] = s.pegDeviationPct;
        if (Math.abs(s.pegDeviationPct) < 0.5) return false;
        const prev = baseline?.stablecoinDrift?.[s.symbol];
        return !(prev !== undefined && Math.abs(s.pegDeviationPct - prev) < 0.25);
      });
      qualifying.sort((a, b) => Math.abs(b.pegDeviationPct ?? 0) - Math.abs(a.pegDeviationPct ?? 0));
      for (const s of qualifying.slice(0, 6)) {
        const drift = s.pegDeviationPct ?? 0;
        signals.push({
          id: `radar-stablecoin-peg-${slug(s.symbol)}-${sc.fetchedAt ?? observedAt}`,
          signalType: 'STABLECOIN_PEG_DRIFT',
          source: sc.source ?? 'DefiLlama Stablecoins',
          entity: `${s.name} (${s.symbol})`,
          asset: s.symbol,
          protocol: s.name,
          network: null,
          poolKey: null,
          radarType: 'Market',
          boardState: Math.abs(drift) >= 2 ? 'HOT' : 'DECLINING',
          observedAt: sc.fetchedAt ?? observedAt,
          evidence: [
            `${sc.source ?? 'DefiLlama Stablecoins'} reports ${s.name} (${s.symbol}) at $${s.price === null ? 'not reported' : s.price.toFixed(4)} — ${drift >= 0 ? '+' : ''}${drift.toFixed(2)}% off its $1 peg, circulating ${s.circulatingUsd === null || s.circulatingUsd === undefined ? 'not reported' : fmtUsd(s.circulatingUsd)} (${sc.status})`,
            'A market-price observation of the peg right now — not a claim the stablecoin is broken or safe',
          ],
          evidenceCount: 2,
          sourceCount: 1,
          supportStatus: 'OBSERVED',
          freshness: sc.status === 'STALE' ? 'STALE' : sc.status === 'LIVE' || sc.status === 'CACHED' ? 'CURRENT' : 'UNKNOWN',
        });
      }
      stablecoinDrift = next;
    }
  } catch {
    /* a failed stablecoin feed mints nothing */
  }
  return stablecoinDrift;
}

export async function scanPerpFundingSignals(
  baseline: RadarBaseline | null, observedAt: number, signals: MoneySignal[],
): Promise<Record<string, number>> {
  /* Perp funding (v221) — Hyperliquid's metaAndAssetCtxs: the
   * funding rate every perpetual pays per 8 hours. Extreme
   * funding is crowded positioning made visible: |funding|
   * ≥ 0.05% per 8h mints a signal (HOT at 0.1%+), guarded by
   * the baseline so a persistently crowded market does not
   * shout on every re-scan. Longs pay shorts when funding is
   * positive — the evidence says which side pays, never that
   * the price must reverse. */
  let perpFunding: Record<string, number> = { ...(baseline?.perpFunding ?? {}) };
  try {
    const pf = await fetchPerpFunding();
    if (pf.value && pf.value.length > 0) {
      const next: Record<string, number> = {};
      const qualifying = pf.value.filter((p) => {
        next[p.coin] = p.fundingPct8h;
        if (Math.abs(p.fundingPct8h) < 0.05) return false;
        const prev = baseline?.perpFunding?.[p.coin];
        return !(prev !== undefined && Math.abs(p.fundingPct8h - prev) < 0.02);
      });
      qualifying.sort((a, b) => Math.abs(b.fundingPct8h) - Math.abs(a.fundingPct8h));
      for (const p of qualifying.slice(0, 8)) {
        signals.push({
          id: `radar-perp-funding-${slug(p.coin)}-${pf.fetchedAt ?? observedAt}`,
          signalType: 'PERP_FUNDING_EXTREME',
          source: pf.source ?? 'Hyperliquid',
          entity: `${p.coin} perpetual`,
          asset: p.coin,
          protocol: 'Hyperliquid',
          network: null,
          poolKey: null,
          radarType: 'Market',
          boardState: Math.abs(p.fundingPct8h) >= 0.1 ? 'HOT' : p.fundingPct8h > 0 ? 'GROWING' : 'DECLINING',
          observedAt: pf.fetchedAt ?? observedAt,
          evidence: [
            `${pf.source ?? 'Hyperliquid'} reports ${p.coin} perpetual funding ${p.fundingPct8h >= 0 ? '+' : ''}${p.fundingPct8h.toFixed(3)}% per 8h (mark $${p.markPrice === null ? 'not reported' : p.markPrice.toLocaleString()}, open interest ${p.openInterest === null ? 'not reported' : p.openInterest.toLocaleString()}) (${pf.status})`,
            p.fundingPct8h > 0
              ? 'Positive funding: longs pay shorts — crowded long positioning, observed, not a reversal call'
              : 'Negative funding: shorts pay longs — crowded short positioning, observed, not a reversal call',
          ],
          evidenceCount: 2,
          sourceCount: 1,
          supportStatus: 'OBSERVED',
          freshness: pf.status === 'STALE' ? 'STALE' : pf.status === 'LIVE' || pf.status === 'CACHED' ? 'CURRENT' : 'UNKNOWN',
        });
      }
      perpFunding = next;
    }
  } catch {
    /* a failed funding feed mints nothing */
  }
  return perpFunding;
}

export async function scanPendleSignals(
  baseline: RadarBaseline | null, observedAt: number, signals: MoneySignal[],
): Promise<Record<string, number>> {
  /* Fixed yield (v221) — Pendle's active markets on Base and
   * Ethereum. Variable APY is the yields feed's job; Pendle
   * adds the dimension it cannot: a FIXED implied APY to a
   * known expiry. Implied APY ≥ 10% mints a signal (HOT at
   * 20%+), guarded by the baseline so a steady market does
   * not shout on every re-scan; a market new to the baseline
   * mints on its first qualifying read. The evidence names
   * the expiry — a fixed yield that ends is not a permanent
   * one. */
  let pendleApy: Record<string, number> = { ...(baseline?.pendleApy ?? {}) };
  try {
    /* Each market carries its own observation status: a STALE
     * Pendle read mints a STALE signal, never CURRENT (W8-3). */
    const markets: { chainId: number; address: string; name: string; impliedApy: number | null; expiry: string | null; obsStatus: string }[] = [];
    for (const chainId of [8453, 1] as const) {
      try {
        const pm = await fetchPendleMarkets(chainId);
        if (pm.value) markets.push(...pm.value.map((m) => ({ ...m, obsStatus: pm.status })));
      } catch {
        /* one chain failing mints nothing for that chain */
      }
    }
    if (markets.length > 0) {
      const next: Record<string, number> = {};
      const qualifying = markets.filter((m) => {
        if (m.impliedApy === null) return false;
        next[m.address.toLowerCase()] = m.impliedApy;
        if (m.impliedApy < 10) return false;
        const prev = baseline?.pendleApy?.[m.address.toLowerCase()];
        if (prev === undefined) return true;
        return Math.abs(m.impliedApy - prev) >= 1;
      });
      qualifying.sort((a, b) => (b.impliedApy ?? -1) - (a.impliedApy ?? -1));
      for (const m of qualifying.slice(0, 8)) {
        /* No figure, no signal — absence is never read as 0%. */
        if (!isSaneYieldPct(m.impliedApy)) continue;
        const apy = m.impliedApy;
        signals.push({
          id: `radar-pendle-fixed-${slug(m.address)}-${observedAt}`,
          signalType: 'PENDLE_FIXED_YIELD',
          source: 'Pendle',
          entity: `${m.name} (${m.chainId === 8453 ? 'Base' : 'Ethereum'})`,
          asset: null,
          protocol: 'Pendle',
          network: m.chainId === 8453 ? 'Base' : 'Ethereum',
          poolKey: null,
          radarType: 'Yield',
          boardState: apy >= 20 ? 'HOT' : 'GROWING',
          observedAt,
          evidence: [
            `Pendle reports ${m.name} on ${m.chainId === 8453 ? 'Base' : 'Ethereum'} at ${apy.toFixed(2)}% implied APY to expiry ${m.expiry ?? 'not reported'} — a fixed yield, not the variable APY the yields feed reports`,
            'Implied APY is the market price of future yield — an observation for review, never a promised return',
            `Observation status ${m.obsStatus} — freshness is labelled exactly, never assumed current`,
          ],
          evidenceCount: 3,
          sourceCount: 1,
          supportStatus: 'OBSERVED',
          freshness: freshnessFromObsStatus(m.obsStatus),
        });
      }
      pendleApy = next;
    }
  } catch {
    /* a failed Pendle feed mints nothing */
  }
  return pendleApy;
}

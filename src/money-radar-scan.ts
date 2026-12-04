/* money-radar-scan.ts — runMoneyRadarScan: fetch the governed
 * yields observation, diff it against the stored baseline,
 * record the signals, generate opportunity candidates and
 * dispatch role-routed work orders. The eight per-source
 * signal scans were moved verbatim into
 * money-radar-signals.ts and are called here in the original
 * order; everything else in this function is unchanged.
 */
import { fetchYields, fmtTime, fmtUsd, type PoolYield } from './live-data';
import { createTask, loadTasks } from './worker-tasks';
import {
  loadBaseline,
  loadOpps,
  loadSignals,
  principalForRole,
  recordScanHistory,
  saveBaseline,
  saveSignals,
  scanDexVolumeSignals,
  scanGovernanceSignals,
  scanPendleSignals,
  scanPerpFundingSignals,
  scanPriceSignals,
  scanProtocolDiscovery,
  scanProtocolFeeSignals,
  scanStablecoinSignals,
  type OppRecordLoose,
} from './money-radar-signals';
import {
  MAX_DISPATCH_PER_SCAN,
  OPP_KEY,
  poolKeyOf,
  primaryTypeFor,
  slug,
  type MoneySignal,
  type PoolObs,
  type RadarBoardState,
  type RadarDispatch,
  type RadarScanResult,
} from './money-radar-types';
import { resolveCatalogJoin } from './screens/lending-catalog-map';

/* Money Radar lending lane (Dec 4, 2026 spec
 * MTI6-Money-Radar-Lending-Lane-Spec-2026-12-04.md): the
 * mint-time typing of a candidate from the adopted catalog
 * map. The map is the single mapping authority (feed slug ->
 * entity + taxonomy + feed); the scan writes the row's frozen
 * ids into the record so the Lending Center join and the
 * dashboard filter read the record's own fields. Guards: an
 * excluded row (sky-lending — savings, not lending supply)
 * never types, and a D4-gated row (aave-v4, morpho-blue —
 * display set undecided) never types. Anything without a row
 * (lido, curve-dex, uniswap-v3, yearn-finance) stays untyped,
 * exactly as before. Formula-agnostic by construction: only
 * taxonomy ids are written, never rate values — the
 * annualization ruling changes no line here. */
export function lendingTypingFor(poolProject: string): {
  majorActivityId: string;
  typeId: string;
  strategyId: string;
} {
  const join = resolveCatalogJoin(poolProject);
  if (!join || join.row.exclusion !== null || join.row.displayGatedD4) {
    return { majorActivityId: '', typeId: '', strategyId: '' };
  }
  return {
    majorActivityId: join.row.majorActivityId,
    typeId: join.row.typeId ?? '',
    strategyId: join.row.strategyId,
  };
}

/* One radar scan: fetch the governed yields observation, diff
 * it against the stored baseline, record the signals, generate
 * opportunity candidates for the pools behind positive signals,
 * and dispatch role-routed work orders to the Tribe. The new
 * observation then becomes the baseline for the next scan. */
export async function runMoneyRadarScan(): Promise<RadarScanResult> {
  const empty: RadarScanResult = {
    status: 'NO_DATA',
    source: null,
    fetchedAt: null,
    poolsObserved: 0,
    baselineWasEmpty: false,
    signals: [],
    candidatesCreated: 0,
    candidatesExisting: 0,
    dispatched: [],
  };
  const obs = await fetchYields();
  if (!obs.value || obs.value.length === 0) {
    /* A scan whose feed returns NO DATA records the scan with
     * outcome NO DATA and the reason; it does not carry forward
     * the previous scan's numbers as if they were fresh. */
    recordScanHistory({
      kind: 'SCAN',
      at: Date.now(),
      status: obs.status,
      source: obs.source,
      poolsObserved: 0,
      newSignals: 0,
      totalSignals: loadSignals().length,
      candidatesCreated: 0,
      candidatesExisting: 0,
      dispatched: 0,
      reason: obs.note || 'The yields feed answered with no pools.',
      by: 'scan',
    });
    return { ...empty, status: obs.status, source: obs.source };
  }
  const source = obs.source ?? 'DefiLlama Yields';
  const observedAt = obs.fetchedAt ?? Date.now();
  const freshness: MoneySignal['freshness'] =
    obs.status === 'STALE' ? 'STALE' : obs.status === 'LIVE' || obs.status === 'CACHED' ? 'CURRENT' : 'UNKNOWN';
  const current: PoolObs[] = obs.value.map((p: PoolYield) => ({
    key: poolKeyOf(p),
    project: p.project,
    symbol: p.symbol,
    chain: p.chain,
    tvlUsd: p.tvlUsd,
    apy: p.apy,
    volumeUsd1d: p.volumeUsd1d,
  }));
  const baseline = loadBaseline();
  const prev = new Map((baseline?.pools ?? []).map((p) => [p.key, p]));
  const signals: MoneySignal[] = [];
  const mk = (
    signalType: string,
    pool: PoolObs | null,
    project: string,
    radarType: MoneySignal['radarType'],
    boardState: RadarBoardState,
    evidence: string[],
  ): MoneySignal => ({
    id: `radar-${slug(signalType)}-${slug(pool ? pool.key : project)}-${observedAt}`,
    signalType,
    source,
    entity: pool ? `${project} ${pool.symbol} (${pool.chain})` : project,
    asset: pool ? pool.symbol : null,
    protocol: project,
    network: pool ? pool.chain : null,
    poolKey: pool ? pool.key : null,
    radarType,
    boardState,
    observedAt,
    evidence,
    evidenceCount: evidence.length,
    sourceCount: 1,
    supportStatus: 'OBSERVED',
    freshness,
  });

  for (const pool of current) {
    const before = prev.get(pool.key);
    const type = primaryTypeFor(pool.project);
    if (!before) {
      signals.push(
        mk('POOL_CREATION', pool, pool.project, type, 'NEW', [
          `${source} observation at ${fmtTime(observedAt)} lists this watched pool for the first time in the radar baseline`,
          `Pool TVL ${fmtUsd(pool.tvlUsd)} · source-reported APY ${pool.apy.toFixed(2)}% (percent, variable — shown on the yields surface, never copied into an opportunity record)`,
        ]),
      );
      continue;
    }
    const pct = before.tvlUsd > 0 ? ((pool.tvlUsd - before.tvlUsd) / before.tvlUsd) * 100 : 0;
    const apyDelta = pool.apy - before.apy;
    if (pct >= 5) {
      signals.push(
        mk('TVL_INCREASE', pool, pool.project, type, pct >= 25 ? 'HOT' : 'GROWING', [
          `Watched-pool TVL ${fmtUsd(before.tvlUsd)} → ${fmtUsd(pool.tvlUsd)} (${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%) between the ${fmtTime(baseline?.observedAt ?? null)} and ${fmtTime(observedAt)} ${source} observations`,
          'Scope: this watched pool only — not a whole-protocol TVL claim',
        ]),
      );
    } else if (pct <= -5) {
      signals.push(
        mk('TVL_DECREASE', pool, pool.project, type, pct <= -25 ? 'HOT' : 'DECLINING', [
          `Watched-pool TVL ${fmtUsd(before.tvlUsd)} → ${fmtUsd(pool.tvlUsd)} (${pct.toFixed(1)}%) between the ${fmtTime(baseline?.observedAt ?? null)} and ${fmtTime(observedAt)} ${source} observations`,
          'Scope: this watched pool only — not a whole-protocol TVL claim',
        ]),
      );
    }
    if (apyDelta >= 0.5) {
      signals.push(
        mk('APY_INCREASE', pool, pool.project, type, apyDelta >= 5 ? 'HOT' : 'GROWING', [
          `Source-reported APY ${before.apy.toFixed(2)}% → ${pool.apy.toFixed(2)}% (+${apyDelta.toFixed(2)} points) between the two ${source} observations`,
          'APY is percent, source-reported and variable — an observation, not a promise',
        ]),
      );
    } else if (apyDelta <= -0.5) {
      signals.push(
        mk('APY_DECREASE', pool, pool.project, type, apyDelta <= -5 ? 'HOT' : 'DECLINING', [
          `Source-reported APY ${before.apy.toFixed(2)}% → ${pool.apy.toFixed(2)}% (${apyDelta.toFixed(2)} points) between the two ${source} observations`,
          'APY is percent, source-reported and variable — an observation, not a promise',
        ]),
      );
    }
    /* Volume (v199) — the owner's Level 3 list watches volume
     * movement; the source carries 24h volume for DEX pools
     * (null elsewhere — absence never reads as zero flow). A
     * ±25% move with a $10k absolute floor mints a signal so
     * dust pools cannot shout. */
    const volBefore = typeof before.volumeUsd1d === 'number' ? before.volumeUsd1d : null;
    const volNow = typeof pool.volumeUsd1d === 'number' ? pool.volumeUsd1d : null;
    if (volBefore !== null && volNow !== null && volBefore > 0) {
      const volPct = ((volNow - volBefore) / volBefore) * 100;
      if (volPct >= 25 && volNow >= 10_000) {
        signals.push(
          mk('VOLUME_INCREASE', pool, pool.project, type, volPct >= 100 ? 'HOT' : 'GROWING', [
            `Source-reported 24h pool volume ${fmtUsd(volBefore)} → ${fmtUsd(volNow)} (+${volPct.toFixed(1)}%) between the two ${source} observations`,
            'Volume is source-reported pool activity — an observation of flow, not earnings',
          ]),
        );
      } else if (volPct <= -25 && volBefore >= 10_000) {
        signals.push(
          mk('VOLUME_DECREASE', pool, pool.project, type, volPct <= -50 ? 'HOT' : 'DECLINING', [
            `Source-reported 24h pool volume ${fmtUsd(volBefore)} → ${fmtUsd(volNow)} (${volPct.toFixed(1)}%) between the two ${source} observations`,
            'Volume is source-reported pool activity — an observation of flow, not earnings',
          ]),
        );
      }
    }
  }
  for (const before of baseline?.pools ?? []) {
    if (!current.some((p) => p.key === before.key)) {
      signals.push(
        mk('POOL_REMOVED', before, before.project, primaryTypeFor(before.project), 'DECLINING', [
          `This watched pool appeared in the ${fmtTime(baseline?.observedAt ?? null)} ${source} observation and is absent from the ${fmtTime(observedAt)} one`,
          'Absence from the watched top set is a signal to review, not proof the pool closed',
        ]),
      );
    }
  }
  /* Capital flow over watched pools, aggregated per protocol:
   * entering/exiting is stated for the watched set only, and a
   * migration between two protocols is never claimed from
   * aggregates alone — that stays a candidate interpretation
   * for the owner's review package. */
  const projects = new Set([...current.map((p) => p.project), ...(baseline?.pools ?? []).map((p) => p.project)]);
  for (const project of projects) {
    const nowSum = current.filter((p) => p.project === project).reduce((n, p) => n + p.tvlUsd, 0);
    const prevSum = (baseline?.pools ?? []).filter((p) => p.project === project).reduce((n, p) => n + p.tvlUsd, 0);
    if (prevSum <= 0 || nowSum <= 0) continue;
    const pct = ((nowSum - prevSum) / prevSum) * 100;
    if (Math.abs(pct) < 5) continue;
    signals.push(
      mk(
        'LARGE_CAPITAL_MOVEMENT',
        null,
        project,
        primaryTypeFor(project),
        Math.abs(pct) >= 25 ? 'HOT' : pct > 0 ? 'GROWING' : 'DECLINING',
        [
          `Capital ${pct > 0 ? 'entering' : 'leaving'} ${project}'s watched pools: aggregate watched TVL ${fmtUsd(prevSum)} → ${fmtUsd(nowSum)} (${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%) between the two ${source} observations`,
          'Aggregate of the watched pools only. A migration claim (A → B) is a candidate interpretation, never asserted from aggregates alone',
        ],
      ),
    );
  }

  /* Source scans — each mints its signals into the shared list
   * (in the original order) and returns its updated baseline
   * fragment; implementations live in money-radar-signals.ts. */
  const priceObs = await scanPriceSignals(baseline, observedAt, signals);
  const { protocolSlugs, newDexNames } = await scanProtocolDiscovery(baseline, observedAt, signals);
  const { governanceIds, newProposals } = await scanGovernanceSignals(baseline, signals);
  const dexVolumes = await scanDexVolumeSignals(baseline, observedAt, signals);
  const protocolFees = await scanProtocolFeeSignals(baseline, observedAt, signals);
  const stablecoinDrift = await scanStablecoinSignals(baseline, observedAt, signals);
  const perpFunding = await scanPerpFundingSignals(baseline, observedAt, signals);
  const pendleApy = await scanPendleSignals(baseline, observedAt, signals);

  /* Record the signals (deduped by id — a re-scan of the same
   * observation mints nothing twice). */
  const stored = loadSignals();
  const known = new Set(stored.map((s) => s.id));
  const freshSignals = signals.filter((s) => !known.has(s.id));
  if (freshSignals.length > 0) saveSignals([...freshSignals, ...stored]);

  /* Opportunity candidates: one per pool behind a NEW / GROWING /
   * HOT positive signal, in the owner's opportunity store, born
   * DISCOVERED / UNVERIFIED with the radar review state carried
   * on the record's radar block. No return figures — ever. */
  const opps = loadOpps();
  const oppIds = new Set(opps.map((r) => r.id));
  const qualifying = new Map<string, MoneySignal[]>();
  for (const s of freshSignals) {
    if (!s.poolKey) continue;
    if (s.signalType !== 'POOL_CREATION' && s.signalType !== 'TVL_INCREASE' && s.signalType !== 'APY_INCREASE' && s.signalType !== 'VOLUME_INCREASE') continue;
    qualifying.set(s.poolKey, [...(qualifying.get(s.poolKey) ?? []), s]);
  }
  let candidatesCreated = 0;
  let candidatesExisting = 0;
  const candidatePools: PoolObs[] = [];
  const newOpps: OppRecordLoose[] = [];
  for (const [key, sigs] of qualifying) {
    const pool = current.find((p) => p.key === key);
    if (!pool) continue;
    candidatePools.push(pool);
    const id = `opp-radar-${slug(pool.key)}`;
    if (oppIds.has(id)) {
      candidatesExisting += 1;
      continue;
    }
    oppIds.add(id);
    candidatesCreated += 1;
    /* Lending lane: type the candidate from the catalog map
     * (no row / excluded / D4-gated -> untyped, as before). */
    const typing = lendingTypingFor(pool.project);
    newOpps.push({
      id,
      title: `${pool.project} ${pool.symbol} pool (${pool.chain}) — Money Radar ${sigs[0].radarType}`,
      assetRef: { assetClassId: '', chain: pool.chain },
      networkRef: { networkId: '' },
      majorActivityId: typing.majorActivityId,
      typeId: typing.typeId,
      strategyId: typing.strategyId,
      source: 'worker-runtime:money-radar',
      verificationStatus: 'UNVERIFIED',
      pipelineState: 'DISCOVERED',
      protocolRef: { name: pool.project, source: 'DefiLlama Yields (yields.llama.fi/pools)' },
      returnSource: {
        description:
          'Pool yield is reported by the source and shown, source-labelled, on the yields surface — never copied into this record.',
        source: 'DefiLlama Yields',
      },
      radar: {
        type: sigs[0].radarType,
        asset: pool.symbol,
        boardState: 'READY_FOR_REVIEW',
        signalIds: sigs.map((s) => s.id),
        evidenceCount: sigs.reduce((n, s) => n + s.evidenceCount, 0),
        sourceCount: 1,
        supportStatus: 'OBSERVED',
        freshness,
      },
    });
  }
  if (newOpps.length > 0) {
    try {
      localStorage.setItem(OPP_KEY, JSON.stringify([...newOpps, ...opps]));
    } catch {
      candidatesCreated = 0;
    }
  }

  /* STAR dispatch: surface the findings to the Tribe as work
   * orders in the Bot Work Queue. Verification orders for the
   * candidate pools route to the Yield role; decline reviews to
   * Risk; capital-flow reviews to Analysis. Each order goes to
   * the principal currently holding that role assignment, or to
   * the UNASSIGNED POOL when nobody holds it. Open duplicates
   * are never re-created. */
  const dispatched: RadarDispatch[] = [];
  let tasks = loadTasks();
  const openTitles = new Set(
    tasks
      .filter((t) => !['COMPLETE', 'FAILED', 'CANCELED'].includes(t.state))
      .map((t) => t.title),
  );
  const dispatch = (title: string, role: string) => {
    if (dispatched.length >= MAX_DISPATCH_PER_SCAN || openTitles.has(title)) return;
    const principal = principalForRole(role);
    const next = createTask(tasks, { title, role, principal: principal?.id ?? null });
    if (next.length === tasks.length) return;
    tasks = next;
    openTitles.add(title);
    dispatched.push({ title, role, principalName: principal?.name ?? 'UNASSIGNED POOL' });
  };
  for (const pool of candidatePools) {
    dispatch(`Money Radar: verify ${pool.project} ${pool.symbol} (${pool.chain})`, 'Yield');
  }
  for (const s of freshSignals) {
    if (!s.poolKey) continue;
    if (s.signalType !== 'TVL_DECREASE' && s.signalType !== 'APY_DECREASE' && s.signalType !== 'POOL_REMOVED' && s.signalType !== 'VOLUME_DECREASE') continue;
    const pool = [...current, ...(baseline?.pools ?? [])].find((p) => p.key === s.poolKey);
    if (pool) dispatch(`Money Radar: risk review ${pool.project} ${pool.symbol} (${pool.chain})`, 'Risk');
  }
  for (const s of freshSignals) {
    if (s.signalType === 'LARGE_CAPITAL_MOVEMENT') {
      dispatch(`Money Radar: capital flow review ${s.protocol}`, 'Analysis');
    }
  }
  for (const s of freshSignals) {
    if ((s.signalType === 'PRICE_SURGE' || s.signalType === 'PRICE_DROP') && s.boardState === 'HOT') {
      dispatch(`Money Radar: price move review ${s.asset}`, 'Analysis');
    }
  }
  for (const s of freshSignals) {
    if (s.signalType === 'STABLECOIN_PEG_DRIFT' && s.boardState === 'HOT') {
      dispatch(`Money Radar: peg review ${s.asset} (${s.protocol})`, 'Risk');
    }
    if (s.signalType === 'PERP_FUNDING_EXTREME' && s.boardState === 'HOT') {
      dispatch(`Money Radar: crowded perp review ${s.asset}`, 'Analysis');
    }
  }
  for (const s of freshSignals) {
    if ((s.signalType === 'DEX_VOLUME_INCREASE' || s.signalType === 'DEX_VOLUME_DECREASE') && s.boardState === 'HOT') {
      dispatch(`Money Radar: DEX volume review ${s.entity}`, 'Analysis');
    }
  }
  for (const s of freshSignals) {
    if ((s.signalType === 'FEES_INCREASE' || s.signalType === 'FEES_DECREASE') && s.boardState === 'HOT') {
      dispatch(`Money Radar: protocol fees review ${s.entity}`, 'Analysis');
    }
  }
  if (newDexNames.length > 0) {
    dispatch(
      `Money Radar: classify + place new DEX candidate(s): ${newDexNames.slice(0, 4).join(', ')}${newDexNames.length > 4 ? ', …' : ''}`,
      'Research',
    );
  }
  for (const p of newProposals) {
    dispatch(`Money Radar: governance review ${p.spaceName} — ${p.title.slice(0, 48)}`, 'Analysis');
  }

  saveBaseline({ observedAt, source, status: obs.status, pools: current, prices: priceObs, protocolSlugs, governanceIds, dexVolumes, protocolFees, stablecoinDrift, perpFunding, pendleApy });
  recordScanHistory({
    kind: 'SCAN',
    at: observedAt,
    status: obs.status,
    source,
    poolsObserved: current.length,
    newSignals: freshSignals.length,
    totalSignals: loadSignals().length,
    candidatesCreated,
    candidatesExisting,
    dispatched: dispatched.length,
    reason: null,
    by: 'scan',
  });
  return {
    status: obs.status,
    source,
    fetchedAt: observedAt,
    poolsObserved: current.length,
    baselineWasEmpty: !baseline || baseline.pools.length === 0,
    signals: freshSignals,
    candidatesCreated,
    candidatesExisting,
    dispatched,
  };
}

/* RE-BASELINE (owner action, Dec 4, 2026 build; spec D-6):
 * record the current governed yields observation as the new
 * baseline WITHOUT minting signals — the next scan then diffs
 * against this observation. Owner only, and a reason is
 * required: the reason is recorded in the scan history with
 * actor 'owner'. The baseline is never silently re-based by
 * viewing a screen. A NO DATA observation re-bases nothing and
 * records the attempt with its outcome. */
export async function rebaselineRadar(
  reason: string,
): Promise<{ ok: boolean; message: string }> {
  const trimmed = reason.trim();
  if (!trimmed) return { ok: false, message: 'Not re-based: a reason is required.' };
  const obs = await fetchYields();
  if (!obs.value || obs.value.length === 0) {
    recordScanHistory({
      kind: 'REBASELINE',
      at: Date.now(),
      status: obs.status,
      source: obs.source,
      poolsObserved: 0,
      newSignals: 0,
      totalSignals: loadSignals().length,
      candidatesCreated: 0,
      candidatesExisting: 0,
      dispatched: 0,
      reason: `Re-baseline refused — ${obs.note || 'the yields feed answered with no pools.'} Owner reason was: ${trimmed}`,
      by: 'owner',
    });
    return {
      ok: false,
      message: `Not re-based: the yields feed answered ${obs.status} with no pools — the previous baseline stands.`,
    };
  }
  const observedAt = obs.fetchedAt ?? Date.now();
  const previous = loadBaseline();
  saveBaseline({
    observedAt,
    source: obs.source ?? 'DefiLlama Yields',
    status: obs.status,
    pools: obs.value.map((p: PoolYield) => ({
      key: poolKeyOf(p),
      project: p.project,
      symbol: p.symbol,
      chain: p.chain,
      tvlUsd: p.tvlUsd,
      apy: p.apy,
      volumeUsd1d: p.volumeUsd1d,
    })),
    prices: previous?.prices,
    protocolSlugs: previous?.protocolSlugs,
    governanceIds: previous?.governanceIds,
    dexVolumes: previous?.dexVolumes,
    protocolFees: previous?.protocolFees,
    stablecoinDrift: previous?.stablecoinDrift,
    perpFunding: previous?.perpFunding,
    pendleApy: previous?.pendleApy,
  });
  recordScanHistory({
    kind: 'REBASELINE',
    at: observedAt,
    status: obs.status,
    source: obs.source,
    poolsObserved: obs.value.length,
    newSignals: 0,
    totalSignals: loadSignals().length,
    candidatesCreated: 0,
    candidatesExisting: 0,
    dispatched: 0,
    reason: trimmed,
    by: 'owner',
  });
  return {
    ok: true,
    message: `Baseline re-based at ${fmtTime(observedAt)} from ${obs.source ?? 'DefiLlama Yields'} (${obs.value.length} watched pools). Reason recorded.`,
  };
}

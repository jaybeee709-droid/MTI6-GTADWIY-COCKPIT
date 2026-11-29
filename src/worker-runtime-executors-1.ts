/* Mission-registry slice 1 (split from worker-runtime.ts, v260) —
 * Phase 2 / Phase 3 / digest / Contract / Opportunity / Money Radar executors.
 * Registers into the shared EXECUTORS array from ./worker-runtime-core.
 * Read-only, evidence-based; adds no new public exports. */
import { EXECUTORS } from './worker-runtime-core';
import { fetchHistory, fetchYields, fmtUsd } from './live-data';
import { memorySummary } from './bot-memory';
import { recordContractCheck } from './contract-registry';
import { runMoneyRadarScan } from './money-radar';
import { PROXY_ACTIONS, PROXY_ENV_NAMES, PROXY_PROVIDERS } from './security-posture-data';
/* Phase 2 executors (v172) — the remaining live capabilities put
 * to work through the same governed paths the screens use. */
EXECUTORS.push(
  {
    id: 'yield-scan',
    label: 'YIELD SCAN',
    does: 'Fetches the governed DefiLlama yield observation for the watched projects and reports the largest pools with their source-reported APY.',
    run: async () => {
      const obs = await fetchYields();
      if (!obs.value || obs.value.length === 0) {
        throw new Error('The yield chain returned NO_DATA.');
      }
      const top = [...obs.value].sort((a, b) => b.tvlUsd - a.tvlUsd).slice(0, 3);
      const parts = top.map(
        (p) => `${p.project} ${p.symbol} (${p.chain}) APY ${p.apy.toFixed(2)}% · TVL ${fmtUsd(p.tvlUsd)}`,
      );
      return `${obs.value.length} watched pools · ${obs.source ?? 'DefiLlama'} · ${obs.status} · top by TVL: ${parts.join(' · ')} · APY is percent, source-reported, variable — not a promise`;
    },
  },
  {
    id: 'history-check',
    label: 'HISTORY CHECK',
    does: 'Fetches the governed 7-day BTC price history and computes the period move from the real series points.',
    run: async () => {
      const obs = await fetchHistory('BTC', '7d');
      if (!obs.value || obs.value.points.length < 2) {
        throw new Error('The history chain returned NO_DATA.');
      }
      const pts = obs.value.points;
      const first = pts[0].p;
      const last = pts[pts.length - 1].p;
      const move = ((last - first) / first) * 100;
      return `BTC 7d · ${pts.length} real series points · ${fmtUsd(first)} → ${fmtUsd(last)} (${move >= 0 ? '+' : ''}${move.toFixed(2)}% computed from the series) · ${obs.source ?? 'unknown source'} · ${obs.status}`;
    },
  },
  {
    id: 'geocode-check',
    label: 'GEOCODE CHECK',
    does: 'Resolves the Bronx through the gateway geocoding chain (Geoapify, then LocationIQ) and reports which provider answered with real coordinates.',
    run: async () => {
      const res = await fetch('/api/mti6', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'geo.geocode', payload: { q: 'Bronx, New York' } }),
      });
      const env = (await res.json().catch(() => null)) as
        | {
            ok?: boolean;
            data?: { results?: { label: string; lat: number; lon: number }[]; provider?: string };
            error?: { code?: string };
          }
        | null;
      if (!env?.ok) {
        const code = env?.error?.code ?? 'UPSTREAM_ERROR';
        throw new Error(
          code === 'AUTH_REQUIRED'
            ? 'Geocoding is NOT_CONFIGURED on the server (no provider key set yet).'
            : code === 'NOT_FOUND'
              ? 'The geocoding chain answered with no match for the Bronx query.'
              : `Geocoding query failed (${code}).`,
        );
      }
      const results = env.data?.results ?? [];
      const first = results[0];
      if (!first) throw new Error('The geocoding chain returned no results.');
      return `${env.data?.provider ?? 'geocoding chain'} answered · ${results.length} result(s) · first: ${first.label} @ ${first.lat.toFixed(4)}, ${first.lon.toFixed(4)} · pipeline live through the gateway`;
    },
  },
  {
    id: 'transit-check',
    label: 'TRANSIT CHECK',
    does: 'Queries live transit stops near the recorded Bronx reference point through the gateway (Transitland) and reports what answers.',
    run: async () => {
      const res = await fetch('/api/mti6', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'transit.stopsNear',
          payload: { lat: 40.8448, lon: -73.8648, radius: 1500, limit: 25 },
        }),
      });
      const env = (await res.json().catch(() => null)) as
        | { ok?: boolean; data?: { stops?: unknown[] }; error?: { code?: string } }
        | null;
      if (!env?.ok) {
        const code = env?.error?.code ?? 'UPSTREAM_ERROR';
        throw new Error(
          code === 'AUTH_REQUIRED' ? 'Transit is NOT_CONFIGURED on the server.' : `Transit query failed (${code}).`,
        );
      }
      const stops = Array.isArray(env.data?.stops) ? env.data.stops : [];
      const names: string[] = [];
      for (const raw of stops.slice(0, 3)) {
        const s = raw as Record<string, unknown>;
        const name = s.stop_name ?? s.name;
        if (typeof name === 'string' && name) names.push(name);
      }
      return `${stops.length} stops within 1500m of the Bronx reference point · Transitland via the gateway · first: ${names.join(' · ') || 'names not published'}`;
    },
  },
);

/* Phase 3 executors (v180) — the runtime reports on the
 * family's own governed stores: Bot Memory and the gateway
 * posture record. Both are pure reads over real in-app data. */
EXECUTORS.push(
  {
    id: 'memory-report',
    label: 'MEMORY REPORT',
    does: 'Summarizes Bot Memory from its own governed summary: active and retained counts, truth states, and stale records.',
    run: async () => {
      const s = memorySummary();
      const kinds = Object.entries(s.byKind)
        .filter(([, n]) => n > 0)
        .map(([k, n]) => `${k} ${n}`)
        .join(' · ');
      return `Bot Memory: ${s.total} active of ${s.totalRetained} retained · UNVERIFIED ${s.byTruthState.UNVERIFIED ?? 0} · REJECTED ${s.byTruthState.REJECTED ?? 0} · ${s.staleCount} stale · kinds: ${kinds || 'none yet'} · VERIFIED is never writable by this layer`;
    },
  },
  {
    id: 'posture-check',
    label: 'POSTURE CHECK',
    does: 'Reports the gateway posture from the generated posture record: the action allowlist, the providers, and the env names the proxy reads (names only, never values).',
    run: async () =>
      `Gateway posture (from the generated record): ${PROXY_ACTIONS.length} actions allowlisted (${PROXY_ACTIONS.join(', ')}) · ${PROXY_PROVIDERS.length} providers (${PROXY_PROVIDERS.join(', ')}) · ${PROXY_ENV_NAMES.length} env names read, values never in the client`,
  },
);

/* Phase 3 (v181) — the opportunity digest: what the pipeline
 * holds for the owner, by stage, with whatever sits at PREPARED
 * named. A pure read of the owner's opportunity store; the
 * pipeline ends at PREPARED and never executes. */
EXECUTORS.push({
  id: 'opportunity-digest',
  label: 'OPPORTUNITY DIGEST',
  does: 'Reads the owner\u2019s opportunity store and reports the pipeline by stage, naming anything at PREPARED awaiting the owner\u2019s decision.',
  run: async () => {
    let records: { title?: unknown; pipelineState?: unknown }[] = [];
    try {
      const raw = localStorage.getItem('mti6_opportunities_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) records = parsed;
    } catch {
      records = [];
    }
    if (records.length === 0) {
      return '0 opportunity records. The discovery feed is NOT_CONNECTED; opportunities are owner-recorded on the Opportunities screen. Nothing is at PREPARED, and nothing can be earned from an empty pipeline.';
    }
    const byStage = new Map<string, number>();
    const preparedTitles: string[] = [];
    for (const r of records) {
      const stage = typeof r.pipelineState === 'string' ? r.pipelineState : 'DISCOVERED';
      byStage.set(stage, (byStage.get(stage) ?? 0) + 1);
      if (stage === 'PREPARED' && typeof r.title === 'string') preparedTitles.push(r.title);
    }
    const stages = [...byStage.entries()].map(([s, n]) => `${s} ${n}`).join(' · ');
    return `${records.length} opportunity record(s) · ${stages} · ${preparedTitles.length} at PREPARED${preparedTitles.length ? `: ${preparedTitles.join(' · ')}` : ''} — PREPARED is the end of the line: acting on one is the owner's own step, outside the platform`;
  },
});

/* The Contract Intelligence edge (v184): a keyless Blockscout
 * REST v2 read of the owner-confirmed EIGEN token contract on
 * Ethereum — the same explorer check js/discovery-bots.js
 * performs for the candidate pipeline. Verification state is
 * EVIDENCE about the contract's source, never a truth promotion
 * and never execution authority: this reads, it cannot call. */
EXECUTORS.push({
  id: 'explorer-check',
  label: 'EXPLORER CHECK',
  does: 'Reads the EIGEN token contract (the owner-confirmed anchor) on Blockscout’s keyless API and reports its source-verification state as evidence.',
  run: async () => {
    const address = '0xec53bf9167f50cdeb3ae105f56099aaab9061f83';
    const res = await fetch(`https://eth.blockscout.com/api/v2/smart-contracts/${address}`, {
      headers: { accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`Blockscout answered HTTP ${res.status}`);
    const body = (await res.json()) as {
      is_verified?: boolean;
      name?: string;
      compiler_version?: string;
      implementations?: { address_hash?: string }[];
    };
    const impl = body.implementations?.[0]?.address_hash;
    recordContractCheck(
      'ethereum',
      address,
      'TOKEN',
      {
        name: typeof body.name === 'string' ? body.name : null,
        isVerified: body.is_verified === true,
        compilerVersion: typeof body.compiler_version === 'string' ? body.compiler_version : null,
        implementationAddress: impl ?? null,
        sourceUrl: `https://eth.blockscout.com/api/v2/smart-contracts/${address}`,
      },
      'explorer-check',
    );
    return `EIGEN token contract ${address} on Ethereum (owner-confirmed anchor) · Blockscout source verified: ${body.is_verified ? 'YES' : 'NO'} · contract name: ${body.name ?? 'not reported'} · compiler: ${body.compiler_version ?? 'not reported'} · proxy: ${impl ? `yes, implementation ${impl}` : 'no'} · recorded in the Contract Discovery Registry — explorer verification is evidence about source code, not a truth promotion; execution stays DISABLED`;
  },
});

/* Opportunity discovery (v189) — Fabric Priority 4, fed by the
 * owner-named source (DefiLlama Yields, Registry v1 Category I).
 * The scan reads the governed yields fetch and records NEW pools
 * as DISCOVERED candidates in the owner's opportunity store —
 * candidate isolation holds: records are born UNVERIFIED at
 * DISCOVERED, carry NO return/APY figures (forbidden in
 * opportunity records; the yield figure lives on the yields
 * surface with its source label), and move only through the
 * pipeline's own transitions toward PREPARED. Nothing here
 * approves, recommends, or executes. */
EXECUTORS.push({
  id: 'opportunity-scan',
  label: 'OPPORTUNITY SCAN',
  does: 'Scans the watched DefiLlama yield pools and records new ones as DISCOVERED opportunity candidates (UNVERIFIED, no return figures) in the opportunity store.',
  run: async () => {
    const obs = await fetchYields();
    if (!obs.value || obs.value.length === 0) {
      return `Opportunity scan: the yields source answered ${obs.status} with no pools — no candidates created. The discovery source is DefiLlama Yields via the governed fetch; an empty answer creates nothing.`;
    }
    const KEY = 'mti6_opportunities_v1';
    let records: Record<string, unknown>[] = [];
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) records = parsed as Record<string, unknown>[];
    } catch {
      records = [];
    }
    const slug = (s: string): string =>
      s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'pool';
    const existing = new Set(records.map((r) => String(r.id)));
    let created = 0;
    let already = 0;
    const fresh: Record<string, unknown>[] = [];
    for (const pool of obs.value) {
      const id = `opp-defillama-${slug(`${pool.project}-${pool.symbol}-${pool.chain}`)}`;
      if (existing.has(id)) {
        already += 1;
        continue;
      }
      if (created >= 8) continue;
      existing.add(id);
      created += 1;
      fresh.push({
        id,
        title: `${pool.project} ${pool.symbol} pool (${pool.chain})`,
        assetRef: { assetClassId: '', chain: pool.chain },
        networkRef: { networkId: '' },
        majorActivityId: '',
        typeId: '',
        strategyId: '',
        source: 'worker-runtime:opportunity-scan',
        verificationStatus: 'UNVERIFIED',
        pipelineState: 'DISCOVERED',
        protocolRef: { name: pool.project, source: 'DefiLlama Yields (yields.llama.fi/pools)' },
        returnSource: {
          description:
            'Pool yield is reported by the source and shown, source-labelled, on the yields surface — never copied into this record.',
          source: 'DefiLlama Yields',
        },
      });
    }
    if (fresh.length > 0) {
      try {
        localStorage.setItem(KEY, JSON.stringify([...fresh, ...records]));
      } catch {
        return `Opportunity scan: storage unavailable — ${fresh.length} candidate(s) identified but NOT recorded. Source status ${obs.status}.`;
      }
    }
    return `Opportunity scan via DefiLlama Yields (status ${obs.status}): ${obs.value.length} watched pools · ${created} new DISCOVERED candidate(s) recorded · ${already} already recorded. Candidates are UNVERIFIED, carry no return figures, and advance only through the pipeline's own gates — nothing is approved or executed.`;
  },
});

/* Money Radar (v193) — the Opportunity Intelligence layer
 * (owner spec 2026-11-24). The worker goes out to the governed
 * yields source, diffs the observation against the radar
 * baseline, records money-movement signals, generates
 * opportunity candidates, and dispatches the follow-up work to
 * the Tribe as role-routed queue orders — STAR surfaces, the
 * principals and their workers work the queue, Daniel reviews.
 * The radar observes and surfaces only; it moves no money. */
EXECUTORS.push({
  id: 'money-radar',
  label: 'MONEY RADAR',
  does: 'Fetches the governed yields observation, diffs it against the radar baseline, records money-movement signals (new pools, TVL/APY moves, capital entering/leaving watched pools), generates DISCOVERED opportunity candidates, and dispatches verification / risk / capital-flow work orders to the Tribe queue.',
  run: async () => {
    const r = await runMoneyRadarScan();
    if (r.poolsObserved === 0) {
      return `Money Radar: the yields source answered ${r.status} with no pools — no signals recorded, no candidates created, nothing dispatched. An empty answer creates nothing.`;
    }
    const board = new Map<string, number>();
    for (const s of r.signals) board.set(s.boardState, (board.get(s.boardState) ?? 0) + 1);
    const boardLine = [...board.entries()].map(([k, n]) => `${k} ${n}`).join(' · ') || 'no state changes';
    const top = r.signals
      .slice(0, 5)
      .map((s) => `${s.signalType} — ${s.entity} (${s.boardState}, evidence ${s.evidenceCount}, ${s.supportStatus})`)
      .join(' · ');
    const dispatchLine = r.dispatched.length
      ? r.dispatched.map((d) => `"${d.title}" → ${d.role} · ${d.principalName}`).join(' · ')
      : 'none (nothing new to work, or the orders are already open)';
    return [
      `Money Radar scan via ${r.source ?? 'DefiLlama Yields'} (${r.status}, ${r.poolsObserved} watched pools):`,
      r.baselineWasEmpty
        ? `baseline established — ${r.signals.length} first-observation signal(s) (${boardLine})`
        : `${r.signals.length} new signal(s) against the previous baseline (${boardLine})`,
      top ? `signals: ${top}` : 'no movement crossed the radar thresholds this scan',
      `opportunity candidates: ${r.candidatesCreated} new DISCOVERED candidate(s) recorded (${r.candidatesExisting} already recorded) — UNVERIFIED, no return figures, review state READY_FOR_REVIEW on the radar board`,
      `work dispatched to the Tribe: ${dispatchLine}`,
      'Radar law: World Engine says what exists, Money Radar says what is changing, STAR says what deserves attention — Daniel decides. Nothing was executed.',
    ].join(' · ');
  },
});

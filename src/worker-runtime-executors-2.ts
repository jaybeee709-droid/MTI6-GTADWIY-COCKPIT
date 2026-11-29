/* Mission-registry slice 2 (split from worker-runtime.ts, v260) —
 * D6 dry-run / Build spec / DEX discovery / auto-placement / Approval /
 * Archive Replay / Swap Desk / Bot coverage executors.
 * Registers into the shared EXECUTORS array from ./worker-runtime-core.
 * Read-only, evidence-based; adds no new public exports. */
import { CONTINUOUS_DISCOVERY_ROTATION, EXECUTORS } from './worker-runtime-core';
import { fetchProtocolIndex, fetchSwapQuote, fmtUsd, rawFromHuman } from './live-data';
import { swappableBySymbol, swapDeskSummary } from './swap-desk';
import { classifyCategory, dexCoverage, DEX_CHECKLIST, type DexCandidate } from './classification';
import {
  addRelationshipCandidates,
  loadDexCandidates,
  loadRelationshipCandidates,
  upsertDexCandidates,
  type RelationshipCandidate,
} from './dex-registry';
import { loadBridgeCandidates, upsertBridgeCandidates, type BridgeCandidate } from './bridge-registry';
import {
  loadPoolCandidates,
  loadVaultCandidates,
  upsertPoolCandidates,
  upsertVaultCandidates,
  type PlacementCandidate,
} from './pool-vault-registry';
import { approvalPackageText, buildApprovalPackage, saveApprovalPackage } from './approval-packages';
import { replayArchive, replaySummaryText, saveReplaySummary } from './archive-replay';
import { memorySummary } from './bot-memory';
import { checkContractOnExplorer, loadContractEntries, recordContractCheck } from './contract-registry';
import { CATALOGUED_CONTRACTS } from './contract-catalog';
import { assetUniverse, assetUniverseSummary } from './asset-universe';
import { loadRawArchive } from './raw-archive';
import { alertCounts, loadAngelStore } from './angel-security';
import { runDryRunCycle } from './executor';
import { PROXY_ACTIONS, PROXY_ENV_NAMES, PROXY_PROVIDERS } from './security-posture-data';
import { addBuildEvidence, loadBuildQueue, verifyBuildItem } from './build-queue';
/* D6 dry-run (v242) — the executor's paper-trade evaluation as
 * a runtime executor, so STAR ("run the dry-run"), the Bot Work
 * Queue (RUN), and auto-dispatch can run it like any other
 * check. It evaluates the strongest radar candidate against the
 * paper's gates and records what WOULD have happened. DRY_RUN
 * only: it prepares nothing, signs nothing, moves nothing. */
EXECUTORS.push({
  id: 'dry-run',
  label: 'DRY-RUN',
  does: 'Evaluates the strongest Money Radar candidate against the D6 paper gates (Base only, $10/trade, $25/day, one open position, 20% loss stop) and records what would have happened — WOULD_TRADE or WOULD_SKIP with the rule that fired. Dry-run only: nothing is prepared, signed, or moved.',
  run: async () => {
    const run = await runDryRunCycle();
    const d = run.decisions[0];
    if (!d) return `Dry-run ${run.id}: ${run.note}`;
    return `Dry-run ${run.id}: ${d.decision} — ${d.fromSymbol} $${d.amountUsd} → ${d.toSymbol} on Base (${d.ruleFired}). ${d.reason} ${run.note}`;
  },
});

/* Build spec (v243) — the BUILDER track's verification run: it
 * re-verifies every PREPARED build-queue item against the live
 * platform state and records each verdict as evidence on the
 * item. Research/spec/verification only — it writes no code and
 * runs no build. When a feature lands, the same check flips. */
EXECUTORS.push({
  id: 'build-spec',
  label: 'BUILD SPEC',
  does: 'Re-verifies every PREPARED build-queue item against the live platform state (radar strip, rotation membership, STAR task creation, gateway actions) and records each verdict as evidence on the item. Research/spec/verification only — it writes no code and runs no build.',
  run: async () => {
    const items = loadBuildQueue().filter((b) => b.status === 'PREPARED');
    if (items.length === 0)
      return 'Build spec: the Build Queue holds no PREPARED items — nothing to verify.';
    const lines: string[] = [];
    for (const item of items) {
      const verdict = await verifyBuildItem(item, { rotation: CONTINUOUS_DISCOVERY_ROTATION });
      addBuildEvidence(loadBuildQueue(), item.id, {
        checked: 'build-spec verification run',
        finding: verdict,
        source: 'worker-runtime build-spec executor',
      });
      lines.push(`${item.title}: ${verdict}`);
    }
    return `Build spec verified ${items.length} PREPARED item(s) — verdicts recorded as evidence on each item. ${lines.join(' · ')}`;
  },
});

/* DEX discovery + classification (v190) — the auto-placement
 * pipeline's first working slice. The scan reads the governed
 * DefiLlama protocol index, classifies every entry through the
 * deterministic category map (src/classification.ts), places
 * DEX-class entries into the DEX Registry as CANDIDATES, and
 * derives relationship candidates (deployed_on, has_native_token)
 * into their own candidate store. Candidates only: nothing is
 * approved, merged, or written canonical — the gate decides. */
EXECUTORS.push({
  id: 'dex-scan',
  label: 'DEX SCAN',
  does: 'Classifies the DefiLlama protocol index, places DEX-class entries into the DEX Registry as candidates, and derives deployed_on / native-token relationship candidates.',
  run: async () => {
    const obs = await fetchProtocolIndex();
    if (!obs.value || obs.value.length === 0) {
      return `DEX scan: the DefiLlama protocol index answered ${obs.status} with no entries — nothing classified, nothing placed.`;
    }
    const now = Date.now();
    const dexFresh: DexCandidate[] = [];
    const relFresh: RelationshipCandidate[] = [];
    let classified = 0;
    let dexClassTotal = 0;
    let partOfCount = 0;
    const nameBySlug = new Map(obs.value.map((e) => [e.slug, e.name]));
    /* Placement deepened (v205): EVERY DEX-class entry the
     * index carries is placed — the owner's goal is complete
     * DEX coverage, and the registry cap (3,000) sits above the
     * measured class (2,405). Relationship derivation stays
     * bounded to the first 200 placed (the source's TVL-ranked
     * head): the shared relationship store is finite, and the
     * bound is stated in the evidence, never silent. */
    const REL_DERIVE_CAP = 200;
    for (const entry of obs.value) {
      const { cls, subclass } = classifyCategory(entry.category);
      classified += 1;
      if (cls !== 'DEX') continue;
      dexClassTotal += 1;
      dexFresh.push({
        id: entry.slug,
        name: entry.name,
        cls: 'DEX',
        subclass,
        chains: entry.chains,
        url: entry.url,
        github: entry.github,
        tokenSymbol: entry.symbol,
        tokenAddress: entry.tokenAddress,
        description: entry.description,
        audits: entry.audits,
        auditLinks: entry.auditLinks,
        parentSlug: entry.parentSlug,
        source: 'DefiLlama Protocols',
        status: 'CANDIDATE',
        truthState: 'UNVERIFIED',
        discoveredAt: now,
        updatedAt: now,
      });
      if (dexFresh.length <= REL_DERIVE_CAP) {
        for (const chain of entry.chains) {
          relFresh.push({
            id: `${entry.slug}|deployed_on|${chain}`,
            from: entry.name,
            relation: 'deployed_on',
            to: chain,
            source: 'DefiLlama Protocols',
            status: 'CANDIDATE',
            at: now,
          });
        }
        if (entry.symbol) {
          relFresh.push({
            id: `${entry.slug}|has_native_token|${entry.symbol}`,
            from: entry.name,
            relation: 'has_native_token',
            to: entry.symbol,
            source: 'DefiLlama Protocols',
            status: 'CANDIDATE',
            at: now,
          });
        }
        if (entry.parentSlug) {
          relFresh.push({
            id: `${entry.slug}|part_of|${entry.parentSlug}`,
            from: entry.name,
            relation: 'part_of',
            to: nameBySlug.get(entry.parentSlug) ?? entry.parentSlug,
            source: 'DefiLlama Protocols',
            status: 'CANDIDATE',
            at: now,
          });
          partOfCount += 1;
        }
      }
    }
    const dexRes = upsertDexCandidates(dexFresh);
    const relRes = addRelationshipCandidates(relFresh);
    const covered = dexFresh.reduce((acc, c) => acc + dexCoverage(c).length, 0);
    const avgCoverage = dexFresh.length > 0 ? (covered / dexFresh.length).toFixed(1) : '0';
    return `DEX scan via DefiLlama Protocols (status ${obs.status}): ${classified} protocols classified · ${dexClassTotal} DEX-class found, all ${dexFresh.length} placed as candidates (${dexRes.created} new, ${dexRes.updated} refreshed; registry holds ${dexRes.total}) · relationship candidates derived for the first ${Math.min(dexFresh.length, REL_DERIVE_CAP)} placed (bounded store; ${relRes.created} new, store holds ${relRes.total}; ${partOfCount} part_of among them) · average checklist evidence ${avgCoverage}/${DEX_CHECKLIST.length} dimensions per DEX — the rest read ABSENT, never guessed. All candidates UNVERIFIED; only the owner's gate promotes.`;
  },
});

/* Auto-placement slice 2 (v200): BRIDGE-class placement, the
 * DEX scan's sibling. A bridge's placement evidence is its
 * chain span, carried by the same relationship store. */
EXECUTORS.push({
  id: 'bridge-scan',
  label: 'BRIDGE SCAN',
  does: 'Classifies the DefiLlama protocol index, places BRIDGE-class entries into the Bridge Registry as candidates, and derives their deployed_on / native-token relationship candidates.',
  run: async () => {
    const obs = await fetchProtocolIndex();
    if (!obs.value || obs.value.length === 0) {
      return `Bridge scan: the DefiLlama protocol index answered ${obs.status} with no entries — nothing classified, nothing placed.`;
    }
    const now = Date.now();
    const bridgeFresh: BridgeCandidate[] = [];
    const relFresh: RelationshipCandidate[] = [];
    let classified = 0;
    let bridgeClassTotal = 0;
    const REL_DERIVE_CAP = 200;
    for (const entry of obs.value) {
      const { cls, subclass } = classifyCategory(entry.category);
      classified += 1;
      if (cls !== 'BRIDGE') continue;
      bridgeClassTotal += 1;
      bridgeFresh.push({
        id: entry.slug,
        name: entry.name,
        cls: 'BRIDGE',
        subclass,
        chains: entry.chains,
        url: entry.url,
        github: entry.github,
        tokenSymbol: entry.symbol,
        tokenAddress: entry.tokenAddress,
        source: 'DefiLlama Protocols',
        status: 'CANDIDATE',
        truthState: 'UNVERIFIED',
        discoveredAt: now,
        updatedAt: now,
      });
      if (bridgeFresh.length <= REL_DERIVE_CAP) {
        for (const chain of entry.chains) {
          relFresh.push({
            id: `${entry.slug}|deployed_on|${chain}`,
            from: entry.name,
            relation: 'deployed_on',
            to: chain,
            source: 'DefiLlama Protocols',
            status: 'CANDIDATE',
            at: now,
          });
        }
        if (entry.symbol) {
          relFresh.push({
            id: `${entry.slug}|has_native_token|${entry.symbol}`,
            from: entry.name,
            relation: 'has_native_token',
            to: entry.symbol,
            source: 'DefiLlama Protocols',
            status: 'CANDIDATE',
            at: now,
          });
        }
      }
    }
    const bridgeRes = upsertBridgeCandidates(bridgeFresh);
    const relRes = addRelationshipCandidates(relFresh);
    const spans = bridgeFresh.reduce((acc, c) => acc + c.chains.length, 0);
    const avgSpan = bridgeFresh.length > 0 ? (spans / bridgeFresh.length).toFixed(1) : '0';
    return `Bridge scan via DefiLlama Protocols (status ${obs.status}): ${classified} protocols classified · ${bridgeClassTotal} BRIDGE-class found, all ${bridgeFresh.length} placed as candidates (${bridgeRes.created} new, ${bridgeRes.updated} refreshed; registry holds ${bridgeRes.total}) · average chain span ${avgSpan} chains per bridge · relationship candidates derived for the first ${Math.min(bridgeFresh.length, REL_DERIVE_CAP)} placed (bounded store; ${relRes.created} new, store holds ${relRes.total}). All candidates UNVERIFIED; only the owner's gate promotes.`;
  },
});

/* Auto-placement slice 3 (v201): POOL + VAULT placement — the
 * remaining measured classes from the v190 classification run
 * (POOL 80 · VAULT 23). One scan, two stores; the stores never
 * mix. The large PROTOCOL mass stays gate-side by design —
 * placement slices cover the classes with placement evidence. */
EXECUTORS.push({
  id: 'pool-vault-scan',
  label: 'POOL + VAULT SCAN',
  does: 'Classifies the DefiLlama protocol index, places POOL-class entries into the Pool Registry and VAULT-class entries into the Vault Registry as candidates, with relationship candidates.',
  run: async () => {
    const obs = await fetchProtocolIndex();
    if (!obs.value || obs.value.length === 0) {
      return `Pool + vault scan: the DefiLlama protocol index answered ${obs.status} with no entries — nothing classified, nothing placed.`;
    }
    const now = Date.now();
    const poolFresh: PlacementCandidate[] = [];
    const vaultFresh: PlacementCandidate[] = [];
    const relFresh: RelationshipCandidate[] = [];
    let classified = 0;
    let poolTotal = 0;
    let vaultTotal = 0;
    for (const entry of obs.value) {
      const { cls, subclass } = classifyCategory(entry.category);
      classified += 1;
      if (cls !== 'POOL' && cls !== 'VAULT') continue;
      if (cls === 'POOL') {
        poolTotal += 1;
      } else {
        vaultTotal += 1;
      }
      const candidate: PlacementCandidate = {
        id: entry.slug,
        name: entry.name,
        cls,
        subclass,
        chains: entry.chains,
        url: entry.url,
        github: entry.github,
        tokenSymbol: entry.symbol,
        tokenAddress: entry.tokenAddress,
        source: 'DefiLlama Protocols',
        status: 'CANDIDATE',
        truthState: 'UNVERIFIED',
        discoveredAt: now,
        updatedAt: now,
      };
      (cls === 'POOL' ? poolFresh : vaultFresh).push(candidate);
      for (const chain of entry.chains) {
        relFresh.push({
          id: `${entry.slug}|deployed_on|${chain}`,
          from: entry.name,
          relation: 'deployed_on',
          to: chain,
          source: 'DefiLlama Protocols',
          status: 'CANDIDATE',
          at: now,
        });
      }
      if (entry.symbol) {
        relFresh.push({
          id: `${entry.slug}|has_native_token|${entry.symbol}`,
          from: entry.name,
          relation: 'has_native_token',
          to: entry.symbol,
          source: 'DefiLlama Protocols',
          status: 'CANDIDATE',
          at: now,
        });
      }
    }
    const poolRes = upsertPoolCandidates(poolFresh);
    const vaultRes = upsertVaultCandidates(vaultFresh);
    const relRes = addRelationshipCandidates(relFresh);
    return `Pool + vault scan via DefiLlama Protocols (status ${obs.status}): ${classified} protocols classified · POOL-class ${poolTotal} found, ${poolFresh.length} placed (${poolRes.created} new; registry holds ${poolRes.total}) · VAULT-class ${vaultTotal} found, ${vaultFresh.length} placed (${vaultRes.created} new; registry holds ${vaultRes.total}) · ${relRes.created} new relationship candidates (store holds ${relRes.total}). All candidates UNVERIFIED; only the owner's gate promotes.`;
  },
});

/* Approval Package (v203) — the placement pipeline's review
 * step: assemble everything placed into one package for
 * Daniel's review at the gate. Assembling is paperwork, not
 * promotion — the executor writes only the package snapshot. */
EXECUTORS.push({
  id: 'approval-package',
  label: 'APPROVAL PACKAGE',
  does: "Assembles every placed candidate (DEX / Bridge / Pool / Vault registries + relationship candidates) into one approval package for Daniel's review. Promotes nothing; the gate is Daniel's alone.",
  run: async () => {
    const pkg = buildApprovalPackage();
    saveApprovalPackage(pkg);
    return approvalPackageText(pkg);
  },
});

/* Archive Replay (v204) — re-derive from the Raw Archive's
 * excerpts alone: no network, no canonical writes. */
EXECUTORS.push({
  id: 'archive-replay',
  label: 'ARCHIVE REPLAY',
  does: 'Replays the Raw Archive: counts what the excerpts can re-prove and re-derives protocol classifications from the archived protocol-index excerpts alone. No network; writes nothing canonical.',
  run: async () => {
    const summary = replayArchive();
    saveReplaySummary(summary);
    return replaySummaryText(summary);
  },
});

/* Swap Desk quote check (v210) — the execution track's first
 * executor: a live reference quote through the desk's governed
 * aggregator chain. Preparation evidence only — a quote is
 * not a trade; nothing is signed, sent, or settled. */
EXECUTORS.push({
  id: 'quote-check',
  label: 'QUOTE CHECK',
  does: 'Fetches live reference DEX quotes through the Swap Desk quote chains — 100 USDC → WETH on Ethereum (Paraswap → KyberSwap Aggregator → CoW Swap) and 25 USDC → WETH on Base (Paraswap → KyberSwap Aggregator) — and reports the amounts with their source and status. Preparation evidence only — nothing is signed, sent, or traded.',
  run: async () => {
    const from = swappableBySymbol('USDC');
    const to = swappableBySymbol('WETH');
    if (!from || !to) return 'Swap Desk token list unavailable — USDC/WETH are not in the catalogued swappable set.';
    const raw = rawFromHuman('100', from.decimals);
    if (!raw) return 'Reference amount failed validation — nothing quoted.';
    const obs = await fetchSwapQuote(from, to, raw);
    if (!obs.value) {
      return `Quote chain answered NO_DATA (${obs.status}) — Paraswap, KyberSwap and CoW Swap all failed to answer. Nothing quoted, nothing prepared.`;
    }
    let baseLine = ' Base leg: not quoted this run.';
    const bFrom = swappableBySymbol('USDC', 'base');
    const bTo = swappableBySymbol('WETH', 'base');
    if (bFrom && bTo) {
      const bRaw = rawFromHuman('25', bFrom.decimals);
      if (bRaw) {
        const bObs = await fetchSwapQuote(bFrom, bTo, bRaw, undefined, 'base');
        baseLine = bObs.value
          ? ` Base leg live (${bObs.status}, source ${bObs.source ?? 'unknown'}): 25 USDC → ${bObs.value.toAmount} WETH on Base.`
          : ` Base leg answered NO_DATA (${bObs.status}) this run.`;
      }
    }
    return `Live quote (${obs.status}, source ${obs.source ?? 'unknown'}): 100 USDC → ${obs.value.toAmount} WETH${obs.value.gasCostUsd !== null ? ` · estimated gas ${fmtUsd(obs.value.gasCostUsd)}` : ''}.${baseLine} Preparation evidence only — a quote is not a trade; nothing signed, nothing sent.`;
  },
});

/* Bot coverage expansion (v192) — the owner's direction: the
 * bots get in anywhere they can help — every registry, store,
 * and surface — building the platform up and keeping it updated
 * and secure, inside the same law (candidates only, evidence
 * only, execution disabled). Four coverage executors: the asset
 * universe audit, freshness assignment across stores, the
 * security sweep, and catalogue maintenance re-checks. */

EXECUTORS.push({
  id: 'universe-check',
  label: 'UNIVERSE CHECK',
  does: 'Audits the tiered Asset Universe: tier coverage, verified-contract joins, and the CONTRACT UNKNOWN symbols standing as open discovery tasks.',
  run: async () => {
    const s = assetUniverseSummary();
    const unknown = assetUniverse()
      .filter((a) => !a.contract)
      .map((a) => a.symbol);
    return `Asset Universe audit: ${s.total} candidate assets across Tiers 1–10 · ${s.withContract} with verified contract evidence · ${s.awaitingContract} CONTRACT UNKNOWN (open discovery tasks: ${unknown.slice(0, 14).join(', ')}${unknown.length > 14 ? ', …' : ''}). Contracts attach only through the verified catalogue — no symbol gets an address by guessing.`;
  },
});

EXECUTORS.push({
  id: 'freshness-check',
  label: 'FRESHNESS CHECK',
  does: 'Assigns freshness states (CURRENT / AGING / STALE / UNKNOWN) across the candidate stores from their own timestamps — never guessed.',
  run: async () => {
    const now = Date.now();
    const stateOf = (ts: number | null): string => {
      if (ts === null) return 'UNKNOWN (no records)';
      const ageH = (now - ts) / 3_600_000;
      if (ageH < 24) return `CURRENT (newest ${ageH.toFixed(1)}h old)`;
      if (ageH < 168) return `AGING (newest ${(ageH / 24).toFixed(1)}d old)`;
      return `STALE (newest ${(ageH / 24).toFixed(1)}d old)`;
    };
    const dex = loadDexCandidates();
    const bridges = loadBridgeCandidates();
    const poolsReg = loadPoolCandidates();
    const vaultsReg = loadVaultCandidates();
    const rels = loadRelationshipCandidates();
    const contracts = loadContractEntries();
    const archive = loadRawArchive();
    const mem = memorySummary();
    const newest = (xs: number[]): number | null => (xs.length ? Math.max(...xs) : null);
    return [
      `Freshness assignment (thresholds: <24h CURRENT · <7d AGING · else STALE):`,
      `DEX Registry (${dex.length}): ${stateOf(newest(dex.map((d) => d.updatedAt)))}`,
      `Bridge Registry (${bridges.length}): ${stateOf(newest(bridges.map((b) => b.updatedAt)))}`,
      `Pool Registry (${poolsReg.length}): ${stateOf(newest(poolsReg.map((p) => p.updatedAt)))}`,
      `Vault Registry (${vaultsReg.length}): ${stateOf(newest(vaultsReg.map((v) => v.updatedAt)))}`,
      `Relationship candidates (${rels.length}): ${stateOf(newest(rels.map((r) => r.at)))}`,
      `Contract Registry (${contracts.length}): ${stateOf(newest(contracts.map((c) => c.checkedAt)))}`,
      `Raw Archive (${archive.length}): ${stateOf(newest(archive.map((a) => a.at)))}`,
      `Bot Memory (${mem.total} active): ${mem.staleCount} past their review dates`,
    ].join(' · ');
  },
});

EXECUTORS.push({
  id: 'security-sweep',
  label: 'SECURITY SWEEP',
  does: 'Sweeps the platform’s security posture: gateway allowlist, angel alerts by state, and the execution boundary (no opportunity record may sit past PREPARED).',
  run: async () => {
    const store = loadAngelStore();
    const counts = alertCounts(store.alerts);
    const active = store.alerts.filter((a) => a.state === 'ACTIVE' || a.state === 'CONFIRMED').length;
    let oppLine = 'opportunity store unreadable';
    try {
      const raw = localStorage.getItem('mti6_opportunities_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(parsed) ? (parsed as { pipelineState?: string }[]) : [];
      const past = list.filter((r) => {
        const order = ['DISCOVERED', 'IDENTIFIED', 'DATA_VERIFIED', 'RISK_ANALYZED', 'DEPENDENCIES_CHECKED', 'FRESHNESS_CHECKED', 'SIMULATED', 'RANKED', 'RECOMMENDED', 'PREPARED'];
        const i = order.indexOf(String(r.pipelineState));
        return i < 0 || i > order.indexOf('PREPARED');
      }).length;
      oppLine = `${list.length} opportunity record(s), ${past} past PREPARED (must be 0)`;
    } catch {
      /* oppLine stays honest */
    }
    const desk = swapDeskSummary();
    const deskLine = `Swap Desk: ${desk.prepared} prepared · ${desk.approved} owner-approved · ${desk.handedOff} handed off — every handoff gated by a live Honeypot.is check; MTI6 signs nothing and broadcasts nothing`;
    return `Security sweep: gateway allowlist ${PROXY_ACTIONS.length} actions · ${PROXY_PROVIDERS.length} providers · ${PROXY_ENV_NAMES.length} env names (values never read) · Angel Security: ${store.alerts.length} alert(s), ${active} confirmed/active (by state: ${Object.entries(counts).filter(([, n]) => n > 0).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}) · execution boundary: ${oppLine} · ${deskLine}.`;
  },
});

EXECUTORS.push({
  id: 'catalog-check',
  label: 'CATALOGUE CHECK',
  does: 'Re-checks the least-recently-checked catalogued contracts against Blockscout (4 per run) and records the fresh evidence — catalogue maintenance, drift surfaces as evidence.',
  run: async () => {
    const entries = loadContractEntries();
    const lastByKey = new Map(entries.map((e) => [`${e.network}:${e.address}`, e.checkedAt]));
    const ordered = [...CATALOGUED_CONTRACTS].sort(
      (a, b) => (lastByKey.get(`${a.network}:${a.address}`) ?? 0) - (lastByKey.get(`${b.network}:${b.address}`) ?? 0),
    );
    const slice = ordered.slice(0, 4);
    const lines: string[] = [];
    for (const c of slice) {
      try {
        const result = await checkContractOnExplorer(c.network, c.address);
        recordContractCheck(c.network, c.address, c.role, result, 'catalog-check');
        lines.push(
          `${c.symbol}: live name ${result.name ?? 'not reported'} · source verified ${result.isVerified ? 'YES' : 'NO — DRIFT vs catalogue'}`,
        );
      } catch (err) {
        lines.push(`${c.symbol}: check failed (${err instanceof Error ? err.message : 'unknown'}) — recorded nothing`);
      }
    }
    return `Catalogue check (rotation, ${slice.length} of ${CATALOGUED_CONTRACTS.length}): ${lines.join(' · ')}. Fresh evidence recorded in the Contract Discovery Registry; a NO on verified is drift evidence for the owner, never an automatic edit.`;
  },
});

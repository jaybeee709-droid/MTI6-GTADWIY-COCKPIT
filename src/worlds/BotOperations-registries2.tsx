/* Registries2Section — JSX section moved verbatim from BotOperations.tsx (v263 split).
 * Receives the whole operations state as `ops` and destructures only
 * the names this section references. No JSX, wording, or behaviour change. */
import type { BotOpsState } from './BotOperations-core';
import { SPACE_BG } from './CryptoWorld';
import { MEMORY_KINDS, memorySummary } from '../bot-memory';
import { DEX_CHECKLIST, dexCoverage } from '../classification';
import { loadDexCandidates, loadRelationshipCandidates } from '../dex-registry';
import { loadBridgeCandidates } from '../bridge-registry';
import { loadPoolCandidates, loadVaultCandidates } from '../pool-vault-registry';
import { loadApprovalPackage } from '../approval-packages';
import { ASSET_FAMILIES_NOT_SYMBOLS, assetUniverse, assetUniverseSummary } from '../asset-universe';

export function Registries2Section({ ops }: { ops: BotOpsState }) {
  const { pkgBusy, doPackageRun } = ops;
  return (
    <>
      {/* DEX REGISTRY + RELATIONSHIP CANDIDATES (v190) — the
          auto-placement pipeline: classification places DEX-class
          discoveries here as CANDIDATES (src/classification.ts,
          src/dex-registry.ts); relationships are candidates too.
          Nothing here is canonical or verified. */}
      {(() => {
        const dexes = loadDexCandidates();
        const rels = loadRelationshipCandidates();
        const chainSet = new Set<string>();
        for (const d of dexes) for (const c of d.chains) chainSet.add(c);
        const avgCov =
          dexes.length > 0
            ? (dexes.reduce((a, d) => a + dexCoverage(d).length, 0) / dexes.length).toFixed(1)
            : '0';
        return (
          <div className="mt-4 rounded-2xl border border-white/10 bg-[#0A0A0A] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#8B5CFF]">DEX REGISTRY · AUTO-PLACEMENT CANDIDATES</span>
              <span className="font-mono text-[10px] text-white">
                {dexes.length} DEX · {rels.length} RELATIONSHIPS · {chainSet.size} CHAINS
              </span>
            </div>
            {dexes.length === 0 ? (
              <p className="mt-2 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                NO DEX CANDIDATES YET. RUN THE DEX SCAN (RUNTIME PANEL ABOVE OR ASK STAR) — IT
                CLASSIFIES THE DEFILLAMA PROTOCOL INDEX AND PLACES EVERY DEX-CLASS ENTRY HERE AS
                AN UNVERIFIED CANDIDATE WITH ITS RELATIONSHIP CANDIDATES.
              </p>
            ) : (
              <div className="mt-2 space-y-1.5">
                <p className="font-mono text-[10px] text-[#B8B8B8]">
                  CHECKLIST EVIDENCE AVERAGES {avgCov}/{DEX_CHECKLIST.length} DIMENSIONS PER DEX —
                  ONLY WHAT EACH RECORD'S OWN EVIDENCE CARRIES; THE REST READ ABSENT.
                </p>
                {dexes.slice(0, 10).map((d) => (
                  <p key={d.id} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    <span className="text-white">{d.name}</span> · {d.subclass} ·{' '}
                    {d.chains.length} chain(s) · token {d.tokenSymbol ?? '—'} · evidence{' '}
                    {dexCoverage(d).length}/{DEX_CHECKLIST.length} · {d.source}
                  </p>
                ))}
                {rels.slice(0, 5).map((r) => (
                  <p key={r.id} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    REL · {r.from} —{r.relation}→ {r.to} · CANDIDATE
                  </p>
                ))}
              </div>
            )}
            <p className="mt-2 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              STAR CREATES CANDIDATES, NEVER TRUTH. PLACEMENT FOLLOWS THE UNIVERSAL CLASS MATRIX;
              PROMOTION BELONGS TO THE OWNER'S GATE ALONE. EXECUTION STAYS DISABLED.
            </p>
          </div>
        );
      })()}

      {/* BRIDGE REGISTRY (v200) — auto-placement slice 2:
          BRIDGE-class candidates with their chain spans. Same
          law as the DEX Registry: candidates, never truth. */}
      {(() => {
        const bridges = loadBridgeCandidates();
        const bChains = new Set<string>();
        for (const b of bridges) for (const c of b.chains) bChains.add(c);
        return (
          <div className="mt-4 rounded-2xl border border-white/10 bg-[#0A0A0A] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#8B5CFF]">BRIDGE REGISTRY · AUTO-PLACEMENT CANDIDATES</span>
              <span className="font-mono text-[10px] text-white">
                {bridges.length} BRIDGES · {bChains.size} CHAINS SPANNED
              </span>
            </div>
            {bridges.length === 0 ? (
              <p className="mt-2 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                NO BRIDGE CANDIDATES YET. RUN THE BRIDGE SCAN (RUNTIME PANEL ABOVE OR ASK STAR) —
                IT CLASSIFIES THE DEFILLAMA PROTOCOL INDEX AND PLACES EVERY BRIDGE-CLASS ENTRY
                HERE AS AN UNVERIFIED CANDIDATE WITH ITS CHAIN SPAN.
              </p>
            ) : (
              <div className="mt-2 space-y-1.5">
                {bridges.slice(0, 10).map((b) => (
                  <p key={b.id} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    <span className="text-white">{b.name}</span> · {b.subclass} · spans{' '}
                    {b.chains.length} chain(s) · token {b.tokenSymbol ?? '—'} · {b.source}
                  </p>
                ))}
              </div>
            )}
            <p className="mt-2 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              STAR CREATES CANDIDATES, NEVER TRUTH. PROMOTION BELONGS TO THE OWNER'S GATE ALONE.
              EXECUTION STAYS DISABLED.
            </p>
          </div>
        );
      })()}

      {/* POOL + VAULT REGISTRIES (v201) — auto-placement slice 3:
          two stores, never mixed; candidates, never truth. */}
      {(() => {
        const pools = loadPoolCandidates();
        const vaults = loadVaultCandidates();
        return (
          <div className="mt-4 rounded-2xl border border-white/10 bg-[#0A0A0A] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#8B5CFF]">POOL + VAULT REGISTRIES · AUTO-PLACEMENT CANDIDATES</span>
              <span className="font-mono text-[10px] text-white">
                {pools.length} POOLS · {vaults.length} VAULTS
              </span>
            </div>
            {pools.length === 0 && vaults.length === 0 ? (
              <p className="mt-2 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                NO POOL OR VAULT CANDIDATES YET. RUN THE POOL + VAULT SCAN (RUNTIME PANEL ABOVE OR
                ASK STAR) — IT CLASSIFIES THE DEFILLAMA PROTOCOL INDEX AND PLACES POOL-CLASS AND
                VAULT-CLASS ENTRIES INTO THEIR OWN REGISTRIES AS UNVERIFIED CANDIDATES.
              </p>
            ) : (
              <div className="mt-2 space-y-1.5">
                {pools.slice(0, 6).map((c) => (
                  <p key={c.id} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    POOL · <span className="text-white">{c.name}</span> · {c.subclass} ·{' '}
                    {c.chains.length} chain(s) · token {c.tokenSymbol ?? '—'} · {c.source}
                  </p>
                ))}
                {vaults.slice(0, 6).map((c) => (
                  <p key={c.id} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    VAULT · <span className="text-white">{c.name}</span> · {c.subclass} ·{' '}
                    {c.chains.length} chain(s) · token {c.tokenSymbol ?? '—'} · {c.source}
                  </p>
                ))}
              </div>
            )}
            <p className="mt-2 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              STAR CREATES CANDIDATES, NEVER TRUTH. PROMOTION BELONGS TO THE OWNER'S GATE ALONE.
              EXECUTION STAYS DISABLED.
            </p>
          </div>
        );
      })()}

      {/* APPROVAL PACKAGE (v203) — the placement pipeline's
          review step: everything placed, assembled for Daniel's
          review. Generating it promotes nothing. */}
      {(() => {
        const pkg = loadApprovalPackage();
        return (
          <div className="mt-4 rounded-2xl border border-white/10 bg-[#0A0A0A] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#8B5CFF]">APPROVAL PACKAGE · FOR DANIEL'S REVIEW</span>
              <span className="font-mono text-[10px] text-white">
                {pkg ? `${pkg.totalCandidates} CANDIDATES · ${pkg.relationshipCount} RELATIONSHIPS` : 'NOT GENERATED'}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void doPackageRun()}
                disabled={pkgBusy}
                className="flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50"
              >
                {pkgBusy ? 'ASSEMBLING…' : '▶ GENERATE APPROVAL PACKAGE'}
              </button>
              <span className="font-mono text-[9px] text-[#B8B8B8]">
                {pkg
                  ? `LATEST PACKAGE: ${new Date(pkg.generatedAt).toLocaleString()}`
                  : 'NO PACKAGE YET — GENERATE ONE AFTER THE PLACEMENT SCANS HAVE RUN.'}
              </span>
            </div>
            {pkg && (
              <div className="mt-2 space-y-1.5">
                {pkg.sections.map((s) => (
                  <p key={s.registry} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    <span className="text-white">{s.registry}</span> · {s.count} candidate(s) ·{' '}
                    {s.chainsCovered} chain(s)
                    {s.bySubclass.length > 0
                      ? ` · ${s.bySubclass.map((b) => `${b.subclass} ${b.count}`).join(', ')}`
                      : ''}
                    {s.candidates.length > 0
                      ? ` · first: ${s.candidates.slice(0, 4).map((c) => c.name).join(', ')}${s.count > 4 ? ', …' : ''}`
                      : ''}
                  </p>
                ))}
              </div>
            )}
            <p className="mt-2 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              A PACKAGE IS PAPERWORK FOR THE GATE, NOT A DECISION. EVERY CANDIDATE IN IT IS
              UNVERIFIED; ONLY DANIEL'S REVIEW MOVES A CANDIDATE TOWARD CANONICAL.
            </p>
          </div>
        );
      })()}

      {/* ASSET UNIVERSE (v191) — the owner's tiered seed universe:
          curated candidates, NOT an ingested coin list. Contract
          evidence attaches only from the verified catalogue;
          the rest read CONTRACT UNKNOWN — discovery tasks. */}
      {(() => {
        const s = assetUniverseSummary();
        const assets = assetUniverse();
        return (
          <div className="mt-4 rounded-2xl border border-white/10 bg-[#0A0A0A] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#8B5CFF]">ASSET UNIVERSE · TIERED CANDIDATES</span>
              <span className="font-mono text-[10px] text-white">
                {s.total} ASSETS · {s.withContract} WITH VERIFIED CONTRACT · {s.awaitingContract} AWAITING
              </span>
            </div>
            <div className="mt-2 space-y-1.5">
              {s.tierCounts.map((t) => (
                <p key={`${t.tier}-${t.family}`} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                  TIER {t.tier} · {t.family} · {t.count} SYMBOLS
                </p>
              ))}
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                WITH CONTRACT EVIDENCE:{' '}
                {assets
                  .filter((a) => a.contract)
                  .map((a) => a.symbol)
                  .join(', ')}
              </p>
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                FAMILIES, NOT SYMBOLS: {ASSET_FAMILIES_NOT_SYMBOLS.join(' · ')}
              </p>
            </div>
            <p className="mt-2 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              THE UNIVERSE IS A CURATED CANDIDATE SET, NOT AN INGESTED LIST OF EVERY LISTED COIN.
              CONTRACTS ATTACH ONLY FROM THE VERIFIED CATALOGUE (2+ INDEPENDENT SOURCES); A SYMBOL
              WITHOUT ONE READS CONTRACT UNKNOWN AND BECOMES A DISCOVERY TASK — NEVER A GUESS.
            </p>
          </div>
        );
      })()}

      {/* BOT MEMORY (v165) — the controlled memory layer, ported
          from the v102 package at the owner's word. Read-only
          summary derivation (src/bot-memory.ts, mirroring the
          canonical js/bot-memory.js): the engine ships EMPTY — no
          seeding, no automatic capture, no producers wired — so
          the honest state at zero records is what renders. */}
      {(() => {
        const mem = memorySummary();
        return (
          <div className="rounded-xl border border-white/10 p-4 space-y-3" style={SPACE_BG}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#8B5CFF]">BOT MEMORY — CONTROLLED MEMORY LAYER</span>
              <span className="font-mono text-[10px] text-[#B8B8B8]">
                RECORDS: {mem.total} ACTIVE · {mem.totalRetained} RETAINED
              </span>
            </div>
            {mem.total === 0 && mem.totalRetained === 0 ? (
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                THE MEMORY IS EMPTY — NOTHING HAS BEEN RECORDED INTO IT. IT SHIPS EMPTY BY DESIGN:
                NO SEEDING, NO AUTOMATIC CAPTURE. RECORDS ENTER ONLY THROUGH GOVERNED WRITES WITH
                PROVENANCE, AND NOTHING HAS WRITTEN YET.
              </p>
            ) : (
              <div className="space-y-1.5">
                <p className="font-mono text-[10px] text-[#B8B8B8]">
                  BY KIND: {MEMORY_KINDS.map((k) => `${k} ${mem.byKind[k] ?? 0}`).join(' · ')}
                </p>
                <p className="font-mono text-[10px] text-[#B8B8B8]">
                  TRUTH (ACTIVE ONLY): UNVERIFIED {mem.byTruthState.UNVERIFIED ?? 0} · REJECTED{' '}
                  {mem.byTruthState.REJECTED ?? 0} · STALE (DERIVED) {mem.staleCount} · SUPERSEDED{' '}
                  {mem.supersededCount} · DELETED TOMBSTONES {mem.deletedCount}
                </p>
                {mem.recent.map((r) => (
                  <p key={r.id} className="font-mono text-[10px] text-white">
                    · [{r.kind}] {r.subject} — {r.summary} ({r.truthState})
                  </p>
                ))}
              </div>
            )}
            <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              CONTROLLED MEMORY, NOT REMEMBER-EVERYTHING-FOREVER: EVERY RECORD CARRIES PROVENANCE
              AND A TRUTH STATE IT KEEPS FOR LIFE; VERIFIED CANNOT BE WRITTEN BY THIS LAYER AT ALL;
              CORRECTIONS SUPERSEDE WITH THE ORIGINAL PRESERVED; DELETION IS AN OWNER ACT THAT
              LEAVES A TOMBSTONE WITH ITS REASON. SECRET-SHAPED KEYS ARE REFUSED AT THE WRITE PATH.
            </p>
          </div>
        );
      })()}
    </>
  );
}

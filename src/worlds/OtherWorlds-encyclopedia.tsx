// Split from src/worlds/OtherWorlds.tsx (v266): EncyclopediaWorld (canonical taxonomy) — move-only, no behaviour change.
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Monitor,
  Search,
} from 'lucide-react';
import {
  CANONICAL_60,
  ENCYCLOPEDIA_COUNTS,
  ENCYCLOPEDIA_FAMILIES,
  ENCYCLOPEDIA_INDEX,
} from '../encyclopedia-data';
import {
  ENTITY_COUNTS,
  ENTITY_UNIVERSE,
} from '../entity-data';
import {
  BATCH_C_COUNT,
  BATCH_C_SAMPLES,
  BATCH_C_SHA256,
} from '../batch-c-data';
import {
  SUBACTION_B_COUNT,
  SUBACTION_B_PARENT_ACTIONS,
  SUBACTION_B_SAMPLES,
  SUBACTION_B_SHA256,
} from '../subaction-b-data';

/* ============================================================================
 * 3. EncyclopediaWorld — the canonical taxonomy, surfaced (v136,
 * 2026-11-23, owner: "do all" on the 60-backbone audit). The records
 * below are generated mechanically from the frozen canonical data
 * files (src/encyclopedia-data.ts) — nothing retyped, nothing
 * invented. All 2,784 records are UNVERIFIED (TAXONOMY_IMPORTED is
 * an import status, not verification). The Action level holds the
 * 1,014 Batch C records (owner freeze Option A, imported
 * 2026-11-24); Sub-Action Option B earning-core holds 944
 * scaffold-grade records under 472 actions (imported 2026-12-12).
 * ============================================================================ */
const DRILL_LEVELS: { label: string; count: number; note: string }[] = [
  { label: 'Family', count: ENCYCLOPEDIA_COUNTS.families, note: 'BATCH A · IMPORTED' },
  { label: 'Major Activity', count: ENCYCLOPEDIA_COUNTS.majors, note: 'THE CANONICAL 60 BACKBONE' },
  { label: 'Type', count: ENCYCLOPEDIA_COUNTS.types, note: 'BATCH B · IMPORTED' },
  { label: 'Strategy', count: ENCYCLOPEDIA_COUNTS.strategies, note: 'BATCH B · IMPORTED' },
  { label: 'Action', count: ENCYCLOPEDIA_COUNTS.actions, note: 'BATCH C · IMPORTED' },
  { label: 'Sub-Action', count: ENCYCLOPEDIA_COUNTS.subActions, note: 'OPTION B EARNING-CORE · IMPORTED' },
];

const LEVEL_LABEL: Record<string, string> = {
  FAMILY: 'FAMILY',
  MAJOR_ACTIVITY: 'MAJOR ACTIVITY',
  TYPE: 'TYPE',
  STRATEGY: 'STRATEGY',
  ACTION: 'ACTION',
  SUB_ACTION: 'SUB-ACTION',
};

const ENTITY_REGISTRY_LABEL: Record<string, string> = {
  chains: 'NETWORKS',
  assets: 'ASSETS',
  protocols: 'PROTOCOLS',
};

export const EncyclopediaWorld: React.FC = () => {
  const [backboneQuery, setBackboneQuery] = useState('');
  const [indexQuery, setIndexQuery] = useState('');
  const [entityQuery, setEntityQuery] = useState('');
  const [expandedMajor, setExpandedMajor] = useState<string | null>(null);

  const familyTitle = useMemo(() => {
    const map = new Map<string, string>();
    for (const f of ENCYCLOPEDIA_FAMILIES) map.set(f.id, f.title);
    return map;
  }, []);
  const entryTitle = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of ENCYCLOPEDIA_INDEX) map.set(e.id, e.title);
    return map;
  }, []);

  const backboneGroups = useMemo(() => {
    const q = backboneQuery.trim().toLowerCase();
    const groups = new Map<string, typeof CANONICAL_60>();
    for (const m of CANONICAL_60) {
      if (
        q &&
        !m.title.toLowerCase().includes(q) &&
        !(familyTitle.get(m.family) ?? '').toLowerCase().includes(q)
      ) {
        continue;
      }
      const list = groups.get(m.family) ?? [];
      list.push(m);
      groups.set(m.family, list);
    }
    return [...groups.entries()];
  }, [backboneQuery, familyTitle]);
  const backboneShown = backboneGroups.reduce((n, [, list]) => n + list.length, 0);

  const indexMatches = useMemo(() => {
    const q = indexQuery.trim().toLowerCase();
    if (!q) return [];
    return ENCYCLOPEDIA_INDEX.filter((e) => e.title.toLowerCase().includes(q)).slice(0, 50);
  }, [indexQuery]);

  // Drill-down (v139): Batch B records hang beneath the backbone by
  // their recorded parentRef — Types under a major, Strategies under
  // a Type or directly under a major. All links come from the frozen
  // data (the generator asserted 0 unresolved parents).
  const childrenOf = useMemo(() => {
    const map = new Map<string, typeof ENCYCLOPEDIA_INDEX>();
    for (const e of ENCYCLOPEDIA_INDEX) {
      if (!e.parent) continue;
      const list = map.get(e.parent) ?? [];
      list.push(e);
      map.set(e.parent, list);
    }
    return map;
  }, []);
  const majorChildren = useMemo(() => {
    const map = new Map<string, { types: typeof ENCYCLOPEDIA_INDEX; directStrategies: typeof ENCYCLOPEDIA_INDEX; strategyTotal: number }>();
    for (const m of CANONICAL_60) {
      const kids = childrenOf.get(m.id) ?? [];
      const types = kids.filter((k) => k.level === 'TYPE');
      const directStrategies = kids.filter((k) => k.level === 'STRATEGY');
      let strategyTotal = directStrategies.length;
      for (const t of types) {
        strategyTotal += (childrenOf.get(t.id) ?? []).filter((k) => k.level === 'STRATEGY').length;
      }
      map.set(m.id, { types, directStrategies, strategyTotal });
    }
    return map;
  }, [childrenOf]);

  const entityGroups = useMemo(() => {
    const q = entityQuery.trim().toLowerCase();
    const groups = new Map<string, typeof ENTITY_UNIVERSE>();
    for (const e of ENTITY_UNIVERSE) {
      if (q && !e.title.toLowerCase().includes(q) && !(e.symbol ?? '').toLowerCase().includes(q)) {
        continue;
      }
      const list = groups.get(e.registry) ?? [];
      list.push(e);
      groups.set(e.registry, list);
    }
    return [...groups.entries()];
  }, [entityQuery]);
  const entitiesShown = entityGroups.reduce((n, [, list]) => n + list.length, 0);

  return (
    <div className="space-y-5 text-white">
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CFF]/15 text-[#8B5CFF] border border-[#8B5CFF]/35">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Encyclopedia · Platform Brain</h2>
            <p className="text-xs text-[#B8B8B8]">
              6-Layer Taxonomy Drilldown (Family → Major Activity → Type → Strategy → Action → Sub-Action) &amp; World Engine Graph
            </p>
            <p className="text-xs text-[#B8B8B8] mt-0.5">
              {ENCYCLOPEDIA_COUNTS.total} canonical records, read from the frozen taxonomy data —
              all UNVERIFIED. TAXONOMY_IMPORTED is an import status, not external verification.
            </p>
          </div>
        </div>
      </div>

      {/* 6-Level Structure — real recorded counts per level */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DRILL_LEVELS.map((lvl) => (
          <div key={lvl.label} className="rounded-2xl border border-white/10 bg-[#101010] p-4">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#00B7FF]">{lvl.label}</div>
            <p className="font-mono text-2xl font-bold text-white">{lvl.count}</p>
            <p className="mt-1 text-[11px] font-mono text-[#B8B8B8]">{lvl.note}</p>
          </div>
        ))}
      </div>

      {/* BATCH C — the Action layer (owner freeze Option A,
          2026-11-24), IMPORTED into the canonical index above:
          the counts now total 2,784 with Sub-Action Option B imported.
          The frozen artifact and its provenance stay on record. */}
      <div className="space-y-3 rounded-2xl border border-white/10 bg-[#101010] p-5">
        <div>
          <h3 className="text-sm font-semibold">BATCH C — ACTION LAYER · IMPORTED</h3>
          <p className="mt-0.5 font-mono text-[10px] text-[#B8B8B8]">
            OWNER FREEZE: OPTION A (FULL) · {BATCH_C_COUNT} ACTION RECORDS UNDER THE 404 STRATEGIES ·
            ARTIFACT SHA-256 {BATCH_C_SHA256.slice(0, 16)}… · ALL UNVERIFIED
          </p>
        </div>
        <p className="text-xs leading-relaxed text-[#B8B8B8]">
          Each strategy decomposes by lifecycle — Initiate and Monitor &amp; Adjust for all 404, plus
          Exit &amp; Settle for the 206 position-bearing ones — generated mechanically from the frozen
          Batch B definitions (Batch B untouched), gate-passed, frozen as an artifact, and imported
          into the canonical index on 2026-11-24. They are searchable in the full index below.
          Sample:
        </p>
        <div className="grid grid-cols-1 gap-1.5 md:grid-cols-2">
          {BATCH_C_SAMPLES.map((s) => (
            <p key={s.title} className="font-mono text-[10px] text-[#B8B8B8]">
              <span className="text-white">{s.title}</span> · under {s.strategy}
            </p>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-white/10 bg-[#101010] p-5">
        <div>
          <h3 className="text-sm font-semibold">SUB-ACTION — OPTION B EARNING-CORE · IMPORTED</h3>
          <p className="mt-0.5 font-mono text-[10px] text-[#B8B8B8]">
            OWNER AUTHORIZED 2026-12-12 · {SUBACTION_B_COUNT} SCAFFOLD-GRADE RECORDS UNDER {SUBACTION_B_PARENT_ACTIONS} ACTIONS ·
            ARTIFACT SHA-256 {SUBACTION_B_SHA256.slice(0, 16)}… · ALL UNVERIFIED/PENDING
          </p>
        </div>
        <p className="text-xs leading-relaxed text-[#B8B8B8]">
          Liquidity, yield farming, staking/restaking, lending/credit and trading-terminal actions each
          carry two governed preparation/evidence steps. No return, APY or execution fields; owner signs
          any real action. Sample:
        </p>
        <div className="grid grid-cols-1 gap-1.5 md:grid-cols-2">
          {SUBACTION_B_SAMPLES.map((s) => (
            <p key={s.title} className="font-mono text-[10px] text-[#B8B8B8]">
              <span className="text-white">{s.title}</span> · under {s.action}
            </p>
          ))}
        </div>
      </div>

      {/* THE 60 BACKBONE — the Canonical 60 Major Activities, grouped
          by their recorded primary family. */}
      <div className="space-y-4 rounded-2xl border border-[#00B7FF]/25 bg-[#101010] p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-sm font-semibold">THE 60 BACKBONE — CANONICAL MAJOR ACTIVITIES</h3>
            <p className="mt-0.5 font-mono text-[10px] text-[#B8B8B8]">
              {backboneShown} OF 60 SHOWN · GROUPED BY PRIMARY FAMILY · EVERY RECORD UNVERIFIED
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#B8B8B8]" />
            <input
              type="text"
              value={backboneQuery}
              onChange={(e) => setBackboneQuery(e.target.value)}
              placeholder="Filter the 60 backbone..."
              className="w-full rounded-lg border border-white/15 bg-[#050505] py-1.5 pl-8 pr-3 text-xs text-white placeholder-[#B8B8B8]/60 focus:border-[#00B7FF] focus:outline-none"
            />
          </div>
        </div>
        {backboneGroups.length === 0 && (
          <p className="font-mono text-[11px] text-[#B8B8B8]">NO BACKBONE RECORD MATCHES THAT FILTER.</p>
        )}
        {backboneGroups.map(([familyId, majors]) => (
          <div key={familyId} className="space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#00B7FF]">
              <span className="font-semibold">{(familyTitle.get(familyId) ?? familyId).toUpperCase()}</span>
              <span className="text-[#B8B8B8]">· {majors.length}</span>
            </div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {majors.map((m) => (
                <div key={m.id} className="space-y-1.5 rounded-lg border border-white/10 bg-[#151515] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-white">{m.title}</span>
                    <span className="shrink-0 rounded border border-white/15 bg-[#050505] px-1.5 py-0.5 font-mono text-[9px] text-[#B8B8B8]">
                      UNVERIFIED
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#B8B8B8]">{m.definition}</p>
                  <p className="font-mono text-[9px] text-[#B8B8B8]">WORKSPACE (RECORDED): {m.workspace}</p>
                  {(() => {
                    const kids = majorChildren.get(m.id);
                    if (!kids || (kids.types.length === 0 && kids.directStrategies.length === 0)) {
                      return (
                        <p className="font-mono text-[9px] text-[#B8B8B8]">
                          TYPES: 0 · STRATEGIES: 0 — NO BATCH B RECORDS UNDER THIS ACTIVITY
                        </p>
                      );
                    }
                    const isOpen = expandedMajor === m.id;
                    return (
                      <>
                        <button
                          type="button"
                          onClick={() => setExpandedMajor(isOpen ? null : m.id)}
                          aria-expanded={isOpen}
                          className="flex min-h-[44px] w-full items-center justify-between rounded border border-[#00B7FF]/40 bg-[#050505] px-2 font-mono text-[9px] text-white"
                        >
                          <span>
                            TYPES: {kids.types.length} · STRATEGIES: {kids.strategyTotal}
                          </span>
                          <span className="text-[#00B7FF]">{isOpen ? 'HIDE' : 'DRILL DOWN'}</span>
                        </button>
                        {isOpen && (
                          <div className="max-h-64 space-y-2 overflow-y-auto rounded border border-white/10 bg-[#050505] p-2">
                            {kids.types.map((t) => {
                              const tStrategies = (childrenOf.get(t.id) ?? []).filter(
                                (k) => k.level === 'STRATEGY',
                              );
                              return (
                                <div key={t.id} className="space-y-1">
                                  <p className="font-mono text-[10px] text-white">
                                    <span className="text-[#00B7FF]">TYPE</span> · {t.title}
                                  </p>
                                  {tStrategies.map((s) => (
                                    <p key={s.id} className="pl-3 font-mono text-[10px] text-[#B8B8B8]">
                                      <span className="text-[#8B5CFF]">STRATEGY</span> · {s.title}
                                    </p>
                                  ))}
                                </div>
                              );
                            })}
                            {kids.directStrategies.length > 0 && (
                              <div className="space-y-1">
                                <p className="font-mono text-[10px] text-[#00B7FF]">
                                  STRATEGIES RECORDED DIRECTLY UNDER THIS ACTIVITY
                                </p>
                                {kids.directStrategies.map((s) => (
                                  <p key={s.id} className="pl-3 font-mono text-[10px] text-[#B8B8B8]">
                                    <span className="text-[#8B5CFF]">STRATEGY</span> · {s.title}
                                  </p>
                                ))}
                              </div>
                            )}
                            <p className="font-mono text-[8px] text-[#B8B8B8]">
                              ALL RECORDS UNVERIFIED · ACTION LEVEL BELOW THIS: 0 RECORDS EXIST
                            </p>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* FULL INDEX — search across all canonical records */}
      <div className="space-y-3 rounded-2xl border border-white/10 bg-[#101010] p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-sm font-semibold">FULL INDEX — {ENCYCLOPEDIA_COUNTS.total} RECORDS</h3>
            <p className="mt-0.5 font-mono text-[10px] text-[#B8B8B8]">
              FAMILIES · MAJOR ACTIVITIES · TYPES · STRATEGIES · ACTIONS — SEARCH BY NAME
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#B8B8B8]" />
            <input
              type="text"
              value={indexQuery}
              onChange={(e) => setIndexQuery(e.target.value)}
              placeholder={`Search all ${ENCYCLOPEDIA_COUNTS.total} records...`}
              className="w-full rounded-lg border border-white/15 bg-[#050505] py-1.5 pl-8 pr-3 text-xs text-white placeholder-[#B8B8B8]/60 focus:border-[#00B7FF] focus:outline-none"
            />
          </div>
        </div>
        {indexQuery.trim() === '' ? (
          <p className="font-mono text-[11px] text-[#B8B8B8]">
            TYPE TO SEARCH — RESULTS SHOW THE RECORD&apos;S LEVEL AND ITS RECORDED PARENT.
          </p>
        ) : indexMatches.length === 0 ? (
          <p className="font-mono text-[11px] text-[#B8B8B8]">NO RECORD MATCHES THAT SEARCH.</p>
        ) : (
          <div className="space-y-1.5">
            {indexMatches.map((e) => (
              <div
                key={e.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2"
              >
                <span className="text-xs font-semibold text-white">{e.title}</span>
                <span className="flex items-center gap-2 font-mono text-[9px] text-[#B8B8B8]">
                  <span className="rounded border border-white/15 bg-[#050505] px-1.5 py-0.5">
                    {LEVEL_LABEL[e.level] ?? e.level}
                  </span>
                  {e.parent && <span>UNDER: {(entryTitle.get(e.parent) ?? e.parent).toUpperCase()}</span>}
                  <span>UNVERIFIED</span>
                </span>
              </div>
            ))}
            <p className="font-mono text-[9px] text-[#B8B8B8]">SHOWING UP TO 50 MATCHES.</p>
          </div>
        )}
      </div>

      {/* KNOWLEDGE GAPS (v144) — the gap surface the Copilot CW-0
          audit called for (§63): computed live from the canonical
          data in this app, never hand-listed. A gap is shown as a
          gap — nothing here fills, invents or authorizes anything;
          closing a data gap is a separate owner freeze decision. */}
      <div className="space-y-3 rounded-2xl border border-[#FFB020]/30 bg-[#101010] p-5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-[#FFB020]" />
          <h3 className="text-sm font-semibold">KNOWLEDGE GAPS — COMPUTED FROM THE CANONICAL DATA</h3>
        </div>
        {(() => {
          const zeroStrategyMajors = CANONICAL_60.filter(
            (m) => (majorChildren.get(m.id)?.strategyTotal ?? 0) === 0,
          );
          const familiesWithoutMajors = ENCYCLOPEDIA_FAMILIES.filter(
            (f) => !CANONICAL_60.some((m) => m.family === f.id),
          );
          const protocolsNoActivities = ENTITY_UNIVERSE.filter(
            (e) => e.registry === 'protocols' && (e.activityRefs?.length ?? 0) === 0,
          );
          return (
            <div className="space-y-2 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
              <p>
                MAJORS WITH ZERO STRATEGIES RECORDED: {zeroStrategyMajors.length}
                {zeroStrategyMajors.length > 0 &&
                  ` — ${zeroStrategyMajors
                    .map((m) => `${m.title} (${majorChildren.get(m.id)?.types.length ?? 0} TYPES, 0 STRATEGIES)`)
                    .join(' · ')}`}
              </p>
              <p>
                FAMILIES WITH NO CANONICAL-60 MAJOR: {familiesWithoutMajors.length}
                {familiesWithoutMajors.length > 0 &&
                  ` — ${familiesWithoutMajors.map((f) => f.title).join(' · ')}`}
              </p>
              <p>
                PROTOCOLS WITH NO RECORDED BACKBONE ACTIVITIES: {protocolsNoActivities.length}
                {protocolsNoActivities.length > 0 &&
                  ` — ${protocolsNoActivities.map((e) => e.title).join(' · ')} (RECORDED AS EMPTY IN THE
                FROZEN BATCHES — INTENTIONAL IN THE SOURCE DATA)`}
              </p>
              <p>
                ACTION LEVEL: {ENCYCLOPEDIA_COUNTS.actions} RECORDS · SUB-ACTION LEVEL:{' '}
                {ENCYCLOPEDIA_COUNTS.subActions} RECORDS — BATCH C FROZEN/IMPORTED 2026-11-24;
                SUB-ACTION OPTION B EARNING-CORE FROZEN/IMPORTED 2026-12-12.
              </p>
              <p className="text-white/60">
                GAPS ARE SURFACED, NEVER FILLED. NOTHING IN THIS PANEL AUTHORIZES NEW RECORDS.
              </p>
            </div>
          );
        })()}
      </div>

      {/* ENTITY UNIVERSE — the 50 canonical entities (owner-frozen
          Batches 1 + 2 + Batch 3), generated from the frozen entity files.
          Identity fields are exactly what the frozen records carry;
          every entity is UNVERIFIED. */}
      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#101010] p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-sm font-semibold">ENTITY UNIVERSE — {ENTITY_COUNTS.total} CANONICAL ENTITIES</h3>
            <p className="mt-0.5 font-mono text-[10px] text-[#B8B8B8]">
              {entitiesShown} OF {ENTITY_COUNTS.total} SHOWN · NETWORKS {ENTITY_COUNTS.chains} · ASSETS{' '}
              {ENTITY_COUNTS.assets} · PROTOCOLS {ENTITY_COUNTS.protocols} · ALL UNVERIFIED
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#B8B8B8]" />
            <input
              type="text"
              value={entityQuery}
              onChange={(e) => setEntityQuery(e.target.value)}
              placeholder="Filter entities..."
              className="w-full rounded-lg border border-white/15 bg-[#050505] py-1.5 pl-8 pr-3 text-xs text-white placeholder-[#B8B8B8]/60 focus:border-[#00B7FF] focus:outline-none"
            />
          </div>
        </div>
        {entityGroups.length === 0 && (
          <p className="font-mono text-[11px] text-[#B8B8B8]">NO ENTITY MATCHES THAT FILTER.</p>
        )}
        {entityGroups.map(([registry, entities]) => (
          <div key={registry} className="space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#00B7FF]">
              <span className="font-semibold">{ENTITY_REGISTRY_LABEL[registry] ?? registry.toUpperCase()}</span>
              <span className="text-[#B8B8B8]">· {entities.length}</span>
            </div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {entities.map((e) => (
                <div key={e.id} className="space-y-1.5 rounded-lg border border-white/10 bg-[#151515] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-white">
                      {e.title}
                      {e.formerName && (
                        <span className="ml-1.5 font-mono text-[9px] font-normal text-[#B8B8B8]">
                          FORMERLY {e.formerName.toUpperCase()}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 rounded border border-white/15 bg-[#050505] px-1.5 py-0.5 font-mono text-[9px] text-[#B8B8B8]">
                      UNVERIFIED
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#B8B8B8]">{e.definition}</p>
                  <p className="font-mono text-[9px] text-[#B8B8B8]">
                    {e.symbol && <>SYMBOL (RECORDED): {e.symbol} · </>}
                    {typeof e.chainId === 'number' && <>CHAIN ID (RECORDED): {e.chainId} · </>}
                    {e.activityRefs && <>BACKBONE ACTIVITIES LINKED: {e.activityRefs.length} · </>}
                    {e.networkRefs && <>NETWORKS LINKED: {e.networkRefs.length} · </>}
                    SOURCE BATCH: {e.batch.toUpperCase()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          THE ENTITY UNIVERSE STAYS CONTINUOUSLY EXPANDABLE THROUGH THE GOVERNED PIPELINE
          (CANDIDATE → OWNER FREEZE → IMPORT). DISCOVERY IS NOT VERIFICATION, AND NO ENTITY
          RECORD AUTHORIZES ANY FINANCIAL ACTION.
        </p>
      </div>

      {/* World Engine Relationships — recorded counts; the graph
          browser itself is not part of this app yet. */}
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
        <h3 className="text-sm font-semibold mb-3">World Engine Relationships</h3>
        <p className="font-mono text-[11px] text-[#B8B8B8]">
          RECORDED IN THE PLATFORM WORLD ENGINE: 957 NODES · 1007 RELATIONSHIPS · 0 UNRESOLVED.
        </p>
        <p className="mt-1 text-xs text-[#B8B8B8]">
          The interactive graph browser is not part of this app yet — no live feed, bot, risk gate,
          or settlement link is claimed here.
        </p>
      </div>
    </div>
  );
};


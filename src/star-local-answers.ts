/* STAR local brain — answer builders (split from star-local.ts, Tier A 2026-11-30).
 *
 * star-local-answers.ts — the record-derived answers the router
 * assembles: opportunitySummary, gapSummary, entityAnswer.
 *
 * Knowledge Layer (Priority 3): gapSummary and entityAnswer read
 * through knowledgeReadSync() as actor 'star' — the gate, the
 * provenance, and the truth rules are the layer's. The encyclopedia
 * records come back verbatim with their frozen provenance
 * (UNVERIFIED, frozen 2026-11-24); a layer read that returns
 * DENIED / NO_DATA / FAILED is answered with that outcome in
 * words, never a fabricated substitute. opportunitySummary reads
 * the owner's own opportunity records (not a knowledge domain)
 * and is unchanged. entityAnswer still matches entities by title
 * against the Entity Universe — the Universe is not a registered
 * knowledge domain, so it has no layer query; its cross-reference
 * titles resolve through the layer's encyclopediaById.
 */
import { ENTITY_COUNTS, ENTITY_UNIVERSE } from './entity-data';
import { FROM_RECORDS } from './star-local-intents';
import { knowledgeReadSync, provenanceCite, STAR_ACTOR } from './knowledge-layer';
import { requestKnowledgeRead } from './tool-router-registrations';

export function opportunitySummary(): string {
  let records: { pipelineState?: string }[] = [];
  try {
    const raw = localStorage.getItem('mti6_opportunities_v1');
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) records = parsed;
  } catch {
    records = [];
  }
  if (records.length === 0)
    return `${FROM_RECORDS}there are 0 opportunity records. The discovery feed is NOT_CONNECTED; the owner can record one on the Opportunities screen. The pipeline runs DISCOVERED \u2192 PREPARED and never executes.`;
  const byStage = new Map<string, number>();
  for (const r of records) byStage.set(r.pipelineState ?? 'DISCOVERED', (byStage.get(r.pipelineState ?? 'DISCOVERED') ?? 0) + 1);
  const stages = [...byStage.entries()].map(([s, n]) => `${n} at ${s}`).join(', ');
  return `${FROM_RECORDS}${records.length} owner-entered opportunit${records.length === 1 ? 'y' : 'ies'} (${stages}). All UNVERIFIED; the pipeline terminal is PREPARED and execution is disabled.`;
}

export interface EncyclopediaGapData {
  zeroStrategy: { id: string; title: string }[];
  emptyFams: { id: string; title: string }[];
  actions: number;
  subActions: number;
  /** The counts read's provenance cite, for the answer's line. */
  countsCite: string;
}

type LayerChildren = { id: string; title: string; level: string; parent: string }[];

/** The recorded knowledge gaps, read through the Knowledge
 *  Layer as actor 'star': the canonical 60 majors with their
 *  strategies counted from the layer's children reads, families
 *  with no backbone major, and the Action / Sub-Action counts.
 *  A failed layer read returns ok:false with the layer's own
 *  note — the caller answers with that outcome in words. */
export function gapData():
  | { ok: true; data: EncyclopediaGapData }
  | { ok: false; note: string } {
  const star = { kind: 'star' } as const;
  // Tool Router (Step 4, advisory only): each read below is
  // requested through the router first (K4 + K1) and the decision
  // logged; the KL gate remains the ONLY enforcer. gapData performs
  // many reads (one per family/major/type), so each logs two
  // decisions — the 200-cap log rolls; that is the accepted cost
  // of per-read advisory logging in this step.
  requestKnowledgeRead(STAR_ACTOR, 'encyclopedia', 'encyclopedia counts');
  const countsRes = knowledgeReadSync({
    actor: star,
    domain: 'encyclopedia',
    query: { kind: 'counts' },
    by: 'star',
  });
  if (countsRes.result !== 'OK' || !countsRes.record) {
    return { ok: false, note: countsRes.provenance.note };
  }
  const counts = countsRes.record as {
    actions?: unknown;
    subActions?: unknown;
  };
  if (typeof counts.actions !== 'number' || typeof counts.subActions !== 'number') {
    return { ok: false, note: 'the encyclopedia counts read returned no counts' };
  }
  const readChildren = (
    parentId: string,
  ): { ok: true; entries: LayerChildren } | { ok: false; note: string } => {
    requestKnowledgeRead(STAR_ACTOR, 'encyclopedia', 'encyclopedia children');
    const res = knowledgeReadSync({
      actor: star,
      domain: 'encyclopedia',
      query: { kind: 'children', parentId },
      by: 'star',
    });
    // EMPTY is a legitimate answer here, not a failure: a family
    // with no majors, a major with no types/strategies, a type
    // with no strategies — those are the gaps themselves. The
    // record for EMPTY is [] (spec §16 — the only non-OK result
    // that carries a value, and the value is empty).
    if (res.result === 'EMPTY') {
      return { ok: true, entries: [] };
    }
    if (res.result !== 'OK' || !Array.isArray(res.record)) {
      return { ok: false, note: res.provenance.note };
    }
    return { ok: true, entries: res.record as LayerChildren };
  };
  const familiesRes = readChildren('');
  if (!familiesRes.ok) return { ok: false, note: familiesRes.note };
  const majors: { id: string; title: string }[] = [];
  const emptyFams: { id: string; title: string }[] = [];
  for (const fam of familiesRes.entries) {
    const kids = readChildren(fam.id);
    if (!kids.ok) return { ok: false, note: kids.note };
    const famMajors = kids.entries.filter((e) => e.level === 'MAJOR_ACTIVITY');
    if (famMajors.length === 0) emptyFams.push({ id: fam.id, title: fam.title });
    for (const m of famMajors) majors.push({ id: m.id, title: m.title });
  }
  const zeroStrategy: { id: string; title: string }[] = [];
  for (const major of majors) {
    const kids = readChildren(major.id);
    if (!kids.ok) return { ok: false, note: kids.note };
    const types = kids.entries.filter((e) => e.level === 'TYPE');
    const direct = kids.entries.filter((e) => e.level === 'STRATEGY').length;
    let under = 0;
    for (const t of types) {
      const tkids = readChildren(t.id);
      if (!tkids.ok) return { ok: false, note: tkids.note };
      under += tkids.entries.filter((e) => e.level === 'STRATEGY').length;
    }
    if (direct + under === 0) zeroStrategy.push({ id: major.id, title: major.title });
  }
  return {
    ok: true,
    data: {
      zeroStrategy,
      emptyFams,
      actions: counts.actions,
      subActions: counts.subActions,
      countsCite: provenanceCite(countsRes),
    },
  };
}

export function gapSummary(): string {
  const data = gapData();
  if (!data.ok) {
    return `${FROM_RECORDS}I cannot read the recorded knowledge gaps — ${data.note} No gap figures invented.`;
  }
  const { zeroStrategy, emptyFams, actions, subActions, countsCite } = data.data;
  return `${FROM_RECORDS}the recorded knowledge gaps are: ${zeroStrategy.map((m) => `${m.title} (types recorded, 0 strategies)`).join('; ')}; ${emptyFams.length} families hold no backbone major (${emptyFams.map((f) => f.title).join(', ')}); the Action level holds ${actions} records (Batch C — frozen by the owner 2026-11-24 and imported, all UNVERIFIED); the Sub-Action level holds ${subActions} Option B earning-core records under 472 actions (owner authorized/imported 2026-12-12, scaffold-grade, UNVERIFIED/PENDING); non-earning-core actions remain without sub-actions. Gaps are surfaced, never filled. ${countsCite}.`;
}

/* Per-entity intent (v161; CW-9 — STAR shares structured World
 * Engine context): a question naming a canonical entity is
 * answered from that entity's frozen record — definition,
 * registry, and its recorded references resolved to titles —
 * never from general knowledge. Matching is by recorded title
 * (or its base name before a parenthetical) or recorded symbol;
 * the longest matching title wins. */
export function entityAnswer(q: string): string | null {
  let layerCite: string | null = null;
  const titleOf = (id: string) => {
    const fromEntity = ENTITY_UNIVERSE.find((e) => e.id === id)?.title;
    if (fromEntity) return fromEntity;
    requestKnowledgeRead(STAR_ACTOR, 'encyclopedia', 'encyclopedia byId');
    const enc = knowledgeReadSync({
      actor: { kind: 'star' },
      domain: 'encyclopedia',
      query: { kind: 'byId', id },
      by: 'star',
    });
    if (enc.result === 'OK' && enc.record) {
      if (layerCite === null) layerCite = provenanceCite(enc);
      return (enc.record as { title: string }).title;
    }
    return id;
  };
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wordIn = (phrase: string) => new RegExp(`\\b${esc(phrase)}\\b`).test(q);
  const matches = ENTITY_UNIVERSE.filter((e) => {
    const title = e.title.toLowerCase();
    const base = title.replace(/\(.*?\)/g, '').trim();
    if (q.includes(title)) return true;
    if (base.length >= 3 && wordIn(base)) return true;
    if (e.symbol && wordIn(e.symbol.toLowerCase())) return true;
    return false;
  });
  if (matches.length === 0) return null;
  const e = [...matches].sort((a, b) => b.title.length - a.title.length)[0];
  const kind =
    e.registry === 'chains' ? 'network' : e.registry === 'assets' ? 'asset' : 'protocol';
  const parts = [`${FROM_RECORDS}${e.title} is a recorded ${kind} in the Entity Universe (UNVERIFIED). ${e.definition}`];
  if (e.formerName) parts.push(`Formerly named ${e.formerName}; the canonical name is ${e.title}.`);
  if (e.symbol) parts.push(`Recorded symbol: ${e.symbol}.`);
  if (e.registry === 'chains') {
    parts.push(`Chain ID: ${e.chainId ?? 'NOT RECORDED'}.`);
    if (e.nativeAssetRef) parts.push(`Native asset: ${titleOf(e.nativeAssetRef)}.`);
  }
  if (e.networkRef) parts.push(`Recorded network: ${titleOf(e.networkRef)}.`);
  if (e.activityRefs && e.activityRefs.length > 0)
    parts.push(`Backbone activities it is recorded against: ${e.activityRefs.map(titleOf).join(', ')}.`);
  if (e.networkRefs && e.networkRefs.length > 0)
    parts.push(`Recorded networks: ${e.networkRefs.map(titleOf).join(', ')}.`);
  parts.push('Anything beyond this record — prices, yields, live state — is not in the record and I will not invent it.');
  if (layerCite) parts.push(`Cross-references resolved through the Knowledge Layer ${layerCite}.`);
  return parts.join(' ');
}

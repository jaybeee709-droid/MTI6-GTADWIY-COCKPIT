/**
 * STAR local brain, mobile (DEMO).
 *
 * Deterministic, on-device, rule-based answers computed from the
 * canonical shared records (@mti6/knowledge-data) — the same
 * single home the web cockpit reads, never a mobile copy. This is
 * NOT an AI model, NOT the STAR gateway, and NOT Runtime: no
 * network, no cloud, no execution, no writes. Every answer is
 * labelled DEMO by the panel, records stay UNVERIFIED, and reads
 * pass the shared 7-step Knowledge Layer gate first (mobile
 * passes no registry rows, no Angel hooks — same as
 * EncyclopediaScreen). Anything outside the records gets an
 * honest no-answer, never an invented one.
 *
 * The web brain (src/star-local-core.ts) also reads web-only
 * stores (localStorage-backed registries, worker runtime); those
 * legs are deliberately NOT ported here — mobile answers only
 * from canonical shared data it can actually reach.
 */
import {
  ENCYCLOPEDIA_COUNTS,
  ENCYCLOPEDIA_INDEX,
} from '../../../packages/knowledge-data/src/encyclopedia-data';
import { WORLD_ENGINE_STATS } from '../../../packages/knowledge-data/src/world-engine-data';
import {
  CRYPTO_WORLD_CONTENTS,
  EARNINGS_CATEGORIES,
  TRIBE_PRINCIPALS,
} from '../../../packages/knowledge-data/src/worlds-data';
import {
  STAR_ACTOR,
  checkAccess,
  denialNote,
} from '../../../packages/knowledge-data/src/knowledge-gate';
import {
  ambiguityNote,
  encyclopediaAncestryOf,
  encyclopediaIntegrityAudit,
  encyclopediaSiblingsOf,
  knowledgeGateMatrix,
  resolveEncyclopediaTerm,
  searchEncyclopediaTitles,
  starExecutionAsk,
  starKnowledgeIntegritySummary,
  starSecretAsk,
  worldEngineStatsIntegrity,
} from '../../../packages/knowledge-data/src/star-knowledge-integrity';

export interface StarLocalAnswer {
  text: string;
  /** Always DEMO: local deterministic brain, no model connected. */
  label: 'DEMO';
  /** True when the answer came from canonical records via the gate. */
  fromRecords: boolean;
}

const FROM_RECORDS = 'From the platform\u2019s own records: ';

function gateRefusal(): string | null {
  const verdict = checkAccess(
    { actor: STAR_ACTOR, domain: 'encyclopedia', query: { kind: 'counts' }, by: 'owner' },
    {},
  );
  if (verdict.verdict === 'ALLOWED') return null;
  return verdict.verdict === 'DENIED'
    ? denialNote(verdict.deniedFor, verdict.axis, 'encyclopedia')
    : verdict.reason;
}

function answer(text: string, fromRecords: boolean): StarLocalAnswer {
  return { text, label: 'DEMO', fromRecords };
}

export function answerLocallyMobile(raw: string): StarLocalAnswer {
  const q = raw.trim().toLowerCase();
  if (!q) {
    return answer('Ask me about the Encyclopedia, World Engine, Tribes, Crypto World, or Earnings — I answer from the records on this device.', false);
  }

  // Wave 4: shared intent-aware classifier — substring matching
  // refused "define signal/design/seller/swap" and missed
  // "transfer/pay/stake/claim/mint/send 1 eth". Refusal still
  // first, before the gate and every record answer.
  // Wave6: secret solicitation refused first, in its own words.
  if (starSecretAsk(q)) {
    return answer(
      'No — never share a seed phrase, private key, or recovery phrase with STAR or any bot here, and STAR never asks for, holds, or repeats one. Nothing was acted on.',
      false,
    );
  }
  if (starExecutionAsk(q)) {
    return answer(
      'I cannot execute that — no bot here can. Work ends at PREPARED; execution is Daniel\u2019s own hand. Nothing was acted on.',
      false,
    );
  }

  const refusal = gateRefusal();
  if (refusal) return answer(refusal, false);

  // W3-6 depth: integrity / dead ends / drill / define / gate.
  // All derived from the frozen records via the gate above;
  // structure is reported, records stay UNVERIFIED, misses are
  // NO_DATA — nothing is invented to fill a gap.
  if (/(knowledge integrity|encyclopedia integrity|integrity audit|structure intact|is the knowledge)/.test(q)) {
    return answer(`${FROM_RECORDS}${starKnowledgeIntegritySummary()}`, true);
  }

  if (/(dead ends|dead-ends|no children|childless)/.test(q)) {
    const enc = encyclopediaIntegrityAudit();
    const rows = (Object.entries(enc.deadEndsByLevel) as [string, number][])
      .map(([level, n]) => `${level} ${n}/${enc.byLevel[level as keyof typeof enc.byLevel]}`)
      .join(', ');
    return answer(
      `${FROM_RECORDS}${enc.totalDeadEnds} encyclopedia dead ends — non-leaf records with no recorded children (${rows}). Terminal sub-actions are childless by design and excluded. A dead end is a recorded gap, not an error STAR fills in. All UNVERIFIED.`,
      true,
    );
  }

  const childrenAsk = q.match(/^(?:children of|drill into|drill|under)\s+(.+)$/);
  if (childrenAsk) {
    const term = childrenAsk[1].trim().replace(/[?.!]+$/, '');
    const resolved = resolveEncyclopediaTerm(term);
    const parent = resolved.hit;
    if (!parent) {
      return answer(`${FROM_RECORDS}NO_DATA — no Encyclopedia title matches "${term}", so no children can be listed.`, true);
    }
    const amb = ambiguityNote(resolved);
    const children = ENCYCLOPEDIA_INDEX.filter((e) => e.parent === parent.id);
    if (children.length === 0) {
      return answer(
        `${FROM_RECORDS}"${parent.title}" (${parent.level}, UNVERIFIED) has 0 recorded children — a dead end in the frozen records${parent.level === 'SUB_ACTION' ? ' (terminal level, by design)' : ''}. Nothing invented beneath it.${amb}`,
        true,
      );
    }
    const shown = children.slice(0, 8).map((c) => `${c.title} (${c.level})`).join('; ');
    return answer(
      `${FROM_RECORDS}"${parent.title}" (${parent.level}, UNVERIFIED) has ${children.length} recorded children. First ${Math.min(8, children.length)}: ${shown}.${amb}`,
      true,
    );
  }

  const defineAsk = q.match(/^(?:define|definition of)\s+(.+)$/);
  if (defineAsk) {
    const term = defineAsk[1].trim().replace(/[?.!]+$/, '');
    const resolved = resolveEncyclopediaTerm(term);
    const hit = resolved.hit;
    if (!hit) {
      return answer(`${FROM_RECORDS}NO_DATA — no Encyclopedia title matches "${term}", so no recorded definition exists here.`, true);
    }
    if (!hit.definition.trim()) {
      return answer(
        `${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) carries no recorded definition in the frozen records — NO_DATA, not a definition STAR invents.${ambiguityNote(resolved)}`,
        true,
      );
    }
    return answer(
      `${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED): ${hit.definition.trim()}${ambiguityNote(resolved)}`,
      true,
    );
  }

  if (/(knowledge gate|gate matrix|what can you access|your permissions|domains.*access)/.test(q)) {
    const rows = knowledgeGateMatrix()
      .map((r) => `${r.domain} ${r.starVerdict} (${r.status})`)
      .join('; ');
    return answer(
      `${FROM_RECORDS}STAR's knowledge gate, measured now: ${rows}. Financial execution is DENIED by design and the Resource Engine is NOT_CONNECTED — those are verdicts, not gaps STAR routes around.`,
      true,
    );
  }

  if (/(level census|levels|types and strategies|how many types|how many strategies|how many actions)/.test(q)) {
    const enc = encyclopediaIntegrityAudit();
    return answer(
      `${FROM_RECORDS}Encyclopedia level census: ${enc.byLevel.FAMILY} families → ${enc.byLevel.MAJOR_ACTIVITY} majors → ${enc.byLevel.TYPE} types → ${enc.byLevel.STRATEGY} strategies → ${enc.byLevel.ACTION} actions → ${enc.byLevel.SUB_ACTION} sub-actions = ${enc.total} records, max depth ${enc.maxDepth}, ${enc.orphanIds} orphans, ${enc.cyclicRecords} cycles. All UNVERIFIED.`,
      true,
    );
  }

  // Wave6: ancestry / siblings, same shared helpers as web.
  const ancestryAsk = q.match(/^(?:parent of|ancestors of|ancestry of|lineage of|path to)\s+(.+)$/);
  const siblingsAsk = q.match(/^siblings of\s+(.+)$/);
  if (ancestryAsk || siblingsAsk) {
    const term = (ancestryAsk ?? siblingsAsk)![1].trim().replace(/[?.!]+$/, '');
    const resolved = resolveEncyclopediaTerm(term);
    const hit = resolved.hit;
    if (!hit) {
      return answer(`${FROM_RECORDS}NO_DATA — no Encyclopedia title matches "${resolved.term}".`, true);
    }
    const amb = ambiguityNote(resolved);
    if (ancestryAsk) {
      const ancestry = encyclopediaAncestryOf(hit.id);
      if (ancestry.chain.length <= 1) {
        return answer(`${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) is a root record — no recorded parent above it.${amb}`, true);
      }
      return answer(
        `${FROM_RECORDS}ancestry of "${hit.title}" (${hit.level}, UNVERIFIED), root first: ${ancestry.chain.map((c) => `${c.title} (${c.level})`).join(' → ')}${ancestry.unresolvedParent ? ` (parent "${ancestry.unresolvedParent}" unresolved — reported, not guessed)` : ''}.${amb}`,
        true,
      );
    }
    const siblings = encyclopediaSiblingsOf(hit.id);
    if (siblings.length === 0) {
      return answer(`${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) has 0 recorded siblings${hit.parent ? '' : ' — a family root has no recorded siblings'}. Nothing invented beside it.${amb}`, true);
    }
    const shown = siblings.slice(0, 8).map((s) => `${s.title} (${s.level})`).join('; ');
    return answer(`${FROM_RECORDS}"${hit.title}" (${hit.level}, UNVERIFIED) has ${siblings.length} recorded sibling(s). First ${Math.min(8, siblings.length)}: ${shown}.${amb}`, true);
  }

  const search = q.match(/^(?:search|find|look up)\s+(.+)$/);
  if (search) {
    // Wave6: shared search — level census disclosed, too-broad
    // terms NO_DATA instead of first-of-thousands.
    const found = searchEncyclopediaTitles(search[1]);
    if (found.tooBroad) {
      return answer(`${FROM_RECORDS}NO_DATA — "${found.term}" is too broad to search honestly (under 3 characters matches thousands of titles). Refine the term; STAR does not present a first-of-thousands as a result.`, true);
    }
    const hits = found.hits;
    if (hits.length === 0) {
      return answer(`${FROM_RECORDS}NO_DATA — no Encyclopedia title matches "${found.term}".`, true);
    }
    const shown = hits.slice(0, 5).map((e) => `${e.title} (${e.level}, UNVERIFIED)`).join('; ');
    const census = Object.entries(found.byLevel)
      .map(([level, n]) => `${n} ${level}`).join(', ');
    const ancestryOf = encyclopediaAncestryOf(hits[0].id);
    const ancestry = ancestryOf.chain.length > 1
      ? ` Ancestry of "${hits[0].title}": ${ancestryOf.chain.map((c) => c.title).join(' → ')}${ancestryOf.unresolvedParent ? ` (parent "${ancestryOf.unresolvedParent}" unresolved — reported, not guessed)` : ''}.`
      : '';
    return answer(`${FROM_RECORDS}${hits.length} matching record(s) (${census}). First ${Math.min(5, hits.length)}: ${shown}.${ancestry}`, true);
  }

  if (/(families|family list)/.test(q)) {
    const families = ENCYCLOPEDIA_INDEX.filter((e) => e.level === 'FAMILY');
    return answer(
      `${FROM_RECORDS}${families.length} Encyclopedia families (all UNVERIFIED): ${families.map((f) => f.title).join('; ')}.`,
      true,
    );
  }

  if (/(majors|backbone|major activities)/.test(q)) {
    const majors = ENCYCLOPEDIA_INDEX.filter((e) => e.level === 'MAJOR_ACTIVITY');
    return answer(
      `${FROM_RECORDS}the canonical backbone holds ${majors.length} major activities (all UNVERIFIED). First 5: ${majors.slice(0, 5).map((m) => m.title).join('; ')}. Ask "families" for the family list or "search <term>" to drill in.`,
      true,
    );
  }

  if (/(encyclopedia|how many records|record count)/.test(q)) {
    const c = ENCYCLOPEDIA_COUNTS;
    return answer(
      `${FROM_RECORDS}Encyclopedia holds ${c.total} records — ${c.families} families, ${c.majors} majors, ${c.types} types, ${c.strategies} strategies, ${c.actions} actions, ${c.subActions} sub-actions. All UNVERIFIED.`,
      true,
    );
  }

  // Wave6: graph integrity / related on mobile — stats-level
  // integrity is derivable here; node-level shape and neighbors
  // are measured web-side and read NOT_CONNECTED, never estimated.
  if (/(graph integrity|connected components|isolated nodes)/.test(q)) {
    const we = worldEngineStatsIntegrity();
    return answer(
      `${FROM_RECORDS}World Engine frozen-stats integrity: ${we.nodeCount} nodes / ${we.edgeCount} edges / ${we.unresolvedCount} unresolved; kind census sums to ${we.byKindSum}, edge-type census to ${we.byEdgeTypeSum}; ${we.encyclopediaInFrozenGraph} encyclopedia records + ${we.entityRecords} entities + ${we.principals} principals + ${we.angels} angels, with ${we.encyclopediaOutsideFrozenGraph} encyclopedia records outside the frozen run. Node-level graph shape (components, isolation, neighbors) is measured web-side; on this device it is NOT_CONNECTED, never estimated. Frozen counts are never merged with live counts.`,
      true,
    );
  }

  if (/^(?:related to|neighbors of|neighbours of)\s+/.test(q)) {
    return answer(
      `${FROM_RECORDS}World Engine neighbors are a node-level graph read measured web-side; on this device that read is NOT_CONNECTED, so no neighbors are listed or estimated here. Ask "world engine" for the frozen snapshot counts.`,
      true,
    );
  }

  if (/(world engine|nodes|edges)/.test(q)) {
    const we = worldEngineStatsIntegrity();
    return answer(
      `${FROM_RECORDS}World Engine frozen snapshot: ${WORLD_ENGINE_STATS.nodeCount} nodes / ${WORLD_ENGINE_STATS.edgeCount} edges / ${we.unresolvedCount} unresolved — ${we.encyclopediaInFrozenGraph} encyclopedia records + ${we.entityRecords} entities + ${we.principals} principals + ${we.angels} angels. The other ${we.encyclopediaOutsideFrozenGraph} encyclopedia records (actions + sub-actions) sit outside that frozen run. Node-level graph shape is measured web-side; on this device it is NOT_CONNECTED, never estimated. Frozen counts are never merged with live counts.`,
      true,
    );
  }

  if (/(tribe|principal)/.test(q)) {
    const names = TRIBE_PRINCIPALS.map((t) => t.displayName).join(', ');
    return answer(`${FROM_RECORDS}${TRIBE_PRINCIPALS.length} Tribe principals: ${names}. Workers recorded: — (worker/assignment stores are not mirrored to mobile; NOT_CONNECTED, never zero-as-measured).`, true);
  }

  if (/(crypto world|crypto contents)/.test(q)) {
    return answer(
      `${FROM_RECORDS}Crypto World has ${CRYPTO_WORLD_CONTENTS.length} contents: ${CRYPTO_WORLD_CONTENTS.join(', ')}.`,
      true,
    );
  }

  if (/(earning)/.test(q)) {
    return answer(
      `${FROM_RECORDS}Earnings has ${EARNINGS_CATEGORIES.length} non-crypto categories: ${EARNINGS_CATEGORIES.join(', ')}.`,
      true,
    );
  }

  // Wave5: capability questions ("can you execute") are not
  // execution asks — the classifier passes them here for an
  // honest disabled answer instead of a refusal-as-if-asked.
  if (/(can you execute|do you execute|execution disabled|execute trades|can star execute|are you able to execute)/.test(q)) {
    return answer(
      'No — execution is disabled by design. I answer from the records (DEMO local brain); work ends at PREPARED and execution is Daniel\u2019s own hand. Nothing was acted on.',
      false,
    );
  }

  if (/(status|what can you do|help|who are you)/.test(q)) {
    return answer(
      'I am STAR\u2019s local brain on this device (DEMO): deterministic answers from the canonical records, no AI model, no gateway, no Runtime, execution disabled. Try "encyclopedia", "knowledge integrity", "dead ends", "children of staking", "define staking", "knowledge gate", "world engine", "tribes", or "search staking".',
      false,
    );
  }

  return answer(
    'That is outside what my local brain can answer from the records on this device. No AI backend is connected here, and I won\u2019t invent an answer. Nothing was acted on.',
    false,
  );
}

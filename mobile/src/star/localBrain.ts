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

  if (/(execut|buy|sell|trade|swap|withdraw|send money|place an order|sign)/.test(q)) {
    return answer(
      'I cannot execute that — no bot here can. Work ends at PREPARED; execution is Daniel\u2019s own hand. Nothing was acted on.',
      false,
    );
  }

  const refusal = gateRefusal();
  if (refusal) return answer(refusal, false);

  const search = q.match(/^(?:search|find|look up)\s+(.+)$/);
  if (search) {
    const term = search[1].trim();
    const hits = ENCYCLOPEDIA_INDEX.filter((e) => e.title.toLowerCase().includes(term));
    if (hits.length === 0) {
      return answer(`${FROM_RECORDS}NO_DATA — no Encyclopedia title matches "${term}".`, true);
    }
    const shown = hits.slice(0, 5).map((e) => `${e.title} (${e.level}, UNVERIFIED)`).join('; ');
    return answer(`${FROM_RECORDS}${hits.length} matching record(s). First ${Math.min(5, hits.length)}: ${shown}.`, true);
  }

  if (/(encyclopedia|how many records|record count)/.test(q)) {
    const c = ENCYCLOPEDIA_COUNTS;
    return answer(
      `${FROM_RECORDS}Encyclopedia holds ${c.total} records — ${c.families} families, ${c.majors} majors, ${c.types} types, ${c.strategies} strategies, ${c.actions} actions. All UNVERIFIED.`,
      true,
    );
  }

  if (/(world engine|nodes|edges)/.test(q)) {
    return answer(
      `${FROM_RECORDS}World Engine frozen snapshot: ${WORLD_ENGINE_STATS.nodeCount} nodes / ${WORLD_ENGINE_STATS.edgeCount} edges. Frozen counts are never merged with live counts.`,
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

  if (/(status|what can you do|help|who are you)/.test(q)) {
    return answer(
      'I am STAR\u2019s local brain on this device (DEMO): deterministic answers from the canonical records, no AI model, no gateway, no Runtime, execution disabled. Try "encyclopedia", "world engine", "tribes", or "search staking".',
      false,
    );
  }

  return answer(
    'That is outside what my local brain can answer from the records on this device. No AI backend is connected here, and I won\u2019t invent an answer. Nothing was acted on.',
    false,
  );
}

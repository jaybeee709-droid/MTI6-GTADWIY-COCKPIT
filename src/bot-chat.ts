/* Bot Operations chat — shared active-bot + thread record model.
 * Lane B applied 2026-12-29 on development e4800cd (Daniel
 * Proceed; local patch, not pushed by this lane). Prep base b7c6b15.
 * Destination when cleared: src/bot-chat.ts. Not yet in tree.
 *
 * Identity law (derive, never re-type):
 *  - STAR first/default, male he/him (STAR_LOOK), above principals.
 *  - 12 canonical Tribe principals from TRIBE_PRINCIPALS
 *    (packages/knowledge-data/src/principal-registry.ts,
 *    Revelation-7 order, MANASSEH canonical; DAN legacy alias
 *    resolved via principal-aliases, never a seat).
 *  - Angels are a SEPARATE registry (ANGEL_LOOKS <- angel-registry),
 *    never Tribe members. Count is DERIVED, never hard-coded here:
 *    tree at b7c6b15 derives 7 APPROVED (Dec 14 ruling recorded in
 *    angel-registry.ts) vs older memory of 4 approved +
 *    RAGUEL/SARIEL/REMIEL unverified — FLAGGED for Daniel, this
 *    module neither widens nor reverts identity.
 *  - No wings on any bot (owner ruling 2026-12-22).
 * Honesty law:
 *  - Remote runtime NOT_CONNECTED; in-page active count is MEASURED
 *    by the caller (ops.runningIds.length) — unmeasured = UNKNOWN,
 *    never a fabricated 0. At b7c6b15 the measured value is 0.
 *  - Replies are RECORDED_STATE lines only until inference routing
 *    is authorized; nothing here claims live bot thought, activity,
 *    earnings, balances, trades or telemetry. Absence never green.
 *  - Owner messages become PREPARED records only — never executed,
 *    signed, or sent anywhere by this module.
 *  - Voice is PLANNED only in this package: CallMode carries
 *    'voice' so the switch can render, but no mic/TTS is wired here.
 *    Later wiring reuses listen-once.ts (tap-only) + voice-profiles
 *    speakAs (speaking animation only during real TTS).
 * Storage: localStorage session pattern matching principal-
 * assignments; IndexedDB stays v3 (no migration in this package).
 */
import { TRIBE_PRINCIPALS } from './worlds-data';
import { ANGEL_LOOKS, STAR_LOOK } from './bot-embodiment';
import { resolvePrincipalAlias } from './principal-aliases';

export type BotChatKind = 'STAR' | 'TRIBE' | 'ANGEL' | 'WORKER';
export interface BotChatBot {
  kind: BotChatKind;
  id: string; // 'star' | 'tribe-<name>' | 'angel-<name>'
  name: string;
}
export type BotChatCallMode = 'text' | 'voice' | 'group';
export type BotChatProvenance =
  | 'OWNER' // Daniel typed it in this page
  | 'RECORDED_STATE' // derived from recorded assignment/job/state
  | 'NOT_CONNECTED'; // honest absence reply, never dressed as live

export interface BotChatMessage {
  id: string;
  threadKey: string; // bot id, or 'group'
  authorId: string; // 'daniel' | bot id
  authorName: string;
  text: string;
  provenance: BotChatProvenance;
  /** Owner commands stop here. No EXECUTED state exists. */
  disposition: 'PREPARED' | 'RECORDED';
  at: number;
}

export interface BotChatState {
  activeBotId: string;
  callMode: BotChatCallMode;
  groupIds: string[]; // STAR always seated; Tribe join/leave
  threads: Record<string, BotChatMessage[]>;
}

export const BOT_CHAT_STORE_KEY = 'mti6_bot_chat_v1';
export const BOT_CHAT_GROUP_KEY = 'group';
export const BOT_CHAT_TRUTH = {
  remoteRuntime: 'NOT_CONNECTED',
  inference: 'NOT_CONNECTED — recorded-state replies only until Daniel authorizes routing',
  voice: 'PLANNED — switch renders, mic/TTS not wired in this package',
  execution: 'DISABLED — bots prepare to PREPARED; Daniel approves and signs',
} as const;

/** Selector roster: STAR, then 12 Tribe, then Angels as their own
 *  group. Fully derived — adding/removing an identity happens in
 *  the registries only, never here. */
/* Workers have NO fixed roster (unlimited-workers.ts: design cap
 * NONE, dynamic pool). One pool entry only — never invented named
 * workers, never a principal. Active count is caller-measured. */
export const BOT_CHAT_WORKERS: BotChatBot = { kind: 'WORKER', id: 'workers', name: 'Task Workers' };
export const BOT_CHAT_BOTS: BotChatBot[] = [
  { kind: 'STAR', id: 'star', name: STAR_LOOK.name },
  ...TRIBE_PRINCIPALS.map((p) => ({ kind: 'TRIBE' as const, id: p.id, name: p.displayName })),
  BOT_CHAT_WORKERS,
  ...ANGEL_LOOKS.map((a) => ({ kind: 'ANGEL' as const, id: a.id, name: a.name })),
];
/** Measured-or-UNKNOWN label; negative/NaN = unmeasured, never 0. */
export const activeWorkersLabel = (n?: number): string =>
  n === undefined || !Number.isFinite(n) || n < 0 ? 'UNKNOWN' : String(Math.floor(n));
export const BOT_CHAT_TRIBE: BotChatBot[] = BOT_CHAT_BOTS.filter((b) => b.kind === 'TRIBE');
export const BOT_CHAT_ANGELS: BotChatBot[] = BOT_CHAT_BOTS.filter((b) => b.kind === 'ANGEL');

export function botChatBot(id: string | null | undefined): BotChatBot {
  const resolved = resolvePrincipalAlias(id ?? 'star') ?? 'star';
  return BOT_CHAT_BOTS.find((b) => b.id === resolved) ?? BOT_CHAT_BOTS[0];
}
export const isBotChatId = (id: unknown): boolean =>
  typeof id === 'string' && BOT_CHAT_BOTS.some((b) => b.id === resolvePrincipalAlias(id));

export const defaultBotChatState = (): BotChatState => ({
  activeBotId: 'star', // STAR default, always
  callMode: 'text',
  groupIds: ['star'],
  threads: {},
});

/** Sanitize anything loaded: unknown ids denied (never guessed),
 *  DAN resolves to MANASSEH, STAR re-seated in group, voice mode
 *  coerced to text until voice is actually wired. */
export function sanitizeBotChatState(raw: unknown): BotChatState {
  const base = defaultBotChatState();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<BotChatState>;
  const active = isBotChatId(r.activeBotId) ? botChatBot(r.activeBotId).id : 'star';
  const group = Array.isArray(r.groupIds)
    ? [...new Set(r.groupIds.filter(isBotChatId).map((id) => botChatBot(id))
        .filter((b) => b.kind === 'STAR' || b.kind === 'TRIBE').map((b) => b.id))]
    : [];
  if (!group.includes('star')) group.unshift('star');
  const threads: BotChatState['threads'] = {};
  if (r.threads && typeof r.threads === 'object') {
    for (const [key, msgs] of Object.entries(r.threads)) {
      if ((key === BOT_CHAT_GROUP_KEY || isBotChatId(key)) && Array.isArray(msgs)) {
        threads[key] = msgs.filter(
          (m): m is BotChatMessage =>
            !!m && typeof m.text === 'string' && typeof m.authorId === 'string',
        );
      }
    }
  }
  return {
    activeBotId: active,
    callMode: r.callMode === 'group' ? 'group' : 'text', // 'voice' = PLANNED, not restorable yet
    groupIds: group,
    threads,
  };
}

export function loadBotChatState(): BotChatState {
  try {
    const raw = localStorage.getItem(BOT_CHAT_STORE_KEY);
    return sanitizeBotChatState(raw ? JSON.parse(raw) : null);
  } catch { return defaultBotChatState(); }
}
export function saveBotChatState(state: BotChatState): void {
  try { localStorage.setItem(BOT_CHAT_STORE_KEY, JSON.stringify(state)); } catch { /* session-only */ }
}

/** Honest reply line from recorded state only. Caller may pass a
 *  recorded assignment/job string; absence stays NOT_CONNECTED. */
export function recordedStateReply(bot: BotChatBot, recorded?: string): BotChatMessage['text'] {
  if (bot.kind === 'STAR') {
    return `STAR (he/him) — recorded state only. Remote runtime NOT_CONNECTED; ` +
      `your message is PREPARED for Daniel review, not executed. ${recorded ?? ''}`.trim();
  }
  if (bot.kind === 'WORKER') {
    return `Task Workers — dynamic pool, no fixed roster, not principals. ` +
      `Remote runtime NOT_CONNECTED; active count shown only when measured. Nothing invented.`;
  }
  if (bot.kind === 'ANGEL') {
    return `${bot.name} — Angel, separate registry, never a Tribe member. ` +
      `Alert work only; no alert is invented here. NOT_CONNECTED.`;
  }
  return recorded
    ? `${bot.name} — recorded: ${recorded}. Identity permanent; role/task are assignments only. NOT_CONNECTED.`
    : `${bot.name} — no recorded assignment in this page. NOT_CONNECTED; nothing invented.`;
}

let seq = 0;
const msgId = () => `bc-${Date.now()}-${++seq}`;

/** Append Daniel's message (PREPARED) + one labelled recorded-state
 *  reply per addressed bot (active bot, or each group member).
 *  Pure: returns next state; caller persists + renders. */
export function appendOwnerMessage(
  state: BotChatState, text: string, recordedByBotId: Record<string, string> = {},
): BotChatState {
  const trimmed = text.trim();
  if (!trimmed) return state;
  const inGroup = state.callMode === 'group';
  const threadKey = inGroup ? BOT_CHAT_GROUP_KEY : state.activeBotId;
  const addressed = inGroup
    ? state.groupIds.map(botChatBot)
    : [botChatBot(state.activeBotId)];
  const at = Date.now();
  const owner: BotChatMessage = {
    id: msgId(), threadKey, authorId: 'daniel', authorName: 'Daniel',
    text: trimmed, provenance: 'OWNER', disposition: 'PREPARED', at,
  };
  const replies: BotChatMessage[] = addressed.map((bot) => ({
    id: msgId(), threadKey, authorId: bot.id, authorName: bot.name,
    text: recordedStateReply(bot, recordedByBotId[bot.id]),
    provenance: recordedByBotId[bot.id] ? 'RECORDED_STATE' : 'NOT_CONNECTED',
    disposition: 'RECORDED', at,
  }));
  return {
    ...state,
    threads: { ...state.threads, [threadKey]: [...(state.threads[threadKey] ?? []), owner, ...replies] },
  };
}

export const setActiveBot = (s: BotChatState, id: string): BotChatState =>
  isBotChatId(id) ? { ...s, activeBotId: botChatBot(id).id } : s;

/** Voice selectable in UI only as PLANNED — selecting it is a no-op
 *  here so no surface can claim a live call. */
export const setCallMode = (s: BotChatState, mode: BotChatCallMode): BotChatState =>
  mode === 'voice' ? s : { ...s, callMode: mode };

export const toggleGroupMember = (s: BotChatState, id: string): BotChatState => {
  if (!isBotChatId(id) || botChatBot(id).id === 'star') return s; // STAR leads, never leaves
  const botId = botChatBot(id).id;
  return {
    ...s,
    groupIds: s.groupIds.includes(botId)
      ? s.groupIds.filter((g) => g !== botId)
      : [...s.groupIds, botId],
  };
};

/** Clear one local thread record only. No remote delete exists. */
export const clearBotChatThread = (s: BotChatState, threadKey: string): BotChatState => {
  if (!(threadKey in s.threads)) return s;
  const threads = { ...s.threads }; delete threads[threadKey];
  return { ...s, threads };
};

/** Self-check for tests/CI: identity + honesty invariants. */
export function botChatViolations(state: BotChatState = defaultBotChatState()): string[] {
  const v: string[] = [];
  if (BOT_CHAT_BOTS[0]?.id !== 'star') v.push('STAR must be first/default');
  if (STAR_LOOK.pronouns !== 'he/him') v.push('STAR pronouns must be he/him');
  if (BOT_CHAT_TRIBE.length !== 12) v.push(`Tribe must be 12, got ${BOT_CHAT_TRIBE.length}`);
  if (BOT_CHAT_TRIBE.some((b) => b.name === 'DAN')) v.push('DAN must never be seated');
  if (BOT_CHAT_ANGELS.some((a) => BOT_CHAT_TRIBE.some((t) => t.id === a.id))) {
    v.push('Angels must never be Tribe members');
  }
  if (!isBotChatId(state.activeBotId)) v.push('active bot must be a known id');
  if (!state.groupIds.includes('star')) v.push('STAR must stay seated in group');
  if (BOT_CHAT_BOTS.filter((b) => b.kind === 'WORKER').length !== 1) v.push('exactly one worker pool entry');
  if (state.groupIds.some((id) => botChatBot(id).kind === 'ANGEL' || botChatBot(id).kind === 'WORKER')) {
    v.push('group v1 is STAR + Tribe only');
  }
  if (state.callMode === 'voice') v.push('voice is PLANNED only, never an active mode yet');
  return v;
}

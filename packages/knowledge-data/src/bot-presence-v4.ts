/* Bot Presence v4 + Conversational turn engine + AGI unlock
 * board (Track 3, 2026-12-13). Next depth over Conversational
 * v3 (participation/layouts/priority) and the AGI capability
 * matrix (bot-embodiment.ts): WHO is present, in what measured
 * state, who may speak next, and what honestly unlocks next.
 *
 * Identity law, encoded not invented:
 *  - STAR is male (he/him); his face is Daniel's own portrait.
 *    He sits above the principals and is never assigned a lane.
 *  - Canonical 12 Tribe principals, in owner order: JUDAH,
 *    REUBEN, GAD, ASHER, NAPHTALI, MANASSEH, SIMEON, LEVI,
 *    ISSACHAR, ZEBULUN, JOSEPH, BENJAMIN. Identity permanent;
 *    role labels (Research, Risk, Builder...) are ASSIGNMENTS
 *    only and never rename a principal.
 *  - Angels are a separate registry, never Tribe members; all
 *    seven are approved (owner ruling Dec 14, 2026): MICHAEL,
 *    GABRIEL, RAPHAEL, URIEL, RAGUEL, SARIEL, REMIEL.
 *  - Photoreal digital-human Phase 2 is PLANNED, never claimed.
 *  - Voice mimic is consent-only for Daniel's OWN voice; no
 *    cloning or mimicking other people, ever.
 *  - Execution is NOT_CONNECTED / DISABLED for every bot:
 *    bots prepare to PREPARED, Daniel approves and signs.
 *
 * Presence is derived ONLY from measured inputs handed in by
 * the caller (page open, a task running in this page, a real
 * bots.serverStatus read, measured speech, joined conversation
 * seats). Nothing here invents activity: an unmeasured bot is
 * PLANNED standby, a stale server tick downgrades, and a turn
 * with no recorded line yields NO line rather than a fabricated
 * response. States: LIVE / PAGE_OPEN / SERVER_TICK / PLANNED /
 * NOT_CONNECTED — the same vocabulary as the capability board. */

import { ANGEL_REGISTRY } from './angel-registry';

export type PresenceState = 'LIVE' | 'PAGE_OPEN' | 'SERVER_TICK' | 'PLANNED' | 'NOT_CONNECTED';

export const CANONICAL_TRIBE = [
  'JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
  'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN',
] as const;
/** Derived from the Angel registry (Lane 14b) — never hand-kept. */
export const APPROVED_ANGELS: readonly string[] = ANGEL_REGISTRY.filter((a) => a.approval === 'APPROVED').map((a) => a.name);
/* Assignment labels that must never appear as a bot's name. */
export const ROLE_LABELS = [
  'Research', 'Risk', 'Yield', 'Routing', 'Security', 'Builder',
  'Intelligence', 'Knowledge', 'Operations', 'Monitoring',
  'Wallet', 'Automation', 'Research Bot', 'Risk Bot',
] as const;

export type BotKind = 'STAR' | 'TRIBE' | 'ANGEL';
export interface RosterEntry { id: string; name: string; kind: BotKind }
export const CANONICAL_ROSTER: RosterEntry[] = [
  { id: 'star', name: 'STAR', kind: 'STAR' },
  ...CANONICAL_TRIBE.map((n) => ({ id: `tribe-${n.toLowerCase()}`, name: n, kind: 'TRIBE' as BotKind })),
  ...APPROVED_ANGELS.map((n) => ({ id: `angel-${n.toLowerCase()}`, name: n, kind: 'ANGEL' as BotKind })),
];

/** Identity guard: any roster a surface renders must match the
 *  canonical 1 + 12 + 7 exactly — no renames, no role-label
 *  names, no Angel seated as Tribe, no unapproved Angel. */
export function rosterViolations(roster: RosterEntry[]): string[] {
  const bad: string[] = [];
  const star = roster.filter((r) => r.kind === 'STAR');
  if (star.length !== 1 || star[0]?.name !== 'STAR') bad.push('star-not-single-canonical');
  const tribe = roster.filter((r) => r.kind === 'TRIBE').map((r) => r.name);
  if (JSON.stringify(tribe) !== JSON.stringify([...CANONICAL_TRIBE])) bad.push('tribe-not-canonical-12');
  const angels = roster.filter((r) => r.kind === 'ANGEL').map((r) => r.name);
  if (JSON.stringify(angels) !== JSON.stringify([...APPROVED_ANGELS])) bad.push('angels-not-approved-7');
  for (const r of roster) {
    if ((ROLE_LABELS as readonly string[]).includes(r.name)) bad.push(`role-label-as-name-${r.name}`);
    if (r.kind === 'TRIBE' && (APPROVED_ANGELS as readonly string[]).includes(r.name))
      bad.push(`angel-as-tribe-${r.name}`);
  }
  if (new Set(roster.map((r) => r.id)).size !== roster.length) bad.push('duplicate-ids');
  return bad;
}

/* ---------------- measured presence ---------------- */

export interface ServerTickEvidence {
  /** from a real bots.serverStatus read; null = never measured */
  state: string | null;
  tickCount: number | null;
  lastRunAt: string | null;
  /** principal names in the latest measured run's tasks */
  latestPrincipals: string[];
}
export interface PresenceInputs {
  /** Bot Operations / conversation surface is open in this page */
  pageOpen: boolean;
  /** bot ids with a task actually running in this page now */
  runningBotIds: string[];
  /** bot id actually speaking now (measured speechSynthesis) */
  speakingBotId: string | null;
  /** bot ids seated in the open conversation surface */
  joinedBotIds: string[];
  server: ServerTickEvidence;
  nowMs?: number;
}
/* A tick older than two schedule intervals (15 min cadence)
 * is stale evidence: it proves ticks happened, not presence. */
export const TICK_FRESH_MS = 32 * 60 * 1000;

export function tickAgeMs(server: ServerTickEvidence, nowMs: number): number | null {
  if (!server.lastRunAt) return null;
  const t = Date.parse(server.lastRunAt);
  return Number.isNaN(t) ? null : Math.max(0, nowMs - t);
}
export function serverTickFresh(server: ServerTickEvidence, nowMs: number): boolean {
  const age = tickAgeMs(server, nowMs);
  return !!server.state && server.state !== 'NOT_YET_RUN' && server.state !== 'DATA_UNAVAILABLE' &&
    typeof server.tickCount === 'number' && server.tickCount > 0 &&
    age !== null && age <= TICK_FRESH_MS;
}

export type PresenceLabel =
  | 'SPEAKING' | 'WORKING_PAGE' | 'ON_SERVER_ROTATION' | 'SEATED_PAGE'
  | 'PRESENT_PAGE' | 'STANDBY_PLANNED' | 'SECURITY_STANDBY';
export interface BotPresence {
  id: string; name: string; kind: BotKind;
  state: PresenceState; label: PresenceLabel; evidence: string;
}

export function derivePresence(inputs: PresenceInputs): BotPresence[] {
  const now = inputs.nowMs ?? Date.now();
  const fresh = serverTickFresh(inputs.server, now);
  const age = tickAgeMs(inputs.server, now);
  const ageNote = age === null ? 'no measured tick time'
    : `last measured tick ${Math.floor(age / 60000)}m ago`;
  return CANONICAL_ROSTER.map((bot): BotPresence => {
    const base = { id: bot.id, name: bot.name, kind: bot.kind };
    if (inputs.speakingBotId === bot.id)
      return { ...base, state: 'LIVE', label: 'SPEAKING', evidence: 'Measured speech in this page right now.' };
    if (inputs.runningBotIds.includes(bot.id))
      return { ...base, state: 'LIVE', label: 'WORKING_PAGE', evidence: 'A task for this bot is running in this page right now (measured).' };
    if (bot.kind !== 'ANGEL' && fresh && inputs.server.latestPrincipals.includes(bot.name))
      return { ...base, state: 'SERVER_TICK', label: 'ON_SERVER_ROTATION', evidence: `In the latest measured server run (${ageNote}); practice/research only, execution DISABLED.` };
    if (inputs.pageOpen && inputs.joinedBotIds.includes(bot.id))
      return { ...base, state: 'PAGE_OPEN', label: 'SEATED_PAGE', evidence: 'Seated in the conversation surface open in this page.' };
    if (inputs.pageOpen && bot.kind !== 'ANGEL')
      return { ...base, state: 'PAGE_OPEN', label: 'PRESENT_PAGE', evidence: 'Present while this page is open; no task measured running for this bot.' };
    if (bot.kind === 'ANGEL')
      return { ...base, state: 'PLANNED', label: 'SECURITY_STANDBY', evidence: 'Angel security registry — alert work surfaces when a confirmed alert is recorded; no always-on watcher claimed.' };
    return { ...base, state: 'PLANNED', label: 'STANDBY_PLANNED', evidence: fresh
      ? `Not in the latest measured server rotation (${ageNote}); standby until assigned or rotated in.`
      : `No fresh measured server tick (${ageNote}); standby — presence not claimed.` };
  });
}

export function presenceCounts(rows: BotPresence[]): Record<PresenceState, number> {
  const counts: Record<PresenceState, number> = {
    LIVE: 0, PAGE_OPEN: 0, SERVER_TICK: 0, PLANNED: 0, NOT_CONNECTED: 0,
  };
  for (const r of rows) counts[r.state] += 1;
  return counts;
}

/* ---------------- conversational turn engine ----------------
 * Turn-taking over RECORDED lines only. The engine orders who
 * may speak; it never writes a line. composeTurn returns null
 * when the speaker has no recorded line — the surface shows
 * "no recorded line" instead of inventing a response. */

export type TurnLevel = 'lead' | 'active' | 'observer' | 'muted';
export interface TurnSeat {
  id: string; name: string; level: TurnLevel;
  /** owner-set rank among ACTIVE seats (lower speaks sooner) */
  rank: number;
  joinedAt: number;
  /** hand raised at this ms epoch, null = hand down */
  handRaisedAt: number | null;
  /** turns already taken this session (fairness) */
  turnsTaken: number;
  /** confirmed-and-active urgent alert held by this seat */
  urgentAlert: boolean;
}
export function seatCanSpeak(s: TurnSeat): boolean {
  return s.level === 'lead' || s.level === 'active';
}
/** Speaking order: urgent confirmed alert first, then raised
 *  hands (oldest first), then LEAD, then ACTIVE by fewest
 *  turns taken (fairness), rank, join order. Observer/muted
 *  seats never enter the queue. */
export function turnQueue(seats: TurnSeat[]): TurnSeat[] {
  return seats.filter(seatCanSpeak).sort((a, b) => {
    if (a.urgentAlert !== b.urgentAlert) return a.urgentAlert ? -1 : 1;
    const ah = a.handRaisedAt !== null; const bh = b.handRaisedAt !== null;
    if (ah !== bh) return ah ? -1 : 1;
    if (ah && bh && a.handRaisedAt !== b.handRaisedAt)
      return (a.handRaisedAt as number) - (b.handRaisedAt as number);
    if ((a.level === 'lead') !== (b.level === 'lead')) return a.level === 'lead' ? -1 : 1;
    return a.turnsTaken - b.turnsTaken || a.rank - b.rank || a.joinedAt - b.joinedAt;
  });
}
export type InterruptKind = 'owner-barge-in' | 'urgent-alert' | 'none';
/** Who may interrupt the current speaker: Daniel always; a
 *  confirmed urgent alert preempts anyone except Daniel's own
 *  floor; ordinary seats wait for the queue. */
export function mayInterrupt(current: TurnSeat | null, challenger: TurnSeat, kind: InterruptKind): boolean {
  if (kind === 'owner-barge-in') return true;
  if (!current) return seatCanSpeak(challenger);
  if (kind === 'urgent-alert') return challenger.urgentAlert && seatCanSpeak(challenger);
  return false;
}
export interface RecordedLine { botId: string; text: string; source: string; at: string }
export interface ComposedTurn { botId: string; name: string; text: string; source: string }
/** Next turn = head of the queue speaking their newest recorded
 *  line. No recorded line → null (never a fabricated response).
 *  Execution language is refused: a line claiming a trade was
 *  executed/sent/signed is not speakable as fact. */
export function composeTurn(seats: TurnSeat[], lines: RecordedLine[]): ComposedTurn | null {
  const next = turnQueue(seats)[0];
  if (!next) return null;
  const mine = lines.filter((l) => l.botId === next.id)
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const line = mine[0];
  if (!line || !line.text.trim()) return null;
  if (/\b(executed|signed|sent|broadcast)\b/i.test(line.text) &&
      !/not|never|disabled|prepared/i.test(line.text)) return null;
  return { botId: next.id, name: next.name, text: line.text, source: line.source };
}
/** Record a taken turn: fairness counter + hand lowered. Pure. */
export function recordTurn(seats: TurnSeat[], botId: string): TurnSeat[] {
  return seats.map((s) => s.id === botId
    ? { ...s, turnsTaken: s.turnsTaken + 1, handRaisedAt: null, urgentAlert: false }
    : s);
}

/* ---------------- AGI unlock board ----------------
 * What "everything a bot can do" still needs, honestly: each
 * gap names its current state, the unlock condition, the owner
 * gate, and the evidence that would prove it. Nothing unlocks
 * by assertion. */

export interface UnlockRow {
  id: string; capability: string; state: PresenceState;
  unlock: string; ownerGate: string; evidenceRequired: string;
}
export const AGI_UNLOCK_BOARD: UnlockRow[] = [
  { id: 'photoreal-phase2', capability: 'Photoreal digital-human embodiment + lip-sync (Phase 2)', state: 'PLANNED',
    unlock: 'A digital-human provider is connected and STAR/Tribe figures render from it',
    ownerGate: 'Daniel approves provider + cost class before any key is placed',
    evidenceRequired: 'Measured render in preview labelled with the provider; illustration stays Phase 1 until then' },
  { id: 'voice-mimic-own', capability: "Voice mimic of Daniel's OWN voice", state: 'PLANNED',
    unlock: 'Daniel records consent + his own voice profile in the owner voice-identity flow',
    ownerGate: 'Explicit owner consent, revocable; profile is his alone',
    evidenceRequired: 'Consent record + profile created from his samples only' },
  { id: 'voice-clone-others', capability: 'Cloning/mimicking other people', state: 'NOT_CONNECTED',
    unlock: 'Never — refused by owner ruling',
    ownerGate: 'No gate opens this; family/team profiles need that person’s own consent and are still not clones of others',
    evidenceRequired: 'None — capability stays disabled' },
  { id: 'always-on-presence', capability: 'Always-on bot presence with the app closed (VPS runtime)', state: 'PLANNED',
    unlock: 'Worker runtime service runs on Daniel’s VPS with tasks stored server-side',
    ownerGate: 'VPS provisioning + Daniel approves the service going live',
    evidenceRequired: 'Measured server ticks from the VPS runtime, freshness-stamped like bots.serverStatus' },
  { id: 'server-tick-rotation', capability: 'Server-tick DEX practice/research rotation (STAR + ALL 12 Tribe + workers)', state: 'SERVER_TICK',
    unlock: 'Already ticking when measured fresh; production schedule fires on the published deploy',
    ownerGate: 'Production merge stays Daniel’s explicit decision',
    evidenceRequired: 'Fresh bots.serverStatus read (tickCount > 0, last run within two intervals)' },
  { id: 'device-hands', capability: 'STAR controlling Daniel’s device (local hands)', state: 'NOT_CONNECTED',
    unlock: 'Companion installed, permissions granted, device registered',
    ownerGate: 'Daniel approves each command; nothing moves before that',
    evidenceRequired: 'Registered device + per-command approval record' },
  { id: 'execution', capability: 'Financial execution (sign/send/trade)', state: 'NOT_CONNECTED',
    unlock: 'Never for bots — pipeline ends at PREPARED',
    ownerGate: 'Daniel approves and signs in his own wallet, every time',
    evidenceRequired: 'None — bots prepare, Daniel executes' },
];

/* ---------------- presence-aware workbench picks ----------------
 * Recommend who should take a lane's next task using measured
 * presence + recorded load. STAR supervises (never picked),
 * Angels take security work only, PLANNED standby bots are
 * listed as standby picks — never dressed as available-now. */

export interface LanePick {
  botId: string; name: string; assignment: string;
  availability: 'NOW_PAGE' | 'SERVER_ROTATION' | 'STANDBY';
  openTasks: number; reason: string;
}
export function recommendForLane(args: {
  lane: string;
  presence: BotPresence[];
  /** botId -> current assignment role label (assignment only) */
  assignments: Record<string, string | null>;
  /** botId -> recorded open task count */
  openTasks: Record<string, number>;
}): LanePick[] {
  const securityLane = /security|alert/i.test(args.lane);
  return args.presence
    .filter((p) => p.kind !== 'STAR')
    .filter((p) => securityLane ? true : p.kind !== 'ANGEL')
    .map((p): LanePick => {
      const open = args.openTasks[p.id] ?? 0;
      const availability = p.state === 'LIVE' || p.state === 'PAGE_OPEN' ? 'NOW_PAGE'
        : p.state === 'SERVER_TICK' ? 'SERVER_ROTATION' : 'STANDBY';
      return {
        botId: p.id, name: p.name,
        assignment: args.assignments[p.id] ?? 'UNASSIGNED',
        availability, openTasks: open,
        reason: availability === 'NOW_PAGE'
          ? `Present in this page (${p.label}), ${open} open task(s) recorded.`
          : availability === 'SERVER_ROTATION'
            ? `On the measured server rotation, ${open} open task(s) recorded.`
            : `Standby (${p.state}) — assign deliberately; not claimed available now.`,
      };
    })
    .sort((a, b) => {
      const rank = { NOW_PAGE: 0, SERVER_ROTATION: 1, STANDBY: 2 } as const;
      return rank[a.availability] - rank[b.availability] || a.openTasks - b.openTasks;
    });
}

/** Whole-module honesty audit, run by tests and the board. */
export function presenceHonestyViolations(): string[] {
  const bad = [...rosterViolations(CANONICAL_ROSTER)];
  const cold = derivePresence({
    pageOpen: false, runningBotIds: [], speakingBotId: null, joinedBotIds: [],
    server: { state: null, tickCount: null, lastRunAt: null, latestPrincipals: [] },
  });
  if (cold.length !== 20) bad.push(`roster-${cold.length}-not-20`);
  for (const r of cold)
    if (r.state === 'LIVE' || r.state === 'SERVER_TICK' || r.state === 'PAGE_OPEN')
      bad.push(`unmeasured-presence-${r.name}-${r.state}`);
  const stale = derivePresence({
    pageOpen: false, runningBotIds: [], speakingBotId: null, joinedBotIds: [],
    server: { state: 'STALE', tickCount: 9, lastRunAt: new Date(0).toISOString(), latestPrincipals: ['JUDAH'] },
    nowMs: TICK_FRESH_MS * 4,
  });
  if (stale.some((r) => r.state === 'SERVER_TICK')) bad.push('stale-tick-claimed-fresh');
  for (const row of AGI_UNLOCK_BOARD) {
    if (row.id === 'execution' && row.state !== 'NOT_CONNECTED') bad.push('execution-not-disabled');
    if (row.id === 'photoreal-phase2' && row.state !== 'PLANNED') bad.push('photoreal-claimed');
    if (row.id === 'voice-clone-others' && row.state !== 'NOT_CONNECTED') bad.push('clone-others-enabled');
    if (!row.unlock || !row.ownerGate || !row.evidenceRequired) bad.push(`unlock-row-incomplete-${row.id}`);
  }
  const muted: TurnSeat = { id: 'tribe-gad', name: 'GAD', level: 'muted', rank: 0, joinedAt: 0, handRaisedAt: 1, turnsTaken: 0, urgentAlert: true };
  if (turnQueue([muted]).length !== 0) bad.push('muted-in-turn-queue');
  if (composeTurn([{ ...muted, level: 'active' }], []) !== null) bad.push('fabricated-turn-line');
  return bad;
}

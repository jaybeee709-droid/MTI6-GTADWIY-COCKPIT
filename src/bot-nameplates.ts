/* Bot nameplates + work-assignment board (Daniel: "Add label
 * and bots to work on"). Identity ONLY from principal-registry:
 * STAR + 12 Tribe (JUDAH..BENJAMIN, MANASSEH seated). Role
 * labels are assignments, never names. Board seed below is a
 * PROPOSED lane for each seat — Daniel can change it; a seat
 * is not activity and spawning is not working. Truth status
 * is consumed, never invented: LIVE/WORKING need evidence.
 * Connect-all areas are labels here; gateway work belongs to
 * the Connection Control Center lane. Execution DISABLED;
 * markets/wallets are watch-only. No fetch, no keys, no money. */
import { ROLE_LABELS, TRIBE_PRINCIPALS, type RoleLabel } from './principal-registry';

export const BOT_TRUTH_STATUSES = [
  'LIVE', 'WORKING', 'NEEDS YOUR TAP', 'NOT_CONNECTED', 'UNMEASURED', 'BLOCKED',
] as const;
export type BotTruthStatus = (typeof BOT_TRUTH_STATUSES)[number];

export const CONNECTION_AREAS = [
  'World Globe / DEX and CEX World', 'STAR + 12 Tribes', 'Earnings / Yield',
  'Trading / Arbitrage / Market Intelligence', 'Wallets / Positions / Assets',
  'Security / Risk', 'Operations / Connection Control Center',
] as const;
export type ConnectionArea = (typeof CONNECTION_AREAS)[number];

export interface BotNameplate {
  id: string; name: string; role: string; area: ConnectionArea;
  status: BotTruthStatus; job: string; watchOnly: boolean;
  evidence?: string;
}

/* role -> [connection area, plain-words job, status, watchOnly] */
const ROLE_BOARD: Record<RoleLabel, [ConnectionArea, string, BotTruthStatus, boolean]> = {
  Research: ['World Globe / DEX and CEX World', 'Find real places, photos and sources. Show credits.', 'NOT_CONNECTED', false],
  Builder: ['Operations / Connection Control Center', 'Build the next small slice. Test it. Report plainly.', 'NOT_CONNECTED', false],
  Knowledge: ['STAR + 12 Tribes', 'Keep names, roles and records straight. No made-up facts.', 'NOT_CONNECTED', false],
  Intelligence: ['Trading / Arbitrage / Market Intelligence', 'Watch markets and explain moves. Never trade.', 'NOT_CONNECTED', true],
  Yield: ['Earnings / Yield', 'Find earning chances and show the real terms first.', 'NEEDS YOUR TAP', true],
  Risk: ['Security / Risk', 'Check danger before anything moves. Say stop when unsure.', 'NOT_CONNECTED', false],
  Security: ['Security / Risk', 'Guard accounts, keys and sign-ins. Never share secrets.', 'NOT_CONNECTED', false],
  Routing: ['Operations / Connection Control Center', 'Send each job to the right bot lane, then roll to next.', 'NOT_CONNECTED', false],
  Operations: ['Operations / Connection Control Center', 'Watch connections and report what is really on or off.', 'NOT_CONNECTED', false],
  Monitoring: ['World Globe / DEX and CEX World', 'Watch public feeds and label live, stale or blocked.', 'NOT_CONNECTED', false],
  Wallet: ['Wallets / Positions / Assets', 'Show balances and positions read-only. Never move money.', 'NEEDS YOUR TAP', true],
  Automation: ['STAR + 12 Tribes', 'Run approved repeat checks and report changes.', 'NOT_CONNECTED', false],
};

export function buildBotNameplates(): BotNameplate[] {
  return [
    { id: 'star', name: 'STAR', role: 'Main bot', area: 'STAR + 12 Tribes',
      status: 'UNMEASURED', watchOnly: false,
      job: 'Lead the team. Read the board to Daniel. Ask before any tap.' },
    ...TRIBE_PRINCIPALS.map((p, i) => {
      const role = ROLE_LABELS[i];
      const [area, job, status, watchOnly] = ROLE_BOARD[role];
      return { id: p.id, name: p.displayName, role, area, status, job, watchOnly };
    }),
  ];
}

/** Every lane rolls to the next bot on the board (wraps to STAR). */
export function rollToNext(board: BotNameplate[], id: string): string {
  const i = board.findIndex((b) => b.id === id);
  if (i < 0 || board.length === 0) return 'Rolls to next: STAR';
  const n = board[(i + 1) % board.length];
  return `Then rolls to ${n.name} · ${n.role} · ${n.area}`;
}

export function nameplateSpeech(b: BotNameplate, board: BotNameplate[]): string {
  return `${b.name}. ${b.role}. Area: ${b.area}. Status: ${b.status}. ` +
    `Job: ${b.job} ${rollToNext(board, b.id)}.` +
    (b.watchOnly ? ' Execution DISABLED. Watch only.' : '');
}

export function botNameplateViolations(board: BotNameplate[]): string[] {
  const bad: string[] = [];
  if (board.length !== 13) bad.push('board-not-star-plus-12');
  if (board[0]?.id !== 'star' || board[0]?.name !== 'STAR') bad.push('star-not-first');
  if (new Set(board.map((b) => b.id)).size !== board.length) bad.push('duplicate-ids');
  const tribeNames = TRIBE_PRINCIPALS.map((p) => p.displayName).join();
  if (board.slice(1).map((b) => b.name).join() !== tribeNames) bad.push('tribe-names-drift');
  for (const b of board) {
    if (!(BOT_TRUTH_STATUSES as readonly string[]).includes(b.status)) bad.push(`status:${b.id}`);
    if (!(CONNECTION_AREAS as readonly string[]).includes(b.area)) bad.push(`area:${b.id}`);
    if (!b.job || b.job.length < 20) bad.push(`job:${b.id}`);
    if ((b.status === 'LIVE' || b.status === 'WORKING') && !b.evidence) bad.push(`unproven-live:${b.id}`);
  }
  return bad;
}

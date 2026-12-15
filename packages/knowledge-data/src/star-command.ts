/* STAR Command + Bot Ops depth (Lane H, 2026-12-14, owner:
 * "Add more bots... Faster and smart"). Single home: web
 * src/star-command.ts is a shim; Expo mobile/tablet imports
 * this same file — phone = tablet, no copy, no drift.
 *
 * One honest command reading for STAR (he/him, above the
 * principals, never assigned a lane) aggregating REAL recorded
 * state only: DEX counts as preserved (53/58 live + 2
 * structured, modes 31, bots present 58/58), the 7 approved
 * Angels (separate registry, never Tribe), Earnings discovery
 * seams (pipelines, NOT_CONNECTED until sourced), wallet
 * NOT_CONNECTED, measured bot presence, Tribe principal boards
 * with UNASSIGNED honesty, and a read-only mission census.
 *
 * No worker runtime exists: WORKERS ACTIVE = 0, NOT_CONNECTED,
 * until a real runtime with heartbeat evidence lands (WF-1A-3
 * gate). Nothing here fabricates activity, earnings, or
 * progress: quest bands derive only from recorded counts, an
 * empty mission store reads NO_DATA, and absence never renders
 * green. Bots prepare to PREPARED; Daniel approves and signs.
 * IndexedDB stays v3; this contract adds no store. */
import {
  APPROVED_ANGELS, CANONICAL_ROSTER, CANONICAL_TRIBE,
  presenceCounts, rosterViolations,
  type BotPresence,
} from './bot-presence-v4';
import { CRYPTO_COUNTS_PRESERVED } from './mission-control';
import { DISCOVERY_SEAMS } from './earnings-discovery-seams';

/** The worker-runtime truth, named once: no runtime, no
 *  heartbeat evidence, zero active — never dressed up. */
export const WORKERS_ACTIVE = {
  count: 0,
  state: 'NOT_CONNECTED',
  display: 'WORKERS ACTIVE: 0 · NOT_CONNECTED',
  reason: 'Owner opened the runtime gate Dec 14, 2026; no worker runtime with heartbeat evidence is built yet, so active stays 0 until measured ticks exist. Presence below is measured page/server evidence only.',
} as const;

export const STAR_COMMAND_EXECUTION = 'DISABLED' as const;

/** Read-only mission record shape handed in by the caller
 *  (web missions store / mobile store). Census only — this
 *  module never creates, assigns, or transitions a mission. */
export interface MissionRecordLite {
  title: string;
  principalId: string | null;
  state: string;
  approvalStatus: string;
}
/** Assignment record shape (principal-assignments store). */
export interface AssignmentLite {
  currentRole: string | null;
  currentTask: string | null;
}

export interface TribeBoardRow {
  id: string;
  name: string;
  /** assignment label only — never a rename; UNASSIGNED is the
   *  honest default until Daniel records an assignment */
  assignment: string;
  currentTask: string | null;
  missionsRecorded: number;
  missionsAwaitingOwner: number;
  display: string;
}

/** Tribe principal boards: canonical 12 in owner order, each
 *  with its recorded assignment (or UNASSIGNED) and its
 *  recorded mission census. An assignment is a record, not
 *  activity — no row claims a principal is working. */
export function tribeBoards(
  assignments: Record<string, AssignmentLite | undefined>,
  missions: MissionRecordLite[],
): TribeBoardRow[] {
  return CANONICAL_TRIBE.map((name) => {
    const id = `tribe-${name.toLowerCase()}`;
    const a = assignments[id];
    const mine = missions.filter((m) => m.principalId === id);
    const awaiting = mine.filter((m) => m.approvalStatus === 'PENDING').length;
    const assignment = a?.currentRole ?? 'UNASSIGNED';
    return {
      id, name, assignment,
      currentTask: a?.currentTask ?? null,
      missionsRecorded: mine.length,
      missionsAwaitingOwner: awaiting,
      display: mine.length === 0
        ? `${name} · ${assignment} · no missions recorded`
        : `${name} · ${assignment} · ${mine.length} mission(s) recorded${awaiting ? ` · ${awaiting} awaiting Daniel` : ''}`,
    };
  });
}

export interface CommandQuest {
  id: string;
  title: string;
  /** recorded progress only — counts that already exist */
  recorded: number;
  total: number;
  band: 'COMPLETE_RECORDED' | 'IN_PROGRESS' | 'NOT_STARTED' | 'NOT_CONNECTED';
  display: string;
}

export interface StarCommandSummary {
  star: { name: 'STAR'; position: 'ABOVE_PRINCIPALS'; display: string };
  dex: { live: number; structured: number; total: number; modes: number; botsPresent: number; display: string };
  angels: { approved: number; names: string[]; display: string };
  earnings: { seams: number; connected: number; display: string };
  wallet: { state: string; display: string };
  presence: { counts: Record<string, number>; display: string };
  workers: typeof WORKERS_ACTIVE;
  missions: {
    state: 'NO_DATA' | 'RECORDED';
    total: number;
    awaitingOwner: number;
    unassigned: number;
    display: string;
  };
  tribe: TribeBoardRow[];
  quests: CommandQuest[];
  law: string;
}

function quest(
  id: string, title: string, recorded: number, total: number,
  connected = true,
): CommandQuest {
  const band = !connected ? 'NOT_CONNECTED'
    : recorded >= total ? 'COMPLETE_RECORDED'
    : recorded > 0 ? 'IN_PROGRESS' : 'NOT_STARTED';
  return {
    id, title, recorded, total, band,
    display: `${title}: ${recorded}/${total} recorded · ${band}`,
  };
}

/** STAR's one-screen command reading. Every figure derives
 *  from a recorded source handed in or a preserved constant;
 *  wallet state is the caller's measured read (ships
 *  NOT_CONNECTED — connecting is Daniel's gate, never assumed). */
export function starCommandSummary(args: {
  presence: BotPresence[];
  assignments: Record<string, AssignmentLite | undefined>;
  missions: MissionRecordLite[];
  walletState?: string;
}): StarCommandSummary {
  const counts = CRYPTO_COUNTS_PRESERVED;
  const pc = presenceCounts(args.presence);
  const walletState = args.walletState ?? 'NOT_CONNECTED';
  const awaiting = args.missions.filter((m) => m.approvalStatus === 'PENDING').length;
  const unassigned = args.missions.filter((m) => !m.principalId).length;
  const tribe = tribeBoards(args.assignments, args.missions);
  const assignedPrincipals = tribe.filter((t) => t.assignment !== 'UNASSIGNED').length;
  return {
    star: {
      name: 'STAR', position: 'ABOVE_PRINCIPALS',
      display: 'STAR 3.0 · above the 12 Tribe principals · commands, never assigned a lane',
    },
    dex: {
      live: counts.liveScreens, structured: counts.structuredScreens,
      total: counts.totalScreens, modes: counts.modeScreens,
      botsPresent: counts.botPresentScreens,
      display: counts.label,
    },
    angels: {
      approved: APPROVED_ANGELS.length,
      names: [...APPROVED_ANGELS],
      display: `${APPROVED_ANGELS.length} Angels approved · ${APPROVED_ANGELS.join(' · ')} · separate registry, never Tribe`,
    },
    earnings: {
      seams: DISCOVERY_SEAMS.length,
      connected: 0,
      display: `${DISCOVERY_SEAMS.length} discovery seams drafted · NOT_CONNECTED until sourced discovery records real finds`,
    },
    wallet: {
      state: walletState,
      display: walletState === 'NOT_CONNECTED'
        ? 'Wallet NOT_CONNECTED · watch-only pipeline ready · Daniel connects and signs, bots never do'
        : `Wallet ${walletState} · watch-only · Daniel signs, bots never do`,
    },
    presence: {
      counts: pc,
      display: `Presence measured: ${pc.LIVE} live · ${pc.PAGE_OPEN} page-open · ${pc.SERVER_TICK} server-tick · ${pc.PLANNED} standby-planned · ${pc.NOT_CONNECTED} not-connected (of ${args.presence.length})`,
    },
    workers: WORKERS_ACTIVE,
    missions: {
      state: args.missions.length === 0 ? 'NO_DATA' : 'RECORDED',
      total: args.missions.length,
      awaitingOwner: awaiting,
      unassigned,
      display: args.missions.length === 0
        ? 'Missions NO_DATA · none recorded in this store yet'
        : `${args.missions.length} mission(s) recorded · ${awaiting} awaiting Daniel · ${unassigned} unassigned · read-only census`,
    },
    tribe,
    quests: [
      quest('dex-live', 'DEX screens live', counts.liveScreens, counts.totalScreens),
      quest('dex-bots', 'DEX bots present', counts.botPresentScreens, counts.totalScreens),
      quest('angels', 'Angels approved', APPROVED_ANGELS.length, APPROVED_ANGELS.length),
      quest('tribe-assigned', 'Tribe principals assigned by Daniel', assignedPrincipals, CANONICAL_TRIBE.length),
      quest('earnings-seams', 'Earnings discovery seams connected', 0, DISCOVERY_SEAMS.length, false),
      quest('workers', 'Workers active', 0, 1, false),
    ],
    law: 'Bots prepare to PREPARED; Daniel approves and signs. No worker runtime, no execution, no fabricated activity.',
  };
}

/** Whole-module honesty audit, run by tests and the panel. */
export function starCommandHonestyViolations(): string[] {
  const bad = [...rosterViolations(CANONICAL_ROSTER)];
  if (WORKERS_ACTIVE.count !== 0 || WORKERS_ACTIVE.state !== 'NOT_CONNECTED')
    bad.push('workers-not-zero-not-connected');
  if (STAR_COMMAND_EXECUTION !== 'DISABLED') bad.push('execution-not-disabled');
  const cold = starCommandSummary({ presence: [], assignments: {}, missions: [] });
  if (cold.dex.live !== 53 || cold.dex.structured !== 2 || cold.dex.modes !== 31
    || cold.dex.botsPresent !== 58) bad.push('dex-counts-not-preserved');
  if (cold.angels.approved !== 7) bad.push('angels-not-7');
  if (cold.wallet.state !== 'NOT_CONNECTED') bad.push('wallet-assumed-connected');
  if (cold.earnings.connected !== 0) bad.push('earnings-seams-claimed-connected');
  if (cold.missions.state !== 'NO_DATA') bad.push('empty-missions-not-no-data');
  if (cold.tribe.length !== 12) bad.push('tribe-board-not-12');
  if (cold.tribe.some((t) => t.assignment !== 'UNASSIGNED'))
    bad.push('unrecorded-assignment-invented');
  if (cold.tribe.some((t) => (APPROVED_ANGELS as readonly string[]).includes(t.name)))
    bad.push('angel-seated-as-tribe');
  const workersQuest = cold.quests.find((q) => q.id === 'workers');
  if (!workersQuest || workersQuest.band !== 'NOT_CONNECTED' || workersQuest.recorded !== 0)
    bad.push('workers-quest-dressed-up');
  return bad;
}

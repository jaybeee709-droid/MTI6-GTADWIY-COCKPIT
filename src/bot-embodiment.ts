/* Bot embodiment + AGI capability board data (2026-12-12, pkg 3).
 *
 * Owner rulings encoded, not invented:
 *  - STAR is male (he/him); his face is Daniel's own portrait
 *    (src/star-avatar-data.ts). Heroic muscular build, braided
 *    plaits in front, colorful robes with fringes, gem crown,
 *    layered ruby chains, gold watch.
 *  - The 12 Tribe principals are Black men with long
 *    braids/twists/plaits, ancient Israelite robes, different
 *    jewelry each, heroic builds. Identity is permanent and
 *    canonical (TRIBE_PRINCIPALS); robe/jewelry colours below are
 *    presentation only — a look, never a role or a claim.
 *  - Angels are sleek humanoid robots: dark glass face shield
 *    with glowing eyes, hands and feet, glowing center CHEST
 *    core (not face), golden crown with jewels
 *    (RAPHAEL keeps teal glow; no letters/emblems). Only the
 *    seven approved Angels are embodied.
 * Figures are CSS/SVG illustration (+ STAR's real portrait) —
 * never claimed photoreal. Expressions/talking animation are
 * driven only by real UI state passed in by the caller.
 *
 * Capability matrix: "everything a bot can do", honestly stated.
 * States: LIVE (measured running now) / PAGE_OPEN (runs in this
 * page while open) / SERVER_TICK (server runtime, only when a
 * measured bots.serverStatus read proves ticks) / PLANNED
 * (built or designed, not running) / NOT_CONNECTED.
 * Execution is NOT_CONNECTED for every bot, always: bots
 * prepare, Daniel approves and signs. No fake autonomy. */
import { TRIBE_PRINCIPALS } from './worlds-data';
import { ANGEL_REGISTRY } from './angel-registry';
import { PRINCIPAL_JOBS } from './principal-jobs';
import type { AssignmentMap } from './principal-assignments';
import type { ServerBotStatus } from './server-bot-runtime';

export type BotExpression = 'idle' | 'thinking' | 'talking' | 'alert';

export interface TribeLook {
  principalId: string;
  name: string;
  robe: string;
  robeTrim: string;
  jewelry: string;
  jewelryKind: string;
  hair: 'braids' | 'twists' | 'plaits' | 'afro' | 'long';
  skin: string;
  weapon: 'sword'|'axe'|'spear'|'bow'|'staff'|'shield';
  beard: 'long'|'full'|'pointed';
  gem: string;
}

/* 12 distinct Black skin shades, varied undertones — identity, never rank */
const SKINS = ['#4a2c17','#6b3a22','#3d2415','#8a5a33','#553119','#5f3a20','#472a16','#7a4a28','#96683c','#5d3a1f','#a06a3b','#6e4023'];
const WEAPONS: TribeLook['weapon'][] = ['sword','spear','axe','bow','bow','staff','sword','staff','shield','spear','sword','bow'];
const BEARDS: TribeLook['beard'][] = ['long','full','full','full','full','full','pointed','long','full','full','full','pointed'];
const GEMS = ['#e11d48','#dc2626','#111827','#10b981','#2563eb','#14b8a6','#991b1b','#f59e0b','#a855f7','#38bdf8','#2563eb','#f59e0b'];
const LOOK_SEED: Array<[string, string, string, string, TribeLook['hair']]> = [
  // robe, trim, jewelry colour, jewelry kind, hair — distinct per principal
  ['#7a1f2b', '#d9a441', '#e8b64c', 'gold lion-head chain + signet ring', 'long'],
  ['#1f3a6e', '#c8cfd8', '#c8cfd8', 'silver wave pendant + arm band', 'twists'],
  ['#14532d', '#d9a441', '#32d74b', 'emerald-studded torc', 'afro'],
  ['#5b2a86', '#e8b64c', '#b388ff', 'amethyst bead strands', 'braids'],
  ['#0e4d5c', '#7dd3fc', '#7dd3fc', 'turquoise + shell necklace', 'twists'],
  ['#6e3410', '#f2c14e', '#f2c14e', 'amber + bronze cuff pair', 'plaits'],
  ['#3f3f46', '#d9a441', '#ffd166', 'hammered gold breastplate disc', 'braids'],
  ['#f5f0e1', '#8a6d1f', '#e8b64c', 'gold ephod chains + onyx stones', 'long'],
  ['#274e13', '#f2c14e', '#a3e635', 'jade + gold bead necklace', 'afro'],
  ['#123a5c', '#7dd3fc', '#38bdf8', 'sapphire anchor pendant', 'braids'],
  ['#7c2d12', '#ffd166', '#fb923c', 'carnelian + gold layered chains', 'twists'],
  ['#4a1942', '#e8b64c', '#f472b6', 'ruby-studded arm band + ring', 'afro'],
];

export const TRIBE_LOOKS: TribeLook[] = TRIBE_PRINCIPALS.map((p, i) => ({
  principalId: p.id,
  name: p.displayName,
  robe: LOOK_SEED[i][0],
  robeTrim: LOOK_SEED[i][1],
  jewelry: LOOK_SEED[i][2],
  jewelryKind: LOOK_SEED[i][3],
  hair: LOOK_SEED[i][4],
  skin: SKINS[i], weapon: WEAPONS[i], beard: BEARDS[i], gem: GEMS[i],
}));

export const STAR_LOOK = {
  name: 'STAR',
  pronouns: 'he/him',
  face: "Daniel's own portrait (owner-designated, src/star-avatar-data.ts)",
  build: 'heroic muscular',
  hair: 'braided plaits in front',
  robe: 'colorful robes with fringes',
  crown: 'gem crown',
  jewelry: 'layered ruby chains + gold watch',
} as const;

export interface AngelLook {
  id: string;
  name: string;
  glow: string;
  note: string;
}

/* Identity derived from ANGEL_REGISTRY (single home); only
 * the presentation glow/note is local, keyed by Angel id. */
const ANGEL_GLOWS: Record<string, { glow: string; note: string }> = {
  'angel-michael': { glow: '#38bdf8', note: 'sleek humanoid robot · dark glass face shield, glowing eyes, glowing center chest core, golden crown with jewels' },
  'angel-gabriel': { glow: '#60a5fa', note: 'sleek humanoid robot · dark glass face shield, glowing eyes, glowing center chest core, golden crown with jewels' },
  'angel-raphael': { glow: '#2dd4bf', note: 'sleek humanoid robot · dark glass face shield, TEAL glowing eyes + glowing center chest core, golden crown with jewels (owner ruling)' },
  'angel-uriel': { glow: '#93c5fd', note: 'sleek humanoid robot · dark glass face shield, glowing eyes, glowing center chest core, golden crown with jewels' },
  'angel-raguel': { glow: '#7dd3fc', note: 'sleek humanoid robot · dark glass face shield, glowing eyes, glowing center chest core, golden crown with jewels' },
  'angel-sariel': { glow: '#a5b4fc', note: 'sleek humanoid robot · dark glass face shield, glowing eyes, glowing center chest core, golden crown with jewels' },
  'angel-remiel': { glow: '#67e8f9', note: 'sleek humanoid robot · dark glass face shield, glowing eyes, glowing center chest core, golden crown with jewels' },
};
export const ANGEL_LOOKS: AngelLook[] = ANGEL_REGISTRY
  .filter((a) => a.approval === 'APPROVED' && ANGEL_GLOWS[a.id])
  .map((a) => ({ id: a.id, name: a.name, ...ANGEL_GLOWS[a.id] }));

/* ---------------- capability matrix ---------------- */

export type CapabilityState = 'LIVE' | 'PAGE_OPEN' | 'SERVER_TICK' | 'PLANNED' | 'NOT_CONNECTED';

export const CAPABILITY_DOMAINS = [
  'Research',
  'DEX Practice',
  'APIs / Data',
  'Monitoring',
  'Building Proposals',
  'Routing',
  'Risk',
  'Knowledge / Lessons',
  'Security / Alerts',
  'Execution',
] as const;
export type CapabilityDomain = (typeof CAPABILITY_DOMAINS)[number];

export interface CapabilityCell { state: CapabilityState; note: string }
export interface BotCapabilityRow {
  botId: string;
  name: string;
  kind: 'STAR' | 'TRIBE';
  assignment: string;
  job: string;
  apis: string[];
  lessons: number;
  cells: Record<CapabilityDomain, CapabilityCell>;
}

const ROLE_TO_DOMAIN: Record<string, CapabilityDomain> = {
  Research: 'Research', Builder: 'Building Proposals', Knowledge: 'Knowledge / Lessons',
  Intelligence: 'Research', Yield: 'DEX Practice', Risk: 'Risk', Security: 'Security / Alerts',
  Routing: 'Routing', Operations: 'Monitoring', Monitoring: 'Monitoring',
  Wallet: 'DEX Practice', Automation: 'Monitoring',
};

/** Server ticks count only when measured: a real status read
 *  with tickCount > 0. NOT_YET_RUN / DATA_UNAVAILABLE / no read
 *  at all never upgrades a cell. */
export function serverTickMeasured(status: ServerBotStatus | null | undefined): boolean {
  return !!status && typeof status.tickCount === 'number' && status.tickCount > 0 &&
    (status.state === 'RUNNING_ON_SCHEDULE' || status.state === 'RUNNING_VIA_DRIVER' || status.state === 'STALE');
}

export function buildCapabilityMatrix(args: {
  assignments: AssignmentMap;
  serverStatus: ServerBotStatus | null;
  lessonsByBot?: Record<string, number>;
  /** principals with a task actually running in this page now */
  runningPrincipalIds?: string[];
}): BotCapabilityRow[] {
  const server = serverTickMeasured(args.serverStatus);
  const running = new Set(args.runningPrincipalIds ?? []);
  const rows: BotCapabilityRow[] = [];

  const baseCells = (opts: {
    isStar: boolean; role: string | null; apis: string[]; lessons: number; isRunning: boolean;
  }): Record<CapabilityDomain, CapabilityCell> => {
    const assignedDomain = opts.role ? ROLE_TO_DOMAIN[opts.role] : undefined;
    const cell = (domain: CapabilityDomain, fallback: CapabilityCell): CapabilityCell =>
      assignedDomain === domain && fallback.state === 'PLANNED'
        ? { state: 'PAGE_OPEN', note: `Assigned role ${opts.role} — runs in this page while open.` }
        : fallback;
    return {
      Research: cell('Research', server
        ? { state: 'SERVER_TICK', note: 'Server tick research (measured ticks) + page-open scout harvest.' }
        : { state: 'PAGE_OPEN', note: opts.isStar ? 'STAR research/chat in this page; server research not measured running.' : 'Scout harvest while Bot Operations is open.' }),
      'DEX Practice': cell('DEX Practice', server
        ? { state: 'SERVER_TICK', note: 'Practice quote observation on server ticks — practice only, never execution.' }
        : { state: 'PAGE_OPEN', note: 'DEX Practice Day 1-7 in this page — practice only, never execution.' }),
      'APIs / Data': cell('APIs / Data', {
        state: 'PAGE_OPEN',
        note: opts.apis.length ? `Scout APIs: ${opts.apis.join(', ')} (names only, keyless reads).` : 'Gateway providers via /api/mti6 while the page is open.',
      }),
      Monitoring: cell('Monitoring', opts.isRunning
        ? { state: 'LIVE', note: 'A task for this bot is running in this page right now (measured).' }
        : { state: 'PAGE_OPEN', note: 'Harvest cadence + panels while the page is open; no always-on watcher claimed.' }),
      'Building Proposals': cell('Building Proposals', {
        state: 'PAGE_OPEN', note: 'Build-queue proposals in this page; Daniel approves — no auto-merge, no production.',
      }),
      Routing: cell('Routing', {
        state: 'PAGE_OPEN', note: 'Quote/routing observation panels in this page; routes are prepared, never sent.',
      }),
      Risk: cell('Risk', {
        state: 'PAGE_OPEN', note: 'Risk dimensions from recorded data in this page; no single score, UNKNOWN never zero.',
      }),
      'Knowledge / Lessons': cell('Knowledge / Lessons', {
        state: 'PAGE_OPEN',
        note: opts.lessons > 0
          ? `${opts.lessons} recorded lesson(s) on this bot's card.`
          : 'Lessons memory wired (shared store); no lesson attributed to this bot yet.',
      }),
      'Security / Alerts': cell('Security / Alerts', opts.isStar
        ? { state: 'PAGE_OPEN', note: 'STAR surfaces recorded alerts; Angels hold alert work (separate registry).' }
        : { state: 'PLANNED', note: 'Alert work belongs to the Angels; Tribe assists only when owner-assigned Security.' }),
      Execution: { state: 'NOT_CONNECTED', note: 'DISABLED — bots prepare to PREPARED; Daniel approves and signs in his own wallet.' },
    };
  };

  rows.push({
    botId: 'star', name: 'STAR', kind: 'STAR',
    assignment: 'Supervisor — sits above the principals, never assigned',
    job: 'Commands the floor: chat, routing, narration from real state, server-tick supervision.',
    apis: [], lessons: args.lessonsByBot?.['star'] ?? 0,
    cells: baseCells({ isStar: true, role: null, apis: [], lessons: args.lessonsByBot?.['star'] ?? 0, isRunning: running.has('star') }),
  });

  for (const p of TRIBE_PRINCIPALS) {
    const job = PRINCIPAL_JOBS.find((j) => j.principalId === p.id);
    const role = args.assignments[p.id]?.currentRole ?? null;
    const task = args.assignments[p.id]?.currentTask ?? null;
    const lessons = args.lessonsByBot?.[p.id] ?? args.lessonsByBot?.[p.displayName] ?? 0;
    rows.push({
      botId: p.id, name: p.displayName, kind: 'TRIBE',
      assignment: role ? `Role: ${role}${task ? ` · Task: ${task}` : ''}` : task ? `Task: ${task}` : 'UNASSIGNED',
      job: job?.job ?? 'No job card recorded.',
      apis: job?.apis ?? [], lessons,
      cells: baseCells({ isStar: false, role, apis: job?.apis ?? [], lessons, isRunning: running.has(p.id) }),
    });
  }
  return rows;
}

export function capabilityHonestyViolations(rows: BotCapabilityRow[]): string[] {
  const bad: string[] = [];
  if (rows.length !== 13) bad.push(`rows-${rows.length}-not-13`);
  if (rows[0]?.name !== 'STAR') bad.push('star-not-first');
  const tribeNames = rows.slice(1).map((r) => r.name);
  if (JSON.stringify(tribeNames) !== JSON.stringify(TRIBE_PRINCIPALS.map((p) => p.displayName)))
    bad.push('tribe-order-or-names');
  for (const r of rows) {
    if (r.cells.Execution.state !== 'NOT_CONNECTED') bad.push(`execution-not-disabled-${r.name}`);
    for (const d of CAPABILITY_DOMAINS)
      if (!r.cells[d]?.note) bad.push(`empty-cell-${r.name}-${d}`);
  }
  if (TRIBE_LOOKS.length !== 12) bad.push('tribe-looks-not-12');
  if (new Set(TRIBE_LOOKS.map((l) => l.jewelryKind)).size !== 12) bad.push('jewelry-not-distinct');
  if (ANGEL_LOOKS.length !== 7 || ANGEL_LOOKS[2].glow !== '#2dd4bf') bad.push('angel-looks');
  // Unmeasured server must never produce SERVER_TICK or LIVE.
  const cold = buildCapabilityMatrix({ assignments: {}, serverStatus: null });
  for (const r of cold)
    for (const d of CAPABILITY_DOMAINS)
      if (r.cells[d].state === 'SERVER_TICK' || r.cells[d].state === 'LIVE')
        bad.push(`unmeasured-claim-${r.name}-${d}`);
  return bad;
}

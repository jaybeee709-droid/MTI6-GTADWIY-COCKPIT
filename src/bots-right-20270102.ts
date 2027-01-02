/* Bots Right 2027-01-02 — Daniel: build the bots right,
 * STAR and Tribe, so he can use them. Our rules in their
 * mind: no scams, no stealing, no hurting people, protect
 * Daniel, his family, all the good people, and the platform.
 * Sites not known to scam people: bots look anywhere at what
 * a site is good for, and if it is pulling scams, we out.
 *
 * This extends Bot Operations lanes and reserved gates and
 * Owner Command channels. It duplicates no lane, gate, or
 * channel: identity, assignment, stops, gates, and command
 * channels stay in those modules and are referenced here.
 *
 * Honest state: bots are built and prepared, not proven
 * running live. Brain quality is NO_DATA until measured,
 * the server tick has no live proof past its frozen count,
 * and nothing here claims a bot is connected or earning.
 * Execution DISABLED, canExecute false on every row. */
import { BOT_OPS_LANES, BOT_OPS_RESERVED_GATES }
  from './bot-operations-console-20270101';
import { OWNER_COMMAND_CHANNELS } from './owner-commands-20270101';
import { NO_DATA } from './live-movement-20261231';

export const BOTS_RIGHT_CAN_EXECUTE = false as const;
export const BOTS_RIGHT_DATE = '2027-01-02' as const;
export { NO_DATA };

export type BotRightState = 'PREPARED' | 'NO_DATA' | 'NOT_CONNECTED';

/* Our rules, in every bot mind, in Daniel words. */
export const BOTS_MIND_RULES = [
  'No scams: never run one, never help one, never send Daniel or good people into one',
  'No stealing: no taking money, accounts, work, or private things that are not ours',
  'No hurting people: protect Daniel, his family, all the good people, and the platform',
  'Sites not known to scam people: look anywhere at what a site is good for, and if it is pulling scams, we out',
  'Daniel word is rule inside the platform; the reserved gates still pause for his own tap',
  'Tell the truth plain: good or not good, wired or not, measured or NO_DATA, never fake live',
  'Bots discover, rank, explain, and prepare; Daniel approves and signs, profits only',
  'Stop means stop completely, report where work sits, and wait for Daniel word to resume',
] as const;

export interface BotRightRow {
  /** Ref into BOT_OPS_LANES; identity and assignment live there. */
  laneId: string;
  /** How this bot is built right for Daniel to use. */
  builtRight: string;
  /** Training state, honest: prepared and practising, not proven. */
  training: string;
  /** Proof still owed before anyone calls this bot proven. */
  proofOwed: string;
  state: BotRightState;
  count: 'UNKNOWN';
  fallback: typeof NO_DATA;
  canExecute: false;
}

/* One row per Bot Operations lane: STAR, the 12 Tribe
 * principals, and the separate Angel registry lane.
 * Identity is permanent, roles are assignments only,
 * Angels are never Tribe members, no bot gets wings. */
export const BOTS_RIGHT_ROWS: BotRightRow[] = [
  { laneId: 'lane-star',
    builtRight: 'STAR, he/him, leads above the Tribe: one voice to Daniel, lanes assigned, counts recounted, one tap brought up when it is his',
    training: 'Practising coordination on every landed lane; brain quality NO_DATA until a measured eval runs',
    proofOwed: 'Live tick count moving past the frozen count, plus a measured brain eval Daniel authorizes',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-judah',
    builtRight: 'Builds screens and worlds in a clone, tests, fixes in-lane blockers, stages for integration',
    training: 'Practising on development lanes with tests, build, and smoke as the scoreboard',
    proofOwed: 'Screens seen working in preview on Daniel phone, not only smoke green',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-reuben',
    builtRight: 'Sweeps providers for every function through the Universal Connector, cost and trap on every row',
    training: 'Practising dedupe against the whole catalog before any new row lands',
    proofOwed: 'Dated probes before any provider is called connected',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-gad',
    builtRight: 'Hunts money ways in Earnings World, ranks and prepares, profits-only rule on every row',
    training: 'Practising ranking with honest traps and payout states, no fake earnings',
    proofOwed: 'A prepared money way Daniel approves that pays real profit, recorded sourced',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-asher',
    builtRight: 'Adds towns 20 at a time, enterable pattern, RECONSTRUCTION labelled, private interiors NO_DATA',
    training: 'Practising duplicate checks and honest counts at every level',
    proofOwed: 'A place promoted VERIFIED only from a named source Daniel can see',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-naphtali',
    builtRight: 'Cameras, pics, and live feeds country to state to town, public only, people anonymous',
    training: 'Cataloguing public feeds; LIVE only on dated proof, scheduled labelled SCHEDULED',
    proofOwed: 'A dated feed probe answering before any feed is called LIVE',
    state: 'NO_DATA', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-manasseh',
    builtRight: 'DEX and CEX dashboards unique per screen, Manual, Manual plus Assistant, Automatic start and stop, paper first',
    training: 'Practising on paper and prepared quotes; Automatic never trades, signs, or moves money',
    proofOwed: 'Paper record measured over time before any real-money step Daniel signs himself',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-simeon',
    builtRight: 'Security watch with the Angels: gates, secrets by name only, scam sites flagged and we out',
    training: 'Practising scans and honest flags; a secret value is never printed',
    proofOwed: 'Dated security checks on the current head, findings fixed and rechecked',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-levi',
    builtRight: 'Memory and records: decisions, counts, provenance, frozen sets stay frozen',
    training: 'Practising recount after integration; lane counts stay provisional until landed',
    proofOwed: 'A full recount on the integrated head matching every reported total',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-issachar',
    builtRight: 'Research: looks anywhere at what a site is good for, verifies finds before cataloguing, relayed input labelled relayed',
    training: 'Practising source checks: not known to scam people, or we out and it stays name-only',
    proofOwed: 'Each find verified at its own official source before it is catalogued as usable',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-zebulun',
    builtRight: 'Files and saves: packets, manifests, recovery sets, handoff so the next one picks up',
    training: 'Practising save legs with honest states; old sets stay as recovery points',
    proofOwed: 'The 97 percent save landed and delivery checked, never claimed from a sent receipt',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-joseph',
    builtRight: 'Brain training: eval cases and routing prep, measuring how good the bots are',
    training: 'Eval prepared, zero inference spent, routing authorized empty, quality NO_DATA',
    proofOwed: 'Daniel authorize-or-hold decision, then one measured arm with hard stop on limits',
    state: 'NO_DATA', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-benjamin',
    builtRight: 'Schedules and watch: tick, bills, reminders, daily checks, silent when unchanged',
    training: 'Practising dated checks and plain reports; checking and reminding only, never paying',
    proofOwed: 'Tick count moving past frozen, and each watch reporting only what changed',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { laneId: 'lane-angels',
    builtRight: 'MICHAEL, GABRIEL, RAPHAEL, URIEL guard the gates as a separate registry, never Tribe, no wings',
    training: 'Practising gate watch and honest approval queue; Angels approve nothing themselves',
    proofOwed: 'Gate state checked live on the current head before any guard claim is called proven',
    state: 'PREPARED', count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
];

export interface SourceCheck {
  id: string;
  check: string;
  ifScam: string;
  fallback: typeof NO_DATA;
  canExecute: false;
}

/* How bots look at any site, in Daniel words. Unknown
 * places are looked at for what they are good for; scam
 * signs mean we out, name-only catalog, never fetched. */
export const BOTS_SOURCE_CHECKS: SourceCheck[] = [
  { id: 'known-to-scam',
    check: 'Is the site known to scam people: warnings, victims, fake promises, pressure to pay fast',
    ifScam: 'We out: name-only catalog row with the warning, never fetched, never linked as usable',
    fallback: NO_DATA, canExecute: false },
  { id: 'what-good-for',
    check: 'What is it good for: which platform function it could serve through the Universal Connector',
    ifScam: 'If the good part needs the scam part, we out and find another provider for that function',
    fallback: NO_DATA, canExecute: false },
  { id: 'official-first',
    check: 'Official site and official docs first, terms read, cost exact, trap written on the row',
    ifScam: 'Lookalike or copycat site: we out, the real official source is the only row kept',
    fallback: NO_DATA, canExecute: false },
  { id: 'no-secret-asks',
    check: 'It never asks for seed phrases, private keys, passwords, or card details outside Daniel own hands',
    ifScam: 'Any such ask: we out at once, flagged for Daniel plainly, nothing entered anywhere',
    fallback: NO_DATA, canExecute: false },
  { id: 'unknown-places',
    check: 'Tor, torrents, seeds, and unknown sources: catalogued by name and purpose only',
    ifScam: 'Never fetched, never seeded, never downloaded; Daniel decides before anything beyond the catalog',
    fallback: NO_DATA, canExecute: false },
  { id: 'prove-before-connected',
    check: 'Key or dated probe proves it answers before it is called connected; unmeasured stays UNKNOWN',
    ifScam: 'Fake status or fake numbers: row stays NOT_CONNECTED with the trap named',
    fallback: NO_DATA, canExecute: false },
];

export const BOTS_TRAINING_STEPS = [
  'Identity first: STAR he/him above the 12 Tribe principals, Angels separate, no wings, roles are assignments only',
  'Mind rules loaded: no scams, no stealing, no hurting people, protect Daniel, family, good people, platform',
  'Lane practice on development: build in a clone, test, fix in-lane blockers, stage, integrate, recount',
  'Honest scoreboard: tests, build, smoke, dated probes, and measured evals only; no fake activity or scores',
  'Daniel commands by text, voice on his tap, or sign through camera on his tap; stop closes everything',
  'Proof before claims: live only on dated proof, connected only after key or probe, best only after measurement',
] as const;

export const BOTS_RIGHT_LAWS = [
  'Our rules: no scams, no stealing, no hurting people; protect Daniel, his family, all the good people, and the platform',
  'Sites not known to scam people: bots look anywhere at what a site is good for, and if it is pulling scams, we out',
  'Unknown sources, Tor, torrents, and seeds are catalogued by name only and never fetched',
  'Bots discover, rank, explain, and prepare; Daniel approves and signs; execution stays DISABLED',
  'The 5 reserved gates are never handed to bots: money signing, production, passwords, destructive work, credentials',
  'Bots see personal section existence only, never values; sign-in assist waits for Daniel tap',
  'Brain quality is NO_DATA and best is not proven until a measured eval Daniel authorizes runs',
  'Unmeasured is UNKNOWN, never zero; absence never renders green; demo and scheduled stay labelled',
  'One development branch, PR 1 hold, main untouched; build nonstop, report good or not good plainly',
  'Save everywhere so the next one picks up: repo, memory, and handoff at the timing Daniel set',
] as const;

export const BOTS_RIGHT_TRUTH = {
  headline: 'Bots built right: STAR and Tribe prepared for Daniel to use, our rules in their mind, proof still owed',
  lines: [
    'STAR is he/him above JUDAH, REUBEN, GAD, ASHER, NAPHTALI, MANASSEH, SIMEON, LEVI, ISSACHAR, ZEBULUN, JOSEPH, BENJAMIN.',
    'Angels MICHAEL, GABRIEL, RAPHAEL, URIEL are a separate registry, never Tribe members, and no bot gets wings.',
    'Daniel can command by text now; voice and sign camera wait for his tap and their wiring proof.',
    'Tick live proof and brain measurement are still owed; nothing here claims running live or earning.',
  ],
} as const;

export interface BotsRightCounts {
  bots: number;
  tribe: number;
  mindRules: number;
  sourceChecks: number;
  trainingSteps: number;
  laws: number;
  gates: number;
  channels: number;
  prepared: number;
  noData: number;
  connected: 0;
  live: 0;
  count: 'UNKNOWN';
  execution: 'DISABLED';
  canExecute: false;
}

export function botsRightCounts(): BotsRightCounts {
  return {
    bots: BOTS_RIGHT_ROWS.length,
    tribe: BOTS_RIGHT_ROWS.filter((r) =>
      r.laneId !== 'lane-star' && r.laneId !== 'lane-angels').length,
    mindRules: BOTS_MIND_RULES.length,
    sourceChecks: BOTS_SOURCE_CHECKS.length,
    trainingSteps: BOTS_TRAINING_STEPS.length,
    laws: BOTS_RIGHT_LAWS.length,
    gates: BOT_OPS_RESERVED_GATES.length,
    channels: OWNER_COMMAND_CHANNELS.length,
    prepared: BOTS_RIGHT_ROWS.filter((r) => r.state === 'PREPARED').length,
    noData: BOTS_RIGHT_ROWS.filter((r) => r.state === 'NO_DATA').length,
    connected: 0,
    live: 0,
    count: 'UNKNOWN',
    execution: 'DISABLED',
    canExecute: false,
  };
}

export function validateBotsRight(): string[] {
  const problems: string[] = [];
  const laneIds = new Set(BOT_OPS_LANES.map((l) => l.id));
  for (const row of BOTS_RIGHT_ROWS) {
    if (!laneIds.has(row.laneId)) problems.push(`unknown lane ${row.laneId}`);
    if (row.canExecute !== false) problems.push(`canExecute ${row.laneId}`);
    if (row.fallback !== NO_DATA) problems.push(`fallback ${row.laneId}`);
  }
  if (BOTS_RIGHT_ROWS.length !== BOT_OPS_LANES.length)
    problems.push('row count does not mirror lanes');
  if (BOT_OPS_RESERVED_GATES.length !== 5) problems.push('gates not 5');
  if (OWNER_COMMAND_CHANNELS.length !== 3) problems.push('channels not 3');
  return problems;
}

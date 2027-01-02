/* Bot Operations Console — MTI6 twist (2027-01-01).
 *
 * Daniel Jan 1: Bot Operations + Settings section like the
 * Muse app, with our MTI6 twist, built right and smart so
 * his bots handle stuff easy inside without permissions.
 *
 * This EXTENDS the STAR PC Console seed (src/star-pc-console.ts,
 * 10 lanes / 12 capabilities / 7 gates, rendered by
 * src/worlds/BotOperations-starpc.tsx). It does not duplicate
 * those lanes: it adds the app-style console sections, the
 * bot-lane permission model, the reserved-gate list, and the
 * approval-batching rules on top of that seed.
 *
 * Permission model, plain: inside a lane, bots just handle
 * it — read, check, build on development, test, fix in-lane
 * blockers, prepare, and report — no permission ask for every
 * little thing. Only the reserved gates stop them, and those
 * always need Daniel's own tap / specific yes.
 *
 * Truth discipline: STAR is male, he/him, above the 12 Tribe
 * principals; identity is permanent, roles are assignments
 * only. Angels are a separate registry, never Tribe members,
 * and no bot gets wings. Execution is DISABLED, canExecute
 * is false on every row, unmeasured is NO_DATA (never zero,
 * never green), unconnected is NOT_CONNECTED. Nothing here
 * claims a bot is running live, connected, or earning.
 */
import { starPcCounts } from './star-pc-console';

export type BotOpsState =
  | 'READY_IN_PAGE'
  | 'PREPARED'
  | 'SHADOW_ONLY'
  | 'NO_DATA'
  | 'NOT_CONNECTED';

export interface BotOpsSection {
  id: string;
  title: string;
  /** Short text glyph for the console rail. Text only, no emoji. */
  icon: string;
  /** How this section is MTI6's own, not a copy of another app. */
  mti6Twist: string;
  /** What bots handle inside this section with no permission ask. */
  botHandlesInside: string;
  /** The only point in this section where Daniel is asked. */
  danielAskedOnlyWhen: string;
  state: BotOpsState;
  canExecute: false;
}

/* App-style console sections, MTI6 twist on each. */
export const BOT_OPS_SECTIONS: BotOpsSection[] = [
  {
    id: 'chat',
    title: 'Chat',
    icon: 'CH',
    mti6Twist: 'STAR leads the chat, he/him, with the Tribe behind him; plain words first, good or not good on every item.',
    botHandlesInside: 'Answer, check the repo and records first, fix in-lane blockers, and keep building without asking on every step.',
    danielAskedOnlyWhen: 'A reserved gate is hit, or a decision only Daniel can make.',
    state: 'READY_IN_PAGE',
    canExecute: false,
  },
  {
    id: 'tasks',
    title: 'Tasks',
    icon: 'TK',
    mti6Twist: 'Build lanes are the tasks: each lane has a head, a test result, and a landed-or-held state, never blurred.',
    botHandlesInside: 'Pick up the next lane, build in a clone, test, dedupe at integration, and report landed counts only after recount.',
    danielAskedOnlyWhen: 'A lane is held at a gate with no specific finding; held lanes come back as one batched ask.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'goals',
    title: 'Goals',
    icon: 'GL',
    mti6Twist: 'Goals carry the money ladder: bots discover, rank, explain, and prepare; Daniel approves and signs.',
    botHandlesInside: 'Track progress honestly, keep UNKNOWN as UNKNOWN, and prepare the next step toward each goal.',
    danielAskedOnlyWhen: 'Money would move, or a goal itself changes.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'feed',
    title: 'Feed',
    icon: 'FD',
    mti6Twist: 'The feed is MTI6 news and money radar: headline, link, timestamp, provenance; no copied articles, no paywall bypass.',
    botHandlesInside: 'Sweep lawful sources, label CATALOG vs NOT_CONNECTED, and drop anything unverified to NO_DATA.',
    danielAskedOnlyWhen: 'A source needs a paid licence or his sign-in.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'ideas',
    title: 'Ideas',
    icon: 'ID',
    mti6Twist: 'Relayed ideas are design input, checked against the branch and MTI6 law; adopted vs vision is echoed back plain.',
    botHandlesInside: 'Check the repo so nothing duplicates, separate vision from confirmed scope, and prepare the buildable part.',
    danielAskedOnlyWhen: 'An idea would become scope; only Daniel word authorizes that step.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'spaces',
    title: 'Spaces',
    icon: 'SP',
    mti6Twist: 'Spaces are MTI6 worlds: World Globe home, Crypto World its own globe, Earnings World filters the master map.',
    botHandlesInside: 'Keep counts distinct per world, label RECONSTRUCTION vs VERIFIED, and never collapse counts into all live.',
    danielAskedOnlyWhen: 'A world would go public or shared.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'files',
    title: 'Files',
    icon: 'FL',
    mti6Twist: 'Save legs are named one by one: repo, Drive, email record; a sent receipt is never called delivery proof.',
    botHandlesInside: 'Prepare packets, verify each leg landed, keep old sets as recovery points, never trash on rotation.',
    danielAskedOnlyWhen: 'A save needs his account sign-in, or the 97% save timing he set arrives.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'settings',
    title: 'Settings',
    icon: 'ST',
    mti6Twist: 'Settings is icon, name, chevron lists with Secure Credentials by name and status only; bots see existence, never values.',
    botHandlesInside: 'Show hookups by category with provider and rate-limit-left, UNKNOWN where unmeasured, and keep absence never green.',
    danielAskedOnlyWhen: 'A credential, permission, or security setting would change.',
    state: 'READY_IN_PAGE',
    canExecute: false,
  },
  {
    id: 'memory',
    title: 'Memory',
    icon: 'ME',
    mti6Twist: 'Memory keeps decisions and counts with provenance; frozen datasets are never silently edited.',
    botHandlesInside: 'Recall before acting, check the authoritative record before claiming missing, and append dated notes.',
    danielAskedOnlyWhen: 'A frozen record would change; that returns for a new owner freeze.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'skills',
    title: 'Skills',
    icon: 'SK',
    mti6Twist: 'Skills are the bots playbooks: verify on the current branch, handle approval gates, guide one manual step at a time.',
    botHandlesInside: 'Follow the playbook, fix in-lane problems, and save a new playbook when a workflow proves reusable.',
    danielAskedOnlyWhen: 'A playbook would widen what bots may do past a reserved gate; it never can on its own.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'connectors',
    title: 'Connectors',
    icon: 'CN',
    mti6Twist: 'Every provider comes through the Universal Connector: hookup, cost exact, trap, and fallback ending in NO_DATA.',
    botHandlesInside: 'Sweep providers, catalogue honestly, check for an existing account before any signup, free and keyless first.',
    danielAskedOnlyWhen: 'A key, card, phone, ID, or paid plan is needed; that step is his tap, exact price first.',
    state: 'NOT_CONNECTED',
    canExecute: false,
  },
  {
    id: 'schedules',
    title: 'Schedules',
    icon: 'SC',
    mti6Twist: 'Schedules watch and remind: bot tick, bill checks, dated probes; a schedule never spends or signs.',
    botHandlesInside: 'Run the check, stay silent when nothing changed, and report plainly when something did.',
    danielAskedOnlyWhen: 'A schedule would be created, widened, or turned into action beyond checking.',
    state: 'SHADOW_ONLY',
    canExecute: false,
  },
];

export interface BotOpsLane {
  id: string;
  /** STAR, a Tribe principal, or the Angel registry. Identity permanent. */
  bot: string;
  /** Assignment only; it never changes who the bot is. */
  assignment: string;
  /** What this lane handles with no permission ask inside. */
  handlesWithoutAsking: string;
  /** Where this lane stops and Daniel decides. */
  stopsAt: string;
  state: BotOpsState;
  canExecute: false;
}

/* STAR above the 12 Tribe principals; Angels separate.
 * Roles are assignments only. No bot gets wings. */
export const BOT_OPS_LANES: BotOpsLane[] = [
  {
    id: 'lane-star',
    bot: 'STAR',
    assignment: 'Lead: coordinates every lane, reports good or not good, brings Daniel the one tap that is his.',
    handlesWithoutAsking: 'Assign lanes, dedupe work, integrate, recount, and keep building nonstop on development.',
    stopsAt: 'Every reserved gate; he never crosses one for Daniel.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'lane-judah',
    bot: 'JUDAH',
    assignment: 'Build lanes: platform screens and worlds.',
    handlesWithoutAsking: 'Build in a clone, test, fix in-lane blockers, stage for integration.',
    stopsAt: 'Production, main, and PR #1.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'lane-reuben',
    bot: 'REUBEN',
    assignment: 'Provider sweeps: every function, every connector.',
    handlesWithoutAsking: 'Sweep, catalogue cost and trap, check duplicates, prepare hookups.',
    stopsAt: 'Signups needing card, phone, ID, or a paid plan.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'lane-gad',
    bot: 'GAD',
    assignment: 'Money hunt: Earnings World and opportunity radar.',
    handlesWithoutAsking: 'Discover, rank, explain, and prepare money ways; profits-only rule on every row.',
    stopsAt: 'Spending, signing, or committing Daniel to anything.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'lane-asher',
    bot: 'ASHER',
    assignment: 'Towns and places: 20 at a time, enterable pattern.',
    handlesWithoutAsking: 'Add towns, label RECONSTRUCTION, keep private interiors NO_DATA.',
    stopsAt: 'Claiming a place VERIFIED without a lawful source.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'lane-naphtali',
    bot: 'NAPHTALI',
    assignment: 'Cameras, pics, live feeds: country to state to town.',
    handlesWithoutAsking: 'Catalogue public feeds, counts at every level, LIVE only on dated proof.',
    stopsAt: 'Private feeds, identification, or tracking people.',
    state: 'NO_DATA',
    canExecute: false,
  },
  {
    id: 'lane-manasseh',
    bot: 'MANASSEH',
    assignment: 'Crypto World: DEX and CEX dashboards, paper first.',
    handlesWithoutAsking: 'Watch, practise on paper, prepare quotes; execution stays DISABLED.',
    stopsAt: 'Real trades, wallet signing, moving money.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'lane-simeon',
    bot: 'SIMEON',
    assignment: 'Security watch: gates, secrets by name, honest states.',
    handlesWithoutAsking: 'Scan, flag, and prepare fixes; never print a secret value.',
    stopsAt: 'Changing credentials, permissions, or security settings.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'lane-levi',
    bot: 'LEVI',
    assignment: 'Memory and records: decisions, counts, provenance.',
    handlesWithoutAsking: 'Append dated notes, recount after integration, keep frozen sets frozen.',
    stopsAt: 'Editing a frozen dataset without a new owner freeze.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'lane-issachar',
    bot: 'ISSACHAR',
    assignment: 'Research: sweep every source for what each section needs.',
    handlesWithoutAsking: 'Search lawful sources, verify finds before cataloguing, label relayed input as relayed.',
    stopsAt: 'Paywall, CAPTCHA, or terms bypass; lawful only.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'lane-zebulun',
    bot: 'ZEBULUN',
    assignment: 'Files and saves: packets, manifests, recovery sets.',
    handlesWithoutAsking: 'Prepare and verify each save leg; old sets stay as recovery points.',
    stopsAt: 'Deleting saves or changing the save timing Daniel set.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'lane-joseph',
    bot: 'JOSEPH',
    assignment: 'Brain training: evals, routing prep, measuring how good the bots are.',
    handlesWithoutAsking: 'Prepare eval cases and readiness; brain quality stays NO_DATA until measured.',
    stopsAt: 'Spending inference or authorizing provider routing.',
    state: 'NO_DATA',
    canExecute: false,
  },
  {
    id: 'lane-benjamin',
    bot: 'BENJAMIN',
    assignment: 'Schedules and watch: tick, bills, reminders, dated probes.',
    handlesWithoutAsking: 'Check on schedule, stay silent when unchanged, report what changed plainly.',
    stopsAt: 'Paying a bill or acting beyond checking and reminding.',
    state: 'SHADOW_ONLY',
    canExecute: false,
  },
  {
    id: 'lane-angels',
    bot: 'ANGELS (MICHAEL, GABRIEL, RAPHAEL, URIEL)',
    assignment: 'Separate registry, never Tribe members: monitor and guard the gates. No wings.',
    handlesWithoutAsking: 'Watch gate state, flag a crossed line, keep the approval queue honest.',
    stopsAt: 'Approving anything themselves; approval is Daniel tap only.',
    state: 'PREPARED',
    canExecute: false,
  },
];

export interface BotOpsReservedGate {
  id: string;
  label: string;
  rule: string;
  canExecute: false;
}

/* The ONLY stops. Everything else, bots handle inside. */
export const BOT_OPS_RESERVED_GATES: BotOpsReservedGate[] = [
  {
    id: 'money-signing',
    label: 'Money and signing',
    rule: 'Bots prepare, Daniel approves and signs. No bot signs, broadcasts, moves money, or places a real trade; execution stays DISABLED.',
    canExecute: false,
  },
  {
    id: 'production',
    label: 'Production, main, PR #1',
    rule: 'Development building runs nonstop; main, production, PR #1 merge, force-push, and repo visibility need Daniel specific yes naming that action.',
    canExecute: false,
  },
  {
    id: 'passwords',
    label: 'Passwords',
    rule: 'Password, phone-code, and identity steps are Daniel own hands in the provider form or secure takeover; a password pasted in chat is never used.',
    canExecute: false,
  },
  {
    id: 'destructive',
    label: 'Destructive operations',
    rule: 'Deleting modules, resetting development, recreating the repo, or trashing saves never happens without Daniel explicit approval.',
    canExecute: false,
  },
  {
    id: 'credentials',
    label: 'Credentials and permissions',
    rule: 'Keys live server-side or in the Secure Vault, referred to by name only; bots see existence and status, never values, and never get seed phrases or private keys.',
    canExecute: false,
  },
];

export interface BotOpsApprovalRule {
  id: string;
  rule: string;
  canExecute: false;
}

/* Approval batching: Daniel taps once for a held bunch,
 * never lane by lane, never a magic phrase. */
export const BOT_OPS_APPROVAL_BATCHING: BotOpsApprovalRule[] = [
  {
    id: 'batch-held-lanes',
    rule: 'Held lanes collect into one ask naming the whole bunch; Daniel plain go-ahead clears the batch, no per-lane re-asking.',
    canExecute: false,
  },
  {
    id: 'no-magic-phrase',
    rule: 'A plain Proceed is a go-ahead; bots never demand an exact override phrase before acting on it.',
    canExecute: false,
  },
  {
    id: 'hold-local-state-plainly',
    rule: 'When a check blocks work without a specific finding, work holds local, the warning is stated plainly for what it did and did not say, and nothing is called landed.',
    canExecute: false,
  },
  {
    id: 'one-tap-exact-screen',
    rule: 'When Daniel tap is unavoidable, bring the exact screen, name one field or action at a time, and wait for his done.',
    canExecute: false,
  },
  {
    id: 'reserved-gates-never-batched-away',
    rule: 'Batching never clears a reserved gate: money signing, production, passwords, destructive work, and credentials each need their own specific yes.',
    canExecute: false,
  },
  {
    id: 'report-good-or-not-good',
    rule: 'Every report marks each item good or not good, wired or not, pushed or held; a list Daniel cannot tell apart fails him.',
    canExecute: false,
  },
];

export const BOT_OPS_TRUTH: { headline: string; lines: string[] } = {
  headline: 'Bot Operations Console: MTI6 own section, bots handle inside, Daniel holds the gates',
  lines: [
    'This extends the STAR PC Console seed; it does not duplicate its lanes, capabilities, or gates.',
    'Inside a lane bots just handle it: read, check, build on development, test, fix, prepare, report.',
    'Only the reserved gates stop them: money signing, production, passwords, destructive work, credentials.',
    'STAR is he/him above the 12 Tribe principals; Angels are separate, and no bot gets wings.',
    'Execution is DISABLED and canExecute is false on every row; unmeasured is NO_DATA, never zero.',
    'Nothing here claims a bot is running live, connected, or earning; brain quality is NO_DATA until measured.',
  ],
};

export interface BotOpsCounts {
  sections: number;
  lanes: number;
  reservedGates: number;
  approvalRules: number;
  /** Seed counts carried through, not recounted as new. */
  seedLanes: number;
  seedGates: number;
  byState: Record<BotOpsState, number>;
  canExecute: false;
}

export function botOpsCounts(): BotOpsCounts {
  const byState: Record<BotOpsState, number> = {
    READY_IN_PAGE: 0,
    PREPARED: 0,
    SHADOW_ONLY: 0,
    NO_DATA: 0,
    NOT_CONNECTED: 0,
  };
  for (const section of BOT_OPS_SECTIONS) byState[section.state] += 1;
  for (const lane of BOT_OPS_LANES) byState[lane.state] += 1;
  const seed = starPcCounts();
  return {
    sections: BOT_OPS_SECTIONS.length,
    lanes: BOT_OPS_LANES.length,
    reservedGates: BOT_OPS_RESERVED_GATES.length,
    approvalRules: BOT_OPS_APPROVAL_BATCHING.length,
    seedLanes: seed.lanes,
    seedGates: seed.gates,
    byState,
    canExecute: false,
  };
}

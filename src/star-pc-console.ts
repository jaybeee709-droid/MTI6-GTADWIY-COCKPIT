/* STAR PC Console — Bot Operations data (2026-12-28).
 *
 * Daniel's direction: build the bots up toward PC Muse app
 * ability, in a new Bot Operations section that looks like the
 * PC Muse app, with STAR at the top and the Muse mascot under
 * STAR. This module is the honest data behind that shell: what
 * each lane is, what the bot would do, what Daniel taps, and
 * the next build step toward PC-level ability.
 *
 * Truth discipline: this is an in-page shell and a build-up
 * map, not a running workforce. Bot runtime is OFF / shadow.
 * Browser Manager is Stage 0 shadow only (WOULD_ALLOW /
 * WOULD_DENY recorded, no live fetch, no sign-in, no form
 * submit by bots). Financial execution is DISABLED by design.
 * Money, main / PR #1 / production, and secrets gates need
 * Daniel's specific yes. Seed phrases and private keys are
 * never collected, shown, or stored. Nothing here claims a
 * bot is running in the background or connected to a provider
 * just because a seam or a stored key exists:
 * KEY STORED is not connected.
 */

export type StarPcState =
  | 'READY_IN_PAGE'
  | 'SHADOW_ONLY'
  | 'PREPARED'
  | 'NEEDS_DANIEL_YES'
  | 'NOT_CONNECTED'
  | 'FORBIDDEN';

export interface StarPcLane {
  id: string;
  title: string;
  /** Short text glyph for the lane rail. Text only, no emoji. */
  icon: string;
  summary: string;
  state: StarPcState;
  /** What the bot does in this lane, at its honest current state. */
  botDoes: string;
  /** The one tap / decision Daniel makes in this lane. */
  danielTap: string;
  /** Next build step toward PC Muse app ability. */
  nextBuild: string;
}

export const STAR_PC_LANES: StarPcLane[] = [
  {
    id: 'chat-voice',
    title: 'Chat & voice',
    icon: 'CH',
    summary: 'Talk to STAR in the page, type or speak, one plain answer back.',
    state: 'READY_IN_PAGE',
    botDoes:
      'STAR answers in-page from local knowledge and prepared records; voice in and out stays in this page session.',
    danielTap: 'Tap STAR, talk or type. No approval needed to ask.',
    nextBuild:
      'Route harder questions to a tested provider only after Daniel authorizes STAR routing for it.',
  },
  {
    id: 'browser-work',
    title: 'Browser work',
    icon: 'BR',
    summary: 'Bots opening pages, reading, signing in, and filling forms like PC Muse.',
    state: 'SHADOW_ONLY',
    botDoes:
      'Browser Manager Stage 0 shadow only: it records WOULD_ALLOW / WOULD_DENY decisions. Bots do not fetch pages, sign in, or submit forms.',
    danielTap: 'Nothing to tap yet. A live-fetch ruling from Daniel comes first.',
    nextBuild:
      'After Daniel rules on live fetch: one read-only page fetch lane with an approval card per site.',
  },
  {
    id: 'files-saves',
    title: 'Files & saves',
    icon: 'FL',
    summary: 'Keep exact code and records saved in more than one place, leg by leg.',
    state: 'PREPARED',
    botDoes:
      'Prepares the save checklist (repo, Drive, OneDrive, email record) and names each leg done or not done; it does not claim a save it did not verify.',
    danielTap: 'Tap approve when a save needs his account sign-in.',
    nextBuild:
      'One-tap save packet that reports every destination leg with its own verified state.',
  },
  {
    id: 'code-push',
    title: 'Code & push',
    icon: 'CD',
    summary: 'Build lanes on development, test, fix CI, push, verify in preview.',
    state: 'PREPARED',
    botDoes:
      'Prepares build lanes and checks against the live development head; main stays frozen and PR #1 stays on hold.',
    danielTap: 'Tap the approval card if the system shows one for a push to development.',
    nextBuild:
      'Lane board in Bot Operations showing each lane head, CI state for that exact head, and next step.',
  },
  {
    id: 'apis-keys',
    title: 'APIs & keys',
    icon: 'API',
    summary: 'Provider registry, keyless legs first, keys stored by name only.',
    state: 'PREPARED',
    botDoes:
      'Tracks providers honestly: seam ready, key stored, connection tested, or not connected are different states and are never merged.',
    danielTap: 'One secure card at a time when a key must be copied; values never go in chat.',
    nextBuild:
      'Dated probe results per leg in the console, with rate-limit hard stops shown, not retried.',
  },
  {
    id: 'email-drives',
    title: 'Email & drives',
    icon: '@',
    summary: 'Read handoff mail, save records to email and drives, find old packets.',
    state: 'NOT_CONNECTED',
    botDoes:
      'The in-page bots have no mailbox or drive connection of their own; nothing is read or sent from this shell.',
    danielTap: 'Approve a sign-in or a send when that lane is built; sends always need his yes.',
    nextBuild:
      'Read-only handoff-mail search first, with send kept behind a per-message approval.',
  },
  {
    id: 'maps-cameras',
    title: 'Maps & cameras',
    icon: 'MAP',
    summary: 'World Map, public cameras, and free public feeds, labelled honestly.',
    state: 'PREPARED',
    botDoes:
      'Shows prepared map and public-camera seams; stills and satellites are never labelled as live video.',
    danielTap: 'Pick the place or camera. Private homes and private feeds are never fetched.',
    nextBuild:
      'Per-feed state chips (public feed, still image, not connected) on every camera tile.',
  },
  {
    id: 'trading-watch',
    title: 'Trading watch',
    icon: 'TR',
    summary: 'Watch, learn, and prepare. Observe only, never trade.',
    state: 'PREPARED',
    botDoes:
      'Observe and prepare only: timeframes, indicators, and hypothetical bot talk. No orders, no payout or balance claims, no profit promised.',
    danielTap: 'Manual UP / DOWN practice taps stay practice. Real trades need a separate ruling.',
    nextBuild:
      'Dated observe-only readings with NO_DATA shown plainly where a feed is not connected.',
  },
  {
    id: 'wallet-watch',
    title: 'Wallet watch-only',
    icon: 'W',
    summary: 'Public address watch-only. No signing, no moving assets, ever from here.',
    state: 'NEEDS_DANIEL_YES',
    botDoes:
      'Nothing yet: no wallet is hooked up and no address is recorded. With a public address it could only watch public chain data.',
    danielTap: 'Give a public watch-only address if he wants watching. Seed and private keys: never.',
    nextBuild:
      'Watch-only balance and activity view labelled NO_DATA until a public address is provided.',
  },
  {
    id: 'approvals-safety',
    title: 'Approvals & safety',
    icon: 'OK',
    summary: 'One card at a time, gates named plainly, nothing crosses without Daniel.',
    state: 'READY_IN_PAGE',
    botDoes:
      'Shows every gate and its state in the page and stops at each one; a blanket yes never replaces a specific yes.',
    danielTap: 'Tap approve or skip on the one card in front of him.',
    nextBuild:
      'Approval queue in Bot Operations with the exact action, destination, and expiry on each card.',
  },
];

export interface StarPcCapability {
  id: string;
  capability: string;
  /** What the PC Muse app can do. */
  pcMuse: string;
  /** What STAR bots can honestly do now. */
  starBotsNow: string;
  /** The next build step that closes the gap. */
  buildUpNext: string;
  state: StarPcState;
}

export const STAR_PC_CAPABILITIES: StarPcCapability[] = [
  {
    id: 'chat-answer',
    capability: 'Chat and answer in plain words',
    pcMuse: 'Full chat with tools behind it.',
    starBotsNow: 'STAR chat shell in-page with local answers; no provider routing authorized by default.',
    buildUpNext: 'Authorize STAR routing per tested provider, one at a time.',
    state: 'READY_IN_PAGE',
  },
  {
    id: 'voice-talk',
    capability: 'Voice in and voice out',
    pcMuse: 'Talk and listen hands-free.',
    starBotsNow: 'Voice controls prepared in-page; device proof on the Galaxy is unmeasured.',
    buildUpNext: 'Measure voice on the Galaxy and label the result honestly.',
    state: 'PREPARED',
  },
  {
    id: 'browser-open-read',
    capability: 'Open and read web pages',
    pcMuse: 'Opens pages and reads them for Daniel.',
    starBotsNow: 'Shadow only: Browser Manager Stage 0 records decisions, bots fetch nothing.',
    buildUpNext: 'Daniel live-fetch ruling, then one read-only fetch lane.',
    state: 'SHADOW_ONLY',
  },
  {
    id: 'browser-sign-in-forms',
    capability: 'Sign in and fill forms',
    pcMuse: 'Signs in with saved logins and submits forms after approval.',
    starBotsNow: 'Not connected: bots do not sign in or submit forms.',
    buildUpNext: 'Secure-card sign-in lane, one site at a time, approval per submit.',
    state: 'NOT_CONNECTED',
  },
  {
    id: 'files-read-write',
    capability: 'Read, write, and organize files',
    pcMuse: 'Works directly in folders and documents.',
    starBotsNow: 'Save packets prepared and checked leg by leg; no direct drive access from the shell.',
    buildUpNext: 'Verified save-leg board inside Bot Operations.',
    state: 'PREPARED',
  },
  {
    id: 'code-build-push',
    capability: 'Write code, test, and push',
    pcMuse: 'Builds in parallel lanes, tests, pushes to development.',
    starBotsNow: 'Build lanes prepared against the live development head; main frozen, PR #1 on hold.',
    buildUpNext: 'Lane board with exact head and CI state per lane.',
    state: 'PREPARED',
  },
  {
    id: 'api-connect',
    capability: 'Connect APIs with fallbacks',
    pcMuse: 'Signs up free, stores keys securely, wires providers in.',
    starBotsNow: 'Registry and seams prepared; key stored is not connected, tested is not STAR-authorized.',
    buildUpNext: 'Dated probe chip per provider leg, hard stop on rate limits.',
    state: 'PREPARED',
  },
  {
    id: 'email-drives-work',
    capability: 'Work email and drives',
    pcMuse: 'Searches mail, saves records, uploads exact code.',
    starBotsNow: 'Not connected from this shell; no mail is read or sent by in-page bots.',
    buildUpNext: 'Read-only handoff search, sends behind per-message approval.',
    state: 'NOT_CONNECTED',
  },
  {
    id: 'background-runtime',
    capability: 'Run in the background on its own',
    pcMuse: 'Background workers keep lanes moving while Daniel is away.',
    starBotsNow: 'Bot runtime is OFF / shadow. No bot runs on its own; enforcement is off.',
    buildUpNext: 'Runtime ruling from Daniel before any worker runs unattended.',
    state: 'NEEDS_DANIEL_YES',
  },
  {
    id: 'approvals-cards',
    capability: 'Approval cards, one at a time',
    pcMuse: 'One secure card per action; Daniel only taps.',
    starBotsNow: 'Gate list and approval states shown in-page; cards stay one at a time.',
    buildUpNext: 'Approval queue with exact action, destination, and expiry.',
    state: 'READY_IN_PAGE',
  },
  {
    id: 'money-execution',
    capability: 'Move money or place trades',
    pcMuse: 'Never moves money without Daniel specific yes for that action.',
    starBotsNow: 'Execution is DISABLED by design. Trading is observe and prepare only.',
    buildUpNext: 'No build step: stays disabled unless Daniel rules otherwise, specifically.',
    state: 'FORBIDDEN',
  },
  {
    id: 'seed-private-keys',
    capability: 'Hold seed phrases or private keys',
    pcMuse: 'Never collects seed phrases or private keys.',
    starBotsNow: 'Never collected, shown, or stored. Public watch-only address only.',
    buildUpNext: 'No build step: forbidden permanently.',
    state: 'FORBIDDEN',
  },
];

export interface StarPcGate {
  id: string;
  label: string;
  rule: string;
}

export const STAR_PC_GATES: StarPcGate[] = [
  {
    id: 'main-pr1-production',
    label: 'Main, PR #1, production',
    rule: 'Never merge PR #1, touch main or production, force-push, or reset development without Daniel specific yes naming that action.',
  },
  {
    id: 'money-trades',
    label: 'Money and trades',
    rule: 'No financial execution of any kind. Execution stays DISABLED; trading watch is observe and prepare only, and any money step needs Daniel specific yes.',
  },
  {
    id: 'seed-private-never',
    label: 'Seed and private keys: never',
    rule: 'Seed phrases and private keys are never collected, shown, typed, or stored. Wallet watching uses a public address only.',
  },
  {
    id: 'card-phone-id-skip',
    label: 'Card, phone, or ID: skip',
    rule: 'If a sign-up asks for a card, phone number, or ID, skip it and list it for Daniel. A card step needs his specific yes for that named service and its exact terms.',
  },
  {
    id: 'keys-netlify-by-name',
    label: 'Keys in Netlify, by name',
    rule: 'Key values go only into Netlify encrypted fields or the Secure Vault, referred to by name. Values never go in chat, code, GitHub, or screenshots.',
  },
  {
    id: 'runtime-live-fetch-ruling',
    label: 'Runtime and live fetch need a ruling',
    rule: 'Bot runtime stays OFF / shadow and Browser Manager stays Stage 0 shadow until Daniel rules otherwise. Bots do not browse, sign in, or submit forms before that ruling.',
  },
  {
    id: 'secrets-approval',
    label: 'Secrets and permissions',
    rule: 'Credentials, keys, permissions, and security settings change only with Daniel specific yes. A stored key never silently connects STAR to a provider.',
  },
];

export const STAR_PC_TRUTH: { headline: string; lines: string[] } = {
  headline: 'STAR PC Console: an in-page shell building toward PC Muse ability',
  lines: [
    'This Bot Operations shell lives in the page: STAR at the top, the Muse mascot under STAR, then the lanes.',
    'Bot runtime is OFF / shadow. No bot is running in the background and none is claimed to be.',
    'Browser Manager is Stage 0 shadow only: decisions are recorded, pages are not fetched, nobody signs in.',
    'Financial execution is DISABLED by design. Trading watch observes and prepares only.',
    'Nothing here is claimed connected just because a seam exists or a key is stored.',
    'Money, main / PR #1 / production, and secrets gates need Daniel specific yes, every time.',
    'Seed phrases and private keys are never collected. Public watch-only address only.',
  ],
};

export interface StarPcCounts {
  lanes: number;
  capabilities: number;
  gates: number;
  /** State census over lanes + capabilities; sums to lanes + capabilities. */
  byState: Record<StarPcState, number>;
}

export function starPcCounts(): StarPcCounts {
  const byState: Record<StarPcState, number> = {
    READY_IN_PAGE: 0,
    SHADOW_ONLY: 0,
    PREPARED: 0,
    NEEDS_DANIEL_YES: 0,
    NOT_CONNECTED: 0,
    FORBIDDEN: 0,
  };
  for (const lane of STAR_PC_LANES) byState[lane.state] += 1;
  for (const cap of STAR_PC_CAPABILITIES) byState[cap.state] += 1;
  return {
    lanes: STAR_PC_LANES.length,
    capabilities: STAR_PC_CAPABILITIES.length,
    gates: STAR_PC_GATES.length,
    byState,
  };
}

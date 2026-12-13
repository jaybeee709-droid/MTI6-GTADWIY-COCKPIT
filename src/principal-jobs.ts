/**
 * Tribe Principal Job Cards (v247) — one card per Tribe principal,
 * in Revelation-7 order, describing the job each principal
 * ACTUALLY does in the app.
 *
 * HONESTY NOTE (read before believing a card): the code assigns
 * NO fixed role to any principal. All 12 start UNASSIGNED
 * (src/worlds-data.ts); roles come from the closed list in
 * src/principal-assignments.ts — the directive's 12 (Research,
 * Builder, Knowledge, Intelligence, Yield, Risk, Security,
 * Routing, Operations, Monitoring, Wallet, Automation) — and are
 * OWNER-assigned at runtime. 'Analysis' is a LEGACY role only:
 * loadable from older records, never offered, refused for new
 * assignments (Registry D2). Money Radar routes work orders to
 * whichever principal currently HOLDS a role
 * (src/money-radar.ts principalForRole), or to the UNASSIGNED
 * POOL when nobody holds it. The Builder track assigns role
 * 'Builder' to a principal when a build-queue item is assigned
 * to them (src/worlds/BotOperations.tsx). So every card's `role`
 * is null (UNASSIGNED by default) with a note — inventing a
 * fixed role per principal would be fabrication.
 *
 * What IS fixed per principal is the seeded Scout assignment in
 * src/web-harvest.ts (v229/v232/v236): one CORS-verified keyless
 * source each (plus four camera-discovery Scouts). That is the
 * job each card describes, with the APIs named from the registry
 * data (API names only — never keys, URLs with keys, or values).
 *
 * Server work (2026-12-12/13, Daniel: "Server bots now" /
 * "Enable them all"): STAR (he/him) supervises ALL 12 principals
 * + one recorded worker each on the server tick — DEX practice
 * quote observation, pair/pool/RPC/network/market research, one
 * API discovery/acquisition task and one lawful harvester lane
 * per principal per tick, all rotating assignments. The Netlify
 * schedule fires only on published production; preview ticks are
 * driven (Muse scheduled worker / app button, 5-minute server
 * rate limit). In-page workers remain record systems and the
 * in-page runtime still runs only while the page is open — the
 * two runtimes are never conflated on a card.
 *
 * Limits are the platform's own law: the pipeline ends at
 * PREPARED; execution is DISABLED; nothing here executes,
 * signs, broadcasts, or moves money, and no earnings, fills,
 * score or winrate is claimed from practice/research records.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';

export interface PrincipalJob {
  /** Canonical principal id, e.g. 'tribe-judah'. */
  principalId: string;
  /** Display name, e.g. 'JUDAH'. */
  principal: string;
  /** Assigned role from the closed role list, or null: no
   * principal carries a fixed role in code — roles are
   * owner-assigned at runtime. */
  role: string | null;
  /** Why role is what it is. */
  roleNote: string;
  /** One-line job. */
  job: string;
  /** What the principal actually does in the app. */
  whatItDoes: string[];
  /** What it never does — the boundaries. */
  neverDoes: string[];
  /** Provider/source APIs the work uses, by name only. */
  apis: string[];
  /** Hard limits on the job. */
  limits: string[];
}

const NEVER_DOES: string[] = [
  'Never executes, trades, signs, broadcasts, or moves money — the pipeline ends at PREPARED and the owner acts.',
  'Never auto-trusts what it harvests: harvest excerpts are RAW discovery, candidates stay UNVERIFIED until the owner\'s gate.',
  'Never writes VERIFIED — verification is a separate owner process; Bot Memory refuses VERIFIED at the write path.',
  'Never executes on the server tick either: server work is practice/research observation + recorded assignments only (execution DISABLED), and a tick that did not record itself is never claimed.',
  'Never bypasses lawful collection: official API/feed/dataset/RSS/node/owner-import first, permitted public page last; blocked means recorded NO_DATA/QUEUED, never paywall/CAPTCHA/ToS evasion or private harvesting.',
];

const SCOUT_LIMITS: string[] = [
  'Scout harvest is in-page only, while Bot Operations stays open, on a 15-minute cadence at most; browser reads only — a source that does not send Access-Control-Allow-Origin: * records FAILED, never silently.',
  'Server tick: STAR-supervised practice/research + harvester/API-discovery assignments, one recorded worker per principal; Netlify schedule fires only on published production, preview ticks are driven and rate-limited to one per 5 minutes server-side.',
  'Excerpts capped at 1,500 chars; the RAW store is bounded at 200 records.',
  'Recorded work only: a principal is never displayed as "live" — only its recorded work (in-page or server tick record) is shown; UNKNOWN is never zero.',
];

/** Rotating server assignments every principal carries (identity
 * permanent, assignment rotates) + the source families those
 * assignments read, by name only. Appended to every card below
 * so no card understates the server runtime. */
const SERVER_WORK: string[] = [
  'Server tick (STAR supervises): rotates through DEX practice quote observation (Jupiter, quote-only, WOULD_WATCH/WOULD_SKIP), DexScreener pair research, GeckoTerminal pool research, DefiLlama chain TVL, Curve pools, dYdX perp markets, mempool.space Bitcoin tip, Solana/Ethereum/Base public RPC, and CoinGecko market research (keyed only when configured server-side; otherwise NOT_CONFIGURED).',
  'Server tick: holds one lawful harvester lane per tick (12 lanes, all covered once per tick, every lane over 12 ticks) and one API discovery/acquisition task (keyless probed live; free-key queued for existing-account check → Secure Vault signup → Netlify env, never auto-signed-up, no bypass/card/KYC).',
  'DEX Practice (page-open, Days 1–7): carries assigned practice tasks across the 58 Crypto workspaces at each workspace ladderTop, including depth-check evidence where a DEX depth mount exists; gaps record lessons.',
];
const SERVER_APIS: string[] = [
  'Jupiter (quote-only)', 'DexScreener', 'GeckoTerminal', 'DefiLlama',
  'Curve', 'dYdX indexer', 'mempool.space',
  'Public RPC (Solana/Ethereum/Base)', 'CoinGecko (server, keyed when configured)',
];

const ROUTED_WORK: string =
  'Receives role-routed Bot Work Queue orders when the owner assigns it a role — Money Radar verification orders route to the Yield role, decline reviews to Risk, capital-flow reviews to Analysis, and build-queue items assign the Builder role.';

const SCOUT_JOBS: PrincipalJob[] = [
  {
    principalId: 'tribe-judah',
    principal: 'JUDAH',
    role: null,
    roleNote:
      'No fixed role in code — all principals start UNASSIGNED; roles are owner-assigned from the closed list (principal-assignments.ts).',
    job: 'Scouts CoinGecko market prices and hunts Texas traffic-camera services.',
    whatItDoes: [
      'Harvests the seeded CoinGecko Markets source (PRICES) into the bounded RAW store via the governed web-harvest.',
      'Runs the v236 camera-discovery Scout: searches the ArcGIS portal for Texas "traffic cameras" Feature Services and brings back RAW discovery for hand-probing.',
      ROUTED_WORK,
    ],
    neverDoes: NEVER_DOES,
    apis: ['CoinGecko', 'ArcGIS portal search'],
    limits: SCOUT_LIMITS,
  },
  {
    principalId: 'tribe-reuben',
    principal: 'REUBEN',
    role: null,
    roleNote:
      'No fixed role in code — all principals start UNASSIGNED; roles are owner-assigned from the closed list (principal-assignments.ts).',
    job: 'Scouts the Coinbase ETH spot price and hunts Arizona traffic-camera services.',
    whatItDoes: [
      'Harvests the seeded Coinbase ETH Spot source (PRICES) into the bounded RAW store via the governed web-harvest.',
      'Runs the v236 camera-discovery Scout: searches the ArcGIS portal for Arizona "traffic cameras" Feature Services and brings back RAW discovery for hand-probing.',
      ROUTED_WORK,
    ],
    neverDoes: NEVER_DOES,
    apis: ['Coinbase', 'ArcGIS portal search'],
    limits: SCOUT_LIMITS,
  },
  {
    principalId: 'tribe-gad',
    principal: 'GAD',
    role: null,
    roleNote:
      'No fixed role in code — all principals start UNASSIGNED; roles are owner-assigned from the closed list (principal-assignments.ts).',
    job: 'Scouts the DefiLlama protocol index and hunts Pennsylvania traffic-camera services.',
    whatItDoes: [
      'Harvests the seeded DefiLlama Protocols source into the bounded RAW store via the governed web-harvest — the same index the DEX/Bridge/Pool/Vault scans classify.',
      'Runs the v236 camera-discovery Scout: searches the ArcGIS portal for Pennsylvania "traffic cameras" Feature Services and brings back RAW discovery for hand-probing.',
      ROUTED_WORK,
    ],
    neverDoes: NEVER_DOES,
    apis: ['DefiLlama', 'ArcGIS portal search'],
    limits: SCOUT_LIMITS,
  },
  {
    principalId: 'tribe-asher',
    principal: 'ASHER',
    role: null,
    roleNote:
      'No fixed role in code — all principals start UNASSIGNED; roles are owner-assigned from the closed list (principal-assignments.ts).',
    job: 'Scouts DefiLlama chain data and hunts Colorado traffic-camera services.',
    whatItDoes: [
      'Harvests the seeded DefiLlama Chains source into the bounded RAW store via the governed web-harvest.',
      'Runs the v236 camera-discovery Scout: searches the ArcGIS portal for Colorado "traffic cameras" Feature Services and brings back RAW discovery for hand-probing.',
      ROUTED_WORK,
    ],
    neverDoes: NEVER_DOES,
    apis: ['DefiLlama', 'ArcGIS portal search'],
    limits: SCOUT_LIMITS,
  },
  {
    principalId: 'tribe-naphtali',
    principal: 'NAPHTALI',
    role: null,
    roleNote:
      'No fixed role in code — all principals start UNASSIGNED; roles are owner-assigned from the closed list (principal-assignments.ts).',
    job: 'Scouts DefiLlama stablecoin data.',
    whatItDoes: [
      'Harvests the seeded DefiLlama Stablecoins source (PRICES) into the bounded RAW store via the governed web-harvest.',
      ROUTED_WORK,
    ],
    neverDoes: NEVER_DOES,
    apis: ['DefiLlama'],
    limits: SCOUT_LIMITS,
  },
  {
    principalId: 'tribe-manasseh',
    principal: 'MANASSEH',
    role: null,
    roleNote:
      'No fixed role in code — all principals start UNASSIGNED; roles are owner-assigned from the closed list (principal-assignments.ts).',
    job: 'Scouts DefiLlama fee data.',
    whatItDoes: [
      'Harvests the seeded DefiLlama Fees source into the bounded RAW store via the governed web-harvest.',
      ROUTED_WORK,
    ],
    neverDoes: NEVER_DOES,
    apis: ['DefiLlama'],
    limits: SCOUT_LIMITS,
  },
  {
    principalId: 'tribe-simeon',
    principal: 'SIMEON',
    role: null,
    roleNote:
      'No fixed role in code — all principals start UNASSIGNED; roles are owner-assigned from the closed list (principal-assignments.ts).',
    job: 'Scouts Pendle fixed-yield markets on Ethereum.',
    whatItDoes: [
      'Harvests the seeded Pendle Markets ETH source (YIELDS) into the bounded RAW store via the governed web-harvest.',
      ROUTED_WORK,
    ],
    neverDoes: NEVER_DOES,
    apis: ['Pendle'],
    limits: SCOUT_LIMITS,
  },
  {
    principalId: 'tribe-levi',
    principal: 'LEVI',
    role: null,
    roleNote:
      'No fixed role in code — all principals start UNASSIGNED; roles are owner-assigned from the closed list (principal-assignments.ts).',
    job: 'Scouts Hacker News top stories.',
    whatItDoes: [
      'Harvests the seeded Hacker News Top Stories source (NEWS) into the bounded RAW store via the governed web-harvest.',
      ROUTED_WORK,
    ],
    neverDoes: NEVER_DOES,
    apis: ['Hacker News'],
    limits: SCOUT_LIMITS,
  },
  {
    principalId: 'tribe-issachar',
    principal: 'ISSACHAR',
    role: null,
    roleNote:
      'No fixed role in code — all principals start UNASSIGNED; roles are owner-assigned from the closed list (principal-assignments.ts).',
    job: 'Scouts DefiLlama yield pools.',
    whatItDoes: [
      'Harvests the seeded DefiLlama Pools source (YIELDS) into the bounded RAW store via the governed web-harvest — the same yields feed Money Radar diffs against its baseline.',
      ROUTED_WORK,
    ],
    neverDoes: NEVER_DOES,
    apis: ['DefiLlama'],
    limits: SCOUT_LIMITS,
  },
  {
    principalId: 'tribe-zebulun',
    principal: 'ZEBULUN',
    role: null,
    roleNote:
      'No fixed role in code — all principals start UNASSIGNED; roles are owner-assigned from the closed list (principal-assignments.ts).',
    job: 'Scouts DexScreener pair data for ETH.',
    whatItDoes: [
      'Harvests the seeded DexScreener Search ETH source (PAIRS) into the bounded RAW store via the governed web-harvest.',
      ROUTED_WORK,
    ],
    neverDoes: NEVER_DOES,
    apis: ['DexScreener'],
    limits: SCOUT_LIMITS,
  },
  {
    principalId: 'tribe-joseph',
    principal: 'JOSEPH',
    role: null,
    roleNote:
      'No fixed role in code — all principals start UNASSIGNED; roles are owner-assigned from the closed list (principal-assignments.ts).',
    job: 'Scouts the Fear & Greed Index.',
    whatItDoes: [
      'Harvests the seeded Fear & Greed Index source into the bounded RAW store via the governed web-harvest.',
      ROUTED_WORK,
    ],
    neverDoes: NEVER_DOES,
    apis: ['Alternative.me'],
    limits: SCOUT_LIMITS,
  },
  {
    principalId: 'tribe-benjamin',
    principal: 'BENJAMIN',
    role: null,
    roleNote:
      'No fixed role in code — all principals start UNASSIGNED; roles are owner-assigned from the closed list (principal-assignments.ts).',
    job: 'Scouts the Honeypot.is check for WETH.',
    whatItDoes: [
      'Harvests the seeded Honeypot.is WETH Check source into the bounded RAW store via the governed web-harvest — the same honeypot check that gates every Swap Desk handoff.',
      ROUTED_WORK,
    ],
    neverDoes: NEVER_DOES,
    apis: ['Honeypot.is'],
    limits: SCOUT_LIMITS,
  },
];

export const PRINCIPAL_JOBS: PrincipalJob[] = SCOUT_JOBS.map((job) => ({
  ...job,
  whatItDoes: [...job.whatItDoes, ...SERVER_WORK],
  apis: [...new Set([...job.apis, ...SERVER_APIS])],
}));

/** One card per principal, in the canonical Revelation-7 order
 * (TRIBE_PRINCIPALS). The array above is written in that order;
 * this lookup accepts either the canonical id ('tribe-judah')
 * or the display name ('JUDAH'). */
export function getJobForPrincipal(principalId: string): PrincipalJob | null {
  const key = principalId.trim().toLowerCase();
  const found =
    PRINCIPAL_JOBS.find((j) => j.principalId.toLowerCase() === key) ??
    PRINCIPAL_JOBS.find((j) => j.principal.toLowerCase() === key);
  return found ?? null;
}

/** The canonical principal order, for any surface that renders
 * the cards in roster order. */
export const PRINCIPAL_JOB_ORDER: string[] = TRIBE_PRINCIPALS.map((p) => p.id);

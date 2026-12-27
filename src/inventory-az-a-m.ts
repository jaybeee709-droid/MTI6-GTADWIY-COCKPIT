/* Inventory A-Z, boxes A-M (lane AZ-1, 2026-12-24).
 *
 * Daniel: "Fill inventory boxes bots know what do smart. Fill A-Z
 * each box dont miss." This file is the A-M half: 13 filled boxes,
 * one per letter, each a real MTI6 inventory domain. A box tells a
 * bot what is in it, whose job it is, the smart ordered steps to
 * follow, what to check before acting, what to never do, when to
 * stop and escalate to the owner, and what evidence proves success.
 *
 * Truth discipline: honestState never claims live/verified without
 * dated measured evidence in the box. KEY_STORED is not connected,
 * DISCOVERED is not verified, structure is not device proof, and
 * UNKNOWN / UNMEASURED / NO_DATA are never read as zero.
 *
 * Observe / prepare only, always: execution 'DISABLED',
 * canExecute false, guaranteedProfit false on every box. This
 * module fetches nothing, holds no secret value, moves no money,
 * and ends every lane at PREPARED for owner review. Wallet EXECUTE
 * remains disabled by design.
 *
 * Pure data + validation. No fetch, no fs, no storage, no secrets.
 */

export type InventoryAzLetterAM =
  | 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G'
  | 'H' | 'I' | 'J' | 'K' | 'L' | 'M';

/** Honest states only. Deliberately no bare LIVE / VERIFIED value:
 *  a box may describe dated recorded evidence in its text, but its
 *  state word stays at the level actually proven for the whole box. */
export type InventoryAzHonestState =
  | 'NOT_CONNECTED'
  | 'KEY_STORED_NOT_CONNECTED'
  | 'UNVERIFIED'
  | 'UNMEASURED'
  | 'NO_DATA'
  | 'DESIGN_ONLY'
  | 'SHADOW_ONLY'
  | 'PARTIALLY_CONNECTED_UNVERIFIED'
  | 'PREPARED_ONLY';

export interface InventoryAzBox {
  letter: InventoryAzLetterAM;
  /** Real MTI6 inventory domain for this letter. */
  topic: string;
  /** What inventory actually lives in this box. */
  whatIsInBox: readonly string[];
  /** Which bot role / Tribe / STAR owns the work in this box. */
  botJob: string;
  /** Ordered concrete steps a bot follows, smart order. */
  smartSteps: readonly string[];
  /** Checks that must pass before any action in this box. */
  checksBeforeActing: readonly string[];
  /** Hard nevers for this box. */
  neverDo: readonly string[];
  /** Stop-and-ask-the-owner triggers. */
  escalateToOwnerWhen: readonly string[];
  /** Evidence that proves the work succeeded (not a claim). */
  successEvidence: readonly string[];
  honestState: InventoryAzHonestState;
  execution: 'DISABLED';
  canExecute: false;
  guaranteedProfit: false;
}

const box = (
  letter: InventoryAzLetterAM,
  topic: string,
  whatIsInBox: readonly string[],
  botJob: string,
  smartSteps: readonly string[],
  checksBeforeActing: readonly string[],
  neverDo: readonly string[],
  escalateToOwnerWhen: readonly string[],
  successEvidence: readonly string[],
  honestState: InventoryAzHonestState,
): InventoryAzBox => ({
  letter, topic, whatIsInBox, botJob, smartSteps, checksBeforeActing,
  neverDo, escalateToOwnerWhen, successEvidence, honestState,
  execution: 'DISABLED', canExecute: false, guaranteedProfit: false,
});

export const INVENTORY_AZ_A_M: readonly InventoryAzBox[] = [
  box(
    'A', 'APIs and Providers',
    [
      'API registry entries and keyless/keyed seams, each with its recorded state word',
      'Provider records (AI, market, weather, geo, chain data) with free-first tier notes',
      'Gateway probe results with dates, kept separate from registry claims',
      'Rate-limit, quota, and terms notes per provider, including excluded providers',
    ],
    'ISSACHAR (research/prepare) owns the registry; STAR routes only after a provider reaches PROVIDER AVAILABLE',
    [
      '1. Read the registry entry and its state word before touching anything; note the as-of date',
      '2. Classify the need (data family, freshness, keyed or keyless) and pick the free route first',
      '3. Check quota/rate-limit notes and whether a stored key exists by name only, never by value',
      '4. Prepare a dated probe plan (endpoint family, expected shape, failure words) ending at PREPARED',
      '5. Record the outcome with its date and downgrade stale claims instead of repeating them',
    ],
    [
      'State ladder is respected: KEY_STORED, then BACKEND CONFIGURED, then CONNECTION TESTED, then PROVIDER AVAILABLE, then STAR ROUTING AUTHORIZED',
      'No excluded/revoked provider is in the candidate list',
      'Free route was checked before any paid route is proposed',
      'Sensitive data is not routed to a provider whose terms forbid it',
    ],
    [
      'Never call a stored key "connected" or silently route STAR to a provider because a key exists',
      'Never put a key value in code, chat, docs, or logs; names only',
      'Never consume paid credits or start a paid plan without the owner specific yes',
      'Never invent a provider response, quota, or price',
    ],
    [
      'A sign-up, phone verification, or paid step is needed to proceed',
      'A probe contradicts the registry state word',
      'Terms change in a way that affects sensitive data or free-tier limits',
    ],
    [
      'Dated probe record with request family, status word, and response shape (no secret values)',
      'Registry entry updated to the measured state word with its as-of date',
      'Failures recorded as NOT_CONNECTED / UNVERIFIED, not hidden or rounded up',
    ],
    'PARTIALLY_CONNECTED_UNVERIFIED',
  ),
  box(
    'B', 'Bots and Workforce',
    [
      'STAR coordinator role, 12 Tribe Principals, 7 Angels, and worker ranks Trainee to Master',
      'Roster and presenter records, kept separate from any live activity claim',
      'Bot assignments per inventory domain and per lane, with rank and scope',
      'Workforce rulings and constitution records (design, not a running runtime)',
    ],
    'STAR (command/prepare) coordinates; Tribe Principals own their domains; Angels oversee without holding authority',
    [
      '1. Read the roster record: who is assigned, what rank, what scope, what is design vs built',
      '2. Match the task to exactly one owning bot/lane so two bots never edit the same surface',
      '3. Write the lane brief: goal, allowed files, gates, and the PREPARED end state',
      '4. Check heartbeat/activity evidence before describing any bot as active; none means none claimed',
      '5. Close the lane with evidence (tests, diff scope) and roll the worker to the next lane',
    ],
    [
      'Assignment is not activity: no fresh heartbeat or run record means no live claim',
      'Lane scope does not cross a reserved gate (main, production, money, secrets, rulings)',
      'Naming/ruling disputes on record are left alone until the owner rules',
      'Each lane has one owner and a disjoint file set from parallel lanes',
    ],
    [
      'Never fabricate bot activity, heartbeats, earnings, or completed work',
      'Never present presenters/avatars as a running workforce',
      'Never let a bot self-authorize a reserved gate or expand its own scope',
      'Never treat a pasted proposal as the owner ruling',
    ],
    [
      'A task needs Runtime/enforcement switched on, or a Tribe/Angel authority change',
      'Two lanes claim the same files or the same decision',
      'A naming or constitution ruling is required to proceed',
    ],
    [
      'Lane brief with owner, scope, gates, and end state on record',
      'Test/diff evidence for finished lanes, with exact files touched',
      'Roster state words match measured evidence (0 fresh heartbeats said plainly when true)',
    ],
    'DESIGN_ONLY',
  ),
  box(
    'C', 'Connections and Wireless',
    [
      'Connection Control Center rows: each connection, its state word, and its last-checked date',
      'Wireless/RPC endpoint families (public chain RPCs, relays) as observation routes',
      'Browser Manager shadow records (WOULD_ALLOW / WOULD_DENY, no live fetch)',
      'Device links (phone first; laptop/PC/tablet planned, not assumed owned)',
    ],
    'STAR (monitor/prepare) owns connection state; BENJAMIN verifies device-facing claims',
    [
      '1. Read the connection row and its as-of date; treat old LIVE words as stale until re-probed',
      '2. Separate the universes: registry rows, gateway probes, and device links are never summed',
      '3. Prepare a read-only probe plan with expected success/failure words before any check',
      '4. Record WOULD_ALLOW / WOULD_DENY in shadow mode for browser actions; fetch nothing live',
      '5. Downgrade stale rows at read time and queue the owner step for anything needing sign-in',
    ],
    [
      'Recorded state is dated and not silently carried forward as current',
      'Shadow mode is still shadow: live fetch needs its own owner ruling',
      'Device claimed as a host is actually owned and reachable, verified not assumed',
      'No credential is needed for the check, or the owner step is queued instead',
    ],
    [
      'Never claim a connection is live from a stale row or a seam existing',
      'Never browse, sign in, or submit forms as a bot under shadow mode',
      'Never merge different connection universes into one total',
      'Never store or repeat a password, token, or session value',
    ],
    [
      'Live fetch, sign-in, or a new account is required',
      'A connection row and a fresh probe disagree',
      'A device purchase or network change is proposed',
    ],
    [
      'Dated probe/shadow record per connection with its resulting state word',
      'Stale rows visibly downgraded, with the original date still shown',
      'Owner-step queue lists exactly what only the owner can tap or approve',
    ],
    'SHADOW_ONLY',
  ),
  box(
    'D', 'DEX and CEX World (observation)',
    [
      'DEX and CEX World taxonomy: coins, contracts, DEX workspaces, pools, and token lists as data',
      'DEX58 workspace records: live-leg, structured, and gated/no-feed shells kept distinct',
      'Price/liquidity observation seams with provenance and freshness words',
      'Opportunity records that end at PREPARED, with no numeric return attached',
    ],
    'JUDAH (monitor/prepare) owns DEX and CEX World observation; STAR reviews anything leaving PREPARED',
    [
      '1. Confirm the record is observation data (price, token list, contract info) and label its source/date',
      '2. Check freshness and provenance; stale or sourceless data is UNVERIFIED, never zero',
      '3. Cross-check a second source family before preparing any opportunity note',
      '4. Write the note to end at PREPARED with risks, costs unknown stated as unknown',
      '5. Keep gated shells gated; prepare the evidence packet instead of flipping anything',
    ],
    [
      'Crypto means DEX and CEX World; non-crypto money-making belongs in Earnings (box E), never mixed',
      'Every figure has a source and timestamp, or is marked NO_DATA / UNMEASURED',
      'Unknown fees/spread/slippage reject the idea; unknown is never treated as 0',
      'No wallet, signing, or transaction path is involved at any step',
    ],
    [
      'Never buy, sell, swap, sign, or move assets; never derive or promise APY/returns',
      'Never flip a gated DEX shell or restart a safety-stopped build by rephrasing it',
      'Never present demo/simulated prices as live market data',
      'Never invent a contract address, pool, or balance',
    ],
    [
      'Any step would need a wallet signature or a transaction',
      'A gated shell flip or DEX ruling is requested',
      'Sources disagree on price/contract identity beyond a stated tolerance',
    ],
    [
      'Observation record with source, timestamp, freshness word, and provenance',
      'Opportunity note ending at PREPARED with unknowns named, no numeric return',
      'Gated shells still gated, with an up-to-date evidence packet',
    ],
    'NOT_CONNECTED',
  ),
  box(
    'E', 'Earnings (non-crypto)',
    [
      'Earning source catalogue: joinable, closed/do-not-join, and unconfirmed kept distinct',
      'Walkthroughs prepared per source, with owner-only join steps marked',
      'Survey/rewards/cashback source records with dated discovery evidence',
      'Earnings ledger design records; verified earnings stay 0 until measured',
    ],
    'JOSEPH (prepare walkthroughs) owns Earnings preparation; the owner joins, bots never join for him',
    [
      '1. Read the source record: category, discovery date, join state, and closed/unconfirmed flags',
      '2. Verify the source still exists from dated evidence before preparing a walkthrough',
      '3. Write the walkthrough in plain steps, marking every owner-only tap (join, verify, payout setup)',
      '4. State payout/points claims as the source claims, UNVERIFIED until the owner measures them',
      '5. Queue one next walkthrough at a time so the owner is never buried in asks',
    ],
    [
      'Source is not on the closed/do-not-join list',
      'Joining, identity checks, and payout setup are owner-only steps',
      'No earnings figure is stated without measured evidence; DISCOVERED is not verified',
      'Crypto earning belongs in box D, not here; the two are never blended',
    ],
    [
      'Never join, sign up, or complete offers/surveys as the owner',
      'Never promise income, points value, or payout timing',
      'Never collect identity documents, tax IDs, or payout credentials',
      'Never count DISCOVERED sources as verified earnings',
    ],
    [
      'Joining needs identity, tax, phone, or payout details',
      'A source asks for payment to unlock earnings',
      'A source turns out closed, changed terms, or looks like a scam',
    ],
    [
      'Walkthrough prepared with owner-only steps clearly marked',
      'Source record updated with dated state word (DISCOVERED / closed / unconfirmed)',
      'Verified earnings remain honestly 0 / NO_DATA until the owner measures otherwise',
    ],
    'UNVERIFIED',
  ),
  box(
    'F', 'Finance and Wallet (watch-only)',
    [
      'Wallet design records: watch-only public-address design, no address on record until owner gives one',
      'Payment/wallet records, all DESIGN_ONLY / NOT_CONNECTED with balances NO_DATA',
      'Cash App kept separate as spending money, never merged with any crypto wallet',
      'Finance declutter records: accounts and subscriptions listed, money never moved by bots',
    ],
    'STAR (prepare only) owns finance records; money movement is OWNER_ONLY, no bot role executes',
    [
      '1. Read the record state word first; DESIGN_ONLY means nothing is hooked up',
      '2. List what is known, what is NO_DATA, and what only the owner can supply (e.g. public address)',
      '3. Prepare watch-only display design: balances stay NO_DATA until a real read exists',
      '4. Reconcile lists (accounts, subscriptions) from records without touching any account',
      '5. End at PREPARED with the exact owner tap needed, one at a time',
    ],
    [
      'canExecuteTransaction stays false; Wallet EXECUTE stays disabled by design',
      'No seed phrase or private key is ever requested, stored, or handled',
      'Balances with no connected read are NO_DATA, never $0.00',
      'Spending money and crypto records are never combined into one total',
    ],
    [
      'Never move money, pay, transfer, trade, or sign anything',
      'Never invent a wallet address, balance, or transaction',
      'Never ask for or accept a seed phrase, private key, or card number',
      'Never present a design record as a connected account',
    ],
    [
      'Any purchase, payment, or account change is proposed',
      'A public watch-only address is needed from the owner',
      'Unconfirmed account activity needs the owner to say whether it was him',
    ],
    [
      'Finance record list with honest state words and NO_DATA where unmeasured',
      'Watch-only design prepared with execution visibly disabled',
      'Owner-step queue names the single next tap, nothing auto-executed',
    ],
    'DESIGN_ONLY',
  ),
  box(
    "G", "Globe, World Map and Yahawah's World",
    [
      'World Map home experience (route id globe) with layers, markers, and view modes',
      "Yahawah's World game-world design records: districts, free-roam, town, and media layers",
      'Geo data seams (geocoding, weather, fire/earth feeds) with per-feed state words',
      'Graphics modes per device (AUTO with owner override); depth is in-page, not room AR/VR',
    ],
    'BENJAMIN (verify/prepare) owns World Map checks; ISSACHAR prepares geo feed evidence',
    [
      '1. Read the layer/feed record and its state word before describing what the map shows',
      '2. Check each feed separately; one live feed never upgrades the whole globe claim',
      '3. Prepare layer changes as appearance only: canonical data, IDs, and routing untouched',
      '4. Verify at small-screen width and with graphics AUTO before calling a view ready',
      '5. Record what was actually rendered vs designed, with dates, and queue owner device checks',
    ],
    [
      'Appearance changes never change canonical data, taxonomy, provenance, or permissions',
      'Feed state words are per-feed and dated; a revoked/expired token means NOT_CONFIGURED',
      '3D/Hologram claims stay in-page depth, never photoreal or room-scale promises',
      'Game-world content is design/prepared until built and verified in preview',
    ],
    [
      'Never claim live globe data from a designed layer or a stale feed',
      'Never rename routes/IDs as part of an appearance change',
      'Never promise photoreal, AR, or VR the device cannot do',
      'Never hide a NOT_CONNECTED feed behind a pretty layer',
    ],
    [
      'A feed needs a fresh token placed by the owner in the secret store',
      'A graphics mode would exceed what the owner device can handle',
      'Game scope/time estimates are being treated as measurements',
    ],
    [
      'Per-layer/per-feed state list with dates and provenance',
      'Preview check record at small width with graphics mode named',
      'Owner device-check queue for what only his phone can prove',
    ],
    'PARTIALLY_CONNECTED_UNVERIFIED',
  ),
  box(
    'H', 'Hooks, Health Checks and Heartbeats',
    [
      'Hook registry records: seam present vs missing, with gated hooks named',
      'Health-check definitions per surface (what is checked, how often, what word results)',
      'Heartbeat records for bots/services; absence is recorded, never filled in',
      'Stale-state census records: measured 0 stale vs UNMEASURED vs UNKNOWN freshness',
    ],
    'MICHAEL (Angel oversight, proposal only) watches health records; STAR prepares fixes',
    [
      '1. Read the hook/health record: seam code present is not a live connection',
      '2. Run only the checks that exist; record UNMEASURED for checks that did not run',
      '3. Keep the three stale states separate in every report (measured 0, UNMEASURED, UNKNOWN)',
      '4. Prepare the fix lane for missing/gated hooks with its gate named',
      '5. Report health in parts the owner can check, never one blended "all healthy"',
    ],
    [
      'A check actually ran before any "0 problems" claim is made',
      'Seam presence, connection, and live behaviour are three different claims',
      'Gated hooks stay gated until their ruling exists',
      'Heartbeat absence is stated plainly, not smoothed over',
    ],
    [
      'Never fabricate telemetry, heartbeats, uptime, or security events',
      'Never report UNMEASURED as 0 or UNKNOWN as healthy',
      'Never enable a gated hook as a side effect of a health fix',
      'Never claim enforcement is on when it is off',
    ],
    [
      'A health failure touches security, money, or owner data',
      'A missing hook needs a ruling to build or enable',
      'Checks disagree about the same surface',
    ],
    [
      'Dated health record per surface with the exact state word each check earned',
      'Hook census: present / missing / gated, derived from code not memory',
      'Fix lanes prepared with gates named, nothing silently enabled',
    ],
    'UNMEASURED',
  ),
  box(
    'I', 'Inventory, Intel and Encyclopedia',
    [
      'Inventory dashboard sections: every registry counted in its own universe, never summed',
      'Encyclopedia records (families, majors, types, strategies, actions) all UNVERIFIED until promoted',
      'Intel fabric ranking records: shown components, no single score, UNKNOWN ranked last',
      'Gap queue: known gaps with owner step and assigned bot, state PROPOSED_NOT_ASSIGNED',
    ],
    'LEVI (curate/prepare) owns knowledge curation; STAR owns the inventory roll-up view',
    [
      '1. Re-derive every count from its canonical source; never copy a count from old docs',
      '2. Keep universes separate and label each with its own status words and as-of date',
      '3. Flag drift between docs and code in the gap queue instead of silently fixing numbers',
      '4. Prepare promotion classes for UNVERIFIED records; promotion itself needs an owner ruling',
      '5. End with the gap queue updated: gap, owner step, assigned bot',
    ],
    [
      'Counts are derived at check time, so drift fails loudly instead of shipping stale',
      'DISCOVERED is not VERIFIED is not LIVE, in every section',
      'Intel ranking shows its components; no hidden single score decides',
      'Encyclopedia promotion is unruled until the owner rules per class',
    ],
    [
      'Never sum different inventory universes into one grand total',
      'Never promote UNVERIFIED records by relabelling them',
      'Never hide a gap to make the inventory look complete',
      'Never invent records to fill a category',
    ],
    [
      'A count drift changes a claim the owner relies on',
      'Promotion of a record class is proposed',
      'A new inventory universe needs an owner decision to exist',
    ],
    [
      'Derived counts with source file and as-of date per section',
      'Gap queue entries with owner step and assignment, state honest',
      'Drift flagged in the open with both numbers shown',
    ],
    'UNVERIFIED',
  ),
  box(
    'J', 'Jobs, Missions and Work Ledger',
    [
      'Mission/task records: goal, lane, owner bot, scope, gates, and end state',
      'Work Ledger design: server-side record of who did what, when, with what evidence',
      'Lane queue: ready, running, blocked-on-owner, and done-with-evidence kept distinct',
      'Approval matrix records: which actions need which owner yes',
    ],
    'STAR (command/prepare) runs the queue; Tribe Principals own their mission lanes',
    [
      '1. Read the mission record and confirm scope, gates, and the PREPARED end state',
      '2. Check the lane is unblocked and its files are disjoint from parallel lanes',
      '3. Do the smallest safe slice, test it, and record evidence in the ledger entry',
      '4. If blocked on the owner, queue exactly one clear tap and roll to the next lane',
      '5. Close only with evidence (tests/diff/preview), never with a bare "done"',
    ],
    [
      'MAP, REVIEW, AUTHORIZE, BUILD, VERIFY IN PREVIEW are different states; none implies the next',
      'A pasted proposal is not authorization; silence is not approval',
      'Reserved gates (main, production, money, secrets, destructive ops) need a specific yes',
      'Stale authorization: if the work is already done, report evidence instead of re-running',
    ],
    [
      'Never start a lane whose authorization names a state that no longer exists',
      'Never mark a mission done without test/diff/preview evidence',
      'Never stack multiple owner asks when one tap would do',
      'Never let the ledger record work that did not happen',
    ],
    [
      'A mission crosses a reserved gate or needs a ruling',
      'Two missions conflict on files, scope, or decision',
      'Evidence contradicts a previous "done" claim',
    ],
    [
      'Ledger entry per lane: scope, files, tests, result, date',
      'Queue state honest: blocked lanes name the exact owner tap',
      'Finished lanes roll to the next with a named worker on each',
    ],
    'PREPARED_ONLY',
  ),
  box(
    'K', 'Keys, Secrets and Security',
    [
      'Key-name registry: which secret names exist where (names only, never values)',
      'Security posture records: permission engine, Angel oversight detectors, audit notes',
      'Account-activity check queue: unconfirmed events awaiting the owner word',
      'Revoked/expired credential records, marked unusable so bots never retry them',
    ],
    'MICHAEL (Angel oversight, proposal only) watches security records; STAR prepares owner cards',
    [
      '1. Work from names and state words only; a secret value is never read into chat or code',
      '2. Check the ladder per key: stored, backend configured, connection tested, available, routing authorized',
      '3. Mark revoked/expired credentials unusable and queue a fresh owner placement step',
      '4. Prepare one secure card at a time so the owner only taps, never types secrets in chat',
      '5. Record every security-relevant change with date and who approved it',
    ],
    [
      'Secrets live only in the encrypted secret store / Secure Vault, never in repo or chat',
      'A stored key does not authorize connection, routing, or credit use',
      'Unconfirmed account activity is never assumed to be the owner',
      'Lapsed credentials the owner ruled to let lapse are not recreated or rotated',
    ],
    [
      'Never print, copy, commit, screenshot, or repeat a secret value',
      'Never delete or rotate a provider key without the owner specific yes',
      'Never use sensitive identifiers to bypass verification',
      'Never weaken a permission, gate, or security policy as a side effect',
    ],
    [
      'A key must be created, placed, rotated, or revoked',
      'Account activity cannot be confirmed as the owner',
      'A security policy or permission change is proposed',
    ],
    [
      'Key-name registry with per-key ladder state and dates, zero values anywhere',
      'Revoked/expired list current, with owner placement steps queued',
      'Security changes recorded with approval evidence',
    ],
    'KEY_STORED_NOT_CONNECTED',
  ),
  box(
    'L', 'Ledgers, Logs and Preservation',
    [
      'Preservation tiers: GitHub source of truth, Drive archive, OneDrive and email save-records',
      'Exact-code save sets per head, with email records pointing to them (code itself not in email)',
      'Handoff and save-record documents: where work left off and what is next',
      'Branch state records: development head, main frozen, PR #1 on HOLD',
    ],
    'BENJAMIN (verify/prepare) owns preservation checks; STAR reports each save leg honestly',
    [
      '1. Verify the live branch head before claiming any save or done state',
      '2. Save exact code to each named destination leg, one leg at a time',
      '3. Write the save-record/handoff pointing at the code, with next steps named',
      '4. Report each leg done or not done plainly; never say "saved everywhere" early',
      '5. Correct a blocked leg in the open and bring the one owner tap that unblocks it',
    ],
    [
      'Nothing important exists in only one place',
      'Main stays frozen and PR #1 stays on HOLD; saves never touch production',
      'Head claims are re-verified live, not copied from dated notes',
      'Email carries records/lists; exact code lives in Drive/OneDrive/repo',
    ],
    [
      'Never claim all saved until every named leg is verified',
      'Never merge PR #1, touch main/production, or force-push as part of saving',
      'Never delete the only copy of anything to "clean up"',
      'Never put secret values in a save-record or handoff',
    ],
    [
      'A save leg is blocked on verification, access, or an owner tap',
      'Live head contradicts the last recorded head',
      'A destination account cannot be confirmed as the owner',
    ],
    [
      'Per-leg save report: destination, head, date, verified or blocked with reason',
      'Handoff record naming where work left off and the exact next step',
      'Branch state re-verified: development head named, main frozen, PR #1 unmerged',
    ],
    'UNVERIFIED',
  ),
  box(
    'M', 'Mobile, Screens and Appearance Modes',
    [
      'Screen inventory: web screens and mobile sections, parity structural until device-proven',
      'Appearance Studio modes (Arrows, Realistic, 3D, Live Digital, Hologram, Robot) per screen',
      'Graphics AUTO per device with owner override in Settings; Screen Lock wake-lock preference',
      'Accessibility records: large tap targets, plain short text, one-tap options for the owner',
    ],
    'BENJAMIN (verify/prepare) owns screen/mobile checks; STAR keeps mode names fixed and consistent',
    [
      '1. Read the screen record: route, mode support, and whether proof is structural or on-device',
      '2. Change appearance only; canonical data, IDs, routing, and permissions stay untouched',
      '3. Verify at 360px width and in preview before calling a screen ready',
      '4. Keep the six mode names identical in every answer and every screen',
      '5. Queue the owner Galaxy check for what only his phone can prove (unlock, wake lock, touch)',
    ],
    [
      'Structural parity is not device proof; UNMEASURED stays UNMEASURED',
      'Screen Lock OFF requests wake lock, ON releases it; preference is not actual device state',
      'Graphics AUTO respects weak devices; owner override always wins',
      'Background work does not touch the screens family unless the owner directs that lane',
    ],
    [
      'Never claim a screen works on the owner phone without his device check',
      'Never rename modes, routes, or IDs between answers',
      'Never let appearance changes alter data, taxonomy, or authority',
      'Never bury the owner in reading/typing steps when a tap will do',
    ],
    [
      'A screen change needs the owner preview unlock or Galaxy check',
      'A mode would exceed device capability or change canonical behaviour',
      'A new screen family or navigation change is proposed',
    ],
    [
      'Screen census with per-screen state word and proof level',
      'Preview/360px check record with mode and graphics setting named',
      'Owner device-check queue short, plain, and one tap at a time',
    ],
    'UNMEASURED',
  ),
];

/** Exact A-M letter order every consumer can rely on. */
export const INVENTORY_AZ_A_M_LETTERS: readonly InventoryAzLetterAM[] = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
];

/** Look up one box by letter (case-insensitive); unknown is null,
 *  never guessed. */
export function inventoryAzBoxAM(letter: unknown): InventoryAzBox | null {
  if (typeof letter !== 'string') return null;
  const wanted = letter.trim().toUpperCase();
  return INVENTORY_AZ_A_M.find((b) => b.letter === wanted) ?? null;
}

const nonEmptyStrings = (value: unknown): boolean =>
  Array.isArray(value) && value.length > 0 &&
  value.every((s) => typeof s === 'string' && s.trim().length > 0);

/** Validate the A-M boxes. Returns error strings; [] means valid.
 *  Accepts an alternate list so tests can prove bad input fails. */
export function validateInventoryAzAM(
  boxes: readonly InventoryAzBox[] = INVENTORY_AZ_A_M,
): string[] {
  const bad: string[] = [];
  if (!Array.isArray(boxes) || boxes.length !== 13) {
    bad.push(`count:${Array.isArray(boxes) ? boxes.length : 'not-array'}`);
    if (!Array.isArray(boxes)) return bad;
  }
  const letters = boxes.map((b) => b?.letter);
  if (letters.join('') !== INVENTORY_AZ_A_M_LETTERS.join('')) {
    bad.push(`letters:${letters.join(',')}`);
  }
  const topics = new Set<string>();
  for (const b of boxes) {
    const tag = b?.letter ?? '?';
    if (!b || typeof b.topic !== 'string' || b.topic.trim().length === 0) {
      bad.push(`empty-topic:${tag}`);
    } else if (topics.has(b.topic)) {
      bad.push(`dup-topic:${tag}`);
    } else {
      topics.add(b.topic);
    }
    if (typeof b?.botJob !== 'string' || b.botJob.trim().length === 0) {
      bad.push(`empty-botJob:${tag}`);
    }
    for (const field of [
      'whatIsInBox', 'smartSteps', 'checksBeforeActing', 'neverDo',
      'escalateToOwnerWhen', 'successEvidence',
    ] as const) {
      if (!nonEmptyStrings(b?.[field])) bad.push(`empty-${field}:${tag}`);
    }
    if (!b?.honestState || /^(LIVE|VERIFIED)$/.test(b.honestState)) {
      bad.push(`honestState:${tag}`);
    }
    if (b?.execution !== 'DISABLED') bad.push(`execution:${tag}`);
    if (b?.canExecute !== false) bad.push(`canExecute:${tag}`);
    if (b?.guaranteedProfit !== false) bad.push(`guaranteedProfit:${tag}`);
  }
  return bad;
}

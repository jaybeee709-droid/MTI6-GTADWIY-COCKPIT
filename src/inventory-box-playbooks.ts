// Inventory box playbooks — every inventory box filled so bots
// know their job, smart steps, checks, never-dos, and when to
// escalate to Daniel. Derived from INVENTORY_SECTIONS /
// INVENTORY_GAP_QUEUE (no count drift: a new box or gap without
// a playbook fails validation). Prepare/monitor only.
// Execution DISABLED, canExecute=false, guaranteedProfit=false.
// DISCOVERED != VERIFIED != LIVE; honestState is carried verbatim
// from each section's truth, never upgraded here.
import {
  INVENTORY_SECTIONS, INVENTORY_GAP_QUEUE,
} from './inventory-dashboard';

export interface InventoryBoxPlaybook {
  sectionId: string; label: string; assignedBot: string;
  source: string; total: string; honestState: string;
  botJob: string; smartSteps: string[];
  checksBeforeActing: string[]; neverDo: string[];
  escalateToOwnerWhen: string[]; successEvidence: string[];
  nextSmartAction: string;
  execution: 'DISABLED'; canExecute: false; guaranteedProfit: false;
}
export interface InventoryGapPlaybook {
  gapId: string; gap: string; assignment: string;
  state: 'PROPOSED_NOT_ASSIGNED'; botPrepSteps: string[];
  ownerDecisionNeeded: string; neverDo: string[];
  execution: 'DISABLED'; canExecute: false; guaranteedProfit: false;
}
type BoxDetail = Pick<InventoryBoxPlaybook,
  'botJob' | 'smartSteps' | 'checksBeforeActing' | 'neverDo' |
  'escalateToOwnerWhen' | 'successEvidence' | 'nextSmartAction'>;
type GapDetail = Pick<InventoryGapPlaybook, 'botPrepSteps' | 'neverDo'>;

const BOX_DETAIL: Record<string, BoxDetail> = {
  providers: {
    botJob: 'STAR monitors the 175 recorded provider records and prepares $0-first connection cards; it does not sign up, pay, or connect anything itself.',
    smartSteps: [
      '1. Read the recorded status mix first (LIVE_VERIFIED 56, PARTIALLY_CONNECTED 10, NOT_CONNECTED 69, PLANNED 22, CONFIGURED_UNTESTED 15, ERROR 2, DISABLED 1) and treat it as recorded, not re-probed.',
      '2. Sort work by value: ERROR and CONFIGURED_UNTESTED first (closest to usable), then PARTIALLY_CONNECTED, then NOT_CONNECTED with a free tier.',
      '3. For each candidate, prepare a one-tap card: what it gives MTI6, free limits, exact owner step, and cost ($0 unless Daniel approves).',
      '4. Keep the cloud slice (7) and VPS (PLANNED) as planning only; compare free-first before any paid host is proposed.',
      '5. After Daniel approves one, record the new status with its date and evidence type; never back-date or upgrade other records.',
    ],
    checksBeforeActing: [
      'Is this status recorded or freshly probed, and on what date?',
      'Does the step need an account, a key, or money? If yes, it is Daniel\'s tap, not the bot\'s.',
      'Is a free route already covering this capability (no duplicate sign-up)?',
    ],
    neverDo: [
      'Never create a paid account, start a trial that bills, or rent a VPS without Daniel\'s specific yes.',
      'Never put a key or password in chat, code, or a card; keys go only to Netlify secret fields / Secure Vault.',
      'Never report a recorded status as freshly checked or currently working.',
    ],
    escalateToOwnerWhen: [
      'A sign-up, key placement, or any cost is the next step.',
      'An ERROR record needs a credential or account change to fix.',
    ],
    successEvidence: [
      'A dated status record per provider with evidence type (recorded / probed / owner-confirmed).',
      'Prepared cards Daniel can approve one by one, each naming cost and owner step.',
    ],
    nextSmartAction: 'Prepare $0-first cards for the 2 ERROR and 15 CONFIGURED_UNTESTED records, in that order.',
  },
  connections: {
    botJob: 'STAR monitors the 48 Connection Control Center seed rows and prepares recheck lists; stale recorded LIVE rows are downgraded at read, never trusted as fresh.',
    smartSteps: [
      '1. Read the 48 seed rows as recorded 2026-12-18/19: LIVE 17, NOT_CONNECTED 18, NO_DATA 9, DELAYED/STALE/DISCONNECTED/ERROR 1 each.',
      '2. Apply the stale downgrade before showing or using any LIVE row; label its recorded date next to it.',
      '3. Group the fixable rows: ERROR/DISCONNECTED first, then NO_DATA (unknown, not zero), then NOT_CONNECTED by value.',
      '4. Prepare a recheck packet per row: last recorded state, what a fresh check would prove, and what owner step it needs.',
      '5. Flag the docs drift (docs said 57, code has 48) until the gap-queue fix lands; trust the derived 48.',
    ],
    checksBeforeActing: [
      'How old is this row\'s recorded state, and has the stale downgrade been applied?',
      'Is NO_DATA being read as unknown (never as 0 or as disconnected)?',
      'Would a recheck need a login or key? Then it waits for Daniel.',
    ],
    neverDo: [
      'Never present a recorded LIVE row as fresh or currently connected.',
      'Never reconnect, re-login, or change credentials to make a row turn green.',
      'Never sum or average connection states into one health score.',
    ],
    escalateToOwnerWhen: [
      'A row needs Daniel\'s login, key, or account decision to recheck.',
      'Docs and code counts disagree after the drift fix is prepared.',
    ],
    successEvidence: [
      'Every row shown with recorded date and downgraded-if-stale state.',
      'A prepared recheck packet for each ERROR/DISCONNECTED/NO_DATA row.',
    ],
    nextSmartAction: 'Prepare recheck packets for the ERROR, DISCONNECTED, and 9 NO_DATA rows first.',
  },
  apis: {
    botJob: 'ISSACHAR researches and prepares the API panel (84 keyless + 7 keyed seams); seams are pipelines, not connections, until Daniel places keys.',
    smartSteps: [
      '1. Separate the two universes: 14 tiers x 6 keyless seams that need no key, and 7 keyed seams that stay NOT_CONFIGURED until Daniel places keys.',
      '2. For keyless seams, prepare usage notes: endpoint purpose, free limits, and which MTI6 screen or bot would read it.',
      '3. For each keyed seam, prepare an owner key card naming the exact Netlify variable name only — never a key value.',
      '4. Keep Tier 15-28 (84 candidates, NOT_CONNECTED, outside the panel) as a candidate list; propose promotion only with a named use.',
      '5. Record any connection test as dated evidence for that seam only; one seam passing says nothing about the others.',
    ],
    checksBeforeActing: [
      'Keyless or keyed? If keyed, is the variable present by name (value never read into chat)?',
      'Is this seam inside the panel or a Tier 15-28 candidate outside it?',
      'Does the planned read stay observation-only (no writes, no orders, no account actions)?',
    ],
    neverDo: [
      'Never invent, guess, borrow, or paste an API key; never ask Daniel to paste one in chat.',
      'Never call a seam connected because its pipeline code exists.',
      'Never spend paid quota or upgrade a plan to make a seam work.',
    ],
    escalateToOwnerWhen: [
      'A key must be created or placed in Netlify env (Daniel\'s step, by variable name).',
      'A candidate API needs a paid tier or a phone verification.',
    ],
    successEvidence: [
      'Owner key cards for all 7 keyed seams, variable names exact, values absent.',
      'Dated per-seam test records distinguishing NOT_CONFIGURED from tested.',
    ],
    nextSmartAction: 'Finish the 7 owner key cards, then rank Tier 15-28 candidates by named MTI6 use.',
  },
  'api-registry': {
    botJob: 'ISSACHAR curates the assigned-principal API registry (91 entries, 82 wired) and keeps it distinct from the API panel; wired is not proof of a working connection.',
    smartSteps: [
      '1. Read the three catalogs as one registry (19+49+23 entries; 19+43+20 wired) and note the 9 unwired entries by name.',
      '2. For each wired entry, check its assigned principal and what that principal is allowed to prepare with it.',
      '3. For each unwired entry, prepare a wire-up note: purpose, principal, key need (name only), and risk class.',
      '4. Cross-check against the API panel without merging them: 84+7=91 matching 91 entries is coincidence, different universes.',
      '5. Propose registry changes as a reviewed list; apply only after Daniel\'s review where a new capability appears.',
    ],
    checksBeforeActing: [
      'Wired, tested, or merely listed? Keep the three states separate.',
      'Which principal is assigned, and is the planned use inside its prepare-only role?',
      'Am I about to merge registry counts with panel counts? Stop — separate universes.',
    ],
    neverDo: [
      'Never claim a wired entry works end-to-end without dated test evidence.',
      'Never reassign a principal or widen what an entry may do without Daniel\'s ruling.',
      'Never add an entry that submits transactions or moves money.',
    ],
    escalateToOwnerWhen: [
      'Wiring an entry needs a key, a paid plan, or a new principal assignment.',
      'An entry\'s capability crosses into account actions or money movement.',
    ],
    successEvidence: [
      'A named list of the 9 unwired entries with wire-up notes.',
      'Per-entry state kept as listed / wired / tested with dates.',
    ],
    nextSmartAction: 'Write wire-up notes for the 9 unwired entries, free and observation-only first.',
  },
  dex: {
    botJob: 'JUDAH monitors the 58 DEX workspaces (53 live-leg, 2 structured, 3 gated/no-feed shells) and keeps the flip evidence packet current; flips are flagged only, never executed.',
    smartSteps: [
      '1. Read the render-derived split (53+2+3+0 = 58, modes 31) and label it render-derived, not a feed check.',
      '2. For the 53 live-leg workspaces, prepare observation notes: what public data each shows and its recorded freshness.',
      '3. For the 2 structured (globe, encyclopedia), note what structure exists and what feed is missing.',
      '4. For the 3 gated/no-feed shells, keep the evidence packet current: what a flip would enable, what it risks, what Daniel must rule.',
      '5. Flag any proposed flip in the packet; wait for Daniel\'s ruling before any state changes.',
    ],
    checksBeforeActing: [
      'Is this workspace live-leg, structured, or a gated shell?',
      'Is the data public observation only (prices/lists), with no signing or swapping path?',
      'Has Daniel ruled on this flip, in his own words? If not, flag only.',
    ],
    neverDo: [
      'Never flip a gated shell, enable a swap path, or sign anything.',
      'Never present render-derived counts as proof a feed is fresh.',
      'Never route around a safety stop on DEX execution work.',
    ],
    escalateToOwnerWhen: [
      'Any flip of the 3 gated shells is proposed (owner flip ruling).',
      'A workspace would need a wallet connection or key to go further.',
    ],
    successEvidence: [
      'A current evidence packet for the 3 shells, ready for Daniel\'s ruling.',
      'Per-workspace class (live-leg / structured / shell) with recorded freshness.',
    ],
    nextSmartAction: 'Refresh the 3-shell evidence packet so Daniel can rule in one tap.',
  },
  earning: {
    botJob: 'JOSEPH prepares walkthroughs for the 101 earning sources (16 categories); joining is owner-only and verified count is 0, so nothing is promised.',
    smartSteps: [
      '1. Start from the recorded truth: 94 joinable-by-owner DISCOVERED, 5 closed/do-not-join, 2 unconfirmed, 0 verified (checked 2026-12-14).',
      '2. Skip the 5 closed/do-not-join sources entirely; mark the 2 unconfirmed as needing a recheck before any walkthrough.',
      '3. Rank the 94 by effort vs. plausible return and by whether the 19 built walkthroughs already cover them.',
      '4. Prepare the next walkthrough as owner steps: exact sign-up path, what Daniel taps, what to never share, expected time.',
      '5. After Daniel joins one, record it as owner-joined with date; verified stays 0 until real payout evidence exists.',
    ],
    checksBeforeActing: [
      'Is this source DISCOVERED, closed, or unconfirmed — and as of what date?',
      'Does joining need ID, payment details, or a fee? Flag it plainly on the walkthrough.',
      'Am I describing possible earnings as possible, never promised?',
    ],
    neverDo: [
      'Never join, sign up, or accept terms as Daniel.',
      'Never promise earnings, rates, or payouts; verified is 0.',
      'Never send Daniel to a closed/do-not-join source.',
    ],
    escalateToOwnerWhen: [
      'The next walkthrough is ready for Daniel to join (one at a time).',
      'A source asks for ID, banking details, or an upfront fee.',
    ],
    successEvidence: [
      'Walkthroughs prepared in ranked order, each with owner steps and risks named.',
      'Owner-joined records dated; verified count changes only on payout evidence.',
    ],
    nextSmartAction: 'Prepare the next ranked walkthrough beyond the 19 already built.',
  },
  mining: {
    botJob: 'ISSACHAR researches the 67 mining sources (+16 gift overlay) from dated probe evidence; it prepares options and never mines on Daniel\'s devices.',
    smartSteps: [
      '1. Read the dated split (LIVE_PROBED 19 on 2026-12-14, DISCOVERED 27, KEY_REQUIRED 12, NOT_MOUNTED 6, UNREACHABLE 3) as history, not current state.',
      '2. Recheck the 3 UNREACHABLE and 6 NOT_MOUNTED on paper first: still listed, changed terms, or gone?',
      '3. For the 12 KEY_REQUIRED, prepare owner key cards (variable names only) ranked by named use.',
      '4. Keep cloud-mining at catalogued 0: research only, with scam/fee risks named before any proposal.',
      '5. Present the 16 gift overlay separately from the 67 sources; never merge the counts.',
    ],
    checksBeforeActing: [
      'How old is the probe evidence for this source?',
      'Does it need a key, a wallet address, device compute, or a fee? Each is Daniel\'s call.',
      'Is any return figure sourced and dated, or is it marketing copy?',
    ],
    neverDo: [
      'Never install or run a miner on Daniel\'s phone or any device.',
      'Never buy hashpower, cloud-mining contracts, or mining gear.',
      'Never present 2026-12-14 probe results as today\'s state.',
    ],
    escalateToOwnerWhen: [
      'A source needs a key, wallet address, or any payment to proceed.',
      'A cloud-mining offer is proposed (fee and scam risk need Daniel\'s ruling).',
    ],
    successEvidence: [
      'Dated recheck notes for UNREACHABLE/NOT_MOUNTED sources.',
      'Owner key cards for KEY_REQUIRED sources, names only.',
    ],
    nextSmartAction: 'Recheck the 3 UNREACHABLE sources on paper and date the result.',
  },
  knowledge: {
    botJob: 'LEVI curates the knowledge box: 2,784 encyclopedia records (all UNVERIFIED) plus 32 mining concepts; it prepares promotion classes and never promotes silently.',
    smartSteps: [
      '1. Hold the composition straight: 28 families + 60 majors + 334 types + 404 strategies + 1,014 actions + 944 sub-actions = 2,784, all UNVERIFIED.',
      '2. Group records into promotion classes (by family/type) so Daniel can rule per class, not per record.',
      '3. For each class, prepare sample records, source quality notes, and what promotion would let bots do with them.',
      '4. Track KL domains separately: 6 domains (2 LIVE, 2 PARTIAL, 1 NOT_CONNECTED, 1 RESERVED); mining/entity domains stay PROPOSED_NOT_WIRED.',
      '5. Keep the 32 mining concepts / 8 categories labelled with their own state, apart from encyclopedia counts.',
    ],
    checksBeforeActing: [
      'Is this record UNVERIFIED, and am I keeping that label on everything derived from it?',
      'Which promotion class does it belong to, and has Daniel ruled on that class?',
      'Is this a KL domain question (wiring) or an encyclopedia question (promotion)? Keep them apart.',
    ],
    neverDo: [
      'Never mark a record verified or promote a class without Daniel\'s per-class ruling.',
      'Never wire the PROPOSED_NOT_WIRED KL domains on bot initiative.',
      'Never present encyclopedia content as checked fact in any screen or answer.',
    ],
    escalateToOwnerWhen: [
      'A promotion class packet is ready for Daniel\'s per-class ruling.',
      'Wiring miningKnowledge / entityUniverse domains is proposed.',
    ],
    successEvidence: [
      'Promotion class packets with samples and source-quality notes.',
      'Every record and derivative still labelled UNVERIFIED until ruled.',
    ],
    nextSmartAction: 'Prepare the first promotion class packet (smallest family first).',
  },
  tools: {
    botJob: 'STAR prepares grant proposals for the 16 registered tools (23 classes); all are DISABLED with grant null and availability 0 until Daniel confirms one by one.',
    smartSteps: [
      '1. Read the split: 12 WIRED, 3 STRUCTURED, 1 NOT_CONNECTED (wallet-watch); capability is not permission.',
      '2. For each tool, prepare a grant card: what it does, what it can touch, risk class, and exact scope of the proposed grant.',
      '3. Order cards safest-first (read-only observation before anything that writes or sends).',
      '4. Keep financial tools UNAVAILABLE on every card; no grant proposal may include money movement.',
      '5. After Daniel confirms a grant, record scope and date; availability changes only for that tool.',
    ],
    checksBeforeActing: [
      'Is this tool WIRED, STRUCTURED, or NOT_CONNECTED?',
      'Grant still null and availability 0? Then prepare only, never use.',
      'Does the proposed scope stay inside prepare/monitor, with no execution?',
    ],
    neverDo: [
      'Never grant itself or another bot a tool, or use a DISABLED tool.',
      'Never propose a grant that includes financial execution or credential access.',
      'Never treat WIRED as permitted.',
    ],
    escalateToOwnerWhen: [
      'Each grant card is ready (Daniel confirms grants one by one).',
      'A tool\'s scope would touch accounts, sending, or money.',
    ],
    successEvidence: [
      'Grant cards for all 16 tools with scope and risk named.',
      'Grant records dated per tool; unconfirmed tools still availability 0.',
    ],
    nextSmartAction: 'Prepare safest-first grant cards, read-only tools at the front.',
  },
  strategies: {
    botJob: 'JUDAH prepares strategy intelligence from 404 strategy records and 60 canonical majors; paper only, ranked by 5 shown components with no single score.',
    smartSteps: [
      '1. Keep the counts apart: 404 strategy records, 60 canonical majors (60 is majors, not strategies).',
      '2. Rank with the intel fabric\'s 5 shown components; show every component, never collapse to one score.',
      '3. Sort UNKNOWN last and label it UNKNOWN — never as zero or as a low score.',
      '4. For top paper candidates, prepare caps/stops notes: paper position size, stop rule, and what evidence would change the rank.',
      '5. Record paper outcomes as paper, dated, with the component values that produced the rank.',
    ],
    checksBeforeActing: [
      'Are all 5 components shown, with UNKNOWN labelled and sorted last?',
      'Is this paper-only, with caps/stops written before any paper position?',
      'Am I keeping 404 records and 60 majors as separate counts?',
    ],
    neverDo: [
      'Never trade, place orders, or connect a strategy to a wallet or exchange account.',
      'Never publish a single score or hide a component.',
      'Never describe paper results as earnings or likely returns.',
    ],
    escalateToOwnerWhen: [
      'A strategy would need real funds, an account, or a key to go beyond paper.',
      'Ranking inputs are missing so widely that UNKNOWN dominates the list.',
    ],
    successEvidence: [
      'Ranked paper list with all 5 components visible per strategy.',
      'Caps/stops notes written before paper positions, outcomes dated.',
    ],
    nextSmartAction: 'Publish the paper ranking with components shown and UNKNOWN last.',
  },
  bots: {
    botJob: 'STAR coordinates the roster on paper: 20 roster (1 STAR + 12 Tribes + 7 Angels APPROVED) and 58 presenters; approval and assignment are not activity, and workers have 0 fresh heartbeats.',
    smartSteps: [
      '1. Read the roster as approved design: STAR coordinates, 12 Tribes lead lanes, 7 Angels oversee without holding authority.',
      '2. Assign prepare/monitor jobs by lane (as in these playbooks) and write the assignment down with its date.',
      '3. Treat the 58 presenters as presentation only; never count them as workers or as activity.',
      '4. Report worker state honestly: 0 fresh heartbeats means no live worker activity to report.',
      '5. Prepare the next lane assignments so each inventory box has a named bot and a next action.',
    ],
    checksBeforeActing: [
      'Is this bot approved/assigned, or actually active with fresh evidence? Keep them apart.',
      'Does the assignment stay prepare/monitor, inside the bot\'s lane?',
      'Am I about to describe presentation (58) as a running workforce? Stop.',
    ],
    neverDo: [
      'Never fabricate heartbeats, activity, or completed bot work.',
      'Never give Angels execution authority or let oversight become command.',
      'Never rename roster principals or settle naming questions Daniel has not ruled on.',
    ],
    escalateToOwnerWhen: [
      'A lane needs runtime, enforcement, or authority beyond prepare/monitor.',
      'Roster naming or principal changes are proposed.',
    ],
    successEvidence: [
      'Written lane assignments per box with dates and next actions.',
      'Worker state reported as measured (0 fresh heartbeats) until evidence changes.',
    ],
    nextSmartAction: 'Write dated lane assignments for all 12 boxes from these playbooks.',
  },
  worlds: {
    botJob: 'BENJAMIN verifies worlds/screens on paper: 25 web screens and 25 mobile sections at structural parity; device proof is UNMEASURED until Daniel checks on his phone.',
    smartSteps: [
      '1. Read parity as structural only: 25/25 (4 tab + 21 stack) means sections exist, not that they work on a device.',
      '2. Prepare a 360px checklist per screen: layout, tap targets, text size, and the exact owner check.',
      '3. Track the sweep honestly: 524 test suites discovered is discovery, not passes; report run results separately.',
      '4. For each screen, note appearance mode behaviour (graphics AUTO with owner override) without changing canonical data.',
      '5. Record Daniel\'s device checks as dated evidence per screen; UNMEASURED stays until then.',
    ],
    checksBeforeActing: [
      'Structural, preview-checked, or device-proven? Label which one.',
      'Discovered test suites vs. suites actually run and passed — which am I reporting?',
      'Does the change touch appearance only, never data, IDs, or routing truth?',
    ],
    neverDo: [
      'Never claim device proof, Galaxy proof, or 360px proof that Daniel has not done.',
      'Never report discovered suites as passed suites.',
      'Never let appearance changes alter canonical data or permissions.',
    ],
    escalateToOwnerWhen: [
      'The 360px/device checklist is ready for Daniel\'s phone check.',
      'A screen needs a ruling on layout, naming, or mode behaviour.',
    ],
    successEvidence: [
      'Per-screen checklist with structural state and owner check named.',
      'Device evidence dated per screen once Daniel checks; UNMEASURED otherwise.',
    ],
    nextSmartAction: 'Prepare the 360px checklist for the 25 screens, home screen first.',
  },
};

const GAP_DETAIL: Record<string, GapDetail> = {
  'ccc-docs-drift': {
    botPrepSteps: [
      'BENJAMIN: derive the seed row count from src/connection-control-center.ts (48) and list every doc line saying 57.',
      'Prepare the exact doc corrections as a diff Daniel can approve in one tap.',
      'Add a derived-count note so future drift fails a test instead of shipping stale.',
    ],
    neverDo: [
      'Never edit code seed rows to match stale docs; code-derived 48 is the truth.',
      'Never silently rewrite docs without showing Daniel the diff.',
    ],
  },
  'kl-domains': {
    botPrepSteps: [
      'LEVI: prepare the ruling packet for miningKnowledge + entityUniverse (PROPOSED_NOT_WIRED): what wiring enables, what it exposes, rollback path.',
      'List which screens/bots would read each domain if wired, observation-only.',
      'Keep both domains labelled PROPOSED_NOT_WIRED everywhere until Daniel rules.',
    ],
    neverDo: [
      'Never wire either domain before Daniel\'s ruling.',
      'Never present proposed domain data as available knowledge.',
    ],
  },
  'tool-grants': {
    botPrepSteps: [
      'STAR: prepare 16 grant cards, safest-first, each with scope, risk class, and what stays forbidden.',
      'Mark financial tools UNAVAILABLE on their cards; propose no money-moving scope.',
      'Queue cards one by one so Daniel confirms each grant separately.',
    ],
    neverDo: [
      'Never self-grant or use a DISABLED tool while cards are pending.',
      'Never bundle grants into one blanket approval.',
    ],
  },
  'keyed-seams': {
    botPrepSteps: [
      'ISSACHAR: prepare owner key cards for the 7 keyed seams, exact Netlify variable names only.',
      'List the 22 key-name registry gaps with proposed variable names for Daniel to approve.',
      'Order cards by value so Daniel places the most useful key first.',
    ],
    neverDo: [
      'Never ask for or accept a key value in chat; Netlify env only.',
      'Never mark a seam configured before Daniel places the key.',
    ],
  },
  'dex-shells': {
    botPrepSteps: [
      'JUDAH: keep the evidence packet for the 3 gated/no-feed shells current: benefit, risk, exact flip scope.',
      'Note what public data each shell would show if flipped, observation-only.',
      'Flag the packet ready; wait for Daniel\'s flip ruling.',
    ],
    neverDo: [
      'Never flip a shell or enable any swap/signing path without the ruling.',
      'Never route around a safety stop to make a shell render.',
    ],
  },
  encyclopedia: {
    botPrepSteps: [
      'LEVI: split the 2,784 UNVERIFIED records into promotion classes with samples and source-quality notes.',
      'For each class, state what promotion would let bots do and what stays labelled.',
      'Present classes smallest-first for Daniel\'s per-class ruling.',
    ],
    neverDo: [
      'Never promote records or drop the UNVERIFIED label without the ruling.',
      'Never use unpromoted records as checked fact.',
    ],
  },
  'earning-verified': {
    botPrepSteps: [
      'JOSEPH: prepare the next ranked walkthrough beyond the 19 built, owner steps and risks named.',
      'Recheck the 2 unconfirmed sources on paper before proposing them.',
      'Keep verified at 0 in every report until payout evidence exists.',
    ],
    neverDo: [
      'Never join a source as Daniel or promise earnings.',
      'Never count DISCOVERED or owner-joined as verified.',
    ],
  },
  'rq5-angel': {
    botPrepSteps: [
      'MICHAEL: write the RQ5 proposal only: what Angel Tool Router access would mean, limits, and audit trail.',
      'State plainly that Angels currently hold no execution authority and the actor is denied.',
      'Present options (keep denied / narrow read-only / other) for Daniel\'s ruling.',
    ],
    neverDo: [
      'Never grant an Angel tool access or execution authority before the ruling.',
      'Never present the proposal as already in effect.',
    ],
  },
  'mobile-proof': {
    botPrepSteps: [
      'BENJAMIN: prepare the 360px checklist for all 25 screens, home first, one tap per screen.',
      'Note structural parity (25/25) separately from device proof (UNMEASURED).',
      'Record Daniel\'s checks as dated per-screen evidence when he does them.',
    ],
    neverDo: [
      'Never claim device or 360px proof Daniel has not done.',
      'Never report discovered test suites as passed.',
    ],
  },
  'providers-cloud': {
    botPrepSteps: [
      'STAR: prepare provider cards $0-first for PLANNED/NOT_CONNECTED cloud and VPS records.',
      'Compare free tiers and portability (Local / Hybrid / Cloud) before any paid option.',
      'Name the exact sign-up step and cost on each card for Daniel\'s approval.',
    ],
    neverDo: [
      'Never sign up, rent a VPS, or start a billing trial without Daniel\'s specific yes.',
      'Never lock MTI6 to one provider in any proposal.',
    ],
  },
};

export const INVENTORY_BOX_PLAYBOOKS: InventoryBoxPlaybook[] =
  INVENTORY_SECTIONS.map((s) => ({
    sectionId: s.id, label: s.label, assignedBot: s.assignedBot,
    source: s.source, total: s.total, honestState: s.truth,
    ...(BOX_DETAIL[s.id] ?? {
      botJob: '', smartSteps: [], checksBeforeActing: [], neverDo: [],
      escalateToOwnerWhen: [], successEvidence: [], nextSmartAction: '',
    }),
    execution: 'DISABLED' as const, canExecute: false as const,
    guaranteedProfit: false as const,
  }));

export const INVENTORY_GAP_PLAYBOOKS: InventoryGapPlaybook[] =
  INVENTORY_GAP_QUEUE.map((g) => ({
    gapId: g.id, gap: g.gap, assignment: g.assignment, state: g.state,
    botPrepSteps: GAP_DETAIL[g.id]?.botPrepSteps ?? [],
    ownerDecisionNeeded: g.ownerStep ?? 'none',
    neverDo: GAP_DETAIL[g.id]?.neverDo ?? [],
    execution: 'DISABLED' as const, canExecute: false as const,
    guaranteedProfit: false as const,
  }));

export function inventoryBoxPlaybookCounts() {
  const boxesCovered = INVENTORY_BOX_PLAYBOOKS
    .filter((p) => p.botJob && p.smartSteps.length > 0).length;
  const gapsCovered = INVENTORY_GAP_PLAYBOOKS
    .filter((p) => p.botPrepSteps.length > 0).length;
  return {
    boxes: INVENTORY_BOX_PLAYBOOKS.length,
    sections: INVENTORY_SECTIONS.length, boxesCovered,
    gaps: INVENTORY_GAP_PLAYBOOKS.length,
    gapQueue: INVENTORY_GAP_QUEUE.length, gapsCovered,
    complete: boxesCovered === INVENTORY_SECTIONS.length &&
      gapsCovered === INVENTORY_GAP_QUEUE.length,
  };
}

const OVERCLAIM =
  /verified live|guaranteed (profit|return|income)|never losing|is live now|currently live|risk[- ]free/i;
const blank = (v: string) => !v || !v.trim();
const listBad = (xs: string[], min: number) =>
  xs.length < min || xs.some(blank);

export function validateInventoryBoxPlaybooks(): string[] {
  const bad: string[] = [];
  if (INVENTORY_BOX_PLAYBOOKS.length !== INVENTORY_SECTIONS.length)
    bad.push('box-count-drift');
  if (INVENTORY_GAP_PLAYBOOKS.length !== INVENTORY_GAP_QUEUE.length)
    bad.push('gap-count-drift');
  const sectionIds = new Set(INVENTORY_SECTIONS.map((s) => s.id));
  const seen = new Set<string>();
  for (const p of INVENTORY_BOX_PLAYBOOKS) {
    if (!sectionIds.has(p.sectionId)) bad.push(`unknown-box:${p.sectionId}`);
    if (seen.has(p.sectionId)) bad.push(`dup-box:${p.sectionId}`);
    seen.add(p.sectionId);
    const section = INVENTORY_SECTIONS.find((s) => s.id === p.sectionId);
    if (section && p.honestState !== section.truth)
      bad.push(`honest-state-not-carried:${p.sectionId}`);
    if (blank(p.botJob) || blank(p.nextSmartAction) ||
        blank(p.assignedBot) || blank(p.honestState))
      bad.push(`empty:${p.sectionId}`);
    if (listBad(p.smartSteps, 4)) bad.push(`steps:${p.sectionId}`);
    if (listBad(p.checksBeforeActing, 3)) bad.push(`checks:${p.sectionId}`);
    if (listBad(p.neverDo, 3)) bad.push(`never:${p.sectionId}`);
    if (listBad(p.escalateToOwnerWhen, 2)) bad.push(`escalate:${p.sectionId}`);
    if (listBad(p.successEvidence, 2)) bad.push(`evidence:${p.sectionId}`);
    if (p.execution !== 'DISABLED' || p.canExecute !== false ||
        p.guaranteedProfit !== false)
      bad.push(`execution:${p.sectionId}`);
    // honestState is carried verbatim from section truth (exempt);
    // authored playbook text must not overclaim.
    const authored = [p.botJob, p.nextSmartAction, ...p.smartSteps,
      ...p.checksBeforeActing, ...p.neverDo, ...p.escalateToOwnerWhen,
      ...p.successEvidence].join(' ');
    if (OVERCLAIM.test(authored)) bad.push(`overclaim:${p.sectionId}`);
  }
  for (const s of INVENTORY_SECTIONS)
    if (!seen.has(s.id)) bad.push(`missing-box:${s.id}`);
  const gapIds = new Set(INVENTORY_GAP_QUEUE.map((g) => g.id));
  const seenGaps = new Set<string>();
  for (const p of INVENTORY_GAP_PLAYBOOKS) {
    if (!gapIds.has(p.gapId)) bad.push(`unknown-gap:${p.gapId}`);
    if (seenGaps.has(p.gapId)) bad.push(`dup-gap:${p.gapId}`);
    seenGaps.add(p.gapId);
    const gap = INVENTORY_GAP_QUEUE.find((g) => g.id === p.gapId);
    if (gap && p.ownerDecisionNeeded !== (gap.ownerStep ?? 'none'))
      bad.push(`owner-decision-not-carried:${p.gapId}`);
    if (p.state !== 'PROPOSED_NOT_ASSIGNED')
      bad.push(`gap-state:${p.gapId}`);
    if (blank(p.ownerDecisionNeeded) || blank(p.assignment))
      bad.push(`gap-empty:${p.gapId}`);
    if (listBad(p.botPrepSteps, 3)) bad.push(`gap-steps:${p.gapId}`);
    if (listBad(p.neverDo, 2)) bad.push(`gap-never:${p.gapId}`);
    if (p.execution !== 'DISABLED' || p.canExecute !== false ||
        p.guaranteedProfit !== false)
      bad.push(`gap-execution:${p.gapId}`);
    if (OVERCLAIM.test([...p.botPrepSteps, ...p.neverDo].join(' ')))
      bad.push(`gap-overclaim:${p.gapId}`);
  }
  for (const g of INVENTORY_GAP_QUEUE)
    if (!seenGaps.has(g.id)) bad.push(`missing-gap:${g.id}`);
  return bad;
}

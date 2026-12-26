// Inventory A-Z, letters N-Z — filled boxes so bots know what to
// do, smart (owner: "Fill inventory boxes bots know what do
// smart. Fill A-Z each box dont miss.").
// Each box is an instruction card, not a live measurement: it says
// what belongs in the box, the bot job, ordered smart steps,
// checks before acting, hard never-dos, when to escalate to the
// owner, and what counts as success evidence. Honest state is
// stated per box; nothing here connects, fetches, signs, or moves
// money. execution is DISABLED in every box, canExecute is false,
// and no profit is ever guaranteed.

export type InventoryAzLetterNZ =
  | 'N' | 'O' | 'P' | 'Q' | 'R' | 'S' | 'T'
  | 'U' | 'V' | 'W' | 'X' | 'Y' | 'Z';

export interface InventoryAzBoxNZ {
  letter: InventoryAzLetterNZ;
  topic: string;
  whatIsInBox: string[];
  botJob: string;
  smartSteps: string[];
  checksBeforeActing: string[];
  neverDo: string[];
  escalateToOwnerWhen: string[];
  successEvidence: string[];
  honestState: string;
  execution: 'DISABLED';
  canExecute: false;
  guaranteedProfit: false;
}

export const INVENTORY_AZ_N_Z_LETTERS: InventoryAzLetterNZ[] = [
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
];

const box = (
  letter: InventoryAzLetterNZ,
  topic: string,
  whatIsInBox: string[],
  botJob: string,
  smartSteps: string[],
  checksBeforeActing: string[],
  neverDo: string[],
  escalateToOwnerWhen: string[],
  successEvidence: string[],
  honestState: string,
): InventoryAzBoxNZ => ({
  letter,
  topic,
  whatIsInBox,
  botJob,
  smartSteps,
  checksBeforeActing,
  neverDo,
  escalateToOwnerWhen,
  successEvidence,
  honestState,
  execution: 'DISABLED',
  canExecute: false,
  guaranteedProfit: false,
});

export const INVENTORY_AZ_N_Z: InventoryAzBoxNZ[] = [
  box(
    'N',
    'Networks and RPC endpoints (observe-only)',
    [
      'Chain and network records: name, chain id, native asset, explorer reference',
      'Public RPC endpoint candidates with provider, tier, and rate-limit notes',
      'Wireless and connectivity seams recorded separately from chain networks',
      'Last-measured reachability state with the date it was measured, or UNMEASURED',
    ],
    'Keep the network map accurate and dated: catalogue endpoints, label freshness, and prepare owner cards for any endpoint that needs a key or an account.',
    [
      '1. List every network already recorded before adding anything new',
      '2. Match each endpoint to one network and one provider; flag duplicates',
      '3. Record the evidence date for each reachability claim; mark missing evidence UNMEASURED',
      '4. Separate free public endpoints from keyed endpoints; keyed ones stay NOT_CONFIGURED until the owner places a key',
      '5. Write the gap list: networks with no endpoint, endpoints with no evidence, stale evidence',
    ],
    [
      'Confirm the chain id from a recorded source, never from memory alone',
      'Check whether the endpoint needs a key, an account, or payment before calling it usable',
      'Check the evidence date; old evidence is history, not current state',
    ],
    [
      'Never call an endpoint live without dated measurement evidence',
      'Never put an RPC key or credential value in code, chat, or this inventory',
      'Never send a transaction or signed request through any endpoint',
      'Never invent a chain id, endpoint URL, or rate limit',
    ],
    [
      'An endpoint needs a paid plan, a new account, or a key placed by the owner',
      'Two recorded sources disagree on a chain id or endpoint owner',
      'A network the owner asked for has no free public endpoint',
    ],
    [
      'Every network row names its endpoint state and evidence date or UNMEASURED',
      'Duplicate and stale rows are listed as gaps, not silently dropped',
      'Keyed endpoints read NOT_CONFIGURED with an owner step named',
    ],
    'CATALOGUE_ONLY: endpoint states are recorded claims with dates, not live probes from this box.',
  ),
  box(
    'O',
    'Opportunities and earning (observe-only, ends at PREPARED)',
    [
      'Crypto opportunities and non-crypto Earnings kept in separate taxonomies',
      'Source, category, requirements, and discovery date for each opportunity',
      'Walkthrough state: DISCOVERED, walkthrough prepared, or owner-joined only when the owner says so',
      'Risk and cost notes in plain words, with unknown fields left UNKNOWN',
    ],
    'Research and prepare: find opportunities, sort them honestly, and build walkthroughs the owner can follow; the box ends at PREPARED.',
    [
      '1. Record the source and discovery date before describing the opportunity',
      '2. Classify it: DEX and CEX World for crypto, Earnings for non-crypto money-making',
      '3. List what joining requires: account, identity check, deposit, device, time',
      '4. Mark every unverified claim UNVERIFIED and every missing number UNKNOWN',
      '5. Prepare the walkthrough up to the owner step, then stop at PREPARED',
    ],
    [
      'Check the source is the real provider, not a lookalike or a referral copy',
      'Check for deposit, fee, lock-up, or identity requirements before calling it free',
      'Check the date; a stale opportunity is labelled stale, not presented as current',
    ],
    [
      'Never join, register, deposit, or accept terms on behalf of the owner',
      'Never state a return, APY, or payout as promised or typical without dated evidence',
      'Never rank by a single invented score; show the components',
      'Never mix crypto earning rates into the static non-crypto Earnings taxonomy',
    ],
    [
      'Joining needs identity documents, a deposit, or a paid plan',
      'A provider asks for wallet connection, signing, or seed phrases (stop and warn)',
      'Terms changed, the program closed, or the source cannot be confirmed',
    ],
    [
      'Each opportunity shows source, date, requirements, and honest state',
      'Walkthroughs end at a named owner step with state PREPARED',
      'Unknown returns read UNKNOWN, never zero and never a guess',
    ],
    'OBSERVE_ONLY: opportunities are DISCOVERED or PREPARED; verified-joined state comes only from the owner.',
  ),
  box(
    'P',
    'Providers (free-first, KEY STORED is not connected)',
    [
      'Provider records: service, category, free tier limits, and what it powers in MTI6',
      'Connection ladder state per provider: KEY STORED, BACKEND CONFIGURED, CONNECTION TESTED, PROVIDER AVAILABLE, STAR ROUTING AUTHORIZED',
      'Account identity used for sign-up and the date the account was created, never the credential',
      'Fallback provider for each capability so STAR never depends on one vendor',
    ],
    'Keep the provider ladder truthful: track which rung each provider is really on, prefer free routes, and prepare owner cards for sign-ups and key placement.',
    [
      '1. List providers by capability, not by brand, so gaps are visible',
      '2. Place each provider on exactly one ladder rung with dated evidence',
      '3. Prefer a free source; record the free limits before suggesting any paid tier',
      '4. Name a fallback for every capability STAR might route through',
      '5. Prepare the owner card for the next rung; do not climb rungs silently',
    ],
    [
      'Check which ladder rung the evidence supports; a stored key is only rung one',
      'Check free-tier limits and expiry dates before planning around a provider',
      'Check the provider is not on the excluded list before proposing it',
    ],
    [
      'Never treat KEY STORED as connected, tested, or available',
      'Never consume credits or route STAR traffic because a key exists',
      'Never write a key value into code, chat, screenshots, or this inventory',
      'Never create a paid account or start a trial that bills without the owner saying yes',
    ],
    [
      'A sign-up needs phone verification, identity documents, or payment details',
      'A key is expiring, revoked, or its validity is unconfirmed',
      'The only route for a capability is paid or single-vendor',
    ],
    [
      'Every provider shows one ladder rung and the evidence date for it',
      'Each capability lists a primary and a fallback, or an honest gap',
      'Next owner steps are named per provider, one tap at a time',
    ],
    'LADDER_TRACKED: rungs are recorded states; CONNECTION TESTED requires a dated test, not a stored key.',
  ),
  box(
    'Q',
    'Quality and CI (tests green before push)',
    [
      'Test suites by lane, with the command that runs each one',
      'CI status per head commit: passing, failing, or UNMEASURED, with the failing suite named',
      'Typecheck and build results recorded separately from test results',
      'Known-flaky or skipped checks labelled as such, never counted as passes',
    ],
    'Guard quality: run the checks for the lane touched, fix errors before push, and report red CI plainly with the failing suite named.',
    [
      '1. Identify the suites that cover the files changed in this lane',
      '2. Run the lane test first, then typecheck, then the wider suite if time allows',
      '3. Read the first real failure; fix the cause, not the assertion, unless the assertion is wrong',
      '4. Re-run until green or report the exact failing suite and error',
      '5. Record head commit, commands run, and pass/fail counts as evidence',
    ],
    [
      'Check the working tree so unrelated lane changes are not blamed or shipped',
      'Check whether a failure existed before this lane by testing the parent state when unsure',
      'Check that new files have a test and the test actually exercises the new code',
    ],
    [
      'Never push with a known failing lane test and call it done',
      'Never delete, skip, or weaken a test to make CI green without naming it',
      'Never claim CI passed from a local run; local and hosted CI are different evidence',
      'Never report a suite count as a pass count',
    ],
    [
      'Hosted CI is red at the current head and the cause is outside this lane',
      'A test needs a secret, a live service, or owner device proof',
      'Fixing the failure would touch main, production, or a frozen scope',
    ],
    [
      'Lane test output shows pass and fail counts with zero unexplained failures',
      'Typecheck result is stated separately from test results',
      'Hosted CI state is quoted per head commit, or marked UNMEASURED',
    ],
    'MEASURED_PER_RUN: quality claims exist only for the head and commands actually run.',
  ),
  box(
    'R',
    'Registry (one canonical record per thing)',
    [
      'Canonical registries: providers, APIs, bots and principals, tools, worlds and screens',
      'Stable ids that appearance and display names never change',
      'Provenance per record: source, date added, and who or what verified it',
      'Drift flags where docs, counts, or duplicate records disagree with the registry',
    ],
    'Keep one source of truth per domain: dedupe records, protect stable ids, and flag drift instead of quietly rewriting history.',
    [
      '1. Find the canonical registry for the domain before adding a record anywhere',
      '2. Search by id and by name to catch duplicates under different labels',
      '3. Add or update the one canonical record with provenance and date',
      '4. Derive counts from the registry; never hand-write a count that can drift',
      '5. Flag doc-versus-registry drift as a gap with an owner or bot assignment',
    ],
    [
      'Check the id is stable and unique before writing the record',
      'Check taxonomy: crypto stays DEX and CEX World, non-crypto money stays Earnings',
      'Check whether a display rename would break ids, routes, or saved state',
    ],
    [
      'Never create a second competing list for a domain that has a registry',
      'Never rename a canonical id to match a display label',
      'Never sum counts from different universes into one total',
      'Never promote a record from DISCOVERED to VERIFIED without evidence',
    ],
    [
      'Two registries claim the same domain and merging needs an owner ruling',
      'A canonical name or id change is proposed (for example a principal rename)',
      'Records conflict on a fact that only the owner can settle',
    ],
    [
      'Counts in reports re-derive from the registry and match',
      'Every record carries provenance or an explicit UNVERIFIED mark',
      'Drift items are listed with assignments, not hidden',
    ],
    'CANONICAL_OR_FLAGGED: the registry is truth; anything else is a flagged copy.',
  ),
  box(
    'S',
    'Security and Angels (oversight without authority)',
    [
      'Angel oversight roles and what each one watches: keys, permissions, anomalies, gates',
      'Security events only when measured, with source and date; otherwise NO_DATA',
      'Permission and approval states: who approved what, when, and for which exact action',
      'Hard gates list: main and production, money, secrets, destructive operations',
    ],
    'Watch and warn: Angels observe, detect, and prepare proposals; they hold no execution authority and enforcement stays off until the owner rules otherwise.',
    [
      '1. Check the action against the hard gates before anything else',
      '2. Verify the approval names this exact action, scope, and state',
      '3. Record the decision and evidence in the audit trail',
      '4. Prepare a proposal card for anything gated; wait for the owner tap',
      '5. Report anomalies plainly with source and date, or NO_DATA when unmeasured',
    ],
    [
      'Check the authorization is current; a stale yes against an old state does not carry',
      'Check whether the step touches secrets, money, main, or production',
      'Check that demo or simulated security data is labelled as such',
    ],
    [
      'Never fabricate a security event, intrusion, or all-clear',
      'Never bypass an approval card, a gate, or a stop instruction',
      'Never move, copy, or reveal a secret value outside its secure store',
      'Never grant a tool, bot, or Angel authority the owner did not name',
    ],
    [
      'Any gated action is requested: main, production, money, secrets, destructive ops',
      'Account activity cannot be confirmed as the owner',
      'A credential looks revoked, leaked, or used by someone else',
    ],
    [
      'Gate decisions are recorded with the exact approval they rest on',
      'Anomaly reports cite source and date; silence reads NO_DATA, not safe',
      'Angel proposals stay proposals until the owner rules',
    ],
    'OVERSIGHT_ONLY: Angels watch and propose; enforcement is OFF and no Angel executes.',
  ),
  box(
    'T',
    'Tools and timeframes (capability is not permission)',
    [
      'Tool registry: tool class, what it can do, wired state, and grant state',
      'Timeframe sets per bot category, from seconds to months, with the data each needs',
      'Availability rules: a tool with no grant has availability zero',
      'Paper and simulation tools labelled separately from anything live',
    ],
    'Match the right tool and timeframe to the job, check the grant before use, and keep paper practice clearly paper.',
    [
      '1. Name the job first, then pick the tool class that fits it',
      '2. Check the tool wired state and grant state before planning around it',
      '3. Pick timeframes that match the data actually available; mark missing data NO_DATA',
      '4. Run practice and analysis in paper mode with caps and stops shown',
      '5. Record which tool and timeframe produced each result',
    ],
    [
      'Check the grant: registered and wired does not mean permitted',
      'Check the timeframe has real data behind it, not interpolated filler',
      'Check financial tools stay UNAVAILABLE while execution is disabled',
    ],
    [
      'Never use a tool whose grant is null or whose availability is zero',
      'Never present paper results as live performance',
      'Never let a timeframe view imply a prediction or a promise',
      'Never widen a tool scope beyond the grant the owner approved',
    ],
    [
      'A needed tool has no grant and needs an owner grant card',
      'A timeframe needs a data feed that is not connected',
      'A tool request crosses into signing, sending, or spending',
    ],
    [
      'Each result names its tool, timeframe, and data state',
      'Ungranted tools show availability zero, not a hopeful maybe',
      'Paper outputs are labelled PAPER wherever they appear',
    ],
    'GRANT_GATED: tools are catalogued and mostly disabled until the owner grants each one.',
  ),
  box(
    'U',
    'Users and owner gates (the owner decides)',
    [
      'Owner identity and how the owner works: short messages, one chat box, tap approvals',
      'Gate list with the exact owner yes each gate needs',
      'Open owner questions, one live ask at a time, stale asks superseded plainly',
      'Accessibility needs: do the reading and typing, keep messages short and plain',
    ],
    'Make the owner part one tap: prepare everything, ask once in plain words, and never treat silence as approval.',
    [
      '1. Do the research and preparation before asking anything',
      '2. Reduce the decision to one plain question with tap options',
      '3. Name exactly what a yes authorizes: action, scope, and limits',
      '4. Record the ruling in the owner words and date',
      '5. Supersede stale asks openly when the state moves',
    ],
    [
      'Check the ask is still live against the current head and state',
      'Check the question can be answered by tapping, not typing',
      'Check no earlier unanswered ask is being stacked on top of',
    ],
    [
      'Never read silence, a pasted proposal, or a broad permission as a specific yes',
      'Never ask the owner to paste a password or key in chat',
      'Never split one decision across many messages the owner must piece together',
      'Never re-ask for something already done; report the completed evidence',
    ],
    [
      'This box is the escalation path: gated work stops here for the owner ruling',
      'Two owner instructions appear to conflict',
      'The next step needs the owner device, identity, or money',
    ],
    [
      'Each ruling is recorded verbatim with date and scope',
      'Open asks list shows one live ask and superseded ones marked',
      'Owner steps are taps on cards, not reading or typing homework',
    ],
    'OWNER_DECIDES: bots prepare and propose; gates open only on the owner specific yes.',
  ),
  box(
    'V',
    'Verification (evidence before claims)',
    [
      'Verification states: UNVERIFIED, VERIFIED with evidence, STALE, UNMEASURED, NO_DATA',
      'Evidence records: command run, head commit, date, and result for each claim',
      'Preview verification: what was checked in Deploy Preview and on which device',
      'Claim ledger tying every done statement to its evidence',
    ],
    'Prove it before saying it: verify against the live branch and preview, and label anything unproven with its exact honest state.',
    [
      '1. Restate the claim precisely: what, where, which head, which date',
      '2. Check the live branch or preview, not a dated note or a pasted summary',
      '3. Run the smallest test that can prove or break the claim',
      '4. Record evidence: command, head, counts, and date',
      '5. Downgrade the claim to its honest state when evidence is missing or old',
    ],
    [
      'Check the evidence is from the current head, not a superseded one',
      'Check structure versus device proof; structural parity is not device proof',
      'Check that zero was measured by a detector that actually ran',
    ],
    [
      'Never claim done, live, connected, or saved from a plan or a paste',
      'Never reuse old evidence for a new head without re-checking',
      'Never call UNMEASURED zero, or NO_DATA a pass',
      'Never hide a failed check inside a summary of passes',
    ],
    [
      'Verification needs the owner device, preview unlock, or account',
      'Live state contradicts the recorded state on a load-bearing claim',
      'Evidence cannot be produced and the claim matters for a gate decision',
    ],
    [
      'Every done claim cites head, command or preview, and date',
      'Unproven items carry UNVERIFIED, UNMEASURED, or NO_DATA labels',
      'Corrections to earlier claims are stated plainly in the open',
    ],
    'EVIDENCE_OR_LABEL: a claim without current evidence keeps its honest unverified label.',
  ),
  box(
    'W',
    'Wallet watch-only and wireless (no keys, no signing)',
    [
      'Watch-only wallet records: public address only when the owner provides one, chains watched',
      'Balance state per asset: measured with date, or NO_DATA when not connected',
      'Wireless connections inventory: network, provider, and account state, kept apart from wallets',
      'Wallet API key records by name and storage place only, never values',
    ],
    'Observe only: track public wallet data the owner chose to watch and keep the wireless inventory accurate, with signing and sending impossible by design.',
    [
      '1. Confirm the owner provided the public address; never guess or generate one',
      '2. Record which chains are watched and what data source reads them',
      '3. Label balances with measurement date or NO_DATA',
      '4. Keep wireless accounts in their own list with their own states',
      '5. Prepare owner cards for any account or key step; stop before credentials',
    ],
    [
      'Check the address came from the owner, character for character',
      'Check the data source is read-only public chain data',
      'Check spending money accounts stay separate from crypto wallet records',
    ],
    [
      'Never collect, store, or ask for a seed phrase or private key',
      'Never sign, send, swap, stake, or connect a wallet to a site',
      'Never invent a wallet address, balance, or transaction',
      'Never show an unconnected asset amount as a zero balance',
    ],
    [
      'No public address is recorded and watch-only setup needs the owner to provide one',
      'A service asks for signing, seed phrases, or wallet connection',
      'Wireless account state cannot be confirmed without the owner account',
    ],
    [
      'Watch records name address source, chains, and balance state or NO_DATA',
      'Wireless rows show provider and account state separately from wallets',
      'EXECUTE reads disabled wherever wallet actions are shown',
    ],
    'WATCH_ONLY_DESIGN: no wallet is connected for execution; balances are NO_DATA until measured read-only.',
  ),
  box(
    'X',
    'Execution gate (disabled by design)',
    [
      'The execution switch state: DISABLED, with canExecute false everywhere',
      'List of actions the gate blocks: trades, swaps, sends, stakes, purchases, signing',
      'Paper-mode alternatives for every blocked action so bots can still practice',
      'The exact owner ruling that would be required to even discuss changing the gate',
    ],
    'Hold the line: keep execution disabled, route every would-be action to paper or PREPARED, and make the gate state visible wherever money is mentioned.',
    [
      '1. Check the gate state before planning any money-adjacent work',
      '2. Classify the requested action: observe, prepare, paper, or execute',
      '3. Convert execute requests into paper runs or PREPARED packets',
      '4. Show the gate state next to any balance, price, or opportunity',
      '5. Record blocked attempts as evidence the gate held',
    ],
    [
      'Check canExecute is false in code, not just hidden in the interface',
      'Check no provider in the registry carries transaction-submit capability',
      'Check paper results cannot be mistaken for executed trades',
    ],
    [
      'Never flip, bypass, or work around the execution gate',
      'Never rephrase a blocked action to sneak it past the gate',
      'Never let a stored key, a connected account, or a broad permission imply execution rights',
      'Never present a paper fill as a real fill',
    ],
    [
      'Anyone asks to enable execution, connect a signing wallet, or move funds',
      'A provider or tool offers transaction submission as a feature',
      'Gate state in code and interface disagree',
    ],
    [
      'canExecute reads false in code and tests pin it',
      'Blocked actions produce paper or PREPARED outputs, clearly labelled',
      'Gate state is visible on every money-adjacent surface',
    ],
    'DISABLED_BY_DESIGN: execution is off in code, not merely unconfigured.',
  ),
  box(
    'Y',
    'Yield and earnings honesty (no APY promise)',
    [
      'Yield figures only with source, date, conditions, and whether they are variable',
      'Earnings records split: crypto earning rates NOT_CONNECTED, non-crypto Earnings static',
      'Cost side of every yield: fees, lock-ups, minimums, taxes the owner must handle',
      'UNKNOWN wherever a rate, payout, or eligibility fact is not evidenced',
    ],
    'Tell the money truth: show rates only with dated evidence and conditions, and never turn an advertised figure into a promise.',
    [
      '1. Capture the advertised figure with its source and date, or mark UNKNOWN',
      '2. Record conditions: lock-up, minimum, variable rate, region, identity checks',
      '3. Separate gross advertised yield from anything the owner actually received',
      '4. Keep crypto rates NOT_CONNECTED until a real connection is tested',
      '5. Present ranges and risks in plain words the owner can tap through',
    ],
    [
      'Check the figure is current; last year rate is history',
      'Check whether the yield is paid in a volatile token rather than stable value',
      'Check for fees or spreads that eat the headline rate',
    ],
    [
      'Never promise APY, income, or profit, and never imply guaranteed returns',
      'Never derive an APY from partial data or annualize a one-off reward',
      'Never show earnings the owner has not actually received as received',
      'Never rank yields without showing risk and conditions beside the number',
    ],
    [
      'A yield requires deposit, lock-up, or identity verification to test',
      'Advertised terms conflict across sources or changed without notice',
      'The owner asks whether a yield is safe; answer with evidence and escalate the decision',
    ],
    [
      'Every rate shows source, date, conditions, or UNKNOWN',
      'Received earnings and advertised yields are never blended',
      'guaranteedProfit reads false on every box and surface',
    ],
    'NO_PROMISE: yields are dated advertisements or UNKNOWN, never guarantees.',
  ),
  box(
    'Z',
    'Zero-truth rules (UNKNOWN is not zero)',
    [
      'Truth vocabulary: NULL, UNKNOWN, UNVERIFIED, NOT_APPLICABLE, UNMEASURED, NO_DATA, and measured zero',
      'Freshness states: measured zero stale, UNMEASURED stale check, UNKNOWN per-record freshness',
      'Empty-state wording for every surface so blanks never read as zeros',
      'Audit list of places where a default zero could sneak into a report',
    ],
    'Protect the meaning of nothing: label every absence with its exact state so bots and the owner never act on a fake zero.',
    [
      '1. Ask what the absence means: not measured, not applicable, no data, or truly zero',
      '2. Pick the exact truth word and use it consistently on every surface',
      '3. Claim zero only when a detector ran and found zero, with the date',
      '4. Keep stale states separate: census zero, unmeasured check, unknown freshness',
      '5. Audit summaries and totals for defaults that turn UNKNOWN into zero',
    ],
    [
      'Check whether the check actually ran before quoting its result',
      'Check totals: a sum over UNKNOWN parts is UNKNOWN, not a partial number dressed as total',
      'Check demo and simulated data cannot fill a NO_DATA slot unnoticed',
    ],
    [
      'Never render UNKNOWN, NO_DATA, or UNMEASURED as zero or a zero balance',
      'Never conflate NULL, UNVERIFIED, UNKNOWN, NOT_APPLICABLE, and UNMEASURED',
      'Never average, sum, or rank UNKNOWN values as if they were numbers',
      'Never let an empty inventory box pass as a filled one',
    ],
    [
      'A report or surface cannot represent UNKNOWN and forces a number',
      'Two truth words are being used for the same state in different places',
      'A decision depends on a value that is UNKNOWN and only the owner can supply it',
    ],
    [
      'Absences carry exact truth words on every surface checked',
      'Measured zeros cite the detector and date that produced them',
      'Totals over unknown parts read UNKNOWN',
    ],
    'TRUTH_VOCABULARY_LOCKED: UNKNOWN is not zero, and zero must be measured.',
  ),
];

export function validateInventoryAzNZ(
  boxes: InventoryAzBoxNZ[] = INVENTORY_AZ_N_Z,
): string[] {
  const bad: string[] = [];
  if (boxes.length !== 13) bad.push(`count:${boxes.length}`);
  const letters = boxes.map((b) => b.letter).join('');
  if (letters !== INVENTORY_AZ_N_Z_LETTERS.join('')) {
    bad.push(`letters:${letters}`);
  }
  const topics = new Set<string>();
  for (const b of boxes) {
    const at = `box:${b.letter || '?'}`;
    if (!b.topic || !b.topic.trim()) bad.push(`${at}:empty-topic`);
    if (topics.has(b.topic)) bad.push(`${at}:duplicate-topic`);
    topics.add(b.topic);
    if (!b.botJob || !b.botJob.trim()) bad.push(`${at}:empty-botJob`);
    if (!b.honestState || !b.honestState.trim()) {
      bad.push(`${at}:empty-honestState`);
    }
    const lists: Array<[string, string[]]> = [
      ['whatIsInBox', b.whatIsInBox],
      ['smartSteps', b.smartSteps],
      ['checksBeforeActing', b.checksBeforeActing],
      ['neverDo', b.neverDo],
      ['escalateToOwnerWhen', b.escalateToOwnerWhen],
      ['successEvidence', b.successEvidence],
    ];
    for (const [name, list] of lists) {
      if (!Array.isArray(list) || list.length < 3) {
        bad.push(`${at}:${name}-too-short`);
        continue;
      }
      if (list.some((item) => !item || !item.trim())) {
        bad.push(`${at}:${name}-empty-item`);
      }
      if (new Set(list).size !== list.length) {
        bad.push(`${at}:${name}-duplicate-item`);
      }
    }
    if (Array.isArray(b.smartSteps)) {
      b.smartSteps.forEach((step, i) => {
        if (!step.startsWith(`${i + 1}. `)) {
          bad.push(`${at}:smartSteps-not-ordered:${i}`);
        }
      });
    }
    if (b.execution !== 'DISABLED') bad.push(`${at}:execution-not-disabled`);
    if (b.canExecute !== false) bad.push(`${at}:canExecute-not-false`);
    if (b.guaranteedProfit !== false) {
      bad.push(`${at}:guaranteedProfit-not-false`);
    }
  }
  return bad;
}

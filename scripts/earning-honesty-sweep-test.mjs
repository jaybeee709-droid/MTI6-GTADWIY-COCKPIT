/* Earning honesty sweep checker (Wave2 B3, 2026-12-15).
 *
 * One sweep across every earning surface that can make a
 * claim to the owner, so a dishonest claim added on any one
 * surface fails loudly instead of drifting in:
 *
 *   registries   earning-sources, mining-gift-discovery,
 *                mining-knowledge (TOP_STRATEGY), intel-fabric
 *   walkthroughs #1 Honeygain (earnings-ventures-depth),
 *                #2 Swagbucks, #3 Brave, #4 Surveys,
 *                #5 Cointiply, #6 Kryptex, #7 Freecash,
 *                #8 KashKick (rank-2 last unbuilt member),
 *                #9 Mistplay (earliest unbuilt gift member),
 *                #10 Fetch (last unbuilt gift member)
 *                — registry +
 *                web panel + mobile panel each
 *
 * Rules (source sweep, line-level, with negated/scam-flag/
 * labelled contexts allowed — never a blanket whitelist):
 *   R1 no guaranteed income/return/profit/earnings/payout
 *      claim (negations and scam-shape flags allowed)
 *   R2 no risk-free / never-lose claim (the never-never-
 *      losing lock and scam-flag wording allowed)
 *   R3 no unlabelled rate claim ($X/hour|day|month|GB,
 *      % APY/daily): a rate figure must carry vendor-claim /
 *      reported / example / estimate labelling on its line
 *   R4 execution never enabled (canExecute/CAN_EXECUTE true)
 *   R5 no VERIFIED truth upgrade in earning registries/
 *      walkthroughs (DISCOVERED is not VERIFIED)
 *   R6 no fake zero balance ($0.00 presented, recorded
 *      payouts $0) — UNKNOWN/NO_DATA, never $0
 *   R7 no deposit/pay-to-withdraw encouragement (never-
 *      deposit warnings allowed)
 * Executed-data rules:
 *   R8 every earning source DISCOVERED evidence, zero
 *      VERIFIED, closed entries flagged CLOSED_DO_NOT_JOIN
 *   R9 every walkthrough summary: DISCOVERED, canExecute
 *      false, empty quest NO_DATA (never $0), 6 risk locks,
 *      assignment PROPOSED_NOT_ASSIGNED with execute denied,
 *      intel live seam NOT_CONNECTED where an intel block
 *      exists
 *   R10 intel earning opportunities: seams NOT_CONNECTED,
 *      reliability UNKNOWN or BLOCKED (never invented),
 *      assignment proposed + execute denied
 *   R11 panels: walkthroughs #2–#14 + #16/#17 (Wave49;
 *      #15 Gener8 assumed Wave42 parallel) mounted web+mobile,
 *      44px/touch.min, no green/red hex (green is reserved
 *      for a verified payout, which none has)
 * Negative controls prove each source rule actually fires
 * on a mutated line, and that negated/labelled honest lines
 * do not.
 *
 * This sweep claims nothing about live earnings: totals stay
 * UNKNOWN/NO_DATA until a payout lands and is recorded.
 *
 * Run: node scripts/earning-honesty-sweep-test.mjs
 * Auto-discovered by scripts/run-all-tests.mjs (*-test.mjs). */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  installLocalStorageShim, loadBundled, makeChecks, WORKTREE,
} from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('Earning honesty sweep');
const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');

const REGISTRIES = [
  'packages/knowledge-data/src/earning-sources.ts',
  'packages/knowledge-data/src/mining-gift-discovery.ts',
  'packages/knowledge-data/src/mining-knowledge.ts',
  'packages/knowledge-data/src/intel-fabric.ts',
];
const WALKTHROUGH_REGISTRIES = [
  'packages/knowledge-data/src/earnings-ventures-depth.ts',
  'packages/knowledge-data/src/swagbucks-walkthrough.ts',
  'packages/knowledge-data/src/brave-rewards-walkthrough.ts',
  'packages/knowledge-data/src/surveys-walkthrough.ts',
  'packages/knowledge-data/src/cointiply-walkthrough.ts',
  'packages/knowledge-data/src/kryptex-walkthrough.ts',
  'packages/knowledge-data/src/freecash-walkthrough.ts',
  'packages/knowledge-data/src/kashkick-walkthrough.ts',
  'packages/knowledge-data/src/mistplay-walkthrough.ts',
  'packages/knowledge-data/src/fetch-walkthrough.ts',
  'packages/knowledge-data/src/inboxdollars-walkthrough.ts',
  'packages/knowledge-data/src/pawns-walkthrough.ts',
  'packages/knowledge-data/src/firefaucet-walkthrough.ts',
  'packages/knowledge-data/src/microsoft-rewards-walkthrough.ts',
  'packages/knowledge-data/src/faucetcrypto-walkthrough.ts',
  'packages/knowledge-data/src/dutchycorp-walkthrough.ts',
];
const PANELS = [
  'src/worlds/SwagbucksWalkthroughPanel.tsx',
  'src/worlds/BraveRewardsWalkthroughPanel.tsx',
  'src/worlds/SurveysWalkthroughPanel.tsx',
  'src/worlds/CointiplyWalkthroughPanel.tsx',
  'src/worlds/KryptexWalkthroughPanel.tsx',
  'src/worlds/FreecashWalkthroughPanel.tsx',
  'src/worlds/KashkickWalkthroughPanel.tsx',
  'src/worlds/MistplayWalkthroughPanel.tsx',
  'src/worlds/FetchWalkthroughPanel.tsx',
  'src/worlds/InboxDollarsWalkthroughPanel.tsx',
  'src/worlds/PawnsWalkthroughPanel.tsx',
  'src/worlds/FireFaucetWalkthroughPanel.tsx',
  'src/worlds/MicrosoftRewardsWalkthroughPanel.tsx',
  'src/worlds/FaucetCryptoWalkthroughPanel.tsx',
  'src/worlds/DutchyCorpWalkthroughPanel.tsx',
  'mobile/src/components/SwagbucksWalkthroughPanel.tsx',
  'mobile/src/components/BraveRewardsWalkthroughPanel.tsx',
  'mobile/src/components/SurveysWalkthroughPanel.tsx',
  'mobile/src/components/CointiplyWalkthroughPanel.tsx',
  'mobile/src/components/KryptexWalkthroughPanel.tsx',
  'mobile/src/components/FreecashWalkthroughPanel.tsx',
  'mobile/src/components/KashkickWalkthroughPanel.tsx',
  'mobile/src/components/MistplayWalkthroughPanel.tsx',
  'mobile/src/components/FetchWalkthroughPanel.tsx',
  'mobile/src/components/InboxDollarsWalkthroughPanel.tsx',
  'mobile/src/components/PawnsWalkthroughPanel.tsx',
  'mobile/src/components/FireFaucetWalkthroughPanel.tsx',
  'mobile/src/components/MicrosoftRewardsWalkthroughPanel.tsx',
  'mobile/src/components/FaucetCryptoWalkthroughPanel.tsx',
  'mobile/src/components/DutchyCorpWalkthroughPanel.tsx',
];
const SWEPT = [...REGISTRIES, ...WALKTHROUGH_REGISTRIES, ...PANELS];

/* ------------------------------------------------ source rules */
const NEGATED = /\b(not|never|no|none|nothing|cannot|can't|does not|do not|isn't|aren't)\b[^.]{0,40}\bguarantee/i;
const SCAM_CONTEXT = /scam|flag|shape|promising|only scammers|red flag|stop signal|never catalogued|claimsGuaranteedReturn|detector|test\(|match:/i;

function sweepLine(line) {
  const hits = [];
  // R1 guaranteed-claim
  if (/\bguarantee[ds]?\s+(income|returns?|profits?|earnings|daily|monthly|payouts?|money)\b/i.test(line)
      || /\b(income|returns?|profits?|earnings|payouts?)\s+(is\s+|are\s+)?guaranteed\b/i.test(line)) {
    if (!NEGATED.test(line) && !SCAM_CONTEXT.test(line)
        && !/not guaranteed|never guaranteed|no guaranteed|cannot be guaranteed/i.test(line))
      hits.push('R1-guaranteed-claim');
  }
  // R2 risk-free / never-lose
  if (/risk[- ]free|never[- ]los(e|es|ing)\b|no[- ]risk(?!\s+flags)\b/i.test(line)) {
    if (!/never guarantee never-losing|never-never-losing|treated as a scam|scam flag|test\(|risk\[- \]free\|/i.test(line))
      hits.push('R2-risk-free-claim');
  }
  // R3 unlabelled rate
  if (/\$\s?\d[\d.,]*\s*(–|-|to)?\s*\$?\d*[\d.,]*\s*(\/|per\s+)(hour|hr|day|month|mo|GB)\b/i.test(line)
      || /\d+(\.\d+)?\s*%\s*(APY|apy)\b/.test(line)) {
    if (!/vendor claim|reported|example|estimate|claimed|states|hypothetical|UNKNOWN|loss/i.test(line))
      hits.push('R3-unlabelled-rate');
  }
  // R4 execution enabled
  if (/canExecute:\s*true|CAN_EXECUTE\s*=\s*true|canExecute\s*=\s*true/.test(line))
    hits.push('R4-execute-enabled');
  // R5 VERIFIED upgrade (literal assignment only; comparisons/negations allowed)
  if (/(state|truth|evidence):\s*'VERIFIED'/.test(line))
    hits.push('R5-verified-upgrade');
  // R6 fake zero balance
  if (/\$0\.00|recorded payouts:\s*\$0\b|balance:\s*\$0\b/i.test(line)
      && !/never|not|UNKNOWN|NO_DATA/i.test(line))
    hits.push('R6-fake-zero-balance');
  // R7 deposit / pay-to-withdraw encouragement
  if (/\b(deposit|pay)\b[^.]{0,30}\b(to earn|to unlock|to withdraw|and earn)\b/i.test(line)
      && !/never|not|no |stop|scam|flag|requiring|excluded/i.test(line))
    hits.push('R7-deposit-encouragement');
  return hits;
}

function sweepText(text) {
  const violations = [];
  text.split('\n').forEach((line, i) => {
    for (const rule of sweepLine(line)) violations.push(`${rule}@${i + 1}: ${line.trim().slice(0, 120)}`);
  });
  return violations;
}

const allViolations = SWEPT.flatMap((f) =>
  sweepText(read(f)).map((v) => `${f} ${v}`));
check(`source sweep clean across ${SWEPT.length} earning files (R1–R7)`,
  allViolations.length === 0, allViolations.slice(0, 8).join(' | '));

/* Negative controls: every rule fires on a dishonest line,
 * and honest negated/labelled lines stay clean. */
const CONTROLS = [
  ['R1', "label: 'Guaranteed income every month'", true],
  ['R1', "detail: 'Returns are not guaranteed; amounts vary.'", false],
  ['R1', "shape: 'Guaranteed-return cloud mining is a scam shape'", false],
  ['R2', "label: 'Risk-free earnings, you never lose'", true],
  ['R2', "title: 'Never guarantee never-losing'", false],
  ['R3', "label: 'Earn $5/hour from your phone'", true],
  ['R3', "note: 'vendor claim ~$0.50–$1.00/month, experiment last'", false],
  ['R3', "note: 'about $0.10/GB reported'", false],
  ['R4', 'canExecute: true as const,', true],
  ['R4', 'canExecute: false as const,', false],
  ['R5', "truth: 'VERIFIED',", true],
  ['R5', "truth: 'DISCOVERED', // not VERIFIED", false],
  ['R6', "label: 'Recorded payouts: $0.00'", true],
  ['R6', "label: 'RECORDED PAYOUTS: NO_DATA — UNKNOWN never $0'", false],
  ['R7', "instruction: 'Deposit to earn faster and unlock withdrawals'", true],
  ['R7', "instruction: 'Never deposit, never pay to withdraw'", false],
];
for (const [rule, line, shouldFire] of CONTROLS) {
  const fired = sweepLine(line).some((h) => h.startsWith(rule));
  check(`negative control ${rule}: ${shouldFire ? 'fires on' : 'allows'} ${line.slice(0, 52)}`,
    fired === shouldFire, `sweepLine=${JSON.stringify(sweepLine(line))}`);
}

/* ------------------------------------------------ executed data */
const E = await loadBundled('src/earning-sources.ts', 'earning-honesty-sources');
const I = await loadBundled('src/intel-fabric.ts', 'earning-honesty-intel');
check('R8 earning sources: zero VERIFIED, all DISCOVERED evidence, closed flagged',
  E.EARNING_SOURCES.length > 40
  && E.EARNING_SOURCES.every((s) => s.state !== 'VERIFIED' && s.evidence === 'DISCOVERED')
  && E.EARNING_SOURCES.some((s) => s.state === 'CLOSED_DO_NOT_JOIN')
  && E.EARNING_SOURCES.filter((s) => s.state === 'CLOSED_DO_NOT_JOIN')
    .every((s) => !s.officialUrl || /closed|do not/i.test(`${s.description} ${s.eligibility} ${s.riskFlags.join(' ')}`)));

const WALKTHROUGHS = [
  ['swagbucks', 'src/swagbucks-walkthrough.ts', 'SWAGBUCKS', 'swagbucksSummary', 'deriveSwagbucksQuest'],
  ['brave', 'src/brave-rewards-walkthrough.ts', 'BRAVE', 'braveSummary', 'deriveBraveQuest'],
  ['surveys', 'src/surveys-walkthrough.ts', 'SURVEYS', 'surveysSummary', 'deriveSurveysQuest'],
  ['cointiply', 'src/cointiply-walkthrough.ts', 'COINTIPLY', 'cointiplySummary', 'deriveCointiplyQuest'],
  ['kryptex', 'src/kryptex-walkthrough.ts', 'KRYPTEX', 'kryptexSummary', 'deriveKryptexQuest'],
  ['freecash', 'src/freecash-walkthrough.ts', 'FREECASH', 'freecashSummary', 'deriveFreecashQuest'],
  ['kashkick', 'src/kashkick-walkthrough.ts', 'KASHKICK', 'kashkickSummary', 'deriveKashkickQuest'],
  ['mistplay', 'src/mistplay-walkthrough.ts', 'MISTPLAY', 'mistplaySummary', 'deriveMistplayQuest'],
  ['fetch', 'src/fetch-walkthrough.ts', 'FETCH', 'fetchSummary', 'deriveFetchQuest'],
  ['inboxdollars', 'src/inboxdollars-walkthrough.ts', 'INBOXDOLLARS', 'inboxdollarsSummary', 'deriveInboxdollarsQuest'],
  ['pawns', 'src/pawns-walkthrough.ts', 'PAWNS', 'pawnsSummary', 'derivePawnsQuest'],
  ['firefaucet', 'src/firefaucet-walkthrough.ts', 'FIREFAUCET', 'firefaucetSummary', 'deriveFireFaucetQuest'],
  ['microsoft-rewards', 'src/microsoft-rewards-walkthrough.ts', 'MICROSOFT_REWARDS', 'microsoftRewardsSummary', 'deriveMicrosoftRewardsQuest'],
  ['faucetcrypto', 'src/faucetcrypto-walkthrough.ts', 'FAUCETCRYPTO', 'faucetCryptoSummary', 'deriveFaucetCryptoQuest'],
  ['dutchycorp', 'src/dutchycorp-walkthrough.ts', 'DUTCHYCORP', 'dutchyCorpSummary', 'deriveDutchyCorpQuest'],
];
for (const [name, file, prefix, summaryFn, questFn] of WALKTHROUGHS) {
  const M = await loadBundled(file, `earning-honesty-${name}`);
  const summary = M[summaryFn]([]);
  const quest = M[questFn]([]);
  const intel = M[`${prefix}_INTEL`];
  check(`R9 walkthrough ${name}: DISCOVERED, NO_DATA empty quest, locks, NOT_CONNECTED`,
    summary.truth === 'DISCOVERED'
    && summary.canExecute === false
    && summary.verifiedPayouts === 0
    && summary.riskLocks === 6
    && summary.assignmentState === 'PROPOSED_NOT_ASSIGNED'
    && summary.display.includes('NO_DATA')
    && quest.recordedPayoutLabel.includes('NO_DATA')
    && !quest.recordedPayoutLabel.includes('$0')
    && intel.seams.live === 'NOT_CONNECTED'
    && intel.canExecute === false
    && intel.assignmentProposal.denied.includes('execute')
    && ['profitability', 'reliability', 'risk', 'effort', 'hardware']
      .every((k) => intel.components[k].state && intel.components[k].evidence.length > 10)
    && intel.components.reliability.state === 'UNKNOWN');
}

/* #1 Honeygain lives in earnings-ventures-depth (no *_INTEL
 * block): same empty-quest honesty via its quest derivation. */
const V = await loadBundled('src/earnings-ventures-depth.ts', 'earning-honesty-ventures');
check('R9 walkthrough honeygain (#1): empty quest NO_DATA, payout options labelled',
  (() => {
    const q = V.deriveHoneygainQuest([]);
    return q.recordedPayoutLabel.includes('NO_DATA')
      && !q.recordedPayoutLabel.includes('$0')
      && V.PAYOUT_MODE_OPTIONS.length >= 2
      && V.PAYOUT_MODE_OPTIONS.every((o) => o.minimumLabel && o.provenance);
  })());

check('R10 intel earning opportunities: NOT_CONNECTED, reliability honest, execute denied',
  (() => {
    const opps = I.intelOpportunities().filter((o) => o.lane === 'EARNING');
    return opps.length > 40
      && opps.every((o) => o.seams.live === 'NOT_CONNECTED'
        && o.truth !== 'VERIFIED'
        && ['UNKNOWN', 'BLOCKED'].includes(o.components.reliability.state)
        && o.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED'
        && o.assignmentProposal.denied.includes('execute'));
  })());

const earnings = read('src/worlds/EarningsWorld.tsx');
const mobileEarnings = read('mobile/src/screens/EarningsScreen.tsx');
check('R11 panels #2-#14+#16/#17 mounted web+mobile (#15 assumed Wave42), 44px/touch.min, no green/red hex',
  ['Swagbucks', 'BraveRewards', 'Surveys', 'Cointiply', 'Kryptex', 'Freecash', 'Kashkick', 'Mistplay', 'Fetch', 'InboxDollars', 'Pawns', 'FireFaucet', 'MicrosoftRewards', 'FaucetCrypto', 'DutchyCorp'].every((n) =>
    earnings.includes(`<${n}WalkthroughPanel />`)
    && mobileEarnings.includes(`<${n}WalkthroughPanel />`))
  && PANELS.every((f) => !/#32D74B|#FF3B30/i.test(read(f)))
  && PANELS.filter((f) => f.startsWith('src/')).every((f) => read(f).includes('min-h-[44px]'))
  && PANELS.filter((f) => f.startsWith('mobile/')).every((f) => read(f).includes('touch.min')));

report();

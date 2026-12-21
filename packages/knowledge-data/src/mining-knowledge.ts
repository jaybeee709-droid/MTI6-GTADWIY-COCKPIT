/* STAR Mining Knowledge + Top Strategy — single home, shared
 * web + Expo mobile (owner Dec 14, 2026: "Make the bot be
 * smart in knowledge to the mining for me top of the line
 * strategy"). Knowledge brain for STAR/Tribes + ranked
 * playbooks for the owner situation (phone-only, no capital,
 * US). Builds against sibling contracts (67 mining sources,
 * 101 earning sources, Mining Store cards, perfection layer
 * earn-vs-mine/reality/advisor) — this file adds knowledge +
 * strategy only, never a second source catalogue; integrator
 * reconciles ONE registry.
 * Knowledge Layer: domains are a frozen closed union
 * (encyclopedia/worldEngine/lendingIntelligence/search/
 * resourceEngine/financialExecution) — there is NO mining
 * domain. Entries below carry the governed record shape
 * (provenance + checked date + truth state) and
 * MINING_KNOWLEDGE_DOMAIN_PROPOSAL names the adapter the
 * integrator/owner must rule in before STAR reads these
 * through knowledgeRead(); until then this is an owner-facing
 * surface + pure advisor functions, never a gate bypass.
 * Honesty: DISCOVERED != VERIFIED; UNKNOWN never zero;
 * returns vary, never guaranteed; no execution, no sign-ups,
 * no installs, no wallet, CAN_EXECUTE=false; owner joins
 * himself, bots prepare only. */

export type MiningKnowledgeCategory =
  | 'concepts' | 'pool-selection' | 'fee-math' | 'dynamics'
  | 'hardware' | 'electricity' | 'risk-scam' | 'tax-records';

export interface MiningKnowledgeEntry {
  id: string;
  category: MiningKnowledgeCategory;
  title: string;
  body: string;
  provenance: 'WELL_ESTABLISHED_CONCEPT' | 'VENDOR_CLAIM' | 'GENERAL_INFORMATION';
  risk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  checkedAt: string;
  keywords: string[];
}

const C = '2026-12-14';
const e = (
  id: string, category: MiningKnowledgeCategory, title: string, body: string,
  provenance: MiningKnowledgeEntry['provenance'], risk: MiningKnowledgeEntry['risk'],
  keywords: string[],
): MiningKnowledgeEntry => ({ id, category, title, body, provenance, risk, checkedAt: C, keywords });

export const MINING_KNOWLEDGE: MiningKnowledgeEntry[] = [
  e('mining-hashrate', 'concepts', 'What Hashrate Means',
    'Hashrate is how many guesses per second mining hardware makes trying to solve a block puzzle (H/s, TH/s). More hashrate means a larger share of total network guesses, not guaranteed income. A phone\u2019s hashrate is typically millions of times smaller than a modern ASIC.',
    'WELL_ESTABLISHED_CONCEPT', 'LOW', ['hashrate', 'hash', 'th/s', 'guesses']),
  e('mining-difficulty', 'concepts', 'Mining Difficulty',
    'Difficulty is the network\u2019s automatic adjustment of puzzle hardness, keeping blocks on schedule (Bitcoin ~10 minutes). When more miners join, difficulty rises and each miner\u2019s slice shrinks. Your hardware can stay identical while earnings fall.',
    'WELL_ESTABLISHED_CONCEPT', 'LOW', ['difficulty', 'adjustment', 'blocks']),
  e('mining-block-reward', 'concepts', 'Block Reward + Transaction Fees',
    'The miner who solves a block receives newly issued coins (block subsidy) plus that block\u2019s transaction fees — the total prize the whole network competes for. Pool miners split this prize rather than winning it whole.',
    'WELL_ESTABLISHED_CONCEPT', 'LOW', ['block reward', 'subsidy', 'fees', 'prize']),
  e('mining-halving', 'concepts', 'Halving',
    'On Bitcoin-like networks the block subsidy halves on a fixed schedule (Bitcoin every 210,000 blocks, roughly 4 years). The same hashrate earns roughly half the new-coin revenue after a halving unless price or fees compensate. Halvings are predictable; price response is not.',
    'WELL_ESTABLISHED_CONCEPT', 'MEDIUM', ['halving', 'subsidy', '210000']),
  e('mining-shares', 'concepts', 'Shares (Proof of Work Submitted to a Pool)',
    'A share is a partial solution a pool accepts as evidence of work, easier than a full block. Pools count shares to calculate your portion of rewards. Shares are accounting units inside the pool, not coins you own.',
    'WELL_ESTABLISHED_CONCEPT', 'LOW', ['shares', 'pool', 'partial solution']),
  e('mining-pool-luck', 'concepts', 'Pool Luck and Variance',
    'Pools find blocks randomly — sometimes faster than average, sometimes slower. Small pools swing wilder; large pools pay steadier but never perfectly evenly. Short-term earnings above or below average are usually variance, not a broken setup.',
    'WELL_ESTABLISHED_CONCEPT', 'MEDIUM', ['luck', 'variance', 'pool']),
  e('pool-pps', 'pool-selection', 'PPS (Pay Per Share)',
    'PPS pays a fixed rate per accepted share whether or not the pool finds a block, so the pool absorbs luck risk; fees are usually higher in exchange. Payouts are steadier and easier to forecast, but still move with difficulty and price.',
    'WELL_ESTABLISHED_CONCEPT', 'MEDIUM', ['pps', 'pay per share', 'pool']),
  e('pool-pplns', 'pool-selection', 'PPLNS (Pay Per Last N Shares)',
    'PPLNS pays only when the pool finds a block, split among the most recent shares. Fees are usually lower than PPS, but income swings with pool luck and ramps when you start or stop. Frequent pool-hopping hurts PPLNS earnings.',
    'WELL_ESTABLISHED_CONCEPT', 'MEDIUM', ['pplns', 'pay per last', 'pool']),
  e('pool-solo', 'pool-selection', 'Solo Mining',
    'Solo mining keeps the entire block reward if you find a block and earns nothing until then. At phone-level hashrate on a major network, expected time to a block can be effectively never. Treat solo on small hardware as a lottery ticket, not income.',
    'WELL_ESTABLISHED_CONCEPT', 'HIGH', ['solo', 'lottery', 'block']),
  e('pool-fees', 'pool-selection', 'Pool Fees',
    'Pools charge a percentage of rewards, commonly ~0\u20133% depending on payout method and pool. Compare fee together with payout method — a 0% PPLNS pool can pay less in a bad-luck month than a 2% PPS pool. Specific percentages are vendor claims; check the pool\u2019s own published terms.',
    'WELL_ESTABLISHED_CONCEPT', 'MEDIUM', ['pool fee', 'percent', 'terms']),
  e('pool-payout-threshold', 'pool-selection', 'Payout Thresholds',
    'Most pools only send coins once your balance reaches a minimum, saving network fees. Slow earners can sit trapped below threshold for months. For tiny earners a low threshold matters more than a slightly lower fee.',
    'WELL_ESTABLISHED_CONCEPT', 'HIGH', ['threshold', 'minimum payout', 'trapped']),
  e('pool-custodial-risk', 'pool-selection', 'Custodial Risk at Pools and Apps',
    'Until coins reach a wallet you control, the pool or app holds them and you hold only an IOU on their screen. Pools/apps can freeze accounts, change terms, get hacked, or shut down. Withdraw when thresholds allow; never treat an in-app balance as owned money.',
    'WELL_ESTABLISHED_CONCEPT', 'HIGH', ['custodial', 'iou', 'freeze', 'shutdown', 'balance']),
  e('math-pool-fee', 'fee-math', 'Pool Fee Math',
    'Net reward = gross reward \u00d7 (1 \u2212 pool fee %). Example: $10.00 gross at 2% fee = $9.80 before withdrawal cost. Always apply the fee to the gross, not to profit.',
    'WELL_ESTABLISHED_CONCEPT', 'LOW', ['fee math', 'net', 'gross']),
  e('math-withdrawal-fee', 'fee-math', 'Withdrawal and Network Fees',
    'Moving coins costs a network fee and sometimes an app withdrawal fee on top, which can exceed a small balance entirely. Withdrawing $3 with a $1.50 fee loses 50% instantly. Batch withdrawals and check the fee shown before confirming.',
    'WELL_ESTABLISHED_CONCEPT', 'HIGH', ['withdrawal fee', 'network fee', 'batch']),
  e('math-electricity-kwh', 'fee-math', 'Electricity Cost Math ($/kWh)',
    'Daily electricity cost = watts \u00f7 1,000 \u00d7 24 hours \u00d7 your $/kWh rate. Example: 100W at $0.15/kWh costs 0.1 \u00d7 24 \u00d7 $0.15 = $0.36/day. US residential rates vary widely — use the rate on your own bill, not a national average.',
    'WELL_ESTABLISHED_CONCEPT', 'LOW', ['electricity', 'kwh', 'watts', 'cost']),
  e('math-break-even', 'fee-math', 'Break-Even Check',
    'Mining is net-positive only if daily coin value exceeds daily electricity + fees + hardware wear. Earning $0.20/day while spending $0.36/day on power is a $0.16/day loss even though coins arrive. If both sides cannot be stated in dollars, profitability is UNKNOWN, not positive.',
    'WELL_ESTABLISHED_CONCEPT', 'HIGH', ['break-even', 'profit', 'loss', 'unknown']),
  e('math-phone-cost-hidden', 'fee-math', 'Hidden Phone Costs',
    'Phone mining/bandwidth apps cost battery cycles, heat, mobile data, and device lifespan even when electricity looks free. A worn battery can cost more to replace than months of micro-earnings. Count data caps: carrier overage charges can erase earnings.',
    'WELL_ESTABLISHED_CONCEPT', 'HIGH', ['phone', 'battery', 'heat', 'data cap', 'wear']),
  e('dynamics-hashrate-race', 'dynamics', 'The Hashrate Race',
    'Your earnings share \u2248 your hashrate \u00f7 total network hashrate. As faster hardware joins, your share decays even if your device never slows. Fixed hardware on a growing network is a declining income stream.',
    'WELL_ESTABLISHED_CONCEPT', 'MEDIUM', ['hashrate race', 'share', 'decay']),
  e('dynamics-difficulty-adjustment', 'dynamics', 'Difficulty Adjustments Lag Reality',
    'Difficulty adjusts on a schedule from recent block times, so earnings can spike or dip after price or hashrate shocks. A good week does not prove a good month. Judge any setup over at least one full difficulty period.',
    'WELL_ESTABLISHED_CONCEPT', 'MEDIUM', ['difficulty', 'lag', 'period']),
  e('dynamics-price-vs-reward', 'dynamics', 'Coin Price vs Coin Amount',
    'You earn a coin amount; you spend dollars. If coin price falls 30%, dollar income falls ~30% at identical hashrate and difficulty. Never quote mining income in dollars without stating the price and date used.',
    'WELL_ESTABLISHED_CONCEPT', 'HIGH', ['price', 'volatility', 'dollars']),
  e('hardware-asic', 'hardware', 'ASIC Miners',
    'ASICs are single-purpose chips for one algorithm and dominate Bitcoin-class mining: best efficiency, but real capital, large power draw, noise/heat, and obsolescence risk. Not a no-capital or phone-only option.',
    'WELL_ESTABLISHED_CONCEPT', 'HIGH', ['asic', 'hardware', 'capital']),
  e('hardware-gpu', 'hardware', 'GPU Mining',
    'Graphics cards can mine some algorithms and keep resale/use value beyond mining. Profitability depends heavily on electricity and coin price and has often been negative for home users. Requires a PC outside the current owner profile.',
    'WELL_ESTABLISHED_CONCEPT', 'HIGH', ['gpu', 'graphics card', 'pc']),
  e('hardware-cpu', 'hardware', 'CPU Mining',
    'CPUs can mine a few CPU-friendly coins (RandomX-class) at modest rates. On a desktop it is usually marginal after electricity — cents-level experimentation, not income. Heat and fan wear apply.',
    'WELL_ESTABLISHED_CONCEPT', 'HIGH', ['cpu', 'randomx', 'desktop']),
  e('hardware-mobile-browser', 'hardware', 'Mobile and Browser Mining',
    'Phones and browser miners have extremely low hashrate versus ASIC/GPU networks, so direct coin earnings are typically fractions of a cent per day before costs. Many "phone mining" apps do not mine at all — they distribute points by tapping or ads. Label honestly: engagement rewards, not proof-of-work income. Kryptex vendor claim: phone mining ~$0.50\u2013$1.00/month, needs 6 GB real RAM.',
    'VENDOR_CLAIM', 'HIGH', ['mobile', 'browser', 'phone', 'kryptex', 'points']),
  e('hardware-node-storage', 'hardware', 'Node, Storage, and Bandwidth Sharing',
    'Some networks pay for running a node, renting spare storage, or sharing unused bandwidth rather than hashing. Small, variable amounts; terms-of-service, privacy, and IP-reputation considerations apply. Returns are vendor-claimed until a payout is received and recorded.',
    'VENDOR_CLAIM', 'MEDIUM', ['node', 'storage', 'bandwidth', 'honeygain', 'depin']),
  e('electricity-us-rates', 'electricity', 'US Electricity Rates Decide Viability',
    'US residential electricity commonly ranges from under $0.12/kWh to over $0.30/kWh by state and utility; the same miner can profit in one state and lose in another. Renters may face lease limits on power draw and heat. Run break-even with your actual billed rate.',
    'GENERAL_INFORMATION', 'MEDIUM', ['electricity', 'rates', 'us', 'kwh', 'lease']),
  e('electricity-free-isnt-free', 'electricity', '"Free" Electricity Isn\u2019t Free',
    'Power included in rent, at work, or on a shared meter still has an owner who pays; heavy use can breach leases or workplace policy. Solar/battery power has opportunity cost and equipment wear. Count electricity as $0 only if you truly bear no cost or consequence.',
    'WELL_ESTABLISHED_CONCEPT', 'MEDIUM', ['free electricity', 'rent', 'work', 'solar']),
  e('scam-cloud-mining', 'risk-scam', 'Cloud Mining "Guaranteed Returns"',
    'Any service promising guaranteed daily % returns from rented hashrate is a red flag; real mining returns vary with difficulty and price and cannot be guaranteed. Many cloud-mining schemes are Ponzi-style. No contract, no verifiable hashrate, no withdrawal history = do not deposit. MTI6 cloud verified: 0; UNKNOWN never ranked.',
    'WELL_ESTABLISHED_CONCEPT', 'CRITICAL', ['cloud mining', 'guaranteed', 'ponzi', 'scam']),
  e('scam-pay-to-withdraw', 'risk-scam', 'Pay-to-Join / Pay-to-Withdraw',
    'Legitimate earning apps do not require paying a fee, buying a package, or depositing crypto to unlock your own earnings. "Pay $X to release your $Y balance" is a classic advance-fee scam. Correct action: stop and abandon the balance.',
    'WELL_ESTABLISHED_CONCEPT', 'CRITICAL', ['pay to withdraw', 'advance fee', 'unlock', 'scam']),
  e('scam-impersonation-seed', 'risk-scam', 'Impersonation and Seed-Phrase Asks',
    'Scammers impersonate support, pools, and apps in DMs, email, and fake sites, asking for seed phrases, private keys, or wallet passwords. No legitimate service ever needs your seed phrase — anyone asking is stealing. Verify links from the official source, never from a message that contacted you first.',
    'WELL_ESTABLISHED_CONCEPT', 'CRITICAL', ['seed phrase', 'impersonation', 'private key', 'scam', 'support']),
  e('tax-mining-income-us', 'tax-records', 'US Tax Basics for Mining/Rewards',
    'General information only, not tax advice: in the US, crypto received from mining/rewards is generally ordinary income at fair market value on the date received, and that value becomes cost basis for later sale; selling later can create a separate capital gain or loss. Rules change — confirm with a qualified tax professional.',
    'GENERAL_INFORMATION', 'MEDIUM', ['tax', 'irs', 'income', 'cost basis', 'us']),
  e('tax-records-to-keep', 'tax-records', 'Records to Keep',
    'For every payout record: date received, app/pool, coin and amount, USD value at receipt, fees paid, destination. Screenshots or CSV exports beat memory at tax time. Log even tiny amounts; "too small to matter" is a tax professional\u2019s call, not an assumption.',
    'GENERAL_INFORMATION', 'LOW', ['records', 'log', 'payout', 'csv']),
];

export const MINING_KNOWLEDGE_CATEGORIES: { id: MiningKnowledgeCategory; label: string }[] = [
  { id: 'concepts', label: 'Concepts' },
  { id: 'pool-selection', label: 'Pool Selection' },
  { id: 'fee-math', label: 'Fee Math' },
  { id: 'dynamics', label: 'Difficulty / Hashrate Dynamics' },
  { id: 'hardware', label: 'Hardware Classes' },
  { id: 'electricity', label: 'Electricity Economics' },
  { id: 'risk-scam', label: 'Risk + Scam Detection' },
  { id: 'tax-records', label: 'Tax / Records (US)' },
];

/* Governed-read proposal: adding a mining domain touches the
 * frozen gate (domain union, source registration, access
 * tables, adapter) — owner/integrator ruling required. Until
 * ruled, STAR advisor answers from this registry as a pure
 * function; workforce reads must not bypass knowledgeRead(). */
export const MINING_KNOWLEDGE_DOMAIN_PROPOSAL = {
  proposedDomain: 'miningKnowledge',
  status: 'PROPOSED_NOT_WIRED',
  adapter: 'knowledgeRead domain adapter over MINING_KNOWLEDGE with provenance {source: mining-knowledge registry, checkedAt per entry, truth: UNVERIFIED concepts / VENDOR_CLAIM labelled}',
  gate: 'registration -> actor -> READ_ONLY -> knowledgeAccess[miningKnowledge]===READ -> no-laundering -> domain status -> execute; DENIED existence-neutral, never NO_DATA',
  rulingNeeded: 'Owner ruling to extend frozen KnowledgeDomain union + access tables before any STAR/Tribe governed read.',
} as const;

export function searchMiningKnowledge(query: string): MiningKnowledgeEntry[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  const terms = q.split(/\s+/).filter((t) => t.length > 2);
  return MINING_KNOWLEDGE
    .map((entry) => {
      const hay = `${entry.title} ${entry.body} ${entry.keywords.join(' ')}`.toLowerCase();
      const score = terms.reduce((n, t) => n + (hay.includes(t) ? 1 : 0), 0);
      return { entry, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.entry);
}

/* ---------- Top Strategy: ranked playbooks ---------- */
export interface TopStrategyPlaybook {
  rank: number;
  id: string;
  title: string;
  play: string;
  effort: 'NEAR_ZERO' | 'LOW' | 'MEDIUM' | 'HIGH';
  cost: string;
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
  payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT';
  decisionRule: string;
  knowledgeRefs: string[];
}

export const OWNER_SITUATION = {
  profile: 'phone-only, no capital, US',
  checkedAt: C,
  note: 'Ranking for this profile only. Hardware purchase is not justified by phone-level earnings; returns vary, not guaranteed; in-app balance = $0 for planning until a payout lands and is recorded.',
} as const;

export const TOP_STRATEGY: TopStrategyPlaybook[] = [
  { rank: 1, id: 'honeygain-bandwidth', title: 'Honeygain — Bandwidth Sharing (passive first)',
    play: 'Owner joins himself, picks payout mode BEFORE earning (PayPal $20 minimum or JumpTask from ~$0.50; switching may strand earnings), runs on home Wi-Fi only.',
    effort: 'NEAR_ZERO', cost: '$0 capital; bandwidth + shared IP', risk: 'MEDIUM',
    payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
    decisionRule: 'Keep only if it reaches payout without data overages; Wi-Fi only, never metered data; check ISP terms.',
    knowledgeRefs: ['hardware-node-storage', 'math-phone-cost-hidden', 'pool-custodial-risk'] },
  { rank: 2, id: 'gift-offerwall', title: 'Gift / Offerwall Apps — Freecash, Swagbucks, KashKick (best active $/hour)',
    play: 'Complete selective game offers and surveys; cash out at lowest threshold to PayPal/gift card; log every payout. Never pay for an offer; no card for "free trials" without a cancel plan.',
    effort: 'MEDIUM', cost: '$0 if strict no-pay rule holds', risk: 'MEDIUM',
    payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
    decisionRule: 'Only start offers whose claimed reward / estimated hours beats the survey baseline; one account per platform, no VPN; screenshot terms first.',
    knowledgeRefs: ['scam-pay-to-withdraw', 'tax-records-to-keep'] },
  { rank: 3, id: 'brave-rewards', title: 'Brave Rewards — Browser (free rider)',
    play: 'Use Brave as the phone browser, enable Rewards, accumulate BAT from browsing already being done.',
    effort: 'NEAR_ZERO', cost: '$0', risk: 'LOW',
    payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
    decisionRule: 'Worth it only as a rider on existing browsing; verify current US payout method in-app before counting anything.',
    knowledgeRefs: ['hardware-mobile-browser', 'pool-custodial-risk'] },
  { rank: 4, id: 'surveys', title: 'Surveys — Dead-Time Filler',
    play: 'Short surveys inside Rank 2 platforms or standalone panels; disqualify fast, skip long low-pay ones.',
    effort: 'HIGH', cost: '$0; time + personal-data answers', risk: 'LOW',
    payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
    decisionRule: 'Set a minimum $/hour floor and skip below it; surveys fill gaps, they are not the strategy.',
    knowledgeRefs: ['tax-records-to-keep'] },
  { rank: 5, id: 'cointiply-faucet', title: 'Cointiply — Faucet (game, capped minutes)',
    play: 'Claim faucet / offerwalls, withdraw at threshold rather than accumulating a custodial balance. Never deposit, never gamble the balance on-site.',
    effort: 'HIGH', cost: '$0', risk: 'MEDIUM',
    payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
    decisionRule: 'Only if enjoyed as a game; cap daily minutes; withdrawal fees can erase micro-balances — batch.',
    knowledgeRefs: ['math-withdrawal-fee', 'pool-payout-threshold', 'pool-custodial-risk'] },
  { rank: 6, id: 'kryptex-mobile-experiment', title: 'Kryptex Mobile Mining — EXPERIMENT LAST',
    play: 'Time-boxed experiment only: vendor claim ~$0.50\u2013$1.00/month, needs 6 GB real RAM (base Galaxy A14 4 GB may not run), heat/battery wear on the main phone. Measure coin earned vs battery/heat/data, run break-even.',
    effort: 'LOW', cost: 'Electricity + battery degradation; expected net likely zero or negative', risk: 'HIGH',
    payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
    decisionRule: 'Run once to learn and record real numbers; stop unless recorded net after electricity + wear is positive over a full week. Label EXPERIMENT, never income, until a withdrawal lands.',
    knowledgeRefs: ['hardware-mobile-browser', 'math-break-even', 'math-phone-cost-hidden', 'math-electricity-kwh'] },
];

export const TOP_STRATEGY_EXCLUDED: string[] = [
  'Cloud mining contracts (0 verified; UNKNOWN never ranked)',
  'Pay-to-join / pay-to-withdraw packages',
  'Solo phone mining as income',
  'Any app requiring deposit, seed phrase, or card to withdraw',
  'Multi-accounting or VPN-based offer fraud',
  'FreeBitco.in (CLOSED_DO_NOT_JOIN) and unMineable for US (reported exclusion)',
];

export const STRATEGY_DECISION_RULES: { order: number; rule: string; detail: string }[] = [
  { order: 1, rule: 'Profitability first', detail: 'Net $ = reward value at receipt \u2212 electricity \u2212 fees \u2212 data/battery cost. Any input unknown => profitability UNKNOWN, never assumed positive, never $0.' },
  { order: 2, rule: 'Reliability second', detail: 'Has the platform actually paid the owner, to an account he controls, at least once? Until then in-app balance = $0 for planning. Prefer low payout thresholds.' },
  { order: 3, rule: 'Risk third', detail: 'Custodial balance, IP/privacy exposure, ToS/ban risk, scam patterns. Pay-to-withdraw or seed-phrase ask = immediate stop, no exceptions.' },
  { order: 4, rule: 'Hardware last', detail: 'No hardware purchase justified by phone-level earnings. Hardware requires recorded net-positive history, actual $/kWh from a bill, and break-even surviving difficulty rise + price drop.' },
];

/* ---------- What-if calculator seam (ESTIMATE / UNKNOWN) ---------- */
export interface MiningWhatIfInput {
  dailyGrossUsd: number | null;
  watts: number | null;
  electricityRatePerKwh: number | null;
  poolFeePct: number | null;
  dailyWearUsd: number | null;
  dailyDataUsd: number | null;
}
export interface MiningWhatIfResult {
  label: 'ESTIMATE';
  unknownInputs: string[];
  dailyElectricityUsd: number | null;
  dailyNetUsd: number | null;
  monthlyNetUsd: number | null;
  verdict: string;
}

export function miningWhatIf(input: MiningWhatIfInput): MiningWhatIfResult {
  const unknown: string[] = [];
  if (input.dailyGrossUsd === null) unknown.push('daily gross');
  if (input.watts === null) unknown.push('watts');
  if (input.electricityRatePerKwh === null) unknown.push('electricity $/kWh');
  if (input.poolFeePct === null) unknown.push('pool fee %');
  if (input.dailyWearUsd === null) unknown.push('hardware wear');
  if (input.dailyDataUsd === null) unknown.push('data cost');
  const dailyElectricityUsd = input.watts !== null && input.electricityRatePerKwh !== null
    ? (input.watts / 1000) * 24 * input.electricityRatePerKwh : null;
  const dailyNetUsd = unknown.length === 0 && dailyElectricityUsd !== null
    ? input.dailyGrossUsd! * (1 - input.poolFeePct! / 100)
      - dailyElectricityUsd - input.dailyWearUsd! - input.dailyDataUsd!
    : null;
  return {
    label: 'ESTIMATE',
    unknownInputs: unknown,
    dailyElectricityUsd,
    dailyNetUsd,
    monthlyNetUsd: dailyNetUsd === null ? null : dailyNetUsd * 30,
    verdict: dailyNetUsd === null
      ? `Net UNKNOWN — missing ${unknown.join(', ')}. UNKNOWN is never $0 and never assumed positive.`
      : dailyNetUsd > 0
        ? 'ESTIMATE net positive on stated inputs only; difficulty/price moves can erase it. Record real payouts before calling it income.'
        : 'ESTIMATE net zero or negative on stated inputs — do not mine for income on this setup; see Top Strategy ranks 1\u20133.',
  };
}

/* ---------- STAR advisor Q&A intents (recorded knowledge) ---------- */
export interface MiningAdvisorAnswer {
  intent: string;
  answer: string;
  knowledgeRefs: string[];
  truth: 'RECORDED_KNOWLEDGE' | 'UNKNOWN';
}

const INTENTS: { intent: string; match: string[]; answer: string; refs: string[] }[] = [
  { intent: 'best-first-move', match: ['first', 'start', 'best way', 'top strategy', 'what should i do'],
    answer: 'Top Strategy for phone-only/no-capital/US: 1 Honeygain passive, 2 gift/offerwall apps (best active $/hour), 3 Brave, 4 surveys, 5 Cointiply capped, 6 Kryptex mobile mining experiment last. Returns vary, not guaranteed; balance counts only when a payout lands and is recorded.',
    refs: ['hardware-node-storage', 'hardware-mobile-browser'] },
  { intent: 'honeygain-vs-kryptex', match: ['honeygain better', 'kryptex', 'phone mining worth'],
    answer: 'Honeygain first: near-zero effort passive bandwidth. Kryptex phone mining vendor claim is ~$0.50\u2013$1.00/month, needs 6 GB real RAM, with heat/battery wear — experiment last, labelled EXPERIMENT until a withdrawal lands.',
    refs: ['hardware-mobile-browser', 'math-break-even', 'math-phone-cost-hidden'] },
  { intent: 'best-pool', match: ['best pool', 'which pool', 'lowest fee'],
    answer: 'No pool is VERIFIED for the owner and no hardware is recorded, so a best-pool claim would be fabricated. Compare payout method (PPS steadier/higher fee vs PPLNS lower fee/luck swings), fee %, and payout threshold together; micro-earners need low thresholds first.',
    refs: ['pool-pps', 'pool-pplns', 'pool-fees', 'pool-payout-threshold'] },
  { intent: 'cloud-mining', match: ['cloud mining', 'rent hashrate', 'guaranteed'],
    answer: 'Cloud mining verified: 0. Guaranteed-return cloud mining is a scam pattern; UNKNOWN providers are never ranked and never deposit-worthy. See cloud protection in the Mining Store.',
    refs: ['scam-cloud-mining'] },
  { intent: 'profitable-after-electricity', match: ['profitable', 'electricity', 'break even', 'break-even'],
    answer: 'Profitability needs both sides in dollars: gross coin value minus electricity (watts/1000 \u00d7 24 \u00d7 your $/kWh), pool/withdrawal fees, wear, data. Any input missing => UNKNOWN, never $0. Use the what-if calculator with your billed rate.',
    refs: ['math-break-even', 'math-electricity-kwh', 'electricity-us-rates'] },
  { intent: 'scam-check', match: ['scam', 'pay to withdraw', 'seed phrase', 'unlock my'],
    answer: 'Immediate stop signals: pay-to-join/pay-to-withdraw, guaranteed daily %, anyone asking for seed phrase/private key/password, support contacting you first with links. Legitimate services never need your seed phrase.',
    refs: ['scam-pay-to-withdraw', 'scam-impersonation-seed', 'scam-cloud-mining'] },
  { intent: 'tax-records', match: ['tax', 'records', 'irs'],
    answer: 'General information, not tax advice: US mining/reward crypto is generally ordinary income at fair market value on receipt; that value is cost basis. Record date, app/pool, amount, USD at receipt, fees, destination for every payout.',
    refs: ['tax-mining-income-us', 'tax-records-to-keep'] },
];

export function miningAdvisorAnswer(question: string): MiningAdvisorAnswer {
  const q = question.toLowerCase();
  const hit = INTENTS.find((i) => i.match.some((m) => q.includes(m)));
  if (hit) return { intent: hit.intent, answer: hit.answer, knowledgeRefs: hit.refs, truth: 'RECORDED_KNOWLEDGE' };
  const found = searchMiningKnowledge(question);
  if (found.length > 0) {
    return {
      intent: 'knowledge-search',
      answer: found.slice(0, 3).map((f) => `${f.title}: ${f.body}`).join(' '),
      knowledgeRefs: found.slice(0, 3).map((f) => f.id),
      truth: 'RECORDED_KNOWLEDGE',
    };
  }
  return {
    intent: 'unknown',
    answer: 'UNKNOWN — no recorded mining knowledge answers that yet. STAR does not invent earnings, pools, or rates; add the source to the Mining Store discovery queue and check it before acting.',
    knowledgeRefs: [],
    truth: 'UNKNOWN',
  };
}

export function miningKnowledgeSummary() {
  const byCategory = MINING_KNOWLEDGE_CATEGORIES.map((c) => ({
    category: c.id,
    count: MINING_KNOWLEDGE.filter((k) => k.category === c.id).length,
  }));
  return {
    entries: MINING_KNOWLEDGE.length,
    categories: MINING_KNOWLEDGE_CATEGORIES.length,
    byCategory,
    criticalRisk: MINING_KNOWLEDGE.filter((k) => k.risk === 'CRITICAL').length,
    vendorClaim: MINING_KNOWLEDGE.filter((k) => k.provenance === 'VENDOR_CLAIM').length,
    playbooks: TOP_STRATEGY.length,
    excluded: TOP_STRATEGY_EXCLUDED.length,
    decisionRules: STRATEGY_DECISION_RULES.length,
    advisorIntents: INTENTS.length,
    domainStatus: MINING_KNOWLEDGE_DOMAIN_PROPOSAL.status,
    checkedAt: C,
  };
}

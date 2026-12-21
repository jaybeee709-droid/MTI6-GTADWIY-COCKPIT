/* Mining Store Perfection Pass + Mining Operations Command
 * Center — single home, shared web + Expo mobile (owner
 * Dec 14, 2026). Builds against sibling contracts: 67-source
 * mining registry (mining-sources lane), Mining Store cards +
 * earnings evidence (mining-apps lane), 101 earning sources
 * (earn-sources lane). Integrator reconciles ONE registry —
 * this file adds the perfection layer (Family 61 tiers,
 * source quality, cloud protection, reality engine, mobile
 * facts, earn-vs-mine, quests, STAR advisor, command-center
 * categories), never a second source catalogue.
 * Honesty: DISCOVERED != VERIFIED; UNKNOWN cost never zero;
 * reliability shown as components, never one unexplained
 * score; UNKNOWN cloud never ranked; bots MANUAL prepare-only
 * under governed runtime, owner executes; no sign-ups, no
 * installs, no mining execution, no wallet, CAN_EXECUTE=false. */

export type TruthState = 'LIVE' | 'PARTIAL' | 'STRUCTURED' | 'NOT_CONNECTED' | 'UNKNOWN';

/* ---------- Family 61: Mining tiers ---------- */
export interface MiningTierNode { id: string; label: string; state: TruthState; note: string }
export interface MiningTier { id: string; label: string; nodes: MiningTierNode[] }

export const FAMILY_61_MINING: MiningTier[] = [
  { id: 'tier-1-real-mining', label: 'Tier 1 · Real Mining', nodes: [
    { id: 'asic', label: 'ASIC Mining', state: 'STRUCTURED', note: 'Hardware class catalogued; no hardware owned/recorded, profitability UNKNOWN until costs recorded.' },
    { id: 'gpu', label: 'GPU Mining', state: 'STRUCTURED', note: 'Catalogued; no rig recorded.' },
    { id: 'cpu', label: 'CPU Mining', state: 'STRUCTURED', note: 'Catalogued (e.g. Monero-class); low return on consumer hardware.' },
    { id: 'mobile', label: 'Mobile Mining — LOW RETURN', state: 'PARTIAL', note: 'Clearly marked low-return. See Mobile Mining Facts warning layer.' },
    { id: 'browser', label: 'Browser Mining (if supported)', state: 'UNKNOWN', note: 'No supported browser-mining source verified; most shapes are abusive/scam-adjacent.' },
    { id: 'node-based', label: 'Node-Based Mining', state: 'STRUCTURED', note: 'Node operation catalogued; owner runs any node himself.' },
    { id: 'storage-pospace', label: 'Storage / Proof-of-Space Mining', state: 'STRUCTURED', note: 'Catalogued in earning sources (storage/DePIN); payout evidence DISCOVERED only.' },
  ]},
  { id: 'tier-2-infrastructure', label: 'Tier 2 · Mining Infrastructure', nodes: [
    { id: 'pools', label: 'Mining Pools', state: 'PARTIAL', note: 'Pool public/account APIs in 67-source registry; account APIs KEY_REQUIRED, no keys held.' },
    { id: 'solo', label: 'Solo Mining', state: 'STRUCTURED', note: 'Catalogued; variance extreme, no solo setup recorded.' },
    { id: 'cloud', label: 'Cloud Services — 0 VERIFIED', state: 'NOT_CONNECTED', note: 'Zero verified cloud-mining providers. Protection layer below; UNKNOWN never ranked.' },
    { id: 'mining-os', label: 'Mining OS', state: 'STRUCTURED', note: 'HiveOS-class systems catalogued under Mining Apps; owner installs himself.' },
    { id: 'monitoring', label: 'Monitoring Tools', state: 'STRUCTURED', note: 'Foreman/Awesome Miner-class catalogued; nothing connected.' },
    { id: 'wallet-connections', label: 'Wallet Connections', state: 'NOT_CONNECTED', note: 'Watch-only pipeline only. No wallet connected, no signing, secret wall absolute.' },
  ]},
  { id: 'tier-3-data', label: 'Tier 3 · Data Sources', nodes: [
    { id: 'pool-apis', label: 'Pool APIs', state: 'PARTIAL', note: '18 pool public + 8 account APIs registered; 19 sources LIVE_PROBED Dec 14.' },
    { id: 'network-apis', label: 'Network APIs', state: 'PARTIAL', note: '13 network/explorer APIs registered, keyless probed where claimed live.' },
    { id: 'explorers', label: 'Blockchain Explorers', state: 'PARTIAL', note: 'Blockchair/mempool-class explorers attribute blocks to pools.' },
    { id: 'public-rpc', label: 'Public RPC Endpoints', state: 'PARTIAL', note: '7 public RPCs registered; stranger-node warning — never trust for signing.' },
    { id: 'hashrate-feeds', label: 'Hashrate Feeds', state: 'PARTIAL', note: 'From network APIs; merged LTC+DOGE hashrate never summed.' },
    { id: 'difficulty-feeds', label: 'Difficulty Feeds', state: 'PARTIAL', note: 'From network APIs; DOGE retargets every block — timestamp it.' },
    { id: 'block-reward-feeds', label: 'Block Reward Feeds', state: 'STRUCTURED', note: 'Derivable from explorer/network data; not yet mounted as a feed.' },
  ]},
];

/* ---------- Source quality (components, never one score) ---------- */
export interface MiningSourceLike {
  id: string; name: string; kind: string; state: string;
  auth: 'NONE' | 'API_KEY' | 'ACCOUNT' | 'UNKNOWN'; probe: string; risk: string | null;
}
export interface ReliabilityComponent { label: string; state: 'PROVEN' | 'CLAIMED' | 'UNKNOWN' | 'WARNING'; evidence: string }
export interface SourceQuality {
  id: string; name: string; verified: boolean; lastChecked: string;
  requiresKey: boolean | 'UNKNOWN'; freshness: 'LIVE' | 'DELAYED' | 'UNKNOWN';
  reliabilityComponents: ReliabilityComponent[]; // never collapsed to one score
  cost: 'FREE' | 'PAID' | 'UNKNOWN'; status: 'ACTIVE' | 'WARNING' | 'OFFLINE' | 'UNKNOWN';
}

export function sourceQuality(s: MiningSourceLike, lastChecked = '2026-12-14'): SourceQuality {
  const live = s.state === 'LIVE_PROBED';
  return {
    id: s.id, name: s.name,
    verified: false, // probe evidence != VERIFIED; no verification process exists yet
    lastChecked,
    requiresKey: s.auth === 'UNKNOWN' ? 'UNKNOWN' : s.auth !== 'NONE',
    freshness: live ? 'LIVE' : 'UNKNOWN',
    reliabilityComponents: [
      { label: 'Probe evidence', state: live ? 'PROVEN' : s.state === 'UNREACHABLE_FROM_PROBE' ? 'WARNING' : 'CLAIMED', evidence: s.probe },
      { label: 'Auth surface', state: s.auth === 'NONE' ? 'PROVEN' : s.auth === 'UNKNOWN' ? 'UNKNOWN' : 'CLAIMED', evidence: `auth=${s.auth}` },
      { label: 'Risk flags', state: s.risk ? 'WARNING' : 'UNKNOWN', evidence: s.risk ?? 'No risk recorded — absence is UNKNOWN, not safe.' },
      { label: 'Rate limits', state: 'UNKNOWN', evidence: 'No rate-limit headers observed; limits UNKNOWN.' },
    ],
    cost: s.auth === 'NONE' ? 'FREE' : 'UNKNOWN',
    status: live ? 'ACTIVE' : s.state === 'UNREACHABLE_FROM_PROBE' ? 'WARNING' : s.state === 'NOT_MOUNTED' ? 'WARNING' : 'UNKNOWN',
  };
}

/* ---------- Cloud Mining Protection Layer ---------- */
export type CloudStatus = 'VERIFIED' | 'UNVERIFIED' | 'AVOID' | 'CLOSED' | 'UNKNOWN';
export interface CloudRecord { id: string; label: string; status: CloudStatus; note: string }
export const CLOUD_PROTECTION: CloudRecord[] = [
  { id: 'cloud-verified-count', label: 'Verified cloud-mining providers', status: 'UNKNOWN', note: 'Count is 0 verified. No provider is endorsed or ranked.' },
  { id: 'guaranteed-return-shape', label: 'Guaranteed-return cloud mining', status: 'AVOID', note: 'Documented scam shape. Flagged, never catalogued as earnable.' },
  { id: 'pay-to-withdraw-shape', label: 'Pay-to-join / pay-to-withdraw mining', status: 'AVOID', note: 'Scam shape. Flagged, never catalogued.' },
  { id: 'freebitcoin', label: 'FreeBitco.in', status: 'CLOSED', note: 'CLOSED_DO_NOT_JOIN (discovery lane). No join link.' },
  { id: 'unlisted-cloud', label: 'Any unlisted cloud provider', status: 'UNKNOWN', note: 'UNKNOWN providers are never ranked for earnings.' },
];
/** Only VERIFIED cloud records may be ranked. Today: none. */
export function rankableCloud(records: CloudRecord[] = CLOUD_PROTECTION): CloudRecord[] {
  return records.filter((r) => r.status === 'VERIFIED');
}

/* ---------- Earnings Reality Engine ---------- */
export interface RealityInput {
  dailyGrossUsd: number | null; // null = UNKNOWN, never zero
  electricityDailyUsd: number | null;
  hardwareWearDailyUsd: number | null;
  internetDailyUsd: number | null;
  poolFeesDailyUsd: number | null;
}
export interface RealityProjection {
  label: 'ESTIMATE'; unknownCosts: string[];
  periods: { period: 'daily' | 'weekly' | 'monthly' | 'annual'; grossUsd: number | null; costsUsd: number | null; netUsd: number | null }[];
  verdict: string;
}
export function projectReality(input: RealityInput): RealityProjection {
  const costs: [string, number | null][] = [
    ['electricity', input.electricityDailyUsd], ['hardware wear', input.hardwareWearDailyUsd],
    ['internet', input.internetDailyUsd], ['pool fees', input.poolFeesDailyUsd],
  ];
  const unknownCosts = costs.filter(([, v]) => v === null).map(([k]) => k);
  const dailyCosts = unknownCosts.length ? null : costs.reduce((a, [, v]) => a + (v as number), 0);
  const mult = { daily: 1, weekly: 7, monthly: 30, annual: 365 } as const;
  const periods = (Object.keys(mult) as (keyof typeof mult)[]).map((period) => {
    const grossUsd = input.dailyGrossUsd === null ? null : input.dailyGrossUsd * mult[period];
    const costsUsd = dailyCosts === null ? null : dailyCosts * mult[period];
    return { period, grossUsd, costsUsd, netUsd: grossUsd === null || costsUsd === null ? null : grossUsd - costsUsd };
  });
  return {
    label: 'ESTIMATE', unknownCosts, periods,
    verdict: input.dailyGrossUsd === null
      ? 'Gross UNKNOWN — no projection claimed. Record real payout evidence first.'
      : unknownCosts.length
        ? `Net UNKNOWN — ${unknownCosts.join(', ')} not recorded. UNKNOWN cost is never treated as $0.`
        : 'ESTIMATE from recorded inputs only; actual payouts decide.',
  };
}

/* ---------- Mobile Mining Facts (warning layer) ---------- */
export type MobileSafety = 'SAFE_VERIFIED' | 'EXPERIMENTAL' | 'HIGH_WEAR_RISK';
export interface MobileMiningFacts {
  app: string; batteryImpact: string; heatImpact: string; dataUsage: string;
  ramRequirement: string; estimatedMonthlyRange: string; deviceCompatibility: string;
  safety: MobileSafety; source: string;
}
export const MOBILE_MINING_FACTS: MobileMiningFacts[] = [{
  app: 'Kryptex (phone)',
  batteryImpact: 'HIGH — continuous mining load; vendor discourages mining on a primary phone.',
  heatImpact: 'HIGH — sustained heat accelerates battery wear.',
  dataUsage: 'UNKNOWN — not recorded; measure before claiming.',
  ramRequirement: '6 GB real RAM (virtual RAM does not count). Base Galaxy A14 is 4 GB — may not run.',
  estimatedMonthlyRange: 'About $0.50–$1.00/month per vendor page (DISCOVERED claim, not verified payout).',
  deviceCompatibility: 'Check device RAM first; experiment only, last in the earning order.',
  safety: 'EXPERIMENTAL', // yellow; green only for verified-safe, none exists
  source: 'kryptex.com smartphone-mining FAQ, checked 2026-12-14.',
}];

/* ---------- Earn-vs-Mine comparison ---------- */
export interface EarnVsMineRow { method: string; effort: 'Low' | 'Medium' | 'High'; cost: string; risk: 'Low' | 'Medium' | 'High'; kind: 'EARN' | 'MINE'; note: string }
export const EARN_VS_MINE: EarnVsMineRow[] = [
  { method: 'Honeygain (bandwidth)', effort: 'Low', cost: 'Free', risk: 'Low', kind: 'EARN', note: 'Passive; ~$0.10/GB DISCOVERED; pick payout mode before earning.' },
  { method: 'Brave Rewards', effort: 'Low', cost: 'Free', risk: 'Low', kind: 'EARN', note: 'Browser BAT; payout evidence DISCOVERED.' },
  { method: 'Cointiply (faucet)', effort: 'Medium', cost: 'Free', risk: 'Low', kind: 'EARN', note: 'Active faucet time; small amounts.' },
  { method: 'Surveys / gift apps', effort: 'Medium', cost: 'Free', risk: 'Low', kind: 'EARN', note: 'Freecash/Swagbucks/KashKick class; fastest first payout candidates.' },
  { method: 'Mobile Mining', effort: 'High', cost: 'Device wear', risk: 'Medium', kind: 'MINE', note: '~$0.50–$1/mo vendor claim, heat/battery wear, RAM gate.' },
  { method: 'ASIC Mining', effort: 'High', cost: 'Expensive hardware + electricity', risk: 'Medium', kind: 'MINE', note: 'Net UNKNOWN until electricity/hardware costs recorded.' },
];
/** True intelligence: sometimes recommend NOT mining. */
export function earnVsMineRecommendation(rows: EarnVsMineRow[] = EARN_VS_MINE): string {
  const passive = rows.filter((r) => r.kind === 'EARN' && r.effort === 'Low' && r.risk === 'Low');
  return passive.length
    ? `Recommendation: do NOT start with mining. ${passive.map((r) => r.method).join(' and ')} are lower effort and lower risk on recorded evidence; mobile mining is an experiment last. Mining wins only when recorded net (after electricity/wear) beats these — that evidence does not exist yet.`
    : 'No recorded basis for a recommendation — UNKNOWN.';
}

/* ---------- Mining Quest chain (recorded actions only) ---------- */
export interface MiningQuest { id: string; title: string; action: string; requiresRecorded: string }
export const MINING_QUESTS: MiningQuest[] = [
  { id: 'mining-explorer', title: 'Mining Explorer', action: 'Visit Mining Store', requiresRecorded: 'recorded visit' },
  { id: 'pool-analyst', title: 'Pool Analyst', action: 'Compare 3 pools', requiresRecorded: '3 recorded pool comparisons' },
  { id: 'network-researcher', title: 'Network Researcher', action: 'Review hashrate data', requiresRecorded: 'recorded hashrate review' },
  { id: 'mining-apprentice', title: 'Mining Apprentice', action: 'Configure first miner (owner installs himself)', requiresRecorded: 'owner-recorded configuration' },
  { id: 'mining-operator', title: 'Mining Operator', action: 'Track earnings 7 days', requiresRecorded: '7 days of recorded payout evidence' },
  { id: 'mining-strategist', title: 'Mining Strategist', action: 'Optimize profitability', requiresRecorded: 'recorded net-after-costs comparison' },
];
export function questProgress(recordedActionIds: string[]): { quest: MiningQuest; done: boolean }[] {
  const done = new Set(recordedActionIds);
  return MINING_QUESTS.map((quest) => ({ quest, done: done.has(quest.id) }));
}

/* ---------- STAR Mining Advisor ---------- */
export interface AdvisorCandidate {
  id: string; label: string; cloudStatus?: CloudStatus;
  profitability: number | null; reliability: number | null;
  risk: number | null; hardwareImpact: number | null; // lower risk/impact better; null=UNKNOWN
}
/** Rank profitability > reliability > risk > hardware.
 *  UNKNOWN dimensions sort last; Non-VERIFIED cloud (UNVERIFIED/UNKNOWN/AVOID/CLOSED) excluded. */
export function starMiningRank(candidates: AdvisorCandidate[]): { ranked: AdvisorCandidate[]; excluded: AdvisorCandidate[]; basis: string } {
  const excluded = candidates.filter((c) => c.cloudStatus && c.cloudStatus !== 'VERIFIED');
  const pool = candidates.filter((c) => !excluded.includes(c));
  const key = (v: number | null, invert = false) => v === null ? -Infinity : invert ? -v : v;
  const ranked = [...pool].sort((a, b) =>
    key(b.profitability) - key(a.profitability)
    || key(b.reliability) - key(a.reliability)
    || key(b.risk, true) - key(a.risk, true)
    || key(b.hardwareImpact, true) - key(a.hardwareImpact, true));
  return { ranked, excluded, basis: 'Ranked profitability, then reliability, then risk, then hardware impact, from recorded data only. UNKNOWN sorts last and is never treated as zero. Non-VERIFIED cloud (UNVERIFIED/UNKNOWN/AVOID/CLOSED) excluded, never ranked.' };
}
export const STAR_ADVISOR_QUESTIONS = [
  'Best pool for BTC?', 'Show lowest-fee mining options.', 'Which sources are offline?',
  'Which support API access?', 'Which methods are profitable after electricity?',
  'Is Honeygain better than Kryptex on my phone?',
];

/* ---------- Mining Operations Command Center categories ---------- */
export interface CommandNode { id: string; label: string; state: TruthState; note: string }
export interface CommandCategory { id: string; label: string; nodes: CommandNode[] }
const bot = (id: string, label: string, note: string): CommandNode =>
  ({ id, label, state: 'STRUCTURED', note: `${note} Governed runtime, MANUAL, prepare-only — owner executes.` });
export const COMMAND_CENTER: CommandCategory[] = [
  { id: 'sources', label: 'Sources', nodes: [
    { id: 'src-registry', label: '67-source mining registry', state: 'PARTIAL', note: '19 LIVE_PROBED, key-required named, cloud-mining 0 catalogued (sibling lane).' },
    { id: 'src-quality', label: 'Source quality cards', state: 'STRUCTURED', note: 'Verified/checked/key/freshness/reliability components/cost/status per source.' },
  ]},
  { id: 'infrastructure', label: 'Infrastructure', nodes: FAMILY_61_MINING[1].nodes },
  { id: 'mining-bots', label: 'Mining Bots', nodes: [
    bot('bot-discovery', 'Discovery Bot', 'Finds and catalogues sources DISCOVERED.'),
    bot('bot-health', 'Health Bot', 'Probes source status; reports, never repairs accounts.'),
    bot('bot-profitability', 'Profitability Bot', 'Reality-engine estimates from recorded inputs only.'),
    bot('bot-routing', 'Routing Bot', 'Prepares pool/source routing proposals PREPARED terminal.'),
    bot('bot-security', 'Security Bot', 'Cloud-protection and scam-shape flags; AVOID stays unranked.'),
  ]},
  { id: 'mining-apps', label: 'Mining Apps', nodes: [
    'Kryptex', 'NiceHash', 'Minerstat', 'Awesome Miner', 'HiveOS', 'Foreman', 'Braiins',
  ].map((label) => ({ id: `app-${label.toLowerCase().replace(/\s+/g, '-')}`, label, state: 'STRUCTURED' as TruthState,
    note: 'Dedicated app card; owner joins/installs himself, bots never sign up or install.' })) },
  { id: 'api-layer', label: 'API Layer', nodes: [
    { id: 'api-pool', label: 'Pool APIs', state: 'PARTIAL', note: 'Public keyless probed; account APIs KEY_REQUIRED seams, no keys fetched.' },
    { id: 'api-network', label: 'Network APIs', state: 'PARTIAL', note: 'Hashrate/difficulty/block-reward inputs with provenance + timestamps.' },
    { id: 'api-app', label: 'Mining App APIs', state: 'STRUCTURED', note: 'Catalogued per app; auth UNKNOWN until documented/probed.' },
  ]},
  { id: 'rpc-layer', label: 'RPC Layer', nodes: [
    { id: 'rpc-endpoints', label: 'RPC endpoints', state: 'PARTIAL', note: 'Endpoint/status/auth/region/cost recorded per RPC; latency shown ONLY when measured, else NOT_MEASURED.' },
    { id: 'rpc-trust', label: 'RPC trust rule', state: 'STRUCTURED', note: 'Public RPC = stranger node. Read-only intelligence; never signing, never secrets.' },
  ]},
  { id: 'automation', label: 'Automation', nodes: [
    { id: 'auto-prepare', label: 'Prepare-only automation', state: 'STRUCTURED', note: 'Bots prepare proposals/checklists; PREPARED is terminal. Owner executes every real-world step.' },
    { id: 'auto-execute', label: 'Autonomous execution', state: 'NOT_CONNECTED', note: 'CAN_EXECUTE=false. No autonomous mining, joining, installing, or wallet action.' },
  ]},
  { id: 'web-earning', label: 'Web Earning', nodes: [
    { id: 'web-tree', label: 'Web Earning tree', state: 'PARTIAL', note: '101 earning sources / 16 categories (sibling lane) comparable under one earnings intelligence: same quality, reality, and quest rules as mining.' },
    { id: 'web-compare', label: 'Earn-vs-Mine comparison', state: 'STRUCTURED', note: 'One intelligence compares mining against every web-earning method and can recommend NOT mining.' },
  ]},
];

export interface RpcRecord {
  id: string; endpoint: string; status: 'ACTIVE' | 'WARNING' | 'OFFLINE' | 'UNKNOWN';
  latencyMs: number | null; // null = NOT_MEASURED, never invented
  auth: 'NONE' | 'API_KEY' | 'UNKNOWN'; region: string; cost: 'FREE' | 'PAID' | 'UNKNOWN';
}
export function rpcLatencyLabel(r: RpcRecord): string {
  return r.latencyMs === null ? 'NOT_MEASURED' : `${r.latencyMs} ms (measured)`;
}

export function miningPerfectionSummary() {
  return {
    family: 61,
    tiers: FAMILY_61_MINING.length,
    tierNodes: FAMILY_61_MINING.reduce((a, t) => a + t.nodes.length, 0),
    commandCategories: COMMAND_CENTER.length,
    miningBots: COMMAND_CENTER.find((c) => c.id === 'mining-bots')!.nodes.length,
    miningApps: COMMAND_CENTER.find((c) => c.id === 'mining-apps')!.nodes.length,
    cloudVerified: rankableCloud().length,
    quests: MINING_QUESTS.length,
    earnVsMineRows: EARN_VS_MINE.length,
    advisorQuestions: STAR_ADVISOR_QUESTIONS.length,
  };
}

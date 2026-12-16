/* Intelligence Fabric + Earning/DEX Strategy (Lane 40,
 * owner Dec 15, 2026: intelligence throughout the platform,
 * bots go at every earning and DEX smartly, scale money
 * fast). Single home, shared web + Expo mobile.
 *
 * HARD LINES: prepare / rank / recommend ONLY.
 * CAN_EXECUTE=false — no trade, swap, stake, claim, sign,
 * sign-up, install, or wallet connection is performed or
 * implied. No guaranteed returns. DISCOVERED != VERIFIED;
 * UNKNOWN never zero; profitability with any unknown input
 * is UNKNOWN, never assumed positive. Owner joins/acts
 * himself; bots prepare. IndexedDB stays v3.
 *
 * Scoring law: every opportunity carries five SHOWN
 * components — profitability, reliability, risk, effort,
 * hardware — each derived from recorded fields with its
 * evidence named. There is deliberately NO single score
 * field: ranking is lexicographic in the ruled order
 * (profitability -> reliability -> risk -> effort ->
 * hardware), so any rank can be explained component by
 * component. A component with no recorded evidence reads
 * UNKNOWN and sorts last, never as zero. */

import { EARNING_SOURCES, type EarningSource } from './earning-sources';
import { CRYPTO_WORKSPACES, type CryptoWorkspaceRow } from './crypto-workspaces-data';
import { TOP_STRATEGY } from './mining-knowledge';
import { CANONICAL_TRIBE, PRINCIPAL_REGISTRY_INTEL } from './principal-registry';

export const INTEL_CHECKED_AT = '2026-12-15';
export const INTEL_CAN_EXECUTE = false as const;

export type IntelLane = 'EARNING' | 'DEX';
export type ComponentState =
  | 'STRONG' | 'MODERATE' | 'WEAK' | 'UNKNOWN' | 'BLOCKED';

export interface IntelComponent {
  state: ComponentState;
  /** Recorded evidence this state was derived from. */
  evidence: string;
}

export interface IntelOpportunity {
  id: string;
  lane: IntelLane;
  title: string;
  category: string;
  /** Registry truth: never upgraded by this layer. */
  truth: 'DISCOVERED' | 'UNVERIFIED' | 'STRUCTURED' | 'CLOSED_DO_NOT_JOIN' | 'UNCONFIRMED';
  components: {
    profitability: IntelComponent;
    reliability: IntelComponent;
    risk: IntelComponent;
    effort: IntelComponent;
    hardware: IntelComponent;
  };
  /** STAR/Tribe assignment PROPOSAL — prepare-only, owner
   *  confirms; assignment is never claimed as active. */
  assignmentProposal: { tribe: string; role: string; mission: string; state: 'PROPOSED_NOT_ASSIGNED'; denied: string[] };
  nextOwnerStep: string;
  /** Recorded seam is this registry; live seam absent =
   *  NOT_CONNECTED, never zero/stale-as-current. */
  seams: { recorded: 'RECORDED'; live: 'NOT_CONNECTED' };
  rankReason: string;
}

const comp = (state: ComponentState, evidence: string): IntelComponent => ({ state, evidence });

/* Tribe assignment proposals: role names are assignments
 * under Tribe identities, never identities themselves. */
const TRIBE_BY_CATEGORY: Record<string, { tribe: string; role: string }> = {
  MINING: { tribe: 'JUDAH', role: 'Mining operations watch' },
  FAUCET: { tribe: 'BENJAMIN', role: 'Micro-earnings scout' },
  GIFT_REWARDS: { tribe: 'JOSEPH', role: 'Rewards optimisation' },
  BANDWIDTH_COMPUTE: { tribe: 'ISSACHAR', role: 'Passive infrastructure' },
  STORAGE_DEPIN_NODE: { tribe: 'ISSACHAR', role: 'Node operations prep' },
  PLAY_AND_EARN: { tribe: 'NAPHTALI', role: 'Play-economy research' },
  LEARN_TO_EARN: { tribe: 'LEVI', role: 'Knowledge rewards' },
  STAKING_YIELD_DISCOVERY: { tribe: 'ASHER', role: 'Yield discovery (prepare-only)' },
  AIRDROP_DISCOVERY: { tribe: 'GAD', role: 'Airdrop discovery watch' },
  FREELANCE_GIG: { tribe: 'ZEBULUN', role: 'Gig market research' },
  SURVEY_RESEARCH: { tribe: 'BENJAMIN', role: 'Survey floor watch' },
  CASHBACK: { tribe: 'JOSEPH', role: 'Cashback stacking' },
  AFFILIATE: { tribe: 'ZEBULUN', role: 'Affiliate programme research' },
  CONTENT: { tribe: 'SIMEON', role: 'Content earnings research' },
  BROWSER_REWARDS: { tribe: 'REUBEN', role: 'Browser rewards watch' },
  SOCIAL_FI: { tribe: 'NAPHTALI', role: 'Social-fi risk watch' },
  core: { tribe: 'JUDAH', role: 'DEX core intelligence' },
  trading: { tribe: 'GAD', role: 'DEX market intelligence (no execution)' },
  routing: { tribe: 'MANASSEH', role: 'Routing intelligence (prepare-only)' },
  yield: { tribe: 'ASHER', role: 'Yield intelligence (prepare-only)' },
  derivatives: { tribe: 'SIMEON', role: 'Derivatives risk intelligence' },
  infrastructure: { tribe: 'ISSACHAR', role: 'Infrastructure intelligence' },
  specialized: { tribe: 'LEVI', role: 'Specialized-economy research' },
};

function earningOpportunity(s: EarningSource): Omit<IntelOpportunity,'seams'|'rankReason'> {
  const closed = s.state === 'CLOSED_DO_NOT_JOIN';
  const playbook = TOP_STRATEGY.find((p) =>
    s.id === 'honeygain' ? p.id === 'honeygain-bandwidth'
    : s.id === 'kryptex' ? p.id === 'kryptex-mobile-experiment'
    : s.id === 'cointiply' ? p.id === 'cointiply-faucet'
    : s.id === 'swagbucks' || s.id === 'freecash' || s.id === 'kashkick' ? p.id === 'gift-offerwall'
    : s.id === 'brave-rewards' ? p.id === 'brave-rewards'
    : s.category === 'SURVEY_RESEARCH' ? p.id === 'surveys'
    : false);
  const riskCount = s.riskFlags.length;
  const assign = TRIBE_BY_CATEGORY[s.category] ?? { tribe: 'JUDAH', role: 'Opportunity research' };
  return {
    id: `earn:${s.id}`,
    lane: 'EARNING',
    title: s.name,
    category: s.category,
    truth: s.state,
    components: {
      profitability: closed
        ? comp('BLOCKED', 'CLOSED_DO_NOT_JOIN — no earning path exists.')
        : playbook
          ? comp(playbook.rank <= 2 ? 'MODERATE' : 'WEAK',
              `Top Strategy rank ${playbook.rank} for phone-only/no-capital/US; payout state ${playbook.payoutState} — amount UNKNOWN until a payout is recorded.`)
          : comp('UNKNOWN', 'No recorded payout and no playbook ranking; profitability UNKNOWN, never $0.'),
      reliability: closed
        ? comp('BLOCKED', 'Platform closed; reliability moot.')
        : comp('UNKNOWN', `Evidence ${s.evidence} checked ${s.checkedAt}; no recorded payout to owner yet.`),
      risk: closed
        ? comp('BLOCKED', s.riskFlags.join(' ') || 'Closed.')
        : comp(riskCount >= 2 ? 'WEAK' : riskCount === 1 ? 'MODERATE' : 'UNKNOWN',
            riskCount ? s.riskFlags.join(' ') : 'No risk flags recorded — absence is UNKNOWN, not safe.'),
      effort: playbook
        ? comp(playbook.effort === 'NEAR_ZERO' || playbook.effort === 'LOW' ? 'STRONG'
              : playbook.effort === 'MEDIUM' ? 'MODERATE' : 'WEAK',
            `Playbook effort ${playbook.effort}; cost: ${playbook.cost}.`)
        : comp('UNKNOWN', `Platform ${s.platform}; effort not recorded.`),
      hardware: comp(
        /ASIC|GPU/i.test(s.eligibility) ? 'WEAK' : /phone|Android|browser|web/i.test(s.platform) ? 'MODERATE' : 'UNKNOWN',
        `Eligibility: ${s.eligibility}. Platform: ${s.platform}.`),
    },
    assignmentProposal: {
      tribe: assign.tribe, role: assign.role, state: 'PROPOSED_NOT_ASSIGNED',
      denied: ['execute','sign','sign-up','wallet-connect','credential-handling'],
      mission: closed
        ? 'Keep flagged closed; alert only if a verified relaunch is recorded.'
        : `Research ${s.name} terms/thresholds, prepare owner join card, record first payout evidence. Prepare-only.`,
    },
    nextOwnerStep: closed
      ? 'Do not join.'
      : 'Owner reviews prepared card and joins himself if he chooses; bots never sign up.',
  };
}

function dexOpportunity(w: CryptoWorkspaceRow): Omit<IntelOpportunity,'seams'|'rankReason'> {
  const gated = w.gated || /GATED|NO CANONICAL FEED/i.test(w.status);
  const assign = TRIBE_BY_CATEGORY[w.group] ?? { tribe: 'JUDAH', role: 'DEX intelligence' };
  return {
    id: `dex:${w.id}`,
    lane: 'DEX',
    title: w.title,
    category: w.group,
    truth: gated ? 'STRUCTURED' : 'UNVERIFIED',
    components: {
      profitability: comp('UNKNOWN',
        'No recorded owner position/PnL; live seams inform, never promise. Profitability UNKNOWN.'),
      reliability: gated
        ? comp('WEAK', `Workspace status ${w.status}; no canonical feed/gated seat.`)
        : comp('MODERATE', `Workspace status ${w.status}; ladder top ${w.ladderTop} — execution disabled.`),
      risk: comp(w.group === 'derivatives' ? 'WEAK' : 'MODERATE',
        'Market/contract risk applies; prepare-only, owner signs nothing from this layer.'),
      effort: comp('MODERATE', 'Bot research + owner review; no capital moved by bots.'),
      hardware: comp('STRONG', 'Phone/browser intelligence only; no hardware purchase implied.'),
    },
    assignmentProposal: {
      tribe: assign.tribe, role: assign.role, state: 'PROPOSED_NOT_ASSIGNED',
      denied: ['execute','sign','sign-up','wallet-connect','credential-handling'],
      mission: `Watch ${w.title} live seams, prepare ranked briefs with provenance, alert on recorded changes. No execution.`,
    },
    nextOwnerStep: 'Owner reviews brief; any capital step is his alone, outside this layer.',
  };
}

export function intelOpportunities(): IntelOpportunity[] {
  const all = [
    ...EARNING_SOURCES.map(earningOpportunity),
    ...CRYPTO_WORKSPACES.map(dexOpportunity),
  ] as IntelOpportunity[];
  for (const o of all) {
    o.seams = { recorded: 'RECORDED', live: 'NOT_CONNECTED' };
    o.rankReason = `profitability ${o.components.profitability.state} · reliability ${o.components.reliability.state} · risk ${o.components.risk.state} · effort ${o.components.effort.state} · hardware ${o.components.hardware.state} — ranked lexicographically in that ruled order; no single score.`;
  }
  return all;
}

const ORDER: Record<ComponentState, number> = {
  STRONG: 0, MODERATE: 1, WEAK: 2, UNKNOWN: 3, BLOCKED: 4,
};

/** Lexicographic ranking in the ruled order. No single
 *  score exists; ties break by title for determinism. */
export function rankIntel(opps: IntelOpportunity[]): IntelOpportunity[] {
  const keys = ['profitability', 'reliability', 'risk', 'effort', 'hardware'] as const;
  return [...opps].sort((a, b) => {
    for (const k of keys) {
      const d = ORDER[a.components[k].state] - ORDER[b.components[k].state];
      if (d !== 0) return d;
    }
    return a.title.localeCompare(b.title);
  });
}

/* ---------- Capital ladder: seed -> stack -> scale ----------
 * Honest ranges are planning bands, not promises. A stage
 * unlocks only on RECORDED evidence (payouts landed), never
 * on projections or in-app balances. */
export interface CapitalStage {
  stage: number;
  id: string;
  title: string;
  entryEvidence: string;
  plays: string[];
  honestRange: string;
  guardrail: string;
}

export const CAPITAL_LADDER: CapitalStage[] = [
  { stage: 1, id: 'seed', title: 'SEED — first recorded payouts',
    entryEvidence: 'None required; start today, $0 capital.',
    plays: ['Honeygain passive (payout mode picked before earning)', 'One gift/offerwall app, strict no-pay rule', 'Brave Rewards rider'],
    honestRange: 'Planning band: dollars to low tens per month until recorded otherwise. Vendor claims, not promises.',
    guardrail: 'In-app balance = $0 for planning until a payout lands and is recorded.' },
  { stage: 2, id: 'stack', title: 'STACK — repeat what paid',
    entryEvidence: 'At least one recorded payout per kept source; drop sources that never paid.',
    plays: ['Stack 3-5 proven sources', 'Cashback on spend already happening', 'Surveys only above a $/hour floor'],
    honestRange: 'Planning band: tens per month if recorded payouts repeat; varies, never guaranteed.',
    guardrail: 'No paid offers, no deposits, no hardware purchase at this stage.' },
  { stage: 3, id: 'compound', title: 'COMPOUND — earnings fund learning positions',
    entryEvidence: 'Recorded earnings total reaches an owner-set threshold; emergency cash untouched.',
    plays: ['DEX intelligence briefs reviewed by owner', 'Small owner-signed learning positions only, D6 caps', 'Yield discovery prepare-only'],
    honestRange: 'Market-dependent; loss is possible. No APY or return is stated by this layer.',
    guardrail: 'CAN_EXECUTE=false in MTI6; owner signs himself outside the cockpit; bots prepare briefs only.' },
  { stage: 4, id: 'scale', title: 'SCALE — platform + capital together',
    entryEvidence: 'Sustained recorded net-positive history across sources; actual $/kWh and costs known.',
    plays: ['Hardware only if break-even survives difficulty + price stress', 'Broader DEX strategy briefs', 'MTI6 platform itself as the appreciating asset'],
    honestRange: 'UNKNOWN until recorded history exists; this layer states no projection.',
    guardrail: 'Scale follows evidence, never the reverse. UNKNOWN stays UNKNOWN.' },
];

/* ---------- Alerts on recorded changes ---------- */
export interface IntelSnapshotEntry {
  id: string;
  truth: string;
  profitability: ComponentState;
  reliability: ComponentState;
  risk: ComponentState;
}
export interface IntelAlert {
  id: string;
  kind: 'TRUTH_CHANGED' | 'COMPONENT_CHANGED' | 'NEW_OPPORTUNITY' | 'REMOVED_OPPORTUNITY';
  detail: string;
  /** Alerts are recorded-change notices, never verified
   *  critical alerts — they never render red. */
  severity: 'NOTICE';
}

export function intelSnapshot(opps: IntelOpportunity[]): IntelSnapshotEntry[] {
  return opps.map((o) => ({
    id: o.id, truth: o.truth,
    profitability: o.components.profitability.state,
    reliability: o.components.reliability.state,
    risk: o.components.risk.state,
  }));
}

export function diffIntelSnapshots(
  before: IntelSnapshotEntry[], after: IntelSnapshotEntry[],
): IntelAlert[] {
  const prev = new Map(before.map((e) => [e.id, e]));
  const next = new Map(after.map((e) => [e.id, e]));
  const alerts: IntelAlert[] = [];
  for (const e of after) {
    const p = prev.get(e.id);
    if (!p) { alerts.push({ id: e.id, kind: 'NEW_OPPORTUNITY', severity: 'NOTICE', detail: `${e.id} newly recorded (${e.truth}).` }); continue; }
    if (p.truth !== e.truth) alerts.push({ id: e.id, kind: 'TRUTH_CHANGED', severity: 'NOTICE', detail: `${e.id} truth ${p.truth} -> ${e.truth}.` });
    for (const k of ['profitability', 'reliability', 'risk'] as const) {
      if (p[k] !== e[k]) alerts.push({ id: e.id, kind: 'COMPONENT_CHANGED', severity: 'NOTICE', detail: `${e.id} ${k} ${p[k]} -> ${e[k]}.` });
    }
  }
  for (const e of before) {
    if (!next.has(e.id)) alerts.push({ id: e.id, kind: 'REMOVED_OPPORTUNITY', severity: 'NOTICE', detail: `${e.id} no longer recorded.` });
  }
  return alerts;
}

export function intelSummary() {
  const opps = intelOpportunities();
  const ranked = rankIntel(opps);
  return {
    checkedAt: INTEL_CHECKED_AT,
    canExecute: INTEL_CAN_EXECUTE,
    total: opps.length,
    earning: opps.filter((o) => o.lane === 'EARNING').length,
    dex: opps.filter((o) => o.lane === 'DEX').length,
    blocked: opps.filter((o) => o.components.profitability.state === 'BLOCKED').length,
    unknownProfitability: opps.filter((o) => o.components.profitability.state === 'UNKNOWN').length,
    ladderStages: CAPITAL_LADDER.length,
    top: ranked.slice(0, 8).map((o) => o.title),
    note: 'Prepare/rank/recommend only. No guaranteed returns; UNKNOWN never zero; owner acts himself.',
  };
}

/* ---------- Strategies + risks: tight lock, every corner ----------
 * Owner Dec 15: caps / stops / diversification / verified-only
 * scaling / downside named. NEVER guarantee never-losing:
 * every strategy names how it loses. Scaling unlocks only on
 * recorded verified evidence; projections unlock nothing. */
export interface RiskLock {
  id: string;
  title: string;
  rule: string;
  downside: string;
}

export const RISK_LOCKS: RiskLock[] = [
  { id: 'cap-per-source', title: 'Cap per source',
    rule: 'No single source/platform ever holds more than an owner-set share of recorded earnings or capital; until owner sets it, treat any single-source dependence as a caution flag.',
    downside: 'Platforms close, freeze balances, or change terms — concentration turns one failure into total loss of that stream.' },
  { id: 'stop-rules', title: 'Stop rules',
    rule: 'Stop a source on: pay-to-withdraw demand, seed-phrase ask, missed recorded payout past its stated terms, or recorded net negative after costs over the review window.',
    downside: 'Continuing past a stop signal converts a small recorded loss into a larger unrecorded one.' },
  { id: 'diversification', title: 'Diversification',
    rule: 'Stack across categories (passive, gift, browser, gig) and providers; DEX briefs diversify across workspaces, never one pool/protocol.',
    downside: 'Correlated categories can fail together (offerwall bans, market drawdowns); diversification reduces, never removes, loss.' },
  { id: 'verified-only-scaling', title: 'Verified-only scaling',
    rule: 'Capital, hardware, or time scale up ONLY on recorded payouts landed and logged; DISCOVERED/vendor claims scale nothing.',
    downside: 'Scaling on claims risks real money chasing invented returns — the exact scam shape this platform flags.' },
  { id: 'downside-named', title: 'Downside named, always',
    rule: 'Every recommendation states its loss path beside its upside; a play with no named downside is not presented.',
    downside: 'Hidden downside is how small earners get wiped out; naming it is the lock, not decoration.' },
  { id: 'never-never-losing', title: 'Never guarantee never-losing',
    rule: 'No strategy here is loss-proof and none is described as such; returns vary, rates change, capital can be lost.',
    downside: 'Any "never loses" claim — ours or a platform\'s — is treated as a scam flag, full stop.' },
];

export interface StrategyPlay {
  id: string;
  title: string;
  lane: IntelLane | 'BOTH';
  play: string;
  riskLocks: string[];
  downside: string;
  scaleGate: string;
}

export const STRATEGY_PLAYS: StrategyPlay[] = [
  { id: 'passive-stack', title: 'Passive stack first', lane: 'EARNING',
    play: 'Honeygain + Brave + cashback riders run together; bots watch thresholds and recorded payouts.',
    riskLocks: ['cap-per-source', 'stop-rules', 'verified-only-scaling'],
    downside: 'Bandwidth/IP exposure, tiny rates, payout-mode stranding if switched late.',
    scaleGate: 'Add a second passive source only after the first recorded payout lands.' },
  { id: 'active-hour', title: 'Best active $/hour', lane: 'EARNING',
    play: 'Gift/offerwall selective offers above a $/hour floor; surveys fill dead time only.',
    riskLocks: ['stop-rules', 'diversification', 'downside-named'],
    downside: 'Time sunk in disqualifications; paid-offer traps; account bans for rule breaks.',
    scaleGate: 'More hours only where recorded $/hour beat the floor across a full week.' },
  { id: 'dex-intel', title: 'DEX intelligence, owner-signed only', lane: 'DEX',
    play: 'Bots rank DEX workspaces, prepare briefs with provenance; owner alone decides/signs outside cockpit, D6 caps.',
    riskLocks: ['cap-per-source', 'diversification', 'never-never-losing', 'downside-named'],
    downside: 'Market, contract, and liquidity loss are real; briefs can be wrong; capital can go to zero on a position.',
    scaleGate: 'Position size scales only on recorded net-positive history, never on brief confidence.' },
  { id: 'compound-ladder', title: 'Compound the ladder', lane: 'BOTH',
    play: 'Recorded earnings fund the next stage; platform intelligence compounds alongside capital.',
    riskLocks: ['verified-only-scaling', 'cap-per-source', 'stop-rules'],
    downside: 'Compounding losses compounds too; a bad stage must stop the ladder, not be averaged down blindly.',
    scaleGate: 'Each stage unlocks on recorded evidence named in CAPITAL_LADDER, nothing else.' },
];

/** Registry-compatibility guard: every assignment proposal
 * names a canonical Tribe principal from principal-registry
 * (single home), prepare-only, denied actions named — the
 * intel layer never invents a principal or an execution path. */
export function intelRegistryViolations(): string[] {
  const bad: string[] = [];
  if (!PRINCIPAL_REGISTRY_INTEL.intelFabric.compatible) bad.push('principal-registry-not-intel-compatible');
  for (const o of intelOpportunities()) {
    if (!(CANONICAL_TRIBE as readonly string[]).includes(o.assignmentProposal.tribe)) {
      bad.push(`non-canonical-assignment-tribe:${o.id}:${o.assignmentProposal.tribe}`);
    }
    if (o.assignmentProposal.state !== 'PROPOSED_NOT_ASSIGNED') bad.push(`assignment-not-proposed:${o.id}`);
    if (!o.assignmentProposal.denied.includes('execute')) bad.push(`execute-not-denied:${o.id}`);
  }
  return bad;
}

export function intelRiskSummary() {
  return {
    locks: RISK_LOCKS.length,
    plays: STRATEGY_PLAYS.length,
    everyPlayLocked: STRATEGY_PLAYS.every((p) => p.riskLocks.length >= 2 && p.downside.length > 20 && p.scaleGate.length > 20),
    neverLosingGuaranteed: false as const,
  };
}

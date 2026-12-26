/* Risk Command Dashboard (owner direction 2026-12-12),
 * filtered through MTI6 law: NO single overall number, NO
 * confidence percent, NO invented numeric dimension values.
 * Every one of the 36 risk families is a qualitative
 * dimension whose live state is UNMEASURED / UNKNOWN until
 * a governed source actually measures it, or NOT_APPLICABLE
 * where the family cannot apply to the asset kind. Counts
 * shown anywhere are measured record counts only (confirmed
 * alerts on file, failure paths listed), never a rating.
 * Concentration is shown only from measured records or the
 * owner's own PAPER selection, labelled as simulation.
 * Alerts surface only once CONFIRMED or beyond — DETECTED /
 * VERIFYING intake never renders as a threat. Globe live
 * concentration/opportunity stays NOT_CONNECTED. */
import type { CapitalAsset } from './capital-hub';
import type { SecurityAlert } from './angel-security';

export type RiskState = 'UNMEASURED' | 'UNKNOWN' | 'NOT_APPLICABLE' | 'NOT_CONNECTED';
export type RiskOwner = 'Research' | 'Risk' | 'Yield' | 'Routing' | 'Security' | 'Builder';

export interface RiskFamily {
  id: string;
  name: string;
  layer: string;
  what: string;
  impact: string;
  owner: RiskOwner;
  /** Which asset kinds the family can apply to. */
  appliesTo: 'both' | 'crypto' | 'fiat' | 'strategy';
}

const F = (
  id: string, name: string, layer: string, what: string, impact: string,
  owner: RiskOwner, appliesTo: RiskFamily['appliesTo'] = 'both',
): RiskFamily => ({ id, name, layer, what, impact, owner, appliesTo });

/** The 36 master risk families — catalogue definitions only.
 *  No family carries a measured value in this file. */
export const RISK_FAMILIES: RiskFamily[] = [
  F('market', 'Market', 'Asset', 'The asset price falls (bear market, large sell-offs, recession fear).', 'Portfolio value decreases.', 'Risk'),
  F('volatility', 'Volatility', 'Asset', 'Price swings violently in both directions.', 'Emotional decisions, stop-outs, forced liquidation.', 'Risk'),
  F('liquidity', 'Liquidity', 'Asset', 'You cannot easily exit — small token, low-volume pool, thin market.', 'Large slippage; difficult or impossible to sell.', 'Routing'),
  F('portfolio', 'Portfolio', 'Portfolio', 'Whole-system exposure: sector concentration, correlation, illiquid capital.', 'One event hits everything at once.', 'Risk'),
  F('counterparty', 'Counterparty', 'Counterparty', 'Someone else fails — exchange bankruptcy, custodian failure, borrower default.', 'Funds inaccessible or permanently lost.', 'Security'),
  F('custody', 'Custody', 'Custody', 'You lose access — lost seed phrase, lost hardware wallet, locked account.', 'Total asset loss, irreversible on-chain.', 'Security'),
  F('security', 'Security', 'Security', 'Attackers compromise assets — phishing, malware, key theft, fake websites.', 'Immediate theft.', 'Security'),
  F('smart-contract', 'Smart Contract', 'Protocol', 'The code itself fails — bug, exploit, hack.', 'Partial or total loss.', 'Security', 'crypto'),
  F('protocol', 'Protocol', 'Protocol', 'The platform fails — insolvency, governance failure, reward collapse.', 'Frozen funds, lost rewards, lost principal.', 'Research', 'crypto'),
  F('infrastructure', 'Infrastructure', 'Infrastructure', 'RPC/indexer/API/validator outages under a healthy protocol.', 'Delayed transactions, stale or missing data.', 'Builder'),
  F('oracle', 'Oracle', 'Infrastructure', 'A data feed becomes wrong — price feed failure or manipulation.', 'Bad liquidations, incorrect valuations.', 'Risk', 'crypto'),
  F('bridge', 'Bridge', 'Infrastructure', 'Cross-chain systems fail — bridge hack or insolvency.', 'Wrapped assets become worthless; funds lost.', 'Routing', 'crypto'),
  F('stablecoin', 'Stablecoin', 'Asset', 'A dollar peg breaks — issuer reserves or redemption fail.', 'Capital loss on supposedly stable holdings.', 'Risk', 'crypto'),
  F('leverage', 'Leverage', 'Strategy', 'Borrowing magnifies gains and losses.', 'Faster profits, faster destruction.', 'Risk', 'strategy'),
  F('liquidation', 'Liquidation', 'Strategy', 'Borrowed positions get force-closed (margin, collateral, leverage).', 'Forced loss at the worst moment.', 'Risk', 'strategy'),
  F('regulatory', 'Regulatory', 'Legal', 'Rules change — new crypto regulation, venue restrictions.', 'Higher costs, restricted access.', 'Research'),
  F('legal', 'Legal', 'Legal', 'Lawsuits, court rulings, enforcement actions.', 'Frozen assets, penalties, forced exit.', 'Research'),
  F('tax', 'Tax', 'Legal', 'Tax obligations differ from expectations — untracked taxable events.', 'Financial penalties; obligations remain the owner\u2019s.', 'Research'),
  F('sovereign', 'Sovereign', 'Geographic', 'Country-level issues — capital controls, banking restrictions, crisis.', 'Access restrictions, currency decline.', 'Research', 'fiat'),
  F('currency', 'Currency', 'Asset', 'Exchange rates move against the settlement currency.', 'Foreign holdings lose value in settlement terms.', 'Routing'),
  F('inflation', 'Inflation', 'Asset', 'Purchasing power declines while cash sits idle.', 'Money buys less over time; hits fiat hardest.', 'Yield'),
  F('operational', 'Operational', 'Human', 'Processes fail — bad data, human error, misconfiguration.', 'Incorrect decisions, financial loss.', 'Builder'),
  F('human', 'Human', 'Human', 'Emotional decisions — panic selling, FOMO, revenge trading, influencer chasing.', 'Buying high, selling low, broken discipline.', 'Risk'),
  F('information', 'Information', 'Information', 'Decisions from bad information — fake news, manipulated metrics, rumours.', 'Acting on things that are not true.', 'Research'),
  F('data-quality', 'Data Quality', 'Information', 'Missing, stale, partial or conflicting data. Sometimes the correct answer is: we do not know.', 'Fake precision; wrong valuations and decisions.', 'Builder'),
  F('governance', 'Governance', 'Protocol', 'Votes create harmful outcomes — treasury misuse, protocol changes.', 'The strategy no longer works as analysed.', 'Research', 'crypto'),
  F('automation', 'Automation', 'Automation', 'Bot logic errors, bad assumptions, outdated rules, alert fatigue. Bot confidence is not certainty.', 'Over-automation acting on wrong classifications.', 'Builder'),
  F('model', 'Model', 'Automation', 'Forecasts/scoring/assumptions are wrong while sounding smart.', 'Confidently wrong decisions.', 'Research'),
  F('dependency', 'Dependency', 'Dependency', 'One system depends on another — oracle, bridge, L2, contract, stablecoin.', 'Cascading failures up the chain.', 'Builder'),
  F('complexity', 'Complexity', 'Dependency', 'More moving parts, more failure points; hidden risk grows.', 'Failures nobody mapped.', 'Builder'),
  F('opportunity', 'Opportunity', 'Portfolio', 'Lost potential — idle cash, staying out, trapped in poor strategies. Not capital loss.', 'Returns that never happen.', 'Yield'),
  F('reputation', 'Reputation', 'Protocol', 'Projects lose trust — scandals, community collapse, incidents.', 'Confidence and liquidity disappear first.', 'Research'),
  F('geographic', 'Geographic', 'Geographic', 'Sanctions, regional restrictions, banking or internet disruption.', 'Access cut by location, not by choice.', 'Research'),
  F('time', 'Time', 'Strategy', 'Lockups, vesting, unbonding, delayed exits.', 'Money unreachable when needed.', 'Yield', 'strategy'),
  F('black-swan', 'Black Swan', 'Systemic', 'Rare major events — crisis, market collapse, major exploit.', 'Severe losses across positions.', 'Risk'),
  F('systemic', 'Systemic', 'Systemic', 'Everything fails simultaneously — global crash, liquidity crunch.', 'Diversification stops working.', 'Risk'),
];

export interface RiskDimension extends RiskFamily {
  state: RiskState;
  note: string;
}

/** Qualitative dimension states for one asset. Nothing here
 *  is measured live, so applicable families read UNMEASURED —
 *  never a number, never a band invented from nothing. */
export function riskDimensionsOf(a: CapitalAsset): RiskDimension[] {
  const stable = a.region.toLowerCase().includes('stablecoin');
  return RISK_FAMILIES.map((f) => {
    let state: RiskState = 'UNMEASURED';
    let note = 'No governed live measurement wired — state stays UNMEASURED, not estimated.';
    if (f.appliesTo === 'crypto' && a.kind === 'fiat') {
      state = 'NOT_APPLICABLE';
      note = 'On-chain family; fiat exposure runs through banking/sovereign families instead.';
    } else if (f.appliesTo === 'fiat' && a.kind === 'crypto') {
      state = 'NOT_APPLICABLE';
      note = 'Issuer-sovereign family; crypto exposure runs through regulatory/geographic families.';
    } else if (f.id === 'stablecoin' && a.kind === 'crypto' && !stable) {
      note = 'Applies through stablecoin pairs/collateral this asset touches — UNMEASURED.';
    } else if (f.appliesTo === 'strategy') {
      note = 'Applies only when a strategy using this asset borrows, locks or levers — UNMEASURED until a position exists.';
    }
    return { ...f, state, note };
  });
}

/** Dependency map — catalogue chain, qualitative. Each node
 *  is a thing that can break everything above it. */
export function dependencyMapOf(a: CapitalAsset): string[] {
  if (a.kind === 'fiat') {
    return [
      `${a.code} position`,
      `Issuing central bank / monetary policy (${a.region})`,
      'Bank or custodian holding the balance',
      'Government securities / money-market issuers behind any yield route',
      'FX conversion venue (reference rate is not a tradable quote)',
      'Payment rails and capital-control regime',
    ];
  }
  const stable = a.region.toLowerCase().includes('stablecoin');
  return [
    `${a.code} position`,
    a.region,
    stable ? 'Issuer reserves and redemption window' : 'Validator set / network liveness',
    'Wallet custody (seed stays with the owner, never MTI6)',
    'DEX pool / lending market / vault contract behind any route',
    'Price oracle feeding that contract',
    'Bridge or wrapped-form custodian, if the route crosses chains',
    'RPC / indexer / API providers the cockpit reads through',
  ];
}

/** Failure paths — how one break becomes a capital loss.
 *  qualitative chains, not probabilities. */
export function failurePathsOf(a: CapitalAsset): Array<{ name: string; steps: string[] }> {
  if (a.kind === 'fiat') {
    return [
      { name: 'Inflation path', steps: ['Inflation above the savings rate', 'Real purchasing power falls', 'Idle cash quietly loses value'] },
      { name: 'Sovereign path', steps: ['Capital controls imposed', 'Conversion/withdrawal blocked', 'Access impaired regardless of balance'] },
      { name: 'Banking path', steps: ['Bank/custodian failure', 'Balances frozen above insured limits', 'Recovery uncertain and slow'] },
      { name: 'FX path', steps: ['Sharp depreciation vs USD', 'Settlement value falls', 'Planned spend no longer covered'] },
    ];
  }
  return [
    { name: 'Oracle path', steps: ['Oracle feed fails or is manipulated', 'Wrong prices inside lending markets', 'Wrong liquidations', 'Capital loss'] },
    { name: 'Bridge path', steps: ['Bridge exploited or insolvent', 'Wrapped asset unbacked', 'Wrapped holdings worthless'] },
    { name: 'Contract path', steps: ['Smart-contract bug/exploit', 'Pool or vault drained', 'Principal and rewards lost'] },
    { name: 'Custody path', steps: ['Seed phrase lost or stolen', 'Wallet drained or unreachable', 'Total, irreversible loss'] },
    { name: 'Liquidity path', steps: ['Liquidity dries up', 'Exit slippage explodes', 'Position trapped or sold at a deep discount'] },
    { name: 'Depeg path', steps: ['Stablecoin peg breaks', 'Collateral value gaps down', 'Liquidations cascade', 'Capital loss'] },
  ];
}

/** Concentration — measured records or labelled PAPER only.
 *  Real concentration is UNKNOWN until balances are measured;
 *  it is never estimated from catalogue data. */
export function concentrationOf(opts: {
  watchSaved: boolean;
  paperAsset: string;
  paperAmount: number;
}): { real: string; paper: string } {
  return {
    real: opts.watchSaved
      ? 'UNKNOWN — watch wallet saved but balances are measured on the Swap Desk, not aggregated here; no concentration figure is estimated.'
      : 'NOT CONNECTED — no watch wallet or fiat account, so real concentration is UNKNOWN, never shown as zero.',
    paper: `PAPER (SIMULATION): all paper capital sits in one simulated asset — ${opts.paperAsset} — by the owner's money-box selection. Simulated concentration only; not a real holding.`,
  };
}

/** Data-quality states for the dashboard's own inputs. */
export function dataQualityOf(a: CapitalAsset, watchSaved: boolean): Array<{ source: string; state: string }> {
  return [
    { source: 'Asset catalogue entry', state: 'UNVERIFIED — imported catalogue, not externally verified' },
    { source: 'FX reference (fiat)', state: a.kind === 'fiat' ? 'ECB daily reference via Frankfurter where supported; NO DATA outside the set' : 'NOT APPLICABLE — crypto prices read in DEX and CEX World' },
    { source: 'Real balances', state: watchSaved ? 'DATA UNAVAILABLE here — measured on the Swap Desk' : 'NOT CONNECTED' },
    { source: 'Risk dimension measurements', state: 'UNMEASURED — no governed live risk feed wired; nothing is scored' },
    { source: 'Alerts', state: 'Owner-recorded intake only; shown once CONFIRMED or beyond; no detector feed exists' },
    { source: 'Globe concentration / opportunity layers', state: 'NOT_CONNECTED — catalogue linkage only, no invented pins' },
  ];
}

/** Alerts confirmed only: CONFIRMED / ACTIVE / MITIGATING.
 *  DETECTED and VERIFYING intake never renders as a threat;
 *  RESOLVED history is not an active risk. */
export function confirmedAlerts(alerts: SecurityAlert[]): SecurityAlert[] {
  return alerts.filter((a) => a.state === 'CONFIRMED' || a.state === 'ACTIVE' || a.state === 'MITIGATING');
}

/** Bot ownership roll-up: which assignment role watches which
 *  families. Roles are assignments on Tribe principals; this
 *  claims no bot is live — page-open work, server HOLD. */
export function botOwnership(): Array<{ role: RiskOwner; families: string[] }> {
  const roles: RiskOwner[] = ['Research', 'Risk', 'Yield', 'Routing', 'Security', 'Builder'];
  return roles.map((role) => ({
    role,
    families: RISK_FAMILIES.filter((f) => f.owner === role).map((f) => f.name),
  }));
}

/** Commander summary — qualitative only. Highest measured
 *  risk is UNKNOWN because nothing is measured yet; that
 *  honesty is the summary, not a gap to fill with a number. */
export function commanderSummaryOf(a: CapitalAsset, alerts: SecurityAlert[]): string[] {
  const confirmed = confirmedAlerts(alerts);
  return [
    'Overall: NO SINGLE NUMBER — 36 qualitative dimensions below, each UNMEASURED until a governed source measures it.',
    'Highest measured risk: UNKNOWN (nothing measured yet — never ranked from nothing).',
    `Biggest dependency: ${dependencyMapOf(a)[1]}.`,
    `Confirmed alerts on file: ${confirmed.length} (measured record count; unconfirmed intake is not shown).`,
    `Failure paths mapped: ${failurePathsOf(a).length} qualitative chains.`,
    'Data confidence: stated per source below (UNVERIFIED / UNMEASURED / NOT_CONNECTED) — never a percent.',
    'Recommended review: dependency map and failure paths before any real preparation; paper-simulate first.',
  ];
}

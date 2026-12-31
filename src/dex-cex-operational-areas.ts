/**
 * DEX and CEX World — 35 operational areas as NAVIGATION (Dec 30, 2026).
 *
 * Navigation layer only. This file creates NO new family, major,
 * type, strategy, action, or sub-action and renames none. The
 * canonical hierarchy is preserved exactly:
 *   Family -> Major Activity -> Type -> Strategy/Variant -> Action
 *   -> Sub-action
 * (28 families / 60 majors, packages/knowledge-data/src/
 * encyclopedia-core.ts, all UNVERIFIED import records). Each area
 * below maps onto existing canonical family/major ids (validated
 * against that source) and/or existing workspace ids
 * (packages/knowledge-data/src/crypto-workspaces-data.ts, 58
 * workspaces), or is honestly marked a DISCOVERED gap where the
 * canonical taxonomy has no exact major/family for it. A gap here
 * is a finding, not a licence to invent taxonomy: promotion needs
 * an owner ruling.
 *
 * Availability law: no exchange/venue hooked up = no asset works.
 * Every area is faded + inert for operation (readable, tappable
 * only to explain what turns it on; no paper/alert/bot/analysis/
 * execution from this layer) and canExecute is false everywhere.
 * `observe` records only whether read-only observation legs are
 * already recorded elsewhere (src/dex-cex-screen-functions.ts);
 * observation never brightens an operational area and is never a
 * LIVE claim for the area itself. UNKNOWN is never zero.
 * DISCOVERED != VERIFIED != SUPPORTED != TRANSACTIONALLY_AUTHORIZED.
 */
import { CANONICAL_60, ENCYCLOPEDIA_FAMILIES } from './encyclopedia-core';

export const DEX_CEX_AREAS_DATE = '2026-12-30' as const;
export const DEX_CEX_AREAS_CAN_EXECUTE = false as const;
export const DEX_CEX_AREAS_WIRED = false as const;
export const DEX_CEX_HIERARCHY =
  'Family -> Major Activity -> Type -> Strategy/Variant -> Action -> Sub-action' as const;

/**
 * ALREADY_IN: canonical major(s) exist for the area.
 * FAMILY_ONLY_GAP: canonical family exists, no canonical major yet.
 * WORKSPACE_ONLY_GAP: a workspace/screen exists but the canonical
 * taxonomy has no exact family/major (adjacent ids cited as such).
 * The two GAP kinds are the DISCOVERED gaps of this audit.
 */
export type DexCexAreaCoverage = 'ALREADY_IN' | 'FAMILY_ONLY_GAP' | 'WORKSPACE_ONLY_GAP';
export type DexCexAreaObserve = 'OBSERVE_RECORDED' | 'NOT_CONNECTED' | 'UNKNOWN';

export interface DexCexOperationalArea {
  id: string;
  label: string;
  coverage: DexCexAreaCoverage;
  /** Canonical family ids only; empty only if none is even adjacent. */
  familyIds: readonly string[];
  /** Canonical major ids only; empty for GAP coverage. */
  majorIds: readonly string[];
  /** Existing workspace ids (58-workspace registry mirror). */
  workspaceIds: readonly string[];
  /** Already-in evidence: where this area already lives in src. */
  evidence: string;
  /** Gap statement, or 'NONE' when ALREADY_IN with no caveat. */
  gap: string;
  observe: DexCexAreaObserve;
  /** What turns this area on (owner-facing tap explanation). */
  turnsOn: string;
  state: 'NOT_CONNECTED';
  faded: boolean;
  inert: boolean;
  canExecute: false;
}

const base = { state: 'NOT_CONNECTED', faded: true, inert: true, canExecute: false } as const;
const WS = 'packages/knowledge-data/src/crypto-workspaces-data.ts';
const CORE = 'packages/knowledge-data/src/encyclopedia-core.ts';
const FN = 'src/dex-cex-screen-functions.ts';

export const DEX_CEX_OPERATIONAL_AREAS: readonly DexCexOperationalArea[] = [
  { ...base, id: 'networks', label: 'Networks / Chains', coverage: 'WORKSPACE_ONLY_GAP',
    familyIds: ['family-mining-nodes-validators', 'family-modular-zk'], majorIds: [],
    workspaceIds: ['networks', 'rpc-infrastructure', 'modular'],
    evidence: `Workspace networks + rpc-infrastructure in ${WS}; read-only RPC leg recorded in ${FN} (dex.gas-rpc).`,
    gap: 'DISCOVERED gap: no canonical networks/chains family or major; node-operation and modular/ZK are adjacent only. Cross-cutting registry, not an activity.',
    observe: 'OBSERVE_RECORDED', turnsOn: 'Owner ruling to promote a networks major, or keep as cross-cutting registry navigation.' },
  { ...base, id: 'tokens', label: 'Tokens / Assets', coverage: 'ALREADY_IN',
    familyIds: ['family-wallet-asset-operations', 'family-stablecoins'],
    majorIds: ['major-hold-store-assets', 'major-transfer-assets', 'major-wrap-unwrap-assets', 'major-asset-permission-management'],
    workspaceIds: ['markets-assets'],
    evidence: `Wallet & Asset Operations majors in ${CORE}; Markets & Assets workspace in ${WS}; token info/safety leg in ${FN} (dex.token-info-safety).`,
    gap: 'No tokens workspace of its own; stablecoins family has no canonical major. Asset identity stays under Wallet & Asset Operations.',
    observe: 'OBSERVE_RECORDED', turnsOn: 'A wired venue/feed per asset; unhooked assets stay faded and inert.' },
  { ...base, id: 'exchanges', label: 'Exchanges (DEX + CEX venues)', coverage: 'WORKSPACE_ONLY_GAP',
    familyIds: ['family-trading-markets'], majorIds: [],
    workspaceIds: ['cex-intelligence', 'dex-aggregation', 'globe'],
    evidence: `CEX Intelligence + DEX Aggregation workspaces in ${WS} (CEX Intelligence recorded NOT IMPLEMENTED / NO CANONICAL FEED there); venue shells + screen functions in ${FN}.`,
    gap: 'DISCOVERED gap: no canonical exchanges/venues major; spot trading is the adjacent activity, venues are entities, not activities.',
    observe: 'OBSERVE_RECORDED', turnsOn: 'Owner ruling per venue hookup (KYC/sign-up his tap); no venue hooked = no asset on it works.' },
  { ...base, id: 'trading', label: 'Trading', coverage: 'ALREADY_IN',
    familyIds: ['family-trading-markets'],
    majorIds: ['major-spot-trading', 'major-algorithmic-strategy-trading', 'major-decentralized-market-making'],
    workspaceIds: ['trading'],
    evidence: `Trading & Markets family + 3 majors in ${CORE}; Trading Command Center workspace in ${WS}; ticker/candle legs in ${FN}.`,
    gap: 'NONE', observe: 'OBSERVE_RECORDED',
    turnsOn: 'Licensed/hooked venue + owner execution ruling; prepare/paper only until then.' },
  { ...base, id: 'swapping', label: 'Swapping', coverage: 'ALREADY_IN',
    familyIds: ['family-swaps-routing'], majorIds: ['major-token-swapping'],
    workspaceIds: ['swap'],
    evidence: `Swaps & Routing family + Token Swapping major in ${CORE}; Swap Center workspace in ${WS}; quote-observe leg in ${FN}.`,
    gap: 'NONE', observe: 'OBSERVE_RECORDED',
    turnsOn: 'Wallet connection + owner signing ruling; quotes are observations only.' },
  { ...base, id: 'arbitrage', label: 'Arbitrage', coverage: 'ALREADY_IN',
    familyIds: ['family-arbitrage'],
    majorIds: ['major-cross-dex-arbitrage', 'major-triangular-cyclic-arbitrage', 'major-cross-chain-arbitrage', 'major-stablecoin-peg-arbitrage', 'major-flash-capital-arbitrage'],
    workspaceIds: ['arbitrage'],
    evidence: `Arbitrage family + 5 majors in ${CORE}; Arbitrage Command Center workspace in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Two or more hooked venues with verified quotes + owner execution ruling; paper only until then.' },
  { ...base, id: 'lp', label: 'Liquidity Provision (LP)', coverage: 'ALREADY_IN',
    familyIds: ['family-liquidity'],
    majorIds: ['major-standard-liquidity-provision', 'major-concentrated-liquidity-provision', 'major-single-sided-liquidity', 'major-automated-liquidity-management', 'major-programmable-hook-liquidity', 'major-just-in-time-liquidity'],
    workspaceIds: ['liquidity'],
    evidence: `Liquidity family + 6 majors in ${CORE}; Liquidity Center workspace in ${WS}; pool liquidity/volume leg in ${FN}.`,
    gap: 'NONE', observe: 'OBSERVE_RECORDED',
    turnsOn: 'Wallet connection + owner ruling per pool; pool depth observed is not sellable value.' },
  { ...base, id: 'yield', label: 'Yield / Farming', coverage: 'ALREADY_IN',
    familyIds: ['family-farming-yield'],
    majorIds: ['major-yield-farming-liquidity-mining', 'major-yield-aggregation-auto-compounding', 'major-stablecoin-yield-strategies'],
    workspaceIds: ['yield-farming', 'yield-aggregation'],
    evidence: `Farming & Yield family + 3 majors in ${CORE}; Yield Farming + Yield Aggregation workspaces in ${WS}; TVL/APY observation leg in ${FN}.`,
    gap: 'NONE', observe: 'OBSERVE_RECORDED',
    turnsOn: 'Wallet connection + owner ruling; APY observed is never promised.' },
  { ...base, id: 'staking', label: 'Staking', coverage: 'ALREADY_IN',
    familyIds: ['family-staking-restaking'],
    majorIds: ['major-native-staking', 'major-liquid-staking', 'major-protocol-token-staking'],
    workspaceIds: ['staking', 'liquid-staking'],
    evidence: `Staking & Restaking family majors in ${CORE}; Staking Center + Liquid Staking workspaces in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Wallet/validator hookup + owner ruling; no stake is placed from navigation.' },
  { ...base, id: 'restaking', label: 'Restaking', coverage: 'ALREADY_IN',
    familyIds: ['family-staking-restaking'],
    majorIds: ['major-restaking', 'major-liquid-restaking'],
    workspaceIds: ['restaking'],
    evidence: `Restaking + Liquid Restaking majors in ${CORE}; Restaking workspace in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Wallet hookup + owner ruling naming slashing/operator risk; prepare only until then.' },
  { ...base, id: 'lending', label: 'Lending', coverage: 'ALREADY_IN',
    familyIds: ['family-lending-borrowing'],
    majorIds: ['major-asset-lending', 'major-credit-delegation-undercollateralized-credit', 'major-atomic-flash-credit', 'major-leveraged-recursive-lending', 'major-liquidations'],
    workspaceIds: ['lending', 'flash-loans', 'liquidations'],
    evidence: `Lending & Borrowing family majors in ${CORE}; Lending Center + Flash Loans + Liquidations workspaces in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Wallet hookup + owner ruling; rates/health observed only until then.' },
  { ...base, id: 'borrowing', label: 'Borrowing', coverage: 'ALREADY_IN',
    familyIds: ['family-lending-borrowing'],
    majorIds: ['major-collateralized-borrowing', 'major-isolated-market-borrowing', 'major-liquidations'],
    workspaceIds: ['borrowing', 'liquidations'],
    evidence: `Collateralized + Isolated-Market Borrowing majors in ${CORE}; Borrowing Center workspace in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Wallet hookup + owner ruling with liquidation limits; no borrow is opened from navigation.' },
  { ...base, id: 'derivatives', label: 'Derivatives', coverage: 'ALREADY_IN',
    familyIds: ['family-derivatives-synthetics'],
    majorIds: ['major-perpetual-trading', 'major-futures-trading', 'major-options-trading-writing', 'major-synthetic-assets-cdp'],
    workspaceIds: ['perpetuals', 'futures', 'options', 'synthetics-cdp', 'margin-leverage'],
    evidence: `Derivatives / Synthetics family + 4 majors in ${CORE}; Perpetuals/Futures/Options/Synthetics/Margin workspaces in ${WS}; funding/OI leg in ${FN}.`,
    gap: 'NONE', observe: 'OBSERVE_RECORDED',
    turnsOn: 'Licensed/hooked venue + owner execution ruling; paper/prepare only, faded where unhooked.' },
  { ...base, id: 'structured', label: 'Structured Products / Credit', coverage: 'ALREADY_IN',
    familyIds: ['family-vaults-structured', 'family-rwa-structured-credit'],
    majorIds: ['major-structured-product-vaults', 'major-structured-credit-tranche-finance'],
    workspaceIds: ['structured-credit', 'vaults'],
    evidence: `Structured Product Vaults + Structured Credit & Tranche Finance majors in ${CORE}; Structured Credit workspace in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Wallet/venue hookup + owner ruling per product; tranche risk named before any prepare step.' },
  { ...base, id: 'yield-trading', label: 'Yield Trading', coverage: 'ALREADY_IN',
    familyIds: ['family-vaults-structured'],
    majorIds: ['major-yield-tokenization', 'major-yield-fixed-rate-trading'],
    workspaceIds: ['yield-trading'],
    evidence: `Yield Tokenization + Yield & Fixed-Rate Trading majors in ${CORE}; Yield Trading workspace in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Wallet hookup + owner ruling; implied/fixed rates observed only until then.' },
  { ...base, id: 'vaults', label: 'Vaults', coverage: 'ALREADY_IN',
    familyIds: ['family-vaults-structured'],
    majorIds: ['major-automated-strategy-vaults', 'major-structured-product-vaults'],
    workspaceIds: ['vaults'],
    evidence: `Vaults & Structured Strategies family majors in ${CORE}; Vault Automation workspace in ${WS}; earn-vault observation noted in ${FN}.`,
    gap: 'NONE', observe: 'OBSERVE_RECORDED',
    turnsOn: 'Wallet hookup + owner ruling per vault; deposit/withdraw never from navigation.' },
  { ...base, id: 'routing', label: 'Routing / Bridges / Aggregation', coverage: 'ALREADY_IN',
    familyIds: ['family-swaps-routing', 'family-cross-chain'],
    majorIds: ['major-swap-aggregation-route-optimization', 'major-intent-based-execution', 'major-bridging', 'major-cross-chain-routing-settlement', 'major-cross-chain-liquidity-provision'],
    workspaceIds: ['cross-chain-routing', 'bridge', 'dex-aggregation'],
    evidence: `Swaps & Routing + Cross-Chain families/majors in ${CORE}; Cross-Chain Routing, Bridge, DEX Aggregation workspaces in ${WS}; quote legs in ${FN}.`,
    gap: 'NONE', observe: 'OBSERVE_RECORDED',
    turnsOn: 'Wallet hookup + owner signing ruling; routes/quotes are prepared observations only.' },
  { ...base, id: 'mining', label: 'Mining', coverage: 'ALREADY_IN',
    familyIds: ['family-mining-nodes-validators'], majorIds: ['major-mining-proof-of-work'],
    workspaceIds: ['mining'],
    evidence: `Mining / Nodes / Validators family + Mining & Proof-of-Work major in ${CORE}; Mining workspace in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Owner ruling per mining source; research-only, nothing installed or joined from navigation.' },
  { ...base, id: 'validators', label: 'Validators / Nodes', coverage: 'ALREADY_IN',
    familyIds: ['family-mining-nodes-validators'],
    majorIds: ['major-validator-operation', 'major-node-operation'],
    workspaceIds: ['validators', 'nodes'],
    evidence: `Validator Operation + Node Operation majors in ${CORE}; Validator Center + Node Operations workspaces in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Owner ruling + real node/validator hookup; no delegation or operation from navigation.' },
  { ...base, id: 'infra', label: 'Infrastructure (MEV / Modular / ZK / RPC)', coverage: 'FAMILY_ONLY_GAP',
    familyIds: ['family-mev-block', 'family-modular-zk', 'family-mining-nodes-validators'], majorIds: [],
    workspaceIds: ['rpc-infrastructure', 'modular'],
    evidence: `MEV / Block Infrastructure + Modular / ZK Infrastructure families in ${CORE} (both with no canonical major); RPC / Infrastructure + Modular workspaces in ${WS} (Modular recorded owner-gated seat there).`,
    gap: 'DISCOVERED gap: infra families exist with zero canonical majors; node-operation is adjacent only.',
    observe: 'OBSERVE_RECORDED', turnsOn: 'Owner ruling to promote infra majors; RPC stays read-only observation.' },
  { ...base, id: 'rwa', label: 'RWA', coverage: 'ALREADY_IN',
    familyIds: ['family-rwa-structured-credit'],
    majorIds: ['major-real-world-asset-finance', 'major-structured-credit-tranche-finance'],
    workspaceIds: ['rwa'],
    evidence: `RWA / Structured Credit family + 2 majors in ${CORE}; RWA workspace in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Licensed issuer/venue hookup + owner ruling; eligibility/KYC is his tap, never assumed.' },
  { ...base, id: 'nft', label: 'NFT / NFT-Fi', coverage: 'ALREADY_IN',
    familyIds: ['family-nftfi'], majorIds: ['major-nft-fi'],
    workspaceIds: ['nftfi'],
    evidence: `NFT-Fi family + NFT-Fi major in ${CORE}; NFT-Fi workspace in ${WS}.`,
    gap: 'Canonical coverage is NFT-Fi only; plain NFT collecting/marketplaces have no canonical major.',
    observe: 'UNKNOWN', turnsOn: 'Wallet/marketplace hookup + owner ruling; no mint/buy/list from navigation.' },
  { ...base, id: 'insurance', label: 'Insurance', coverage: 'ALREADY_IN',
    familyIds: ['family-insurance-risk'], majorIds: ['major-insurance-risk-underwriting'],
    workspaceIds: ['insurance'],
    evidence: `Insurance / Risk Markets family + major in ${CORE}; Insurance workspace in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Wallet/venue hookup + owner ruling; cover terms verified before any prepare step.' },
  { ...base, id: 'governance', label: 'Governance / DAO', coverage: 'ALREADY_IN',
    familyIds: ['family-governance-dao'],
    majorIds: ['major-governance-participation', 'major-gauge-incentive-markets'],
    workspaceIds: ['governance', 'gauges'],
    evidence: `Governance / DAO family + 2 majors in ${CORE}; Governance + Gauge workspaces in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Wallet hookup + owner ruling; no vote/delegation is cast from navigation.' },
  { ...base, id: 'depin', label: 'DePIN', coverage: 'ALREADY_IN',
    familyIds: ['family-depin-compute'], majorIds: ['major-depin-compute-participation'],
    workspaceIds: ['depin'],
    evidence: `DePIN / Compute family + major in ${CORE}; DePIN workspace in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Owner ruling per network; nothing installed/joined, earnings UNKNOWN until verified payout.' },
  { ...base, id: 'deai', label: 'DeAI', coverage: 'WORKSPACE_ONLY_GAP',
    familyIds: ['family-depin-compute'], majorIds: [],
    workspaceIds: ['ai-compute'],
    evidence: `AI / Compute workspace in ${WS} (recorded owner-gated seat, no canonical major); decentralized-AI categories recorded PLANNED in src/master-network-registry.ts.`,
    gap: 'DISCOVERED gap: no canonical DeAI family or major; DePIN/Compute is adjacent only.',
    observe: 'NOT_CONNECTED', turnsOn: 'Owner ruling to promote a DeAI major + verified provider; catalog/faded until then.' },
  { ...base, id: 'prediction', label: 'Prediction Markets', coverage: 'ALREADY_IN',
    familyIds: ['family-prediction-oracles'], majorIds: ['major-prediction-oracle-markets'],
    workspaceIds: ['prediction'],
    evidence: `Prediction / Oracles family + Prediction & Oracle Markets major in ${CORE}; Prediction Markets workspace in ${WS}.`,
    gap: 'Shares its single canonical major with oracles; no prediction-only major.',
    observe: 'UNKNOWN', turnsOn: 'Licensed/hooked venue + owner ruling; prices are observations, never orders from navigation.' },
  { ...base, id: 'oracles', label: 'Oracles', coverage: 'ALREADY_IN',
    familyIds: ['family-prediction-oracles'], majorIds: ['major-prediction-oracle-markets'],
    workspaceIds: ['oracle'],
    evidence: `Prediction / Oracles family + shared major in ${CORE}; Oracle Markets workspace in ${WS}.`,
    gap: 'Shares its single canonical major with prediction markets; no oracle-only major.',
    observe: 'UNKNOWN', turnsOn: 'Verified feed hookup per oracle; stale/unfetched feed = NO_DATA, never zero.' },
  { ...base, id: 'gamefi', label: 'GameFi', coverage: 'FAMILY_ONLY_GAP',
    familyIds: ['family-gamefi-socialfi-media'], majorIds: [],
    workspaceIds: ['gamefi'],
    evidence: `GameFi / SocialFi / Media family in ${CORE} (no canonical major); GameFi workspace in ${WS}.`,
    gap: 'DISCOVERED gap: family exists with zero canonical majors; shared with SocialFi/Media.',
    observe: 'UNKNOWN', turnsOn: 'Owner ruling to promote GameFi majors; no game joined or asset bought from navigation.' },
  { ...base, id: 'socialfi', label: 'SocialFi', coverage: 'FAMILY_ONLY_GAP',
    familyIds: ['family-gamefi-socialfi-media'], majorIds: [],
    workspaceIds: ['socialfi'],
    evidence: `GameFi / SocialFi / Media family in ${CORE} (no canonical major); SocialFi workspace in ${WS}.`,
    gap: 'DISCOVERED gap: family exists with zero canonical majors; shared with GameFi/Media.',
    observe: 'UNKNOWN', turnsOn: 'Owner ruling to promote SocialFi majors; no account joined from navigation.' },
  { ...base, id: 'btcfi', label: 'BTCFi', coverage: 'ALREADY_IN',
    familyIds: ['family-btcfi'], majorIds: ['major-btcfi'],
    workspaceIds: ['btcfi'],
    evidence: `BTCFi family + BTCFi major in ${CORE}; BTCFi workspace in ${WS}.`,
    gap: 'NONE', observe: 'UNKNOWN',
    turnsOn: 'Wallet/venue hookup + owner ruling; wrapped/bridged BTC redemption risk named first.' },
  { ...base, id: 'identity', label: 'Identity / Privacy', coverage: 'FAMILY_ONLY_GAP',
    familyIds: ['family-privacy-identity'], majorIds: [],
    workspaceIds: ['identity'],
    evidence: `Privacy / Identity Infrastructure family in ${CORE} (no canonical major); Identity Infrastructure workspace in ${WS}.`,
    gap: 'DISCOVERED gap: family exists with zero canonical majors.',
    observe: 'UNKNOWN', turnsOn: 'Owner ruling to promote identity majors; no credential/ID step from navigation, ID steps are his tap.' },
  { ...base, id: 'security', label: 'Security', coverage: 'WORKSPACE_ONLY_GAP',
    familyIds: ['family-insurance-risk', 'family-wallet-asset-operations'], majorIds: [],
    workspaceIds: ['security'],
    evidence: `Crypto Security workspace in ${WS}; token safety leg in ${FN} (dex.token-info-safety); asset-permission major is adjacent in ${CORE}.`,
    gap: 'DISCOVERED gap: no canonical security family or major; insurance/risk and asset permissions are adjacent only. Cross-cutting control, not an activity.',
    observe: 'OBSERVE_RECORDED', turnsOn: 'Owner ruling to promote a security major, or keep as cross-cutting control navigation.' },
  { ...base, id: 'risk', label: 'Risk', coverage: 'WORKSPACE_ONLY_GAP',
    familyIds: ['family-insurance-risk'], majorIds: [],
    workspaceIds: ['risk'],
    evidence: `Crypto Risk Command Center workspace in ${WS}; Insurance / Risk Markets family is adjacent in ${CORE}.`,
    gap: 'DISCOVERED gap: no canonical risk family or major of its own. Cross-cutting control (caps/stops/diversification), not an activity.',
    observe: 'UNKNOWN', turnsOn: 'Owner ruling to promote a risk major, or keep as cross-cutting control navigation.' },
  { ...base, id: 'portfolio', label: 'Portfolio / Positions', coverage: 'WORKSPACE_ONLY_GAP',
    familyIds: ['family-wallet-asset-operations'], majorIds: [],
    workspaceIds: ['portfolio', 'positions'],
    evidence: `Crypto Portfolio + Crypto Positions workspaces in ${WS}; Hold & Store Assets major is adjacent in ${CORE}; balance/positions recorded NO_DATA_BY_DESIGN in ${FN}.`,
    gap: 'DISCOVERED gap: no canonical portfolio/positions major. Cross-cutting view over holdings; unconnected = NO_DATA, never $0.',
    observe: 'NOT_CONNECTED', turnsOn: 'Account/wallet connection ruling; until then NO_DATA, never a fake balance.' },
];

/** Derived counts — never hand-typed; parts must sum to the total. */
export function dexCexAreasSummary(): {
  total: number;
  alreadyIn: number;
  familyOnlyGap: number;
  workspaceOnlyGap: number;
  discoveredGaps: number;
  wired: 0;
  canExecute: false;
} {
  const by = (c: DexCexAreaCoverage) =>
    DEX_CEX_OPERATIONAL_AREAS.filter((a) => a.coverage === c).length;
  const familyOnlyGap = by('FAMILY_ONLY_GAP');
  const workspaceOnlyGap = by('WORKSPACE_ONLY_GAP');
  return {
    total: DEX_CEX_OPERATIONAL_AREAS.length,
    alreadyIn: by('ALREADY_IN'),
    familyOnlyGap,
    workspaceOnlyGap,
    discoveredGaps: familyOnlyGap + workspaceOnlyGap,
    wired: 0,
    canExecute: DEX_CEX_AREAS_CAN_EXECUTE,
  };
}

/** Honesty + hierarchy validator: empty array means clean. */
export function dexCexAreasProblems(
  areas: readonly DexCexOperationalArea[] = DEX_CEX_OPERATIONAL_AREAS,
): string[] {
  const problems: string[] = [];
  if (ENCYCLOPEDIA_FAMILIES.length !== 28) {
    problems.push(`canonical families ${ENCYCLOPEDIA_FAMILIES.length} != 28`);
  }
  if (CANONICAL_60.length !== 60) {
    problems.push(`canonical majors ${CANONICAL_60.length} != 60`);
  }
  const familyIds = new Set(ENCYCLOPEDIA_FAMILIES.map((f) => f.id));
  const majorById = new Map(CANONICAL_60.map((m) => [m.id, m]));
  const seen = new Set<string>();
  for (const a of areas) {
    if (seen.has(a.id)) problems.push(`duplicate area id ${a.id}`);
    seen.add(a.id);
    if (!a.label || !a.evidence || !a.gap || !a.turnsOn) {
      problems.push(`${a.id}: missing label/evidence/gap/turnsOn`);
    }
    if (a.workspaceIds.length === 0) problems.push(`${a.id}: no workspace evidence`);
    for (const f of a.familyIds) {
      if (!familyIds.has(f)) problems.push(`${a.id}: unknown canonical family ${f}`);
    }
    for (const m of a.majorIds) {
      const major = majorById.get(m);
      if (!major) problems.push(`${a.id}: unknown canonical major ${m}`);
      else if (!a.familyIds.includes(major.family)) {
        problems.push(`${a.id}: major ${m} family ${major.family} not in familyIds`);
      }
    }
    if (a.coverage === 'ALREADY_IN' && a.majorIds.length === 0) {
      problems.push(`${a.id}: ALREADY_IN needs canonical major(s)`);
    }
    if (a.coverage !== 'ALREADY_IN') {
      if (a.majorIds.length !== 0) problems.push(`${a.id}: GAP coverage must not claim majors`);
      if (!a.gap.startsWith('DISCOVERED gap')) problems.push(`${a.id}: gap must be DISCOVERED`);
    }
    if (a.state !== 'NOT_CONNECTED') problems.push(`${a.id}: state must be NOT_CONNECTED`);
    if (!a.faded || !a.inert) problems.push(`${a.id}: unhooked area must be faded and inert`);
    if (a.canExecute !== false) problems.push(`${a.id}: canExecute must be false`);
  }
  if (areas === DEX_CEX_OPERATIONAL_AREAS) {
    const s = dexCexAreasSummary();
    if (s.alreadyIn + s.discoveredGaps !== s.total) {
      problems.push(`coverage parts do not sum to total ${s.total}`);
    }
  }
  return problems;
}

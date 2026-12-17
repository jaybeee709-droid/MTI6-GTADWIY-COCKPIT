/* MTI6 Master Wallet Stack — Daniel's 12-layer multi-chain wallet design
 * (paste 2026-12-16 21:07 EST), reconciled with the live React platform.
 *
 * This is a wallet OPERATING SYSTEM record, not a wallet: MTI6 stores no
 * seed phrase, no private key, and no signing authority. Every layer is a
 * logical category, not a wallet to purchase or create. Wallet EXECUTE is
 * disabled by design; canExecuteTransaction() always returns false.
 * No public wallet address is recorded yet, so every balance is NO_DATA,
 * never $0.00. A wallet's existence guarantees no earnings. */

export type WalletLayerId =
  | 'master-hub' | 'evm' | 'solana' | 'bitcoin' | 'connectors'
  | 'hardware' | 'smart-contract' | 'trading' | 'defi' | 'earnings'
  | 'treasury' | 'security-recovery';

export type WalletLayerStatus = 'RECORD_ONLY' | 'NOT_CONNECTED' | 'PURCHASE_GATED';

export interface WalletLayer {
  id: WalletLayerId;
  order: number;
  name: string;
  purpose: string;
  chains: readonly string[];
  status: WalletLayerStatus;
  execution: 'DISABLED';
  /** Logical category only — never a wallet MTI6 creates or buys. */
  logicalCategoryOnly: true;
  gateReason: string;
}

export const WALLET_LAYERS: readonly WalletLayer[] = [
  { id: 'master-hub', order: 1, name: 'Master Wallet Hub', purpose: 'Central management of all wallets', chains: [], status: 'RECORD_ONLY', execution: 'DISABLED', logicalCategoryOnly: true, gateReason: 'Record layer; no wallet is connected until Daniel registers a public address.' },
  { id: 'evm', order: 2, name: 'EVM Wallets', purpose: 'Ethereum, Base, Arbitrum, Polygon, BNB Chain', chains: ['ethereum', 'base', 'arbitrum', 'polygon', 'bnb'], status: 'NOT_CONNECTED', execution: 'DISABLED', logicalCategoryOnly: true, gateReason: 'Watch-only after Daniel supplies a public address; signing stays in his wallet app.' },
  { id: 'solana', order: 3, name: 'Solana Wallets', purpose: 'SOL, SPL tokens, Solana DeFi observation', chains: ['solana'], status: 'NOT_CONNECTED', execution: 'DISABLED', logicalCategoryOnly: true, gateReason: 'Watch-only after a public address; no key material in MTI6.' },
  { id: 'bitcoin', order: 4, name: 'Bitcoin Wallets', purpose: 'BTC and Bitcoin-native assets, observation only', chains: ['bitcoin'], status: 'NOT_CONNECTED', execution: 'DISABLED', logicalCategoryOnly: true, gateReason: 'PSBT records only; signing happens in Daniel\u2019s own wallet, never here.' },
  { id: 'connectors', order: 5, name: 'Multi-Chain Connectors', purpose: 'Connect external wallets read-only', chains: [], status: 'NOT_CONNECTED', execution: 'DISABLED', logicalCategoryOnly: true, gateReason: 'Reown project id name is in Netlify; connection not live-tested, never claimed live.' },
  { id: 'hardware', order: 6, name: 'Hardware Wallets', purpose: 'Secure long-term asset storage', chains: [], status: 'PURCHASE_GATED', execution: 'DISABLED', logicalCategoryOnly: true, gateReason: 'Trezor later, only if Daniel decides to buy one; no purchase authorized.' },
  { id: 'smart-contract', order: 7, name: 'Smart Contract Wallets', purpose: 'Advanced permissions and account controls (Safe)', chains: ['ethereum'], status: 'NOT_CONNECTED', execution: 'DISABLED', logicalCategoryOnly: true, gateReason: 'Design record only; deploying a Safe needs Daniel\u2019s explicit ruling.' },
  { id: 'trading', order: 8, name: 'Trading Wallets', purpose: 'Trading, swaps, arbitrage — observation and proposals only', chains: [], status: 'RECORD_ONLY', execution: 'DISABLED', logicalCategoryOnly: true, gateReason: 'No trade, swap, or arbitrage executes from MTI6; proposals end at PREPARED.' },
  { id: 'defi', order: 9, name: 'DeFi Wallets', purpose: 'Staking, farming, lending, liquidity — observation only', chains: [], status: 'RECORD_ONLY', execution: 'DISABLED', logicalCategoryOnly: true, gateReason: 'Rates are NOT_CONNECTED; no APY or return figure is derived.' },
  { id: 'earnings', order: 10, name: 'Earnings Wallets', purpose: 'Track income by activity and source, verified only', chains: [], status: 'RECORD_ONLY', execution: 'DISABLED', logicalCategoryOnly: true, gateReason: 'Earnings proven: none. A wallet guarantees no earnings.' },
  { id: 'treasury', order: 11, name: 'Treasury Wallets', purpose: 'Profits, reserves, operating capital — record only', chains: [], status: 'RECORD_ONLY', execution: 'DISABLED', logicalCategoryOnly: true, gateReason: 'No funds move; Cash App spending money stays separate from crypto.' },
  { id: 'security-recovery', order: 12, name: 'Security & Recovery', purpose: 'Approvals, monitoring, recovery procedures', chains: [], status: 'RECORD_ONLY', execution: 'DISABLED', logicalCategoryOnly: true, gateReason: 'Recovery secrets are never collected, stored, or requested by MTI6.' },
];

/* Technology records: standards MTI6 reads against. Records only — naming a
 * standard does not connect it. */
export interface WalletTechRecord {
  id: string;
  name: string;
  role: string;
  status: 'RECORD_ONLY' | 'NOT_CONNECTED' | 'CONFIGURED_UNTESTED';
  note: string;
}

export const WALLET_TECH: readonly WalletTechRecord[] = [
  { id: 'eip-1193', name: 'EIP-1193', role: 'EVM provider interface (read calls)', status: 'RECORD_ONLY', note: 'Read methods only; signing methods are never invoked.' },
  { id: 'eip-6963', name: 'EIP-6963', role: 'Multi-wallet discovery in browser', status: 'RECORD_ONLY', note: 'Discovery is observation, not connection authority.' },
  { id: 'reown-appkit', name: 'Reown AppKit / WalletConnect', role: 'Wallet connectivity', status: 'CONFIGURED_UNTESTED', note: 'Project id name in Netlify (VITE_MTI6_REOWN_PROJECT_ID); not live-tested.' },
  { id: 'viem', name: 'Viem', role: 'Blockchain read interactions', status: 'RECORD_ONLY', note: 'Public-client reads only; no wallet client, no signer.' },
  { id: 'safe', name: 'Safe', role: 'Smart accounts', status: 'NOT_CONNECTED', note: 'No Safe deployed; needs Daniel\u2019s ruling first.' },
  { id: 'solana-wallet-standard', name: 'Solana Wallet Standard', role: 'Solana wallet discovery', status: 'RECORD_ONLY', note: 'Discovery record; signing stays in the wallet app.' },
  { id: 'psbt', name: 'PSBT (BIP-174)', role: 'Bitcoin partially-signed transaction records', status: 'RECORD_ONLY', note: 'MTI6 may hold an unsigned proposal record; it never signs or broadcasts.' },
  { id: 'portfolio-engine', name: 'Unified Portfolio Engine', role: 'Read-only wallet intelligence', status: 'RECORD_ONLY', note: 'Aggregates only measured reads; unconnected amounts are NO_DATA.' },
];

/* Recommended wallets, in Daniel's order. Same app under different emails =
 * separate accounts, both recorded (his rule, 2026-12-16). */
export interface RecommendedWallet {
  rank: number;
  app: string;
  purpose: string;
  layers: readonly WalletLayerId[];
  status: 'ACCOUNT_EVIDENCE' | 'RECOMMENDED_NOT_CREATED' | 'PURCHASE_GATED_LATER';
  accounts: readonly { scope: string; evidence: string }[];
  earningsGuaranteed: false;
  note: string;
}

export const RECOMMENDED_WALLETS: readonly RecommendedWallet[] = [
  {
    rank: 1, app: 'MetaMask',
    purpose: 'First wallet: EVM hub for Ethereum, Base, Arbitrum, Polygon, BNB Chain',
    layers: ['evm', 'connectors', 'defi'],
    status: 'ACCOUNT_EVIDENCE',
    accounts: [
      { scope: 'Danieljrich169@gmail.com', evidence: 'MetaMask account evidence in that mailbox' },
      { scope: 'jaysonb0777@gmail.com', evidence: 'MetaMask Sign in with Google 2026-07-27' },
    ],
    earningsGuaranteed: false,
    note: 'Two emails = two separate accounts, both kept. Watch-only once Daniel gives a public address; seed phrase never requested.',
  },
  {
    rank: 2, app: 'Phantom',
    purpose: 'Second wallet: Solana home for SOL and SPL tokens, also multi-chain',
    layers: ['solana', 'connectors'],
    status: 'RECOMMENDED_NOT_CREATED',
    accounts: [],
    earningsGuaranteed: false,
    note: 'No account evidence yet; create only when Daniel says so, free app, keys stay in Phantom.',
  },
  {
    rank: 3, app: 'Coinbase',
    purpose: 'Third: exchange account and Base-chain on-ramp observation',
    layers: ['evm', 'earnings', 'treasury'],
    status: 'ACCOUNT_EVIDENCE',
    accounts: [
      { scope: 'Danieljrich169@gmail.com', evidence: 'Coinbase account evidence in that mailbox' },
      { scope: 'jonesside21.dr@gmail.com', evidence: 'Marketing mail only, not account evidence' },
      { scope: 'jaysonb0777@gmail.com', evidence: 'Marketing mail only, not account evidence' },
    ],
    earningsGuaranteed: false,
    note: 'Only the rich169 scope has account evidence; marketing-only scopes are never counted as accounts. No buying or moving assets from MTI6.',
  },
  {
    rank: 4, app: 'Trezor',
    purpose: 'Later: hardware wallet for long-term cold storage',
    layers: ['hardware', 'security-recovery', 'treasury'],
    status: 'PURCHASE_GATED_LATER',
    accounts: [],
    earningsGuaranteed: false,
    note: 'A purchase, so it waits for Daniel\u2019s specific yes and budget; nothing ordered.',
  },
];

/* STAR + Tribes permission levels. Level 4 exists on paper only. */
export interface WalletPermissionLevel {
  level: 1 | 2 | 3 | 4;
  name: 'Observe' | 'Analyze' | 'Prepare' | 'Execute';
  capabilities: readonly string[];
  state: 'DESIGN' | 'DISABLED_BY_DESIGN';
  note: string;
}

export const WALLET_PERMISSION_LEVELS: readonly WalletPermissionLevel[] = [
  { level: 1, name: 'Observe', capabilities: ['read balances', 'monitor transactions', 'track positions', 'calculate verified earnings'], state: 'DESIGN', note: 'Needs a public address from Daniel before any read is real.' },
  { level: 2, name: 'Analyze', capabilities: ['identify opportunities', 'calculate costs', 'evaluate risks', 'recommend transactions'], state: 'DESIGN', note: 'Recommendations are proposals, never instructions to a wallet.' },
  { level: 3, name: 'Prepare', capabilities: ['build transaction proposals', 'simulate transactions', 'present approval requests'], state: 'DESIGN', note: 'Proposals end at PREPARED; simulation is not execution.' },
  { level: 4, name: 'Execute', capabilities: ['sign and submit transactions'], state: 'DISABLED_BY_DESIGN', note: 'Disabled. STAR and Tribes never receive seed phrases or private keys; any future signing is Daniel\u2019s explicit ruling, in his own wallet.' },
];

export function walletExecutionAllowed(): false {
  return false;
}

/* Urban Wallet views: the financial command center surface. */
export interface UrbanWalletView {
  id: string;
  name: string;
  shows: string;
  dataState: 'NO_DATA' | 'RECORD_ONLY';
}

export const URBAN_WALLET_VIEWS: readonly UrbanWalletView[] = [
  { id: 'total-wealth', name: 'Total Wealth', shows: 'Aggregated measured balances only', dataState: 'NO_DATA' },
  { id: 'wallet-accounts', name: 'Wallet Accounts', shows: 'Registered public addresses per account scope', dataState: 'NO_DATA' },
  { id: 'trading-capital', name: 'Trading Capital', shows: 'Capital assigned to trading observation', dataState: 'NO_DATA' },
  { id: 'defi-capital', name: 'DeFi Capital', shows: 'Staking/farming/lending positions, read-only', dataState: 'NO_DATA' },
  { id: 'earnings-profits', name: 'Earnings & Profits', shows: 'Verified realized earnings only; none proven', dataState: 'RECORD_ONLY' },
  { id: 'treasury-reserves', name: 'Treasury & Reserves', shows: 'Reserves and operating capital records', dataState: 'NO_DATA' },
  { id: 'security-permissions', name: 'Security & Permissions', shows: 'Permission levels, approvals, monitoring', dataState: 'RECORD_ONLY' },
  { id: 'star-tribe-ops', name: 'STAR / Tribe Financial Operations', shows: 'Observe/Analyze/Prepare proposals; Execute disabled', dataState: 'RECORD_ONLY' },
];

/* Build order from the paste, reconciled: React app (not vanilla), registry
 * first, signing last and gated. */
export interface WalletBuildStep {
  step: number;
  name: string;
  state: 'DONE_RECORD' | 'NEXT' | 'WAITING_OWNER' | 'GATED';
  note: string;
}

export const WALLET_BUILD_ORDER: readonly WalletBuildStep[] = [
  { step: 1, name: 'Wallet Registry', state: 'DONE_RECORD', note: 'This module: layers, tech, recommended wallets, account scopes. No address recorded yet.' },
  { step: 2, name: 'Read-Only Wallet Intelligence', state: 'WAITING_OWNER', note: 'Needs Daniel\u2019s public wallet address and chains; balances stay NO_DATA until then.' },
  { step: 3, name: 'Portfolio Aggregator', state: 'NEXT', note: 'Aggregates measured reads only; unknown is never zero.' },
  { step: 4, name: 'Wallet Connection Manager', state: 'NEXT', note: 'Reown/EIP-6963 discovery records; connection needs Daniel\u2019s tap in his wallet.' },
  { step: 5, name: 'Security & Permission Engine', state: 'DONE_RECORD', note: 'Four levels recorded; Execute disabled by design.' },
  { step: 6, name: 'Transaction Simulator', state: 'NEXT', note: 'Proposal costing only; a simulation never becomes a transaction.' },
  { step: 7, name: 'Owner-Approved Transactions', state: 'GATED', note: 'Separate explicit authorization required; not granted.' },
  { step: 8, name: 'STAR Wallet Orchestration', state: 'GATED', note: 'Observe/Analyze/Prepare only until Daniel rules otherwise.' },
];

/* Registry + aggregator + simulator: pure logic over records Daniel may
 * register later. No address is invented here. */
export interface RegisteredWallet {
  app: string;
  accountScope: string;
  publicAddress: string | null;
  chains: readonly string[];
}

export const WALLET_REGISTRY: readonly RegisteredWallet[] = RECOMMENDED_WALLETS
  .flatMap((w) => w.accounts.map((a) => ({
    app: w.app,
    accountScope: a.scope,
    publicAddress: null,
    chains: w.layers.includes('solana') ? ['solana'] : ['ethereum'],
  })));

export interface PortfolioSummary {
  registeredWallets: number;
  withPublicAddress: number;
  totalWealth: 'NO_DATA';
  note: string;
}

export function portfolioSummary(registry: readonly RegisteredWallet[] = WALLET_REGISTRY): PortfolioSummary {
  return {
    registeredWallets: registry.length,
    withPublicAddress: registry.filter((r) => r.publicAddress !== null).length,
    totalWealth: 'NO_DATA',
    note: 'No measured balance exists; NO_DATA is never shown as $0.00.',
  };
}

export interface TransactionProposal {
  kind: string;
  state: 'PREPARED';
  execution: 'DISABLED';
  simulatedCostUsd: null;
  note: string;
}

/** Simulator: proposal record only. Cost stays null (UNMEASURED) until a
 * real read-only quote exists; it never signs, submits, or broadcasts. */
export function simulateProposal(kind: string): TransactionProposal {
  return {
    kind,
    state: 'PREPARED',
    execution: 'DISABLED',
    simulatedCostUsd: null,
    note: 'Proposal only. Daniel approves in his own wallet if he ever chooses; MTI6 cannot execute.',
  };
}

export function masterWalletStackProblems(
  layers: readonly WalletLayer[] = WALLET_LAYERS,
  wallets: readonly RecommendedWallet[] = RECOMMENDED_WALLETS,
  levels: readonly WalletPermissionLevel[] = WALLET_PERMISSION_LEVELS,
): string[] {
  const problems: string[] = [];
  if (layers.length !== 12) problems.push(`expected 12 layers, got ${layers.length}`);
  if (new Set(layers.map((l) => l.id)).size !== layers.length) problems.push('duplicate layer id');
  layers.forEach((l, i) => {
    if (l.order !== i + 1) problems.push(`${l.id}: order drift`);
    if (l.execution !== 'DISABLED') problems.push(`${l.id}: execution not DISABLED`);
    if (!l.logicalCategoryOnly) problems.push(`${l.id}: not logical-category-only`);
    if (!l.gateReason) problems.push(`${l.id}: missing gate reason`);
  });
  const hardware = layers.find((l) => l.id === 'hardware');
  if (hardware && hardware.status !== 'PURCHASE_GATED') problems.push('hardware layer must be PURCHASE_GATED');
  const order = wallets.map((w) => w.app);
  if (JSON.stringify(order) !== JSON.stringify(['MetaMask', 'Phantom', 'Coinbase', 'Trezor'])) {
    problems.push(`recommended order drift: ${order.join(',')}`);
  }
  wallets.forEach((w) => {
    if (w.earningsGuaranteed !== false) problems.push(`${w.app}: earnings must never be guaranteed`);
  });
  const trezor = wallets.find((w) => w.app === 'Trezor');
  if (trezor && trezor.status !== 'PURCHASE_GATED_LATER') problems.push('Trezor must be purchase-gated later');
  const exec = levels.find((l) => l.level === 4);
  if (!exec || exec.state !== 'DISABLED_BY_DESIGN') problems.push('Execute level must be DISABLED_BY_DESIGN');
  if (walletExecutionAllowed() !== false) problems.push('canExecuteTransaction must return false');
  return problems;
}

/* Fees & risks, dated records. Published wallet swap fees checked against
 * wallet help pages Oct-Nov 2026; Trezor US store holiday prices checked
 * 2026-12-01..15, sale stated to end 2027-01-05. Prices/fees change; these
 * records are dated, never live quotes. Gas, bridge, aggregator, spread,
 * slippage and price impact are extra and UNMEASURED here. */
export interface WalletFeeRecord {
  app: string;
  swapFeePct: number | null;
  feeKind: 'PUBLISHED_PCT' | 'UP_TO_PCT' | 'HARDWARE_PRICE';
  checkedDate: string;
  extraCosts: readonly string[];
  risks: readonly string[];
}

export const WALLET_FEES: readonly WalletFeeRecord[] = [
  { app: 'MetaMask', swapFeePct: 0.875, feeKind: 'PUBLISHED_PCT', checkedDate: '2026-11-09',
    extraCosts: ['network gas', 'bridge provider fee', 'price impact/slippage'],
    risks: ['hot wallet: phone/browser compromise risks funds', 'phishing approvals can drain tokens', 'seed phrase loss = funds loss, no recovery'] },
  { app: 'Phantom', swapFeePct: 0.85, feeKind: 'PUBLISHED_PCT', checkedDate: '2026-11-09',
    extraCosts: ['network fee', 'bridge fee on cross-chain', 'price impact'],
    risks: ['hot wallet risk as above', 'fee on most swaps, not all pairs', 'fake Phantom sites/apps steal phrases'] },
  { app: 'Coinbase', swapFeePct: 1, feeKind: 'UP_TO_PCT', checkedDate: '2026-11-09',
    extraCosts: ['DEX aggregator fee', 'network fee', 'exchange spread/fees separate'],
    risks: ['exchange account is custodial: account freeze/hack risk', 'up-to fee is a ceiling, actual varies', 'marketing mail is not account proof'] },
  { app: 'Trezor', swapFeePct: null, feeKind: 'HARDWARE_PRICE', checkedDate: '2026-12-15',
    extraCosts: ['shipping', 'tax', 'network fees when sending'],
    risks: ['buy only direct from trezor.io; tampered reseller devices exist', 'device + backup both lost = funds loss', 'promo price expires; list price applies after'] },
];

export interface TrezorPriceRecord {
  model: string;
  listUsd: number;
  promoUsd: number;
  promoEnds: string;
  checkedDate: string;
  purchase: 'PURCHASE_GATED_LATER';
}

export const TREZOR_PRICES: readonly TrezorPriceRecord[] = [
  { model: 'Trezor Safe 3', listUsd: 59, promoUsd: 39, promoEnds: '2027-01-05', checkedDate: '2026-12-15', purchase: 'PURCHASE_GATED_LATER' },
  { model: 'Trezor Safe 5', listUsd: 129, promoUsd: 79, promoEnds: '2027-01-05', checkedDate: '2026-12-15', purchase: 'PURCHASE_GATED_LATER' },
  { model: 'Trezor Safe 7', listUsd: 249, promoUsd: 179, promoEnds: '2027-01-05', checkedDate: '2026-12-15', purchase: 'PURCHASE_GATED_LATER' },
];

/* Cost engine: pure arithmetic over HYPOTHETICAL inputs. A round trip pays
 * the wallet fee twice, so a move must clear fees + gas + slippage before
 * it is even break-even. Inadequate expected edge is REJECTED as a proposal.
 * Nothing here is a quote, a prediction, or earnings. */
export interface RoundTripInput {
  app: string;
  amountUsd: number;
  /** Hypothetical gross edge in percent, labelled hypothetical by caller. */
  hypotheticalEdgePct: number;
  /** Hypothetical gas+bridge+slippage percent; null = UNMEASURED. */
  otherCostsPct: number | null;
}

export interface RoundTripVerdict {
  label: 'HYPOTHETICAL_EXAMPLE';
  app: string;
  feePctOneWay: number | null;
  roundTripFeePct: number | null;
  breakEvenEdgePct: number | null;
  verdict: 'REJECT_INADEQUATE' | 'REJECT_UNMEASURED_COSTS' | 'PROPOSAL_ONLY_CLEARS_COSTS';
  execution: 'DISABLED';
  note: string;
}

export function roundTripCost(input: RoundTripInput): RoundTripVerdict {
  const fee = WALLET_FEES.find((f) => f.app === input.app)?.swapFeePct ?? null;
  const base = { label: 'HYPOTHETICAL_EXAMPLE' as const, app: input.app, execution: 'DISABLED' as const };
  if (fee === null || input.otherCostsPct === null) {
    return { ...base, feePctOneWay: fee, roundTripFeePct: fee === null ? null : fee * 2,
      breakEvenEdgePct: null, verdict: 'REJECT_UNMEASURED_COSTS',
      note: 'Costs UNMEASURED (UNKNOWN is not zero): proposal rejected until real dated costs exist. Hypothetical example only.' };
  }
  const roundTrip = fee * 2 + input.otherCostsPct;
  const clears = input.hypotheticalEdgePct > roundTrip;
  return { ...base, feePctOneWay: fee, roundTripFeePct: fee * 2, breakEvenEdgePct: roundTrip,
    verdict: clears ? 'PROPOSAL_ONLY_CLEARS_COSTS' : 'REJECT_INADEQUATE',
    note: clears
      ? 'Hypothetical edge clears hypothetical costs on paper only; still a proposal, never execution, no earnings promised.'
      : 'Hypothetical edge does not clear round-trip fees and costs: rejected. Hypothetical example only.' };
}

/** Labelled hypothetical examples: $1,000 at published fees, before gas. */
export const HYPOTHETICAL_FEE_EXAMPLES = WALLET_FEES
  .filter((f) => f.swapFeePct !== null)
  .map((f) => ({
    label: 'HYPOTHETICAL_EXAMPLE' as const,
    app: f.app,
    amountUsd: 1000,
    oneWayFeeUsd: Math.round(1000 * (f.swapFeePct as number)) / 100,
    note: 'Published fee applied to a round number; not a quote, gas/bridge/slippage extra.',
  }));

/* STAR controls over the wallet stack: observe/analyze/prepare only. */
export interface StarWalletControl {
  id: string;
  name: string;
  level: 1 | 2 | 3;
  state: 'DESIGN' | 'RECORD_ONLY';
  guardrail: string;
}

export const STAR_WALLET_CONTROLS: readonly StarWalletControl[] = [
  { id: 'star-observe-balances', name: 'Observe balances and activity', level: 1, state: 'DESIGN', guardrail: 'Public address from Daniel first; NO_DATA until measured.' },
  { id: 'star-fee-watch', name: 'Watch fees, gas and spreads', level: 2, state: 'RECORD_ONLY', guardrail: 'Dated records only; stale fees labelled with check date.' },
  { id: 'star-cost-check', name: 'Run round-trip cost check', level: 2, state: 'RECORD_ONLY', guardrail: 'Rejects inadequate or unmeasured-cost proposals automatically.' },
  { id: 'star-risk-alerts', name: 'Risk and approval alerts', level: 2, state: 'DESIGN', guardrail: 'Alerts only; STAR never approves or revokes on-chain.' },
  { id: 'star-prepare-proposal', name: 'Prepare transaction proposal', level: 3, state: 'DESIGN', guardrail: 'Ends at PREPARED; Daniel signs in his own wallet or not at all.' },
  { id: 'star-emergency-pause', name: 'Emergency pause of proposals', level: 3, state: 'RECORD_ONLY', guardrail: 'Pauses MTI6 proposals; cannot freeze Daniel\u2019s own wallet.' },
];

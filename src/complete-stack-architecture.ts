/* MTI6 Complete Stack Architecture (Daniel paste 2026-12-16
 * 21:12): the COMPLETE stack, not a starter stack,
 * stripped-down version or MVP. Complete architecture from
 * the beginning; controlled activation afterward.
 *
 * Three distinct things, never conflated:
 *  - FULL STACK: everything the finished platform needs
 *    (the 20 layers and their components below — nothing is
 *    removed just because it is not ready for activation).
 *  - IMPLEMENTATION STATUS: what actually exists versus
 *    what remains to be built.
 *  - ACTIVATION STATUS: what is connected, tested,
 *    authorized and operational.
 *
 * A layer can be fully designed, partially built and not
 * connected at the same time. That is honest, not stripped.
 * Financial execution stays DISABLED; activation of gated
 * layers needs Daniel's specific ruling, never a tap alone.
 * Existing development checkpoint is preserved — no restart,
 * no rewrite, main/PR #1/production untouched. */

export const EXECUTION_STATE = 'DISABLED' as const;
export const STACK_PRINCIPLE =
  'Complete architecture from the beginning. Controlled activation afterward.' as const;
export const PERMANENT_OBJECTIVE =
  'One sovereign, expandable ecosystem where STAR, the Tribes, DEX and CEX World, World Globe, financial infrastructure, intelligence, security and automation operate through a unified architecture.' as const;

export type ImplementationStatus =
  | 'BUILT' | 'PARTIAL' | 'RECORD_ONLY' | 'NOT_BUILT';
export type ActivationStatus =
  | 'ACTIVE' | 'PARTIAL' | 'NOT_CONNECTED' | 'GATED' | 'DISABLED';

export interface StackLayer {
  number: number;
  id: string;
  label: string;
  /** Full-stack components. Never stripped for readiness. */
  components: string[];
  implementation: ImplementationStatus;
  activation: ActivationStatus;
  /** Dated evidence for the statuses above; names only. */
  evidence: string;
  /** What controlled activation still requires. */
  activationGate: string;
  /** True when Daniel's specific ruling is required. */
  ownerRulingRequired: boolean;
  strippedForMvp: false;
}

const L = (
  number: number, id: string, label: string, components: string[],
  implementation: ImplementationStatus, activation: ActivationStatus,
  evidence: string, activationGate: string, ownerRulingRequired = false,
): StackLayer => ({
  number, id, label, components, implementation, activation,
  evidence, activationGate, ownerRulingRequired, strippedForMvp: false,
});

export const STACK_LAYERS: StackLayer[] = [
  L(1, 'command-center', 'Command Center',
    ['Master Cockpit', 'World Globe / World Map', 'Mission Control', 'Settings roadmap', 'Universal controls and contextual zoom'],
    'BUILT', 'PARTIAL',
    '25 screens, mobile parity 25/25 structure; Deploy Preview loads to owner lock 2026-12-16; Galaxy rendered proof UNMEASURED',
    'Daniel preview unlock and Galaxy device checks'),
  L(2, 'artificial-intelligence', 'Artificial Intelligence',
    ['STAR coordinator', '12 principal Tribes', '7 Angels oversight', 'Dynamically scalable workers', 'Workforce OS and missions'],
    'PARTIAL', 'GATED',
    'STAR partially implemented and governed, not autonomous; worker runtime on hold pending WF-1A-3 shape evidence; Angels record layer, no autonomous operations',
    'Runtime ruling and workforce authorization', true),
  L(3, 'world-engine', 'World Engine',
    ['Global intelligence', 'Relationships and dependency mapping', 'Geography', 'Canonical truth layer', 'Provenance'],
    'BUILT', 'PARTIAL',
    'Live resolver record 2026-12-16: 976 nodes / 1,026 edges; frozen snapshot 892 / 960 kept separate, never merged',
    'Live-feed activation per source, dated probe before any LIVE claim'),
  L(4, 'crypto-world', 'DEX and CEX World',
    ['60 historical major activities', '28 families', 'Expandable types, strategies, actions, sub-actions', 'DEX observation registry', 'DISCOVERED_BUT_UNCLASSIFIED holding'],
    'BUILT', 'PARTIAL',
    'Encyclopedia census 2,784 records; DEX58 = 53+2+3+0, flips 0, execution DISABLED',
    'DEX-flip ruling for any execution-class change', true),
  L(5, 'wallet-infrastructure', 'Wallet Infrastructure',
    ['Multichain wallet stack (12 logical layers)', 'EVM, Solana and Bitcoin wallets', 'Hardware wallets', 'Smart contract wallets', 'Portfolio intelligence, watch-only'],
    'PARTIAL', 'NOT_CONNECTED',
    'Watch-only preparation, 35-chain RPC record, NO_DATA balances, no public address recorded, EXECUTE disabled by design',
    'Daniel public address and chains ruling; never seed or private key', true),
  L(6, 'financial-operations', 'Financial Operations',
    ['Trading', 'Swaps and arbitrage', 'Lending and staking', 'Liquidity', 'Derivatives', 'Transaction simulation and proposals'],
    'RECORD_ONLY', 'DISABLED',
    'Observation and PREPARED proposals only, record 2026-12-16; canExecuteTransaction() always false; zero providers carry financial execution',
    'Separate explicit financial-execution authorization; not granted', true),
  L(7, 'earning-engines', 'Earning Engines',
    ['Crypto earnings observation', 'Legitimate web earnings', 'Rewards', 'Opportunities pipeline', 'Earning walkthroughs 1-19'],
    'PARTIAL', 'PARTIAL',
    'Walkthroughs complete 2026-12-16 as observation-only surfaces; pipeline ends at PREPARED; numeric returns forbidden; earnings proven: none',
    'Verified measured events before any earnings claim; execution gated', true),
  L(8, 'automation', 'Automation',
    ['Bot orchestration', 'Workflows and scheduling', 'Monitoring', 'Browser Manager', 'Lane roll-forward'],
    'PARTIAL', 'GATED',
    'Browser Manager Stage 0 record 2026-12-16: shadow/observe only, WOULD_ALLOW/WOULD_DENY, no live fetch; bots do not browse, sign in or submit forms',
    'Browser live-fetch ruling; runtime ruling', true),
  L(9, 'intelligence', 'Intelligence',
    ['Research', 'Analytics', 'Forecasting', 'Risk evaluation', 'Discovery and verification pipeline'],
    'PARTIAL', 'PARTIAL',
    'Discovery pipeline DISCOVER to MONITOR on record; candidates never auto-activate accounts, paid services or permissions',
    'Per-source licence, quota and cost verification before activation'),
  L(10, 'infrastructure', 'Infrastructure',
    ['APIs and gateway', 'Databases', 'Hosting and deployment', 'Cloud computing', 'RPC federation', 'Wireless and network registry'],
    'PARTIAL', 'PARTIAL',
    'Netlify preview and Cloudflare control plane (gate OFF); CoinGecko, CoinMarketCap, NASA FIRMS, Solana, FX, DNS live-tested 2026-12-16; 45 canonical live RPC chains probed; free-signup queue in progress',
    'Key placement dashboard-to-Netlify then gateway test per provider'),
  L(11, 'security', 'Security',
    ['Authentication and owner lock', 'Encryption and secret handling', 'Permissions', 'Audit hash chain', 'Emergency controls', 'Alert priority system'],
    'PARTIAL', 'PARTIAL',
    'Owner lock Google plus app password, verified 2026-12-16; F1/F2/F3/F5 landed, enforcement OFF; keys in Netlify secrets and Secure Vault only, never chat or code',
    'Enforcement and F2-OPEN-1 importer rulings', true),
  L(12, 'development', 'Development',
    ['GitHub development branch', 'Development environments and worktrees', 'Testing sweeps', 'Deployment preview', 'Exact-code preservation'],
    'BUILT', 'ACTIVE',
    'All 97 waves pushed on development; main frozen at initial shell; PR #1 open, unmerged, on hold; CI green not claimed unless checked',
    'Push approval card per push; main/PR #1/production need specific yes', true),
  L(13, 'communications', 'Communications',
    ['Voice', 'Chat', 'Notifications', 'Authorized device integration', 'Sound and Voice Studio'],
    'PARTIAL', 'NOT_CONNECTED',
    'Sonic Engine and studio preferences local record 2026-12-16; push notifications NOT_CONNECTED honestly; device terminal deferred',
    'Push provider and device pairing with Daniel approval', true),
  L(14, 'visualization', 'Visualization',
    ['Interactive globe and World Map', 'Cockpit dashboards', 'Configurable interfaces', 'Appearance Studio', 'Toggles, selectors and zoom panels'],
    'BUILT', 'PARTIAL',
    '25 screens with 168-control declutter record; exact 11-token palette; rendered 360px and Galaxy proof UNMEASURED',
    'Daniel device visual checks; appearance never changes canonical state'),
  L(15, 'knowledge', 'Knowledge',
    ['Encyclopedia', 'Searchable records', 'Discovery and verification', 'Governed read path', 'Bot knowledge'],
    'BUILT', 'PARTIAL',
    '2,784-record census with provenance and secret-shaped refusal; known direct-adapter bypass, F2-OPEN-1 open',
    'F2-OPEN-1 ruling per importer', true),
  L(16, 'data-infrastructure', 'Data Infrastructure',
    ['Live feeds', 'Market data', 'Blockchain data', 'Historical records', '61 data families', 'Network fallback engine'],
    'PARTIAL', 'PARTIAL',
    '61 data families on record, most NOT_CONNECTED with UNKNOWN licence/quota; measured live legs dated 2026-12-16 only',
    'Licence/quota verification, free key, dated live test per family'),
  L(17, 'cost-engine', 'Cost Engine',
    ['Swap, network, bridge and slippage fees', 'Subscriptions and operating costs', 'Round-trip profitability', 'Fee monitor and profit calculator', 'Risk and scam scanning'],
    'PARTIAL', 'NOT_CONNECTED',
    'Wallet fee records dated 2026-12-16 (MetaMask, Phantom, Coinbase, Trezor); hypothetical examples labelled; no measured round-trip yet',
    'Measured quotes before any net-profit claim; purchases gated', true),
  L(18, 'asset-management', 'Asset Management',
    ['Positions', 'Balances', 'Tracking', 'Reporting', 'Treasury and reserves views'],
    'PARTIAL', 'NOT_CONNECTED',
    'Amounts NO_DATA, never $0.00; Cash App spending kept separate from crypto wallets; no address recorded',
    'Public address and read-only connection ruling', true),
  L(19, 'expansion', 'Expansion',
    ['Mobile applications (Expo/React Native)', 'Additional AI providers', 'Computing', 'Robotics and physical/IoT', 'Portable Local/Hybrid/Cloud'],
    'PARTIAL', 'GATED',
    'Mobile parity surfaces landed, Galaxy persistence UNMEASURED; provider independence, excluded providers absent; VPS-free for now',
    'Device proof; paid infrastructure needs Daniel go-ahead', true),
  L(20, 'sovereign-controls', 'Sovereign Controls',
    ['Daniel owner permissions', 'Private control plane', 'System governance', 'Reserved gates', 'Constitution and rulings record'],
    'BUILT', 'PARTIAL',
    'Constitution v1 ratified 2026-12-07 as vision/design; capability model money movement OWNER_ONLY in design; enforcement OFF until separately authorized',
    'Each reserved gate needs Daniel specific yes; silence is not approval', true),
];

/* ---------- Controlled activation pipeline ---------- */

export const ACTIVATION_PIPELINE = [
  'DISCOVER', 'RESEARCH', 'VERIFY', 'COMPARE', 'CLASSIFY',
  'PROPOSE', 'APPROVE', 'INTEGRATE', 'TEST', 'MONITOR',
] as const;

/** Activation never skips approval for gated layers. */
export function canActivate(
  layer: StackLayer,
  opts: { ownerApproved: boolean; licenceVerified: boolean; liveTested: boolean },
): { allowed: boolean; reason: string } {
  if (layer.activation === 'DISABLED') {
    return { allowed: false, reason: 'DISABLED by design; separate authorization required' };
  }
  if (layer.ownerRulingRequired && !opts.ownerApproved) {
    return { allowed: false, reason: 'Daniel specific ruling required' };
  }
  if (!opts.licenceVerified) {
    return { allowed: false, reason: 'Licence/quota/cost unverified (UNKNOWN is not unlimited)' };
  }
  if (!opts.liveTested) {
    return { allowed: false, reason: 'No dated live test; KEY STORED is not connected' };
  }
  return { allowed: true, reason: 'Approved, verified and tested' };
}

/* ---------- Derived status (never invented percentages) ---------- */

export interface StackSummary {
  layers: number;
  components: number;
  implementation: Record<ImplementationStatus, number>;
  activation: Record<ActivationStatus, number>;
  ownerRulingRequired: number;
  strippedLayers: number;
}

export function stackSummary(layers: StackLayer[] = STACK_LAYERS): StackSummary {
  const implementation: Record<ImplementationStatus, number> = {
    BUILT: 0, PARTIAL: 0, RECORD_ONLY: 0, NOT_BUILT: 0,
  };
  const activation: Record<ActivationStatus, number> = {
    ACTIVE: 0, PARTIAL: 0, NOT_CONNECTED: 0, GATED: 0, DISABLED: 0,
  };
  for (const l of layers) {
    implementation[l.implementation] += 1;
    activation[l.activation] += 1;
  }
  return {
    layers: layers.length,
    components: layers.reduce((n, l) => n + l.components.length, 0),
    implementation,
    activation,
    ownerRulingRequired: layers.filter((l) => l.ownerRulingRequired).length,
    strippedLayers: layers.filter((l) => l.strippedForMvp).length,
  };
}

/** Full / implementation / activation kept as three answers. */
export function layerAnswers(layer: StackLayer): {
  fullStack: string; implementation: string; activation: string;
} {
  return {
    fullStack: `${layer.components.length} components designed, none stripped`,
    implementation: layer.implementation,
    activation: layer.activation,
  };
}

export function completeStackProblems(
  layers: StackLayer[] = STACK_LAYERS,
): string[] {
  const problems: string[] = [];
  if (layers.length !== 20) problems.push(`expected 20 layers, got ${layers.length}`);
  const ids = new Set(layers.map((l) => l.id));
  if (ids.size !== layers.length) problems.push('duplicate layer ids');
  layers.forEach((l, i) => {
    if (l.number !== i + 1) problems.push(`${l.id}: number ${l.number} != ${i + 1}`);
    if (l.components.length < 3) problems.push(`${l.id}: full stack stripped below 3 components`);
    if (l.strippedForMvp) problems.push(`${l.id}: stripped for MVP`);
    if (!l.evidence || !/\d{4}-\d{2}-\d{2}|UNMEASURED|NO_DATA|DISABLED|on hold|record/i.test(l.evidence)) {
      problems.push(`${l.id}: evidence missing or undated`);
    }
    if (!l.activationGate) problems.push(`${l.id}: activation gate missing`);
    if (l.activation === 'ACTIVE' && l.implementation !== 'BUILT') {
      problems.push(`${l.id}: ACTIVE without BUILT implementation`);
    }
  });
  const financial = layers.find((l) => l.id === 'financial-operations');
  if (!financial || financial.activation !== 'DISABLED' || !financial.ownerRulingRequired) {
    problems.push('financial operations must stay DISABLED and owner-gated');
  }
  const text = JSON.stringify(layers).toLowerCase();
  if (text.includes('deep' + 'seek')) problems.push('excluded provider present');
  if (EXECUTION_STATE !== 'DISABLED') problems.push('execution not disabled');
  return problems;
}

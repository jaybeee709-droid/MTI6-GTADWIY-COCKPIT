/* STAR crypto routing (2026-12-12, package 2).
 * "show derivatives / open staking / go to yield" routes to the
 * correct master category / workspace panel on the Globe overlay
 * (and the Crypto Globe 58). Deterministic alias table over the
 * canonical 58 + 8 categories; unknown targets route nowhere and
 * say so. The pending route is session-persisted so the overlay
 * can consume it after navigation mounts the Globe. */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { CRYPTO_CATEGORIES, categoryForWorkspace } from './crypto-categories';

export interface CryptoRoute {
  categoryId: string;
  workspaceId: string | null;
  label: string;
  reply: string;
}

const CATEGORY_ALIASES: Record<string, string> = {
  command: 'command', 'command center': 'command',
  core: 'core', intelligence: 'core',
  trading: 'trading', trade: 'trading',
  routing: 'routing', bridges: 'routing', bridge: 'routing', 'cross chain': 'routing', 'cross-chain': 'routing',
  yield: 'yield', yields: 'yield', capital: 'yield',
  derivatives: 'derivatives', derivative: 'derivatives', perps: 'derivatives',
  infrastructure: 'infrastructure', infra: 'infrastructure', 'network earning': 'infrastructure',
  specialized: 'specialized', 'specialized economies': 'specialized',
};

const WORKSPACE_ALIASES: Record<string, string> = {
  staking: 'staking', 'liquid staking': 'liquid-staking', restaking: 'restaking',
  lending: 'lending', borrowing: 'borrowing', liquidations: 'liquidations',
  vaults: 'vaults', 'yield farming': 'yield-farming', farming: 'yield-farming',
  'yield trading': 'yield-trading', 'yield aggregation': 'yield-aggregation',
  liquidity: 'liquidity', 'structured credit': 'structured-credit',
  swap: 'swap', arbitrage: 'arbitrage', 'flash loans': 'flash-loans', 'flash loan': 'flash-loans',
  perpetuals: 'perpetuals', futures: 'futures', options: 'options',
  synthetics: 'synthetics-cdp', margin: 'margin-leverage', leverage: 'margin-leverage',
  mining: 'mining', validators: 'validators', nodes: 'nodes', rpc: 'rpc-infrastructure',
  depin: 'depin', btcfi: 'btcfi', rwa: 'rwa', nftfi: 'nftfi', gamefi: 'gamefi',
  socialfi: 'socialfi', prediction: 'prediction', 'prediction markets': 'prediction',
  oracle: 'oracle', insurance: 'insurance', governance: 'governance',
  gauges: 'gauges', payments: 'payments', markets: 'markets-assets', assets: 'markets-assets',
  networks: 'networks', chains: 'networks', protocols: 'protocols',
  opportunities: 'opportunities', positions: 'positions', portfolio: 'portfolio',
  risk: 'risk', security: 'security', encyclopedia: 'encyclopedia',
  'live data': 'live-data', 'bot operations': 'bot-ops', bots: 'bot-ops',
  'dex aggregation': 'dex-aggregation', cex: 'cex-intelligence',
  'crypto globe': 'globe', home: 'home',
};

const VERB = /\b(show|open|go to|take me to|bring up|display|view)\b/;

export function parseCryptoRoute(raw: string): CryptoRoute | null {
  const q = ` ${raw.toLowerCase().replace(/[^a-z0-9 /-]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  if (!VERB.test(q)) return null;
  // Longest alias first so "liquid staking" beats "staking",
  // "yield trading" beats the yield category.
  const wsHit = Object.entries(WORKSPACE_ALIASES)
    .sort((a, b) => b[0].length - a[0].length)
    .find(([alias]) => q.includes(` ${alias} `) || q.includes(` ${alias}s `));
  if (wsHit) {
    const w = CRYPTO_WORKSPACES.find((x) => x.id === wsHit[1]);
    const cat = categoryForWorkspace(wsHit[1]);
    if (w && cat) return {
      categoryId: cat.id, workspaceId: w.id, label: w.title,
      reply: `Opening ${w.title} (${cat.label}) on the Globe — the panel shows its real governed data or its honest NO_DATA state. Nothing is executed.`,
    };
  }
  const catHit = Object.entries(CATEGORY_ALIASES)
    .sort((a, b) => b[0].length - a[0].length)
    .find(([alias]) => q.includes(` ${alias} `));
  if (catHit) {
    const cat = CRYPTO_CATEGORIES.find((c) => c.id === catHit[1]);
    if (cat) return {
      categoryId: cat.id, workspaceId: null, label: cat.label,
      reply: `Opening the ${cat.label} category on the Globe — ${cat.workspaceIds.length} workspaces. Pick one and its panel pops open. Nothing is executed.`,
    };
  }
  return null;
}

export const PENDING_ROUTE_KEY = 'mti6_crypto_route_v1';

export function storePendingRoute(route: CryptoRoute): void {
  try { sessionStorage.setItem(PENDING_ROUTE_KEY, JSON.stringify(route)); } catch { /* session only */ }
  try { window.dispatchEvent(new CustomEvent('mti6:crypto-route', { detail: route })); } catch { /* no window */ }
}

export function consumePendingRoute(): CryptoRoute | null {
  try {
    const raw = sessionStorage.getItem(PENDING_ROUTE_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(PENDING_ROUTE_KEY);
    const r = JSON.parse(raw) as CryptoRoute;
    return r && typeof r.categoryId === 'string' ? r : null;
  } catch {
    return null;
  }
}

/* GLOBE EDGE SCREENS (Daniel Dec 31): put those screens to tap on
 * around the globe edge with the twinkling stars, like the screens
 * made there for Crypto World (CryptoGlobe58: 58 named screens
 * pinned outside the sphere, thin line to a twinkling star at the
 * globe edge). This ring carries the 15 unique DEX/CEX dashboards
 * (unique-dex-cex-dashboards-20261231 ids) + Earnings World = 16
 * tappable twinkling-star screens around the globe edge: circle
 * icon + label, tap opens that screen. Honest state only: figures
 * NO_DATA until the named governed feed answers, PREPARED/paper
 * only, execution DISABLED, canExecute false, Daniel approves and
 * signs. Colour law: violet #8B5CFF selected/STAR, green #32D74B
 * profits/verified only (never an accent, never absence), red
 * confirmed-active alerts only (never an accent), amber #FFB020
 * watch/paper, #00B7FF live data, base #050505. Twinkle is
 * decoration only — it never encodes a price, profit or alert. */

export interface GlobeEdgeScreen {
  id: string;            // unique dashboard id, or 'earnings-world'
  label: string;         // short label on the globe edge
  title: string;
  icon: string;          // circle-icon initials/symbol, no copied logos
  accent: string;        // identity accent, colour-law safe
  group: 'DEX' | 'CEX' | 'PERPS' | 'PAPER' | 'OBSERVE' | 'WALLET' | 'EARNINGS';
  mode: 'PREPARED' | 'PAPER' | 'OBSERVE';
  readiness: 'RUNS_TODAY' | 'CATALOG' | 'MISSING_LEG' | 'DANIEL_STEP';
  opens: string;         // what a tap opens
  emptyState: string;    // honest NO_DATA wording
  fallback: string;      // always ends NO_DATA
}

const FB = 'Feed fails -> next provider -> stale labelled STALE -> NO_DATA.';

export const GLOBE_EDGE_SCREENS: GlobeEdgeScreen[] = [
  { id:'dex-swap', label:'DEX Swap', title:'DEX Swap Desk', icon:'⇄', accent:'#8B5CFF', group:'DEX', mode:'PREPARED', readiness:'RUNS_TODAY', opens:'unique dashboard dex-swap', emptyState:'NO DATA — no quote leg answered; nothing prepared.', fallback:FB },
  { id:'dex-pairs', label:'Pair Radar', title:'DEX Pair Radar', icon:'◎', accent:'#00C2A8', group:'DEX', mode:'OBSERVE', readiness:'RUNS_TODAY', opens:'unique dashboard dex-pairs', emptyState:'NO DATA — pair radar could not be read.', fallback:FB },
  { id:'dex-liquidity', label:'Liquidity', title:'Liquidity Pools', icon:'≋', accent:'#3D7BFF', group:'DEX', mode:'OBSERVE', readiness:'RUNS_TODAY', opens:'unique dashboard dex-liquidity', emptyState:'NO DATA — pool levels unmeasured, shown UNKNOWN.', fallback:FB },
  { id:'dex-safety', label:'Safety', title:'Token Safety Shield', icon:'⛨', accent:'#D9A441', group:'DEX', mode:'OBSERVE', readiness:'RUNS_TODAY', opens:'unique dashboard dex-safety', emptyState:'NO DATA — safety could not be read; unknown is not safe.', fallback:FB },
  { id:'cex-spot', label:'CEX Spot', title:'CEX Spot Terminal', icon:'₿', accent:'#00B7FF', group:'CEX', mode:'OBSERVE', readiness:'RUNS_TODAY', opens:'unique dashboard cex-spot', emptyState:'NO DATA — spot price unmeasured, never $0.00.', fallback:FB },
  { id:'cex-orderbook', label:'Orderbook', title:'Orderbook Depth', icon:'☰', accent:'#6C7BFF', group:'CEX', mode:'OBSERVE', readiness:'MISSING_LEG', opens:'unique dashboard cex-orderbook', emptyState:'NO DATA — book feed not wired; no fake levels.', fallback:FB },
  { id:'cex-tape', label:'Trades Tape', title:'Trades Tape', icon:'≣', accent:'#E35CA8', group:'CEX', mode:'OBSERVE', readiness:'MISSING_LEG', opens:'unique dashboard cex-tape', emptyState:'NO DATA — tape leg not wired; no invented trades.', fallback:FB },
  { id:'perps-funding', label:'Perps Funding', title:'Perps Funding Board', icon:'%', accent:'#FF8A3D', group:'PERPS', mode:'OBSERVE', readiness:'RUNS_TODAY', opens:'unique dashboard perps-funding', emptyState:'NO DATA — funding unmeasured, shown UNKNOWN.', fallback:FB },
  { id:'fixed-time', label:'Fixed-Time', title:'Fixed-Time Arena', icon:'◷', accent:'#7A4FD0', group:'PAPER', mode:'PAPER', readiness:'RUNS_TODAY', opens:'unique dashboard fixed-time', emptyState:'NO DATA — no lawful feed, round VOID_NO_DATA.', fallback:FB },
  { id:'paper-arena', label:'Paper Arena', title:'Paper Arena Ledger', icon:'✎', accent:'#B7791F', group:'PAPER', mode:'PAPER', readiness:'RUNS_TODAY', opens:'unique dashboard paper-arena', emptyState:'NO DATA — unpriced paper position PENDING_NO_DATA.', fallback:FB },
  { id:'arbitrage', label:'Arbitrage', title:'Arbitrage Spread Desk', icon:'⇋', accent:'#0091C7', group:'PAPER', mode:'PREPARED', readiness:'CATALOG', opens:'unique dashboard arbitrage', emptyState:'NO DATA — one leg unmeasured, spread UNKNOWN.', fallback:FB },
  { id:'yield', label:'Yield', title:'Yield Vaults', icon:'⚱', accent:'#C75B39', group:'OBSERVE', mode:'OBSERVE', readiness:'RUNS_TODAY', opens:'unique dashboard yield', emptyState:'NO DATA — yield unmeasured, shown UNKNOWN.', fallback:FB },
  { id:'alerts', label:'Alerts', title:'Alerts + Watchlist', icon:'♪', accent:'#FFB020', group:'OBSERVE', mode:'OBSERVE', readiness:'MISSING_LEG', opens:'unique dashboard alerts', emptyState:'NO DATA — unmeasured input never fires an alert.', fallback:FB },
  { id:'news', label:'News Wire', title:'Market News Wire', icon:'✉', accent:'#00B7FF', group:'OBSERVE', mode:'OBSERVE', readiness:'CATALOG', opens:'unique dashboard news', emptyState:'NO DATA — wire could not be read.', fallback:FB },
  { id:'wallet-watch', label:'Wallet Watch', title:'Wallet Watch', icon:'▣', accent:'#8B5CFF', group:'WALLET', mode:'PREPARED', readiness:'DANIEL_STEP', opens:'unique dashboard wallet-watch', emptyState:'NO DATA — no public watch address pasted yet.', fallback:FB },
  { id:'earnings-world', label:'Earnings', title:'Earnings World', icon:'$', accent:'#D9A441', group:'EARNINGS', mode:'PREPARED', readiness:'RUNS_TODAY', opens:'Earnings World (466 ventures catalog)', emptyState:'NO DATA — earnings catalog could not be read; profit UNKNOWN.', fallback:FB },
];

/** Deterministic ring position (percent of stage) + twinkle timing.
 *  Angle 0 = top, clockwise, evenly spaced like the CryptoGlobe58
 *  pins. Radius 44% puts the tappable screen at the globe edge. */
export function globeEdgePosition(index: number, total = GLOBE_EDGE_SCREENS.length) {
  const angleDeg = (index / total) * 360 - 90;
  const rad = (angleDeg * Math.PI) / 180;
  return {
    angleDeg,
    xPct: 50 + 44 * Math.cos(rad),
    yPct: 50 + 44 * Math.sin(rad),
    starXPct: 50 + 36 * Math.cos(rad),
    starYPct: 50 + 36 * Math.sin(rad),
    twinkleDelayS: (index % 8) * 0.31,
    twinkleDurationS: 2.2 + (index % 5) * 0.35,
  };
}

export function globeEdgeCounts() {
  const by = (s: GlobeEdgeScreen['readiness']) => GLOBE_EDGE_SCREENS.filter(d => d.readiness === s).length;
  return {
    screens: GLOBE_EDGE_SCREENS.length,
    dexCexDashboards: GLOBE_EDGE_SCREENS.filter(d => d.id !== 'earnings-world').length,
    earnings: GLOBE_EDGE_SCREENS.filter(d => d.id === 'earnings-world').length,
    groups: new Set(GLOBE_EDGE_SCREENS.map(d => d.group)).size,
    runsToday: by('RUNS_TODAY'), catalog: by('CATALOG'),
    missingLeg: by('MISSING_LEG'), danielStep: by('DANIEL_STEP'),
    canExecute: false as const, execution: 'DISABLED' as const,
  };
}

export function validateGlobeEdgeScreens(): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  for (const d of GLOBE_EDGE_SCREENS) {
    if (ids.has(d.id)) bad.push(d.id + ': duplicate id');
    ids.add(d.id);
    if (!d.label || !d.title || !d.icon || !d.opens) bad.push(d.id + ': incomplete');
    if (!d.fallback.includes('NO_DATA') || !d.emptyState.includes('NO DATA')) bad.push(d.id + ': honest empty state required');
    if (/^#(32D74B|FF3B30|FF0000|E53935)$/i.test(d.accent)) bad.push(d.id + ': accent breaks colour law');
  }
  for (const need of ['dex-swap','dex-pairs','dex-liquidity','dex-safety','cex-spot','cex-orderbook','cex-tape','perps-funding','fixed-time','paper-arena','arbitrage','yield','alerts','news','wallet-watch','earnings-world'])
    if (!ids.has(need)) bad.push(need + ': required globe-edge screen missing');
  return bad;
}

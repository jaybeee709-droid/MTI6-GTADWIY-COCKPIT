// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import React from 'react';
import { BookOpen, Bot, Camera, ChartColumn, Coins, Compass, Cpu, DollarSign, FolderKanban, Gauge, Gamepad2, Globe, Landmark, LayoutGrid, Library, ListChecks, Monitor, PieChart, Radar, Settings, Shield, Telescope, TrendingUp, User, Wallet, Wrench } from 'lucide-react';
import { isWebSearchUrl } from './search-web-leg';

// The manual web leg's provider lives in ONE seam
// (search-web-leg); re-exported here for existing callers.
export { webSearchUrl } from './search-web-leg';

export type ViewMode = 'Standard' | 'Advanced' | 'All';
export type ExecutionMode = 'Read-Only' | 'Paper / Sim' | 'Guarded Auto';

export type WorldId =
  | 'globe'
  | 'crypto'
  | 'earnings'
  | 'bots'
  | 'wallet'
  | 'opportunities'
  | 'positions'
  | 'encyclopedia'
  | 'security'
  | 'settings'
  | 'cockpit-status'
  | 'knowledge'
  | 'mission-tasks'
  | 'mission-projects'
  | 'resource-tracker'
  | 'crypto-market'
  | 'bot-profile'
  | 'operations'
  | 'accounts-finance'
  | 'web-bot-work'
  | 'data-analytics'
  | 'crypto-workspaces'
  | 'money-radar'
  | 'opportunity-dashboard'
  | 'gtadwiy'
  | 'cameras'
  | 'stocks'
  | 'markets';

export interface WorldDef {
  id: WorldId;
  label: string;
  tier: 'Standard' | 'Advanced';
  accent: string;
  icon: React.ReactNode;
}

export interface FloatingWin {
  id: WorldId;
  title: string;
  minimized: boolean;
}

/** A web tab kept by the cockpit (owner revision, 2026-11-23). The
 *  page itself opens in a real browser tab — most sites refuse to be
 *  embedded inside another app — while the cockpit keeps the tab
 *  strip: open, re-open, pin. Pinned tabs persist across sessions.
 *  v249: a tab keeps its query — `kind: 'search'` tabs re-run the
 *  manual web-leg search (provider seam: search-web-leg) from the
 *  stored query, `kind: 'page'` tabs keep
 *  the typed address. */
export interface WebTab {
  id: string;
  title: string;
  url: string;
  pinned: boolean;
  query: string;
  kind: 'search' | 'page';
}

/** Max tabs kept; when exceeded the oldest UNPINNED tab is evicted
 *  first and a pinned tab is never evicted (same rule as the v247
 *  pin store). */
export const MAX_WEB_TABS = 50;

/** Pinned tabs sort first, stably — the strip order is the stored
 *  order inside each group. */
export function sortWebTabs(tabs: WebTab[]): WebTab[] {
  return [...tabs].sort((a, b) => Number(b.pinned) - Number(a.pinned));
}

export type AmountPanel =
  | { mode: 'list' }
  | { mode: 'actions' | 'info' | 'earns'; code: string }
  | null;

export function loadWebTabs(): WebTab[] {
  try {
    const raw = localStorage.getItem('mti6-web-tabs-v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw) as WebTab[];
    if (!Array.isArray(parsed)) return [];
    const tabs = parsed
      .filter((t) => t && t.url && t.title)
      .map((t) => {
        // Old records have no kind/query — infer them, never drop the tab.
        const kind: WebTab['kind'] =
          t.kind === 'search' || t.kind === 'page'
            ? t.kind
            : isWebSearchUrl(t.url)
              ? 'search'
              : 'page';
        const query =
          typeof t.query === 'string' && t.query.trim()
            ? t.query
            : kind === 'search'
              ? t.title // a search tab's title IS its query
              : t.url.replace(/^https?:\/\//, '');
        return { ...t, pinned: t.pinned === true, query, kind };
      });
    // Enforce the cap on load too, evicting oldest unpinned first.
    const capped = sortWebTabs(tabs);
    while (capped.length > MAX_WEB_TABS) {
      const idx = capped.findIndex((t) => !t.pinned);
      if (idx === -1) break;
      capped.splice(idx, 1);
    }
    return capped;
  } catch {
    return [];
  }
}

export function loadDisplayCurrency(): string {
  try {
    return localStorage.getItem('mti6-display-currency-v1') ?? 'USD';
  } catch {
    return 'USD';
  }
}

export const WORLDS: WorldDef[] = [
  { id: 'globe', label: 'World Map', tier: 'Standard', accent: '#00B7FF', icon: <Globe className="h-4 w-4" /> },
  { id: 'crypto', label: 'DEX and CEX World', tier: 'Standard', accent: '#8B5CFF', icon: <Coins className="h-4 w-4" /> },
  { id: 'crypto-market', label: 'Crypto Market', tier: 'Standard', accent: '#8B5CFF', icon: <TrendingUp className="h-4 w-4" /> },
  { id: 'crypto-workspaces', label: 'Crypto Workspaces', tier: 'Advanced', accent: '#8B5CFF', icon: <LayoutGrid className="h-4 w-4" /> },
  { id: 'stocks', label: 'Stocks World', tier: 'Standard', accent: '#F5C542', icon: <TrendingUp className="h-4 w-4" /> },
  { id: 'markets', label: 'Markets World', tier: 'Standard', accent: '#00CFFF', icon: <Globe className="h-4 w-4" /> },
  { id: 'earnings', label: 'Earnings World', tier: 'Standard', accent: '#C8CFD8', icon: <DollarSign className="h-4 w-4" /> },
  { id: 'gtadwiy', label: "Yahawah's World", tier: 'Standard', accent: '#00B7FF', icon: <Gamepad2 className="h-4 w-4" /> },
  { id: 'bots', label: 'Bot Operations', tier: 'Advanced', accent: '#00B7FF', icon: <Bot className="h-4 w-4" /> },
  { id: 'wallet', label: 'Urban Wallet', tier: 'Standard', accent: '#00B7FF', icon: <Wallet className="h-4 w-4" /> },
  { id: 'opportunities', label: 'Opportunities', tier: 'Standard', accent: '#8B5CFF', icon: <Compass className="h-4 w-4" /> },
  { id: 'cameras', label: '📹 Live Feed / Cameras', tier: 'Standard', accent: '#5ED6C5', icon: <Camera className="h-4 w-4" /> },
  { id: 'positions', label: 'Positions & Assets', tier: 'Standard', accent: '#0080FF', icon: <PieChart className="h-4 w-4" /> },
  { id: 'encyclopedia', label: 'Encyclopedia', tier: 'Advanced', accent: '#8B5CFF', icon: <BookOpen className="h-4 w-4" /> },
  { id: 'security', label: 'Security World', tier: 'Advanced', accent: '#00B7FF', icon: <Shield className="h-4 w-4" /> },
  { id: 'settings', label: 'Settings World', tier: 'Standard', accent: '#B8B8B8', icon: <Settings className="h-4 w-4" /> },
  // Phase 1, package 4 — the 11 screens migrated in package 3, plus the
  // Crypto Workspaces index (22nd screen). Tier: Standard = everyday
  // command-center screens; Advanced = the rest. 'All' shows everything.
  { id: 'cockpit-status', label: 'Cockpit Status', tier: 'Standard', accent: '#00B7FF', icon: <Gauge className="h-4 w-4" /> },
  { id: 'knowledge', label: 'Knowledge', tier: 'Advanced', accent: '#8B5CFF', icon: <Library className="h-4 w-4" /> },
  { id: 'mission-tasks', label: 'Mission Control Tasks', tier: 'Standard', accent: '#00B7FF', icon: <ListChecks className="h-4 w-4" /> },
  { id: 'mission-projects', label: 'Mission Control Projects', tier: 'Standard', accent: '#00B7FF', icon: <FolderKanban className="h-4 w-4" /> },
  { id: 'resource-tracker', label: 'Resource Tracker', tier: 'Advanced', accent: '#0080FF', icon: <Cpu className="h-4 w-4" /> },
  { id: 'bot-profile', label: 'Bot Profile', tier: 'Advanced', accent: '#00B7FF', icon: <User className="h-4 w-4" /> },
  { id: 'operations', label: 'Operations', tier: 'Standard', accent: '#00B7FF', icon: <Wrench className="h-4 w-4" /> },
  { id: 'accounts-finance', label: 'Accounts & Finance', tier: 'Standard', accent: '#C8CFD8', icon: <Landmark className="h-4 w-4" /> },
  { id: 'web-bot-work', label: 'Web — Bot Work', tier: 'Advanced', accent: '#00B7FF', icon: <Monitor className="h-4 w-4" /> },
  { id: 'data-analytics', label: 'Data Analytics', tier: 'Standard', accent: '#8B5CFF', icon: <ChartColumn className="h-4 w-4" /> },
  // Lane 2 build, Dec 4, 2026 — Money Radar + Opportunity dashboard
  // (spec MTI6-Money-Radar-Opportunity-Dashboard-Spec-Draft-2026-12-04).
  // Standard tier: everyday command-center screens. Derived views
  // over existing stores; nothing here executes.
  { id: 'money-radar', label: 'Money Radar', tier: 'Standard', accent: '#00B7FF', icon: <Radar className="h-4 w-4" /> },
  { id: 'opportunity-dashboard', label: 'Opportunity Dashboard', tier: 'Standard', accent: '#8B5CFF', icon: <Telescope className="h-4 w-4" /> },
  // Owner Dec 14, 2026 — GTADWIY Free Roam: own major section, free-roam
  // layer over the World Engine reality layer.
];

/* Platform menu content (owner revision, 2026-11-23): the menu inside
 * the clickable logo shows EVERYTHING the platform does. The eleven
 * worlds get cards; the fourteen screens get compact rows. Every line
 * is an honest state, not a promise — feeds are NOT_CONNECTED,
 * holdings UNAVAILABLE, records UNVERIFIED, execution DISABLED. */
export const MENU_WORLD_IDS: WorldId[] = [
  'globe',
  'crypto',
  'stocks',
  'markets',
  'earnings',
  'gtadwiy',
  'bots',
  'wallet',
  'opportunities',
  'cameras',
  'positions',
  'encyclopedia',
  'security',
  'settings',
];

export const MENU_DESC: Record<WorldId, string> = {
  globe: 'The master surface — flat map, layers, real geography',
  crypto: '24 contents · 58 workspaces — feeds NOT_CONNECTED',
  earnings: '20 earning categories — catalogue, nothing live',
  bots: 'STAR + 12 Tribe principals — propose-only',
  wallet: 'Currencies & rails — no wallet connected',
  opportunities: 'Pipeline ends at PREPARED — none live',
  positions: 'Holdings UNAVAILABLE — nothing connected',
  encyclopedia: '2,784 activity records — all UNVERIFIED',
  security: 'AngelSecurity — alerts UNMEASURED in this build',
  settings: 'Cockpit preferences & shell options',
  'cockpit-status': 'Shell, data & connection status',
  knowledge: 'Notes, references & the record',
  'mission-tasks': 'Mission Control task board',
  'mission-projects': 'Mission Control project board',
  'resource-tracker': 'Provider registry & capability chains',
  'crypto-market': 'Market screens — feeds NOT_CONNECTED',
  'bot-profile': 'Bot identities, roles & assignments',
  operations: 'Operations console',
  'accounts-finance': 'Accounts, rails & finance profile',
  'web-bot-work': 'Web work queue for bots',
  'data-analytics': 'Charts & analysis',
  'crypto-workspaces': 'All 58 crypto workspaces',
  'money-radar': 'Scan surface — signals vs the stored baseline, feeds NOT_CONNECTED until a scan runs',
  'opportunity-dashboard': 'Pipeline ends at PREPARED — costs UNKNOWN, no return figures, nothing executes',
  stocks: '16 exchanges · 19 work screens · legal data/brokerage · paper/prepare-only · tax center',
  markets: 'Stocks + crypto together · one globe/portfolio/arena/tax · stock derivatives catalog · paper/prepare-only',
  cameras: 'Your car/body/room cameras — safety alerts, playback, officer view; nothing auto-shared',
  gtadwiy: "Yahawah's World Free Roam — businesses, floor plans conceptual, become any bot, minimap GPS",
};

/* Logo drawer groups (owner Dec 25 19:13): all crypto together,
 * cameras with safety, nothing lost — every WorldId exactly once. */
export const MENU_GROUPS: { title: string; ids: WorldId[] }[] = [
  { title: '🗺️ MAPS & WORLDS', ids: ['globe', 'gtadwiy', 'earnings'] },
  { title: '🪙 DEX AND CEX — ALL TOGETHER', ids: ['crypto', 'crypto-market', 'crypto-workspaces', 'wallet', 'positions', 'money-radar', 'data-analytics'] },
  { title: '🌐 MARKETS — STOCKS + CRYPTO TOGETHER', ids: ['markets', 'stocks'] },
  { title: '📹 CAMERAS & SAFETY', ids: ['cameras', 'security'] },
  { title: '💰 MONEY & OPPORTUNITIES', ids: ['opportunities', 'opportunity-dashboard', 'accounts-finance'] },
  { title: '🤖 BOTS & OPERATIONS', ids: ['bots', 'bot-profile', 'operations', 'mission-tasks', 'mission-projects', 'web-bot-work', 'resource-tracker', 'cockpit-status'] },
  { title: '📚 KNOWLEDGE & SETTINGS', ids: ['encyclopedia', 'knowledge', 'settings'] },
];

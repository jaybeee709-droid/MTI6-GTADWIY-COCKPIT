/* MTI6 settings + sidebar icons (Daniel Dec 31 2026, Cash App
 * screenshots as layout reference only — no copied assets/logos).
 * Settings rows: icon left + name + subtitle + chevron right,
 * grouped sections, rounded cards, black base #050505.
 * Sidebar/nav: an icon by every name, throughout the platform.
 * Colour law: violet #8B5CFF selected/STAR/bots, green #32D74B
 * profits/verified only, red confirmed-active only, amber
 * #FFB020 watch/paper, cyan #00B7FF live accent, absence never
 * green. Design only: no personal/banking/family/health data,
 * no fake balances/accounts; honest states pass through. */
export const SETTINGS_SIDEBAR_EXECUTION = 'DISABLED' as const;
export function settingsSidebarCanExecute(): false { return false; }
export const SETTINGS_BASE = '#050505';
export const SETTINGS_SELECTED = '#8B5CFF';
export const SETTINGS_AMBER = '#FFB020';
export const SETTINGS_CYAN = '#00B7FF';

/* Inline SVG path data (24x24, stroke) drawn for MTI6 — generic
 * shapes only, no brand marks. Keyed by nav/settings name slug. */
export const NAV_ICON_PATHS: Record<string, string> = {
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z',
  crypto: 'M12 3v18M7 7c0-1.7 2.2-3 5-3s5 1.3 5 3-2.2 3-5 3-5 1.3-5 3 2.2 3 5 3 5-1.3 5-3',
  earnings: 'M4 19V9m6 10V5m6 14v-8m4 8H2',
  bots: 'M5 9h14v10H5zM12 9V4M8 4h8M9 14h.01M15 14h.01M9 17h6',
  star: 'm12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.4l6.1-.8L12 3Z',
  encyclopedia: 'M5 4h13v16H5zM5 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2M9 8h6M9 12h6',
  wallet: 'M4 7h16v12H4zM4 7a2 2 0 0 1 2-2h12M16 13h.01',
  cameras: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
  news: 'M5 5h12v14H5zM17 8h2v9a2 2 0 0 1-2 2M8 9h6M8 13h6M8 17h4',
  settings: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm8 3a8 8 0 0 1-.1 1.2l2 1.5-2 3.4-2.3-1a8 8 0 0 1-2 1.2L15.2 21h-4l-.4-2.7a8 8 0 0 1-2-1.2l-2.3 1-2-3.4 2-1.5A8 8 0 0 1 4 12a8 8 0 0 1 .1-1.2l-2-1.5 2-3.4 2.3 1a8 8 0 0 1 2-1.2L8.8 3h4l.4 2.7a8 8 0 0 1 2 1.2l2.3-1 2 3.4-2 1.5c.06.4.1.8.1 1.2Z',
  security: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Zm-3 9 2 2 4-4',
  privacy: 'M3 12c2.5-4 5.5-6 9-6s6.5 2 9 6c-2.5 4-5.5 6-9 6s-6.5-2-9-6Zm9 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-7-9 14 12',
  favorites: 'm12 4 2.3 4.8 5.2.7-3.8 3.6.9 5.1-4.6-2.5-4.6 2.5.9-5.1L4.5 9.5l5.2-.7L12 4Z',
  notifications: 'M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15L6 16Zm4 5a2 2 0 0 0 4 0',
  themes: 'M12 4a8 8 0 1 0 0 16c1.2 0 1.8-.8 1.8-1.7 0-.8-.6-1.3-.6-2.1 0-1 .8-1.7 2-1.7H17a4 4 0 0 0 4-4c0-3.6-4-6.5-9-6.5ZM7.5 10h.01M11 7.5h.01M15.5 9h.01',
  documents: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
  support: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v.01M9.5 10a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.7-.9 1.7',
  devices: 'M4 5h16v11H4zM9 20h6M12 16v4',
  passkeys: 'M14 10a4 4 0 1 0-4 4c.5 0 1-.1 1.4-.4L13 15h2v2h2v2h3v-3l-4.6-4.6c.1-.4.2-.9.2-1.4h-1.6Z',
  limits: 'M4 18 12 5l8 13H4Zm8-7v4m0 3h.01',
  shopping: 'M5 8h14l-1.2 11H6.2L5 8Zm4 0a3 3 0 0 1 6 0',
  promos: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm7 11 .9 2.6L22.5 17.5l-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9L19 14Z',
  linked: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 1 0-6-6l-1.5 1.5M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 1 0 6 6L12.5 17.5',
  keys: 'M14 10a4 4 0 1 0-4 4c.5 0 1-.1 1.4-.4L13 15h2v2h2v2h3v-3l-4.6-4.6c.1-.4.2-.9.2-1.4h-1.6Z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14',
  weather: 'M7 18a4 4 0 1 1 .6-7.96A5.5 5.5 0 0 1 18.3 12 3.5 3.5 0 0 1 17.5 18H7Z',
  voice: 'M12 4a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3Zm7 8a7 7 0 0 1-14 0M12 19v3',
  search: 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm4.5 10.5L21 21',
  home: 'm4 11 8-7 8 7v9h-6v-6H10v6H4v-9Z',
  missions: 'M5 21V4m0 1h12l-2.5 3.5L17 12H5',
  angels: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z',
  fallback: 'M12 5v14M5 12h14',
};

/* Name -> icon slug. Every sidebar/settings name resolves;
 * unknown names get the honest fallback glyph, never blank. */
const NAME_TO_ICON: Array<[RegExp, string]> = [
  [/world|globe|map/i, 'globe'], [/crypto|cex|dex|swap/i, 'crypto'],
  [/earn|money|income/i, 'earnings'], [/bot|worker|tribe/i, 'bots'],
  [/star/i, 'star'], [/encyclopedia|knowledge|library/i, 'encyclopedia'],
  [/wallet/i, 'wallet'], [/camera|pics|live feed/i, 'cameras'],
  [/news/i, 'news'], [/setting/i, 'settings'],
  [/security|lock|pin/i, 'security'], [/privacy/i, 'privacy'],
  [/favorite/i, 'favorites'], [/notification|alert/i, 'notifications'],
  [/theme|appearance|design/i, 'themes'], [/document|statement|paper/i, 'documents'],
  [/support|help/i, 'support'], [/device/i, 'devices'],
  [/passkey/i, 'passkeys'], [/limit/i, 'limits'],
  [/shop|store|commerce/i, 'shopping'], [/promo|invite|offer/i, 'promos'],
  [/linked|connect|hookup|connector/i, 'linked'], [/key|credential|api/i, 'keys'],
  [/weather/i, 'weather'], [/voice|audio/i, 'voice'],
  [/search/i, 'search'], [/home|start/i, 'home'],
  [/mission|goal|dream/i, 'missions'], [/angel/i, 'angels'],
];
export function navIconSlug(name: string): string {
  for (const [re, slug] of NAME_TO_ICON) if (re.test(name)) return slug;
  return 'fallback';
}
export function navIconPath(name: string): string {
  return NAV_ICON_PATHS[navIconSlug(name)] ?? NAV_ICON_PATHS.fallback;
}

/* Settings section groups in Cash App list order shape — existing
 * MTI6 sections only, no personal/banking/family/health rows. */
export interface SettingsRowSpec {
  id: string; name: string; subtitle?: string;
  state?: 'CATALOG' | 'NOT_CONNECTED' | 'UNKNOWN' | 'CONNECTED';
}
export interface SettingsGroupSpec { id: string; title: string; rows: SettingsRowSpec[] }
export const SETTINGS_GROUPS: SettingsGroupSpec[] = [
  { id: 'account', title: 'Account & settings', rows: [
    { id: 'security', name: 'Security', subtitle: 'Owner lock, PIN, Angels' },
    { id: 'privacy', name: 'Privacy', subtitle: 'Personal Session sealed, bots see existence only' },
    { id: 'passkeys', name: 'Passkeys', subtitle: 'Sign-in assist waits for your tap', state: 'UNKNOWN' },
    { id: 'devices', name: 'Your devices', subtitle: 'Galaxy A14 5G registered' },
    { id: 'limits', name: 'Limits', subtitle: 'Rate caps, budgets, 429/402 hard stop' },
  ]},
  { id: 'platform', title: 'Platform', rows: [
    { id: 'appearance', name: 'Themes', subtitle: 'Appearance, deep-space, colour law' },
    { id: 'notifications', name: 'Notifications', subtitle: 'Alerts only when confirmed' },
    { id: 'linked', name: 'Linked apps & businesses', subtitle: '113 hookups, providers named', state: 'CATALOG' },
    { id: 'keys', name: 'Secure Credentials', subtitle: 'Names and status only, never values' },
    { id: 'cameras', name: 'Cameras, Pics & Live Feeds', subtitle: 'Country, state, town, categories' },
  ]},
  { id: 'records', title: 'Records', rows: [
    { id: 'documents', name: 'Documents & statements', subtitle: 'Handoffs, manifests, backups' },
    { id: 'favorites', name: 'Favorites', subtitle: 'Pinned worlds and sources' },
    { id: 'promos', name: 'Promos & invites', subtitle: 'Referral and promo sources, prepare-only', state: 'CATALOG' },
    { id: 'shopping', name: 'Shopping', subtitle: 'Commerce approval before money', state: 'CATALOG' },
    { id: 'support', name: 'Support', subtitle: 'Help and honest states' },
  ]},
];
export function settingsSidebarProblems(
  groups: SettingsGroupSpec[] = SETTINGS_GROUPS,
): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const g of groups) {
    if (!g.title) out.push(`${g.id} group title missing`);
    for (const r of g.rows) {
      if (ids.has(r.id)) out.push(`${r.id} duplicate row`);
      ids.add(r.id);
      if (!r.name) out.push(`${r.id} name missing`);
      if (navIconSlug(r.name) === 'fallback' && !NAV_ICON_PATHS[r.id])
        out.push(`${r.id} no icon by name`);
      if (/bank|family|health|balance/i.test(r.name))
        out.push(`${r.id} personal domain row not allowed here`);
    }
  }
  if (SETTINGS_BASE !== '#050505') out.push('base not #050505');
  if (SETTINGS_SELECTED !== '#8B5CFF') out.push('selected not violet');
  return out;
}
export function settingsSidebarCounts() {
  const rows = SETTINGS_GROUPS.reduce((a, g) => a + g.rows.length, 0);
  return { groups: SETTINGS_GROUPS.length, rows,
    icons: Object.keys(NAV_ICON_PATHS).length,
    execution: 'DISABLED', connected: 0, live: 0 };
}

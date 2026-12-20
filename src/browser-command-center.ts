// Browser Command Center (owner, Dec 19 2026) — a visible
// Chrome/Edge-style browser surface inside MTI6 with permanently
// pinned Cash App / PayPal / Chime tabs. Honesty law: pinning is
// NOT connecting. No passwords, sessions, scraping or money access;
// balances NO_DATA (never $0); transfers DISABLED; CAN_EXECUTE=false.
// Sites refuse embedding, so pages open in a real browser tab —
// MTI6 keeps the tab strip, pins and permission indicators.
export const BROWSER_CC_CAN_EXECUTE = false as const;
export const BROWSER_CC_STORAGE_KEY = 'mti6-browser-cc-v1';

export interface FinanceTab {
  id: 'cash-app' | 'paypal' | 'chime';
  label: string;
  url: string;
  accent: string;
  status: 'NOT_CONNECTED';
  balance: 'NO_DATA';
  execution: 'DISABLED';
  /** Intelligence at build time: who watches, what risk, what bots may prepare. */
  intelligence: { assignedBot: string; risk: string; prepare: string };
}
export const FINANCE_TABS: FinanceTab[] = [
  { id: 'cash-app', label: 'Cash App', url: 'https://cash.app/', accent: '#00D632', status: 'NOT_CONNECTED', balance: 'NO_DATA', execution: 'DISABLED',
    intelligence: { assignedBot: 'STAR (monitor/prepare only)', risk: 'Spending money — kept separate from crypto wallet', prepare: 'Spending records + earning payout checklist' } },
  { id: 'paypal', label: 'PayPal', url: 'https://www.paypal.com/', accent: '#00B7FF', status: 'NOT_CONNECTED', balance: 'NO_DATA', execution: 'DISABLED',
    intelligence: { assignedBot: 'STAR (monitor/prepare only)', risk: 'Payouts API needs Business + approved access', prepare: 'Payment records + conversion cost comparison' } },
  { id: 'chime', label: 'Chime', url: 'https://www.chime.com/', accent: '#32D74B', status: 'NOT_CONNECTED', balance: 'NO_DATA', execution: 'DISABLED',
    intelligence: { assignedBot: 'STAR (monitor/prepare only)', risk: 'No money-movement API claimed', prepare: 'Deposit tracking + bill calendar' } },
];

export interface BotPermission { action: string; state: 'NOT_GRANTED' | 'PREPARE_ONLY' | 'DISABLED'; note: string }
export const BOT_PERMISSIONS: BotPermission[] = [
  { action: 'Monitor permitted account info', state: 'NOT_GRANTED', note: 'Needs provider-supported connection + owner grant' },
  { action: 'Track incoming payments', state: 'NOT_GRANTED', note: 'No connection yet — nothing tracked, nothing faked' },
  { action: 'Organize records / reports', state: 'PREPARE_ONLY', note: 'Bots prepare; owner reviews' },
  { action: 'Notify about activity', state: 'NOT_GRANTED', note: 'Only after a real connection exists' },
  { action: 'Transfer / purchase / pay', state: 'DISABLED', note: 'CAN_EXECUTE=false — owner only, separately authorized' },
];

export interface BrowserCcState { activeTab: string; pinned: string[]; expanded: boolean }
export const BROWSER_CC_DEFAULTS: BrowserCcState = {
  activeTab: 'home',
  pinned: FINANCE_TABS.map((t) => t.id),
  expanded: false,
};
export function parseBrowserCcState(raw: string | null): BrowserCcState {
  try {
    const p = JSON.parse(raw ?? '') as Partial<BrowserCcState>;
    const known = new Set(['home', ...FINANCE_TABS.map((t) => t.id)]);
    return {
      activeTab: typeof p.activeTab === 'string' && known.has(p.activeTab) ? p.activeTab : 'home',
      pinned: Array.isArray(p.pinned) ? [...new Set(p.pinned.filter((x): x is string => typeof x === 'string' && known.has(x) && x !== 'home'))] : [...BROWSER_CC_DEFAULTS.pinned],
      expanded: p.expanded === true,
    };
  } catch { return { ...BROWSER_CC_DEFAULTS, pinned: [...BROWSER_CC_DEFAULTS.pinned] }; }
}
export function loadBrowserCcState(): BrowserCcState {
  try { return parseBrowserCcState(localStorage.getItem(BROWSER_CC_STORAGE_KEY)); }
  catch { return parseBrowserCcState(null); }
}
export function saveBrowserCcState(s: BrowserCcState): void {
  try { localStorage.setItem(BROWSER_CC_STORAGE_KEY, JSON.stringify(s)); } catch { /* storage unavailable: session-only, never claimed saved */ }
}
/** Only https pages may be opened from the address bar. */
export function normalizeBrowserUrl(raw: string): string | null {
  const t = raw.trim();
  if (!t) return null;
  const withScheme = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  try {
    const u = new URL(withScheme);
    return u.protocol === 'https:' && u.hostname.includes('.') ? u.toString() : null;
  } catch { return null; }
}
export function validateBrowserCc(): string[] {
  const e: string[] = [];
  if (BROWSER_CC_CAN_EXECUTE !== false) e.push('CAN_EXECUTE must stay false');
  for (const t of FINANCE_TABS) {
    if (t.status !== 'NOT_CONNECTED' || t.balance !== 'NO_DATA' || t.execution !== 'DISABLED') e.push(`${t.id} honesty`);
    if (!t.url.startsWith('https://')) e.push(`${t.id} official https link`);
  }
  if (!BOT_PERMISSIONS.some((p) => p.action.startsWith('Transfer') && p.state === 'DISABLED')) e.push('transfers disabled');
  return e;
}

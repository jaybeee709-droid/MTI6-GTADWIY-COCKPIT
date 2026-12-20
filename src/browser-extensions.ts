// Browser Command Center — extensions registry + STAR Search news categories.
//
// Honesty contract: every entry is a directory card only. Nothing here is
// connected, logged in, scraped, or fetched. Opening an entry means the
// owner taps through to that service's official site and signs in there,
// in their own browser, with their own hands. No credentials, tokens,
// cookies, balances, or account data are collected, stored, or shown by
// this module, and no bot can act inside any of these services.
// CAN_EXECUTE is false: bots may only prepare (summarize, draft, queue a
// checklist) for owner review. UNKNOWN is never shown as zero or "live".

export const EXTENSIONS_CAN_EXECUTE = false as const;

export const EXTENSIONS_HONESTY_NOTE =
  'Directory only — every service below is NOT_CONNECTED. Tap opens the ' +
  'official site; sign-in is always the owner, on that site. No credentials, ' +
  'login, scraping, or network calls happen here. Bots are PREPARE_ONLY: ' +
  'they may draft and summarize for owner review, never send, spend, post, ' +
  'or change account settings. Intelligence components are planning ' +
  'estimates (0–100), not live measurements or a single verdict score.';

export type ExtensionCategoryId =
  | 'code' | 'mail' | 'drive' | 'privacy' | 'hosting' | 'finance'
  | 'productivity' | 'social' | 'cloud' | 'ai';

export type ExtensionRiskTier = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface ExtensionIntelligence {
  /** Planning-estimate components, each 0–100. Deliberately no single score. */
  components: {
    utility: number;       // day-to-day usefulness to the owner
    trust: number;         // maturity / official-channel confidence
    exposureRisk: number;  // harm if the account were compromised (higher = worse)
    automationFit: number; // how much prepare-only bot help makes sense
  };
  assignment: string; // tribe / bot label responsible for prepare-only watch
  strategy: string;   // how MTI6 should treat this service
}

export interface BrowserExtension {
  id: string;
  name: string;
  category: ExtensionCategoryId;
  blurb: string;
  officialUrl: string; // official https only
  status: 'NOT_CONNECTED';
  connectMode: 'OWNER_TAP_OFFICIAL_SITE';
  botAccess: 'PREPARE_ONLY';
  risk: ExtensionRiskTier;
  intelligence: ExtensionIntelligence;
}

export interface ExtensionCategory {
  id: ExtensionCategoryId;
  label: string;
  accent: string;
  blurb: string;
}

export const EXTENSION_CATEGORIES: readonly ExtensionCategory[] = [
  { id: 'code', label: 'Code', accent: '#38bdf8', blurb: 'Repos, issues, and source of truth.' },
  { id: 'mail', label: 'Mail', accent: '#22d3ee', blurb: 'All mailboxes, owner sign-in only.' },
  { id: 'drive', label: 'Drives', accent: '#60a5fa', blurb: 'All cloud drives and saved files.' },
  { id: 'privacy', label: 'Privacy & Network', accent: '#a78bfa', blurb: 'Tor and privacy tooling, official installs.' },
  { id: 'hosting', label: 'Hosting & Deploys', accent: '#34d399', blurb: 'Where MTI6 and sites are deployed.' },
  { id: 'finance', label: 'Finance', accent: '#fbbf24', blurb: 'Money apps. View on official site; never moved here.' },
  { id: 'productivity', label: 'Productivity', accent: '#93c5fd', blurb: 'Calendar, docs, notes, and team chat.' },
  { id: 'social', label: 'Social & Media', accent: '#f472b6', blurb: 'Video, social, messaging, and music.' },
  { id: 'cloud', label: 'Cloud & Backend', accent: '#fb923c', blurb: 'Cloud consoles and backend platforms.' },
  { id: 'ai', label: 'AI Providers', accent: '#c084fc', blurb: 'Model provider consoles. Keys stay with the owner.' },
];

// Compact rows: [id, name, category, blurb, officialUrl, risk, assignment,
// strategy, utility, trust, exposureRisk, automationFit]
type Row = readonly [string, string, ExtensionCategoryId, string, string,
  ExtensionRiskTier, string, string, number, number, number, number];

const ROWS: readonly Row[] = [
  ['github', 'GitHub', 'code', 'MTI6 repo, branches, PRs — source of truth.', 'https://github.com/', 'HIGH', 'JUDAH / repo-watch bot', 'Read status, draft PR notes; merges stay owner-gated.', 95, 92, 85, 80],
  ['gmail', 'Gmail', 'mail', 'Primary mailbox and Google account mail.', 'https://mail.google.com/', 'CRITICAL', 'LEVI / inbox-triage bot', 'Summarize security alerts; never send or reply as owner.', 95, 90, 95, 70],
  ['outlook-mail', 'Outlook Mail', 'mail', 'Microsoft mailbox.', 'https://outlook.live.com/', 'CRITICAL', 'LEVI / inbox-triage bot', 'Same triage rules as Gmail; owner reads and replies.', 70, 88, 90, 60],
  ['yahoo-mail', 'Yahoo Mail', 'mail', 'Yahoo mailbox.', 'https://mail.yahoo.com/', 'HIGH', 'LEVI / inbox-triage bot', 'Watch for account notices; no automated mail actions.', 45, 75, 80, 40],
  ['icloud-mail', 'iCloud Mail', 'mail', 'Apple iCloud mailbox.', 'https://www.icloud.com/mail', 'HIGH', 'LEVI / inbox-triage bot', 'Owner sign-in on Apple site only.', 45, 88, 85, 35],
  ['proton-mail', 'Proton Mail', 'mail', 'Encrypted Proton mailbox.', 'https://mail.proton.me/', 'HIGH', 'LEVI / inbox-triage bot', 'Privacy-first; bots never touch message content.', 55, 90, 85, 25],
  ['google-drive', 'Google Drive', 'drive', 'Saved MTI6 sets, docs, and backups.', 'https://drive.google.com/', 'CRITICAL', 'ISSACHAR / archive bot', 'Track save sets by name/date; owner uploads and shares.', 92, 90, 92, 65],
  ['onedrive', 'OneDrive', 'drive', 'Microsoft cloud drive and backups.', 'https://onedrive.live.com/', 'HIGH', 'ISSACHAR / archive bot', 'Mirror save checklist; no silent sync claims.', 70, 88, 85, 50],
  ['dropbox', 'Dropbox', 'drive', 'Dropbox files and shared folders.', 'https://www.dropbox.com/', 'HIGH', 'ISSACHAR / archive bot', 'Directory card only until owner connects on site.', 50, 85, 80, 40],
  ['icloud-drive', 'iCloud Drive', 'drive', 'Apple iCloud files.', 'https://www.icloud.com/iclouddrive', 'HIGH', 'ISSACHAR / archive bot', 'Owner sign-in on Apple site only.', 45, 88, 85, 30],
  ['tor', 'Tor', 'privacy', 'Tor Browser / network — official download and docs.', 'https://www.torproject.org/', 'MEDIUM', 'NAPHTALI / privacy-watch bot', 'Link to official Tor Project only; MTI6 does not route traffic through Tor or claim anonymity.', 60, 95, 40, 20],
  ['netlify', 'Netlify', 'hosting', 'MTI6 Deploy Previews and site hosting.', 'https://app.netlify.com/', 'HIGH', 'JUDAH / deploy-watch bot', 'Report preview/head status; deploys follow the pipeline gates.', 92, 88, 80, 75],
  ['cash-app', 'Cash App', 'finance', 'Cash App account on the official site.', 'https://cash.app/', 'CRITICAL', 'JOSEPH / finance-prep bot', 'Prepare-only: checklists and reminders. No balances shown, no money moved, ever, from MTI6.', 85, 85, 98, 15],
  ['paypal', 'PayPal', 'finance', 'PayPal account on the official site.', 'https://www.paypal.com/', 'CRITICAL', 'JOSEPH / finance-prep bot', 'Prepare-only. Owner signs in and approves everything on PayPal itself.', 80, 88, 98, 15],
  ['chime', 'Chime', 'finance', 'Chime banking on the official site.', 'https://www.chime.com/', 'CRITICAL', 'JOSEPH / finance-prep bot', 'Prepare-only. No balances, transfers, or credentials in MTI6.', 80, 85, 98, 15],
  ['google-calendar', 'Google Calendar', 'productivity', 'Schedule and reminders.', 'https://calendar.google.com/', 'HIGH', 'SIMEON / schedule-prep bot', 'Draft events for owner approval; nothing booked silently.', 85, 90, 75, 70],
  ['google-docs', 'Google Docs', 'productivity', 'Documents and written records.', 'https://docs.google.com/', 'HIGH', 'ISSACHAR / docs bot', 'Draft text for owner paste/review; owner owns the doc.', 80, 90, 80, 70],
  ['google-sheets', 'Google Sheets', 'productivity', 'Spreadsheets and tracking tables.', 'https://sheets.google.com/', 'HIGH', 'ISSACHAR / docs bot', 'Prepare tables as copy-paste; no silent edits.', 70, 90, 80, 65],
  ['youtube', 'YouTube', 'social', 'Video, channels, and uploads.', 'https://www.youtube.com/', 'MEDIUM', 'ASHER / media-watch bot', 'Curate watch lists; posting stays owner-only.', 75, 88, 60, 45],
  ['x', 'X', 'social', 'X (Twitter) feed and posts.', 'https://x.com/', 'HIGH', 'ASHER / media-watch bot', 'Draft posts for review; never post as owner.', 55, 70, 80, 40],
  ['discord', 'Discord', 'social', 'Servers and community chat.', 'https://discord.com/app', 'HIGH', 'ASHER / community bot', 'Summarize channels owner points to; no auto-messages.', 60, 82, 75, 45],
  ['telegram', 'Telegram', 'social', 'Telegram messaging (web).', 'https://web.telegram.org/', 'HIGH', 'ASHER / community bot', 'Owner chats; bots never message as owner.', 60, 80, 80, 30],
  ['spotify', 'Spotify', 'social', 'Music and podcasts.', 'https://open.spotify.com/', 'LOW', 'ASHER / media-watch bot', 'Playlist ideas only; playback is owner-controlled.', 65, 90, 35, 40],
  ['notion', 'Notion', 'productivity', 'Notes, wikis, and project pages.', 'https://www.notion.so/', 'HIGH', 'ISSACHAR / docs bot', 'Draft page content; owner pastes and publishes.', 65, 85, 75, 55],
  ['slack', 'Slack', 'productivity', 'Team chat and channels.', 'https://app.slack.com/', 'HIGH', 'SIMEON / comms-prep bot', 'Draft messages for review; never send as owner.', 55, 88, 80, 45],
  ['aws', 'AWS', 'cloud', 'Amazon Web Services console (free tier).', 'https://console.aws.amazon.com/', 'CRITICAL', 'GAD / cloud-watch bot', 'Cost/free-tier watch checklists; billing and keys are owner-only. Watch for surprise charges.', 75, 95, 95, 50],
  ['oracle-cloud', 'Oracle Cloud', 'cloud', 'Oracle Cloud console.', 'https://cloud.oracle.com/', 'CRITICAL', 'GAD / cloud-watch bot', 'Same guardrails as AWS: owner signs in, owner approves spend.', 55, 90, 92, 40],
  ['cloudflare', 'Cloudflare', 'cloud', 'DNS, CDN, and Workers dashboard.', 'https://dash.cloudflare.com/', 'CRITICAL', 'GAD / cloud-watch bot', 'DNS/proxy changes are owner-approved only; bots draft the plan.', 70, 92, 92, 55],
  ['vercel', 'Vercel', 'hosting', 'Vercel deploys and projects.', 'https://vercel.com/dashboard', 'HIGH', 'JUDAH / deploy-watch bot', 'Preview status prep; production deploys stay gated.', 60, 88, 80, 60],
  ['supabase', 'Supabase', 'cloud', 'Database, auth, and storage backend.', 'https://supabase.com/dashboard', 'CRITICAL', 'GAD / backend-watch bot', 'Schema/RLS plans drafted first; keys never enter MTI6 frontend.', 60, 85, 95, 50],
  ['firebase', 'Firebase', 'cloud', 'Google Firebase console.', 'https://console.firebase.google.com/', 'CRITICAL', 'GAD / backend-watch bot', 'Rules and config reviewed on paper before any owner change.', 55, 90, 92, 45],
  ['openai', 'OpenAI', 'ai', 'OpenAI platform console and usage.', 'https://platform.openai.com/', 'CRITICAL', 'STAR / provider-watch bot', 'Usage/cost watch prep; API keys are created and placed by owner only.', 80, 90, 92, 55],
  ['anthropic', 'Anthropic', 'ai', 'Anthropic console and API usage.', 'https://console.anthropic.com/', 'CRITICAL', 'STAR / provider-watch bot', 'Key expiry/rotation reminders; keys stay owner-held, never in code.', 80, 90, 92, 55],
];

export const BROWSER_EXTENSIONS: readonly BrowserExtension[] = ROWS.map(
  ([id, name, category, blurb, officialUrl, risk, assignment, strategy,
    utility, trust, exposureRisk, automationFit]) => ({
    id, name, category, blurb, officialUrl, risk,
    status: 'NOT_CONNECTED',
    connectMode: 'OWNER_TAP_OFFICIAL_SITE',
    botAccess: 'PREPARE_ONLY',
    intelligence: {
      components: { utility, trust, exposureRisk, automationFit },
      assignment, strategy,
    },
  }),
);

export function filterExtensions(
  query: string,
  category?: ExtensionCategoryId | 'all',
): BrowserExtension[] {
  const q = query.trim().toLowerCase();
  return BROWSER_EXTENSIONS.filter((ext) => {
    if (category && category !== 'all' && ext.category !== category) return false;
    if (!q) return true;
    const hay = `${ext.name} ${ext.id} ${ext.category} ${ext.blurb} ` +
      `${ext.intelligence.assignment} ${ext.intelligence.strategy}`.toLowerCase();
    return q.split(/\s+/).every((word) => hay.includes(word));
  });
}

export interface ExtensionCounts {
  total: number;
  notConnected: number;
  canExecute: false;
  byCategory: Record<ExtensionCategoryId, number>;
  byRisk: Record<ExtensionRiskTier, number>;
}

export function extensionCounts(): ExtensionCounts {
  const byCategory = Object.fromEntries(
    EXTENSION_CATEGORIES.map((c) => [c.id, 0]),
  ) as Record<ExtensionCategoryId, number>;
  const byRisk: Record<ExtensionRiskTier, number> = {
    LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0,
  };
  for (const ext of BROWSER_EXTENSIONS) {
    byCategory[ext.category] += 1;
    byRisk[ext.risk] += 1;
  }
  return {
    total: BROWSER_EXTENSIONS.length,
    notConnected: BROWSER_EXTENSIONS.filter((e) => e.status === 'NOT_CONNECTED').length,
    canExecute: EXTENSIONS_CAN_EXECUTE,
    byCategory, byRisk,
  };
}

// --- STAR Search news categories -------------------------------------------
// Category chips + search queries only. This module fetches no headlines;
// whatever renders news must label its source and freshness, and show
// NO_DATA (never invented stories) when a feed is unavailable.

export interface NewsCategory {
  id: string;
  label: string;
  accent: string;
  query: string;
  defaultPinned: boolean;
}

export const NEWS_CATEGORIES: readonly NewsCategory[] = [
  { id: 'world', label: 'World', accent: '#38bdf8', query: 'world news today', defaultPinned: true },
  { id: 'crypto', label: 'Crypto', accent: '#fbbf24', query: 'cryptocurrency news bitcoin ethereum', defaultPinned: true },
  { id: 'earning', label: 'Earning', accent: '#34d399', query: 'make money online earning apps news', defaultPinned: true },
  { id: 'yield-defi', label: 'Yield/DeFi', accent: '#2dd4bf', query: 'DeFi yield farming APY news', defaultPinned: false },
  { id: 'markets', label: 'Markets', accent: '#60a5fa', query: 'stock market news today', defaultPinned: true },
  { id: 'tech-ai', label: 'Tech/AI', accent: '#c084fc', query: 'technology artificial intelligence news', defaultPinned: false },
  { id: 'weather', label: 'Weather', accent: '#7dd3fc', query: 'weather forecast New York City', defaultPinned: false },
  { id: 'transit', label: 'Transit', accent: '#fb923c', query: 'NYC subway MTA transit alerts', defaultPinned: false },
  { id: 'nyc', label: 'NYC', accent: '#f472b6', query: 'New York City news today', defaultPinned: true },
  { id: 'space', label: 'Space', accent: '#818cf8', query: 'space exploration NASA news', defaultPinned: false },
  { id: 'aerospace', label: 'Aerospace', accent: '#94a3b8', query: 'aerospace aviation industry news', defaultPinned: false },
  { id: 'sports', label: 'Sports', accent: '#4ade80', query: 'sports news today', defaultPinned: false },
];

export const PINNED_NEWS_STORAGE_KEY = 'mti6_star_search_pinned_news_v1';

const NEWS_IDS = new Set(NEWS_CATEGORIES.map((c) => c.id));

export function defaultPinnedNews(): string[] {
  return NEWS_CATEGORIES.filter((c) => c.defaultPinned).map((c) => c.id);
}

function validPinned(ids: unknown): string[] | null {
  if (!Array.isArray(ids)) return null;
  const clean = [...new Set(ids.filter(
    (id): id is string => typeof id === 'string' && NEWS_IDS.has(id),
  ))];
  return clean.length > 0 ? clean : null;
}

export function loadPinnedNews(): string[] {
  try {
    if (typeof localStorage === 'undefined') return defaultPinnedNews();
    const raw = localStorage.getItem(PINNED_NEWS_STORAGE_KEY);
    if (!raw) return defaultPinnedNews();
    return validPinned(JSON.parse(raw)) ?? defaultPinnedNews();
  } catch {
    return defaultPinnedNews();
  }
}

export function savePinnedNews(ids: readonly string[]): string[] {
  const clean = validPinned([...ids]) ?? defaultPinnedNews();
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PINNED_NEWS_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {
    // Storage unavailable (private mode / quota): keep in-memory value only.
  }
  return clean;
}

export function togglePinnedNews(id: string, current?: readonly string[]): string[] {
  if (!NEWS_IDS.has(id)) return [...(current ?? loadPinnedNews())];
  const base = validPinned([...(current ?? loadPinnedNews())]) ?? defaultPinnedNews();
  const next = base.includes(id) ? base.filter((x) => x !== id) : [...base, id];
  // Never persist an empty pin set: unpinning the last one restores defaults
  // on next load via validPinned, so save as-is only when non-empty.
  return next.length > 0 ? savePinnedNews(next) : next;
}

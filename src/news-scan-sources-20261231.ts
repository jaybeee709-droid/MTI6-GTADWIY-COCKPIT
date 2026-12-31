/* MTI6 news scan sources 2026-12-31 (Daniel screenshots + ask: can
 * the bots scan/scrape the web to get news from these sources, and
 * scrape only if we cannot get it, for the function we need).
 * Sources: Reuters, Investor's Business Daily, CNBC, PYMNTS,
 * MarketWatch, VentureBeat, TechCrunch. Checked repo first at
 * development 01e67db: none of the 7 catalogued as news providers
 * (only a CNBC programme title inside a test fixture) — no duplicates.
 * NO scraping was done in this lane, no signups, no fetching of feeds.
 *
 * ANSWER BAKED IN AS LAW (Daniel's own rule, lawful form):
 * Scan YES via the official route first. Scrape ONLY as the last
 * fallback, only for the function needed, only a permitted public
 * page, and only if robots.txt + terms allow it at run time.
 * Chain per source: official API -> official RSS -> official
 * sitemap -> permitted public page LAST. If every lawful step is
 * refused/unavailable, the answer is NO_DATA — never a bypass.
 * Items kept: headline + link + timestamp (+ source provenance)
 * ONLY. No full-article copy, no paywall/CAPTCHA/bot-protection
 * bypass, no credential/cookie reuse, no identity/IP rotation.
 * Conditional GET + cache; 429/402 = hard stop, no retry/rotation.
 * Honest CATALOG/NOT_CONNECTED, connected/live 0, fallback ends
 * NO_DATA, execution DISABLED. Feed URLs below are on each
 * publisher's own domain and were corroborated Dec 31 2026;
 * a dated probe still owes before any CONNECTION_TESTED claim. */
export const NEWS_SCAN_EXECUTION = 'DISABLED' as const;
export function newsScanCanExecute(): false { return false; }
export const NEWS_SCAN_LAW =
  'Official API first, then official RSS, then official sitemap, then a permitted public page LAST only if robots.txt and terms allow it at run time and only for the function needed. Headline + link + timestamp + provenance only; never full-article copy. No paywall, CAPTCHA, or bot-protection bypass, no credential or cookie reuse, no identity/IP rotation. Conditional GET and cache; 429/402 is a hard stop with no retry or rotation. If every lawful step fails, NO_DATA.';
export const NEWS_SCAN_FALLBACK_CHAIN = [
  'OFFICIAL_API', 'OFFICIAL_RSS', 'OFFICIAL_SITEMAP',
  'PERMITTED_PUBLIC_PAGE_LAST_IF_ROBOTS_TOS_ALLOW', 'NO_DATA',
] as const;
export const NEWS_SCAN_ITEM_FIELDS = [
  'headline', 'link', 'timestamp', 'source', 'provenance',
] as const;

export type NewsScanRoute = 'OFFICIAL_RSS' | 'LICENSED_API_ONLY';
export type NewsScrapePolicy =
  | 'SCRAPE_REFUSED'
  | 'PERMITTED_PAGE_ONLY_IF_ROBOTS_TOS_ALLOW';
export type NewsCostClass = 'FREE_KEYLESS' | 'FREE_WITH_LIMITS' | 'PAID';
export type NewsAuthClass = 'A' | 'D'; // A public no key; D paid, owner ruling

export interface NewsScanRow {
  id: string; name: string; route: NewsScanRoute;
  feedUrl: string | null; officialUrl: string;
  hookupMethod: 'D:rest-https'; authClass: NewsAuthClass;
  costClass: NewsCostClass; rateLimit: 'UNKNOWN';
  scrapePolicy: NewsScrapePolicy;
  state: 'CATALOG' | 'NOT_CONNECTED';
  note: string; fallbacks: string[]; canExecute: false;
}
const FB = [...NEWS_SCAN_FALLBACK_CHAIN];
type R = [string, string, NewsScanRoute, string | null, string,
  NewsAuthClass, NewsCostClass, NewsScrapePolicy,
  'CATALOG' | 'NOT_CONNECTED', string];
const ROWS: R[] = [
  ['reuters', 'Reuters', 'LICENSED_API_ONLY', null,
    'https://reutersagency.com/content-delivery-platforms/content-delivery',
    'D', 'PAID', 'SCRAPE_REFUSED', 'NOT_CONNECTED',
    'TRAP no public RSS (feeds.reuters.com discontinued 2020); robots.txt prohibits automated collection from reuters.com without prior written consent — scrape REFUSED, never circumvent. Lawful route is licensed Reuters API/MCP via Reuters Connect, paid, Daniel ruling + sales contact first. Google News site: proxy is personal/non-commercial feed-reader use only, not an MTI6 source.'],
  ['investors-business-daily', "Investor's Business Daily", 'OFFICIAL_RSS',
    'https://www.investors.com/feed/', 'https://www.investors.com/feed/',
    'A', 'FREE_WITH_LIMITS', 'PERMITTED_PAGE_ONLY_IF_ROBOTS_TOS_ALLOW', 'CATALOG',
    'Official-domain WordPress RSS, headline/summary/link; TRAP articles metered/paywalled — feed item never unlocks full text, no paywall bypass, headline+link only.'],
  ['cnbc', 'CNBC', 'OFFICIAL_RSS',
    'https://www.cnbc.com/id/100003114/device/rss/rss.html',
    'https://www.cnbc.com/id/100003114/device/rss/rss.html',
    'A', 'FREE_WITH_LIMITS', 'PERMITTED_PAGE_ONLY_IF_ROBOTS_TOS_ALLOW', 'CATALOG',
    'CNBC Top News RSS on cnbc.com (section feeds share the id pattern); TRAP some items are CNBC Pro subscription articles — headline+link only, never bypass Pro paywall.'],
  ['pymnts', 'PYMNTS', 'OFFICIAL_RSS',
    'https://www.pymnts.com/feed/', 'https://www.pymnts.com/feed/',
    'A', 'FREE_KEYLESS', 'PERMITTED_PAGE_ONLY_IF_ROBOTS_TOS_ALLOW', 'CATALOG',
    'Official-domain WordPress RSS (payments/fintech); TRAP feed summaries are publisher text — keep headline+link+timestamp only, do not republish summary as MTI6 content.'],
  ['marketwatch', 'MarketWatch', 'OFFICIAL_RSS',
    'https://feeds.marketwatch.com/marketwatch/topstories',
    'https://feeds.marketwatch.com/marketwatch/topstories',
    'A', 'FREE_WITH_LIMITS', 'PERMITTED_PAGE_ONLY_IF_ROBOTS_TOS_ALLOW', 'CATALOG',
    'Dow Jones top-stories RSS (redirects to feeds.content.dowjones.io); TRAP articles paywalled and older section feeds (Real-time Headlines/MarketPulse) went stale mid-2025 — use topstories/bulletins only, headline+link only.'],
  ['venturebeat', 'VentureBeat', 'OFFICIAL_RSS',
    'https://venturebeat.com/feed/', 'https://venturebeat.com/feed/',
    'A', 'FREE_KEYLESS', 'PERMITTED_PAGE_ONLY_IF_ROBOTS_TOS_ALLOW', 'CATALOG',
    'Official-domain RSS; TRAP old feeds.venturebeat.com/FeedBurner addresses are legacy — use venturebeat.com/feed/ only, headline+link+timestamp only.'],
  ['techcrunch', 'TechCrunch', 'OFFICIAL_RSS',
    'https://techcrunch.com/feed/', 'https://techcrunch.com/feed/',
    'A', 'FREE_KEYLESS', 'PERMITTED_PAGE_ONLY_IF_ROBOTS_TOS_ALLOW', 'CATALOG',
    'Official RSS under TechCrunch RSS Terms of Use (news-reader use, may discontinue anytime); TRAP old FeedBurner address now serves a different blog — never use it; category feeds add /feed/ to the category path.'],
];
export const NEWS_SCAN_SOURCES_20261231: NewsScanRow[] = ROWS.map(
  ([id, name, route, feedUrl, officialUrl, authClass, costClass,
    scrapePolicy, state, note]) => ({
    id, name, route, feedUrl, officialUrl,
    hookupMethod: 'D:rest-https', authClass, costClass,
    rateLimit: 'UNKNOWN', scrapePolicy, state, note,
    fallbacks: [...FB], canExecute: false,
  }));

export function newsScanCounts(rows: NewsScanRow[] = NEWS_SCAN_SOURCES_20261231) {
  return {
    total: rows.length,
    officialRss: rows.filter((r) => r.route === 'OFFICIAL_RSS').length,
    licensedApiOnly: rows.filter((r) => r.route === 'LICENSED_API_ONLY').length,
    scrapeRefused: rows.filter((r) => r.scrapePolicy === 'SCRAPE_REFUSED').length,
    permittedPageLast: rows.filter(
      (r) => r.scrapePolicy === 'PERMITTED_PAGE_ONLY_IF_ROBOTS_TOS_ALLOW').length,
    catalog: rows.filter((r) => r.state === 'CATALOG').length,
    notConnected: rows.filter((r) => r.state === 'NOT_CONNECTED').length,
    connected: 0, live: 0, execution: 'DISABLED',
  };
}
export function newsScanProblems(rows: NewsScanRow[] = NEWS_SCAN_SOURCES_20261231): string[] {
  const out: string[] = [];
  if (rows.length !== 7) out.push('total!=7');
  if (new Set(rows.map((r) => r.id)).size !== rows.length) out.push('ids not unique');
  for (const r of rows) {
    if (!r.officialUrl.startsWith('https://')) out.push(`${r.id} officialUrl not https`);
    if (r.route === 'OFFICIAL_RSS' && !(r.feedUrl ?? '').startsWith('https://'))
      out.push(`${r.id} RSS route without https feed`);
    if (r.route === 'LICENSED_API_ONLY' && r.feedUrl !== null)
      out.push(`${r.id} licensed-only must not invent a feed`);
    if (r.scrapePolicy === 'SCRAPE_REFUSED' && r.state !== 'NOT_CONNECTED')
      out.push(`${r.id} scrape-refused must stay NOT_CONNECTED`);
    if (r.hookupMethod !== 'D:rest-https') out.push(`${r.id} hookup not in 113`);
    if (r.rateLimit !== 'UNKNOWN') out.push(`${r.id} rateLimit invented`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA') out.push(`${r.id} fallback not NO_DATA`);
    if (r.fallbacks[0] !== 'OFFICIAL_API') out.push(`${r.id} chain must start official API`);
    if (r.canExecute !== false) out.push(`${r.id} canExecute`);
    if (!r.note.includes('TRAP')) out.push(`${r.id} trap unnamed`);
  }
  const reuters = rows.find((r) => r.id === 'reuters');
  if (!reuters || reuters.scrapePolicy !== 'SCRAPE_REFUSED' || reuters.feedUrl !== null)
    out.push('reuters must be SCRAPE_REFUSED with no feed');
  return out;
}

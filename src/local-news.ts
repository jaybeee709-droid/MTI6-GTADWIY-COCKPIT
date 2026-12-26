/* Local news layer (owner Dec 25 21:44 EST): NYT is New York's —
 * every state/city/town/country has its own. Per-place fallback
 * chain: GDELT keyless place query → official local RSS catalog →
 * Patch/local paper/TV link-out → Guardian/NYT national keyed →
 * GNews/MediaStack email-only candidates. Headline+link only,
 * publisher owns article text. Empty = NO_DATA honest. */
export interface PlaceNews { name: string; admin1?: string; country?: string }
export interface NewsLeg { id: string; label: string;
  status: 'LIVE_KEYLESS' | 'OWNER_TAP_EMAIL_ONLY' | 'LINK_OUT' | 'SKIP';
  url: string; note: string }
const q = (p: PlaceNews) =>
  [p.name, p.admin1, p.country].filter(Boolean).join(' ');
/* Official/public RSS examples by scope — headline+link, per-
 * publisher terms. Catalog grows per town; unknown town = chain
 * below still answers via GDELT, else NO_DATA. */
export const LOCAL_RSS_CATALOG: Record<string, [string, string][]> = {
  'United States': [['NPR News', 'https://feeds.npr.org/1001/rss.xml'],
    ['AP Top News via RSSHub-free mirror: none — link-out', 'https://apnews.com/']],
  'New York': [['NY1', 'https://ny1.com/nyc/all-boroughs'],
    ['Gothamist', 'https://gothamist.com/feed']],
  'Bronx': [['Bronx Times', 'https://www.bxtimes.com/feed/'],
    ['This Is The Bronx', 'https://www.thisisthebronx.info/feed/']],
  'United Kingdom': [['BBC News', 'https://feeds.bbci.co.uk/news/rss.xml'],
    ['The Guardian UK', 'https://www.theguardian.com/uk/rss']],
  'Canada': [['CBC Top Stories', 'https://www.cbc.ca/webfeed/rss/rss-topstories']],
  'Australia': [['ABC News', 'https://www.abc.net.au/news/feed/51120/rss.xml']],
  'France': [['France 24 EN', 'https://www.france24.com/en/rss']],
  'Germany': [['DW English', 'https://rss.dw.com/rdf/rss-en-all'],
    ['Tagesschau', 'https://www.tagesschau.de/xml/rss2/']],
  'Netherlands': [['NOS', 'https://feeds.nos.nl/nosnieuwsalgemeen']],
  'New Zealand': [['RNZ National', 'https://www.rnz.co.nz/rss/national.xml']],
  'Norway': [['NRK Toppsaker', 'https://www.nrk.no/toppsaker.rss']],
  'Pakistan': [['Dawn', 'https://www.dawn.com/feeds/home']],
  'Qatar': [['Al Jazeera (state-funded, labelled)', 'https://www.aljazeera.com/xml/rss/all.xml']],
  'Sweden': [['SVT Nyheter', 'https://www.svt.se/nyheter/rss.xml']],
  'Texas': [['Texas Tribune', 'https://feeds.texastribune.org/feeds/main/']],
  'London': [['BBC London', 'https://feeds.bbci.co.uk/news/england/london/rss.xml']],
  'Toronto': [['CBC Toronto', 'https://www.cbc.ca/webfeed/rss/rss-canada-toronto']],
};
/* A-Z coverage lists: every US state + major countries have a
 * chain (GDELT + Patch/local + national) even before their own
 * RSS is catalogued — gaps named, NO_DATA never invented. */
export const US_STATES = ['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming','District of Columbia'];
export const NEWS_COUNTRIES = ['Algeria','Argentina','Australia','Austria','Bangladesh','Belgium','Brazil','Canada','Chile','China','Colombia','Czechia','Denmark','Egypt','Ethiopia','Finland','France','Germany','Ghana','Greece','Hungary','India','Indonesia','Iran','Iraq','Ireland','Israel','Italy','Japan','Kenya','Malaysia','Mexico','Morocco','Netherlands','New Zealand','Nigeria','Norway','Pakistan','Peru','Philippines','Poland','Portugal','Qatar','Romania','Russia','Saudi Arabia','Singapore','South Africa','South Korea','Spain','Sri Lanka','Sweden','Switzerland','Taiwan','Thailand','Turkey','Ukraine','United Arab Emirates','United Kingdom','United States','Venezuela','Vietnam'];
export const NEWS_GAPS = ['North Korea/Cuba/Belarus/Myanmar/Afghanistan/Syria/Yemen/Sudan/Eritrea/Turkmenistan: no independent keyless feed — state/exile link-out labelled',
  'small/island states: GDELT place query + regional broadcaster, NO_DATA until verified',
  'per-town RSS catalog growing; Patch uneven town-by-town',
  'non-English feeds labelled, translation layer owed'];
export function localNewsChain(p: PlaceNews): NewsLeg[] {
  const place = q(p), enc = encodeURIComponent(`"${p.name}"`);
  const rss = [...(LOCAL_RSS_CATALOG[p.name] ?? []),
    ...(p.admin1 ? LOCAL_RSS_CATALOG[p.admin1] ?? [] : []),
    ...(p.country ? LOCAL_RSS_CATALOG[p.country] ?? [] : [])];
  return [
    { id: 'gdelt-place', label: `GDELT — ${place} headlines`,
      status: 'LIVE_KEYLESS', note: 'keyless place query, citation, link out',
      url: `https://api.gdeltproject.org/api/v2/doc/doc?query=${enc}&mode=artlist&maxrecords=15&format=json&sort=datedesc` },
    ...rss.map(([label, url], i) => ({ id: `rss-${i}`,
      label: `${label} RSS`, status: 'LIVE_KEYLESS' as const, url,
      note: 'official publisher RSS, headline+link only' })),
    { id: 'patch', label: `Patch — ${p.name} local`,
      status: 'LINK_OUT', note: 'hyperlocal town news, official site, no scraping',
      url: `https://patch.com/search?query=${encodeURIComponent(p.name)}` },
    { id: 'local-paper-tv', label: 'Local paper / TV station RSS',
      status: 'LINK_OUT', note: 'discover per town, add official feed to catalog; none known = NO_DATA',
      url: `https://www.google.com/search?q=${encodeURIComponent(place + ' local news RSS')}` },
    { id: 'guardian', label: 'Guardian national/world',
      status: 'OWNER_TAP_EMAIL_ONLY', note: 'key paste + TEST LIVE in Settings',
      url: `https://content.guardianapis.com/search?q=${enc}&page-size=12` },
    { id: 'nyt', label: 'NYT national (New York paper of record)',
      status: 'OWNER_TAP_EMAIL_ONLY', note: 'key paste + TEST LIVE in Settings',
      url: `https://api.nytimes.com/svc/search/v2/articlesearch.json?q=${enc}` },
    { id: 'gnews', label: 'GNews', status: 'OWNER_TAP_EMAIL_ONLY',
      note: 'email-only free ~100/day, no card — candidate after Guardian',
      url: `https://gnews.io/api/v4/search?q=${enc}&max=10` },
    { id: 'mediastack', label: 'MediaStack', status: 'OWNER_TAP_EMAIL_ONLY',
      note: 'email-only free ~100/mo, no card — thin, garnish only',
      url: `https://api.mediastack.com/v1/news?keywords=${enc}&limit=10` },
    { id: 'newsapi', label: 'NewsAPI.org', status: 'SKIP',
      note: 'dev-only terms, no production — never queue', url: 'https://newsapi.org/' },
  ];
}
export interface Headline { title: string; url: string; source: string }
export function parseRssHeadlines(xml: string, source: string): Headline[] {
  const out: Headline[] = [];
  for (const m of xml.matchAll(/<item>[\s\S]*?<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>[\s\S]*?<link>([\s\S]*?)<\/link>/g)) {
    const title = m[1].trim(), url = m[2].trim();
    if (title && url.startsWith('https://')) out.push({ title, url, source });
    if (out.length >= 10) break;
  }
  return out;
}
/* Wired keyless fetch: GDELT first, then catalog RSS legs.
 * Returns LIVE headlines or honest NO_DATA — never invented. */
export async function fetchLocalNews(p: PlaceNews,
  f: typeof fetch = fetch): Promise<{ state: 'LIVE' | 'NO_DATA';
  servedBy: string | null; headlines: Headline[]; attempts: string[] }> {
  const attempts: string[] = [];
  for (const leg of localNewsChain(p)) {
    if (leg.status !== 'LIVE_KEYLESS') { attempts.push(`${leg.id}:${leg.status}`); continue; }
    try {
      const r = await f(leg.url);
      if (!r.ok) { attempts.push(`${leg.id}:HTTP ${r.status}`); continue; }
      if (leg.id === 'gdelt-place') {
        const j = await r.json().catch(() => null);
        const arts = (j?.articles ?? []).slice(0, 10)
          .filter((a: any) => a?.title && a?.url)
          .map((a: any) => ({ title: a.title, url: a.url,
            source: a.domain ?? 'GDELT' }));
        if (arts.length) return { state: 'LIVE', servedBy: leg.id,
          headlines: arts, attempts };
        attempts.push(`${leg.id}:empty`); continue;
      }
      const heads = parseRssHeadlines(await r.text(), leg.label);
      if (heads.length) return { state: 'LIVE', servedBy: leg.id,
        headlines: heads, attempts };
      attempts.push(`${leg.id}:empty`);
    } catch { attempts.push(`${leg.id}:network`); }
  }
  return { state: 'NO_DATA', servedBy: null, headlines: [], attempts };
}
export const localNewsCounts = () => ({
  usStates: US_STATES.length, countries: NEWS_COUNTRIES.length,
  gaps: NEWS_GAPS.length,
  catalogScopes: Object.keys(LOCAL_RSS_CATALOG).length,
  catalogFeeds: Object.values(LOCAL_RSS_CATALOG).flat().length,
  chainLegs: localNewsChain({ name: 'Bronx', admin1: 'New York',
    country: 'United States' }).length,
});

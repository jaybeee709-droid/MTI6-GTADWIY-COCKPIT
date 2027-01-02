/* Per-town build status registry (owner Jan 2 2027: "Put in the repo
 * how u building up each town"). Method: docs/TOWN-BUILD-METHOD.md.
 * Sources: docs/SOURCE-HOOKUP-PLAN.md. Counts per category, parts sum,
 * never summed across categories/towns. UNKNOWN never zero.
 * Execution DISABLED; nothing here is LIVE. */
export const TOWN_BUILD_PIPELINE = [
  'sources', 'verify', 'normalize', 'entity', 'picker-panel', 'streaming',
] as const;
export const TOWN_BUILD_CATEGORIES = [
  'cameras', 'pics', 'videos', 'transit', 'radio', 'places',
  'exterior', 'interior', 'property', 'news', 'weather',
] as const;
export type TownBuildState =
  | 'wired' | 'catalog' | 'faded' | 'gap' | 'blocked' | 'avoid';
export interface TownCategoryStatus {
  category: (typeof TOWN_BUILD_CATEGORIES)[number];
  wired: number; catalog: number; faded: number;
  gap: number; blocked: number; avoid: number;
  note: string;
}
export interface TownBuildStatus {
  id: string; name: string; pickerPath: string;
  authenticity: 'VERIFIED' | 'RECONSTRUCTED' | 'FICTIONAL' | 'MIXED_LABELLED';
  categories: TownCategoryStatus[];
  updated: string;
}
const c = (
  category: TownCategoryStatus['category'],
  wired: number, catalog: number, faded: number,
  gap: number, blocked: number, avoid: number, note: string,
): TownCategoryStatus =>
  ({ category, wired, catalog, faded, gap, blocked, avoid, note });

export const TOWN_BUILD_STATUS: TownBuildStatus[] = [{
  id: 'nyc-union-square-14th',
  name: 'New York City — Union Square / 14th Street',
  pickerPath:
    'United States > New York > New York City > Manhattan > Union Square / 14th Street',
  authenticity: 'MIXED_LABELLED',
  updated: '2027-01-02',
  categories: [
    c('cameras', 0, 1, 0, 1, 2, 0,
      'EarthCam catalog; NYCDOT BLOCKED_AGREEMENT + 511NY BLOCKED_APPROVAL; Union Square live cam gap'),
    c('pics', 1, 0, 0, 1, 0, 0,
      'Credited pack wired citywide (25); Union Square pics 0 measured = gap'),
    c('videos', 0, 1, 0, 0, 0, 0, 'Official link-out catalog'),
    c('transit', 1, 1, 1, 0, 0, 0,
      'MTA predicted arrivals wired (never positions); Mobility catalog; MTA Bus faded tap'),
    c('radio', 0, 1, 0, 1, 0, 0,
      'FDNY/NYPD/LiveATC link-out catalog; MTA dispatch gap, no official public stream'),
    c('places', 1, 2, 0, 0, 0, 0,
      'NYC Open Data wired; Union Square Partnership + CECM catalog'),
    c('exterior', 0, 1, 0, 0, 0, 0,
      'Property-platform search bots, official links; labels VERIFIED/RECONSTRUCTED/FICTIONAL'),
    c('interior', 0, 0, 0, 1, 0, 0,
      'No lawful public interior record yet; BOT_BUILT reconstruction only, labelled'),
    c('property', 0, 1, 0, 0, 0, 0,
      'Trulia/HotPads-class platforms catalog, official links only'),
    c('news', 0, 1, 0, 0, 0, 0, 'Headline link-out, news is not fact'),
    c('weather', 1, 0, 0, 0, 0, 0,
      'Open-Meteo/NOAA-class keyless, UNMEASURED until fetched'),
  ],
}];

export function townBuildTotals(t: TownBuildStatus) {
  const totals = { wired: 0, catalog: 0, faded: 0, gap: 0, blocked: 0, avoid: 0 };
  for (const row of t.categories) {
    totals.wired += row.wired; totals.catalog += row.catalog;
    totals.faded += row.faded; totals.gap += row.gap;
    totals.blocked += row.blocked; totals.avoid += row.avoid;
  }
  return totals;
}
export function townBuildProblems(): string[] {
  const bad: string[] = [];
  for (const t of TOWN_BUILD_STATUS) {
    if (t.categories.length !== TOWN_BUILD_CATEGORIES.length)
      bad.push(`${t.id}:categories:${t.categories.length}`);
    for (const row of t.categories)
      if ([row.wired, row.catalog, row.faded, row.gap, row.blocked, row.avoid]
        .some((n) => n < 0)) bad.push(`${t.id}:${row.category}:negative`);
  }
  return bad;
}
export const TOWN_BUILD_EXECUTION = 'DISABLED' as const;

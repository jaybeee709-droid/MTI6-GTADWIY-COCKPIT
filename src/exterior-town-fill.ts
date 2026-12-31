/* Exterior town-by-town fill plan (owner Dec 30, 2026: exterior bots
 * town by town, Trulia/HotPads and every platform like them that town
 * uses, official links and lawful public facts, no scraping past
 * rules or copying photos; no floor plan -> bots build to best
 * knowledge, labelled reconstruction).
 *
 * AUDIT / NO DUPLICATES: for-sale-listings.ts + marketplace.ts already
 * hold official-link house sites (Zillow/Realtor/Redfin);
 * floor-plan-sources.ts owns plan law (listing plans REFUSED for
 * private homes, LINK_ONLY at most); world-reality-buildings.ts +
 * enterable-places.ts own VERIFIED/RECONSTRUCTION labels. This file
 * is only the town-fill hunt plan pointing at them.
 *
 * LAW: official link out only for listing platforms; never scrape,
 * embed, or copy listing photos/plans/prices into MTI6. Lawful
 * public facts only from official/open sources (OSM/Overture
 * footprints, assessor/open-data where licence allows). Counts
 * UNKNOWN until measured town by town — never zero, never invented.
 * No network, no secrets, execution DISABLED. */

export const EXTERIOR_TOWN_FILL_EXECUTION = 'DISABLED' as const;
export const exteriorTownFillCanExecute = (): false => false;

export interface ExteriorPlatform {
  id: string; provider: string; url: string;
  /** Official link out only; nothing copied in. */
  use: 'OFFICIAL_LINK_ONLY';
  hookup: 'REST_HTTPS_LINK_OUT';
  rateLimit: 'UNKNOWN'; limitLeft: 'UNKNOWN';
  state: 'CATALOG_LINK_OUT';
  note: string;
}
const P = (id: string, provider: string, url: string, note: string): ExteriorPlatform =>
  ({ id, provider, url, use: 'OFFICIAL_LINK_ONLY', hookup: 'REST_HTTPS_LINK_OUT',
     rateLimit: 'UNKNOWN', limitLeft: 'UNKNOWN', state: 'CATALOG_LINK_OUT', note });

export const EXTERIOR_PLATFORMS: ExteriorPlatform[] = [
  P('trulia', 'Trulia', 'https://www.trulia.com/', 'Homes/rentals official site; link out, no scraping/photos.'),
  P('hotpads', 'HotPads', 'https://hotpads.com/', 'Rentals official site; link out only.'),
  P('zillow', 'Zillow', 'https://www.zillow.com/', 'Already in for-sale-listings; link out only.'),
  P('redfin', 'Redfin', 'https://www.redfin.com/', 'Already in for-sale-listings; link out only.'),
  P('realtor', 'Realtor.com', 'https://www.realtor.com/', 'Already in for-sale-listings; link out only.'),
  P('rentals-com', 'Rentals.com', 'https://www.rentals.com/', 'Rentals official site; link out only.'),
  P('apartments-com', 'Apartments.com', 'https://www.apartments.com/', 'Apartments official site; link out only.'),
  P('rightmove', 'Rightmove', 'https://www.rightmove.co.uk/', 'UK official site; link out only.'),
  P('zoopla', 'Zoopla', 'https://www.zoopla.co.uk/', 'UK official site; link out only.'),
  P('domain-au', 'Domain (AU)', 'https://www.domain.com.au/', 'Australia official site; link out only.'),
  P('realestate-au', 'realestate.com.au', 'https://www.realestate.com.au/', 'Australia official site; link out only.'),
  P('immobilienscout24', 'ImmoScout24', 'https://www.immobilienscout24.de/', 'Germany official site; link out only.'),
  P('seloger', 'SeLoger', 'https://www.seloger.com/', 'France official site; link out only.'),
  P('idealista', 'Idealista', 'https://www.idealista.com/', 'Spain/Italy/Portugal official site; link out only.'),
  P('suumo', 'SUUMO', 'https://suumo.jp/', 'Japan official site; link out only.'),
];

export interface ExteriorHuntCategory {
  id: string; label: string;
  /** Town-by-town hunt, lawful sources only. */
  hunt: string;
  lawfulSources: string;
  refused: string;
  floorplanRule: string;
  /** UNKNOWN until a town is actually measured. */
  townCount: 'UNKNOWN'; buildingCount: 'UNKNOWN';
  state: 'GAP_HUNT_OWED';
  fallback: string[];
}
const H = (id: string, label: string, hunt: string, lawfulSources: string): ExteriorHuntCategory =>
  ({ id, label, hunt, lawfulSources,
     refused: 'No scraping past rules, no copied listing photos/plans/prices, no private-home interiors.',
     floorplanRule: 'No verified public plan -> bot reconstruction from footprint/rooms/type, labelled RECONSTRUCTION in info; private/restricted -> NO_DATA.',
     townCount: 'UNKNOWN', buildingCount: 'UNKNOWN', state: 'GAP_HUNT_OWED',
     fallback: ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'] });

export const EXTERIOR_HUNT_CATEGORIES: ExteriorHuntCategory[] = [
  H('houses', 'Houses', 'Town by town exterior footprint/type from open data; listing platforms link-out per town.', 'OSM/Overture footprints, official assessor open data where licensed.'),
  H('apartments', 'Apartments / condos', 'Building exterior + unit count only where official/open.', 'OSM/Overture, city open data.'),
  H('rentals', 'Rentals', 'Which rental platforms that town uses; official links only.', 'HotPads/Rentals/Apartments link-out.'),
  H('stores', 'Stores / retail', 'Storefront exterior, official business pages link-out.', 'OSM, official business site.'),
  H('restaurants', 'Restaurants', 'Exterior + official menu link if connected, else link-out.', 'OSM, official restaurant site.'),
  H('hotels', 'Hotels', 'Exterior + official booking link-out; no copied photos.', 'OSM, official hotel site.'),
  H('offices', 'Offices', 'Public exterior; lobby only if venue publishes it.', 'OSM/Overture, venue official map link.'),
  H('warehouses', 'Warehouses / industrial', 'Exterior footprint only; restricted interiors NO_DATA.', 'OSM/Overture.'),
  H('farms', 'Farms / land', 'Parcel/land exterior from open data; no private detail.', 'OSM, official parcel open data where licensed.'),
  H('public-buildings', 'Public buildings', 'Libraries/museums/schools public exterior + visitor maps link.', 'Official institution site, OSM indoor.'),
  H('transit-buildings', 'Stations / airports', 'Public exterior + official terminal map link.', 'Transit authority / airport official site.'),
  H('historic', 'Historic / landmark', 'Exterior from public agency / open licence with attribution.', 'NPS / official landmark site, Wikimedia Commons licence-checked.'),
];

export const exteriorTownFillCounts = () => ({
  platforms: EXTERIOR_PLATFORMS.length,
  huntCategories: EXTERIOR_HUNT_CATEGORIES.length,
  townsMeasured: 0, buildingsMeasured: 0,
  connected: 0, live: 0, execution: EXTERIOR_TOWN_FILL_EXECUTION,
});

export function exteriorTownFillProblems(): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const p of EXTERIOR_PLATFORMS) {
    if (ids.has(p.id)) out.push(`dup platform ${p.id}`); ids.add(p.id);
    if (!p.url.startsWith('https://')) out.push(`${p.id}: official https link required`);
    if (p.use !== 'OFFICIAL_LINK_ONLY') out.push(`${p.id}: link-out only`);
    if (p.rateLimit !== 'UNKNOWN' || p.limitLeft !== 'UNKNOWN') out.push(`${p.id}: limits UNKNOWN honest`);
  }
  for (const c of EXTERIOR_HUNT_CATEGORIES) {
    if (ids.has(c.id)) out.push(`dup category ${c.id}`); ids.add(c.id);
    if (c.townCount !== 'UNKNOWN' || c.buildingCount !== 'UNKNOWN') out.push(`${c.id}: counts UNKNOWN until measured`);
    if (!c.floorplanRule.includes('RECONSTRUCTION')) out.push(`${c.id}: reconstruction label required`);
    if (c.fallback[c.fallback.length - 1] !== 'NO_DATA') out.push(`${c.id}: fallback must end NO_DATA`);
  }
  for (const need of ['trulia', 'hotpads', 'zillow', 'redfin', 'realtor'])
    if (!EXTERIOR_PLATFORMS.some(p => p.id === need)) out.push(`missing platform ${need}`);
  return out;
}

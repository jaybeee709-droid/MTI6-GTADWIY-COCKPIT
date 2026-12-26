/* Per-country source registry A-Z (owner Dec 26 02:58 EST):
 * does every country have Google-map/satellite, info, live
 * feeds, news, social sources we can get? Honest answer built
 * in: mapping/satellite yes everywhere via OSM/Esri/NASA GIBS/
 * Cesium keyless or free-tier; Google Maps is licensed + billing
 * gated, never scraped. Live cameras/news/social vary by
 * country — coverage counted, gaps named, email-only queue,
 * no scraping past ToS, official embeds/APIs only. */
import { NEWS_COUNTRIES } from './local-news';
import { HOUSE_PORTALS_BY_COUNTRY, DIRECTORY_BY_COUNTRY } from './gps-providers';
import { COUNTRY_CURRENCIES } from './country-currencies';
import { canonCountry } from './town-cameras';

export type SourceGate = 'KEYLESS_LIVE' | 'EMAIL_ONLY_QUEUE' | 'LICENSED_BILLING_GATE' | 'CATALOG_LINK_OUT' | 'GAP_NO_DATA';
export interface CountrySourceLeg {
  category: string; providers: string; gate: SourceGate; note: string;
}
export const COUNTRY_SOURCE_LEGS: CountrySourceLeg[] = [
  { category: '🗺️ Mapping / streets', providers: 'OpenStreetMap + Nominatim + Overpass (every country)', gate: 'KEYLESS_LIVE', note: 'Roads, buildings, addresses where mapped; thin mapping in some regions named honest.' },
  { category: '🛰️ Satellite', providers: 'Esri World Imagery (dated) · NASA GIBS/GOES near-live · Cesium Earth', gate: 'KEYLESS_LIVE', note: 'Dated pictures, not live video. Ultra HD tap-only quota guard.' },
  { category: '🌐 Google Maps / Street View / 3D', providers: 'Google Maps Platform', gate: 'LICENSED_BILLING_GATE', note: 'Needs API key + billing account — parked under no-card rule. Never scraped. OSM/Esri/Cesium cover the need free.' },
  { category: '📹 Live feeds / cameras', providers: 'Gov DOT catalogs · Windy Webcams discovery · official YouTube embeds · town camera wall', gate: 'CATALOG_LINK_OUT', note: 'Coverage varies hard by country; towns with no lawful stream = NOT_CONNECTED, never invented.' },
  { category: '📰 News', providers: 'GDELT keyless · official RSS · Guardian/NYT (owner-tap keys) · local papers/TV RSS', gate: 'KEYLESS_LIVE', note: 'Local → state → national → world fallback chain; gaps named per country below.' },
  { category: '💬 Social media', providers: 'Bluesky Jetstream keyless · Mastodon public · YouTube official embeds/API (owner-tap) · X/TikTok/Instagram official only', gate: 'EMAIL_ONLY_QUEUE', note: 'Official embeds/APIs only, no scraping past ToS, no fake accounts. X API paid = parked.' },
  { category: '🌦️ Weather', providers: 'Open-Meteo keyless global · NWS (US) · RainViewer radar · NOAA GOES', gate: 'KEYLESS_LIVE', note: 'Forecast/radar everywhere; official alerts strongest US/EU, gaps elsewhere named.' },
  { category: '🚇 Transport', providers: 'Mobility Database GTFS · MTA/TfL/SNCF GTFS-RT · adsb.lol planes · Digitraffic ships/trains', gate: 'KEYLESS_LIVE', note: 'Live positions where agencies publish; schedule-only labelled, never animated as live.' },
  { category: '🚨 Emergency', providers: 'USGS quakes · GDACS · NWS alerts · official gov feeds', gate: 'KEYLESS_LIVE', note: 'Global quakes/disasters keyless; local emergency feeds vary, official only.' },
  { category: '🏠 Homes / directories', providers: 'Country portals A-Z + Yellow Pages directories + OSM/Overture places', gate: 'CATALOG_LINK_OUT', note: 'Official link-out, prices NO_DATA in-app, no scraping listings.' },
];
export interface CountryCoverage {
  country: string; news: boolean; portals: boolean; directory: boolean;
  currency: boolean; gaps: string[];
}
export function countryCoverage(): CountryCoverage[] {
  const canon = (c: string) => { const k = canonCountry(c); return k === 'USA' ? 'United States' : k === 'UAE' ? 'United Arab Emirates' : k; };
  const names = new Set<string>([
    ...NEWS_COUNTRIES, ...HOUSE_PORTALS_BY_COUNTRY.map((c) => c.country),
    ...DIRECTORY_BY_COUNTRY.map((c) => c.country), ...COUNTRY_CURRENCIES.map((c) => c.country),
  ].map(canon));
  return [...names].sort((a, b) => a.localeCompare(b)).map((country) => {
    const news = NEWS_COUNTRIES.some((c) => canon(c) === country);
    const portals = HOUSE_PORTALS_BY_COUNTRY.some((c) => canon(c.country) === country);
    const directory = DIRECTORY_BY_COUNTRY.some((c) => canon(c.country) === country);
    const currency = COUNTRY_CURRENCIES.some((c) => canon(c.country) === country);
    const gaps: string[] = [];
    if (!news) gaps.push('local news chain not catalogued yet — GDELT/world fallback only');
    if (!portals) gaps.push('house/land portal not catalogued yet');
    if (!directory) gaps.push('Yellow-Pages-style directory not catalogued yet');
    if (!currency) gaps.push('currency chip not catalogued yet');
    gaps.push('live cameras: town-by-town, NOT_CONNECTED where no lawful stream');
    return { country, news, portals, directory, currency, gaps };
  });
}
export const countrySourceCounts = () => {
  const rows = countryCoverage();
  return {
    countries: rows.length,
    news: rows.filter((r) => r.news).length,
    portals: rows.filter((r) => r.portals).length,
    directory: rows.filter((r) => r.directory).length,
    currency: rows.filter((r) => r.currency).length,
    legs: COUNTRY_SOURCE_LEGS.length,
    keylessLegs: COUNTRY_SOURCE_LEGS.filter((l) => l.gate === 'KEYLESS_LIVE').length,
  };
};
export const COUNTRY_SOURCE_QUEUE = [
  'Guardian key paste + TEST LIVE (news, first)',
  'NASA key (satellite/FIRMS) · NYT key (news) · YouTube Data API (official embeds/search)',
  'Windy Webcams key (camera discovery) · GeoNames/OpenChargeMap/NREL (GPS/EV)',
  'Google Maps: PARKED — licensed + billing, no-card rule; OSM/Esri/Cesium instead',
  'X/TikTok/Instagram APIs: PARKED paid/restricted — official embeds only, no scraping',
];

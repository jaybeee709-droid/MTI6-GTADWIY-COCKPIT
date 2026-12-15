/* Earnings World map modes (2026-12-14, Lane AA).
 * Earnings World is a distinct lens over the same Earth: where
 * money, opportunities, assets, work, businesses, and value
 * flow. This registry is the single home for its VIEW orb
 * categories, map styles, filters, opportunity beacons, and
 * special modes — web panel and mobile parity card both read
 * it, no copy.
 * Honesty law: a style/filter/mode renders only what recorded
 * data supports; unavailable layers are named NOT_CONNECTED,
 * never faked. Beacons derive ONLY from recorded opportunities
 * (earnings-world.ts): every record is UNVERIFIED, so today
 * every beacon is blue RESEARCHING. Green verified-active,
 * gold high-potential, purple STAR-recommended, and red
 * verified-risk require recorded evidence fields that do not
 * exist yet — they read NONE_RECORDED, never invented.
 * No fake flows, routes, cities glowing, or opportunities. */
import { pinForRecord, type EarningsOpportunity } from './earnings-world';

export type EarningsLayerState = 'LIVE' | 'PARTIAL' | 'NOT_CONNECTED' | 'NO_DATA';

export interface EarningsViewCategory {
  id: string; label: string; state: EarningsLayerState; note: string;
}

/** VIEW orb categories (owner Dec 14, 2026). */
export const EARNINGS_VIEW_CATEGORIES: EarningsViewCategory[] = [
  { id: 'map-style', label: 'Map Style', state: 'LIVE', note: 'Six styles below; Earnings Command is the signature default.' },
  { id: 'assets', label: 'Assets', state: 'NOT_CONNECTED', note: 'No recorded asset locations — wallet watch is NOT_CONNECTED until owner registers a public address.' },
  { id: 'opportunities', label: 'Opportunities', state: 'PARTIAL', note: 'Recorded opportunities only (UNVERIFIED); pins only where D4 allows and a real location is recorded.' },
  { id: 'businesses', label: 'Businesses', state: 'PARTIAL', note: 'Only businesses named on a recorded opportunity; no business dataset is connected.' },
  { id: 'income', label: 'Income', state: 'PARTIAL', note: '20 earning categories catalogue; no income amount or rate is ever shown.' },
  { id: 'real-estate', label: 'Real Estate', state: 'NOT_CONNECTED', note: 'No property dataset connected; Rental lane records can pin, parcels cannot.' },
  { id: 'investments', label: 'Investments', state: 'NOT_CONNECTED', note: 'No investment location layer; markets live in Crypto World, not invented here.' },
  { id: 'markets', label: 'Markets', state: 'NOT_CONNECTED', note: 'No market-location feed connected to the Earnings map.' },
  { id: 'bots', label: 'Bots', state: 'PARTIAL', note: 'Bot discoveries = recorded opportunities with source provenance; no live bot positions.' },
  { id: 'everything', label: 'Everything', state: 'PARTIAL', note: 'All recorded layers together; NOT_CONNECTED layers stay named, never filled.' },
];

export interface EarningsMapStyle {
  id: string; label: string; state: EarningsLayerState; isDefault?: boolean; note: string;
}

export const EARNINGS_MAP_STYLES: EarningsMapStyle[] = [
  { id: 'earnings-command', label: 'Earnings Command', state: 'LIVE', isDefault: true, note: 'Signature: black/deep-blue Earth, electric-blue geography, gold wealth, green verified earnings only, purple STAR, red verified alerts only.' },
  { id: 'standard-world', label: 'Standard World', state: 'LIVE', note: 'Natural Earth floor geography with recorded pins; clean and simple.' },
  { id: 'satellite-earnings', label: 'Satellite Earnings', state: 'NOT_CONNECTED', note: 'No satellite tile layer on the Earnings map; selecting never fakes imagery.' },
  { id: 'economic-night', label: 'Economic Night View', state: 'PARTIAL', note: 'Cities glow only where recorded pins exist; no activity/density feed connected.' },
  { id: 'urban-wealth', label: 'Urban Wealth View', state: 'NOT_CONNECTED', note: 'No downtown/corridor dataset connected.' },
  { id: 'network-view', label: 'Network View', state: 'PARTIAL', note: 'Recorded pins as nodes; pathways only between recorded records, no invented money routes.' },
];

export interface EarningsMapFilter {
  id: string; label: string; state: EarningsLayerState; note: string;
}

export const EARNINGS_MAP_FILTERS: EarningsMapFilter[] = [
  { id: 'businesses', label: 'Businesses', state: 'PARTIAL', note: 'Businesses named on recorded opportunities only.' },
  { id: 'real-estate', label: 'Real Estate', state: 'NOT_CONNECTED', note: 'No property layer connected.' },
  { id: 'retail', label: 'Retail', state: 'PARTIAL', note: 'Commerce-lane recorded opportunities only; no store dataset.' },
  { id: 'delivery', label: 'Delivery', state: 'NOT_CONNECTED', note: 'No logistics/delivery-zone feed connected.' },
  { id: 'income', label: 'Income', state: 'PARTIAL', note: 'Earning categories; amounts/rates never shown.' },
  { id: 'local-opportunities', label: 'Local Opportunities', state: 'PARTIAL', note: 'Place-bound lane records (Gig / Local Money-Making / Rental) with recorded locations.' },
  { id: 'investments', label: 'Investments', state: 'NOT_CONNECTED', note: 'No investment layer connected.' },
  { id: 'bot-discoveries', label: 'Bot Discoveries', state: 'PARTIAL', note: 'Recorded discoveries with source provenance; PREPARED is terminal, owner decides.' },
];

export type BeaconClassId = 'verified-active' | 'high-potential' | 'researching' | 'star-recommended' | 'verified-risk';

export interface BeaconClass {
  id: BeaconClassId; label: string; color: string; evidence: string;
}

/** Opportunity Mode beacons — colour law: green verified only,
 *  gold recorded high potential, blue researching, purple STAR
 *  recorded recommendation, red verified risk only. */
export const EARNINGS_BEACON_CLASSES: BeaconClass[] = [
  { id: 'verified-active', label: 'Verified Active', color: '#32D74B', evidence: 'Requires owner-verified active record — none exists; records are UNVERIFIED.' },
  { id: 'high-potential', label: 'High Potential', color: '#D9A441', evidence: 'Requires recorded potential assessment with dimensions — not recorded yet.' },
  { id: 'researching', label: 'Researching', color: '#00B7FF', evidence: 'Recorded opportunity, UNVERIFIED — the only beacon class that can exist today.' },
  { id: 'star-recommended', label: 'STAR Recommended', color: '#8B5CFF', evidence: 'Requires a recorded STAR recommendation — none recorded yet.' },
  { id: 'verified-risk', label: 'Verified Risk', color: '#FF3B30', evidence: 'Requires verified active risk evidence — none recorded; red never decorates.' },
];

export interface BeaconCounts {
  total: number; pinned: number;
  byClass: Record<BeaconClassId, number>;
  /** Classes with zero recorded evidence, named honestly. */
  noneRecorded: BeaconClassId[];
}

/** Beacons derive only from recorded opportunities. Every record
 *  is UNVERIFIED, so every beacon is RESEARCHING until recorded
 *  verification/potential/recommendation/risk evidence exists. */
export function deriveBeacons(records: EarningsOpportunity[]): BeaconCounts {
  const byClass: Record<BeaconClassId, number> = {
    'verified-active': 0, 'high-potential': 0, researching: records.length,
    'star-recommended': 0, 'verified-risk': 0,
  };
  return {
    total: records.length,
    pinned: records.filter((r) => pinForRecord(r)).length,
    byClass,
    noneRecorded: EARNINGS_BEACON_CLASSES.filter((c) => byClass[c.id] === 0).map((c) => c.id),
  };
}

export interface EarningsSpecialMode {
  id: string; label: string; state: EarningsLayerState; note: string;
}

export const EARNINGS_SPECIAL_MODES: EarningsSpecialMode[] = [
  { id: 'opportunity-mode', label: 'Opportunity Mode', state: 'PARTIAL', note: 'Every recorded opportunity a beacon; zoom Earth→location only where a pin is recorded.' },
  { id: 'wealth-flow', label: 'Wealth Flow Mode', state: 'NOT_CONNECTED', note: 'No trade/logistics flow feed connected; animated routes are never invented.' },
  { id: 'star-earnings', label: 'STAR Earnings Mode', state: 'PARTIAL', note: 'STAR guides from recorded state only (counts, categories, pins) — no invented findings.' },
  { id: 'city-mode', label: 'City Mode', state: 'PARTIAL', note: 'A city mini-world only where recorded pins cluster; no building dataset connected.' },
  { id: 'opportunity-constellation', label: 'Opportunity Constellation', state: 'PARTIAL', note: 'Recorded opportunities as stars, categories as clusters; connections only from recorded category/source.' },
  { id: 'building-view', label: 'Building View', state: 'PARTIAL', note: 'Panel from a recorded opportunity only; shop/delivery actions NOT_CONNECTED until a real merchant is recorded.' },
];

/** Building panel model — recorded data only, actions honest. */
export function buildingPanelFor(rec: EarningsOpportunity | null) {
  if (!rec) return null;
  const pin = pinForRecord(rec);
  return {
    name: rec.title,
    category: rec.category,
    source: rec.source,
    recordedAt: rec.recordedAt.slice(0, 10),
    truthState: rec.truthState,
    place: pin ? (rec.placeLabel ?? `${rec.lat}, ${rec.lon}`) : null,
    actions: [
      { id: 'visit-store', label: 'Visit Store', state: 'NOT_CONNECTED' as EarningsLayerState },
      { id: 'shop', label: 'Shop', state: 'NOT_CONNECTED' as EarningsLayerState },
      { id: 'delivery', label: 'Delivery', state: 'NOT_CONNECTED' as EarningsLayerState },
      { id: 'save', label: 'Save', state: 'PARTIAL' as EarningsLayerState },
      { id: 'track', label: 'Track', state: 'PARTIAL' as EarningsLayerState },
    ],
  };
}

export function earningsMapModesHonestyViolations(): string[] {
  const bad: string[] = [];
  if (EARNINGS_VIEW_CATEGORIES.length !== 10) bad.push('view-categories-not-10');
  if (EARNINGS_MAP_STYLES.length !== 6) bad.push('styles-not-6');
  if (EARNINGS_MAP_STYLES.filter((s) => s.isDefault).length !== 1) bad.push('default-not-1');
  if (EARNINGS_MAP_STYLES.find((s) => s.isDefault)?.id !== 'earnings-command') bad.push('default-not-command');
  if (EARNINGS_MAP_FILTERS.length !== 8) bad.push('filters-not-8');
  if (EARNINGS_BEACON_CLASSES.length !== 5) bad.push('beacons-not-5');
  const zero = deriveBeacons([]);
  if (zero.total !== 0 || zero.pinned !== 0 || zero.byClass.researching !== 0) bad.push('zero-beacons-not-zero');
  if (!zero.noneRecorded.includes('verified-active') || !zero.noneRecorded.includes('verified-risk'))
    bad.push('verified-classes-not-none-recorded');
  const rec: EarningsOpportunity = {
    id: 't', category: 'Gig Economy Opportunities', title: 'x', source: 'y',
    recordedAt: '2026-12-14T00:00:00Z', truthState: 'UNVERIFIED', lat: 40, lon: -73,
  };
  const one = deriveBeacons([rec]);
  if (one.byClass.researching !== 1 || one.byClass['verified-active'] !== 0 || one.pinned !== 1)
    bad.push('unverified-record-not-researching-only');
  const text = JSON.stringify([EARNINGS_VIEW_CATEGORIES, EARNINGS_MAP_STYLES, EARNINGS_MAP_FILTERS, EARNINGS_SPECIAL_MODES]);
  if (/guaranteed|expected return|win ?rate/i.test(text)) bad.push('forbidden-claim');
  return bad;
}

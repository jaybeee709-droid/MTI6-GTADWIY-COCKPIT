/* Fill up all inventories (owner Dec 26 03:01 EST): bots well
 * knowledgeable and equipped. Every inventory/catalog/registry
 * counted per category (never summed into one blurred number),
 * gaps named, honest DISCOVERED/UNVERIFIED labels. Bot equip
 * flow per assignment: equip → verify → report → release;
 * Tribes are preference not limits, identities preserved, no
 * unpossessed capability claimed. */
import { COIN_CATALOG, coinCounts } from './coin-catalog-data';
import { EXCHANGES } from './one-map';
import { GPS_PROVIDERS, HOUSE_PORTALS_BY_COUNTRY, DIRECTORY_BY_COUNTRY } from './gps-providers';
import { RESOURCE_CATEGORIES } from './resource-registry-az';
import { API_FUNCTIONS } from './api-acquisition-registry';
import { EARTH_PROVIDERS } from './earth-provider-registry';
import { countrySourceCounts } from './country-sources-data';
import { TRADING_MODES } from './trading-modes-data';
import { SCREEN_WAYS, screenWaysCounts } from './screen-ways-data';
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { NEWS_COUNTRIES, US_STATES } from './local-news';

export interface InventoryRow {
  category: string; count: number; detail: string; gap: string;
}
export function inventoryRows(): InventoryRow[] {
  const cc = coinCounts();
  const cs = countrySourceCounts();
  const sw = screenWaysCounts();
  return [
    { category: '🪙 Coins', count: COIN_CATALOG.length, detail: Object.entries(cc).map(([k, v]) => `${k} ${v}`).join(' · '), gap: 'DISCOVERED/DISTRESSED/NO_DATA coins faded inert until verified + wired' },
    { category: '🏛️ Exchanges on globe', count: EXCHANGES.length, detail: `${EXCHANGES.filter((e) => e.priceSource).length} with wired price leg · ${EXCHANGES.filter((e) => !e.priceSource).length} faded`, gap: 'stock exchanges no price leg yet — faded, tap explains' },
    { category: '🛰️ Earth providers', count: EARTH_PROVIDERS.length, detail: 'map/satellite/transit/weather/camera providers with connection states', gap: 'keyed providers in owner-tap queue' },
    { category: '🧭 GPS providers', count: GPS_PROVIDERS.length, detail: `house portals ${HOUSE_PORTALS_BY_COUNTRY.length} countries · directories ${DIRECTORY_BY_COUNTRY.length} countries`, gap: 'per-town depth grows via OSM/Overpass + owner-tap keys' },
    { category: '📚 Resources A-Z', count: RESOURCE_CATEGORIES.length, detail: 'categories, 5-6 source legs each, labels honest', gap: 'energy/veterans/seniors thin — email-only keys together' },
    { category: '🗝️ API functions', count: API_FUNCTIONS.length, detail: 'primary + 2-3 fallbacks each, quota step-down', gap: 'Guardian→NASA→NYT→YouTube taps owed' },
    { category: '🌍 Countries sources', count: cs.countries, detail: `news ${cs.news} · portals ${cs.portals} · directories ${cs.directory} · currencies ${cs.currency}`, gap: 'live cameras town-by-town; Google licensed/billing parked' },
    { category: '📰 News places', count: NEWS_COUNTRIES.length, detail: `countries + ${US_STATES.length} US states/DC local chains`, gap: 'per-town RSS growth ongoing' },
    { category: '🖥️ DEX/CEX screens', count: CRYPTO_WORKSPACES.length, detail: 'Core 14 · Trading 6 · Routing 2 · Yield 12 · Derivatives 5 · Infra 8 · Specialized 11 + PO Trading named screen', gap: 'cex-intelligence/ai-compute/modular gated seats faded' },
    { category: '🎛️ Trading modes', count: TRADING_MODES.length, detail: `${TRADING_MODES.filter((m) => m.wired).length} bright (spot, PO) · ${TRADING_MODES.filter((m) => !m.wired).length} faded (perps/futures/options/margin)`, gap: 'derivatives venues not wired — catalog/education only' },
    { category: '🔀 Screen ways', count: sw.ways, detail: `${sw.botPaperWays} bot-paper ways · ${sw.brightWays} bright · ${sw.fadedWays} faded across ${SCREEN_WAYS.length} screen groups`, gap: `${sw.brightObserveWays} bright-observe ways remain; paper engines fill perps/options/prediction/yield first` },
  ];
}
export const BOT_EQUIP_FLOW = [
  'EQUIP: bot gets identity (Bot DNA), knowledge packs from these inventories, tools via Tool Router (disabled until owner grants), permissions + ceiling.',
  'VERIFY: bot proves the feed/tool answers live before claiming capability — DISCOVERED is not VERIFIED, UNKNOWN never zero.',
  'REPORT: bot reports with source + time + honest status; lessons written plain (learn from mistakes, cut loss).',
  'RELEASE: equipment returned after assignment; identity preserved, next assignment re-equips. Tribes are preference, not limits — any bot, any authorized assignment.',
  'Faded asset/way = bot does nothing there. Bright only where wired. Real money prepare-only, owner approves/signs.',
];

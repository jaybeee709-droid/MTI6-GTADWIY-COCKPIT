/* Custom Shops (owner Dec 26): shops on the internet + in the world,
 * fake money (GTADWIY game credits) vs real money, brand-independent
 * customization with bot help. REAL PURCHASES ARE GATED: this module can
 * never charge real money — realPurchase() always refuses OWNER_GATE.
 * No brand logos/names; Daniel's own brand only. Execution DISABLED. */
import {
  AZ_CUSTOM_OPTIONS, azItem, buildCredits, defaultOptions, sanitizeOptions,
  type AzBuild, type AzOptionGroup,
} from './az-custom-studio';

export type ShopKind = 'WORLD_DEALER' | 'WORLD_SHOP' | 'HOME_GARAGE' | 'INTERNET_SHOP';
export interface CustomShop {
  id: string; name: string; kind: ShopKind; where: string;
  sells: string[]; money: 'FAKE_CREDITS_ONLY'; realPurchase: 'GATED_OWNER_ONLY';
  note: string;
}
export const CUSTOM_SHOPS: CustomShop[] = [
  { id: 'dealer', name: '🏪 Auto-Body Dealer', kind: 'WORLD_DEALER', where: 'In the world, Free-Roam streets',
    sells: ['cars', 'trucks', 'bikes', 'paint', 'wheels', 'interior'], money: 'FAKE_CREDITS_ONLY',
    realPurchase: 'GATED_OWNER_ONLY', note: 'Drive in, customize, drive out. Game credits.' },
  { id: 'marina', name: '⚓ Marina & Boat Shop', kind: 'WORLD_SHOP', where: 'In the world, waterfront',
    sells: ['boats', 'yachts', 'jet skis', 'sails'], money: 'FAKE_CREDITS_ONLY',
    realPurchase: 'GATED_OWNER_ONLY', note: 'Float everything, customize hull/paint/extras.' },
  { id: 'airfield', name: '✈️ Airfield Shop', kind: 'WORLD_SHOP', where: 'In the world, airfield',
    sells: ['planes', 'helicopters', 'balloons', 'jets'], money: 'FAKE_CREDITS_ONLY',
    realPurchase: 'GATED_OWNER_ONLY', note: 'Fly everything, customize livery/extras.' },
  { id: 'boutique', name: '👑 Boutique', kind: 'WORLD_SHOP', where: 'In the world, shopping district',
    sells: ['clothes', 'jewelry', 'watches', 'shoes', 'bags'], money: 'FAKE_CREDITS_ONLY',
    realPurchase: 'GATED_OWNER_ONLY', note: 'Brand-style looks, no logos. Your own brand instead.' },
  { id: 'home', name: '🏠 Home Garage & Wardrobe', kind: 'HOME_GARAGE', where: 'At home in Free-Roam',
    sells: ['everything you own'], money: 'FAKE_CREDITS_ONLY',
    realPurchase: 'GATED_OWNER_ONLY', note: 'Customize at home, same tools as the dealer.' },
  { id: 'internet', name: '🌐 Internet Shop', kind: 'INTERNET_SHOP', where: 'Online inside MTI6 (in-game web)',
    sells: ['full A-Z catalog', 'wearables', 'custom orders'], money: 'FAKE_CREDITS_ONLY',
    realPurchase: 'GATED_OWNER_ONLY', note: 'Order in-game, delivered wherever you are. Not a real store.' },
];

/* Fake money wallet: game credits earned in GTADWIY, never convertible. */
export interface FakeWallet { credits: number; realMoney: 'GATED_OWNER_ONLY'; convertible: false }
export function fakeWallet(credits: unknown): FakeWallet {
  const n = typeof credits === 'number' && Number.isFinite(credits) ? Math.max(0, Math.floor(credits)) : 0;
  return { credits: n, realMoney: 'GATED_OWNER_ONLY', convertible: false };
}
export function spendFakeCredits(wallet: FakeWallet, build: AzBuild):
  { ok: true; wallet: FakeWallet } | { ok: false; reason: 'NOT_ENOUGH_FAKE_CREDITS'; needed: number; have: number } {
  if (wallet.credits < build.credits)
    return { ok: false, reason: 'NOT_ENOUGH_FAKE_CREDITS', needed: build.credits, have: wallet.credits };
  return { ok: true, wallet: fakeWallet(wallet.credits - build.credits) };
}
/* Real money: ALWAYS refused here. A real purchase needs Daniel's specific
 * yes for that named thing, outside this game module. */
export function realPurchase(): { ok: false; reason: 'OWNER_GATE'; execution: 'DISABLED' } {
  return { ok: false, reason: 'OWNER_GATE', execution: 'DISABLED' };
}

/* Brand-independent: make YOUR OWN brand — name, colors, crest text.
 * No copying real brand names/logos; validator refuses known marks. */
const KNOWN_MARKS = /\b(nike|adidas|gucci|rolex|cartier|lamborghini|ferrari|porsche|mercedes|bmw|tesla|supreme|louis vuitton|chanel|prada|balenciaga)\b/i;
export interface OwnBrand { name: string; colors: string[]; crest: string; trademark: 'OWN_BRAND_ONLY' }
export function makeOwnBrand(name: string, colors: string[], crest: string):
  { ok: true; brand: OwnBrand } | { ok: false; reason: 'KNOWN_TRADEMARK' | 'EMPTY_NAME' } {
  const clean = (name || '').trim().slice(0, 32);
  if (!clean) return { ok: false, reason: 'EMPTY_NAME' };
  if (KNOWN_MARKS.test(clean) || KNOWN_MARKS.test(crest || ''))
    return { ok: false, reason: 'KNOWN_TRADEMARK' };
  return { ok: true, brand: {
    name: clean, crest: (crest || clean.slice(0, 2).toUpperCase()).slice(0, 8),
    colors: (colors || []).filter((c) => typeof c === 'string').slice(0, 4),
    trademark: 'OWN_BRAND_ONLY' } };
}

/* Bots customize: type/speak what you want, bots pick supported options.
 * Unsupported wishes are named, never faked. Deterministic, local. */
export interface BotCustomPlan {
  options: Record<AzOptionGroup, string>; applied: string[]; unsupported: string[];
  credits: number | null; truth: string;
}
export function botCustomize(itemId: string, instruction: string): BotCustomPlan {
  const text = (instruction || '').toLowerCase();
  const options = defaultOptions(); const applied: string[] = []; const unsupported: string[] = [];
  const set = (g: AzOptionGroup, v: string, why: string) => {
    if ((AZ_CUSTOM_OPTIONS[g] as readonly string[]).includes(v)) { options[g] = v; applied.push(why); }
  };
  if (/gold/.test(text)) { set('paint', 'Gold Flake', 'gold paint'); set('wheels', 'Gold Rims', 'gold rims'); }
  if (/chrome/.test(text)) { set('finish', 'Chrome', 'chrome finish'); set('wheels', 'Chrome Spokes', 'chrome spokes'); }
  if (/blue/.test(text)) set('paint', 'Electric Blue', 'electric blue');
  if (/purple|royal/.test(text)) set('paint', 'Royal Purple', 'royal purple');
  if (/red/.test(text)) set('paint', 'Candy Red', 'candy red');
  if (/black|blackout/.test(text)) { set('paint', 'Midnight Black', 'midnight black'); set('wheels', 'Blackout', 'blackout wheels'); }
  if (/neon|glow|lights/.test(text)) set('lights', 'Neon Underglow', 'neon underglow');
  if (/lift|big tires|off.?road/.test(text)) { set('extras', 'Lift Kit', 'lift kit'); set('wheels', 'Off-Road', 'off-road wheels'); }
  if (/low|slammed/.test(text)) set('extras', 'Lowered', 'lowered');
  if (/luxury|leather|quilted/.test(text)) set('interior', 'Quilted Luxury', 'quilted luxury interior');
  if (/sound|speakers|bass/.test(text)) set('extras', 'Sound System', 'sound system');
  if (/logo|brand name|nike|gucci|rolex/.test(text))
    unsupported.push('real brand logos/names — use your own brand instead');
  if (/real money|buy for real|credit card/.test(text))
    unsupported.push('real-money purchase — gated, needs Daniel specific yes outside the game');
  if (/fly|wings on (a )?car/.test(text) && azItem(itemId)?.mode === 'RIDE')
    unsupported.push('making a car fly — pick a FLY item instead');
  const item = azItem(itemId);
  return { options: sanitizeOptions(options), applied, unsupported,
    credits: item ? buildCredits(item, options) : null,
    truth: 'Bots applied only supported options. Fake game credits. Real purchases gated.' };
}

export const SHOPS_TRUTH = {
  fakeMoney: "Fake money = Yahawah's World game credits. Earned in game, spent in game, never convertible to real money.",
  realMoney: 'Real purchases are GATED: nothing in these shops can charge real money. A real buy needs Daniel specific yes for that named thing.',
  brand: 'Brand-independent: style references only, no logos. Make your own brand name/colors/crest.',
  internet: 'Internet shop is in-game online ordering delivered wherever you are — not a real-world store.',
  delivery: 'Delivery is IN-GAME SIMULATED: order from home or any shop, delivered wherever you are, home, or a picked map place. Fake game credits only, never a real-world order.',
} as const;

/* Order + delivery wherever Daniel is (owner Dec 26): order a car (or
 * anything) from home or any custom shop and they deliver it to his
 * current Free-Roam spot, home, or a picked map place. IN-GAME
 * SIMULATED delivery, fake game credits only; real orders gated. */
export type DeliveryKind = 'HERE' | 'HOME' | 'MAP_PLACE';
export interface DeliveryPoint { kind: DeliveryKind; label: string }
export function sanitizeDeliveryPoint(raw: unknown): DeliveryPoint {
  const rec = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
  const kind: DeliveryKind = rec.kind === 'HOME' ? 'HOME' : rec.kind === 'MAP_PLACE' ? 'MAP_PLACE' : 'HERE';
  const fallback = kind === 'HOME' ? '🏠 Home garage' : kind === 'MAP_PLACE' ? '📍 Picked map place' : '📍 Where I am now';
  const label = typeof rec.label === 'string' && rec.label.trim() ? rec.label.trim().slice(0, 64) : fallback;
  return { kind, label };
}
export interface DeliveryOrder {
  id: string; buildId: string; buildName: string; shopId: string;
  point: DeliveryPoint; credits: number; etaMinutes: number;
  state: 'IN_GAME_DELIVERY_SIMULATED'; realOrder: false; execution: 'DISABLED';
}
export function orderDelivery(build: AzBuild, shopId: string, pointRaw: unknown, wallet: FakeWallet):
  { ok: true; order: DeliveryOrder; wallet: FakeWallet }
  | { ok: false; reason: 'UNKNOWN_SHOP' | 'NOT_ENOUGH_FAKE_CREDITS'; needed?: number; have?: number } {
  const shop = CUSTOM_SHOPS.find((x) => x.id === shopId);
  if (!shop) return { ok: false, reason: 'UNKNOWN_SHOP' };
  const spend = spendFakeCredits(wallet, build);
  if (!spend.ok) return { ok: false, reason: 'NOT_ENOUGH_FAKE_CREDITS', needed: spend.needed, have: spend.have };
  const point = sanitizeDeliveryPoint(pointRaw);
  const etaMinutes = point.kind === 'HERE' ? 5 : point.kind === 'HOME' ? 15 : 25;
  return { ok: true, wallet: spend.wallet, order: {
    id: `delivery-${build.id}-${Date.now().toString(36)}`, buildId: build.id,
    buildName: build.name, shopId: shop.id, point, credits: build.credits,
    etaMinutes, state: 'IN_GAME_DELIVERY_SIMULATED', realOrder: false, execution: 'DISABLED' } };
}

/* A-Z Custom Studio (owner Dec 26): fly / ride / float everything,
 * customize at an auto-body dealer or at home in Free-Roam, plus
 * clothes / jewelry / watches. TRADEMARK HONESTY: name-brand looks are
 * STYLE REFERENCES ONLY — generic descriptors, no logos, no counterfeit
 * marks, no affiliation, nothing sold. Game credits only; no real
 * purchase, no financial execution. Saved builds are on-device prefs. */

export type AzMode = 'FLY' | 'RIDE' | 'FLOAT' | 'WEAR';
export type AzPlace = 'DEALER' | 'HOME';

export interface AzItem {
  id: string; letter: string; name: string; mode: AzMode;
  kind: string; baseCredits: number; // GTADWIY game credits, never money
  styleRef: string; // generic style descriptor, never a trademark/logo
}

const R = (letter: string, name: string, kind: string, c: number, s: string): AzItem =>
  ({ id: `ride-${letter.toLowerCase()}`, letter, name, mode: 'RIDE', kind, baseCredits: c, styleRef: s });
const F = (letter: string, name: string, kind: string, c: number, s: string): AzItem =>
  ({ id: `fly-${letter.toLowerCase()}`, letter, name, mode: 'FLY', kind, baseCredits: c, styleRef: s });
const W = (letter: string, name: string, kind: string, c: number, s: string): AzItem =>
  ({ id: `float-${letter.toLowerCase()}`, letter, name, mode: 'FLOAT', kind, baseCredits: c, styleRef: s });

/* Every letter A-Z, three ways to move: ride it, fly it, float it. */
export const AZ_CATALOG: AzItem[] = [
  R('A', 'ATV Quad', 'off-road', 800, 'rugged trail style'), F('A', 'Airplane', 'prop plane', 9000, 'classic sky-tour style'), W('A', 'Airboat', 'swamp boat', 3500, 'everglades fan style'),
  R('B', 'Buggy', 'dune buggy', 1200, 'beach buggy style'), F('B', 'Blimp', 'airship', 15000, 'slow sky-cruise style'), W('B', 'Boat', 'speedboat', 6000, 'open-bow lake style'),
  R('C', 'Car', 'sports coupe', 5000, 'low sleek coupe style'), F('C', 'Chopper', 'helicopter', 12000, 'city tour style'), W('C', 'Catamaran', 'sail cat', 9000, 'twin-hull sail style'),
  R('D', 'Dirt Bike', 'motocross', 900, 'track racer style'), F('D', 'Drone Ride', 'passenger drone', 7000, 'future taxi style'), W('D', 'Dinghy', 'small boat', 400, 'harbor runabout style'),
  R('E', 'Electric Scooter', 'e-scooter', 300, 'city glide style'), F('E', 'Eagle Glider', 'glider', 4500, 'silent soaring style'), W('E', 'Express Ferry', 'ferry', 11000, 'harbor ferry style'),
  R('F', 'Four-Wheeler Truck', 'pickup 4x4', 6500, 'lifted truck style'), F('F', 'Fighter Jet', 'jet', 25000, 'sleek jet style'), W('F', 'Fishing Boat', 'fishing boat', 3800, 'deep-sea style'),
  R('G', 'Golf Cart', 'cart', 600, 'course cruiser style'), F('G', 'Gyrocopter', 'gyrocopter', 5500, 'open-cockpit style'), W('G', 'Gondola', 'gondola', 1500, 'canal classic style'),
  R('H', 'Horse', 'horse', 2000, 'trail horse style'), F('H', 'Hot Air Balloon', 'balloon', 4000, 'festival balloon style'), W('H', 'Hovercraft', 'hovercraft', 8000, 'amphibious style'),
  R('I', 'Ice Racer', 'snowmobile', 1800, 'snow trail style'), F('I', 'Island Hopper', 'seaplane', 10000, 'floatplane style'), W('I', 'Inflatable Raft', 'raft', 500, 'river raft style'),
  R('J', 'Jeep-style 4x4', 'off-road SUV', 7000, 'open-top trail style'), F('J', 'Jetpack', 'jetpack', 9500, 'personal flight style'), W('J', 'Jet Ski', 'personal watercraft', 2800, 'wave runner style'),
  R('K', 'Kart', 'go-kart', 700, 'track kart style'), F('K', 'Kite Wing', 'hang glider', 1600, 'cliff launch style'), W('K', 'Kayak', 'kayak', 350, 'river kayak style'),
  R('L', 'Limousine', 'limo', 13000, 'stretch luxury style'), F('L', 'Light Aircraft', 'ultralight', 5200, 'barnstormer style'), W('L', 'Luxury Yacht', 'yacht', 40000, 'mega-yacht style'),
  R('M', 'Motorcycle', 'cruiser bike', 4200, 'chrome cruiser style'), F('M', 'Military Cargo Plane', 'cargo plane', 30000, 'heavy lift style'), W('M', 'Motor Yacht', 'motor yacht', 22000, 'flybridge style'),
  R('N', 'Night Rider Coupe', 'muscle car', 6800, 'muscle car style'), F('N', 'News Helicopter', 'helicopter', 11500, 'sky camera style'), W('N', 'Narrowboat', 'canal boat', 5200, 'canal cruiser style'),
  R('O', 'Off-Road Racer', 'rally car', 7500, 'rally style'), F('O', 'Ocean Glider Plane', 'seaplane', 9800, 'coastal style'), W('O', 'Ocean Liner', 'cruise ship', 60000, 'grand liner style'),
  R('P', 'Pickup Truck', 'pickup', 5600, 'work truck style'), F('P', 'Private Jet', 'business jet', 45000, 'executive jet style'), W('P', 'Pontoon Boat', 'pontoon', 4600, 'party pontoon style'),
  R('Q', 'Quad Bike XL', 'ATV', 1100, 'mud trail style'), F('Q', 'Quiet Electric Plane', 'e-plane', 13500, 'silent electric style'), W('Q', 'Quick RIB', 'rigid inflatable', 3900, 'rescue RIB style'),
  R('R', 'Roadster', 'convertible', 8200, 'open-top roadster style'), F('R', 'Rocket Glider', 'rocket plane', 28000, 'space-age style'), W('R', 'Rowboat', 'rowboat', 250, 'lake classic style'),
  R('S', 'Sports Car', 'supercar', 18000, 'exotic supercar style'), F('S', 'Skydiver Plane', 'jump plane', 8600, 'drop-zone style'), W('S', 'Sailboat', 'sailboat', 7200, 'blue-water sail style'),
  R('T', 'Truck Semi', 'semi truck', 14000, 'highway hauler style'), F('T', 'Tour Helicopter', 'helicopter', 11800, 'sightseeing style'), W('T', 'Tugboat', 'tug', 9500, 'harbor tug style'),
  R('U', 'Utility Van', 'van', 4800, 'camper van style'), F('U', 'Ultralight Trike', 'trike', 3400, 'open trike style'), W('U', 'Underwater Sub', 'submersible', 35000, 'deep explorer style'),
  R('V', 'Vintage Classic Car', 'classic car', 16000, 'golden-era classic style'), F('V', 'VTOL Flyer', 'VTOL', 32000, 'vertical lift style'), W('V', 'Viking Ship', 'longship', 12500, 'longship style'),
  R('W', 'Wagon Family SUV', 'SUV', 5900, 'family SUV style'), F('W', 'Warbird Plane', 'warbird', 21000, 'vintage warbird style'), W('W', 'Wakeboard Boat', 'wake boat', 8400, 'wake tower style'),
  R('X', 'Xtreme Monster Truck', 'monster truck', 15000, 'monster jam style'), F('X', 'X-Wing-style Flyer', 'sci-fi flyer', 38000, 'sci-fi starfighter style'), W('X', 'Xtreme Race Boat', 'offshore racer', 26000, 'offshore racing style'),
  R('Y', 'Yard Tractor Racer', 'tractor', 1300, 'farm racer style'), F('Y', 'Yacht Copter', 'helicopter', 17000, 'yacht tender style'), W('Y', 'Yacht Tender', 'tender', 3100, 'tender style'),
  R('Z', 'Zippy City Car', 'city car', 2600, 'compact city style'), F('Z', 'Zeppelin', 'zeppelin', 24000, 'grand airship style'), W('Z', 'Zodiac-style RIB', 'RIB', 3600, 'expedition RIB style'),
];

/* Wearables: clothes, jewelry, watches — style references only. */
export const AZ_WEARABLES: AzItem[] = [
  { id: 'wear-sneakers', letter: 'S', name: 'Sneakers', mode: 'WEAR', kind: 'shoes', baseCredits: 450, styleRef: 'high-top court style, no logo' },
  { id: 'wear-hoodie', letter: 'H', name: 'Hoodie', mode: 'WEAR', kind: 'clothes', baseCredits: 300, styleRef: 'streetwear hoodie style, no logo' },
  { id: 'wear-jacket', letter: 'J', name: 'Jacket', mode: 'WEAR', kind: 'clothes', baseCredits: 650, styleRef: 'designer-cut jacket style, no logo' },
  { id: 'wear-jeans', letter: 'J', name: 'Jeans', mode: 'WEAR', kind: 'clothes', baseCredits: 280, styleRef: 'premium denim style, no logo' },
  { id: 'wear-cap', letter: 'C', name: 'Cap', mode: 'WEAR', kind: 'clothes', baseCredits: 120, styleRef: 'fitted cap style, blank front' },
  { id: 'wear-chain', letter: 'C', name: 'Gold Chain', mode: 'WEAR', kind: 'jewelry', baseCredits: 2400, styleRef: 'cuban-link chain style, unbranded' },
  { id: 'wear-pendant', letter: 'P', name: 'Pendant', mode: 'WEAR', kind: 'jewelry', baseCredits: 1800, styleRef: 'iced pendant style, custom initial only' },
  { id: 'wear-ring', letter: 'R', name: 'Ring', mode: 'WEAR', kind: 'jewelry', baseCredits: 1500, styleRef: 'championship ring style, custom crest' },
  { id: 'wear-earrings', letter: 'E', name: 'Earrings', mode: 'WEAR', kind: 'jewelry', baseCredits: 900, styleRef: 'diamond stud style, unbranded' },
  { id: 'wear-watch-lux', letter: 'W', name: 'Luxury Watch', mode: 'WEAR', kind: 'watch', baseCredits: 12000, styleRef: 'luxury dive-watch style, no brand name or logo' },
  { id: 'wear-watch-gold', letter: 'W', name: 'Gold Watch', mode: 'WEAR', kind: 'watch', baseCredits: 20000, styleRef: 'solid-gold president style, no brand name or logo' },
  { id: 'wear-watch-sport', letter: 'W', name: 'Sport Watch', mode: 'WEAR', kind: 'watch', baseCredits: 2200, styleRef: 'chronograph sport style, unbranded' },
  { id: 'wear-shades', letter: 'S', name: 'Sunglasses', mode: 'WEAR', kind: 'clothes', baseCredits: 380, styleRef: 'designer-frame style, no logo' },
  { id: 'wear-bag', letter: 'B', name: 'Designer-style Bag', mode: 'WEAR', kind: 'clothes', baseCredits: 3200, styleRef: 'luxury tote style, plain, no monogram or logo' },
];

export const AZ_CUSTOM_OPTIONS = {
  paint: ['Electric Blue', 'Royal Purple', 'Candy Red', 'Midnight Black', 'Pearl White', 'Gold Flake', 'Chrome Wrap', 'Matte Green', 'Sunset Orange', 'Custom Color'],
  finish: ['Gloss', 'Matte', 'Metallic', 'Pearl', 'Chrome', 'Carbon'],
  wheels: ['Stock', 'Chrome Spokes', 'Blackout', 'Gold Rims', 'Off-Road', 'Spinner Style'],
  interior: ['Cloth', 'Leather', 'Quilted Luxury', 'Racing Seats', 'Wood Trim'],
  lights: ['Stock', 'Neon Underglow', 'Halo Rings', 'Light Bar'],
  extras: ['Spoiler', 'Lift Kit', 'Lowered', 'Roof Rack', 'Sound System', 'Tinted Windows', 'Custom Plate', 'None'],
} as const;
export type AzOptionGroup = keyof typeof AZ_CUSTOM_OPTIONS;

export interface AzBuild {
  id: string; itemId: string; place: AzPlace;
  options: Record<AzOptionGroup, string>; name: string; credits: number;
  partColors: Partial<Record<AzPart, string>>; // any-color per part, hex only
  partMaterials: Partial<Record<AzPart, string>>; // wrap/carbon/metal/wood per part
}

/* Any color, any part (owner Dec 26): full color picker in custom shops
 * on the map AND at home — same tools both places. Hex colors only,
 * junk rejected. Parts cover ride/fly/float/wear. */
export type AzPart = 'body' | 'top' | 'chop' | 'underneath' | 'accent' | 'wheels'
  | 'interior' | 'lights' | 'extras' | 'hull' | 'sails' | 'livery' | 'wearable';
export const AZ_PART_LABEL: Record<AzPart, string> = {
  body: '🎨 Body / Paint', top: '🔝 Top / Roof', chop: '✂️ Chop Top',
  underneath: '⬇️ Underneath / Chassis', accent: '✨ Accent / Trim', wheels: '🛞 Wheels / Rims',
  interior: '💺 Interior', lights: '💡 Lights / Underglow', extras: '🔩 Extras',
  hull: '⛵ Hull', sails: '⛵ Sails', livery: '✈️ Livery / Stripes', wearable: '👑 Fabric / Metal',
};
export function partsForItem(item: AzItem): AzPart[] {
  if (item.mode === 'WEAR') return ['wearable', 'accent', 'extras'];
  if (item.mode === 'FLOAT') return ['hull', 'top', 'underneath', 'sails', 'body', 'accent', 'interior', 'lights', 'extras'];
  if (item.mode === 'FLY') return ['body', 'top', 'underneath', 'livery', 'accent', 'interior', 'lights', 'extras'];
  return ['body', 'top', 'chop', 'underneath', 'accent', 'wheels', 'interior', 'lights', 'extras'];
}
export const PART_COLOR_CREDITS = 120; // game credits per custom-painted part
export function sanitizeColor(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const t = raw.trim().toLowerCase();
  const short = /^#([0-9a-f]{3})$/.exec(t);
  if (short) return '#' + short[1].split('').map((c) => c + c).join('');
  return /^#[0-9a-f]{6}$/.test(t) ? t : null;
}
export function sanitizePartColors(raw: unknown): Partial<Record<AzPart, string>> {
  const out: Partial<Record<AzPart, string>> = {};
  if (raw && typeof raw === 'object') {
    for (const part of Object.keys(AZ_PART_LABEL) as AzPart[]) {
      const c = sanitizeColor((raw as Record<string, unknown>)[part]);
      if (c) out[part] = c;
    }
  }
  return out;
}
export function sanitizeColorList(raw: unknown, cap = 12): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const v of raw) { const c = sanitizeColor(v); if (c && !out.includes(c)) out.push(c); if (out.length >= cap) break; }
  return out;
}
/* Hue slider math: slide to find ANY color, not just named paints. */
export function hslToHex(h: number, sPct: number, lPct: number): string {
  const hN = ((h % 360) + 360) % 360 / 360, sN = Math.min(100, Math.max(0, sPct)) / 100,
    lN = Math.min(100, Math.max(0, lPct)) / 100;
  const f = (n: number) => {
    const k = (n + hN * 12) % 12;
    const a = sN * Math.min(lN, 1 - lN);
    const v = lN - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
    return Math.round(255 * v).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}
export function hexToHue(hex: string): number {
  const c = sanitizeColor(hex); if (!c) return 0;
  const r = parseInt(c.slice(1, 3), 16) / 255, g = parseInt(c.slice(3, 5), 16) / 255,
    b = parseInt(c.slice(5, 7), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return 0;
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return Math.round(((h * 60) + 360) % 360);
}

export const AZ_TRUTH = {
  trademark: 'Name-brand looks are STYLE REFERENCES ONLY: generic descriptors, no logos, no brand names on items, no counterfeit marks, not affiliated with any brand.',
  money: "Yahawah's World game credits only. No real purchase, no real money, financial execution DISABLED.",
  dealer: 'Auto-body dealer = in-game shop in Free-Roam. Home = your garage/wardrobe at home in Free-Roam. Same customizer both places.',
  live: 'Catalog + customizer are local game content. Real vehicle/boat/aircraft positions stay with their live feeds, never faked here.',
  color: 'Any color on any part: full picker + hue slide + hex, same in map custom shops and at home. Custom part colors cost game credits each.',
  materials: 'Advanced color box: wraps, carbon, metals, wood, leather, glow on every part — top, chop, underneath, interior, lights. Material + color combine, game credits per part.',
} as const;

/* Advanced color box materials (owner Dec 26): wraps, carbon, metals,
 * wood and more on EVERY part — top, underneath, interior, chop, lights.
 * Material + any-color combine; preview is a CSS pattern, game only. */
export type AzMaterialGroup = 'PAINT' | 'WRAP' | 'CARBON' | 'METAL' | 'WOOD' | 'INTERIOR' | 'GLOW';
export interface AzMaterial { id: string; label: string; group: AzMaterialGroup; credits: number }
const MAT = (id: string, label: string, group: AzMaterialGroup, credits: number): AzMaterial =>
  ({ id, label, group, credits });
export const AZ_MATERIALS: AzMaterial[] = [
  MAT('gloss-paint', 'Gloss Paint', 'PAINT', 0), MAT('matte-paint', 'Matte Paint', 'PAINT', 150),
  MAT('pearl-paint', 'Pearl Paint', 'PAINT', 350), MAT('candy-paint', 'Candy Paint', 'PAINT', 450),
  MAT('wrap-gloss', 'Gloss Wrap', 'WRAP', 400), MAT('wrap-matte', 'Matte Wrap', 'WRAP', 400),
  MAT('wrap-chrome', 'Chrome Wrap', 'WRAP', 900), MAT('wrap-shift', 'Color-Shift Wrap', 'WRAP', 1100),
  MAT('wrap-camo', 'Camo Wrap', 'WRAP', 650), MAT('wrap-carbon-look', 'Carbon-Look Wrap', 'WRAP', 700),
  MAT('carbon-fiber', 'Carbon Fiber', 'CARBON', 1200), MAT('forged-carbon', 'Forged Carbon', 'CARBON', 1800),
  MAT('carbon-colored', 'Colored Carbon', 'CARBON', 1500),
  MAT('metal-chrome', 'Chrome Metal', 'METAL', 1000), MAT('metal-brushed', 'Brushed Steel', 'METAL', 800),
  MAT('metal-gold', 'Gold Metal', 'METAL', 2500), MAT('metal-copper', 'Copper Metal', 'METAL', 1400),
  MAT('metal-rose', 'Rose Gold Metal', 'METAL', 2200), MAT('metal-black-chrome', 'Black Chrome', 'METAL', 1300),
  MAT('wood-walnut', 'Walnut Wood', 'WOOD', 900), MAT('wood-oak', 'Oak Wood', 'WOOD', 750),
  MAT('wood-bamboo', 'Bamboo Wood', 'WOOD', 600), MAT('wood-ebony', 'Ebony Wood', 'WOOD', 1100),
  MAT('int-leather', 'Leather', 'INTERIOR', 500), MAT('int-quilted', 'Quilted Leather', 'INTERIOR', 850),
  MAT('int-suede', 'Suede / Alcantara-style', 'INTERIOR', 700), MAT('int-velvet', 'Velvet', 'INTERIOR', 650),
  MAT('glow-neon', 'Neon Glow', 'GLOW', 550), MAT('glow-tint', 'Tinted Glass', 'GLOW', 300),
  MAT('glow-crystal', 'Crystal / Iced', 'GLOW', 2000),
];
export const AZ_MATERIAL_GROUP_LABEL: Record<AzMaterialGroup, string> = {
  PAINT: '🎨 Paint', WRAP: '🎁 Wraps', CARBON: '⬛ Carbon', METAL: '🥇 Metals',
  WOOD: '🪵 Wood', INTERIOR: '💺 Interior', GLOW: '💡 Glow / Glass',
};
export function azMaterial(id: unknown): AzMaterial | null {
  return AZ_MATERIALS.find((m) => m.id === id) ?? null;
}
export function sanitizePartMaterials(raw: unknown): Partial<Record<AzPart, string>> {
  const out: Partial<Record<AzPart, string>> = {};
  if (raw && typeof raw === 'object') {
    for (const part of Object.keys(AZ_PART_LABEL) as AzPart[]) {
      const m = azMaterial((raw as Record<string, unknown>)[part]);
      if (m && m.id !== 'gloss-paint') out[part] = m.id;
    }
  }
  return out;
}
export function partMaterialCredits(partMaterials?: Partial<Record<AzPart, string>>): number {
  return Object.values(sanitizePartMaterials(partMaterials))
    .reduce((sum, id) => sum + (azMaterial(id)?.credits ?? 0), 0);
}
/* CSS preview pattern for material + chosen color (advanced color box). */
export function materialPreview(materialId: string, color: string): string {
  const c = sanitizeColor(color) ?? '#00b7ff';
  const m = azMaterial(materialId);
  if (!m) return c;
  switch (m.group) {
    case 'CARBON': return `repeating-conic-gradient(#111 0% 25%, ${c} 0% 50%) 0 0/14px 14px`;
    case 'WOOD': return `repeating-linear-gradient(93deg, ${c} 0 10px, #6b4423 10px 13px, ${c} 13px 24px)`;
    case 'METAL': return `linear-gradient(135deg, #ffffff 0%, ${c} 35%, #222222 55%, ${c} 75%, #ffffff 100%)`;
    case 'WRAP': return m.id === 'wrap-shift'
      ? `linear-gradient(120deg, ${c}, #8b5cff, #00b7ff, ${c})`
      : m.id === 'wrap-camo'
        ? `radial-gradient(circle at 25% 30%, ${c} 22%, transparent 23%), radial-gradient(circle at 70% 65%, #2e4a22 26%, transparent 27%), #556b2f`
        : `linear-gradient(160deg, #ffffff55, transparent 45%), ${c}`;
    case 'INTERIOR': return `radial-gradient(circle at 50% 40%, ${c}, #00000088 130%)`;
    case 'GLOW': return `radial-gradient(circle, #ffffff 0%, ${c} 45%, #000000 110%)`;
    default: return `linear-gradient(160deg, #ffffff66, transparent 50%), ${c}`;
  }
}

export function azByLetter(letter: string): AzItem[] {
  const L = (letter || '').toUpperCase();
  return AZ_CATALOG.filter((i) => i.letter === L);
}
export function azItem(id: string): AzItem | null {
  return [...AZ_CATALOG, ...AZ_WEARABLES].find((i) => i.id === id) ?? null;
}
export function defaultOptions(): Record<AzOptionGroup, string> {
  return { paint: 'Electric Blue', finish: 'Gloss', wheels: 'Stock', interior: 'Cloth', lights: 'Stock', extras: 'None' };
}
const OPTION_CREDITS: Record<string, number> = {
  'Gold Flake': 900, 'Chrome Wrap': 1200, 'Custom Color': 600, Chrome: 800, Carbon: 700,
  'Chrome Spokes': 650, 'Gold Rims': 950, 'Spinner Style': 1100, 'Quilted Luxury': 850,
  Leather: 500, 'Neon Underglow': 450, 'Lift Kit': 750, 'Sound System': 550,
};
export function buildCredits(item: AzItem, options: Record<AzOptionGroup, string>,
  partColors?: Partial<Record<AzPart, string>>,
  partMaterials?: Partial<Record<AzPart, string>>): number {
  let total = item.baseCredits;
  for (const v of Object.values(options)) total += OPTION_CREDITS[v] ?? 0;
  total += Object.keys(sanitizePartColors(partColors)).length * PART_COLOR_CREDITS;
  total += partMaterialCredits(partMaterials);
  return total;
}
export function makeBuild(itemId: string, place: AzPlace,
  options: Record<AzOptionGroup, string>, name?: string,
  partColors?: Partial<Record<AzPart, string>>,
  partMaterials?: Partial<Record<AzPart, string>>): AzBuild | null {
  const item = azItem(itemId);
  if (!item) return null;
  const clean = sanitizeOptions(options);
  const colors = sanitizePartColors(partColors);
  const materials = sanitizePartMaterials(partMaterials);
  return {
    id: `build-${itemId}-${Date.now().toString(36)}`, itemId,
    place: place === 'HOME' ? 'HOME' : 'DEALER', options: clean,
    name: (name || `${item.name} Custom`).slice(0, 48),
    credits: buildCredits(item, clean, colors, materials), partColors: colors, partMaterials: materials,
  };
}
export function sanitizeOptions(raw: unknown): Record<AzOptionGroup, string> {
  const out = defaultOptions();
  if (raw && typeof raw === 'object') {
    for (const g of Object.keys(AZ_CUSTOM_OPTIONS) as AzOptionGroup[]) {
      const v = (raw as Record<string, unknown>)[g];
      if (typeof v === 'string' && (AZ_CUSTOM_OPTIONS[g] as readonly string[]).includes(v)) out[g] = v;
    }
  }
  return out;
}
export interface AzPrefs { builds: AzBuild[]; recentColors: string[]; favoriteColors: string[]; affectsCanonical: false }
export const AZ_PREFS_KEY = 'mti6.az-custom-studio.v1';
export function sanitizeAzPrefs(raw: unknown): AzPrefs {
  const builds: AzBuild[] = [];
  const list = raw && typeof raw === 'object' ? (raw as { builds?: unknown }).builds : null;
  if (Array.isArray(list)) {
    for (const b of list.slice(0, 64)) {
      if (!b || typeof b !== 'object') continue;
      const rec = b as Record<string, unknown>;
      const item = typeof rec.itemId === 'string' ? azItem(rec.itemId) : null;
      if (!item) continue;
      const options = sanitizeOptions(rec.options);
      const partColors = sanitizePartColors(rec.partColors);
      const partMaterials = sanitizePartMaterials(rec.partMaterials);
      builds.push({
        id: typeof rec.id === 'string' ? rec.id.slice(0, 64) : `build-${item.id}`,
        itemId: item.id, place: rec.place === 'HOME' ? 'HOME' : 'DEALER', options,
        name: typeof rec.name === 'string' ? rec.name.slice(0, 48) : `${item.name} Custom`,
        credits: buildCredits(item, options, partColors, partMaterials), // recomputed, junk never trusted
        partColors, partMaterials,
      });
    }
  }
  const rec = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
  return { builds, recentColors: sanitizeColorList(rec.recentColors),
    favoriteColors: sanitizeColorList(rec.favoriteColors), affectsCanonical: false };
}
export function loadAzPrefs(): AzPrefs {
  try { return sanitizeAzPrefs(JSON.parse(localStorage.getItem(AZ_PREFS_KEY) || 'null')); }
  catch { return { builds: [], recentColors: [], favoriteColors: [], affectsCanonical: false }; }
}
export function saveAzPrefs(p: AzPrefs): void {
  try { localStorage.setItem(AZ_PREFS_KEY, JSON.stringify(sanitizeAzPrefs(p))); } catch { /* on-device only */ }
}

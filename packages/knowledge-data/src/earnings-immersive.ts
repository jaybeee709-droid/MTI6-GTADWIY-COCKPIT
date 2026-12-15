/* Earnings Immersive Shell contract (2026-12-13, Daniel 9:21 PM:
 * "Earnings World screens like DEX58 immersive; click Earnings
 * World Engine -> see World Map Engine SMALLER center + stars
 * pinned in locations around world + different earnings screens
 * around it; click each -> immersive pops large center").
 *
 * Track A = shared shell/contract/UI + registry seam. Track B/C
 * plug real screen content in through EarningsImmersiveScreen
 * records (mergeEarningsScreens) and the shell's
 * renderScreenContent prop — they never fork this shell.
 *
 * Single home: web src/earnings-immersive.ts is a shim; Expo
 * mobile/tablet imports this same file. Pure logic only.
 *
 * Truth law, unchanged:
 *  - Centre is the master World Engine Map, SMALLER — never the
 *    Crypto Globe. Crypto Earnings is a cross-world seam screen;
 *    it never pins on the flat master map.
 *  - Navigation stars/chips AROUND the map are screen selectors,
 *    not places. Geographic pins exist ONLY from a recorded
 *    opportunity with a real recorded location + provenance and
 *    a D4-eligible category (pinForRecord); otherwise NO_PINS.
 *  - Canonical Earnings 20 untouched verbatim/order: screens map
 *    onto them via canonicalRefs, expansion lanes stay labelled.
 *  - STAR (he/him) supervises; one canonical Tribe principal
 *    presents (presentation rotation, never a role replacement).
 *  - Qualitative bands only — no 0-100 score field exists here.
 *    UNKNOWN is never zero and never rendered as $0. No fake
 *    data, pins, prices, earnings, or bot activity.
 *  - Colour law: violet = bots/STAR, green = profits/verified
 *    only (absence is NEVER green), red = confirmed-and-active
 *    alert only. */
import { EARNINGS_CATEGORIES, TRIBE_PRINCIPALS } from './worlds-data';
import { CANONICAL_TRIBE } from './principal-registry';
import {
  earningsLocationFor, pinForRecord,
  type EarningsLocationRule, type EarningsOpportunity,
} from './earnings-world';
import { beaconColorFor, classifyBeacon, type BeaconClassId } from './beacons';
import {
  EARNINGS_SITEMAP,
  type EarningsSitemapRoute, type EarningsSitemapState,
} from './earnings-sitemap';
import type { WorkspaceMode } from './workspace-modes';

export type { WorkspaceMode };
export type EarningsScreenState = EarningsSitemapState;
export type EarningsScreenGroup =
  | 'Command & Map' | 'Hard Assets' | 'Business & Commerce'
  | 'Work & Services' | 'Rewards Lanes' | 'Centers & Knowledge'
  | 'Cross-World Seam';

export const EARNINGS_SCREEN_GROUPS: EarningsScreenGroup[] = [
  'Command & Map', 'Hard Assets', 'Business & Commerce',
  'Work & Services', 'Rewards Lanes', 'Centers & Knowledge',
  'Cross-World Seam',
];

export interface EarningsSublayer {
  id: string;
  label: string;
  state: EarningsScreenState;
  /** Honest note; a sublayer never invents its own data. */
  note: string;
}

/** Registry record Track B/C plug into. Same id as a default
 *  screen replaces it (filling it in); a new id appends. */
export interface EarningsImmersiveScreen {
  id: string;
  label: string;
  group: EarningsScreenGroup;
  state: EarningsScreenState;
  summary: string;
  /** Provenance for the state — cited surface or plain absence. */
  evidence: string;
  /** Canonical Earnings categories, verbatim. [] = expansion. */
  canonicalRefs: string[];
  route?: EarningsSitemapRoute;
  pinRule: EarningsLocationRule;
  /** True only for the Crypto Earnings cross-world seam. */
  crossWorld?: boolean;
  /** Canonical Tribe principal display name presenting. */
  presenter: string;
  supervisor: 'STAR';
  /** Operating modes only where a workflow suits them. */
  modesSuited: boolean;
  defaultMode?: WorkspaceMode;
  sublayers: EarningsSublayer[];
  /** Related-constellation screen ids (labelled in the UI). */
  relatedIds: string[];
}

const GROUP_OF: Record<string, EarningsScreenGroup> = {
  dashboard: 'Command & Map', 'world-engine-map': 'Command & Map',
  opportunities: 'Command & Map',
  'precious-metals': 'Hard Assets', diamonds: 'Hard Assets',
  gemstones: 'Hard Assets', collectibles: 'Hard Assets',
  businesses: 'Business & Commerce', 'real-estate': 'Business & Commerce',
  'e-commerce': 'Business & Commerce', 'digital-assets': 'Business & Commerce',
  'businesses-we-use': 'Business & Commerce',
  'businesses-we-own': 'Business & Commerce',
  'businesses-we-watch': 'Business & Commerce',
  employment: 'Work & Services', services: 'Work & Services',
  'affiliate-marketing': 'Rewards Lanes', cashback: 'Rewards Lanes',
  'gift-cards': 'Rewards Lanes',
  'bot-operations': 'Centers & Knowledge', 'research-center': 'Centers & Knowledge',
  'verification-center': 'Centers & Knowledge', 'risk-center': 'Centers & Knowledge',
  'knowledge-base': 'Centers & Knowledge', 'documents-vault': 'Centers & Knowledge',
  'crypto-earnings': 'Cross-World Seam',
};

/* Modes suit screens with an observable/preparable workflow.
 * Knowledge, documents and pure-record lanes get none. */
const MODES_SUITED = new Set([
  'dashboard', 'world-engine-map', 'opportunities', 'businesses',
  'precious-metals', 'diamonds', 'gemstones', 'collectibles',
  'real-estate', 'e-commerce', 'affiliate-marketing', 'cashback',
  'gift-cards', 'employment', 'services', 'digital-assets',
  'businesses-we-watch', 'bot-operations', 'research-center',
  'verification-center', 'risk-center',
]);

export const CANONICAL_TRIBE_NAMES: string[] =
  TRIBE_PRINCIPALS.map((p) => p.displayName);

/** Deterministic presentation rotation over the canonical 12. */
export function presenterForScreenIndex(index: number): string {
  return CANONICAL_TRIBE_NAMES[
    ((index % CANONICAL_TRIBE_NAMES.length) + CANONICAL_TRIBE_NAMES.length)
      % CANONICAL_TRIBE_NAMES.length];
}

function relatedFor(
  id: string, group: EarningsScreenGroup, canonicalRefs: string[],
): string[] {
  const related = EARNINGS_SITEMAP
    .filter((n) => n.id !== id && (
      GROUP_OF[n.id] === group
      || n.canonicalRefs.some((c) => canonicalRefs.includes(c))))
    .slice(0, 6)
    .map((n) => n.id);
  // Sole-member group (Crypto Earnings seam): constellation points
  // back at the command screens it seams from, never at itself.
  return related.length > 0 ? related
    : ['dashboard', 'world-engine-map', 'opportunities'].filter((r) => r !== id);
}

/** Default registry: the 26 sitemap top-level lanes as immersive
 *  screens around the smaller master map. Canonical 20 are mapped
 *  onto, never renamed/reordered/extended. */
export const DEFAULT_EARNINGS_IMMERSIVE_SCREENS: EarningsImmersiveScreen[] =
  EARNINGS_SITEMAP.map((node, i) => {
    const group = GROUP_OF[node.id] ?? 'Centers & Knowledge';
    const crossWorld = node.id === 'crypto-earnings';
    return {
      id: node.id,
      label: node.label,
      group,
      state: node.state,
      summary: node.summary,
      evidence: node.evidence,
      canonicalRefs: [...node.canonicalRefs],
      ...(node.route ? { route: node.route } : {}),
      // Crypto-earnings never pins on the flat master map.
      pinRule: crossWorld ? 'NEVER' : node.pinRule,
      ...(crossWorld ? { crossWorld: true } : {}),
      presenter: presenterForScreenIndex(i),
      supervisor: 'STAR' as const,
      modesSuited: MODES_SUITED.has(node.id),
      ...(MODES_SUITED.has(node.id)
        ? { defaultMode: 'MANUAL' as WorkspaceMode } : {}),
      sublayers: node.children.length > 0
        ? node.children.map((c) => ({
            id: c.id, label: c.label, state: c.state, note: c.summary,
          }))
        : [
            { id: `${node.id}/records`, label: 'Recorded Records',
              state: 'STRUCTURED' as const,
              note: 'Recorded, sourced entries only; empty reads NO_DATA.' },
            { id: `${node.id}/provenance`, label: 'Provenance',
              state: 'STRUCTURED' as const,
              note: 'Source + truth state on every record; UNKNOWN stays UNKNOWN.' },
          ],
      relatedIds: relatedFor(node.id, group, node.canonicalRefs),
    };
  });

export function filterEarningsScreens(
  screens: EarningsImmersiveScreen[],
  group: EarningsScreenGroup | 'ALL',
): EarningsImmersiveScreen[] {
  return group === 'ALL' ? screens : screens.filter((s) => s.group === group);
}

export function validateEarningsScreen(s: EarningsImmersiveScreen): string[] {
  const bad: string[] = [];
  if (!s.id.trim() || !s.label.trim()) bad.push('missing-id-or-label');
  if (!EARNINGS_SCREEN_GROUPS.includes(s.group)) bad.push(`bad-group:${s.id}`);
  if (!s.evidence.trim()) bad.push(`missing-evidence:${s.id}`);
  if (s.supervisor !== 'STAR') bad.push(`supervisor-not-star:${s.id}`);
  if (!CANONICAL_TRIBE_NAMES.includes(s.presenter))
    bad.push(`non-canonical-presenter:${s.id}:${s.presenter}`);
  for (const ref of s.canonicalRefs)
    if (!EARNINGS_CATEGORIES.includes(ref))
      bad.push(`non-canonical-ref:${s.id}:${ref}`);
  // D4: mapped only onto NEVER categories => never pins.
  if (s.canonicalRefs.length > 0
    && s.canonicalRefs.every((c) => earningsLocationFor(c) === 'NEVER')
    && s.pinRule !== 'NEVER')
    bad.push(`d4-never-loosened:${s.id}`);
  if (s.crossWorld && s.pinRule !== 'NEVER')
    bad.push(`cross-world-pins-on-flat-map:${s.id}`);
  if (!s.modesSuited && s.defaultMode)
    bad.push(`mode-on-unsuited-screen:${s.id}`);
  if (s.relatedIds.includes(s.id)) bad.push(`related-to-self:${s.id}`);
  const subIds = new Set<string>();
  for (const sub of s.sublayers) {
    if (subIds.has(sub.id)) bad.push(`duplicate-sublayer:${sub.id}`);
    subIds.add(sub.id);
  }
  // No numeric score/rating field may ride in on a plugin record.
  const walk = (v: unknown, path: string): void => {
    if (!v || typeof v !== 'object') return;
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      if (/score|rating|percent|confidence/i.test(k) && typeof val === 'number')
        bad.push(`numeric-rating:${path}.${k}`);
      walk(val, `${path}.${k}`);
    }
  };
  walk(s, s.id);
  return bad;
}

/** Track B/C seam: plugin records replace a default by id or
 *  append; invalid records are refused whole, never half-merged. */
export function mergeEarningsScreens(
  base: EarningsImmersiveScreen[],
  plugins: EarningsImmersiveScreen[],
): { screens: EarningsImmersiveScreen[]; errors: string[] } {
  const errors: string[] = [];
  const screens = [...base];
  for (const plugin of plugins) {
    const problems = validateEarningsScreen(plugin);
    if (problems.length > 0) { errors.push(...problems); continue; }
    const at = screens.findIndex((s) => s.id === plugin.id);
    if (at >= 0) screens[at] = plugin; else screens.push(plugin);
  }
  const ids = new Set(screens.map((s) => s.id));
  for (const s of screens)
    for (const rel of s.relatedIds)
      if (!ids.has(rel)) errors.push(`related-missing:${s.id}:${rel}`);
  return { screens, errors };
}

// ---------------------------------------------------------- map pins
export interface EarningsMapPin {
  recordId: string;
  title: string;
  category: string;
  lat: number;
  lon: number;
  placeLabel: string | null;
  provenance: string;
  truthState: 'UNVERIFIED';
  /** D1: pin colour = beacon class colour, never D4 rule. */
  beaconClass: BeaconClassId;
  color: string;
}

/** Geographic stars/pins: ONLY sourced recorded locations on
 *  D4-eligible canonical categories. Everything else is NO_PINS,
 *  said plainly — navigation chips are never places. */
export function earningsMapPins(records: EarningsOpportunity[]): {
  pins: EarningsMapPin[];
  state: 'NO_PINS' | 'RECORDED_PINS';
} {
  const pins: EarningsMapPin[] = [];
  for (const rec of records) {
    // D5: pinForRecord IS the provenance gate — no second check here.
    const pin = pinForRecord(rec);
    if (!pin) continue;
    pins.push({
      recordId: rec.id, title: rec.title, category: rec.category,
      lat: pin.lat, lon: pin.lon,
      placeLabel: rec.placeLabel ?? null,
      provenance: rec.source, truthState: 'UNVERIFIED',
      beaconClass: classifyBeacon(rec), color: beaconColorFor(rec),
    });
  }
  return { pins, state: pins.length > 0 ? 'RECORDED_PINS' : 'NO_PINS' };
}

// ------------------------------------------------------- colour law
export type EarningsStarTone = 'violet-bot' | 'electric-blue' | 'neutral-grey'
  | 'green-verified-profit' | 'red-confirmed-alert';

/** Green ONLY for a verified/profit recorded event; red ONLY for
 *  a confirmed-and-active alert; absence is neutral, never green. */
export function earningsStarTone(input: {
  state: EarningsScreenState;
  verifiedProfitRecorded?: boolean;
  confirmedActiveAlert?: boolean;
}): EarningsStarTone {
  if (input.confirmedActiveAlert) return 'red-confirmed-alert';
  if (input.verifiedProfitRecorded) return 'green-verified-profit';
  if (input.state === 'LIVE') return 'electric-blue';
  if (input.state === 'STRUCTURED') return 'violet-bot';
  return 'neutral-grey';
}

/** Amounts are UNKNOWN until a sourced record states one. */
export const EARNINGS_AMOUNT_UNKNOWN = 'UNKNOWN — no sourced recorded amount';

// --------------------------------------------------------- pop state
export type EarningsPopSize = 'S' | 'M' | 'L';
export type EarningsPopTab = 'SCREEN' | 'MISSION' | 'PROGRESS';
export const EARNINGS_POP_TABS: EarningsPopTab[] = ['SCREEN', 'MISSION', 'PROGRESS'];

/** Resize dock is not offered in phone portrait (DEX58 rule). */
export function earningsResizeAllowed(width: number, height: number): boolean {
  return !(width < 600 && height >= width);
}

export function toggleSublayerPin(pinned: readonly string[], id: string): string[] {
  return pinned.includes(id) ? pinned.filter((p) => p !== id) : [...pinned, id];
}

export function earningsImmersiveViolations(
  screens: EarningsImmersiveScreen[] = DEFAULT_EARNINGS_IMMERSIVE_SCREENS,
): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  for (const s of screens) {
    if (ids.has(s.id)) bad.push(`duplicate-id:${s.id}`);
    ids.add(s.id);
    bad.push(...validateEarningsScreen(s));
  }
  if (EARNINGS_CATEGORIES.length !== 20) bad.push('canonical-not-20');
  if (CANONICAL_TRIBE_NAMES.join(',') !== CANONICAL_TRIBE.join(','))
    bad.push('tribe-order-changed');
  const crypto = screens.find((s) => s.id === 'crypto-earnings');
  if (!crypto?.crossWorld || crypto.pinRule !== 'NEVER' || crypto.canonicalRefs.length > 0)
    bad.push('crypto-earnings-seam-broken');
  if (earningsMapPins([]).state !== 'NO_PINS') bad.push('empty-map-not-no-pins');
  if (earningsStarTone({ state: 'PLANNED' }) === 'green-verified-profit')
    bad.push('absence-rendered-green');
  return bad;
}

export function starEarningsImmersiveLine(
  screens: EarningsImmersiveScreen[] = DEFAULT_EARNINGS_IMMERSIVE_SCREENS,
  records: EarningsOpportunity[] = [],
): string {
  const { pins, state } = earningsMapPins(records);
  return `Earnings immersive: ${screens.length} screens around the smaller master `
    + `World Engine Map (not the Crypto Globe); tap one and it pops large centre. `
    + `Map pins: ${state === 'NO_PINS' ? 'NO_PINS — no sourced recorded location yet' : `${pins.length} from recorded locations`}. `
    + 'STAR (he/him) supervises, a canonical Tribe principal presents, bots prepare only, '
    + 'amounts UNKNOWN until sourced, execution DISABLED.';
}

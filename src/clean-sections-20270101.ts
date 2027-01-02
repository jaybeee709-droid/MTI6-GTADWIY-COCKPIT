/* MTI6 clean sections (2027-01-01).
 *
 * Daniel Jan 1: everything that is CEX and DEX goes in
 * its own section, everything goes in its own section.
 * In the CEX and DEX screen area we choose the different
 * screens we want by the globe we create for that. None
 * of the screens are made to scroll down: each screen
 * gets its own full screen, even if we create more
 * toggles and stuff, no scroll down. Clean everything
 * up, do not erase nothing, but what does not need to
 * be there does not stay there anywhere on the platform.
 *
 * World Map Engine stays master: maps and globe stay
 * the same with our toggles, icons, settings and all.
 * Crypto opens its own Crypto Globe for DEX and CEX
 * screen choosing, counts kept distinct. Earnings
 * World filters the master map, it never creates a
 * second map and never replaces the World Map Engine.
 *
 * This EXTENDS the whole app and the globe-edge
 * screens: section ids, globe-edge screen count, owner
 * rules, security bots, and the 5 reserved gates are
 * carried through, never duplicated or recounted as
 * new. Cleaning means move, group, toggle, or link —
 * never erase, never delete a module, never merge
 * production. Honest states only: PREPARED, NO_DATA,
 * NOT_CONNECTED; LIVE only on dated proven evidence,
 * live count 0 here; absence never green, unmeasured
 * UNKNOWN never zero, no fake balances or activity.
 *
 * Daniel word is rule by voice, text, or sign camera
 * when he turns it on. Bots handle work inside with
 * no permission asks; the 5 gates pause for his one
 * tap, personal section is existence-only. Execution
 * DISABLED, canExecute false every row.
 *
 * STAR male he/him above 12 Tribe JUDAH, REUBEN, GAD,
 * ASHER, NAPHTALI, MANASSEH, SIMEON, LEVI, ISSACHAR,
 * ZEBULUN, JOSEPH, BENJAMIN. Angels MICHAEL, GABRIEL,
 * RAPHAEL, URIEL separate, no wings.
 */
import {
  WHOLE_APP_GATES,
  WHOLE_APP_OWNER_RULES,
  WHOLE_APP_SECTIONS,
  WHOLE_APP_SECURITY_BOTS,
  wholeAppCounts,
  type WholeAppState,
} from './whole-app-20270101';
import { GLOBE_EDGE_SCREENS, globeEdgeCounts } from './globe-edge-screens-20261231';

export type CleanSectionState = WholeAppState;

export interface CleanSection {
  id: string;
  title: string;
  route: string;
  wholeAppRef: string;
  owns: string;
  globePicker: string;
  toggles: string[];
  state: CleanSectionState;
  canExecute: false;
}

export const CLEAN_SECTIONS: CleanSection[] = [
  { id: 'world-globe', title: 'World Globe', route: 'globe', wholeAppRef: 'world-globe', owns: 'World Map Engine master home: maps, globe, towns, cameras, enterable places labelled RECONSTRUCTION.', globePicker: 'Master globe, screens tappable around the globe edge with twinkling stars.', toggles: ['layers', 'cameras', 'towns', 'labels'], state: 'PREPARED', canExecute: false },
  { id: 'dex', title: 'DEX World', route: 'dex', wholeAppRef: 'crypto-world', owns: 'Everything DEX only: swap, pairs, liquidity, safety, yield, paper and prepared money ways, each its own designed graph beside every number.', globePicker: 'Crypto Globe DEX ring: tap the twinkling star screen around the globe edge to choose the DEX screen.', toggles: ['swap', 'pairs', 'liquidity', 'safety', 'yield'], state: 'PREPARED', canExecute: false },
  { id: 'cex', title: 'CEX World', route: 'cex', wholeAppRef: 'crypto-world', owns: 'Everything CEX only: spot, orderbook, trades tape, perps funding, alerts, news wire, observe and prepared only, no KYC exchange leg.', globePicker: 'Crypto Globe CEX ring: tap the twinkling star screen around the globe edge to choose the CEX screen.', toggles: ['spot', 'orderbook', 'tape', 'funding', 'alerts'], state: 'PREPARED', canExecute: false },
  { id: 'bot-operations', title: 'Bot Operations', route: 'bots', wholeAppRef: 'bot-operations', owns: 'STAR and Tribe console, chat, tasks, goals, feed, ideas, spaces, files, memory, skills, connectors, schedules.', globePicker: 'Sidebar and globe-edge detail card open the same section, never a copy.', toggles: ['chat', 'tasks', 'goals', 'connectors', 'schedules'], state: 'PREPARED', canExecute: false },
  { id: 'creator-studio', title: 'Creator Studio', route: 'creator', wholeAppRef: 'creator-studio', owns: 'App builder, coding workspace, visual design, game development, automation, testing laboratory, project manager, deployment center.', globePicker: 'Home cards and sidebar choose the studio screen, each full screen.', toggles: ['builder', 'coding', 'visual', 'testing', 'deployment'], state: 'PREPARED', canExecute: false },
  { id: 'earnings', title: 'Earnings World', route: 'earnings', wholeAppRef: 'earnings', owns: 'Every earning app and website, circle selectors, traps, payout honest UNKNOWN, prepared only, profits only to Daniel.', globePicker: 'Earnings filters the master World Map Engine map, no second map, pins only sourced or honest NO_PINS.', toggles: ['apps', 'websites', 'categories', 'map-filter'], state: 'PREPARED', canExecute: false },
  { id: 'game-world', title: 'Yahawah World Game', route: 'game', wholeAppRef: 'game-world', owns: 'Game world screens and graphs from real activity only, no fake XP, winrate, or score.', globePicker: 'Globe-edge and sidebar open the game section full screen.', toggles: ['world', 'levels', 'graphs'], state: 'NO_DATA', canExecute: false },
  { id: 'security-settings', title: 'Security and Settings', route: 'settings', wholeAppRef: 'security-settings', owns: 'Settings icon and name and chevron lists, secure credentials existence only, personal session locked, Angels security watch.', globePicker: 'Settings stays reachable from every globe screen, same toggles icons settings.', toggles: ['settings', 'credentials', 'personal-session', 'security'], state: 'PREPARED', canExecute: false },
];

export const GLOBE_PICKER_RULES = [
  'Choose screens by the globe: tap the circle icon and label at the twinkling star around the globe edge.',
  'DEX screens on the Crypto Globe DEX ring, CEX screens on the Crypto Globe CEX ring, never mixed into one pile.',
  'Violet selected ring, twinkle is decoration only and never encodes price, profit, or alert.',
  'Tap opens that screen full screen; back returns to the same globe, same toggles, same place.',
  'Detail card names the screen, its honest state, and its graph before opening, no fake figures.',
  'Maps and globe stay the same with our toggles, icons, settings and all; cleaning never moves the globe home.',
] as const;

export const FULL_SCREEN_RULES = [
  'No scroll down: each screen gets its own full screen, phone and wide alike.',
  'More content means more toggles, tabs, panels, or a new screen, never a longer page.',
  'Overflow moves behind a toggle or into its own section screen, clean and thumb easy.',
  'Every number keeps its graph next to it inside the full screen, right on wide, below on phone.',
  'Top bar, sidebar icons, and globe picker stay in place so Daniel never gets lost.',
  'A screen that cannot fit honest states shrinks to sparklines by toggle, never drops the truth frame.',
] as const;

export const CLEAN_RULES = [
  'Clean everything up, erase nothing: move it to its own section, group it, toggle it, or link it.',
  'What does not need to be there does not stay there; it lives in its own section, findable, never deleted.',
  'Duplicates become one home plus links, never two copies drifting apart.',
  'Empty or unmeasured shows honest NO_DATA or UNKNOWN frame, never zero, never green, never fake.',
  'CEX things never sit in DEX screens and DEX things never sit in CEX screens.',
  'Cleaning never touches main, production, frozen datasets, or the 5 reserved gates.',
] as const;

export const MAP_ENGINE_RULES = [
  'World Map Engine is master everywhere, World Globe is home.',
  'Crypto opens its own Crypto Globe, counts kept distinct, never collapsed into all live.',
  'Earnings World filters the master map rather than creating one, pins sourced only or NO_PINS.',
  'Toggles, icons, and settings stay the same on maps and globe in every section.',
] as const;

export const CLEAN_SECTIONS_GATES = WHOLE_APP_GATES;
export const CLEAN_SECTIONS_OWNER_RULES = WHOLE_APP_OWNER_RULES;
export const CLEAN_SECTIONS_SECURITY_BOTS = WHOLE_APP_SECURITY_BOTS;

export interface CleanSectionsCounts {
  sections: number;
  wholeAppSections: number;
  globeEdgeScreens: number;
  dexCexDashboards: number;
  toggles: number;
  globePickerRules: number;
  fullScreenRules: number;
  cleanRules: number;
  mapEngineRules: number;
  gates: number;
  live: number;
  canExecute: false;
}

export function cleanSectionsCounts(): CleanSectionsCounts {
  const whole = wholeAppCounts();
  const edge = globeEdgeCounts();
  return {
    sections: CLEAN_SECTIONS.length,
    wholeAppSections: whole.sections,
    globeEdgeScreens: GLOBE_EDGE_SCREENS.length,
    dexCexDashboards: edge.dexCexDashboards,
    toggles: CLEAN_SECTIONS.reduce((n, s) => n + s.toggles.length, 0),
    globePickerRules: GLOBE_PICKER_RULES.length,
    fullScreenRules: FULL_SCREEN_RULES.length,
    cleanRules: CLEAN_RULES.length,
    mapEngineRules: MAP_ENGINE_RULES.length,
    gates: CLEAN_SECTIONS_GATES.length,
    live: 0,
    canExecute: false,
  };
}

export function validateCleanSections(): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  const wholeIds = new Set(WHOLE_APP_SECTIONS.map((s) => s.id));
  for (const s of CLEAN_SECTIONS) {
    if (ids.has(s.id)) bad.push(s.id + ': duplicate id');
    ids.add(s.id);
    if (!wholeIds.has(s.wholeAppRef)) bad.push(s.id + ': wholeAppRef missing');
    if (!s.owns || !s.globePicker || s.toggles.length === 0) bad.push(s.id + ': incomplete');
    if (s.canExecute !== false) bad.push(s.id + ': canExecute must be false');
  }
  if (!ids.has('dex') || !ids.has('cex')) bad.push('dex and cex own sections required');
  return bad;
}

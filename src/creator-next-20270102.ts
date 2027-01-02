/* MTI6 Creator Next (2027-01-02).
 *
 * Daniel Jan 2 relayed another 9-screen Creator Studio
 * concept and said add it if it fits what we got going,
 * platform looking clean and right. It fits: the 9 screens
 * are already design 2, so they are carried through here,
 * never duplicated or recounted as new. What is new is
 * the recommended next set, given individual screen
 * detail: 3D Game World Editor, STAR Command Theater,
 * Advanced Automation Builder, Appearance Studio, and
 * Mobile Creator Studio. Each references an existing
 * Creator Studio screen id, so nothing duplicates.
 *
 * These are conceptual mockups. Project statistics, test
 * results, and worker activity in the concept are
 * illustrative, not live platform data, and are NOT
 * carried into this module: real screens show NO_DATA or
 * NOT_CONNECTED until measured, absence is never green,
 * and unmeasured is never zero. Clean and right: every
 * screen in its own section, full screen with toggles
 * instead of scrolling, a graph next to every number,
 * maps and globe the same with toggles, icons, settings.
 *
 * Daniel word is rule inside: he tells the bots what to
 * change by voice, text, or sign language through camera
 * when he turns it on, with no permission asks. The 5
 * reserved gates stay locked: money signing, production,
 * passwords, destructive work, and credentials pause for
 * Daniel one tap, and his personal information section is
 * existence-only to bots, never looked inside. Execution
 * is DISABLED and canExecute is false on every row.
 *
 * STAR is male, he/him, his face Daniel portrait, above
 * the 12 Tribe principals; identity is permanent and
 * assignments are assignments only. Angels MICHAEL,
 * GABRIEL, RAPHAEL, URIEL are a separate registry, never
 * Tribe members, and no bot gets wings.
 */
import {
  CREATOR_DESIGN2_GATES,
  CREATOR_DESIGN2_OWNER_RULES,
  CREATOR_DESIGN2_SCREENS,
  CREATOR_DESIGN2_SECURITY_BOTS,
  CREATOR_TRIBE_ASSIGNMENTS,
  creatorDesign2Counts,
  type CreatorDesign2State,
} from './creator-studio-design2-20270101';
import { CREATOR_SCREENS } from './creator-studio-20270101';

export type CreatorNextState = CreatorDesign2State;

/* The next set, one detailed screen at a time. */
export interface CreatorNextScreen {
  id: string;
  /** Existing CREATOR_SCREENS id, never a new screen. */
  screenId: string;
  title: string;
  /** Layout regions for the detailed screen. */
  panels: string[];
  /** What bots handle inside with no permission ask. */
  botHandlesInside: string;
  /** The only point Daniel is asked in this screen. */
  danielAskedOnlyWhen: string;
  /** Honest data rule for this screen. */
  dataRule: string;
  state: CreatorNextState;
  canExecute: false;
}

export const CREATOR_NEXT_SCREENS: CreatorNextScreen[] = [
  {
    id: 'next-3d-game-world-editor',
    screenId: 'game-development',
    title: '3D Game World Editor',
    panels: ['scene tree cities vehicles characters environments', '3D world canvas with play control', 'properties terrain position scale materials lighting physics collisions', 'asset shelf with provenance', 'simulation label strip'],
    botHandlesInside: 'Build Yahawah World and GTADWIY scenes on development: realistic cities, vehicles, characters, and environments as labelled reconstruction or simulation, gamification from real activity only.',
    danielAskedOnlyWhen: 'Real-money game mechanics, casino-style play, or production release.',
    dataRule: 'No fake wins, earnings, players, or world activity; unmeasured play and world state is NO_DATA, exact places only when VERIFIED.',
    state: 'NO_DATA',
    canExecute: false,
  },
  {
    id: 'next-star-command-theater',
    screenId: 'tribe-command',
    title: 'STAR Command Theater',
    panels: ['STAR coordinator window', '12 Tribe avatar windows collaborating', 'lane board good or not good', 'held lanes one ask strip', 'tell STAR input voice text sign'],
    botHandlesInside: 'STAR assigns Tribe lanes in parallel in separate windows, holds a rate-limited lane and relaunches after others land, reports plainly what was done.',
    danielAskedOnlyWhen: 'A lane hits a reserved gate, needs his tap, or a decision only Daniel can make.',
    dataRule: 'Window activity and counters only from measured lane state; concept worker activity is illustrative, never carried as live.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'next-advanced-automation-builder',
    screenId: 'automation-agent-builder',
    title: 'Advanced Automation Builder',
    panels: ['visual workflow canvas connections', 'bot assignment rail STAR Tribe workers', 'trigger schedule watch nodes', 'gate checkpoint nodes', 'run history honest state'],
    botHandlesInside: 'Wire visual workflows and bot assignments inside Daniel approved scope, batch held lanes into one ask, never widen a schedule or permission silently.',
    danielAskedOnlyWhen: 'New recurring job, wider permissions, a credential, or anything past a reserved gate.',
    dataRule: 'A workflow is PREPARED until a run is actually read; unrun is NO_DATA, never a green pass, Automatic never signs or moves money.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'next-appearance-studio',
    screenId: 'appearance',
    title: 'Appearance Studio',
    panels: ['panel colour control layout customizer', 'MTI6 colour law tokens', 'deep-space background picker', 'phone tablet desktop preview', 'reset to Daniel look control'],
    botHandlesInside: 'Customize every Creator Studio panel, colour, control, and layout with our twist, keep text readable on Daniel phone, keep absence never green.',
    danielAskedOnlyWhen: 'A look only Daniel can settle.',
    dataRule: 'Preview numbers are illustrative only; a graph sits next to every real number, no data shows honest empty, never fake.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'next-mobile-creator-studio',
    screenId: 'visual-design',
    title: 'Mobile Creator Studio',
    panels: ['full phone layout', 'full tablet layout', 'circle icon screen picker', 'toggles instead of scrolling', 'voice text sign command bar'],
    botHandlesInside: 'Full phone and tablet Creator Studio: each screen its own full screen, more toggles instead of scroll down, clean and right on Daniel Galaxy.',
    danielAskedOnlyWhen: 'A reserved gate is hit, or a layout only Daniel can settle.',
    dataRule: 'Same honest states as desktop; nothing claimed live on mobile that is not proven, counts UNKNOWN never zero.',
    state: 'PREPARED',
    canExecute: false,
  },
];

/* Clean and right rules for the next set. */
export interface CreatorNextRule {
  id: string;
  rule: string;
  state: CreatorNextState;
  canExecute: false;
}

export const CREATOR_NEXT_RULES: CreatorNextRule[] = [
  { id: 'fits-not-duplicates', rule: 'Add what fits what we got going: the 9 screens stay design 2, the next 5 detail them, nothing duplicates and nothing is erased.', state: 'PREPARED', canExecute: false },
  { id: 'own-section-full-screen', rule: 'Everything in its own section, each screen its own full screen, more toggles and panels instead of scrolling down.', state: 'PREPARED', canExecute: false },
  { id: 'illustrative-not-live', rule: 'Concept statistics, test results, and worker activity are illustrative, not live platform data, and are never carried as real.', state: 'PREPARED', canExecute: false },
  { id: 'graph-next-to-number', rule: 'Every number gets a designed graph next to it in Creator Studio too; no data shows honest empty, never a fake line.', state: 'PREPARED', canExecute: false },
  { id: 'maps-globe-same', rule: 'Maps and globe stay the same with our toggles, icons, and settings; Creator screens sit beside them, never replace them.', state: 'PREPARED', canExecute: false },
  { id: 'daniel-word-gates-locked', rule: 'Daniel word is rule inside by voice, text, or sign camera when on; the 5 reserved gates pause for his one tap, personal section existence-only.', state: 'PREPARED', canExecute: false },
];

/* Security, owner rules, gates, and Tribe assignments
 * carried through from design 2, not recounted as new. */
export const CREATOR_NEXT_SECURITY_BOTS = CREATOR_DESIGN2_SECURITY_BOTS;
export const CREATOR_NEXT_OWNER_RULES = CREATOR_DESIGN2_OWNER_RULES;
export const CREATOR_NEXT_GATES = CREATOR_DESIGN2_GATES;
export const CREATOR_NEXT_TRIBE_ASSIGNMENTS = CREATOR_TRIBE_ASSIGNMENTS;

export const CREATOR_NEXT_TRUTH: { headline: string; lines: string[] } = {
  headline: 'Creator Next: the next 5 detailed screens fit what we got going, clean and right, Daniel word is rule, gates locked',
  lines: [
    '3D Game World Editor, STAR Command Theater, Advanced Automation Builder, Appearance Studio, Mobile Creator Studio.',
    'The 9-screen concept is already design 2 and is carried through, never duplicated or recounted as new.',
    'Concept statistics, test results, and worker activity are illustrative, not live; real screens show NO_DATA or NOT_CONNECTED until measured, absence never green.',
    'STAR he/him leads the 12 Tribe in separate windows; Angels separate with no wings, security bots guard the section.',
    'Execution is DISABLED and canExecute is false on every row; game editor NO_DATA, the rest PREPARED, nothing claimed live.',
  ],
};

export interface CreatorNextCounts {
  nextScreens: number;
  rules: number;
  /** Every next screen resolves to a real Creator Studio screen id. */
  resolvedScreenRefs: number;
  /** Carried through from design 2, not recounted as new. */
  gridScreens: number;
  tribeAssignments: number;
  securityBots: number;
  angels: number;
  ownerRules: number;
  ownerGates: number;
  byState: Record<CreatorNextState, number>;
  live: 0;
  canExecute: false;
}

export function creatorNextCounts(): CreatorNextCounts {
  const byState: Record<CreatorNextState, number> = {
    READY_IN_PAGE: 0,
    PREPARED: 0,
    SHADOW_ONLY: 0,
    NO_DATA: 0,
    NOT_CONNECTED: 0,
  };
  for (const row of [...CREATOR_NEXT_SCREENS, ...CREATOR_NEXT_RULES]) {
    byState[row.state] += 1;
  }
  const known = new Set(CREATOR_SCREENS.map((s) => s.id));
  const design2 = creatorDesign2Counts();
  return {
    nextScreens: CREATOR_NEXT_SCREENS.length,
    rules: CREATOR_NEXT_RULES.length,
    resolvedScreenRefs: CREATOR_NEXT_SCREENS.filter((s) => known.has(s.screenId)).length,
    gridScreens: CREATOR_DESIGN2_SCREENS.length,
    tribeAssignments: design2.tribeAssignments,
    securityBots: design2.securityBots,
    angels: design2.angels,
    ownerRules: design2.ownerRules,
    ownerGates: CREATOR_NEXT_GATES.length,
    byState,
    live: 0,
    canExecute: false,
  };
}

export function validateCreatorNext(): string[] {
  const errors: string[] = [];
  const known = new Set(CREATOR_SCREENS.map((s) => s.id));
  const ids = [...CREATOR_NEXT_SCREENS, ...CREATOR_NEXT_RULES].map((r) => r.id);
  if (new Set(ids).size !== ids.length) errors.push('duplicate creator-next id');
  for (const screen of CREATOR_NEXT_SCREENS) {
    if (!known.has(screen.screenId)) errors.push(`unresolved screen ref ${screen.screenId}`);
    if (screen.canExecute !== false) errors.push(`canExecute not false ${screen.id}`);
    if (screen.panels.length === 0) errors.push(`no panels ${screen.id}`);
  }
  for (const rule of CREATOR_NEXT_RULES) {
    if (rule.canExecute !== false) errors.push(`canExecute not false ${rule.id}`);
  }
  if (CREATOR_NEXT_GATES.length !== 5) errors.push('reserved gates must stay 5');
  return errors;
}

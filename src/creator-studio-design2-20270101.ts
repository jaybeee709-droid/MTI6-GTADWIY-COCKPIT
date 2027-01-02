/* MTI6 Creator Studio design 2 (2027-01-01).
 *
 * Daniel Jan 1 nine-screen grid put into our section:
 * Creator Home, STAR AI App Builder, AI Coding Workspace,
 * Visual Design Studio, Game Development Studio, Tribe
 * Development Command Center, Project Manager, Testing
 * Laboratory, and Deployment Center. This EXTENDS
 * src/creator-studio-design-20270101.ts (which extends
 * Creator Studio): every screen below references an
 * existing Creator Studio screen id, and sidebar, cards,
 * tokens, security bots, owner rules, and gates are
 * carried through, never duplicated or recounted as new.
 * The three screens design 1 did not panel out — Game
 * Development, Tribe Command, Testing Laboratory — get
 * their panels here.
 *
 * The grid is a visual concept, not live screens. Its
 * example project names, dates, worker counts, statuses,
 * and test results are illustrative only and are NOT
 * carried into this module: real screens show NO_DATA or
 * NOT_CONNECTED until measured, absence is never green,
 * and unmeasured is never zero.
 *
 * Daniel word is rule: he tells the bots what to change
 * by voice, text, or sign language through camera when
 * he turns it on, and they do it inside with no
 * permission asks. The 5 reserved gates stay locked:
 * money signing, production, passwords, destructive
 * work, and credentials pause for Daniel one tap, and
 * his personal information section is existence-only to
 * bots, never looked inside. Execution is DISABLED and
 * canExecute is false on every row.
 *
 * STAR is male, he/him, his face Daniel portrait, above
 * the 12 Tribe principals JUDAH, REUBEN, GAD, ASHER,
 * NAPHTALI, MANASSEH, SIMEON, LEVI, ISSACHAR, ZEBULUN,
 * JOSEPH, BENJAMIN; identity is permanent and Tribe
 * assignments below are assignments only, never identity
 * limits. Angels MICHAEL, GABRIEL, RAPHAEL, URIEL are a
 * separate registry, never Tribe members, and no bot
 * gets wings.
 */
import {
  CREATOR_DESIGN_GATES,
  CREATOR_OWNER_RULES,
  CREATOR_SECURITY_BOTS,
  creatorDesignCounts,
  type CreatorDesignState,
} from './creator-studio-design-20270101';
import { CREATOR_SCREENS } from './creator-studio-20270101';

export type CreatorDesign2State = CreatorDesignState;

/* The 9 grid screens, layout panel by panel. */
export interface CreatorDesign2Screen {
  id: string;
  /** Existing CREATOR_SCREENS id, never a new screen. */
  screenId: string;
  title: string;
  /** Layout regions in screenshot order. */
  panels: string[];
  /** What bots handle inside with no permission ask. */
  botHandlesInside: string;
  /** The only point Daniel is asked in this screen. */
  danielAskedOnlyWhen: string;
  /** Honest data rule for this screen. */
  dataRule: string;
  state: CreatorDesign2State;
  canExecute: false;
}

export const CREATOR_DESIGN2_SCREENS: CreatorDesign2Screen[] = [
  {
    id: 'design2-home',
    screenId: 'creator-home',
    title: 'Creator Studio Home',
    panels: ['sidebar', 'AI-powered development environment hero', '8 tool cards', 'STAR and 12 Tribe development team strip', 'open command center control'],
    botHandlesInside: 'Route Daniel to the right tool, show honest screen states, check the repo first so nothing duplicates.',
    danielAskedOnlyWhen: 'A reserved gate is hit, or a decision only Daniel can make.',
    dataRule: 'Card states PREPARED, NO_DATA, or NOT_CONNECTED; no invented project counts or balances.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design2-app-builder',
    screenId: 'app-builder',
    title: 'STAR AI App Builder',
    panels: ['STAR development coordinator', 'capability list', 'Daniel instruction bubble', 'numbered build plan', 'view plan edit plan start development controls', 'tell STAR what you want to build input'],
    botHandlesInside: 'STAR defines requirements, assigns Tribe workers, generates code and interface, tests, and delivers a live preview for Daniel approval.',
    danielAskedOnlyWhen: 'Sensitive change, paid service, or production deployment.',
    dataRule: 'Plan steps show honest state, never fake checkmarks for work not actually run and read.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design2-coding-workspace',
    screenId: 'coding-workspace',
    title: 'AI Coding Workspace',
    panels: ['file explorer', 'code editor tabs', 'preview mobile tablet switcher', 'terminal output problems AI assist tabs', 'run control'],
    botHandlesInside: 'Read the current branch copy before editing, fix in-lane blockers, explain changes plainly, preview instantly.',
    danielAskedOnlyWhen: 'Destructive operation, credential, or architecture change.',
    dataRule: 'Terminal and problem counts only from a run actually read; unrun is NO_DATA, never a green pass.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design2-visual-design',
    screenId: 'visual-design',
    title: 'Visual Design Studio',
    panels: ['elements list', 'canvas with globe hero', 'properties design style animate tabs', 'device size switcher', 'quick project cards'],
    botHandlesInside: 'Drag-and-drop layout, responsive phone tablet desktop, animations and 3D, movable resizable expandable panels.',
    danielAskedOnlyWhen: 'A look only Daniel can settle, or publishing to production.',
    dataRule: 'Canvas content is Daniel project or labelled reconstruction; no copied photos past their rules.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design2-game-development',
    screenId: 'game-development',
    title: 'Game Development Studio',
    panels: ['scenes characters environments assets scripts game logic build settings tree', '3D world canvas with play control', 'properties terrain position scale materials lighting physics collisions', 'scene thumbnails'],
    botHandlesInside: 'Build GTADWIY game screens, scenes, and mechanics on development; label simulation as simulation, gamification from real activity only.',
    danielAskedOnlyWhen: 'Real-money game mechanics, casino-style play, or production release.',
    dataRule: 'No fake wins, earnings, players, or world activity; unmeasured play state is NO_DATA.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design2-tribe-command',
    screenId: 'tribe-command',
    title: 'Tribe Development Command Center',
    panels: ['STAR and 12 Tribe principals header', 'active projects assigned workers available workers counters', '12 Tribe assignment cards'],
    botHandlesInside: 'STAR assigns lanes in parallel, holds a rate-limited lane and relaunches after others land, reports each item good or not good.',
    danielAskedOnlyWhen: 'A lane hits a reserved gate or needs his tap.',
    dataRule: 'Counters and card states only from measured lane state; screenshot counts and working dots are illustrative, never carried.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design2-project-manager',
    screenId: 'project-manager',
    title: 'Project Manager',
    panels: ['my projects header', 'search projects', 'all types filter', 'project rows with type status updated columns', 'new project control'],
    botHandlesInside: 'Organize projects subject to available resources, version history, one development line, recovery points preserved.',
    danielAskedOnlyWhen: 'Deleting a project, changing repo visibility, or merging to main.',
    dataRule: 'Screenshot project names, statuses, and dates are illustrative only; real rows come from the repo or NO_DATA.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design2-testing-laboratory',
    screenId: 'testing-laboratory',
    title: 'Testing Laboratory',
    panels: ['project selector', 'testing suite checklist', 'test results ring', 'passed warnings failed total rows', 'run all tests and view details controls', 'test log with fix with STAR control'],
    botHandlesInside: 'Run lane tests, then build and smoke once at integration; read the actual pass text; fix failures in-lane or report not good.',
    danielAskedOnlyWhen: 'Spending inference on a brain or bot evaluation run, or its budget.',
    dataRule: 'Pass rate and counts only from a run actually read; unrun is NO_DATA, never a green ring, brain quality NO_DATA until measured.',
    state: 'NO_DATA',
    canExecute: false,
  },
  {
    id: 'design2-deployment-center',
    screenId: 'deployment-center',
    title: 'Deployment Center',
    panels: ['build project run tests security scan review changes deploy steps', 'ready for deployment panel', 'build tests security owner review checklist', 'review and approve and schedule deploy controls'],
    botHandlesInside: 'Prepare preview, run build and smoke once at integration, security-check every build, hold work local on a no-finding check.',
    danielAskedOnlyWhen: 'Every production deployment, always, with his specific yes on the exact screen; owner review required.',
    dataRule: 'Check rows are NO_DATA until run and read; ready for deployment only on measured green, never assumed.',
    state: 'NOT_CONNECTED',
    canExecute: false,
  },
];

/* Tribe assignments from the Command Center grid.
 * Assignments only: identity permanent, never a limit on
 * what a principal or dynamic worker can do. */
export interface CreatorTribeAssignment {
  id: string;
  assignment: string;
  detail: string;
  state: CreatorDesign2State;
  canExecute: false;
}

export const CREATOR_TRIBE_ASSIGNMENTS: CreatorTribeAssignment[] = [
  { id: 'vision-tribe', assignment: 'Vision Tribe', detail: 'Planning and strategy: map Daniel instruction against the repo and MTI6 law before building.', state: 'PREPARED', canExecute: false },
  { id: 'creation-tribe', assignment: 'Creation Tribe', detail: 'Design and building: new screens and modules, checked first so nothing duplicates.', state: 'PREPARED', canExecute: false },
  { id: 'development-tribe', assignment: 'Development Tribe', detail: 'Coding and systems: build on development in isolated lanes, fix in-lane blockers without asking.', state: 'PREPARED', canExecute: false },
  { id: 'research-tribe', assignment: 'Research Tribe', detail: 'Analysis and solutions: sweep lawful sources, catalogue hookup, cost, trap, and fallback.', state: 'PREPARED', canExecute: false },
  { id: 'design-tribe', assignment: 'Design Tribe', detail: 'UI, UX, and visuals: phone-first layouts under MTI6 colour law, deep-space backgrounds.', state: 'PREPARED', canExecute: false },
  { id: 'testing-tribe', assignment: 'Testing Tribe', detail: 'QA and validation: lane tests, integration build and smoke, actual pass text read.', state: 'NO_DATA', canExecute: false },
  { id: 'security-tribe-assignment', assignment: 'Security Tribe', detail: 'Protection and prevention: check every build, secret scan, gates held, no-leak design.', state: 'PREPARED', canExecute: false },
  { id: 'deployment-tribe', assignment: 'Deployment Tribe', detail: 'Release and operations: prepare preview and release; production waits for Daniel specific yes.', state: 'NOT_CONNECTED', canExecute: false },
  { id: 'data-tribe', assignment: 'Data Tribe', detail: 'Data and intelligence: provenance on every record, UNKNOWN never zero, frozen datasets never silently edited.', state: 'PREPARED', canExecute: false },
  { id: 'automation-tribe', assignment: 'Automation Tribe', detail: 'Workflows and agents: schedules and watches inside Daniel approved scope, never widened silently.', state: 'PREPARED', canExecute: false },
  { id: 'game-tribe', assignment: 'Game Tribe', detail: 'Platforms and apps: GTADWIY game world building, simulation labelled, no fake wins.', state: 'PREPARED', canExecute: false },
  { id: 'integration-tribe', assignment: 'Integration Tribe', detail: 'Platform and APIs: Universal Connector hookups, free first, connected only after key or dated probe.', state: 'PREPARED', canExecute: false },
];

/* Security and owner rules carried through from design 1. */
export const CREATOR_DESIGN2_SECURITY_BOTS = CREATOR_SECURITY_BOTS;
export const CREATOR_DESIGN2_OWNER_RULES = CREATOR_OWNER_RULES;
export const CREATOR_DESIGN2_GATES = CREATOR_DESIGN_GATES;

export const CREATOR_DESIGN2_TRUTH: { headline: string; lines: string[] } = {
  headline: 'Creator Studio design 2: Daniel nine-screen grid in our section, his word is rule, gates locked',
  lines: [
    'Home, STAR App Builder, Coding, Visual, Game Development, Tribe Command, Project Manager, Testing Laboratory, Deployment Center.',
    'Screenshot numbers, dates, and statuses are illustrative only; real screens show NO_DATA or NOT_CONNECTED until measured, absence never green.',
    'Tribe cards are assignments only for the 12 principals under STAR he/him; Angels separate with no wings, Security Tribe checks every build.',
    'Daniel tells them what to change by voice, text, or sign camera when on; his word is rule inside, 5 gates pause for his tap.',
    'Execution is DISABLED and canExecute is false on every row; design PREPARED, testing NO_DATA, deployment NOT_CONNECTED, nothing claimed live.',
  ],
};

export interface CreatorDesign2Counts {
  gridScreens: number;
  tribeAssignments: number;
  /** Every grid screen resolves to a real Creator Studio screen id. */
  resolvedScreenRefs: number;
  /** Carried through from design 1, not recounted as new. */
  designScreens: number;
  securityBots: number;
  angels: number;
  ownerRules: number;
  ownerGates: number;
  byState: Record<CreatorDesign2State, number>;
  canExecute: false;
}

export function creatorDesign2Counts(): CreatorDesign2Counts {
  const byState: Record<CreatorDesign2State, number> = {
    READY_IN_PAGE: 0,
    PREPARED: 0,
    SHADOW_ONLY: 0,
    NO_DATA: 0,
    NOT_CONNECTED: 0,
  };
  for (const row of [...CREATOR_DESIGN2_SCREENS, ...CREATOR_TRIBE_ASSIGNMENTS]) {
    byState[row.state] += 1;
  }
  const known = new Set(CREATOR_SCREENS.map((s) => s.id));
  const design = creatorDesignCounts();
  return {
    gridScreens: CREATOR_DESIGN2_SCREENS.length,
    tribeAssignments: CREATOR_TRIBE_ASSIGNMENTS.length,
    resolvedScreenRefs: CREATOR_DESIGN2_SCREENS.filter((s) => known.has(s.screenId)).length,
    designScreens: design.designScreens,
    securityBots: design.securityBots,
    angels: design.angels,
    ownerRules: design.ownerRules,
    ownerGates: CREATOR_DESIGN2_GATES.length,
    byState,
    canExecute: false,
  };
}

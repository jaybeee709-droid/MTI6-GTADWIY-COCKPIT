/* MTI6 Creator Studio design (2027-01-01).
 *
 * Daniel Jan 1 screenshots put into our section: Creator
 * Studio Home with 8 tool cards, STAR AI App Builder with
 * Tribe chat, AI Coding Workspace, Visual Design Studio,
 * Project Manager, and Deployment Center, in deep-space
 * blue with purple accents, globe, and sidebar. This
 * EXTENDS src/creator-studio-20270101.ts: every card and
 * screen below references an existing Creator Studio
 * screen id, and counts and owner gates are carried
 * through, never duplicated or recounted as new.
 *
 * The screenshots are a visual concept, not live screens.
 * Their example project names, balances, member counts,
 * worker statuses, and test results are illustrative
 * only and are NOT carried into this module: real screens
 * show NO_DATA or NOT_CONNECTED until measured, absence
 * is never green, and unmeasured is never zero.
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
 * Security bots: the Angels MICHAEL, GABRIEL, RAPHAEL,
 * and URIEL are a separate registry, never Tribe
 * members, and no bot gets wings. Security Tribe workers
 * check every build before deployment. STAR is male,
 * he/him, his face Daniel portrait, above the 12 Tribe
 * principals; assignments never limit identity.
 */
import {
  CREATOR_OWNER_GATES,
  CREATOR_SCREENS,
  creatorCounts,
  type CreatorState,
} from './creator-studio-20270101';

export type CreatorDesignState = CreatorState;

/* Sidebar from the screenshots, Creator Studio selected. */
export interface CreatorSidebarItem {
  id: string;
  title: string;
  /** Text glyph only, no emoji, no copied logos. */
  icon: string;
  selected: boolean;
  state: CreatorDesignState;
  canExecute: false;
}

export const CREATOR_SIDEBAR: CreatorSidebarItem[] = [
  { id: 'world-globe', title: 'World Globe', icon: 'WG', selected: false, state: 'PREPARED', canExecute: false },
  { id: 'crypto-world', title: 'Crypto World', icon: 'CW', selected: false, state: 'PREPARED', canExecute: false },
  { id: 'bot-operations', title: 'Bot Operations', icon: 'BO', selected: false, state: 'PREPARED', canExecute: false },
  { id: 'creator-studio', title: 'Creator Studio', icon: 'CS', selected: true, state: 'PREPARED', canExecute: false },
  { id: 'earnings-opportunities', title: 'Earnings and Opportunities', icon: 'EO', selected: false, state: 'PREPARED', canExecute: false },
  { id: 'gtadwiy-game-world', title: 'GTADWIY Game World', icon: 'GW', selected: false, state: 'PREPARED', canExecute: false },
  { id: 'security-settings', title: 'Security and Settings', icon: 'SS', selected: false, state: 'PREPARED', canExecute: false },
];

/* The 8 Home tool cards, each opening an existing screen. */
export interface CreatorHomeCard {
  id: string;
  /** Existing CREATOR_SCREENS id this card opens. */
  screenId: string;
  title: string;
  subtitle: string;
  icon: string;
  state: CreatorDesignState;
  canExecute: false;
}

export const CREATOR_HOME_CARDS: CreatorHomeCard[] = [
  { id: 'card-app-builder', screenId: 'app-builder', title: 'AI App Builder', subtitle: 'Create complete apps from your ideas', icon: 'AB', state: 'PREPARED', canExecute: false },
  { id: 'card-coding-workspace', screenId: 'coding-workspace', title: 'AI Coding Workspace', subtitle: 'Code with STAR and Tribe assistance', icon: 'CW', state: 'PREPARED', canExecute: false },
  { id: 'card-visual-design', screenId: 'visual-design', title: 'Visual Design Studio', subtitle: 'Drag-and-drop UI, 3D, and animations', icon: 'VD', state: 'PREPARED', canExecute: false },
  { id: 'card-game-development', screenId: 'game-development', title: 'Game Development', subtitle: 'Build and design games and worlds', icon: 'GD', state: 'PREPARED', canExecute: false },
  { id: 'card-automation-builder', screenId: 'automation-agent-builder', title: 'Automation Builder', subtitle: 'Create workflows and AI agents', icon: 'AA', state: 'PREPARED', canExecute: false },
  { id: 'card-testing-laboratory', screenId: 'testing-laboratory', title: 'Testing Laboratory', subtitle: 'Test, debug, and improve', icon: 'TL', state: 'NO_DATA', canExecute: false },
  { id: 'card-project-manager', screenId: 'project-manager', title: 'Project Manager', subtitle: 'Organize, version, and collaborate', icon: 'PM', state: 'PREPARED', canExecute: false },
  { id: 'card-deployment-center', screenId: 'deployment-center', title: 'Deployment Center', subtitle: 'Preview and publish your projects', icon: 'DC', state: 'NOT_CONNECTED', canExecute: false },
];

/* The 6 screenshot screens, layout panel by panel. */
export interface CreatorDesignScreen {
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
  state: CreatorDesignState;
  canExecute: false;
}

export const CREATOR_DESIGN_SCREENS: CreatorDesignScreen[] = [
  {
    id: 'design-home',
    screenId: 'creator-home',
    title: 'Creator Studio Home',
    panels: ['sidebar', 'top-bar owner chip', 'STAR hero with globe', '8 tool cards', 'STAR chat launcher bottom-right'],
    botHandlesInside: 'Route Daniel to the right tool, show honest screen states, check the repo first so nothing duplicates.',
    danielAskedOnlyWhen: 'A reserved gate is hit, or a decision only Daniel can make.',
    dataRule: 'Card states PREPARED, NO_DATA, or NOT_CONNECTED; no invented project counts or balances.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design-app-builder',
    screenId: 'app-builder',
    title: 'STAR AI App Builder',
    panels: ['STAR development lead', 'development team assignments', 'STAR and Daniel chat', 'plan checklist', 'describe what you want to build input'],
    botHandlesInside: 'STAR breaks Daniel instruction into a plan, assigns Tribe workers, builds on development, prepares a live preview for his review.',
    danielAskedOnlyWhen: 'Sensitive change, paid service, or production deployment.',
    dataRule: 'Team rows show assignment and honest state, never fake active dots or invented progress.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design-coding-workspace',
    screenId: 'coding-workspace',
    title: 'AI Coding Workspace',
    panels: ['file explorer', 'code editor tabs', 'preview console tests tabs', 'run and save controls', 'branch and issues status bar'],
    botHandlesInside: 'Read the current branch copy before editing, fix in-lane blockers, explain changes plainly, preview instantly.',
    danielAskedOnlyWhen: 'Destructive operation, credential, or architecture change.',
    dataRule: 'Issues and test counts only from a run actually read; unrun is NO_DATA, never a green pass.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design-visual-design',
    screenId: 'visual-design',
    title: 'Visual Design Studio',
    panels: ['elements list', 'canvas with globe hero', 'properties panel', 'device size switcher', 'publish control'],
    botHandlesInside: 'Drag-and-drop layout, responsive phone tablet desktop, animations and 3D, movable resizable expandable panels.',
    danielAskedOnlyWhen: 'A look only Daniel can settle, or publishing to production.',
    dataRule: 'Canvas content is Daniel project or labelled reconstruction; no copied photos past their rules.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design-project-manager',
    screenId: 'project-manager',
    title: 'Project Manager',
    panels: ['project filters', 'search projects', 'type and sort controls', 'project rows with status chips', 'new project control'],
    botHandlesInside: 'Organize projects subject to available resources, version history, one development line, recovery points preserved.',
    danielAskedOnlyWhen: 'Deleting a project, changing repo visibility, or merging to main.',
    dataRule: 'Screenshot project names and update times are illustrative only; real rows come from the repo or NO_DATA.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design-deployment-center',
    screenId: 'deployment-center',
    title: 'Deployment Center',
    panels: ['build and deploy tabs', 'build tests security performance checks', 'deployment options', 'environment selector', 'deploy control'],
    botHandlesInside: 'Prepare preview, run build and smoke once at integration, read the actual pass text, hold work local on a no-finding check.',
    danielAskedOnlyWhen: 'Every production deployment, always, with his specific yes on the exact screen.',
    dataRule: 'Check rows are NO_DATA until run and read; ready for deployment only on measured green, never assumed.',
    state: 'NOT_CONNECTED',
    canExecute: false,
  },
];

/* Colour and layout law for the section, MTI6 twist. */
export interface CreatorDesignToken {
  id: string;
  token: string;
  value: string;
  rule: string;
  state: CreatorDesignState;
  canExecute: false;
}

export const CREATOR_DESIGN_TOKENS: CreatorDesignToken[] = [
  { id: 'base', token: 'Base background', value: '#050505', rule: 'Deep-space near-black behind every studio screen, Gemini deep-space feel, MTI6 law unchanged.', state: 'PREPARED', canExecute: false },
  { id: 'deep-space', token: 'Deep-space blue panels', value: 'deep-space blue', rule: 'Screenshot panel blue for cards, sidebar, and canvas frame; globe hero on Home and Visual Design.', state: 'PREPARED', canExecute: false },
  { id: 'violet', token: 'Violet accent', value: '#8B5CFF', rule: 'STAR, AI, and bots only, selected sidebar and card accents; violet is never a status colour.', state: 'PREPARED', canExecute: false },
  { id: 'electric-blue', token: 'Electric-blue controls', value: '#00B7FF', rule: 'Live and interactive controls only; LIVE claimed only on a dated probe, never by colour alone.', state: 'PREPARED', canExecute: false },
  { id: 'green', token: 'Green', value: '#32D74B', rule: 'Profits or verified only; absence, NO_DATA, and NOT_CONNECTED never render green.', state: 'PREPARED', canExecute: false },
  { id: 'amber', token: 'Amber', value: '#FFB020', rule: 'Warning and paper or prepared states; honest middle state, never dressed as done.', state: 'PREPARED', canExecute: false },
  { id: 'red', token: 'Red', value: 'confirmed-active only', rule: 'Red only for confirmed and active critical alerts; never decoration, never a mockup status.', state: 'PREPARED', canExecute: false },
  { id: 'layout', token: 'Layout', value: 'sidebar plus panels', rule: 'Sidebar with icon and name, movable resizable expandable panels, phone-first readable, STAR launcher preserved.', state: 'PREPARED', canExecute: false },
];

/* Security bots guarding the section. */
export interface CreatorSecurityBot {
  id: string;
  name: string;
  registry: 'angel' | 'tribe-assignment' | 'lead';
  duty: string;
  state: CreatorDesignState;
  canExecute: false;
}

export const CREATOR_SECURITY_BOTS: CreatorSecurityBot[] = [
  { id: 'star-lead', name: 'STAR', registry: 'lead', duty: 'He/him, Daniel portrait, above the 12 Tribe principals; leads security and every lane, reports good or not good.', state: 'PREPARED', canExecute: false },
  { id: 'michael', name: 'MICHAEL', registry: 'angel', duty: 'Angel registry, separate from Tribe, no wings; watches gates, production, and destructive-work attempts.', state: 'PREPARED', canExecute: false },
  { id: 'gabriel', name: 'GABRIEL', registry: 'angel', duty: 'Angel registry, separate from Tribe, no wings; watches messages, sign-in assist, and owner-word confirmation.', state: 'PREPARED', canExecute: false },
  { id: 'raphael', name: 'RAPHAEL', registry: 'angel', duty: 'Angel registry, separate from Tribe, no wings, teal; watches personal information existence-only boundary.', state: 'PREPARED', canExecute: false },
  { id: 'uriel', name: 'URIEL', registry: 'angel', duty: 'Angel registry, separate from Tribe, no wings; watches secrets, credentials, and no-leak design.', state: 'PREPARED', canExecute: false },
  { id: 'security-tribe', name: 'Security Tribe workers', registry: 'tribe-assignment', duty: 'Assignment only, identity permanent; check every build, secret scan, and deployment preparation before Daniel is asked.', state: 'PREPARED', canExecute: false },
];

/* Daniel word is rule, gates locked. */
export interface CreatorOwnerRule {
  id: string;
  rule: string;
  detail: string;
  state: CreatorDesignState;
  canExecute: false;
}

export const CREATOR_OWNER_RULES: CreatorOwnerRule[] = [
  { id: 'word-is-rule', rule: 'Daniel word is rule', detail: 'He tells the bots what to change and they do it inside with no permission asks; plain Proceed is a go-ahead, no magic phrase.', state: 'PREPARED', canExecute: false },
  { id: 'every-channel', rule: 'Voice, text, or sign', detail: 'Commands by voice, text, or sign language through camera; camera and mic open only when Daniel turns them on, never watching otherwise.', state: 'NOT_CONNECTED', canExecute: false },
  { id: 'repeat-back', rule: 'Repeat back plain', detail: 'STAR repeats the instruction plain, builds, then reports each item good or not good, wired or not, pushed or held.', state: 'PREPARED', canExecute: false },
  { id: 'gates-locked', rule: '5 gates stay locked', detail: 'Money signing, production, passwords, destructive work, and credentials are never handed to bots; each pauses for Daniel one tap on the exact screen.', state: 'PREPARED', canExecute: false },
  { id: 'personal-existence-only', rule: 'Personal section existence only', detail: 'Bots see the locked vault exists and its status, never look inside; sign-in assist prepares on allowlisted sites after Daniel tap.', state: 'PREPARED', canExecute: false },
  { id: 'stop-is-stop', rule: 'Stop means stop', detail: 'Stop by any channel halts the lane, closes mic and camera, reports where work sits, and waits for Daniel scope before resuming.', state: 'PREPARED', canExecute: false },
];

/* Owner gates carried through from Creator Studio, not redefined. */
export const CREATOR_DESIGN_GATES = CREATOR_OWNER_GATES;

export const CREATOR_DESIGN_TRUTH: { headline: string; lines: string[] } = {
  headline: 'Creator Studio design: Daniel screenshots in our section, his word is rule, gates locked',
  lines: [
    'Home 8 cards, App Builder, Coding Workspace, Visual Design, Project Manager, Deployment Center, deep-space blue, purple accents, globe, sidebar.',
    'Screenshot numbers are illustrative only; real screens show NO_DATA or NOT_CONNECTED until measured, absence never green.',
    'Security bots: Angels MICHAEL, GABRIEL, RAPHAEL, URIEL separate with no wings, Security Tribe checks every build, STAR he/him leads.',
    'Daniel tells them what to change by voice, text, or sign camera when on; his word is rule inside, 5 gates pause for his tap.',
    'Execution is DISABLED and canExecute is false on every row; design PREPARED, nothing claimed live.',
  ],
};

export interface CreatorDesignCounts {
  sidebarItems: number;
  homeCards: number;
  designScreens: number;
  designTokens: number;
  securityBots: number;
  angels: number;
  ownerRules: number;
  /** Carried through from Creator Studio, not recounted as new. */
  creatorScreens: number;
  ownerGates: number;
  /** Every card and design screen resolves to a real screen id. */
  resolvedScreenRefs: number;
  byState: Record<CreatorDesignState, number>;
  canExecute: false;
}

export function creatorDesignCounts(): CreatorDesignCounts {
  const byState: Record<CreatorDesignState, number> = {
    READY_IN_PAGE: 0,
    PREPARED: 0,
    SHADOW_ONLY: 0,
    NO_DATA: 0,
    NOT_CONNECTED: 0,
  };
  for (const row of [
    ...CREATOR_SIDEBAR,
    ...CREATOR_HOME_CARDS,
    ...CREATOR_DESIGN_SCREENS,
    ...CREATOR_DESIGN_TOKENS,
    ...CREATOR_SECURITY_BOTS,
    ...CREATOR_OWNER_RULES,
  ]) {
    byState[row.state] += 1;
  }
  const known = new Set(CREATOR_SCREENS.map((s) => s.id));
  const refs = [
    ...CREATOR_HOME_CARDS.map((c) => c.screenId),
    ...CREATOR_DESIGN_SCREENS.map((s) => s.screenId),
  ];
  const creator = creatorCounts();
  return {
    sidebarItems: CREATOR_SIDEBAR.length,
    homeCards: CREATOR_HOME_CARDS.length,
    designScreens: CREATOR_DESIGN_SCREENS.length,
    designTokens: CREATOR_DESIGN_TOKENS.length,
    securityBots: CREATOR_SECURITY_BOTS.length,
    angels: CREATOR_SECURITY_BOTS.filter((b) => b.registry === 'angel').length,
    ownerRules: CREATOR_OWNER_RULES.length,
    creatorScreens: creator.screens,
    ownerGates: CREATOR_DESIGN_GATES.length,
    resolvedScreenRefs: refs.filter((id) => known.has(id)).length,
    byState,
    canExecute: false,
  };
}

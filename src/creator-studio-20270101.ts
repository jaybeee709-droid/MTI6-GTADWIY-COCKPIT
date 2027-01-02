/* MTI6 Creator Studio (2027-01-01).
 *
 * Daniel Jan 1 relayed spec, with the best added: not
 * integrating another app into MTI6 — building our OWN
 * AI development studio as a native section of
 * MTI6-GTADWIY-COCKPIT, powered by STAR and the Tribe
 * workforce. Inspiration, not dependency.
 *
 * This EXTENDS the Bot Operations Console
 * (src/bot-operations-console-20270101.ts), which extends
 * the STAR PC Console seed. It does not duplicate their
 * sections, lanes, or gates: it carries their counts and
 * reserved gates through and adds the Creator Studio
 * screens, worker assignments, and build workflows.
 *
 * Creator Studio can develop MTI6 itself, not only outside
 * apps: authorized workflows build on development, test,
 * preview, and present to Daniel. Production, passwords,
 * money signing, destructive work, and credentials stay
 * Daniel's gates, always.
 *
 * Truth discipline: STAR is male, he/him, above the 12
 * Tribe principals; identity is permanent, roles and
 * worker assignments are assignments only, never limits
 * on what a bot can do. Angels are a separate registry,
 * never Tribe members, and no bot gets wings. Execution
 * is DISABLED, canExecute is false on every row,
 * unmeasured is NO_DATA (never zero, never green),
 * unconnected is NOT_CONNECTED. No fake worker activity,
 * no fake test results, no invented balances or projects:
 * a result counts only when it was actually run and read.
 */
import {
  BOT_OPS_RESERVED_GATES,
  botOpsCounts,
  type BotOpsState,
} from './bot-operations-console-20270101';

export type CreatorState = BotOpsState;

export interface CreatorScreen {
  id: string;
  title: string;
  tier: 'core' | 'next';
  /** Short text glyph for the studio rail. Text only, no emoji. */
  icon: string;
  purpose: string;
  /** What bots handle inside this screen with no permission ask. */
  botHandlesInside: string;
  /** The only point in this screen where Daniel is asked. */
  danielAskedOnlyWhen: string;
  state: CreatorState;
  canExecute: false;
}

/* 6 core screens + 8 next screens, per Daniel's relayed spec. */
export const CREATOR_SCREENS: CreatorScreen[] = [
  {
    id: 'creator-home',
    title: 'Creator Studio Home',
    tier: 'core',
    icon: 'CS',
    purpose: 'Central dashboard into every creation tool, inside Bot Operations, World Globe and STAR launcher preserved.',
    botHandlesInside: 'Show honest project and lane states, check the repo first so nothing duplicates, route work to the right screen.',
    danielAskedOnlyWhen: 'A reserved gate is hit, or a decision only Daniel can make.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'app-builder',
    title: 'STAR AI App Builder',
    tier: 'core',
    icon: 'AB',
    purpose: 'Build complete applications from plain instructions: websites, dashboards, games, software; edit existing projects; preview instantly; desktop, mobile, and web.',
    botHandlesInside: 'STAR coordinates Tribe workers, breaks the ask into lanes, generates and edits code on development, presents a working preview.',
    danielAskedOnlyWhen: 'Sensitive change, paid service, or production deployment.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'coding-workspace',
    title: 'AI Coding Workspace',
    tier: 'core',
    icon: 'CW',
    purpose: 'Code editor, file explorer, terminal, AI-assisted programming, automated debugging, code explanation and optimization, live preview.',
    botHandlesInside: 'Read the current branch copy before describing or editing code, fix in-lane blockers, explain plainly what changed.',
    danielAskedOnlyWhen: 'Destructive operation, credential, or architecture change.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'visual-design',
    title: 'Visual Design Studio',
    tier: 'core',
    icon: 'VD',
    purpose: 'Drag-and-drop interface builder, live visual editing, responsive layouts, animations, 3D environments, movable resizable expandable panels.',
    botHandlesInside: 'Design with MTI6 colour law: violet for STAR and bots, green profits or verified, red confirmed active alerts only.',
    danielAskedOnlyWhen: 'A design direction only Daniel can settle.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'project-manager',
    title: 'Project Manager',
    tier: 'core',
    icon: 'PM',
    purpose: 'Organize projects subject to available resources, GitHub integration, version history, backup and restore, development environments.',
    botHandlesInside: 'Keep one development line, lane worktrees isolated, integrate once, recount on the integrated head before calling a total good.',
    danielAskedOnlyWhen: 'Deleting a project, changing repo visibility, or merging to main.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'deployment-center',
    title: 'Deployment Center',
    tier: 'core',
    icon: 'DC',
    purpose: 'Validate builds, review security checks, control releases: preview first, version, publish only approved projects.',
    botHandlesInside: 'Run build and smoke once at integration, read the actual pass text, hold work local when a check gives no specific finding.',
    danielAskedOnlyWhen: 'Every production deployment, always, with his specific yes.',
    state: 'NOT_CONNECTED',
    canExecute: false,
  },
  {
    id: 'game-development',
    title: 'Game Development Studio',
    tier: 'next',
    icon: 'GD',
    purpose: 'Game tools for GTADWIY Game World: scenes, 3D environments, responsive play screens, gamification from real activity only.',
    botHandlesInside: 'Build game screens and mechanics on development, label simulation as simulation, never fake wins or earnings.',
    danielAskedOnlyWhen: 'Real-money game mechanics or production release.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'automation-agent-builder',
    title: 'Automation and Agent Builder',
    tier: 'next',
    icon: 'AA',
    purpose: 'Build automations and dynamic workers: schedules, watches, lane workflows, tool grants per bot.',
    botHandlesInside: 'Prepare workflows inside authorized scope, batch held lanes into one ask, never widen a schedule beyond what Daniel approved.',
    danielAskedOnlyWhen: 'New recurring job, wider permissions, or a credential.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'testing-laboratory',
    title: 'Testing Laboratory',
    tier: 'next',
    icon: 'TL',
    purpose: 'Automated testing, debugging, brain and bot evaluation: measured results only, quality NO_DATA until an authorized run measures it.',
    botHandlesInside: 'Run lane tests, then build and smoke once at integration; a crashed check is reported crashed, never passed.',
    danielAskedOnlyWhen: 'Spending inference on an evaluation run, or its budget.',
    state: 'NO_DATA',
    canExecute: false,
  },
  {
    id: 'tribe-command',
    title: 'Tribe Development Command Center',
    tier: 'next',
    icon: 'TC',
    purpose: 'STAR coordinates the 12 Tribe principals and dynamic workers across building, research, design, testing, security, deployment preparation.',
    botHandlesInside: 'Assign lanes in parallel, hold a rate-limited lane and relaunch after others land, report each item good or not good.',
    danielAskedOnlyWhen: 'A lane hits a reserved gate or needs his tap.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'asset-library',
    title: 'Asset and Component Library',
    tier: 'next',
    icon: 'AL',
    purpose: 'Reusable components, icons, panels, and assets with provenance; lawful sources only, no copied logos or photos past their rules.',
    botHandlesInside: 'Catalogue with source and licence state, reuse before rebuilding, keep demo assets labelled demo.',
    danielAskedOnlyWhen: 'Paid asset, or a licence decision only Daniel can make.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'version-recovery',
    title: 'Version Control and Recovery',
    tier: 'next',
    icon: 'VR',
    purpose: 'Version history, backup and restore, recovery points preserved; old sets are never trashed on rotation.',
    botHandlesInside: 'Snapshot verified milestones, verify a restore point exists before claiming a save landed, check for delivery failure on backup mail.',
    danielAskedOnlyWhen: 'Restore over current work, or deleting a recovery set.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'project-settings',
    title: 'Project Settings and Permissions',
    tier: 'next',
    icon: 'PS',
    purpose: 'Per-project settings and permissions in Settings style: icon, name, chevron; vault existence and status only, never secret values.',
    botHandlesInside: 'Show names, status, and location masked; bots handle inside work without permission asks, gates stay Daniel-only.',
    danielAskedOnlyWhen: 'Password, credential, permission widening, or personal information.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'appearance',
    title: 'Creator Studio Appearance',
    tier: 'next',
    icon: 'AP',
    purpose: 'Appearance customization with MTI6 twist: deep-space backgrounds, electric-blue controls, violet accents, red only for relevant alerts.',
    botHandlesInside: 'Apply chosen themes across studio screens, keep absence states never green, keep text readable on Daniel phone.',
    danielAskedOnlyWhen: 'A look only Daniel can settle.',
    state: 'PREPARED',
    canExecute: false,
  },
];

export interface CreatorWorker {
  id: string;
  assignment: string;
  /** Who carries it. Assignment only, identity permanent. */
  carriedBy: string;
  handlesInside: string;
  state: CreatorState;
  canExecute: false;
}

/* STAR coordinates; Tribe and dynamic workers carry assignments. */
export const CREATOR_WORKERS: CreatorWorker[] = [
  {
    id: 'coordinator',
    assignment: 'Main coordinator and conversational interface',
    carriedBy: 'STAR, he/him, above the 12 Tribe principals',
    handlesInside: 'Take Daniel instructions by voice, text, or sign camera when he turns it on; break work into lanes; report plainly.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'builder-workers',
    assignment: 'Generate and modify code',
    carriedBy: 'Tribe principals and dynamic workers, assignment only',
    handlesInside: 'Build on development in isolated lanes, check repo first, fix in-lane blockers without asking.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'research-workers',
    assignment: 'Investigate technologies and providers',
    carriedBy: 'Tribe principals and dynamic workers, assignment only',
    handlesInside: 'Sweep lawful sources, catalogue hookup, cost, trap, and fallback; never call a provider connected before key or probe.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'design-workers',
    assignment: 'Create interfaces',
    carriedBy: 'Tribe principals and dynamic workers, assignment only',
    handlesInside: 'Visual studio screens, circle selectors, settings lists, phone-first layouts under MTI6 colour law.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'testing-workers',
    assignment: 'Validate functionality',
    carriedBy: 'Tribe principals and dynamic workers, assignment only',
    handlesInside: 'Lane tests, integration build and smoke, read actual pass text; unmeasured stays NO_DATA.',
    state: 'NO_DATA',
    canExecute: false,
  },
  {
    id: 'security-workers',
    assignment: 'Review vulnerabilities',
    carriedBy: 'Tribe principals and dynamic workers, assignment only; Angels monitor separately, never Tribe members, no wings',
    handlesInside: 'Secret scans, gate checks, no-leak design; secrets never in frontend, git, logs, or records.',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'deployment-workers',
    assignment: 'Prepare releases',
    carriedBy: 'Tribe principals and dynamic workers, assignment only',
    handlesInside: 'Prepare preview, version, and release notes; production waits for Daniel specific yes, every time.',
    state: 'NOT_CONNECTED',
    canExecute: false,
  },
];

export interface CreatorWorkflowStep {
  id: string;
  step: string;
  detail: string;
  state: CreatorState;
  canExecute: false;
}

/* Autonomous development workflow, Daniel authorized scope. */
export const CREATOR_WORKFLOW: CreatorWorkflowStep[] = [
  { id: 'receive', step: 'Receive instruction', detail: 'Voice, text, or sign camera; repeat back plain before building.', state: 'PREPARED', canExecute: false },
  { id: 'break-down', step: 'Break into tasks', detail: 'Check the repo first so nothing duplicates; split into parallel lanes.', state: 'PREPARED', canExecute: false },
  { id: 'generate', step: 'Generate code', detail: 'Build in isolated lane worktrees on development only, never main.', state: 'PREPARED', canExecute: false },
  { id: 'test', step: 'Run tests', detail: 'Lane tests first; heavy build and smoke once at integration, not across parallel lanes.', state: 'NO_DATA', canExecute: false },
  { id: 'repair', step: 'Identify and repair', detail: 'Fix in-lane blockers without asking; a failed check is fixed or reported not good, never hidden.', state: 'PREPARED', canExecute: false },
  { id: 'preview', step: 'Present working preview', detail: 'Screens visible in preview before any usage limit; counts recounted on the integrated head.', state: 'PREPARED', canExecute: false },
  { id: 'approval', step: 'Request approval at gates', detail: 'Sensitive changes and deployment wait for Daniel; held lanes batched into one plain ask.', state: 'PREPARED', canExecute: false },
];

/* Self-build: Creator Studio developing MTI6 itself. */
export const CREATOR_SELF_BUILD: CreatorWorkflowStep[] = [
  { id: 'self-map', step: 'Map current platform', detail: 'Read the current development head before claiming what exists; relayed specs checked against branch and MTI6 law.', state: 'PREPARED', canExecute: false },
  { id: 'self-lanes', step: 'Build in lanes', detail: 'Parallel lanes on development, one development line, merge back into that same development.', state: 'PREPARED', canExecute: false },
  { id: 'self-verify', step: 'Verify on integrated head', detail: 'Dedupe and recount at integration; lane totals provisional until then.', state: 'NO_DATA', canExecute: false },
  { id: 'self-preview', step: 'Show Daniel the preview', detail: 'Good or not good on every item, wired or not, pushed or held stated plainly.', state: 'PREPARED', canExecute: false },
  { id: 'self-gates', step: 'Hold reserved gates', detail: 'PR merge, production, money, passwords, destructive work never self-approved by the studio.', state: 'PREPARED', canExecute: false },
  { id: 'self-save', step: 'Save verifiably', detail: 'Repo, Drive, and mail handoff at Daniel set timing; a sent receipt is not delivery proof.', state: 'PREPARED', canExecute: false },
];

/* The best, added: practices that keep the studio honest and fast. */
export const CREATOR_BEST: CreatorWorkflowStep[] = [
  { id: 'best-preview-first', step: 'Preview first', detail: 'Working screens in preview before promises; visual check owed is stated, not assumed.', state: 'PREPARED', canExecute: false },
  { id: 'best-no-duplicates', step: 'No duplicates', detail: 'Search the repo and catalogues before building; extend existing modules instead of copying them.', state: 'PREPARED', canExecute: false },
  { id: 'best-measured-only', step: 'Measured only', detail: 'No fake activity, tests, balances, or scores; qualitative bands, UNKNOWN never zero.', state: 'NO_DATA', canExecute: false },
  { id: 'best-free-first', step: 'Free first, cost exact', detail: 'Keyless and free providers first; paid anything needs Daniel tap on the exact price first.', state: 'PREPARED', canExecute: false },
  { id: 'best-no-leak', step: 'No-leak by design', detail: 'Vault existence only for bots, sign-in assist with Daniel tap, camera and mic only when he turns them on.', state: 'PREPARED', canExecute: false },
  { id: 'best-recovery', step: 'Recovery always', detail: 'Version history and recovery points preserved; restore verified before it is claimed.', state: 'PREPARED', canExecute: false },
  { id: 'best-access', step: 'Every command channel', detail: 'Voice, text, and sign language through camera, one exact step at a time when Daniel must tap.', state: 'NOT_CONNECTED', canExecute: false },
  { id: 'best-owner', step: 'Daniel final authority', detail: 'Deployments, permissions, and sensitive operations stay owner-gated however autonomous the lanes run.', state: 'PREPARED', canExecute: false },
];

/* Owner gates carried through from Bot Operations, not redefined. */
export const CREATOR_OWNER_GATES = BOT_OPS_RESERVED_GATES;

export const CREATOR_TRUTH: { headline: string; lines: string[] } = {
  headline: 'MTI6 Creator Studio: our own development studio, STAR coordinates, Daniel holds the gates',
  lines: [
    'Inspiration, not dependency: a native MTI6 section extending Bot Operations, duplicating none of its lanes or gates.',
    'Concept and architecture confirmed Jan 1; screens are PREPARED, NO_DATA, or NOT_CONNECTED until built and measured live.',
    'STAR is he/him above the 12 Tribe principals; assignments never limit identity; Angels separate, no bot gets wings.',
    'Creator Studio may develop MTI6 itself on development; production, passwords, money, and destructive work stay Daniel gates.',
    'Execution is DISABLED and canExecute is false on every row; no fake worker activity or test results, ever.',
  ],
};

export interface CreatorCounts {
  screens: number;
  coreScreens: number;
  nextScreens: number;
  workers: number;
  workflowSteps: number;
  selfBuildSteps: number;
  bestPractices: number;
  /** Carried through from Bot Operations, not recounted as new. */
  ownerGates: number;
  botOpsSections: number;
  botOpsLanes: number;
  byState: Record<CreatorState, number>;
  canExecute: false;
}

export function creatorCounts(): CreatorCounts {
  const byState: Record<CreatorState, number> = {
    READY_IN_PAGE: 0,
    PREPARED: 0,
    SHADOW_ONLY: 0,
    NO_DATA: 0,
    NOT_CONNECTED: 0,
  };
  for (const row of [
    ...CREATOR_SCREENS,
    ...CREATOR_WORKERS,
    ...CREATOR_WORKFLOW,
    ...CREATOR_SELF_BUILD,
    ...CREATOR_BEST,
  ]) {
    byState[row.state] += 1;
  }
  const botOps = botOpsCounts();
  return {
    screens: CREATOR_SCREENS.length,
    coreScreens: CREATOR_SCREENS.filter((s) => s.tier === 'core').length,
    nextScreens: CREATOR_SCREENS.filter((s) => s.tier === 'next').length,
    workers: CREATOR_WORKERS.length,
    workflowSteps: CREATOR_WORKFLOW.length,
    selfBuildSteps: CREATOR_SELF_BUILD.length,
    bestPractices: CREATOR_BEST.length,
    ownerGates: CREATOR_OWNER_GATES.length,
    botOpsSections: botOps.sections,
    botOpsLanes: botOps.lanes,
    byState,
    canExecute: false,
  };
}

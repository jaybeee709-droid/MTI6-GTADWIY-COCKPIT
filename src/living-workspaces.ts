/* Living World, deeper layer (Daniel spec repeat 2026-12-12):
 * themed workspaces (Research / Builder / Trading / Security /
 * Grocery & Delivery), physical-presence states, real-world
 * tracking layer, and "show me the bot".
 *
 * Reality rules govern every line here:
 * - A themed scene is a VISUAL IDENTITY, not a claim of work.
 *   Activities list what the room is FOR; the only activity ever
 *   shown as happening is a recorded owner assignment/task.
 * - Presence states are presentation states derived from recorded
 *   inputs. No recorded input -> STATIONED. Riding/Flying need a
 *   connected vehicle/route provider and stay NOT_CONNECTED
 *   until one exists — a bot is never shown en route invented.
 * - Tracking (packages, food delivery) has NO connected provider:
 *   location / route / ETA read UNKNOWN, never a fake pin.
 * - Canonical Tribe identities only. Research/Builder/etc are
 *   assignment ROLE labels (principal-assignments.ts), never bot
 *   names; the holder is whoever Daniel assigned, else
 *   UNASSIGNED POOL. STAR supervises. Execution DISABLED. */
import { TRIBE_PRINCIPALS } from './worlds-data';
import type { AssignmentMap, RoleLabel } from './principal-assignments';
import { holderOfRole } from './living-world';
import { workersActiveLine } from './workforce-truth';

export type ThemedWorkspaceId = 'research' | 'builder' | 'trading' | 'security' | 'grocery';

export interface ThemedWorkspace {
  id: ThemedWorkspaceId;
  label: string;
  icon: string;
  theme: string;
  /** Scene dressing — visual identity only, labelled as such. */
  scene: string[];
  /** What the room is for. NOT a claim it is happening now. */
  activities: string[];
  /** Owner-assignment role that staffs this room. */
  role: RoleLabel;
  accent: string;
  /** Existing Globe edge tab this room opens onto. */
  routeTab: string;
  evidenceNeeded: string;
}

export const THEMED_WORKSPACES: ThemedWorkspace[] = [
  {
    id: 'research', label: 'Research', icon: '📚', accent: '#00B7FF', role: 'Research', routeTab: 'sources',
    theme: 'Digital library · intelligence center · knowledge archive',
    scene: ['Futuristic archive shelves', 'Intelligence map wall', 'Investigation table'],
    activities: ['Reading sources', 'Comparing documents', 'Building intelligence maps', 'Connecting relationships'],
    evidenceNeeded: 'Recorded research task + sourced findings (Bot Research shadow until Daniel authorizes live fetch)',
  },
  {
    id: 'builder', label: 'Builder', icon: '🛠️', accent: '#FFB020', role: 'Builder', routeTab: 'missions',
    theme: 'Engineering lab · workshop · construction bay',
    scene: ['Engineering benches', 'Architecture holograms', 'Test rigs'],
    activities: ['Building systems', 'Testing modules', 'Reviewing architecture', 'Preparing deploys for Daniel'],
    evidenceNeeded: 'Recorded build task in the Build Queue — bots propose, Daniel approves, Muse pushes',
  },
  {
    id: 'trading', label: 'Trading', icon: '📈', accent: '#00B7FF', role: 'Yield', routeTab: 'earnings',
    theme: 'Market operations center · global trading floor',
    scene: ['Market wall (recorded feeds only)', 'Route board', 'Risk desk'],
    activities: ['Monitoring markets', 'Comparing DEX quotes', 'Evaluating opportunities to PREPARED'],
    evidenceNeeded: 'Live keyless quotes/practice records — prepare only, Daniel signs, execution DISABLED',
  },
  {
    id: 'security', label: 'Security', icon: '🛡️', accent: '#8B5CFF', role: 'Security', routeTab: 'alerts',
    theme: 'Command bunker · cyber defense center',
    scene: ['Threat board', 'Alert wall (red only confirmed+active)', 'Angel support post'],
    activities: ['Threat monitoring', 'Risk validation', 'Alert review'],
    evidenceNeeded: 'Confirmed recorded alerts only — absence reads NO_DATA, never green, never invented',
  },
  {
    id: 'grocery', label: 'Grocery & Delivery', icon: '🛒', accent: '#2dd4bf', role: 'Operations', routeTab: 'intelligence',
    theme: 'Grocery store · fulfillment center · warehouse',
    scene: ['Store aisles', 'Packing bench', 'Dispatch board'],
    activities: ['Selecting products', 'Packing orders', 'Tracking deliveries when a provider connects'],
    evidenceNeeded: 'Connected grocery/delivery provider — none connected, so no order or driver is shown',
  },
];

export function themedWorkspace(id: string): ThemedWorkspace | null {
  return THEMED_WORKSPACES.find((w) => w.id === id) ?? null;
}

/* ---- Physical presence -------------------------------------------
 * Spec states: Walking / Running / Riding / Flying / Operating /
 * Collaborating. Each needs a recorded basis; without one the
 * bot is STATIONED (present, not claimed moving or working). */
export type BotPresenceState =
  | 'STATIONED' | 'WALKING' | 'RUNNING' | 'RIDING' | 'FLYING' | 'OPERATING' | 'COLLABORATING';

export const BOT_PRESENCE_CATALOG: { state: BotPresenceState; meaning: string; basis: string }[] = [
  { state: 'STATIONED', meaning: 'Present in the room, no recorded movement or task', basis: 'Default — honest rest state' },
  { state: 'WALKING', meaning: 'Moving between tasks (walk-in presentation)', basis: 'Summon transition on screen — presentation only' },
  { state: 'RUNNING', meaning: 'High-priority response', basis: 'CONFIRMED + ACTIVE recorded alert only' },
  { state: 'RIDING', meaning: 'In a vehicle / on a delivery route', basis: 'Connected vehicle or delivery provider — NOT_CONNECTED today' },
  { state: 'FLYING', meaning: 'Global intelligence movement', basis: 'Connected flight/route provider — NOT_CONNECTED today' },
  { state: 'OPERATING', meaning: 'At a workstation on a recorded task', basis: 'Owner-recorded assignment task for that principal' },
  { state: 'COLLABORATING', meaning: 'Multiple bots gathered on one task', basis: '2+ distinct assignees in the visible work plan' },
];

export interface BotPresence { state: BotPresenceState; basis: string; presentationOnly: true }
export function deriveBotPresence(input: {
  recordedTask?: string | null;
  collaboratorCount?: number;
  confirmedActiveAlert?: boolean;
  summonTransition?: boolean;
  vehicleProviderConnected?: boolean;
  flightProviderConnected?: boolean;
}): BotPresence {
  if (input.confirmedActiveAlert)
    return { state: 'RUNNING', basis: 'CONFIRMED + ACTIVE recorded alert', presentationOnly: true };
  if ((input.collaboratorCount ?? 0) >= 2)
    return { state: 'COLLABORATING', basis: `${input.collaboratorCount} assignees in the visible work plan`, presentationOnly: true };
  if (input.recordedTask)
    return { state: 'OPERATING', basis: `Recorded task: ${input.recordedTask}`, presentationOnly: true };
  if (input.vehicleProviderConnected)
    return { state: 'RIDING', basis: 'Connected vehicle/delivery provider', presentationOnly: true };
  if (input.flightProviderConnected)
    return { state: 'FLYING', basis: 'Connected flight/route provider', presentationOnly: true };
  if (input.summonTransition)
    return { state: 'WALKING', basis: 'Summon walk-in — presentation only, no travel claimed', presentationOnly: true };
  return { state: 'STATIONED', basis: 'No recorded task, alert, or route — present, nothing invented', presentationOnly: true };
}

/* ---- Workspace staffing from recorded assignments ---------------- */
export interface WorkspaceStaffing {
  workspace: ThemedWorkspace;
  holder: string;               // canonical name or UNASSIGNED POOL
  holderId: string | null;
  recordedRole: string | null;
  recordedTask: string | null;  // null -> NO_TASK_RECORDED
  presence: BotPresence;
}
export function staffWorkspace(
  ws: ThemedWorkspace,
  assignments: AssignmentMap,
  opts: { collaboratorCount?: number; confirmedActiveAlert?: boolean; summonTransition?: boolean } = {},
): WorkspaceStaffing {
  const holder = holderOfRole(assignments, ws.role);
  const principal = TRIBE_PRINCIPALS.find((p) => p.displayName === holder) ?? null;
  const record = principal ? assignments[principal.id] : undefined;
  const recordedTask = record?.currentTask ?? null;
  return {
    workspace: ws,
    holder,
    holderId: principal?.id ?? null,
    recordedRole: record?.currentRole ?? null,
    recordedTask,
    presence: deriveBotPresence({
      recordedTask,
      collaboratorCount: opts.collaboratorCount,
      confirmedActiveAlert: ws.id === 'security' ? opts.confirmedActiveAlert : false,
      summonTransition: opts.summonTransition,
      // No vehicle/flight provider is connected — never claim it.
      vehicleProviderConnected: false,
      flightProviderConnected: false,
    }),
  };
}

/* ---- Real-world tracking layer ------------------------------------
 * Package + food-delivery tracking visualized on the Globe WHEN a
 * provider connects. Today: NOT_CONNECTED, every field UNKNOWN,
 * no pin, no route line, no ETA, no driver invented. */
export interface TrackingLayer {
  id: 'package' | 'food-delivery';
  label: string;
  icon: string;
  state: 'NOT_CONNECTED';
  fields: { label: string; value: 'UNKNOWN' }[];
  visualization: string;
  providerNeeded: string;
}
export const TRACKING_LAYERS: TrackingLayer[] = [
  {
    id: 'package', label: 'Package Tracking', icon: '📦', state: 'NOT_CONNECTED',
    fields: [
      { label: 'Package location', value: 'UNKNOWN' },
      { label: 'Delivery status', value: 'UNKNOWN' },
      { label: 'Route progress', value: 'UNKNOWN' },
    ],
    visualization: 'When connected: live pin + route line + vehicle movement on the World Globe',
    providerNeeded: 'Carrier tracking provider (UPS/FedEx/USPS-class API or Daniel-shared tracking link)',
  },
  {
    id: 'food-delivery', label: 'Food Delivery Tracking', icon: '🍔', state: 'NOT_CONNECTED',
    fields: [
      { label: 'Restaurant location', value: 'UNKNOWN' },
      { label: 'Driver location', value: 'UNKNOWN' },
      { label: 'Route progression', value: 'UNKNOWN' },
      { label: 'ETA', value: 'UNKNOWN' },
    ],
    visualization: 'When connected: restaurant + driver pins, route progression and ETA inside the Globe',
    providerNeeded: 'Delivery provider connection (DoorDash-class) with Daniel approval — nothing auto-connects',
  },
];

/* ---- Show me the bot ---------------------------------------------- */
export function showBotLines(botName: string, assignments: AssignmentMap, measuredWorkersActive: number | null = null): string[] {
  if (botName === 'STAR') {
    return [
      'STAR (he/him) — primary commander and orchestrator. He summons, assigns and reports; Daniel approves.',
      'Recorded state only: gateway brain answers when connected; server bots tick via driver on preview.',
      'Execution DISABLED — STAR prepares, Daniel signs.',
    ];
  }
  const principal = TRIBE_PRINCIPALS.find((p) => p.displayName === botName);
  if (!principal) return [`${botName} — UNKNOWN. Not a canonical Tribe principal; nothing invented.`];
  const record = assignments[principal.id];
  return [
    `${principal.displayName} — canonical Tribe principal. Identity permanent; role/task are owner assignments only.`,
    record?.currentRole
      ? `Recorded assignment: ${record.currentRole}${record.currentTask ? ` · task: ${record.currentTask}` : ' · NO_TASK_RECORDED'}`
      : 'Recorded assignment: UNASSIGNED — no role recorded yet. Assign in Bot Operations.',
    `${workersActiveLine(measuredWorkersActive)} — presence here is presentation, not live activity.`,
    'Execution DISABLED — prepares to PREPARED, Daniel approves and signs.',
  ];
}

export function livingWorkspacesViolations(): string[] {
  const bad: string[] = [];
  if (THEMED_WORKSPACES.length !== 5) bad.push(`themed-${THEMED_WORKSPACES.length}-not-5`);
  const ids = new Set(THEMED_WORKSPACES.map((w) => w.id));
  for (const id of ['research', 'builder', 'trading', 'security', 'grocery'] as const)
    if (!ids.has(id)) bad.push(`missing-${id}`);
  for (const w of THEMED_WORKSPACES) {
    if (!w.theme || !w.scene.length || !w.activities.length || !w.evidenceNeeded) bad.push(`${w.id}:incomplete`);
    const s = staffWorkspace(w, {});
    if (s.holder !== 'UNASSIGNED POOL' || s.recordedTask !== null) bad.push(`${w.id}:empty-assignments-not-honest`);
    if (s.presence.state !== 'STATIONED') bad.push(`${w.id}:presence-claimed-without-basis`);
  }
  for (const t of TRACKING_LAYERS) {
    if (t.state !== 'NOT_CONNECTED') bad.push(`${t.id}:tracking-not-honest`);
    if (t.fields.some((f) => f.value !== 'UNKNOWN')) bad.push(`${t.id}:tracking-field-invented`);
  }
  // Riding/Flying can never derive without a connected provider.
  const noProvider = deriveBotPresence({ recordedTask: null });
  if (noProvider.state === 'RIDING' || noProvider.state === 'FLYING') bad.push('route-presence-without-provider');
  if (!showBotLines('JUDAH', {}).join(' ').includes('UNASSIGNED')) bad.push('show-bot-unassigned');
  if (!showBotLines('Nobody', {}).join(' ').includes('UNKNOWN')) bad.push('show-bot-unknown');
  return bad;
}

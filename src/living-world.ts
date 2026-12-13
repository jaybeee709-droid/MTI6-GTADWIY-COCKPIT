/* Living World layer (Daniel spec 2026-12-12).
 * Voice summon -> STAR orchestrator -> visible work, living
 * workspaces, presence tracking, minimal/activity/immersive
 * layers, cinematic reality rules. Canonical Tribe identities;
 * roles are owner assignments only (principal-assignments.ts),
 * never fixed in code and never renamed bots. Reality rules:
 * recorded/measured state only, UNKNOWN never zero, red only
 * confirmed+active, simulation labelled, execution DISABLED. */
import { TRIBE_PRINCIPALS } from './worlds-data';
import type { AssignmentMap, RoleLabel } from './principal-assignments';

export type LivingMode = 'minimal' | 'activity' | 'immersive';
export const LIVING_MODES: { id: LivingMode; label: string; note: string }[] = [
  { id: 'minimal', label: 'MINIMAL', note: 'Globe clean — presence + summon only' },
  { id: 'activity', label: 'ACTIVITY', note: 'Visible bot work + living workspaces' },
  { id: 'immersive', label: 'IMMERSIVE', note: 'Cinematic tour + bubbles, reality rules on' },
];
export const LIVING_MODE_KEY = 'mti6_living_mode_v1';
export function loadLivingMode(): LivingMode {
  try {
    const v = localStorage.getItem(LIVING_MODE_KEY);
    return v === 'minimal' || v === 'immersive' ? v : 'activity';
  } catch { return 'activity'; }
}

export type PresenceState = 'ACTIVE' | 'IDLE' | 'AWAY' | 'HIDDEN' | 'OFFLINE';
export function derivePresence(input: { hidden: boolean; focused: boolean; idleMs: number; online: boolean }): PresenceState {
  if (!input.online) return 'OFFLINE';
  if (input.hidden) return 'HIDDEN';
  if (!input.focused || input.idleMs > 5 * 60_000) return 'AWAY';
  if (input.idleMs > 60_000) return 'IDLE';
  return 'ACTIVE';
}

export const REALITY_RULES = [
  'REALITY: recorded or measured state only — gaps read UNKNOWN / NO_DATA, never zero or invented',
  'SIMULATION is labelled SIMULATION; demo data never poses as live',
  'RED only when an alert is CONFIRMED and ACTIVE',
  'Bots prepare to PREPARED; Daniel approves and signs — EXECUTION DISABLED',
  'Presence is this device only (visibility/focus/idle/online) — no location tracking invented',
] as const;

export type SummonAction = 'open-tab' | 'talk' | 'mode' | 'cinematic' | 'collapse' | 'show-bot' | 'show-workspace' | 'unknown';
export interface SummonIntent {
  action: SummonAction;
  tab?: string;
  mode?: LivingMode;
  botName?: string;
  role?: RoleLabel;
  /** Themed living workspace id (living-workspaces.ts). */
  workspace?: string;
  /** Roles named in an assemble command — assignment labels only. */
  roles?: RoleLabel[];
  raw: string;
}
/* Themed rooms + role words. "Show me Research" / "what is
 * Security doing" / "open the trading floor" open the ROOM;
 * the bot shown is its recorded assignment holder, never a
 * renamed "Research Bot". */
const WORKSPACE_WORDS: [RegExp, string, RoleLabel][] = [
  [/research|library|archive|investigat/, 'research', 'Research'],
  [/builder|engineering|workshop|construction/, 'builder', 'Builder'],
  [/trading floor|trading workspace|market operations/, 'trading', 'Yield'],
  [/security|bunker|defense|defence/, 'security', 'Security'],
  [/grocery|fulfillment|warehouse|delivery workspace/, 'grocery', 'Operations'],
];
const ROLE_WORDS: [RegExp, RoleLabel][] = [
  [/\bresearch\b/, 'Research'], [/\bbuilder\b/, 'Builder'], [/\byield\b/, 'Yield'],
  [/\brisk\b/, 'Risk'], [/\brouting\b/, 'Routing'], [/\bsecurity\b/, 'Security'],
  [/\bknowledge\b/, 'Knowledge'], [/\bintelligence\b/, 'Intelligence'],
  [/\boperations\b/, 'Operations'], [/\bmonitoring\b/, 'Monitoring'],
  [/\bwallet\b/, 'Wallet'], [/\bautomation\b/, 'Automation'],
];
const TAB_WORDS: [RegExp, string, RoleLabel][] = [
  [/layer/, 'layers', 'Monitoring'],
  [/intel|place|what'?s here/, 'intelligence', 'Intelligence'],
  [/earn|money|income/, 'earnings', 'Yield'],
  [/bot|worker|activity/, 'bots', 'Operations'],
  [/alert|security|danger/, 'alerts', 'Security'],
  [/source|provider|api/, 'sources', 'Research'],
  [/filter|search|find/, 'filters', 'Research'],
  [/view|map mode|terrain/, 'views', 'Monitoring'],
  [/analytic|coverage|health/, 'analytics', 'Intelligence'],
  [/mission|task|job/, 'missions', 'Operations'],
  [/infrastructure|federation|\brpc\b/, 'infrastructure', 'Monitoring'],
  [/explore|traffic|live cam/, 'intelligence', 'Intelligence'],
];
export function parseSummon(text: string): SummonIntent {
  const raw = text.trim();
  const t = raw.toLowerCase();
  const bot = TRIBE_PRINCIPALS.find((p) => t.includes(p.displayName.toLowerCase()));
  if (/minimal/.test(t)) return { action: 'mode', mode: 'minimal', botName: bot?.displayName, raw };
  if (/immersive|cinematic|tour/.test(t)) return { action: 'cinematic', mode: 'immersive', botName: bot?.displayName, raw };
  if (/activity/.test(t)) return { action: 'mode', mode: 'activity', botName: bot?.displayName, raw };
  if (/collapse|close all|clear/.test(t)) return { action: 'collapse', raw };
  const roles = ROLE_WORDS.filter(([re]) => re.test(t)).map(([, r]) => r);
  if (/assemble|bring in|gather/.test(t) && roles.length) {
    const ws = WORKSPACE_WORDS.find(([re]) => re.test(t));
    return { action: 'show-workspace', workspace: ws?.[1] ?? 'research', role: roles[0], roles, botName: bot?.displayName, raw };
  }
  if (/show|what is|what'?s|doing|open|take me|enter|visit/.test(t)) {
    const ws = WORKSPACE_WORDS.find(([re]) => re.test(t));
    if (ws && !bot) return { action: 'show-workspace', workspace: ws[1], role: ws[2], roles, raw };
    if (bot) return { action: 'show-bot', botName: bot.displayName, workspace: ws?.[1], role: ws?.[2], raw };
    if (/\bstar\b/.test(t)) return { action: 'show-bot', botName: 'STAR', raw };
    if (roles.length) {
      const room = WORKSPACE_WORDS.find(([, , r]) => r === roles[0]);
      return { action: 'show-workspace', workspace: room?.[1] ?? 'research', role: roles[0], roles, raw };
    }
  }
  if (/talk|speak|summon|star/.test(t) && !TAB_WORDS.some(([re]) => re.test(t.replace(/star/g, '')))) {
    return { action: 'talk', botName: bot?.displayName ?? 'STAR', raw };
  }
  for (const [re, tab, role] of TAB_WORDS) {
    if (re.test(t)) return { action: 'open-tab', tab, role, botName: bot?.displayName, raw };
  }
  if (bot) return { action: 'talk', botName: bot.displayName, raw };
  return { action: 'unknown', raw };
}

export interface WorkStep { label: string; assignee: string; state: 'QUEUED' | 'DONE' | 'PREPARED' | 'UNKNOWN' }
export function holderOfRole(assignments: AssignmentMap, role?: RoleLabel): string {
  if (!role) return 'UNASSIGNED POOL';
  const entry = Object.entries(assignments).find(([, a]) => a.currentRole === role);
  if (!entry) return 'UNASSIGNED POOL';
  return TRIBE_PRINCIPALS.find((p) => p.id === entry[0])?.displayName ?? 'UNASSIGNED POOL';
}
export function orchestratorPlan(intent: SummonIntent, assignments: AssignmentMap): WorkStep[] {
  const worker = intent.botName && intent.botName !== 'STAR' ? intent.botName : holderOfRole(assignments, intent.role);
  const target = intent.action === 'open-tab' ? `Open ${intent.tab} workspace`
    : intent.action === 'show-bot' ? `Show ${intent.botName ?? 'STAR'} — recorded assignment only`
    : intent.action === 'show-workspace'
      ? `Enter ${intent.workspace} living workspace${intent.roles?.length ? ` · assemble roles: ${intent.roles.join(' + ')} (holders from recorded assignments)` : ''}`
    : intent.action === 'talk' ? `Summon ${intent.botName ?? 'STAR'} full screen`
    : intent.action === 'cinematic' ? 'Start cinematic immersive layer'
    : intent.action === 'mode' ? `Switch living layer to ${intent.mode}`
    : intent.action === 'collapse' ? 'Collapse all panels'
    : 'No matching command — recorded as UNKNOWN, nothing invented';
  return [
    { label: `STAR orchestrates: “${intent.raw || '—'}”`, assignee: 'STAR', state: 'DONE' },
    { label: target, assignee: worker, state: intent.action === 'unknown' ? 'UNKNOWN' : 'QUEUED' },
    { label: 'Reality check: recorded state only, execution DISABLED', assignee: 'STAR', state: 'PREPARED' },
  ];
}

export interface LivingWorkspace { id: string; label: string; state: string }
export function livingWorkspaces(input: { activeLayers: string[]; focusedLabel: string; level: string; zoom: number; focusLabel: string | null; presence: PresenceState }): LivingWorkspace[] {
  return [
    { id: 'globe', label: 'World Globe', state: `${input.level} · z${input.zoom.toFixed(1)} · ${input.activeLayers.length} layer(s) on` },
    { id: 'focus', label: 'Focus', state: input.focusLabel ?? 'NO FOCUS RECORDED' },
    { id: 'layer', label: 'Focused layer', state: input.focusedLabel },
    { id: 'presence', label: 'Daniel presence (this device)', state: input.presence },
  ];
}

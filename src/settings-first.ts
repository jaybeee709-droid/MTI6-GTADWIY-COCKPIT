/* MTI6 Settings-First Architecture (Daniel screenshots
 * 2026-12-16 20:13 EST: "lock down that settings-first
 * architecture so each screen stays clear and uncluttered...
 * clean, hierarchical list of toggles and selectors in
 * settings that your bots can execute against directly").
 *
 * Hierarchy: Group -> Control (toggle | selector | mission).
 * Screens stay clear: setup controls live HERE in Settings;
 * secondary screens show content, not configuration widgets.
 *
 * HONEST STATES — a control is never more than it is:
 *  LOCAL_PREF    flips a local presentation preference only
 *  RECORD_ONLY   planning record bots follow; not live activity
 *  LOCKED_GATE   owner gate; UI toggle disabled, reason shown
 *  NOT_CONNECTED capability not wired; labelled, never faked
 * Appearance controls change how MTI6 looks, never what MTI6
 * is: no canonical data, IDs, taxonomy, provenance,
 * verification, financial state, permissions, authority,
 * routing, credentials or execution. Execution stays DISABLED.
 * Mission XP is a gamified record derived from mission rows —
 * XP is not earnings, not bot activity proof. */

export type ControlKind = 'toggle' | 'selector' | 'mission';
export type ControlState =
  | 'LOCAL_PREF' | 'RECORD_ONLY' | 'LOCKED_GATE' | 'NOT_CONNECTED';

export interface SettingsControl {
  id: string;
  kind: ControlKind;
  label: string;
  detail: string;
  state: ControlState;
  /** Toggle default / mission enabled (screenshot state). */
  defaultOn?: boolean;
  /** Selector options + active default (screenshot state). */
  options?: readonly string[];
  defaultOption?: string;
  /** Mission rows only. */
  bot?: string;
  xp?: number;
  /** Locked/not-connected reason shown in UI. */
  gate?: string;
  /** True only for pure presentation controls. */
  appearanceOnly: boolean;
  /** Always false — enforced by validator. */
  affectsCanonical: false;
}

export interface SettingsGroup {
  id: string;
  title: string;
  /** Where the group sits in the hierarchy. */
  level: 'missions' | 'appearance' | 'safety' | 'display'
    | 'alerts' | 'core-interface' | 'map-display';
  detail: string;
  controls: SettingsControl[];
}

const T = (id: string, label: string, detail: string,
  state: ControlState, defaultOn: boolean,
  appearanceOnly = true, gate?: string): SettingsControl =>
  ({ id, kind: 'toggle', label, detail, state, defaultOn, appearanceOnly, gate, affectsCanonical: false });

const S = (id: string, label: string, detail: string,
  options: readonly string[], defaultOption: string,
  state: ControlState = 'LOCAL_PREF', appearanceOnly = true): SettingsControl =>
  ({ id, kind: 'selector', label, detail, state, options, defaultOption, appearanceOnly, affectsCanonical: false });

const M = (id: string, label: string, detail: string, bot: string,
  xp: number, defaultOn: boolean): SettingsControl =>
  ({ id, kind: 'mission', label, detail, bot, xp, defaultOn,
    state: 'RECORD_ONLY', appearanceOnly: false, affectsCanonical: false });

export const SETTINGS_FIRST: SettingsGroup[] = [
  {
    id: 'bot-roadmap-missions', title: 'Bot Roadmap Missions',
    level: 'missions',
    detail: 'Ordered mission rows bots execute against; XP is a gamified record, not earnings or activity proof',
    controls: [
      M('mission.01-sync-guardrail', 'Mission 01 — Sync Repo & Read-Only Guardrail',
        'Verifies clean branch state before any agent action', 'STAR', 100, true),
      M('mission.02-settings-schema', 'Mission 02 — Map Settings Schema & Toggles',
        'Centralizes all app switches into grouped Settings rows', 'Muse', 150, true),
      M('mission.03-selectors-presets', 'Mission 03 — Bind Scrollable Selectors & Presets',
        'Connects theme, density, and bot cadence selectors', 'Gemini', 200, true),
      M('mission.04-badges-export', 'Mission 04 — Unlock Milestone Badges & Export JSON',
        'PAUSED — exports ordered bot roadmap payload on completion', 'STAR', 250, false),
    ],
  },
  {
    id: 'appearance-studio', title: 'Appearance Studio',
    level: 'appearance',
    detail: 'Theme and card finish — presentation only, canonical state untouched',
    controls: [
      S('appearance.theme-preset', 'Theme Preset Selector',
        'Updates surface elevation, hairline borders, and accent glow',
        ['Starlight', 'Electric Blue', 'Silver Pro', 'Emerald', 'Obsidian'], 'Starlight'),
      S('appearance.card-finish', 'Card Finish & Glass Density',
        'Keeps secondary screens minimal and uncluttered',
        ['Frosted Slate', 'Crisp Paper', 'Matte Graphite'], 'Frosted Slate'),
    ],
  },
  {
    id: 'safety-bot-rules', title: 'Safety & Bot Rules',
    level: 'safety',
    detail: 'Guardrails bots follow; locked gates need Daniel ruling, never a UI flip',
    controls: [
      T('safety.read-only-guardrail', 'Read-Only Guardrail Lock',
        'Prevents bots from modifying external repo files until explicitly unlocked',
        'LOCKED_GATE', true, false, 'Unlock needs Daniel explicit ruling'),
      S('safety.bot-order', 'Sequential Bot Execution Order',
        'Bots execute only enabled roadmap rows in order',
        ['Strict Top-to-Bottom', 'Priority XP', 'Manual Step'],
        'Strict Top-to-Bottom', 'RECORD_ONLY', false),
      T('safety.auto-pause', 'Auto-Pause on Conflict or Ambiguity',
        'Halts the active bot queue and flags the row for review',
        'RECORD_ONLY', true, false),
      T('safety.execution', 'Financial / DEX Execution',
        'Disabled by design; canExecuteTransaction() always false',
        'LOCKED_GATE', false, false, 'Execution disabled by design'),
    ],
  },
  {
    id: 'display-view', title: 'Display & View Modes',
    level: 'display',
    detail: 'Density and declutter — setup stays in Settings, screens stay clear',
    controls: [
      T('display.compact-density', 'Compact List Density',
        'Keeps all setup controls in crisp single-line Settings rows',
        'LOCAL_PREF', true),
      T('display.declutter-secondary', 'Declutter Secondary Screens (Hide Setup Widgets Outside Settings)',
        'Moves configuration out of Overview and Operations views',
        'LOCAL_PREF', true),
    ],
  },
  {
    id: 'alerts-milestones', title: 'Alerts & Milestones',
    level: 'alerts',
    detail: 'Gamified progress in-cockpit; push notifications are not connected',
    controls: [
      T('alerts.xp-rank-badges', 'XP Progress & Rank Badges (LVL 1–4)',
        'Displays completion %, XP and rank badges from roadmap records',
        'LOCAL_PREF', true),
      T('alerts.milestone-chimes', 'Milestone Unlock Chimes & Step Toast Alerts',
        'Celebrates completed bot steps with in-cockpit toast; chime is a local preference',
        'LOCAL_PREF', true),
      T('alerts.push', 'Push Notifications',
        'Not connected yet — in-cockpit only, never claimed sent',
        'NOT_CONNECTED', false, false, 'Push not connected'),
    ],
  },
  {
    id: 'core-interface', title: 'Core Interface Controls',
    level: 'core-interface',
    detail: 'Shell behaviour shared by every screen; presentation only',
    controls: [
      S('core.view-mode', 'View Mode',
        'Persistent OS Shell view depth; routes and data unchanged',
        ['Standard', 'Advanced', 'All'], 'Standard'),
      T('core.scroll-selectors', 'Scrollable Selectors Everywhere',
        'Pill selectors instead of crowded tab rows on each screen',
        'LOCAL_PREF', true),
      T('core.progress-rings', 'Progress Rings & Badges',
        'Gamified, classy progress on roadmap and mission cards',
        'LOCAL_PREF', true),
      T('core.screen-lock', 'Screen Lock Allows Sleep',
        'ON releases wake lock; OFF (default) keeps display awake — preference, not measured state',
        'LOCAL_PREF', false),
    ],
  },
  {
    id: 'map-display', title: 'Map Display Rules',
    level: 'map-display',
    detail: 'World Map is home (route globe); layers show only trustworthy data',
    controls: [
      S('map.view-behaviour', 'Map View Behaviour',
        'Spatial root #/globe; logical topology stays a separate view',
        ['World Map', 'Network Topology', 'Layer Stack'], 'World Map'),
      S('map.layer-filters', 'Layer Filters',
        'Selectable layers: blockchain, data coverage, wireless, cloud, private network, health',
        ['All Layers', 'Blockchain', 'Data Sources', 'Wireless', 'Health'], 'All Layers'),
      S('map.data-sync', 'Data Sync',
        'Observe-only refresh; configured ≠ live, stale labelled with age',
        ['Manual', 'Observe Auto', 'Paused'], 'Manual', 'RECORD_ONLY', false),
      T('map.red-alerts-only', 'Red Only For Genuine Active Alerts',
        'Electric-blue connections by default; red never means absent/unavailable',
        'LOCKED_GATE', true, false, 'Honesty colour law — not a preference'),
    ],
  },
];

export const SETTINGS_FIRST_COUNTS = (() => {
  const controls = SETTINGS_FIRST.flatMap((g) => g.controls);
  const missions = controls.filter((c) => c.kind === 'mission');
  return {
    groups: SETTINGS_FIRST.length,
    controls: controls.length,
    toggles: controls.filter((c) => c.kind === 'toggle').length,
    selectors: controls.filter((c) => c.kind === 'selector').length,
    missions: missions.length,
    lockedGates: controls.filter((c) => c.state === 'LOCKED_GATE').length,
    notConnected: controls.filter((c) => c.state === 'NOT_CONNECTED').length,
    /** Derived from mission rows — record only, never earnings. */
    xpEnabled: missions.filter((m) => m.defaultOn).reduce((a, m) => a + (m.xp ?? 0), 0),
    xpPaused: missions.filter((m) => !m.defaultOn).reduce((a, m) => a + (m.xp ?? 0), 0),
    xpTotal: missions.reduce((a, m) => a + (m.xp ?? 0), 0),
  } as const;
})();

export function settingsFirstProblems(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const group of SETTINGS_FIRST) {
    if (!group.controls.length) problems.push(`empty group: ${group.id}`);
    for (const c of group.controls) {
      if (ids.has(c.id)) problems.push(`duplicate control: ${c.id}`);
      ids.add(c.id);
      if (!c.label || !c.detail) problems.push(`empty field: ${c.id}`);
      if (c.affectsCanonical !== false) problems.push(`canonical effect: ${c.id}`);
      if (c.kind === 'selector') {
        if (!c.options?.length) problems.push(`selector without options: ${c.id}`);
        if (c.defaultOption && !c.options?.includes(c.defaultOption)) {
          problems.push(`default not in options: ${c.id}`);
        }
      }
      if (c.kind === 'mission' && (!c.bot || !c.xp)) {
        problems.push(`mission without bot/xp: ${c.id}`);
      }
      if ((c.state === 'LOCKED_GATE' || c.state === 'NOT_CONNECTED') && !c.gate) {
        problems.push(`locked without reason: ${c.id}`);
      }
      if (/deepseek/i.test(c.id + c.label + c.detail)) {
        problems.push(`excluded provider: ${c.id}`);
      }
    }
  }
  const levels = SETTINGS_FIRST.map((g) => g.level);
  for (const need of ['missions', 'appearance', 'safety', 'display',
    'alerts', 'core-interface', 'map-display'] as const) {
    if (!levels.includes(need)) problems.push(`missing level: ${need}`);
  }
  const c = SETTINGS_FIRST_COUNTS;
  if (c.xpEnabled + c.xpPaused !== c.xpTotal) problems.push('xp does not sum');
  if (c.toggles + c.selectors + c.missions !== c.controls) {
    problems.push('control counts do not sum');
  }
  return problems;
}

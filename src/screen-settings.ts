// Screen settings registry — presentation and local preferences only.
//
// These settings choose how a screen is shown on this device. They never
// change canonical data, IDs, taxonomy, provenance, verification, financial
// state, permissions, authority, routing, credentials, or execution.
// Anything that would execute, move money, or start a runtime is a
// LOCKED_GATE toggle: listed so the gate is visible, always off, and
// forced off again on load/save even if stored data says otherwise.

export const SCREEN_SETTINGS_STORAGE_KEY = 'mti6.screen-settings.v1';

/** Screen settings are display/local preferences; they affect no canonical state. */
export const SCREEN_SETTINGS_AFFECTS_CANONICAL = false as const;
export const affectsCanonical = SCREEN_SETTINGS_AFFECTS_CANONICAL;

export type ScreenSettingToggleState =
  | 'LOCAL_PREF'
  | 'LOCKED_GATE'
  | 'NOT_CONNECTED';

export interface ScreenSettingToggle {
  id: string;
  label: string;
  detail: string;
  state: ScreenSettingToggleState;
  defaultOn: boolean;
}

export interface ScreenSettingDef {
  id: string;
  label: string;
  modes: readonly string[];
  defaultMode: string;
  toggles: ScreenSettingToggle[];
}

export interface ScreenSettingChoice {
  mode: string;
  toggles: Record<string, boolean>;
}

export type ScreenSettingsState = Record<string, ScreenSettingChoice>;

export const SCREEN_SETTINGS: readonly ScreenSettingDef[] = [
  {
    id: 'globe',
    label: 'World Map',
    modes: ['Flat', 'Globe', 'Satellite', 'Hologram'],
    defaultMode: 'Flat',
    toggles: [
      {
        id: 'show-labels',
        label: 'Place labels',
        detail: 'Show place names on the map surface.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'show-layers',
        label: 'Map layers',
        detail: 'Show the layer controls and selected overlays.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'live-weather-layer',
        label: 'Live weather layer',
        detail: 'Live weather overlay; no live layer is connected here.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'bot-patrols',
        label: 'Bot patrols',
        detail: 'Autonomous bot movement on the map is a locked runtime gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
  {
    id: 'earnings',
    label: 'Earnings World',
    modes: ['Catalogue', 'Categories', 'Prepared', 'Review'],
    defaultMode: 'Catalogue',
    toggles: [
      {
        id: 'show-categories',
        label: 'Category groups',
        detail: 'Group earning ideas by category.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'show-prepared-only',
        label: 'Prepared only',
        detail: 'Show only items that reached the PREPARED stage.',
        state: 'LOCAL_PREF',
        defaultOn: false,
      },
      {
        id: 'live-earnings-feed',
        label: 'Live earnings feed',
        detail: 'Live earnings data is not connected; amounts stay NO_DATA.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'auto-earn',
        label: 'Automatic earning',
        detail: 'Starting earning activity is a locked money/execution gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
  {
    id: 'gtadwiy',
    label: "Game — Yahawah's World",
    modes: ['Explore', 'Missions', 'Checkpoints', 'Free Roam'],
    defaultMode: 'Explore',
    toggles: [
      {
        id: 'show-minimap',
        label: 'Minimap',
        detail: 'Show the minimap and GPS markers.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'show-checkpoints',
        label: 'Checkpoint markers',
        detail: 'Show checkpoint markers in the game world.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'multiplayer',
        label: 'Multiplayer',
        detail: 'Shared game sessions are not connected.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'live-world-actions',
        label: 'Live world actions',
        detail: 'Game actions changing the real platform are a locked gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
  {
    id: 'engine',
    label: 'World Engine',
    modes: ['Observe', 'Prepare', 'Gated', 'Review'],
    defaultMode: 'Observe',
    toggles: [
      {
        id: 'show-provenance',
        label: 'Provenance',
        detail: 'Show where each record came from and its verification state.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'show-unknowns',
        label: 'Unknown states',
        detail: 'Keep UNKNOWN, UNVERIFIED, and NO_DATA visible, never as zero.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'live-sensors',
        label: 'Live sensors',
        detail: 'Live sensor input to the engine is not connected.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'engine-runtime',
        label: 'Engine runtime',
        detail: 'Running the engine autonomously is a locked runtime gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
  {
    id: 'crypto',
    label: 'DEX and CEX World',
    modes: ['Overview', 'Market', 'Workspaces', 'Observe'],
    defaultMode: 'Overview',
    toggles: [
      {
        id: 'show-workspaces',
        label: 'Workspaces',
        detail: 'Show the crypto workspace index.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'show-contract-info',
        label: 'Contract info',
        detail: 'Show public contract information for observation only.',
        state: 'LOCAL_PREF',
        defaultOn: false,
      },
      {
        id: 'live-price-feed',
        label: 'Live price feed',
        detail: 'A live price feed is not connected on this screen setting.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'trade-execution',
        label: 'Trade execution',
        detail: 'Buying, selling, or swapping is a locked money/execution gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
  {
    id: 'bots',
    label: 'Bots / Tribes',
    modes: ['Roster', 'Tribes', 'Proposals', 'Review'],
    defaultMode: 'Roster',
    toggles: [
      {
        id: 'show-tribes',
        label: 'Tribe principals',
        detail: 'Show the twelve Tribe principals and their roles.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'show-ranks',
        label: 'Worker ranks',
        detail: 'Show Trainee through Master rank labels.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'live-bot-telemetry',
        label: 'Live bot telemetry',
        detail: 'No live bot activity is connected or fabricated.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'worker-runtime',
        label: 'Worker runtime',
        detail: 'Running workers autonomously is a locked runtime gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
  {
    id: 'wallet',
    label: 'Wallet',
    modes: ['Overview', 'Watch-Only', 'Rails', 'Review'],
    defaultMode: 'Overview',
    toggles: [
      {
        id: 'show-rails',
        label: 'Currencies and rails',
        detail: 'Show the currency and payment-rail catalogue.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'hide-amounts',
        label: 'Hide amounts',
        detail: 'Mask amounts on screen; unconnected amounts remain NO_DATA.',
        state: 'LOCAL_PREF',
        defaultOn: false,
      },
      {
        id: 'connected-wallet',
        label: 'Connected wallet',
        detail: 'No wallet is connected; watch-only design records only.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'wallet-execute',
        label: 'Wallet execute',
        detail: 'Sending or signing transactions is a locked money gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
  {
    id: 'opportunities',
    label: 'Opportunities',
    modes: ['Pipeline', 'Prepared', 'Review', 'Archive'],
    defaultMode: 'Pipeline',
    toggles: [
      {
        id: 'show-pipeline-stages',
        label: 'Pipeline stages',
        detail: 'Show each stage up to PREPARED, where the pipeline ends.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'show-costs-unknown',
        label: 'Unknown costs',
        detail: 'Keep unknown costs labelled UNKNOWN, with no return figures.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'live-opportunity-feed',
        label: 'Live opportunity feed',
        detail: 'No live opportunity feed is connected.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'act-on-opportunity',
        label: 'Act on opportunity',
        detail: 'Acting beyond PREPARED is a locked money/execution gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
  {
    id: 'security',
    label: 'Security / Angels',
    modes: ['Overview', 'Angels', 'Alerts', 'Review'],
    defaultMode: 'Overview',
    toggles: [
      {
        id: 'show-angels',
        label: 'Angel oversight',
        detail: 'Show the seven Angels in their oversight roles.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'show-unmeasured',
        label: 'Unmeasured states',
        detail: 'Keep UNMEASURED alerts labelled as such, never as zero.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'live-alert-feed',
        label: 'Live alert feed',
        detail: 'No live security alert feed is connected.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'enforcement',
        label: 'Enforcement',
        detail: 'Automatic enforcement actions are a locked gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
  {
    id: 'knowledge',
    label: 'Knowledge',
    modes: ['Library', 'Notes', 'References', 'Search'],
    defaultMode: 'Library',
    toggles: [
      {
        id: 'show-references',
        label: 'References',
        detail: 'Show source references beside knowledge entries.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'show-unverified',
        label: 'Unverified entries',
        detail: 'Keep UNVERIFIED entries visible and labelled.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'external-knowledge-sync',
        label: 'External sync',
        detail: 'Syncing with an external knowledge service is not connected.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'auto-publish',
        label: 'Auto-publish',
        detail: 'Publishing knowledge automatically is a locked gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
  {
    id: 'data-analytics',
    label: 'Data',
    modes: ['Charts', 'Tables', 'Quality', 'Review'],
    defaultMode: 'Charts',
    toggles: [
      {
        id: 'show-charts',
        label: 'Charts',
        detail: 'Show chart views alongside the underlying tables.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'show-data-quality',
        label: 'Data quality',
        detail: 'Show freshness and completeness states, including UNKNOWN.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'live-data-streams',
        label: 'Live data streams',
        detail: 'No live data stream is connected to this screen setting.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'auto-export',
        label: 'Automatic export',
        detail: 'Exporting data automatically is a locked gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    modes: ['Console', 'Queues', 'Status', 'Review'],
    defaultMode: 'Console',
    toggles: [
      {
        id: 'show-queues',
        label: 'Work queues',
        detail: 'Show queued and prepared work items.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'show-status-states',
        label: 'Status states',
        detail: 'Show honest status states instead of implied activity.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'live-ops-telemetry',
        label: 'Live operations telemetry',
        detail: 'No live operations telemetry is connected.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'autonomous-operations',
        label: 'Autonomous operations',
        detail: 'Running operations autonomously is a locked runtime gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    modes: ['General', 'Appearance', 'Screens', 'Review'],
    defaultMode: 'General',
    toggles: [
      {
        id: 'show-screen-settings',
        label: 'Screen settings',
        detail: 'Show the per-screen mode and toggle controls.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'show-gate-states',
        label: 'Gate states',
        detail: 'Keep locked and not-connected states visible and labelled.',
        state: 'LOCAL_PREF',
        defaultOn: true,
      },
      {
        id: 'cloud-settings-sync',
        label: 'Cloud settings sync',
        detail: 'Settings stay on this device; cloud sync is not connected.',
        state: 'NOT_CONNECTED',
        defaultOn: false,
      },
      {
        id: 'change-permissions',
        label: 'Change permissions',
        detail: 'Changing permissions or authority is a locked gate.',
        state: 'LOCKED_GATE',
        defaultOn: false,
      },
    ],
  },
];

/** Build a fresh defaults state from the registry (new objects each call). */
export function buildDefaultScreenSettings(): ScreenSettingsState {
  const state: ScreenSettingsState = {};
  for (const screen of SCREEN_SETTINGS) {
    const toggles: Record<string, boolean> = {};
    for (const toggle of screen.toggles) {
      toggles[toggle.id] =
        toggle.state === 'LOCAL_PREF' ? toggle.defaultOn : false;
    }
    state[screen.id] = { mode: screen.defaultMode, toggles };
  }
  return state;
}

/** Alias for {@link buildDefaultScreenSettings}. */
export const buildScreenSettingDefaults = buildDefaultScreenSettings;

/**
 * Merge untrusted/partial input onto the defaults: unknown screens and
 * toggles are dropped, unknown modes fall back to the default mode, and
 * LOCKED_GATE / NOT_CONNECTED toggles are always forced off.
 */
export function sanitizeScreenSettings(input: unknown): ScreenSettingsState {
  const state = buildDefaultScreenSettings();
  if (!input || typeof input !== 'object') return state;
  const raw = input as Record<string, unknown>;
  for (const screen of SCREEN_SETTINGS) {
    const choice = raw[screen.id];
    if (!choice || typeof choice !== 'object') continue;
    const { mode, toggles } = choice as {
      mode?: unknown;
      toggles?: unknown;
    };
    if (typeof mode === 'string' && screen.modes.includes(mode)) {
      state[screen.id].mode = mode;
    }
    if (toggles && typeof toggles === 'object') {
      const rawToggles = toggles as Record<string, unknown>;
      for (const toggle of screen.toggles) {
        if (toggle.state !== 'LOCAL_PREF') continue; // stays forced off
        const value = rawToggles[toggle.id];
        if (typeof value === 'boolean') {
          state[screen.id].toggles[toggle.id] = value;
        }
      }
    }
  }
  return state;
}

/** Load saved screen settings, falling back to defaults on any problem. */
export function loadScreenSettings(): ScreenSettingsState {
  try {
    const raw = localStorage.getItem(SCREEN_SETTINGS_STORAGE_KEY);
    if (!raw) return buildDefaultScreenSettings();
    return sanitizeScreenSettings(JSON.parse(raw) as unknown);
  } catch {
    return buildDefaultScreenSettings();
  }
}

/**
 * Sanitize and persist screen settings to localStorage.
 * Returns the sanitized state that was written (or would be written if
 * storage is unavailable).
 */
export function saveScreenSettings(
  settings: ScreenSettingsState,
): ScreenSettingsState {
  const sanitized = sanitizeScreenSettings(settings);
  try {
    localStorage.setItem(
      SCREEN_SETTINGS_STORAGE_KEY,
      JSON.stringify(sanitized),
    );
  } catch {
    // Storage unavailable (private mode, quota): preferences simply
    // do not persist; canonical state is unaffected either way.
  }
  return sanitized;
}

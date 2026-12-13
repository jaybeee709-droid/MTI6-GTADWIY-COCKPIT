/* Workspace operating modes (Daniel 2026-12-12: gamified,
 * professional, easy — Automatic / Manual / Manual+Bot Assist
 * buttons on suitable screens).
 *
 * Persisted per workspace on this device
 * (localStorage mti6_workspace_modes_v1). Default MANUAL.
 *
 * Honesty / safety law, unchanged by any mode:
 *  - AUTOMATIC = automatic observation, refresh, practice and
 *    research preparation ONLY. It never signs, sends, trades,
 *    or moves funds. There is no auto-execution mode.
 *  - MANUAL = Daniel drives; panels observe on demand.
 *  - MANUAL+Bot Assist = Daniel drives; STAR/Tribe prepare the
 *    checklist (observe → analyze → recommend → simulate →
 *    prepare) and stop at OWNER APPROVAL. Prepare-only.
 *  - Execution stays disabled in every mode; the owner signs in
 *    his own wallet outside these screens.
 */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';

export type WorkspaceMode = 'AUTOMATIC' | 'MANUAL' | 'MANUAL_BOT_ASSIST';

export const WORKSPACE_MODES: { id: WorkspaceMode; label: string; blurb: string }[] = [
  {
    id: 'AUTOMATIC',
    label: 'Automatic',
    blurb: 'Bots observe, refresh, practice and prepare automatically. Never trades, signs or moves funds.',
  },
  {
    id: 'MANUAL',
    label: 'Manual',
    blurb: 'You drive. Panels observe on demand; nothing runs on its own.',
  },
  {
    id: 'MANUAL_BOT_ASSIST',
    label: 'Manual + Bot Assist',
    blurb: 'You drive; STAR and the Tribe prepare the checklist and stop at your approval. Prepare-only.',
  },
];

export const DEFAULT_MODE: WorkspaceMode = 'MANUAL';

/** Intelligent per-screen default (Daniel 2026-12-12). Criteria:
 *  AUTOMATIC only where the work is observation/research/practice
 *  preparation with no decision to nudge; MANUAL+Bot Assist where
 *  preparation is complex and a checklist genuinely helps;
 *  MANUAL where risk/complexity is highest and Daniel should
 *  drive without preparation nudges. Owner override (persisted)
 *  always wins over the assigned default. */
export const MODE_DEFAULTS: Record<string, { mode: WorkspaceMode; rationale: string }> = {
  // Automatic — pure observation / research / practice prep
  'live-data': { mode: 'AUTOMATIC', rationale: 'Observation screen: auto-refresh is the whole job.' },
  'markets-assets': { mode: 'AUTOMATIC', rationale: 'Market observation: bots keep pairs/volumes fresh.' },
  'bot-ops': { mode: 'AUTOMATIC', rationale: 'Bot runtime screen: automatic practice/research is its purpose.' },
  'arbitrage': { mode: 'AUTOMATIC', rationale: 'Quote-range watch: bots observe lanes continuously; range is never profit.' },
  'dex-aggregation': { mode: 'AUTOMATIC', rationale: 'Quote comparison watch: lanes compared automatically, no lane recommended.' },
  'prediction': { mode: 'AUTOMATIC', rationale: 'Market observation only; price is not probability truth.' },
  'home': { mode: 'AUTOMATIC', rationale: 'Command center: automatic observation across surfaces.' },
  // Manual + Bot Assist — complex preparation, checklist helps
  'swap': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Quote lanes + safety checklist prepared; you approve and sign.' },
  'trading': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Pairs/perp evidence prepared; decision stays yours.' },
  'liquidity': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Pool/reserve evidence prepared before any LP decision.' },
  'yield-farming': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Pool evidence prepared; no return promised.' },
  'staking': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Rate context prepared; native-rate gap stays labelled.' },
  'liquid-staking': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Pool/peg context prepared for your decision.' },
  'restaking': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Context prepared; restaking protocols stay NOT_CONNECTED.' },
  'lending': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Supply/borrow evidence prepared; health risk is yours to approve.' },
  'borrowing': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Borrow evidence prepared; no position opened for you.' },
  'vaults': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Vault pool evidence prepared before any deposit decision.' },
  'yield-aggregation': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Watched pools aggregated and prepared; no capital routed.' },
  'yield-trading': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Pendle market evidence prepared; implied APY is a market price.' },
  'structured-credit': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Credit context prepared; tranche gap stays labelled.' },
  'perpetuals': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Funding/OI evidence prepared; leverage decision stays yours.' },
  'futures': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Market evidence prepared; no position opened for you.' },
  'options': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Complex instruments: checklist preparation, your decision.' },
  'synthetics-cdp': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Collateral context prepared; mint/burn stays your call.' },
  'cross-chain-routing': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Route evidence prepared; bridging stays your signature.' },
  'bridge': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Bridge evidence prepared; funds move only by your hand.' },
  'positions': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Read-only holdings review assisted; nothing traded.' },
  'portfolio': { mode: 'MANUAL_BOT_ASSIST', rationale: 'Read-only portfolio review assisted; nothing traded.' },
  // Manual — highest risk/complexity, drive without nudges
  'margin-leverage': { mode: 'MANUAL', rationale: 'Leverage is highest-risk: you drive, no preparation nudges by default.' },
  'flash-loans': { mode: 'MANUAL', rationale: 'Advanced and gated: manual by default, execution never in ladder.' },
  'liquidations': { mode: 'MANUAL', rationale: 'Distress territory: manual by default, no liquidation feed invented.' },
};

export function assignedMode(id: string): WorkspaceMode {
  return MODE_DEFAULTS[id]?.mode ?? DEFAULT_MODE;
}

export function modeRationale(id: string): string {
  return MODE_DEFAULTS[id]?.rationale ?? 'Manual by default.';
}
export const MODE_STORE_KEY = 'mti6_workspace_modes_v1';

/** Screens where an operating mode is suitable: a workflow exists
 *  that can be observed/practiced/prepared. Knowledge, gated and
 *  pure-record screens deliberately get no mode buttons. */
export const MODE_SUITABLE_IDS: string[] = [
  'home', 'swap', 'trading', 'dex-aggregation', 'arbitrage',
  'liquidity', 'yield-farming', 'staking', 'liquid-staking',
  'restaking', 'lending', 'borrowing', 'vaults',
  'yield-aggregation', 'yield-trading', 'structured-credit',
  'liquidations', 'flash-loans', 'perpetuals', 'futures',
  'options', 'margin-leverage', 'synthetics-cdp',
  'cross-chain-routing', 'bridge', 'prediction', 'positions',
  'portfolio', 'bot-ops', 'markets-assets', 'live-data',
];

export function modeSuitable(id: string): boolean {
  return MODE_SUITABLE_IDS.includes(id);
}

export type ModeStore = Record<string, WorkspaceMode>;

function isMode(v: unknown): v is WorkspaceMode {
  return v === 'AUTOMATIC' || v === 'MANUAL' || v === 'MANUAL_BOT_ASSIST';
}

export function loadModes(): ModeStore {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(MODE_STORE_KEY) : null;
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: ModeStore = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (modeSuitable(k) && isMode(v)) out[k] = v;
    }
    return out;
  } catch { return {}; }
}

export function saveModes(store: ModeStore): void {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(MODE_STORE_KEY, JSON.stringify(store)); }
  catch { /* in-memory only on this device */ }
}

export function modeFor(id: string, store: ModeStore = loadModes()): WorkspaceMode {
  return store[id] ?? assignedMode(id);
}

/** Clear the owner override, back to the assigned default. */
export function resetMode(id: string): ModeStore {
  const store = loadModes();
  delete store[id];
  saveModes(store);
  return store;
}

export function setMode(id: string, mode: WorkspaceMode): ModeStore {
  const store = loadModes();
  if (modeSuitable(id) && isMode(mode)) {
    store[id] = mode;
    saveModes(store);
  }
  return store;
}

/** Bot-assist preparation checklist for a mode. Prepare-only:
 *  ends at OWNER APPROVAL in every mode; EXECUTE is never a step. */
export function botAssistPlan(id: string, mode: WorkspaceMode): string[] {
  if (!modeSuitable(id)) return [];
  const title = CRYPTO_WORKSPACES.find((w) => w.id === id)?.title ?? id;
  if (mode === 'MANUAL') {
    return [`${title}: manual — you drive, panels observe on demand.`];
  }
  const who = mode === 'AUTOMATIC'
    ? 'STAR + ALL 12 Tribe principals + workers (automatic practice/research)'
    : 'STAR + assigned Tribe principal (on your request)';
  return [
    `OBSERVE — ${who} watch the live panels on ${title}.`,
    'ANALYZE — recorded evidence only; UNKNOWN stays UNKNOWN, no score.',
    'RECOMMEND — options with reasons, never a promise of profit.',
    'SIMULATE — paper/practice run only; no funds move.',
    'PREPARE — checklist and handoff prepared for you.',
    'OWNER APPROVAL — stops here. You decide and sign in your own wallet; bots never execute.',
  ];
}

export function workspaceModeViolations(): string[] {
  const bad: string[] = [];
  const ids = new Set(CRYPTO_WORKSPACES.map((w) => w.id));
  for (const id of MODE_SUITABLE_IDS) {
    if (!ids.has(id)) bad.push(`${id}:not-in-registry`);
    if (!MODE_DEFAULTS[id]) bad.push(`${id}:no-assigned-default`);
    if (!MODE_DEFAULTS[id]?.rationale.trim()) bad.push(`${id}:no-rationale`);
  }
  if (new Set(MODE_SUITABLE_IDS).size !== MODE_SUITABLE_IDS.length)
    bad.push('duplicate-suitable-id');
  for (const gated of ['identity', 'gamefi', 'socialfi', 'encyclopedia', 'globe']) {
    if (modeSuitable(gated)) bad.push(`${gated}:mode-on-record-or-gated-screen`);
  }
  for (const m of WORKSPACE_MODES) {
    if (/auto-?trade|guaranteed|execute for you/i.test(m.blurb))
      bad.push(`${m.id}:claim`);
  }
  for (const id of MODE_SUITABLE_IDS) {
    for (const m of WORKSPACE_MODES) {
      const plan = botAssistPlan(id, m.id).join(' ');
      if (/\bEXECUTE\b(?!.*never)/.test(plan) && !/never execute/.test(plan))
        bad.push(`${id}/${m.id}:execute-step`);
    }
  }
  return bad;
}

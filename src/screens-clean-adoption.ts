/* MTI6 Screens Clean Adoption — declutter plan + control-deck
 * adoption states for all 25 screens.
 *
 * Builds on what already landed, changes none of it:
 *  - screen-controls.ts: a toggle/selector deck per screen,
 *    hosted today by the Settings ScreenControlsPanel.
 *  - settings-first.ts: setup lives in Settings; secondary
 *    screens show content, not configuration widgets
 *    (display.declutter-secondary, default ON).
 *  - Appearance Studio law: appearance changes how MTI6
 *    looks, never what MTI6 is.
 *
 * HONEST ADOPTION STATES — a screen is never claimed cleaner
 * than it is:
 *  SETTINGS_HOSTED  the deck host itself (Settings only)
 *  DECK_READY       deck exists + hosted in Settings; the
 *                   on-screen declutter pass has NOT been
 *                   rendered/verified on that screen yet
 *  ON_SCREEN_ADOPTED deck rendered on the screen itself
 *                   (ScreenControlDeckStrip; code fact only,
 *                   not a rendered/verified claim)
 *  VERIFIED_CLEAN   owner-verified in preview at 360px
 *                   (no screen claims this yet)
 *
 * Routes are unchanged: routeId === screenId for every row,
 * no route is added, renamed, or removed by this module.
 * Nothing here affects canonical data, IDs, taxonomy,
 * provenance, verification, financial state, permissions,
 * authority, routing, credentials, or execution. Execution
 * stays DISABLED; locked gates stay locked. */

import {
  ON_SCREEN_CONTROL_SCREEN_IDS, SCREEN_CONTROL_DECKS,
  SCREEN_CONTROL_COUNTS, screenControlsProblems,
} from './screen-controls';
import { SETTINGS_FIRST, settingsFirstProblems } from './settings-first';

export type CleanAdoptionState =
  | 'SETTINGS_HOSTED' | 'DECK_READY'
  | 'ON_SCREEN_ADOPTED' | 'VERIFIED_CLEAN';

/** What appearance/declutter may never touch (Appearance law). */
export const CLEAN_ADOPTION_FORBIDDEN = [
  'canonical data', 'IDs', 'taxonomy', 'provenance',
  'verification', 'financial state', 'permissions',
  'authority', 'routing', 'credentials', 'execution',
] as const;

/** Settings-first anchors this plan executes against. */
export const CLEAN_ADOPTION_SETTINGS_ANCHORS = {
  hostScreenId: 'settings',
  declutterControlId: 'display.declutter-secondary',
  compactDensityControlId: 'display.compact-density',
  scrollSelectorsControlId: 'core.scroll-selectors',
  viewModeControlId: 'core.view-mode',
} as const;

/** Declutter targets are a plan (RECORD_ONLY), not a
 *  measurement: no screen has been measured clean yet. */
export const CLEAN_ADOPTION_TARGETS = {
  state: 'RECORD_ONLY',
  setupWidgetsOutsideSettings: 0,
  primaryContentFirst: true,
  deckBehindOneTap: true,
  zoomFocusForDetail: true,
  measuredCleanScreens: 0,
} as const;

export interface ScreenCleanAdoption {
  screenId: string;
  label: string;
  /** Route id is the screen id, exactly as today. */
  routeId: string;
  routeUnchanged: true;
  adoption: CleanAdoptionState;
  /** The one thing the clean screen leads with. */
  primaryFocus: string;
  deck: {
    controls: number;
    toggles: number;
    selectors: number;
    localPref: number;
    lockedGate: number;
    notConnected: number;
  };
  settingsFirst: {
    hostScreenId: 'settings';
    declutterControlId: string;
    setupWidgetsOutsideSettings: 'hidden-when-declutter-on';
  };
  appearance: {
    appearanceOnly: true;
    affectsCanonical: false;
    forbidden: typeof CLEAN_ADOPTION_FORBIDDEN;
  };
  /** Ordered declutter plan for this screen. */
  declutterPlan: readonly string[];
  /** Next honest step before the state may advance. */
  nextStep: string;
  verificationGate: string;
}

/* Labels mirror WORLDS in app-types.tsx (not imported: that
 * module is React; this registry stays pure data). */
const LABELS: Record<string, string> = {
  globe: 'World Map', crypto: 'DEX and CEX World',
  earnings: 'Earnings World', bots: 'Bot Operations',
  wallet: 'Urban Wallet', opportunities: 'Opportunities',
  positions: 'Positions & Assets', encyclopedia: 'Encyclopedia',
  security: 'Security World', settings: 'Settings World',
  'cockpit-status': 'Cockpit Status', knowledge: 'Knowledge',
  'mission-tasks': 'Mission Control Tasks',
  'mission-projects': 'Mission Control Projects',
  'resource-tracker': 'Resource Tracker',
  'crypto-market': 'Crypto Market', 'bot-profile': 'Bot Profile',
  operations: 'Operations',
  'accounts-finance': 'Accounts & Finance',
  'web-bot-work': 'Web — Bot Work',
  'data-analytics': 'Data Analytics',
  'crypto-workspaces': 'Crypto Workspaces',
  'money-radar': 'Money Radar',
  'opportunity-dashboard': 'Opportunity Dashboard',
  gtadwiy: "Yahawah's World",
};

/* Primary focus per screen: content leads, setup leaves. */
const PRIMARY_FOCUS: Record<string, string> = {
  globe: 'The map itself — layers behind one selector',
  crypto: 'Coin/workspace content — filters in the deck',
  earnings: 'Earning catalogue rows — setup in Settings',
  bots: 'Bot roster and mission state, propose-only',
  wallet: 'Watch-only balances with honest NO DATA labels',
  opportunities: 'Pipeline stages up to PREPARED, nothing executes',
  positions: 'Positions with UNAVAILABLE/NO DATA honesty',
  encyclopedia: 'Family browsing and search, labels visible',
  security: 'Alert and lock status, guardrails locked',
  settings: 'The one home for every setup toggle/selector',
  'cockpit-status': 'Shell, data and connection status cards',
  knowledge: 'Notes and records with provenance chips',
  'mission-tasks': 'Task board in roadmap order',
  'mission-projects': 'Project phases and progress rings',
  'resource-tracker': 'Provider states: stored ≠ connected ≠ live',
  'crypto-market': 'Market rows, unconnected feeds labelled',
  'bot-profile': 'One bot at a time via the bot selector',
  operations: 'Queue state, conflicts pause visibly',
  'accounts-finance': 'Accounts kept separate per email identity',
  'web-bot-work': 'Shadow-observe queue, WOULD_ALLOW records',
  'data-analytics': 'Measured charts only, gaps never invented',
  'crypto-workspaces': '58 workspaces, gated legs labelled, flips 0',
  'money-radar': 'Signals vs baseline, feeds labelled honestly',
  'opportunity-dashboard': 'Prepared/gated stages, costs UNKNOWN',
  gtadwiy: 'Free-roam surface, interiors NOT_CONNECTED',
};

const planFor = (screenId: string, toggles: number, selectors: number): string[] => [
  'Lead with primary content; move every setup widget to Settings (settings-first)',
  `Expose the ${toggles} one-tap toggles + ${selectors} scrollable selectors as one clean deck, not scattered rows`,
  'Detail lives behind zoom-focus on tap; tap again / close zooms back',
  'Locked gates stay visible, disabled, with their reason; NOT_CONNECTED stays labelled, never faked',
  'Declutter Secondary Screens ON hides setup outside Settings; turning it off restores widgets, data untouched',
  'Verify rendered at 360px in Deploy Preview before claiming VERIFIED_CLEAN',
];

export const SCREENS_CLEAN_ADOPTION: ScreenCleanAdoption[] =
  SCREEN_CONTROL_DECKS.map((deck) => {
    const count = (fn: (c: (typeof deck.controls)[number]) => boolean) =>
      deck.controls.filter(fn).length;
    const toggles = count((c) => c.kind === 'toggle');
    const selectors = count((c) => c.kind === 'selector');
    const isHost = deck.screenId === CLEAN_ADOPTION_SETTINGS_ANCHORS.hostScreenId;
    const onScreen = (ON_SCREEN_CONTROL_SCREEN_IDS as readonly string[])
      .includes(deck.screenId);
    return {
      screenId: deck.screenId,
      label: LABELS[deck.screenId] ?? deck.screenId,
      routeId: deck.screenId,
      routeUnchanged: true as const,
      adoption: isHost ? 'SETTINGS_HOSTED'
        : onScreen ? 'ON_SCREEN_ADOPTED' : 'DECK_READY',
      primaryFocus: PRIMARY_FOCUS[deck.screenId] ?? 'Primary content first',
      deck: {
        controls: deck.controls.length,
        toggles,
        selectors,
        localPref: count((c) => c.state === 'LOCAL_PREF'),
        lockedGate: count((c) => c.state === 'LOCKED_GATE'),
        notConnected: count((c) => c.state === 'NOT_CONNECTED'),
      },
      settingsFirst: {
        hostScreenId: 'settings' as const,
        declutterControlId: CLEAN_ADOPTION_SETTINGS_ANCHORS.declutterControlId,
        setupWidgetsOutsideSettings: 'hidden-when-declutter-on' as const,
      },
      appearance: {
        appearanceOnly: true as const,
        affectsCanonical: false as const,
        forbidden: CLEAN_ADOPTION_FORBIDDEN,
      },
      declutterPlan: planFor(deck.screenId, toggles, selectors),
      nextStep: isHost
        ? 'Keep hosting every deck; owner preview check at 360px'
        : onScreen
          ? 'Deck renders on-screen behind one tap; owner preview check at 360px before VERIFIED_CLEAN'
          : 'Render deck on-screen behind one tap, then owner preview check — until then DECK_READY, not adopted',
      verificationGate:
        'Owner unlocks Deploy Preview, checks the screen at 360px; no state advances on code alone',
    };
  });

export const SCREENS_CLEAN_COUNTS = (() => {
  const by = (s: CleanAdoptionState) =>
    SCREENS_CLEAN_ADOPTION.filter((r) => r.adoption === s).length;
  const sum = (k: keyof ScreenCleanAdoption['deck']) =>
    SCREENS_CLEAN_ADOPTION.reduce((n, r) => n + r.deck[k], 0);
  return {
    screens: SCREENS_CLEAN_ADOPTION.length,
    settingsHosted: by('SETTINGS_HOSTED'),
    deckReady: by('DECK_READY'),
    onScreenAdopted: by('ON_SCREEN_ADOPTED'),
    verifiedClean: by('VERIFIED_CLEAN'),
    controls: sum('controls'),
    toggles: sum('toggles'),
    selectors: sum('selectors'),
    lockedGate: sum('lockedGate'),
    notConnected: sum('notConnected'),
  } as const;
})();

export const cleanAdoptionFor = (screenId: string) =>
  SCREENS_CLEAN_ADOPTION.find((r) => r.screenId === screenId);

export const screensByAdoption = (state: CleanAdoptionState) =>
  SCREENS_CLEAN_ADOPTION.filter((r) => r.adoption === state);

/* Adoption may only advance one honest step at a time, and
 * only with the evidence that step names. Code landing is
 * never evidence of a clean rendered screen. */
export interface AdoptionEvidence {
  deckRenderedOnScreen?: boolean;
  ownerPreviewVerified360?: boolean;
  routeUnchanged?: boolean;
}

const ORDER: CleanAdoptionState[] = [
  'DECK_READY', 'ON_SCREEN_ADOPTED', 'VERIFIED_CLEAN',
];

export function canAdvanceAdoption(
  from: CleanAdoptionState, to: CleanAdoptionState,
  evidence: AdoptionEvidence,
): { allowed: boolean; reason: string } {
  if (from === 'SETTINGS_HOSTED') {
    return { allowed: false, reason: 'Settings is the host; it does not advance' };
  }
  if (ORDER.indexOf(to) !== ORDER.indexOf(from) + 1) {
    return { allowed: false, reason: 'Adoption advances one state at a time, never skips' };
  }
  if (evidence.routeUnchanged !== true) {
    return { allowed: false, reason: 'Route must stay unchanged (routeId === screenId)' };
  }
  if (to === 'ON_SCREEN_ADOPTED' && evidence.deckRenderedOnScreen !== true) {
    return { allowed: false, reason: 'Deck must actually render on the screen first' };
  }
  if (to === 'VERIFIED_CLEAN' && evidence.ownerPreviewVerified360 !== true) {
    return { allowed: false, reason: 'Owner preview verification at 360px required' };
  }
  return { allowed: true, reason: 'Evidence present; appearance-only, canonical untouched' };
}

export function screensCleanAdoptionProblems(): string[] {
  const problems: string[] = [
    ...screenControlsProblems().map((p) => `screen-controls: ${p}`),
    ...settingsFirstProblems().map((p) => `settings-first: ${p}`),
  ];
  if (SCREENS_CLEAN_ADOPTION.length !== 25) {
    problems.push(`screens ${SCREENS_CLEAN_ADOPTION.length} != 25`);
  }
  const ids = new Set<string>();
  for (const row of SCREENS_CLEAN_ADOPTION) {
    if (ids.has(row.screenId)) problems.push(`duplicate ${row.screenId}`);
    ids.add(row.screenId);
    if (row.routeId !== row.screenId || row.routeUnchanged !== true) {
      problems.push(`${row.screenId} route changed`);
    }
    if (!LABELS[row.screenId] || !PRIMARY_FOCUS[row.screenId]) {
      problems.push(`${row.screenId} missing label/focus`);
    }
    if (row.deck.toggles < 1 || row.deck.selectors < 1) {
      problems.push(`${row.screenId} deck needs toggles and selectors`);
    }
    if (row.deck.controls !== row.deck.toggles + row.deck.selectors) {
      problems.push(`${row.screenId} deck counts do not sum`);
    }
    if (row.appearance.affectsCanonical !== false
      || row.appearance.appearanceOnly !== true) {
      problems.push(`${row.screenId} appearance touches canonical`);
    }
    if (row.declutterPlan.length < 5 || !row.nextStep || !row.verificationGate) {
      problems.push(`${row.screenId} thin declutter plan`);
    }
    /* Honesty: on-screen only where the strip is actually
     * wired (registry list); verified-clean never on code. */
    const wired = (ON_SCREEN_CONTROL_SCREEN_IDS as readonly string[])
      .includes(row.screenId);
    if ((row.adoption === 'ON_SCREEN_ADOPTED') !== wired) {
      problems.push(`${row.screenId} on-screen claim does not match wiring`);
    }
    if (row.adoption === 'VERIFIED_CLEAN') {
      problems.push(`${row.screenId} claims unproven adoption VERIFIED_CLEAN`);
    }
    if ((row.screenId === 'settings') !== (row.adoption === 'SETTINGS_HOSTED')) {
      problems.push(`${row.screenId} host state wrong`);
    }
  }
  /* Deck census must match the source registry exactly. */
  const c = SCREENS_CLEAN_COUNTS;
  if (c.controls !== SCREEN_CONTROL_COUNTS.controls
    || c.toggles !== SCREEN_CONTROL_COUNTS.toggles
    || c.selectors !== SCREEN_CONTROL_COUNTS.selectors
    || c.lockedGate !== SCREEN_CONTROL_COUNTS.locked
    || c.notConnected !== SCREEN_CONTROL_COUNTS.notConnected) {
    problems.push('deck census drifts from screen-controls registry');
  }
  if (c.settingsHosted + c.deckReady + c.onScreenAdopted
    + c.verifiedClean !== c.screens) {
    problems.push('adoption counts do not sum to screens');
  }
  /* Settings-first anchors must exist with honest defaults. */
  const settingsControls = SETTINGS_FIRST.flatMap((g) => g.controls);
  const anchor = (id: string) => settingsControls.find((x) => x.id === id);
  const declutter = anchor(CLEAN_ADOPTION_SETTINGS_ANCHORS.declutterControlId);
  if (!declutter || declutter.kind !== 'toggle'
    || declutter.state !== 'LOCAL_PREF' || declutter.defaultOn !== true
    || declutter.affectsCanonical !== false) {
    problems.push('declutter anchor missing or dishonest');
  }
  for (const id of [CLEAN_ADOPTION_SETTINGS_ANCHORS.compactDensityControlId,
    CLEAN_ADOPTION_SETTINGS_ANCHORS.scrollSelectorsControlId,
    CLEAN_ADOPTION_SETTINGS_ANCHORS.viewModeControlId]) {
    const a = anchor(id);
    if (!a || a.affectsCanonical !== false) {
      problems.push(`settings anchor missing/canonical: ${id}`);
    }
  }
  if (CLEAN_ADOPTION_TARGETS.measuredCleanScreens !== 0
    || CLEAN_ADOPTION_TARGETS.state !== 'RECORD_ONLY') {
    problems.push('clean targets must stay RECORD_ONLY, unmeasured');
  }
  return problems;
}

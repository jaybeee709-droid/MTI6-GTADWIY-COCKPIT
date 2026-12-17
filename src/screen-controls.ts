/* MTI6 Per-Screen Controls Galore (Daniel 2026-12-16 20:24:
 * "Toggles and scrollable selectors galore alot of them for
 * every screen we have to kill clutter each toggles or
 * scrollable selectors u tab one selection and a screen zoom
 * out on what ever it is if it call for some my be one click
 * a list a u select or just one click its on whatever it is
 * put alot on each screen clean it up").
 *
 * Every one of the 25 screens gets a clean control deck:
 * one-tap toggles (on/off), scrollable selectors (one tap
 * picks from a list), and zoom-focus on tap — the tapped
 * control zooms out into a focus card, tap again / close
 * zooms back. Clutter dies because detail lives behind the
 * zoom, not spread across the screen.
 *
 * HONEST STATES: LOCAL_PREF (presentation only),
 * RECORD_ONLY (planning record), LOCKED_GATE (owner gate,
 * disabled with reason), NOT_CONNECTED (labelled, never
 * faked). No control affects canonical data, taxonomy,
 * provenance, financial state, permissions or execution.
 * Execution stays DISABLED everywhere. */

export type ScreenControlKind = 'toggle' | 'selector';
export type ScreenControlState =
  | 'LOCAL_PREF' | 'RECORD_ONLY' | 'LOCKED_GATE' | 'NOT_CONNECTED';

export interface ScreenControl {
  id: string;
  kind: ScreenControlKind;
  label: string;
  detail: string;
  state: ScreenControlState;
  defaultOn?: boolean;
  options?: readonly string[];
  defaultOption?: string;
  gate?: string;
  /** Sound cue on tap (sound-engine.ts). */
  cue: 'click' | 'select' | 'toggle-on' | 'zoom-in';
  affectsCanonical: false;
}

export interface ScreenControlDeck {
  screenId: string;
  label: string;
  controls: ScreenControl[];
}

/* Curated topics per screen: [label, options?] — options make
 * a scrollable selector, no options make a one-tap toggle.
 * Suffix "!" = locked gate, "~" = not connected. */
type Topic = [string, string[]?] | [string, string[], '!' | '~'] | [string, undefined, '!' | '~'];
const VIEW = ['Clean', 'Detailed', 'Immersive'];
const DENSITY = ['Compact', 'Comfortable', 'Large'];
const SORT = ['Priority', 'Newest', 'A–Z'];
const RANGE = ['Today', '7 days', '30 days', 'All'];

const TOPICS: Record<string, Topic[]> = {
  globe: [['Map style', ['Flat', 'Globe', 'Satellite']], ['Layer filters', ['All', 'Crypto', 'Weather', 'Transit', 'Alerts']], ['Labels'], ['Day/night shading'], ['Camera markers'], ['Disaster alerts'], ['Auto-rotate'], ['Zoom focus on tap']],
  crypto: [['View', VIEW], ['Chain filter', ['All', 'Ethereum', 'Solana', 'Base', 'Polygon']], ['Price alerts'], ['Watchlist only'], ['Hide unconnected'], ['Charts'], ['DEX quote observe', undefined, '~'], ['Execute trades', undefined, '!']],
  earnings: [['View', VIEW], ['Category', ['All', 'Surveys', 'Cashback', 'Games', 'Tasks']], ['Walkthroughs'], ['Hide completed'], ['Daily goals'], ['XP badges'], ['Earnings proof only'], ['Auto-claim', undefined, '!']],
  bots: [['Bot order', ['Strict Top-to-Bottom', 'Priority XP', 'Manual Step']], ['Auto-pause on conflict'], ['Tribe filter', ['All', '12 Tribes', 'Angels', 'STAR']], ['Mission cards'], ['Activity sounds'], ['Runtime dispatch', undefined, '!'], ['Browser live fetch', undefined, '!'], ['Shadow observe']],
  wallet: [['View', VIEW], ['Chain', ['All', 'Ethereum', 'Solana', 'Base']], ['Watch-only mode'], ['Hide zero balances'], ['Price in USD'], ['Address book'], ['Send / swap', undefined, '!'], ['Connect wallet', undefined, '~']],
  opportunities: [['Sort', SORT], ['Stage filter', ['All', 'Discovered', 'Prepared', 'Gated']], ['Risk labels'], ['Hide gated'], ['Daily scan record'], ['Prepared only'], ['Execute opportunity', undefined, '!']],
  positions: [['View', VIEW], ['Asset filter', ['All', 'Crypto', 'Cash', 'Other']], ['Hide unavailable'], ['NO DATA honest labels'], ['Profit/loss sounds (measured only)'], ['Auto-refresh record'], ['Trade from here', undefined, '!']],
  encyclopedia: [['Family filter', ['All', '28 families', 'Majors', 'Types']], ['Search depth', ['Quick', 'Deep']], ['Unverified labels'], ['Dead-end gaps shown'], ['Bookmarks'], ['Reading mode', DENSITY]],
  security: [['Alert level', ['All', 'Critical', 'Warnings']], ['Angel oversight cards'], ['Owner lock status'], ['Session list'], ['Alert sounds'], ['Auto-lock'], ['Disable guardrails', undefined, '!']],
  settings: [['Theme preset', ['Starlight', 'Electric Blue', 'Silver Pro', 'Emerald', 'Obsidian']], ['Card finish', ['Frosted Slate', 'Crisp Paper', 'Matte Graphite']], ['Sound engine'], ['Volume', ['Off', 'Low', 'Medium', 'High']], ['Compact density'], ['Declutter secondary screens'], ['Reduced motion'], ['Push notifications', undefined, '~']],
  'cockpit-status': [['View', VIEW], ['Connection cards'], ['Gateway status'], ['Sweep results'], ['Build identity'], ['Alert sounds'], ['Auto-refresh record']],
  knowledge: [['Sort', SORT], ['Source filter', ['All', 'Docs', 'Records', 'Research']], ['Provenance chips'], ['Bookmarks'], ['Reading density', DENSITY], ['Write access', undefined, '!']],
  'mission-tasks': [['Sort', SORT], ['Status filter', ['All', 'Next', 'Waiting owner', 'Gated', 'Done']], ['XP badges'], ['Milestone sounds'], ['Hide done'], ['Bot assignment labels']],
  'mission-projects': [['View', VIEW], ['Phase filter', ['All', '0–4', '5–8', '9–12']], ['Progress rings'], ['Roadmap order'], ['Save-at-90% reminder'], ['Archive project', undefined, '!']],
  'resource-tracker': [['Provider filter', ['All', 'Live', 'Configured', 'Not connected']], ['Free-first sort'], ['Quota labels'], ['Key stored ≠ connected labels'], ['Fallback routes'], ['Spend credits', undefined, '!']],
  'crypto-market': [['Range', RANGE], ['Sort', ['Market cap', 'Change', 'Volume']], ['Watchlist only'], ['Charts'], ['Price move sounds (measured only)'], ['Hide unconnected feeds'], ['Place order', undefined, '!']],
  'bot-profile': [['Bot selector', ['STAR', 'Tribe principal', 'Worker']], ['Rank badges'], ['Tribe role cards'], ['Mission history record'], ['XP progress ring'], ['Voice briefings'], ['Promote bot', undefined, '!']],
  operations: [['View', VIEW], ['Queue filter', ['All', 'Build', 'Verify', 'Save']], ['Auto-pause on conflict'], ['Log density', DENSITY], ['Alert sounds'], ['Force push', undefined, '!']],
  'accounts-finance': [['Account filter', ['All', 'jaybeee709', 'Danieljrich169', 'Other emails']], ['Duplicate accounts separate'], ['Balance labels honest'], ['Bill reminders'], ['Move money', undefined, '!'], ['Link bank', undefined, '~']],
  'web-bot-work': [['Queue sort', SORT], ['Shadow observe only'], ['WOULD_ALLOW records'], ['Approve recording'], ['Live fetch', undefined, '!'], ['Sign-in by bots', undefined, '!']],
  'data-analytics': [['Range', RANGE], ['Chart style', ['Bars', 'Lines', 'Rings']], ['Measured only labels'], ['Export record'], ['Compare periods'], ['Invent missing data', undefined, '!']],
  'crypto-workspaces': [['Workspace filter', ['All', '58 workspaces', 'DEX58']], ['View', VIEW], ['Gated legs labelled'], ['Flips applied 0'], ['Zoom focus on tap'], ['Flip DEX leg', undefined, '!']],
  'money-radar': [['Scan range', RANGE], ['Signal filter', ['All', 'Strong', 'Watch']], ['Baseline labels'], ['Alert sounds'], ['Feeds not connected labels'], ['Auto-trade signals', undefined, '!']],
  'opportunity-dashboard': [['View', VIEW], ['Stage filter', ['All', 'Prepared', 'Gated']], ['Costs UNKNOWN labels'], ['No return figures'], ['Risk cards'], ['Execute', undefined, '!']],
  gtadwiy: [['Free-roam mode', ['Explore', 'Missions', 'Checkpoints']], ['Immersive sounds'], ['Zoom focus on tap'], ['Checkpoint markers'], ['Interiors', undefined, '~'], ['Win/lose sounds (measured only)']],
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const SCREEN_CONTROL_DECKS: ScreenControlDeck[] = Object.entries(TOPICS)
  .map(([screenId, topics]) => ({
    screenId,
    label: screenId,
    controls: topics.map(([label, options, flag]): ScreenControl => {
      const state: ScreenControlState = flag === '!' ? 'LOCKED_GATE'
        : flag === '~' ? 'NOT_CONNECTED' : 'LOCAL_PREF';
      return {
        id: `${screenId}.${slug(label)}`,
        kind: options ? 'selector' : 'toggle',
        label,
        detail: state === 'LOCKED_GATE'
          ? 'Owner gate — locked until Daniel rules.'
          : state === 'NOT_CONNECTED'
            ? 'Not connected yet — labelled honestly, never faked.'
            : options ? 'One tap picks from the list. Tap again to zoom focus.'
              : 'One tap on/off. Tap the row to zoom focus.',
        state,
        defaultOn: options ? undefined : state === 'LOCAL_PREF',
        options,
        defaultOption: options?.[0],
        gate: state === 'LOCAL_PREF' ? undefined
          : state === 'LOCKED_GATE' ? 'Reserved gate: needs Daniel specific yes.'
            : 'Capability not wired in this build.',
        cue: options ? 'select' : 'toggle-on',
        affectsCanonical: false,
      };
    }),
  }));

export const SCREEN_CONTROL_COUNTS = {
  screens: SCREEN_CONTROL_DECKS.length,
  controls: SCREEN_CONTROL_DECKS.reduce((n, d) => n + d.controls.length, 0),
  toggles: SCREEN_CONTROL_DECKS.flatMap((d) => d.controls).filter((c) => c.kind === 'toggle').length,
  selectors: SCREEN_CONTROL_DECKS.flatMap((d) => d.controls).filter((c) => c.kind === 'selector').length,
  locked: SCREEN_CONTROL_DECKS.flatMap((d) => d.controls).filter((c) => c.state === 'LOCKED_GATE').length,
  notConnected: SCREEN_CONTROL_DECKS.flatMap((d) => d.controls).filter((c) => c.state === 'NOT_CONNECTED').length,
};

/* Screens whose deck is adopted ON the screen itself via
 * ScreenControlDeckStrip (Lane 1 controls-into-screens).
 * Settings remains the every-screen host; every other screen
 * stays DECK_READY (hosted in Settings only) until its own
 * on-screen pass. ON_SCREEN_ADOPTED is a code fact, never a
 * rendered/verified claim — VERIFIED_CLEAN still needs the
 * owner's 360px preview check. Route ids are unchanged. */
export const ON_SCREEN_CONTROL_SCREEN_IDS = [
  'cockpit-status', 'knowledge', 'mission-tasks',
  'mission-projects', 'resource-tracker', 'crypto-market',
  'bot-profile', 'operations', 'accounts-finance',
  'web-bot-work', 'data-analytics',
] as const;

export const screenControlDeckFor = (
  screenId: string,
): ScreenControlDeck | undefined =>
  SCREEN_CONTROL_DECKS.find((d) => d.screenId === screenId);

export function screenControlsProblems(): string[] {
  const problems: string[] = [];
  if (SCREEN_CONTROL_DECKS.length !== 25) {
    problems.push(`screens ${SCREEN_CONTROL_DECKS.length} != 25`);
  }
  const ids = new Set<string>();
  for (const deck of SCREEN_CONTROL_DECKS) {
    if (deck.controls.length < 5) problems.push(`${deck.screenId} deck too thin`);
    if (!deck.controls.some((c) => c.kind === 'toggle')) problems.push(`${deck.screenId} no toggle`);
    if (!deck.controls.some((c) => c.kind === 'selector')) problems.push(`${deck.screenId} no selector`);
    for (const c of deck.controls) {
      if (ids.has(c.id)) problems.push(`duplicate ${c.id}`);
      ids.add(c.id);
      if (c.affectsCanonical !== false) problems.push(`${c.id} affects canonical`);
      if (c.kind === 'selector' && (!c.options || c.options.length < 2)) problems.push(`${c.id} selector options`);
      if (c.state !== 'LOCAL_PREF' && !c.gate) problems.push(`${c.id} missing gate reason`);
      if (c.state === 'LOCKED_GATE' && c.defaultOn) problems.push(`${c.id} locked but on`);
    }
  }
  const onScreen = new Set<string>(ON_SCREEN_CONTROL_SCREEN_IDS);
  if (onScreen.size !== ON_SCREEN_CONTROL_SCREEN_IDS.length) {
    problems.push('on-screen deck ids duplicated');
  }
  for (const id of ON_SCREEN_CONTROL_SCREEN_IDS) {
    if (!screenControlDeckFor(id)) problems.push(`${id} on-screen but no deck`);
    if ((id as string) === 'settings') problems.push('settings is the host, not on-screen adopted');
  }
  return problems;
}

/* Globe / Living World depth (Track 2, Daniel spec 2026-12-12).
 *
 * Pure recorded-state model behind the full-screen Globe shell:
 * expandable info bubbles, edge-tab badges, focus summary, layer
 * rows, themed-room summaries and panel auto-collapse. Every
 * value here is derived ONLY from inputs the caller measured or
 * recorded — unmeasured inputs stay UNKNOWN / NO_DATA / null,
 * never a fabricated zero, pin, task or live claim.
 *
 * Colour law (owner): RED only for an alert that is CONFIRMED
 * and ACTIVE. The Angel lifecycle is DETECTED -> VERIFYING ->
 * CONFIRMED -> ACTIVE -> MITIGATING -> RESOLVED, so ACTIVE is
 * reachable only through CONFIRMED; when a recorded history is
 * present it must actually contain that CONFIRMED step, or the
 * record is flagged INCONSISTENT and never paints red.
 * CONFIRMED-but-not-active is amber. Absence is never green.
 * Execution stays DISABLED; bots prepare, Daniel signs. */
import { THEMED_WORKSPACES, staffWorkspace } from './living-workspaces';
import type { AssignmentMap } from './principal-assignments';

export type RealityLabel =
  | 'VERIFIED_REAL' | 'RECORDED' | 'ESTIMATED' | 'SIMULATION'
  | 'UNKNOWN' | 'NO_DATA' | 'NOT_CONNECTED';

export type AlertTone = 'red' | 'amber' | 'neutral';

export interface AlertLike {
  state: string;
  severity?: string;
  history?: { to: string }[] | null;
}

export interface AlertToneResult {
  tone: AlertTone;
  /** True only when CONFIRMED (lifecycle + recorded history) and ACTIVE. */
  red: boolean;
  confirmed: boolean;
  active: boolean;
  /** Recorded history contradicts the claimed state. */
  inconsistent: boolean;
  label: string;
}

export function alertTone(alert: AlertLike): AlertToneResult {
  const active = alert.state === 'ACTIVE';
  const history = Array.isArray(alert.history) ? alert.history : null;
  const historyConfirmed = history === null
    ? null
    : history.some((h) => h && h.to === 'CONFIRMED');
  // A history that exists but never passed CONFIRMED cannot
  // support an ACTIVE claim — flag it, never paint it red.
  const inconsistent = active && historyConfirmed === false;
  const confirmed = alert.state === 'CONFIRMED' || (active && !inconsistent);
  const red = active && confirmed && !inconsistent;
  if (red) return { tone: 'red', red, confirmed, active, inconsistent, label: 'CONFIRMED + ACTIVE' };
  if (inconsistent)
    return { tone: 'amber', red, confirmed: false, active, inconsistent, label: 'ACTIVE CLAIMED · NO CONFIRMED STEP RECORDED — INCONSISTENT_RECORD' };
  if (alert.state === 'CONFIRMED')
    return { tone: 'amber', red, confirmed, active, inconsistent, label: 'CONFIRMED · NOT ACTIVE' };
  return { tone: 'neutral', red, confirmed, active, inconsistent, label: alert.state || 'UNKNOWN' };
}

export function isRedAlert(alert: AlertLike): boolean {
  return alertTone(alert).red;
}

export interface AlertCounts {
  total: number;
  red: number;
  confirmedNotActive: number;
  inconsistent: number;
}

export function countAlerts(alerts: readonly AlertLike[]): AlertCounts {
  const counts: AlertCounts = { total: alerts.length, red: 0, confirmedNotActive: 0, inconsistent: 0 };
  for (const a of alerts) {
    const t = alertTone(a);
    if (t.red) counts.red += 1;
    else if (a.state === 'CONFIRMED') counts.confirmedNotActive += 1;
    if (t.inconsistent) counts.inconsistent += 1;
  }
  return counts;
}

/* ---- Edge-tab badges ---------------------------------------------
 * A badge exists only for a measured/recorded count. A null input
 * means unmeasured: no badge, never a fake 0. A measured 0 from a
 * real recorded list may show where it is informative (alerts). */
export type GlobeEdgeTabId =
  | 'layers' | 'intelligence' | 'earnings' | 'bots' | 'alerts'
  | 'sources' | 'filters' | 'views' | 'analytics' | 'missions'
  | 'infrastructure' | 'globex';

export interface EdgeBadge { text: string; tone: AlertTone | 'cyan' | 'violet' }

export function edgeBadges(input: {
  activeLayerCount: number;
  alertCounts: AlertCounts;
  activityCount: number;
  /** null = provenance not measured this session. */
  provenanceCount: number | null;
  focusRecorded: boolean;
  /** Measured RPC federation counts, lifted from the
   *  Infrastructure panel after Daniel opens it. Absent/null =
   *  UNMEASURED: no badge, never a fake 0 LIVE. */
  infraMeasured?: { live: number; unreachable: number; mismatch: number; measured: number } | null;
}): Record<GlobeEdgeTabId, EdgeBadge | null> {
  const a = input.alertCounts;
  return {
    layers: { text: `${input.activeLayerCount} ON`, tone: 'cyan' },
    intelligence: input.focusRecorded ? { text: 'FOCUS', tone: 'cyan' } : null,
    earnings: null, // no recorded earnings locations — NO_DATA, no badge invented
    bots: input.activityCount > 0 ? { text: `${input.activityCount}`, tone: 'violet' } : null,
    alerts: a.red > 0
      ? { text: `${a.red} ACTIVE`, tone: 'red' }
      : a.confirmedNotActive > 0 || a.inconsistent > 0
        ? { text: `${a.confirmedNotActive + a.inconsistent}`, tone: 'amber' }
        : null,
    sources: input.provenanceCount !== null && input.provenanceCount > 0
      ? { text: `${input.provenanceCount}`, tone: 'cyan' }
      : null,
    filters: null,
    views: null,
    analytics: null,
    missions: null, // recorded missions live in Bot Operations; no count claimed here
    globex: { text: '12 LAYERS', tone: 'cyan' }, // recorded contract registry count, not live data
    // Infrastructure: badge only from a measured gateway read.
    // Amber when any probed endpoint was UNREACHABLE/mismatched;
    // red stays reserved for CONFIRMED + ACTIVE alerts.
    infrastructure: !input.infraMeasured
      ? null
      : input.infraMeasured.measured === 0
        ? { text: 'UNMEASURED', tone: 'amber' }
        : {
            text: `${input.infraMeasured.live}/${input.infraMeasured.measured} LIVE`,
            tone: input.infraMeasured.unreachable > 0 || input.infraMeasured.mismatch > 0 ? 'amber' : 'cyan',
          },
  };
}

/* ---- Expandable info bubbles --------------------------------------
 * Each bubble carries its reality label and the recorded lines
 * behind it, so expanding a bubble shows WHY it says what it
 * says. Nothing here upgrades demo/absence into live data. */
export interface GlobeBubble {
  id: 'view' | 'layers' | 'focus' | 'star' | 'execution';
  text: string;
  detail: string[];
  reality: RealityLabel;
  tone: AlertTone | 'cyan' | 'violet';
}

export function bubbleModel(input: {
  level: string;
  zoom: number;
  baseLabel: string;
  activeLayerCount: number;
  focusedLayerLabel: string;
  focusLabel: string | null;
  nearbyStopCount: number;
  nearbyPoiCount: number;
  areaAlertCounts: AlertCounts;
  /** null = gateway check not finished yet. */
  starConfigured: boolean | null;
}): GlobeBubble[] {
  const focus = input.focusLabel;
  return [
    {
      id: 'view',
      text: `${input.level} · z${input.zoom.toFixed(1)} · ${input.baseLabel}`,
      detail: [
        `Zoom level measured by the map engine: ${input.level} at z${input.zoom.toFixed(1)}`,
        `Base imagery: ${input.baseLabel} (keyless chain)`,
        'Drag pans anywhere; scroll / pinch / double-tap zooms anywhere',
      ],
      reality: 'VERIFIED_REAL',
      tone: 'cyan',
    },
    {
      id: 'layers',
      text: `${input.activeLayerCount} LAYER${input.activeLayerCount === 1 ? '' : 'S'} ON · ${input.focusedLayerLabel}`,
      detail: [
        `Focused layer: ${input.focusedLayerLabel}`,
        'Layer state is this session\u2019s recorded toggle state',
        'A layer pins only records with a verified location — empty layers place no pins',
      ],
      reality: 'RECORDED',
      tone: 'cyan',
    },
    {
      id: 'focus',
      text: focus ? `FOCUS: ${focus}` : 'TAP ANYWHERE — WHAT\u2019S HERE?',
      detail: focus
        ? [
            `Nearby within 1 km (measured haversine): ${input.nearbyStopCount} transit stop(s) · ${input.nearbyPoiCount} place(s)`,
            input.areaAlertCounts.total > 0
              ? `Recorded alerts naming this area: ${input.areaAlertCounts.total} (${input.areaAlertCounts.red} confirmed+active)`
              : 'No recorded alert names this area — absence is NO_DATA, never green',
          ]
        : ['NO_FOCUS_RECORDED — tap the map or pick a marker to focus a place'],
      reality: focus ? 'RECORDED' : 'NO_DATA',
      tone: input.areaAlertCounts.red > 0 ? 'red' : 'cyan',
    },
    {
      id: 'star',
      text: input.starConfigured === null
        ? 'STAR: CHECKING GATEWAY…'
        : input.starConfigured
          ? 'STAR: CONNECTED VIA GATEWAY'
          : 'STAR: DEMO / NOT_CONNECTED',
      detail: [
        input.starConfigured === null
          ? 'Gateway status read in flight — no connectivity claimed yet'
          : input.starConfigured
            ? 'Measured gateway.status: STAR key configured server-side'
            : 'Measured gateway.status: no STAR key — demo replies only, labelled as such',
      ],
      reality: input.starConfigured === null ? 'UNKNOWN' : input.starConfigured ? 'VERIFIED_REAL' : 'NOT_CONNECTED',
      tone: 'violet',
    },
    {
      id: 'execution',
      text: 'EXECUTION DISABLED · READ-ONLY OBSERVATION',
      detail: [
        'Bots discover, rank, explain and prepare to PREPARED',
        'Daniel approves each action and signs in his own wallet',
        'No trade, transfer or signature is ever executed from the Globe',
      ],
      reality: 'RECORDED',
      tone: 'violet',
    },
  ];
}

/* ---- Focus summary ------------------------------------------------ */
export interface FocusSummary {
  recorded: boolean;
  headline: string;
  lines: string[];
  reality: RealityLabel;
  tone: AlertTone | 'cyan';
}

export function focusSummary(input: {
  focusLabel: string | null;
  lat: number | null;
  lon: number | null;
  nearbyStopCount: number;
  nearbyPoiCount: number;
  areaAlertCounts: AlertCounts;
}): FocusSummary {
  if (!input.focusLabel) {
    return {
      recorded: false,
      headline: 'NO_FOCUS_RECORDED',
      lines: ['Tap anywhere on the map — “What\u2019s here?” answers from recorded layers only.'],
      reality: 'NO_DATA',
      tone: 'cyan',
    };
  }
  const lines: string[] = [];
  if (input.lat !== null && input.lon !== null)
    lines.push(`${input.lat.toFixed(5)}, ${input.lon.toFixed(5)} · recorded focus point`);
  lines.push(`Within 1 km (measured): ${input.nearbyStopCount} transit stop(s) · ${input.nearbyPoiCount} place(s)`);
  const a = input.areaAlertCounts;
  lines.push(a.total === 0
    ? 'Area alerts: NO_DATA — no recorded alert names this area'
    : `Area alerts recorded: ${a.total} · ${a.red} confirmed+active · ${a.confirmedNotActive} confirmed-not-active${a.inconsistent ? ` · ${a.inconsistent} inconsistent record(s)` : ''}`);
  return {
    recorded: true,
    headline: input.focusLabel,
    lines,
    reality: 'RECORDED',
    tone: a.red > 0 ? 'red' : a.confirmedNotActive > 0 || a.inconsistent > 0 ? 'amber' : 'cyan',
  };
}

/* ---- Layer rows --------------------------------------------------- */
export interface LayerRow {
  id: string;
  label: string;
  state: 'FOCUSED' | 'ON' | 'OFF';
  statusText: string;
  reality: RealityLabel;
}

export function layerRows(
  layers: readonly { id: string; label: string; statusText: string }[],
  activeIds: readonly string[],
  focusedId: string,
): LayerRow[] {
  return layers.map((l) => ({
    id: l.id,
    label: l.label,
    state: l.id === focusedId ? 'FOCUSED' : activeIds.includes(l.id) ? 'ON' : 'OFF',
    statusText: l.statusText,
    // Catalog status text is a recorded contract, not a live feed.
    reality: 'RECORDED',
  }));
}

/* ---- Themed-room summaries -----------------------------------------
 * Holder/task come from recorded owner assignments only; an
 * unassigned room says UNASSIGNED POOL and NO_TASK_RECORDED.
 * Scene dressing stays visual identity, never claimed activity. */
export interface RoomSummary {
  id: string;
  label: string;
  icon: string;
  accent: string;
  role: string;
  routeTab: string;
  holder: string;
  taskLabel: string;
  presenceState: string;
  presenceBasis: string;
  reality: RealityLabel;
}

export function roomSummaries(
  assignments: AssignmentMap,
  opts: { confirmedActiveAlert?: boolean } = {},
): RoomSummary[] {
  return THEMED_WORKSPACES.map((ws) => {
    const staffing = staffWorkspace(ws, assignments, {
      confirmedActiveAlert: opts.confirmedActiveAlert === true,
    });
    return {
      id: ws.id,
      label: ws.label,
      icon: ws.icon,
      accent: ws.accent,
      role: ws.role,
      routeTab: ws.routeTab,
      holder: staffing.holder,
      taskLabel: staffing.recordedTask ?? 'NO_TASK_RECORDED',
      presenceState: staffing.presence.state,
      presenceBasis: staffing.presence.basis,
      reality: staffing.recordedTask ? 'RECORDED' : 'NO_DATA',
    };
  });
}

/* ---- Panel auto-collapse -------------------------------------------
 * Edge panels auto-collapse after idle time so the map returns to
 * full screen; a pinned panel never auto-collapses, and any
 * interaction resets the idle clock. Pure decision, timer in UI. */
export const AUTO_COLLAPSE_MS = 45_000;

export function shouldAutoCollapse(input: {
  open: boolean;
  pinned: boolean;
  openedAt: number;
  lastInteractAt: number;
  now: number;
  idleMs?: number;
}): boolean {
  if (!input.open || input.pinned) return false;
  const idleMs = input.idleMs ?? AUTO_COLLAPSE_MS;
  const since = Math.max(input.openedAt, input.lastInteractAt);
  return input.now - since >= idleMs;
}

/* ---- Explore selector ----------------------------------------------
 * Daniel's Explore direction: at a recorded focus the selector
 * offers TRAFFIC / BUSINESS / CITY / TOWN, then LIVE CAM / PICS
 * media selectors, plus the all-countries transportation-routes
 * selector (driving/walking/boat/flight/rail/transit/drone).
 * Honesty contract: a mode is RECORDED only when measured
 * records back it; live traffic flow, routing lines and photo
 * media have no connected provider, so they read NOT_CONNECTED
 * — never a drawn route, pin or feed invented to fill the mode.
 * No focus recorded: every mode reads NO_FOCUS_RECORDED. */
export type ExploreModeId = 'traffic' | 'business' | 'city' | 'town' | 'live-cam' | 'pics';
export type ExploreState = 'RECORDED' | 'NO_DATA' | 'NOT_CONNECTED' | 'NO_FOCUS_RECORDED';

export interface ExploreMode {
  id: ExploreModeId;
  label: string;
  icon: string;
  state: ExploreState;
  basis: string;
  routeTab: string;
}

export interface TransportRoute {
  id: string;
  label: string;
  icon: string;
  /** Routing provider state — NOT_CONNECTED until one connects. */
  state: 'NOT_CONNECTED' | 'RECORDED_STOPS_ONLY';
  basis: string;
}

export const TRANSPORT_ROUTES: readonly { id: string; label: string; icon: string }[] = [
  { id: 'driving', label: 'Driving', icon: '🚗' },
  { id: 'walking', label: 'Walking', icon: '🚶' },
  { id: 'boat', label: 'Boat / Ferry', icon: '⛴' },
  { id: 'flight', label: 'Flight', icon: '✈' },
  { id: 'rail', label: 'Rail', icon: '🚆' },
  { id: 'transit', label: 'Transit', icon: '🚌' },
  { id: 'drone', label: 'Drone', icon: '🛸' },
];

const DEEP_LEVELS = new Set(['City', 'District', 'Street', 'Building', 'Location']);

export function exploreSelector(input: {
  focusLabel: string | null;
  level: string;
  zoom: number;
  nearbyStopCount: number;
  nearbyPoiCount: number;
  /** null = camera layer never queried this session (unmeasured). */
  cameraCount: number | null;
}): { modes: ExploreMode[]; routes: TransportRoute[]; focusRecorded: boolean } {
  const focus = input.focusLabel;
  const noFocus = (id: ExploreModeId, label: string, icon: string, routeTab: string): ExploreMode => ({
    id, label, icon, routeTab, state: 'NO_FOCUS_RECORDED',
    basis: 'Tap the map or pick a marker first — Explore answers from a recorded focus only.',
  });
  const deep = DEEP_LEVELS.has(input.level);
  const modes: ExploreMode[] = !focus
    ? [
        noFocus('traffic', 'Traffic', '🚦', 'intelligence'),
        noFocus('business', 'Business', '🏪', 'intelligence'),
        noFocus('city', 'City', '🏙', 'intelligence'),
        noFocus('town', 'Town', '🏘', 'intelligence'),
        noFocus('live-cam', 'Live Cam', '📷', 'sources'),
        noFocus('pics', 'Pics', '🖼', 'sources'),
      ]
    : [
        {
          id: 'traffic', label: 'Traffic', icon: '🚦', routeTab: 'intelligence',
          state: input.nearbyStopCount > 0 ? 'RECORDED' : 'NO_DATA',
          basis: input.nearbyStopCount > 0
            ? `${input.nearbyStopCount} transit stop(s) recorded within 1 km of ${focus}. Live traffic flow: NOT_CONNECTED — no flow provider, nothing drawn.`
            : `No transit stops recorded within 1 km of ${focus} yet. Live traffic flow: NOT_CONNECTED.`,
        },
        {
          id: 'business', label: 'Business', icon: '🏪', routeTab: 'intelligence',
          state: input.nearbyPoiCount > 0 ? 'RECORDED' : 'NO_DATA',
          basis: input.nearbyPoiCount > 0
            ? `${input.nearbyPoiCount} place(s) recorded within 1 km of ${focus} (queried POI records only).`
            : `No places recorded within 1 km of ${focus} yet — query places from Intelligence; absence places no pins.`,
        },
        {
          id: 'city', label: 'City', icon: '🏙', routeTab: 'intelligence',
          state: deep ? 'RECORDED' : 'NO_DATA',
          basis: deep
            ? `Focus ${focus} at ${input.level} level (z${input.zoom.toFixed(1)}) — city-scale recorded layers apply.`
            : `Zoom to City level or deeper (now ${input.level}, z${input.zoom.toFixed(1)}) for city-scale Explore.`,
        },
        {
          id: 'town', label: 'Town', icon: '🏘', routeTab: 'intelligence',
          state: deep ? 'RECORDED' : 'NO_DATA',
          basis: deep
            ? `Focus ${focus} at ${input.level} level — town-scale recorded layers apply; unrecorded towns are never named.`
            : `Zoom to City level or deeper (now ${input.level}, z${input.zoom.toFixed(1)}) for town-scale Explore.`,
        },
        {
          id: 'live-cam', label: 'Live Cam', icon: '📷', routeTab: 'sources',
          state: input.cameraCount === null ? 'NOT_CONNECTED'
            : input.cameraCount > 0 ? 'RECORDED' : 'NO_DATA',
          basis: input.cameraCount === null
            ? 'No measured camera read this session — UNMEASURED, no feed claimed. Query from Data Sources.'
            : input.cameraCount > 0
              ? `${input.cameraCount} camera record(s) queried this session; a feed shows only from its recorded source.`
              : 'Camera layer queried: no camera records returned — NO_DATA, no feed invented.',
        },
        {
          id: 'pics', label: 'Pics', icon: '🖼', routeTab: 'sources',
          state: 'NOT_CONNECTED',
          basis: 'No lawful photo-media provider connected for this area yet — NOT_CONNECTED, no stock imagery passed off as this place.',
        },
      ];
  const routes: TransportRoute[] = TRANSPORT_ROUTES.map((r) => r.id === 'transit' && focus && input.nearbyStopCount > 0
    ? {
        ...r, state: 'RECORDED_STOPS_ONLY' as const,
        basis: `${input.nearbyStopCount} recorded stop(s) near the focus; route lines NOT_CONNECTED until a routing provider connects.`,
      }
    : {
        ...r, state: 'NOT_CONNECTED' as const,
        basis: 'Routing provider NOT_CONNECTED — the mode is kept as travel context; no route line is drawn.',
      });
  return { modes, routes, focusRecorded: focus !== null };
}

/* ---- Federation / acquisition drawer rows --------------------------
 * Recorded catalog state only: counts the caller read from the
 * sovereign-federation / data-acquisition registries, plus the
 * measured Infrastructure probe when Daniel has opened it.
 * null = unmeasured: the row says UNMEASURED, never 0. Catalog
 * counts are RECORDED, not live health; no single score. */
export interface FederationRow {
  id: string;
  label: string;
  state: string;
  basis: string;
  reality: RealityLabel;
  routeTab: string;
}

export function federationRows(input: {
  sovereign: { categories: number; withWiredTry: number; emergencyOnly: number } | null;
  acquisition: {
    domains: number; p0: number; p1: number; p2: number; p3: number;
    vaultConfigured: number; vaultRejected: number; vaultPlanned: number; vaultUnknown: number;
  } | null;
  infraMeasured: { live: number; unreachable: number; mismatch: number; measured: number } | null;
}): FederationRow[] {
  const s = input.sovereign;
  const a = input.acquisition;
  const infra = input.infraMeasured;
  return [
    {
      id: 'sovereign', label: 'Sovereign Data Federation', routeTab: 'infrastructure',
      state: s ? `${s.withWiredTry}/${s.categories} WIRED FIRST-TRY` : 'UNMEASURED',
      basis: s
        ? `${s.emergencyOnly} categor${s.emergencyOnly === 1 ? 'y terminates' : 'ies terminate'} at recorded/UNKNOWN emergency — honest NO_DATA, never invented. Catalog state, not live health.`
        : 'Federation catalog not read this session — UNMEASURED, no count claimed.',
      reality: s ? 'RECORDED' : 'UNKNOWN',
    },
    {
      id: 'acquisition', label: 'Lawful Data Acquisition', routeTab: 'sources',
      state: a ? `P0 ${a.p0} · P1 ${a.p1} · P2 ${a.p2} · P3 ${a.p3}` : 'UNMEASURED',
      basis: a
        ? `${a.domains} domains queued by lawful priority; vault key NAMES only — ${a.vaultConfigured} CONFIGURED, ${a.vaultRejected} REJECTED, ${a.vaultPlanned} PLANNED, ${a.vaultUnknown} UNKNOWN presence. No secret value ever shown.`
        : 'Acquisition queue not read this session — UNMEASURED, no count claimed.',
      reality: a ? 'RECORDED' : 'UNKNOWN',
    },
    {
      id: 'rpc-probe', label: 'RPC Federation Probe', routeTab: 'infrastructure',
      state: !infra ? 'UNMEASURED'
        : infra.measured === 0 ? 'NO_DATA'
          : `${infra.live}/${infra.measured} LIVE`,
      basis: !infra
        ? 'Gateway probe runs only when Daniel opens Infrastructure — no probe on load, health UNMEASURED.'
        : infra.measured === 0
          ? 'Gateway rpc.federation could not be read — NO_DATA; recorded federation stands, no health invented.'
          : `Measured gateway read: ${infra.unreachable} unreachable · ${infra.mismatch} mismatched. Amber only — red stays CONFIRMED + ACTIVE alerts.`,
      reality: !infra ? 'UNKNOWN' : infra.measured === 0 ? 'NO_DATA' : 'VERIFIED_REAL',
    },
  ];
}

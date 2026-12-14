/* Globe Explore selector — single home in packages/knowledge-data
 * (shared web + Expo mobile/tablet), moved verbatim from
 * src/globe-living-depth.ts 2026-12-14 (Lane 5 parity).
 * src/globe-living-depth.ts re-exports this module. */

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

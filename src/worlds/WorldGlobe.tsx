/* World Globe — barrel (v262 split).
 *
 * WorldGlobe.tsx was 244,455 bytes — too large for the other chat's tools
 * (reads truncated, saves never persisted). It is now modules, each
 * readable on its own:
 *   WorldGlobe-data.ts             types, layer system, record types, geo helpers
 *   WorldGlobe-streams-data.ts     LIVE_STREAMS + TWITCH_CHANNELS catalogs
 *   WorldGlobe-camera-data.ts      camera source registry
 *   useGlobeView.ts                map-view selector + Appearance bridge
 *   useGlobeTransit.ts             Transitland stops + departures
 *   useGlobePoi.ts                 Nominatim businesses
 *   useGlobeFlights.ts             adsb.lol aircraft
 *   useGlobeWeather.ts             Met Norway weather
 *   useGlobeCameras.ts             camera state + query assembly
 *   WorldGlobe-camera-sources-1.ts NYCDOT / Caltrans / Windy / GDOT / TfL / FL511
 *   WorldGlobe-camera-sources-2.ts ArcGIS + proxy + CARS fetchers, fetchFor dispatch
 *   useGlobeStreams.ts             YouTube streams + Twitch Helix status
 *   useGlobeQuakes.ts              USGS earthquakes
 *   useGlobeDisasters.ts           GDACS + NWS disasters
 *   useGlobePlace.ts               GO TO PLACE + "What's here?"
 *   WorldGlobe-context.ts          the { ctx } type every panel receives
 *   GlobeHeader.tsx                header bar
 *   GlobeMapColumnHead.tsx         map header + status chips
 *   GlobeMapViewBar.tsx            MAP VIEW bar + tilt + coverage bars
 *   GlobeMapContainer.tsx          map engine + overlays + bottom sheet + sphere
 *   GlobeLayerPanels-1.tsx         chips, crypto notice, POI/flights/cameras panels
 *   GlobeLayerPanels-2.tsx         streams, quakes, disasters, time/cinematic, transit panels
 *   GlobeSidebar-1.tsx             status, provider contracts, GO TO PLACE cards
 *   GlobePlaceIntel.tsx            Place Intelligence card
 *   GlobeSidebar-2.tsx             weather, provenance, coverage, health, activity cards
 *   GlobeInfrastructurePanel.tsx   Infrastructure layer panel (RPC federation + acquisition)
 *   WorldGlobe-core.tsx            the component + JSX shell
 * Existing importers keep importing from './WorldGlobe' — the public API
 * (WorldGlobe + WorldGlobeProps) is unchanged.
 */
export { WorldGlobe } from './WorldGlobe-core';
export type { WorldGlobeProps } from './WorldGlobe-data';

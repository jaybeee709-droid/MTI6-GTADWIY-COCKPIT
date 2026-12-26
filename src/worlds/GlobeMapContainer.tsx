/* World Globe — map engine + globe overlay + layer overlay + phone bottom sheet + Sphere lens. (split from WorldGlobe.tsx, v262).
 * Each panel takes { ctx }: { ctx: WorldGlobeCtx } and renders the same JSX
 * the component rendered inline. No behavior change. */
import { CryptoSphere } from './CryptoSphere';
import { WorldMapEngine } from './WorldMapEngine';
import { GlobeGpsPanel } from '../gps/GlobeGpsOverlay';
import { LIVE_STREAMS, TWITCH_CHANNELS } from './WorldGlobe-streams-data';
import type { WorldGlobeCtx } from './WorldGlobe-context';
import { GlobeCamerasPanel, GlobeCryptoNotice, GlobeFlightsPanel, GlobeLayerChips, GlobePoiPanel } from './GlobeLayerPanels-1';
import { GlobeCinematicPanel, GlobeDisastersPanel, GlobeQuakesPanel, GlobeStreamsPanel, GlobeTimeTravelPanel, GlobeTransitPanel } from './GlobeLayerPanels-2';
import { GlobeCryptoOverlay } from './GlobeCryptoOverlay';
import { WorldMapLayerStrip } from '../components/globe/WorldMapView';

export function GlobeMapContainer({ ctx }: { ctx: WorldGlobeCtx }) {
  const selectedStop = ctx.selectedStop;
  return (
    <>
      <div className="relative h-full w-full bg-[#050505]">
        <WorldMapEngine
          baseStyle={ctx.viewSel.base}
          terrain={ctx.viewSel.terrain}
          night={ctx.viewSel.night}
          simTime={ctx.viewSel.simTime}
          cinematic={ctx.viewSel.cinematic}
          tilt={ctx.viewSel.tilt}
          yaw={ctx.viewSel.yaw}
          onTiltChange={(t, y) => ctx.setViewSel({ tilt: t, yaw: y })}
          floorMode={ctx.floorMode}
          defaultMarkerColor={ctx.routeColor}
          markerPulse={ctx.markerPulse}
          markers={[...(ctx.transitOn ? ctx.transitStops : []), ...(ctx.viewSel.places ? ctx.poiMarkers : []), ...(ctx.viewSel.flights ? ctx.flightMarkers : []), ...(ctx.viewSel.cameras ? ctx.cameraMarkers : []), ...(ctx.viewSel.quakes ? ctx.quakeMarkers : []), ...(ctx.viewSel.disasters ? ctx.disasterMarkers : []), ...(ctx.viewSel.streams ? ctx.streamMarkers : []), ...(ctx.viewSel.streams ? ctx.twitchMarkers : []), ...(ctx.placeMarker ? [ctx.placeMarker] : []), ...(ctx.tappedPoint ? [ctx.tappedPoint] : [])]}
          focusPoint={ctx.mapFocus}
          links={ctx.focusLinks}
          ringMarkerId={ctx.focusPoint?.id}
          onMapTap={ctx.handleMapTap}
          onViewChange={ctx.handleViewChange}
          onStatusChange={ctx.setEngineStatus}
          onMarkerSelect={(m) => {
            // v228 — tapping a marker takes the camera from a
            // running cinematic tour.
            ctx.setTourActive(false);
            // v231 — a marker selection replaces a tap focus.
            ctx.setTappedPoint(null);
            if (m.id.startsWith('place-')) {
              ctx.setSelectedStop(null);
              ctx.setSelectedPoi(null);
              ctx.setSelectedFlight(null);
              ctx.setSelectedCamera(null);
              ctx.setSelectedQuake(null);
              ctx.setSelectedDisaster(null);
              ctx.setSelectedStream(null);
              ctx.setSelectedTwitch(null);
              return;
            }
            if (m.id.startsWith('poi-')) {
              ctx.setSelectedStop(null);
              ctx.setSelectedPoi(ctx.poiRecords[m.id] ?? null);
              ctx.setSelectedFlight(null);
              ctx.setSelectedCamera(null);
              ctx.setSelectedQuake(null);
              ctx.setSelectedDisaster(null);
              ctx.setSelectedStream(null);
              ctx.setSelectedTwitch(null);
              ctx.setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
              ctx.setDeparturesDay('TODAY');
              return;
            }
            if (m.id.startsWith('flt-')) {
              ctx.setSelectedStop(null);
              ctx.setSelectedPoi(null);
              ctx.setSelectedFlight(ctx.flightRecords[m.id] ?? null);
              ctx.setSelectedCamera(null);
              ctx.setSelectedQuake(null);
              ctx.setSelectedDisaster(null);
              ctx.setSelectedStream(null);
              ctx.setSelectedTwitch(null);
              ctx.setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
              ctx.setDeparturesDay('TODAY');
              return;
            }
            if (m.id.startsWith('cam-')) {
              ctx.setSelectedStop(null);
              ctx.setSelectedPoi(null);
              ctx.setSelectedFlight(null);
              ctx.setSelectedCamera(ctx.cameraRecords[m.id] ?? null);
              ctx.setSelectedQuake(null);
              ctx.setSelectedDisaster(null);
              ctx.setSelectedStream(null);
              ctx.setSelectedTwitch(null);
              ctx.setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
              ctx.setDeparturesDay('TODAY');
              return;
            }
            if (m.id.startsWith('quake-')) {
              ctx.setSelectedStop(null);
              ctx.setSelectedPoi(null);
              ctx.setSelectedFlight(null);
              ctx.setSelectedCamera(null);
              ctx.setSelectedQuake(ctx.quakeRecords[m.id] ?? null);
              ctx.setSelectedDisaster(null);
              ctx.setSelectedStream(null);
              ctx.setSelectedTwitch(null);
              ctx.setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
              ctx.setDeparturesDay('TODAY');
              return;
            }
            if (m.id.startsWith('dis-')) {
              ctx.setSelectedStop(null);
              ctx.setSelectedPoi(null);
              ctx.setSelectedFlight(null);
              ctx.setSelectedCamera(null);
              ctx.setSelectedQuake(null);
              ctx.setSelectedDisaster(ctx.disasterRecords[m.id] ?? null);
              ctx.setSelectedStream(null);
              ctx.setSelectedTwitch(null);
              ctx.setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
              ctx.setDeparturesDay('TODAY');
              return;
            }
            if (m.id.startsWith('stream-')) {
              ctx.setSelectedStop(null);
              ctx.setSelectedPoi(null);
              ctx.setSelectedFlight(null);
              ctx.setSelectedCamera(null);
              ctx.setSelectedQuake(null);
              ctx.setSelectedDisaster(null);
              ctx.setSelectedStream(LIVE_STREAMS.find((x) => x.id === m.id) ?? null);
              ctx.setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
              ctx.setDeparturesDay('TODAY');
              return;
            }
            if (m.id.startsWith('tw-')) {
              ctx.setSelectedStop(null);
              ctx.setSelectedPoi(null);
              ctx.setSelectedFlight(null);
              ctx.setSelectedCamera(null);
              ctx.setSelectedQuake(null);
              ctx.setSelectedDisaster(null);
              ctx.setSelectedStream(null);
              ctx.setSelectedTwitch(TWITCH_CHANNELS.find((x) => x.id === m.id) ?? null);
              ctx.setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
              ctx.setDeparturesDay('TODAY');
              return;
            }
            ctx.setSelectedStop(m);
            ctx.setSelectedPoi(null);
            ctx.setSelectedFlight(null);
            ctx.setSelectedCamera(null);
            ctx.setSelectedQuake(null);
            ctx.setSelectedDisaster(null);
              ctx.setSelectedStream(null);
              ctx.setSelectedTwitch(null);
            ctx.setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
            ctx.setDeparturesDay('TODAY');
          }}
        />
        {/* v223 — globe treatment overlay (Tron grid, holographic
            scanlines, data/network dots). The treatment comes from
            data-mti6-globe on the document element; this div is
            only the layer it paints on. */}
        <div className="mti6-globe-overlay" aria-hidden="true" />
        {/* Layer chips — 44px touch targets at every tier (the
            Phase 1 chips were ~18px and failed the rule). Phone:
            overlay, scrolls horizontally. Tablet/Desktop: overlay,
            wraps. Ultra-wide: the chips move to a LEFT RAIL
            (owner ruling R2). */}
        <div className="absolute top-[12.5rem] left-20 right-20 z-10 pointer-events-none flex flex-col gap-1.5 2xl:right-auto 2xl:bottom-2 2xl:w-48">
          <GlobeLayerChips ctx={ctx} />
          <GlobeGpsPanel />
          <GlobeCryptoNotice ctx={ctx} />
          <GlobePoiPanel ctx={ctx} />
          <GlobeFlightsPanel ctx={ctx} />
          <GlobeCamerasPanel ctx={ctx} />
          <GlobeStreamsPanel ctx={ctx} />
          <GlobeQuakesPanel ctx={ctx} />
          <GlobeDisastersPanel ctx={ctx} />
          <GlobeTimeTravelPanel ctx={ctx} />
          <GlobeCinematicPanel ctx={ctx} />
          <GlobeTransitPanel ctx={ctx} />
        </div>
        {/* Phone bottom sheet (Gemini transit concept adoption,
            2026-11-23): on phone widths the selected stop's
            departures present as a sheet over the map instead of
            the overlay block (which is md+ only). Same state, same
            query — presentation only. */}
        {ctx.transitOn && selectedStop && (
          <div className="absolute inset-x-2 bottom-2 z-20 rounded-xl border border-[#00B7FF]/50 bg-[#0b0b0b]/95 p-3 font-mono text-[11px] text-[#B8B8B8] md:hidden">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-white">Stop Departures</div>
                <div className="truncate">{selectedStop.label}</div>
                <div>
                  {selectedStop.lat.toFixed(5)}, {selectedStop.lon.toFixed(5)} · SOURCE:
                  TRANSITLAND
                </div>
              </div>
              <button
                type="button"
                aria-label="Close stop departures"
                onClick={() => ctx.setSelectedStop(null)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 text-white"
              >
                ×
              </button>
            </div>
            <div className="mt-2 flex gap-1.5">
              {(['TODAY', 'TOMORROW'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    ctx.setDeparturesDay(d);
                    if (ctx.departures.state !== 'idle') void ctx.queryDepartures(selectedStop, d);
                  }}
                  className={`flex h-11 flex-1 items-center justify-center rounded-lg border ${
                    ctx.departuresDay === d
                      ? 'border-[#00B7FF]/60 bg-[#00B7FF]/10 text-white'
                      : 'border-white/15 text-[#B8B8B8]'
                  }`}
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={() => void ctx.queryDepartures(selectedStop)}
                disabled={ctx.departures.state === 'loading'}
                className="flex h-11 flex-1 items-center justify-center rounded-lg border border-[#00B7FF]/60 font-semibold text-white disabled:opacity-50"
              >
                {ctx.departures.state === 'loading' ? 'QUERYING…' : 'DEPARTURES'}
              </button>
            </div>
            {ctx.departures.state !== 'idle' && (
              <div className="mt-2">
                <div>{ctx.departures.message}</div>
                {ctx.departures.rows.length > 0 && (
                  <ul className="mt-1 space-y-0.5">
                    {ctx.departures.rows.map((r, i) => (
                      <li key={i} className="flex justify-between gap-3">
                        <span className="truncate">{r.label}</span>
                        <span className="shrink-0 text-white">{r.time}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {ctx.departures.fetchedAt !== null && (
                  <div>
                    DATA POWERED BY TRANSITLAND · SCHEDULED FEED DATA · FETCHED{' '}
                    {new Date(ctx.departures.fetchedAt).toLocaleTimeString('en-US', {
                      hour12: false,
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {/* The Sphere lens overlays the map panel — the map stays
            home underneath; closing the lens returns to it. */}
        {ctx.sphereOpen && ctx.cryptoOn && (
          <CryptoSphere onClose={() => ctx.setSphereOpen(false)} />
        )}
        {/* Package 2: Crypto categories rail + workspace overlay
            sheet; Globe stays visible behind it (D6: no pins). */}
        <GlobeCryptoOverlay cryptoOn={ctx.cryptoOn} onOpenWorld={ctx.onSelectWorld} />
        <WorldMapLayerStrip />
      </div>
    </>
  );
}

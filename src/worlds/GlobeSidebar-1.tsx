/* World Globe — sidebar cards, set 1: status, provider contracts, GO TO PLACE. (split from WorldGlobe.tsx, v262).
 * Each panel takes { ctx }: { ctx: WorldGlobeCtx } and renders the same JSX
 * the component rendered inline. No behavior change. */
import { ALL_ADAPTERS } from '../provider-adapters';
import { MapPin } from 'lucide-react';
import { COMPASS_8, fmtLat, fmtLon } from './WorldGlobe-data';
import type { WorldGlobeCtx } from './WorldGlobe-context';

export function GlobeStatusCard({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      <div className="rounded-xl border border-[#00B7FF]/25 bg-[#101010] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#00B7FF]" />
            <h2 className="text-sm font-semibold">Map Position</h2>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#00B7FF]/15 text-[#00B7FF] border border-[#00B7FF]/40">
            {ctx.baseLabel}
          </span>
        </div>
        <div className="text-xs text-[#B8B8B8] space-y-1 font-mono">
          <div>CENTRE: {fmtLon(ctx.mapView.lon)} · {fmtLat(ctx.mapView.lat)}</div>
          <div>LEVEL: {ctx.mapView.level} · z{ctx.mapView.zoom.toFixed(1)}</div>
          <div>
            TILES: {ctx.engineStatus.tilesLoaded} loaded · {ctx.engineStatus.tilesFailed} failed (floor beneath)
            {ctx.engineStatus.overZoom
              ? ` · OVER-ZOOM ×${Math.pow(2, Math.max(0, Math.round(ctx.mapView.zoom) - ctx.engineStatus.nativeTileZoom))} (native z${ctx.engineStatus.nativeTileZoom})`
              : ''}
          </div>
          <div>
            TERRAIN:{' '}
            {ctx.engineStatus.terrain === 'HILLSHADE'
              ? `HILLSHADE — AWS Terrain Tiles · ${ctx.engineStatus.shadeTiles} shade tiles (native z15)`
              : ctx.engineStatus.terrain === 'LOADING'
                ? 'LOADING — AWS Terrain Tiles…'
                : ctx.engineStatus.terrain === 'FAILED'
                  ? 'FAILED — hillshade tiles did not load (base still shows)'
                  : 'OFF — turn on HILLSHADE in MAP VIEW'}
          </div>
          <div>
            NIGHT:{' '}
            {ctx.engineStatus.night
              ? ctx.viewSel.simTime === null
                ? 'ON — terminator from real UTC time (NOAA solar position, refreshed every 5 min)'
                : `ON — SIMULATED TIME — terminator computed for ${new Date(ctx.viewSel.simTime).toISOString().slice(0, 16).replace('T', ' ')} UTC`
              : 'OFF — turn on NIGHT in MAP VIEW'}
          </div>
          <div>
            SIM TIME:{' '}
            {ctx.viewSel.simTime === null
              ? 'LIVE — the terminator follows the real clock'
              : `SIMULATED — ${new Date(ctx.viewSel.simTime).toISOString().slice(0, 16).replace('T', ' ')} UTC (archive as of that time: ${ctx.archiveAsOf.asOf} of ${ctx.archiveAsOf.total} fetches)`}
          </div>
          <div>
            CINEMATIC:{' '}
            {ctx.engineStatus.cinematic
              ? ctx.tourActive
                ? 'ON — drift + smooth fly-to, TOUR RUNNING'
                : 'ON — slow drift + smooth fly-to (camera only)'
              : 'OFF — turn on CINEMATIC in MAP VIEW'}
          </div>
          <div>
            TILT:{' '}
            {ctx.viewSel.tilt === 0
              ? 'TOP-DOWN — straight down (0°)'
              : `${Math.round(ctx.viewSel.tilt)}° — drag rotates the view; set 0 to pan`}
          </div>
          <div>
            HEADING: {Math.round(ctx.viewSel.yaw)}° {COMPASS_8[Math.round(ctx.viewSel.yaw / 45) % 8]} — 0° is north up
          </div>
          <div>
            MARKERS PLACED: {(ctx.transitOn ? ctx.transitStops.length : 0) + (ctx.viewSel.places ? ctx.poiMarkers.length : 0) + (ctx.viewSel.flights ? ctx.flightMarkers.length : 0) + (ctx.viewSel.cameras ? ctx.cameraMarkers.length : 0) + (ctx.viewSel.quakes ? ctx.quakeMarkers.length : 0) + (ctx.viewSel.disasters ? ctx.disasterMarkers.length : 0) + (ctx.viewSel.streams ? ctx.streamMarkers.length + ctx.twitchMarkers.length : 0) + (ctx.placeMarker ? 1 : 0)}
            {' — only from one-shot query snapshots / the static stream catalogue'}
          </div>
        </div>
        <p className="text-xs text-[#B8B8B8]">
          Markers appear only for records with sourced locations: rows from
          one-shot queries you run (transit, places, flights, cameras,
          quakes, disasters — snapshots, not a live feed) and pins from the
          static stream catalogue. Layers never queried are UNMEASURED and
          place nothing; a failed query is NO_DATA, never a fake zero.
        </p>
      </div>
    </>
  );
}

export function GlobeProviderContracts({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
        <div className="text-xs font-mono text-[#00B7FF]">PROVIDER CONTRACTS</div>
        <div className="space-y-1">
          {ALL_ADAPTERS.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between gap-2 font-mono text-[10px]"
            >
              <span className="truncate text-[#B8B8B8]">{a.provider}</span>
              <span
                className={`shrink-0 ${
                  a.status === 'PLANNED' || a.status === 'NOT_CONNECTED'
                    ? 'text-[#FFB020]'
                    : 'text-white'
                }`}
              >
                {a.status}
                {a.status === 'PLANNED' ? ' · NOT WIRED' : ''}
              </span>
            </div>
          ))}
        </div>
        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          KEYED PROVIDERS: OWNER APPROVAL + NETLIFY PROXY ONLY (D1) —
          PLANNED MEANS REGISTERED, NEVER CALLED.
        </p>
      </div>
    </>
  );
}

export function GlobeGoToPlace({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
        <div className="text-xs font-mono text-[#00B7FF]">GO TO PLACE — GEOCODING PIPELINE</div>
        <div className="flex gap-2">
          <input
            value={ctx.placeText}
            onChange={(e) => ctx.setPlaceText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void ctx.searchPlace();
            }}
            aria-label="Search a place…" placeholder="Search a place…"
            className="min-h-[44px] w-full rounded border border-white/15 bg-[#050505] px-2 font-mono text-[11px] text-white outline-none placeholder:text-[#9A9A9A]"
          />
          <button
            type="button"
            onClick={() => void ctx.searchPlace()}
            disabled={ctx.placeSearch.state === 'loading' || !ctx.placeText.trim()}
            className="min-h-[44px] shrink-0 rounded border border-[#00B7FF]/50 px-3 font-mono text-[11px] text-white disabled:opacity-50"
          >
            {ctx.placeSearch.state === 'loading' ? 'SEARCHING…' : 'SEARCH'}
          </button>
        </div>
        <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          {ctx.placeSearch.message}
          {ctx.placeSearch.state === 'ok' && ctx.placeSearch.provider && ctx.placeSearch.fetchedAt && (
            <>
              {' '}
              SOURCE: {ctx.placeSearch.provider.toUpperCase()} · FETCHED{' '}
              {new Date(ctx.placeSearch.fetchedAt).toLocaleTimeString('en-US', { hour12: false })}
            </>
          )}
        </p>
        {ctx.placeSearch.results.length > 0 && (
          <div className="space-y-1">
            {ctx.placeSearch.results.map((r, i) => (
              <button
                key={i}
                type="button"
                onClick={() => ctx.choosePlace(r)}
                className="block min-h-[44px] w-full rounded border border-white/10 bg-[#050505] px-2 py-1.5 text-left font-mono text-[10px] text-white"
              >
                {r.label}
                <span className="block text-[9px] text-[#B8B8B8]">
                  {r.lat.toFixed(5)}, {r.lon.toFixed(5)}
                </span>
              </button>
            ))}
          </div>
        )}
        {ctx.placeMarker && (
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] text-[#B8B8B8]">
              PLACED: <span className="text-white">{ctx.placeMarker.label}</span> — coordinates published
              by the geocoding provider, never guessed.
            </p>
          </div>
        )}
        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          CHAIN: GEOAPIFY → LOCATIONIQ, THROUGH THE GATEWAY. KEYS LIVE ONLY IN THE SERVER
          ENVIRONMENT; WITH NONE SET, THIS READS NOT_CONFIGURED AND PLACES NOTHING.
        </p>
      </div>
    </>
  );
}

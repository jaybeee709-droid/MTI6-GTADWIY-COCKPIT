/* World Globe — layer overlay panels, set 1: chips, crypto notice, POI, flights, cameras. (split from WorldGlobe.tsx, v262).
 * Each panel takes { ctx }: { ctx: WorldGlobeCtx } and renders the same JSX
 * the component rendered inline. No behavior change. */
import { Layers } from 'lucide-react';
import { CAMERA_COVERAGE_LINE } from './WorldGlobe-camera-data';
import { LAYERS, layerStatusText } from './WorldGlobe-data';
import type { WorldGlobeCtx } from './WorldGlobe-context';
import { aerospaceTruthLabel, globeQueryHeading, globeSnapshotNote } from '../globe-data-honesty';

export function GlobeLayerChips({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      <div className="pointer-events-auto flex gap-1.5 overflow-x-auto md:flex-wrap md:overflow-visible 2xl:flex-col 2xl:flex-nowrap 2xl:overflow-visible">
        {LAYERS.map((layer) => {
          const isOn = ctx.activeLayers.includes(layer.id);
          const isFocused = ctx.focusedLayer === layer.id;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => ctx.toggleLayer(layer.id)}
              aria-pressed={isOn}
              className={`flex h-11 shrink-0 items-center gap-2 rounded-lg border px-3 font-mono text-[11px] transition ${
                isOn
                  ? 'bg-[#0b0b0b]/90 text-white'
                  : 'bg-[#0b0b0b]/85 border-white/15 text-[#B8B8B8] hover:border-white/40'
              } ${isFocused ? 'ring-1 ring-[#0080FF]' : ''}`}
              style={
                isOn
                  ? { borderColor: layer.accent, color: '#FFFFFF' }
                  : undefined
              }
            >
              <Layers
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: isOn ? layer.accent : '#B8B8B8' }}
              />
              <span className="whitespace-nowrap">{layer.label}</span>
              <span className="font-mono text-[9px] text-[#B8B8B8]">
                {layer.id === 'base' ? 'ALWAYS' : isOn ? 'ON' : 'OFF'}
              </span>
            </button>
          );
        })}
      </div>
      <div className="pointer-events-auto inline-flex max-w-full items-center gap-2 self-start px-2.5 py-1 rounded bg-[#0b0b0b]/90 border border-[#00B7FF]/30 text-[11px] font-mono text-[#B8B8B8] 2xl:self-stretch">
        <span className="font-semibold shrink-0" style={{ color: ctx.focusedMeta.accent }}>
          {ctx.focusedMeta.label}:
        </span>
        <span className="truncate">{layerStatusText(ctx.focusedMeta)}</span>
      </div>
    </>
  );
}

export function GlobeCryptoNotice({ ctx }: { ctx: WorldGlobeCtx }) {
  const onSelectWorld = ctx.onSelectWorld;
  return (
    <>
      {/* D6: with Crypto on, the flat map carries this notice
          instead of pins — the sphere is the crypto view. */}
      {ctx.cryptoOn && (
        <div className="pointer-events-auto self-start rounded border border-[#8B5CFF]/50 bg-[#0b0b0b]/90 px-2.5 py-2 font-mono text-[11px] text-[#B8B8B8] 2xl:self-stretch">
          <span className="font-semibold text-[#8B5CFF]">CRYPTO IS SPHERE-ONLY.</span>{' '}
          No crypto pins exist on the flat map — crypto opens as a
          relationship lens over it.
          <button
            type="button"
            onClick={() => ctx.setSphereOpen(true)}
            className="ml-2 font-semibold text-white underline decoration-[#8B5CFF] underline-offset-2"
          >
            OPEN SPHERE
          </button>
          {onSelectWorld && (
            <button
              type="button"
              onClick={() => onSelectWorld('crypto')}
              className="ml-2 font-semibold text-white underline decoration-[#8B5CFF] underline-offset-2"
            >
              OPEN DEX AND CEX WORLD
            </button>
          )}
        </div>
      )}
    </>
  );
}

export function GlobePoiPanel({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      {/* v226 — POI/business layer: an explicit Nominatim
          query (never a poll) places real businesses. */}
      {ctx.viewSel.places && (
        <div className="pointer-events-auto self-start rounded border border-[#00B7FF]/50 bg-[#0b0b0b]/90 px-2.5 py-2 font-mono text-[11px] text-[#B8B8B8] 2xl:self-stretch">
          <span className="font-semibold text-[#00B7FF]">{globeQueryHeading('PLACES', ctx.poiQuery.state)}.</span>{' '}
          {ctx.poiQuery.message}
          {ctx.poiQuery.fetchedAt !== null && (
            <>
              {' '}
              SOURCE: OPENSTREETMAP (NOMINATIM) · FETCHED{' '}
              {new Date(ctx.poiQuery.fetchedAt).toLocaleTimeString('en-US', { hour12: false })}
              {' '}· {globeSnapshotNote(ctx.poiQuery.fetchedAt)}
            </>
          )}
          <button
            type="button"
            onClick={ctx.queryPlaces}
            disabled={ctx.poiQuery.state === 'loading'}
            className="ml-2 font-semibold text-white underline decoration-[#00B7FF] underline-offset-2 disabled:opacity-50"
          >
            {ctx.poiQuery.state === 'loading' ? 'QUERYING…' : 'QUERY PLACES NEAR CENTRE'}
          </button>
        </div>
      )}
    </>
  );
}

export function GlobeFlightsPanel({ ctx }: { ctx: WorldGlobeCtx }) {
  const flights = Object.values(ctx.flightRecords);
  const n = flights.filter((f) => f.distKm !== null).sort((a, b) => (a.distKm ?? 0) - (b.distKm ?? 0))[0];
  const truth = aerospaceTruthLabel(ctx.flightQuery.state, ctx.flightQuery.fetchedAt, Date.now(), flights.length);
  const btn = 'mr-3 min-h-11 font-bold text-white underline decoration-[#00B7FF] underline-offset-2 disabled:opacity-50';
  const read = () => {
    if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance(
      n ? `${truth}. ${flights.length} aircraft. Nearest ${n.label}, ${n.distKm?.toFixed(1)} km.` : `${truth}. ${ctx.flightQuery.message}`));
  };
  return (<>{ctx.viewSel.flights && (
    <div className="pointer-events-auto self-start rounded border border-[#00B7FF]/50 bg-[#0b0b0b]/90 px-3 py-2 font-mono text-base text-[#B8B8B8]">
      <span className="text-xl font-bold text-[#00B7FF]">AIRCRAFT — {truth}</span> {ctx.flightQuery.message}
      {n && <div className="text-white">NEAREST: {n.label} · {n.distKm?.toFixed(1)} KM · {n.alt === 'ground' ? 'ON GROUND' : n.alt !== null ? `${n.alt.toLocaleString()} FT` : 'ALT UNKNOWN'}{n.speed !== null ? ` · ${Math.round(n.speed)} KT` : ''}</div>}
      <div>ADSB.LOL (ODbL 1.0) · PUBLIC ADS-B · ROUTE NOT KNOWN</div>
      <button type="button" onClick={ctx.queryFlights} disabled={ctx.flightQuery.state === 'loading'} className={btn}>
        {ctx.flightQuery.state === 'loading' ? 'QUERYING…' : 'QUERY AIRCRAFT'}</button>
      <button type="button" onClick={read} className={btn}>READ TO ME</button>
    </div>)}</>);
}

export function GlobeCamerasPanel({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      {/* v233 — CCTV on the map: NYCDOT traffic cameras via
          the gateway (the list sends no CORS header).
          Snapshots are still images, never video; tap a
          camera marker to see its latest snapshot. Windy
          webcams are wired too (v251, F6) via the gateway
          — worldwide, free tier, image URLs expire ~10 min
          after fetch so each query re-fetches. */}
      {ctx.viewSel.cameras && (
        <div className="pointer-events-auto self-start rounded border border-[#00B7FF]/50 bg-[#0b0b0b]/90 px-2.5 py-2 font-mono text-[11px] text-[#B8B8B8] 2xl:self-stretch">
          <span className="font-semibold text-[#00B7FF]">{globeQueryHeading('CAMERAS', ctx.cameraQuery.state)}.</span>{' '}
          {ctx.cameraQuery.message}
          {ctx.cameraQuery.fetchedAt !== null && (
            <>
              {' '}
              SOURCES: NAMED IN THE RESULT LINE ABOVE · FETCHED{' '}
              {new Date(ctx.cameraQuery.fetchedAt).toLocaleTimeString('en-US', { hour12: false })}
              {' '}· {globeSnapshotNote(ctx.cameraQuery.fetchedAt)}
            </>
          )}
          <button
            type="button"
            onClick={ctx.queryCameras}
            disabled={ctx.cameraQuery.state === 'loading'}
            className="ml-2 font-semibold text-white underline decoration-[#00B7FF] underline-offset-2 disabled:opacity-50"
          >
            {ctx.cameraQuery.state === 'loading' ? 'QUERYING…' : 'QUERY CAMERAS NEAR CENTRE'}
          </button>
          <div className="mt-1">
            COVERAGE SO FAR: {CAMERA_COVERAGE_LINE}. SNAPSHOTS, NOT VIDEO — EXCEPT MARYLAND +
            MISSOURI, WHICH ARE VIDEO LINKS. GEORGIA + KENTUCKY + NEW ZEALAND + COLORADO +
            HAWAII SNAPSHOTS OPEN IN A NEW TAB — THOSE FEEDS SERVE IMAGES OVER PLAIN HTTP,
            WHICH A SECURE PAGE CANNOT SHOW INLINE. UTAH IS 10 FEATURED CAMERAS ONLY — THE
            FULL STATEWIDE LIST NEEDS A FREE UDOT DEVELOPER KEY. 511NY NEEDS A FREE DEVELOPER
            KEY AND IS NOT WIRED; WINDY WEBCAMS ARE WIRED THROUGH THE GATEWAY (FREE TIER —
            IMAGE URLS EXPIRE ~10 MIN AFTER FETCH, SO RE-QUERY FOR A FRESH SNAPSHOT) — SEE
            KEYS-NEEDED-2026-11-25 FOR THE FULL KEY LIST. STILL HUNTING: ARIZONA ·
            PENNSYLVANIA · WISCONSIN · NEW YORK (STATEWIDE) · ALASKA · IDAHO · CONNECTICUT ·
            NORTH CAROLINA — THOSE NEED FREE TRAVEL-IQ / 511NY KEYS. DC HAS CAMERA LISTS BUT
            NO VIEWABLE FEED; THE NEW ORLEANS LIST IS ENFORCEMENT CAMERAS, NOT CCTV.
          </div>
        </div>
      )}
    </>
  );
}

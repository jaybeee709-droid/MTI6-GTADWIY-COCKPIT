/* World Globe — MAP VIEW selector bar, tilt bar and coverage bar. (split from WorldGlobe.tsx, v262).
 * Each panel takes { ctx }: { ctx: WorldGlobeCtx } and renders the same JSX
 * the component rendered inline. No behavior change. */
import { LAYERS, layerStatusText } from './WorldGlobe-data';
import type { WorldGlobeCtx } from './WorldGlobe-context';
import { globeCoverageLine } from '../globe-data-honesty';

export function GlobeMapViewBar({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      {/* v222 — MAP VIEW selector: base style, terrain hillshade,
          lens. 44px targets; the lens focuses the map on one
          intelligence dimension, Coverage shows every layer's
          data state at once. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 border-b border-white/10 bg-[#0b0b0b] text-[11px] font-mono">
        <span className="font-semibold text-white">MAP VIEW</span>
        <span className="flex items-center gap-1" role="group" aria-label="World Map mode">
          <span className="text-[#B8B8B8]">MODE</span>
          <button type="button" aria-pressed="true" style={{minHeight:56}} className="px-3 rounded border border-[#00B7FF] bg-[#00B7FF]/15 text-white font-bold">🗺 MAP</button>
          <button type="button" aria-pressed="false" aria-label="Free Roam mode — enter Yahawah's World" onClick={() => ctx.onSelectWorld?.('gtadwiy')} style={{minHeight:56}} className="px-3 rounded border border-[#8B5CFF]/70 text-white font-bold hover:bg-[#8B5CFF]/20">🎮 FREE ROAM</button>
        </span>
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">BASE</span>
          {(['streets', 'satellite', 'floor'] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => ctx.setViewSel({ base: b })}
              aria-pressed={ctx.viewSel.base === b}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.base === b
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {b === 'streets' ? 'STREETS' : b === 'satellite' ? 'SATELLITE' : 'FLOOR'}
            </button>
          ))}
        </span>
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">TERRAIN</span>
          {(['off', 'hillshade'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => ctx.setViewSel({ terrain: t })}
              aria-pressed={ctx.viewSel.terrain === t}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.terrain === t
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {t === 'off' ? 'OFF' : 'HILLSHADE'}
            </button>
          ))}
        </span>
        {/* v224 — Living World: day/night terminator, computed
            from real UTC time. ON by default. */}
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">NIGHT</span>
          {([true, false] as const).map((n) => (
            <button
              key={String(n)}
              type="button"
              onClick={() => ctx.setViewSel({ night: n })}
              aria-pressed={ctx.viewSel.night === n}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.night === n
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {n ? 'ON' : 'OFF'}
            </button>
          ))}
        </span>
        {/* v226 — POI/business layer (D2 revisit): real businesses
            from OpenStreetMap via Nominatim. OFF by default; the
            query runs only on the owner's explicit tap. */}
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">PLACES</span>
          {([true, false] as const).map((p) => (
            <button
              key={String(p)}
              type="button"
              onClick={() => ctx.setViewSel({ places: p })}
              aria-pressed={ctx.viewSel.places === p}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.places === p
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {p ? 'ON' : 'OFF'}
            </button>
          ))}
        </span>
        {/* v227 — Living World atmosphere: live flights (adsb.lol
            via the gateway) and weather (Met Norway, direct). */}
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">FLIGHTS</span>
          {([true, false] as const).map((f) => (
            <button
              key={String(f)}
              type="button"
              onClick={() => ctx.setViewSel({ flights: f })}
              aria-pressed={ctx.viewSel.flights === f}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.flights === f
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {f ? 'ON' : 'OFF'}
            </button>
          ))}
        </span>
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">WEATHER</span>
          {([true, false] as const).map((w) => (
            <button
              key={String(w)}
              type="button"
              onClick={() => {
                ctx.setViewSel({ weather: w });
                if (w) ctx.queryWeather();
              }}
              aria-pressed={ctx.viewSel.weather === w}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.weather === w
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {w ? 'ON' : 'OFF'}
            </button>
          ))}
        </span>
        {/* v233 — CCTV + live layers: NYCDOT traffic cameras
            (via the gateway) and USGS earthquakes (direct).
            Both off by default; turning one on queries it. */}
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">CAMERAS</span>
          {([true, false] as const).map((c) => (
            <button
              key={String(c)}
              type="button"
              onClick={() => {
                ctx.setViewSel({ cameras: c });
                if (c) ctx.queryCameras();
              }}
              aria-pressed={ctx.viewSel.cameras === c}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.cameras === c
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {c ? 'ON' : 'OFF'}
            </button>
          ))}
        </span>
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">QUAKES</span>
          {([true, false] as const).map((q) => (
            <button
              key={String(q)}
              type="button"
              onClick={() => {
                ctx.setViewSel({ quakes: q });
                if (q) ctx.queryQuakes();
              }}
              aria-pressed={ctx.viewSel.quakes === q}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.quakes === q
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {q ? 'ON' : 'OFF'}
            </button>
          ))}
        </span>
        {/* v234 — disasters: hurricanes, volcanoes, tornadoes
            and everything else (GDACS global + NWS severe
            alerts at the centre). Off by default. */}
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">DISASTERS</span>
          {([true, false] as const).map((d) => (
            <button
              key={String(d)}
              type="button"
              onClick={() => {
                ctx.setViewSel({ disasters: d });
                if (d) ctx.queryDisasters();
              }}
              aria-pressed={ctx.viewSel.disasters === d}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.disasters === d
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {d ? 'ON' : 'OFF'}
            </button>
          ))}
        </span>
        {/* v237 — social live streams: 12 curated public
            YouTube live streams of places (EarthCam and
            others), verified live + embeddable Nov 25, 2026.
            Off by default; markers show when on. */}
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">STREAMS</span>
          {([true, false] as const).map((s) => (
            <button
              key={String(s)}
              type="button"
              onClick={() => ctx.setViewSel({ streams: s })}
              aria-pressed={ctx.viewSel.streams === s}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.streams === s
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {s ? 'ON' : 'OFF'}
            </button>
          ))}
        </span>
        {/* v228 — Time travel + cinematic (vision slice 5).
            TIME opens the TIME TRAVEL card; CINEMATIC runs the
            slow-drift camera and smooth fly-to. Both off by
            default; a simulated time is persisted. */}
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">TIME</span>
          {([true, false] as const).map((t) => (
            <button
              key={String(t)}
              type="button"
              onClick={() => ctx.setViewSel({ timeTravel: t })}
              aria-pressed={ctx.viewSel.timeTravel === t}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.timeTravel === t
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {t ? 'ON' : 'OFF'}
            </button>
          ))}
        </span>
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">CINEMATIC</span>
          {([true, false] as const).map((c) => (
            <button
              key={String(c)}
              type="button"
              onClick={() => ctx.setViewSel({ cinematic: c })}
              aria-pressed={ctx.viewSel.cinematic === c}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.cinematic === c
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {c ? 'ON' : 'OFF'}
            </button>
          ))}
        </span>
        <span className="flex min-w-0 flex-wrap items-center gap-1">
          <span className="text-[#B8B8B8]">LENS</span>
          {(['world', 'crypto', 'earnings', 'security', 'transit', 'coverage'] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => ctx.applyLens(l)}
              aria-pressed={ctx.viewSel.lens === l}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                ctx.viewSel.lens === l
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </span>
        {/* v239 — tilt/orbit: the camera pitches down from
            straight overhead to near water level (0–75°) and
            turns in any direction. ON opens at 45°; OFF is
            top-down. While tilted, a drag rotates the view
            instead of panning. */}
        <span className="flex items-center gap-1">
          <span className="text-[#B8B8B8]">TILT</span>
          {([true, false] as const).map((t) => (
            <button
              key={String(t)}
              type="button"
              onClick={() => ctx.setViewSel(t ? { tilt: 45 } : { tilt: 0, yaw: 0 })}
              aria-pressed={(ctx.viewSel.tilt > 0) === t}
              className={`min-h-[44px] px-2.5 rounded border transition ${
                (ctx.viewSel.tilt > 0) === t
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
            >
              {t ? 'ON' : 'OFF'}
            </button>
          ))}
        </span>
        <span className="text-[#B8B8B8]">ZOOM TO z21 · DRAG · SCROLL · PINCH · DOUBLE-CLICK · TAP ANYWHERE — WHAT'S HERE?</span>
      </div>
    </>
  );
}

export function GlobeTiltBar({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      {ctx.viewSel.tilt > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-white/10 bg-[#0b0b0b] text-[11px] font-mono">
          <span className="font-semibold text-white">TILT — 3D VIEW</span>
          <label className="flex items-center gap-2 text-[#B8B8B8]">
            ANGLE
            <input
              type="range"
              min={0}
              max={75}
              step={1}
              value={Math.round(ctx.viewSel.tilt)}
              onChange={(e) => ctx.setViewSel({ tilt: Number(e.target.value) })}
              aria-label="Tilt angle"
              className="min-h-[44px] w-32 accent-[#00B7FF]"
            />
            <span className="text-white">{Math.round(ctx.viewSel.tilt)}°</span>
          </label>
          <button
            type="button"
            onClick={() => ctx.setViewSel({ yaw: (ctx.viewSel.yaw - 15 + 360) % 360 })}
            aria-label="Rotate left"
            className="min-h-[44px] px-2.5 rounded border border-white/15 text-[#B8B8B8] hover:border-white/40"
          >
            ⟲ 15°
          </button>
          <button
            type="button"
            onClick={() => ctx.setViewSel({ yaw: (ctx.viewSel.yaw + 15) % 360 })}
            aria-label="Rotate right"
            className="min-h-[44px] px-2.5 rounded border border-white/15 text-[#B8B8B8] hover:border-white/40"
          >
            15° ⟳
          </button>
          <button
            type="button"
            onClick={() => {
              // WATER LEVEL: 70° at City zoom, cinematic on so
              // the camera slowly circles the land.
              ctx.setViewSel({ tilt: 70, cinematic: true });
              ctx.setMapFocus((f) => ({ lon: ctx.mapView.lon, lat: ctx.mapView.lat, nonce: (f?.nonce ?? 0) + 1 }));
            }}
            className="min-h-[44px] px-2.5 rounded border border-[#00B7FF] bg-[#00B7FF]/15 text-white"
          >
            WATER LEVEL
          </button>
          <button
            type="button"
            onClick={() => ctx.setViewSel({ tilt: 0, yaw: 0 })}
            className="min-h-[44px] px-2.5 rounded border border-white/15 text-[#B8B8B8] hover:border-white/40"
          >
            TOP VIEW
          </button>
          <span className="text-[#B8B8B8]">
            DRAG ROTATES WHILE TILTED — SIDEWAYS TURNS, UP/DOWN RAISES OR LOWERS THE VIEW · SET TILT TO 0 TO PAN · WATER LEVEL IS 70° AT CITY ZOOM, CIRCLING WITH CINEMATIC
          </span>
        </div>
      )}
    </>
  );
}

export function GlobeCoverageBar({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      {ctx.viewSel.lens === 'coverage' && (
        <div className="flex flex-wrap gap-2 px-4 py-2 border-b border-white/10 bg-[#0b0b0b] text-[11px] font-mono">
          {LAYERS.map((l) => (
            <span
              key={l.id}
              title={layerStatusText(l)}
              className="px-2 py-1 rounded border border-white/15 bg-[#101010] text-[#B8B8B8]"
            >
              <span className="text-white">{l.label}</span>
              {': '}
              {ctx.activeLayers.includes(l.id) ? 'ON' : 'OFF'}
            </span>
          ))}
          <span className="px-2 py-1 text-[#B8B8B8]">{globeCoverageLine([
              ctx.transitQuery.state, ctx.poiQuery.state, ctx.flightQuery.state,
              ctx.cameraQuery.state, ctx.quakeQuery.state, ctx.disasterQuery.state,
              ctx.weatherQuery.state,
            ])} — hover a layer for its status</span>
        </div>
      )}
    </>
  );
}

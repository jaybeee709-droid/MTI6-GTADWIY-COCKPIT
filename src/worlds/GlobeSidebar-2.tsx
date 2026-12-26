/* World Globe — sidebar cards, set 2: weather, provenance, coverage, cockpit health, activity log. (split from WorldGlobe.tsx, v262).
 * Each panel takes { ctx }: { ctx: WorldGlobeCtx } and renders the same JSX
 * the component rendered inline. No behavior change. */
import { fmtTime } from '../live-data';
import { Activity } from 'lucide-react';
import { COMPASS_8, LAYERS, WEATHER_SYMBOLS, fmtLat, fmtLon } from './WorldGlobe-data';
import type { WorldGlobeCtx } from './WorldGlobe-context';
import { globeCoverageLine, globeSnapshotNote } from '../globe-data-honesty';

export function GlobeWeatherCard({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      {/* v227 — Weather at the map centre (Met Norway, direct
          browser fetch). Fetches when the toggle turns on and on
          the button; never polled. */}
      {ctx.viewSel.weather && (
        <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-mono text-[#00B7FF]">WEATHER — AT MAP CENTRE</div>
            <button
              type="button"
              onClick={ctx.queryWeather}
              disabled={ctx.weatherQuery.state === 'loading'}
              className="font-mono text-[10px] font-semibold text-white underline decoration-[#00B7FF] underline-offset-2 disabled:opacity-50"
            >
              {ctx.weatherQuery.state === 'loading' ? 'QUERYING…' : 'QUERY WEATHER'}
            </button>
          </div>
          {ctx.weatherData ? (
            <div className="space-y-1">
              <p className="font-mono text-[10px] text-[#B8B8B8]">
                {ctx.weatherData.symbol
                  ? (WEATHER_SYMBOLS[ctx.weatherData.symbol] ?? ctx.weatherData.symbol.toUpperCase())
                  : 'CONDITIONS UNKNOWN'}
                {' '}·{' '}
                <span className="text-white">
                  {Math.round((ctx.weatherData.tempC * 9) / 5 + 32)}°F ({ctx.weatherData.tempC.toFixed(1)}°C)
                </span>
              </p>
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                WIND:{' '}
                <span className="text-white">
                  {ctx.weatherData.windDir !== null
                    ? `${Math.round(ctx.weatherData.windDir)}° ${COMPASS_8[Math.round(ctx.weatherData.windDir / 45) % 8]}`
                    : 'UNKNOWN'}
                </span>
                {' '}·{' '}
                <span className="text-white">
                  {ctx.weatherData.windSpeed !== null
                    ? `${Math.round(ctx.weatherData.windSpeed * 2.23694)} MPH (${ctx.weatherData.windSpeed.toFixed(1)} M/S)`
                    : 'UNKNOWN'}
                </span>
                {' '}· PRESSURE:{' '}
                <span className="text-white">
                  {ctx.weatherData.pressure !== null ? `${Math.round(ctx.weatherData.pressure)} HPA` : 'UNKNOWN'}
                </span>
                {' '}· HUMIDITY:{' '}
                <span className="text-white">
                  {ctx.weatherData.humidity !== null ? `${Math.round(ctx.weatherData.humidity)}%` : 'UNKNOWN'}
                </span>
                {' '}· CLOUD:{' '}
                <span className="text-white">
                  {ctx.weatherData.cloud !== null ? `${Math.round(ctx.weatherData.cloud)}%` : 'UNKNOWN'}
                </span>
              </p>
              <p className="font-mono text-[10px] text-[#B8B8B8]">
                SOURCE: MET NORWAY · FETCHED{' '}
                {ctx.weatherQuery.fetchedAt !== null
                  ? new Date(ctx.weatherQuery.fetchedAt).toLocaleTimeString('en-US', { hour12: false })
                  : 'UNKNOWN'}{' '}
                · {globeSnapshotNote(ctx.weatherQuery.fetchedAt)}
              </p>
            </div>
          ) : (
            <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{ctx.weatherQuery.message}</p>
          )}
        </div>
      )}
    </>
  );
}

export function GlobeProvenanceCard({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-xs font-mono text-[#00B7FF]">DATA PROVENANCE — THIS SESSION</div>
          <span className="font-mono text-[10px] text-[#B8B8B8]">{ctx.provenance.length}</span>
        </div>
        {ctx.provenance.length === 0 ? (
          <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            NO OBSERVATIONS YET — visit Crypto Market or DEX and CEX World and
            every live figure the app serves registers here with its
            source, status, and fetch time. Failures register too.
          </p>
        ) : (
          <div className="space-y-1">
            {ctx.provenance.slice(0, 12).map((r) => (
              <div
                key={r.key}
                className="flex items-center justify-between gap-2 font-mono text-[10px]"
              >
                <span className="truncate text-[#B8B8B8]">{r.label}</span>
                <span className="shrink-0 text-white">
                  {r.source ?? '—'} ·{' '}
                  <span
                    style={{
                      color:
                        r.status === 'LIVE'
                          ? '#00B7FF'
                          : r.status === 'CACHED'
                            ? '#2E7CF6'
                            : r.status === 'STALE'
                              ? '#FFB020'
                              : '#B8B8B8',
                    }}
                  >
                    {r.status}
                  </span>
                  {r.fetchedAt !== null && <> · {fmtTime(r.fetchedAt)}</>}
                </span>
              </div>
            ))}
            {ctx.provenance.length > 12 && (
              <p className="font-mono text-[9px] text-[#B8B8B8]">
                + {ctx.provenance.length - 12} MORE — the newest 12 are shown.
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export function GlobeCoverageCard({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
        <div className="text-xs font-mono text-[#00B7FF]">COVERAGE HERE</div>
        <div className="text-xs text-[#B8B8B8] space-y-1 font-mono">
          <div>Viewport centre: {fmtLon(ctx.mapView.lon)} · {fmtLat(ctx.mapView.lat)}</div>
          <div>
            Active Layers:{' '}
            {ctx.activeLayers
              .map((id) => LAYERS.find((l) => l.id === id)?.label)
              .filter(Boolean)
              .join(', ')}
          </div>
          <div>{globeCoverageLine([
            ctx.transitQuery.state, ctx.poiQuery.state, ctx.flightQuery.state,
            ctx.cameraQuery.state, ctx.quakeQuery.state, ctx.disasterQuery.state,
            ctx.weatherQuery.state,
          ])}</div>
          <div>Transit: {ctx.transitQuery.state === 'ok' ? `${ctx.transitStops.length} STOPS LOADED` : ctx.transitQuery.state === 'error' ? 'QUERY FAILED' : ctx.transitQuery.state === 'loading' ? 'QUERYING…' : 'UNMEASURED — NOT QUERIED'}</div>
          <div>Live Telemetry: UNMEASURED — no telemetry feed is connected; nothing here streams</div>
        </div>
      </div>
    </>
  );
}

export function GlobeCockpitHealth({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
        <div className="text-xs font-mono text-[#00B7FF]">COCKPIT HEALTH</div>
        <div className="text-xs text-[#B8B8B8] space-y-1 font-mono">
          <div>System Health: PARTIAL</div>
          <div>STAR Status: {ctx.starConfigured === null ? 'CHECKING…' : ctx.starConfigured ? 'CONNECTED VIA GATEWAY' : 'DISCONNECTED'}</div>
          <div>Bot Status: PROPOSE-ONLY</div>
          <div title={ctx.cockpitDb.error ?? undefined}>Data Status: {ctx.cockpitDb.status}{ctx.cockpitDb.version ? ` v${ctx.cockpitDb.version}` : ''} ({ctx.cockpitDb.storeCount ?? 'UNKNOWN'} stores){ctx.cockpitDb.error ? ` — ${ctx.cockpitDb.error}` : ''}</div>
          <div>Security Status: UNMEASURED</div>
          <div>Alerts: UNMEASURED</div>
        </div>
      </div>
    </>
  );
}

export function GlobeActivityCard({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
          <Activity className="h-3.5 w-3.5" />
          <span>ACTIVITY LOG</span>
        </div>
        <div className="space-y-1.5 max-h-48 overflow-y-auto font-mono text-[11px] text-[#B8B8B8]">
          {ctx.activityLog.map((entry, idx) => (
            <div key={idx} className="p-1.5 rounded bg-[#151515] border-l-2 border-[#00B7FF]">
              {entry}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

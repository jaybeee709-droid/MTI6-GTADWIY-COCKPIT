import { useEffect, useMemo, useRef, useState } from 'react';
import {
  createMapMarkerSession, gatewayAircraftToRecord,
  type MapMarkerLayer, type MapMarkerSession,
} from './map-marker-paint';
import {
  createInteriorsThunk, type InteriorsThunk,
  type InteriorsThunkResult,
} from './interiors-thunk';
import type { RendererMode } from './renderer-paint-20270101';
import type { Footprint } from './interiors-realism-pipeline';
import type { PlaceType } from './drone-floorplans';

/* Map-marker paint + interiors tier render (Lane B, 2027-01-01).
 * Lazy surface under RendererPaintPanel (itself lazy in
 * LiveFeeds). Nothing loads or fetches on mount:
 *  - Transport: one tap = one keyless gateway flights.nearby
 *    query (adsb.lol, the only KEYLESS_WIRED observed-position
 *    feed today; other layers paint faded/inert with tap
 *    cards). Markers paint from transport-paint-model, tap
 *    opens transport-popup-model rows (NO_DATA shown). Story
 *    mode: real transport refused, markers cleared, no query.
 *  - Interiors: one tap loads the interiors thunk; this panel
 *    is a labelled-plan surface, so it claims NO PBR/photo/lit
 *    capability and renders at TIER_1, BOT_BUILT, never real.
 *    No footprint prop = honest NO_DATA, nothing invented.
 * Equirectangular viewport paint — not the Cesium globe;
 * globe-engine marker paint stays integrator-owed.
 * Execution DISABLED. No keys, no polling, no trade. */

const ALL_LAYERS = ['trains', 'buses', 'planes', 'ships', 'taxis',
  'ferry', 'company-vehicles'] as const;

export interface MapMarkerPaintPanelProps {
  mode: RendererMode;
  /** Query centre; default is the Bronx pilot centre used
   *  elsewhere in the repo. Labelled, never claimed as the
   *  owner's location. Integrator passes the map centre. */
  centerLat?: number;
  centerLon?: number;
  interiorType?: PlaceType;
  interiorFootprint?: Footprint | null;
}

const btn = {
  minHeight: 56, padding: '0 20px', borderRadius: 12, fontWeight: 800,
  border: '1px solid #00B7FF', background: 'rgba(0,183,255,.12)',
  color: '#fff', fontSize: 16,
} as const;

export default function MapMarkerPaintPanel({
  mode, centerLat = 40.8448, centerLon = -73.8648,
  interiorType = 'building', interiorFootprint = null,
}: MapMarkerPaintPanelProps) {
  const viewport = useMemo(() => ({
    centerLat, centerLon, latSpan: 0.9, lonSpan: 1.2,
  }), [centerLat, centerLon]);
  const sessionRef = useRef<MapMarkerSession | null>(null);
  const [layer, setLayer] = useState<MapMarkerLayer | null>(null);
  const [query, setQuery] = useState(
    'NOT_CONNECTED — tap query; nothing polled, nothing fetched yet.');
  const [busy, setBusy] = useState(false);
  const thunkRef = useRef<InteriorsThunk | null>(null);
  const [interiors, setInteriors] = useState<InteriorsThunkResult | null>(null);
  const [intBusy, setIntBusy] = useState(false);

  /* Mode switch drops real markers immediately: a plan painted
   * in LiveEarth must never still be on screen in Story. */
  useEffect(() => {
    sessionRef.current = null;
    setLayer(null);
    setQuery(mode === 'Story'
      ? 'Story: real observed transport never paints here.'
      : 'NOT_CONNECTED — tap query; nothing polled, nothing fetched yet.');
    thunkRef.current = createInteriorsThunk({
      mode, type: interiorType, footprint: interiorFootprint,
      surface: { pbrMaterials: false, photoTextures: false,
        litWithShadows: false },
    });
    setInteriors(thunkRef.current.result);
  }, [mode, interiorType, interiorFootprint]);

  const queryTransport = async () => {
    if (mode === 'Story' || busy) return;
    setBusy(true);
    setQuery('QUERYING adsb.lol via gateway (one tap, one query)…');
    try {
      const res = await fetch('/api/mti6', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'flights.nearby',
          payload: { lat: centerLat, lon: centerLon, dist: 25 } }),
      });
      const env = (await res.json().catch(() => null)) as
        | { ok?: boolean; data?: { aircraft?: unknown[];
            fetchedAt?: string; attribution?: string };
            error?: { code?: string } }
        | null;
      if (!env || !env.ok) {
        const code = env?.error?.code ?? 'UPSTREAM_ERROR';
        sessionRef.current = null; setLayer(null);
        setQuery(code === 'RATE_LIMITED'
          ? 'RATE_LIMITED — hard stop, wait before another tap. NO_DATA.'
          : `ERROR (${code}) — NO_DATA, no markers shown.`);
        return;
      }
      const fetchedAtMs = env.data?.fetchedAt
        ? Date.parse(env.data.fetchedAt) : Date.now();
      const records = (env.data?.aircraft ?? [])
        .map((r) => gatewayAircraftToRecord(
          r as Record<string, unknown>, fetchedAtMs))
        .filter((r): r is Record<string, unknown> => r !== null);
      const session = createMapMarkerSession({
        mode, selectedLayers: [...ALL_LAYERS], records,
        nowMs: Date.now(), zoom: 11, viewport,
      });
      sessionRef.current = session;
      const painted = await session.load();
      setLayer(painted);
      setQuery(`${painted.label} · ${env.data?.attribution ?? 'adsb.lol'}`
        + ` · fetched ${new Date(fetchedAtMs).toLocaleTimeString()}`);
    } catch {
      sessionRef.current = null; setLayer(null);
      setQuery('ERROR (NETWORK) — NO_DATA, no markers shown.');
    } finally { setBusy(false); }
  };

  const selectMarker = async (id: string) => {
    const session = sessionRef.current;
    if (!session) return;
    setLayer(await session.select(id));
  };

  const loadInteriors = async () => {
    if (!thunkRef.current || intBusy) return;
    setIntBusy(true);
    try { setInteriors(await thunkRef.current.load()); }
    finally { setIntBusy(false); }
  };

  const rooms = interiors?.data?.rooms.filter((r) => r.level === 0) ?? [];
  const footW = Math.max(1, ...rooms.map((r) => r.rect.xM + r.rect.wM));
  const footD = Math.max(1, ...rooms.map((r) => r.rect.yM + r.rect.dM));

  return (
    <div data-renderer="map-marker-paint">
      <h4 style={{ margin: '14px 0 6px', fontSize: 18 }}>
        🗺️ Map markers — {mode}
      </h4>
      <p style={{ fontSize: 14, color: '#9fd8ff', margin: '0 0 8px' }}>
        Query centre {centerLat.toFixed(4)}, {centerLon.toFixed(4)} · 25 NM ·
        equirectangular viewport (not the globe). Only planes have a wired
        observed-position feed today; other layers stay faded + inert.
      </p>
      {mode !== 'Story' && (
        <button type="button" style={btn} disabled={busy}
          onClick={() => void queryTransport()}>
          {busy ? 'Querying…' : '✈️ Query transport markers (one tap)'}
        </button>
      )}
      <p aria-live="polite" style={{ fontSize: 14 }}>{query}</p>
      {layer && (
        <>
          <div role="img" aria-label={layer.label}
            style={{ position: 'relative', height: 300, borderRadius: 12,
              border: '1px solid rgba(0,183,255,.5)', overflow: 'hidden',
              background: 'radial-gradient(circle at 50% 50%, #0b2233, #050d14)' }}>
            {layer.routes.map((r) => (
              <svg key={r.id} aria-hidden="true"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                viewBox="0 0 100 100" preserveAspectRatio="none">
                {r.segmentsPct.map((seg, i) => (
                  <polyline key={i} fill="none" stroke={r.style.color}
                    strokeOpacity={r.style.opacity} strokeWidth={0.6}
                    strokeDasharray={r.style.dash ? '2 2' : undefined}
                    points={seg.map((p) => `${p.xPct},${p.yPct}`).join(' ')} />
                ))}
              </svg>
            ))}
            {layer.markers.map((mk) => (
              <button key={mk.id} type="button"
                aria-label={mk.label} aria-pressed={mk.selected}
                title={mk.label}
                onClick={() => void selectMarker(mk.id)}
                style={{ position: 'absolute',
                  left: `${mk.xPct}%`, top: `${mk.yPct}%`,
                  transform: 'translate(-50%,-50%)',
                  width: Math.max(28, mk.markerSizePx),
                  height: Math.max(28, mk.markerSizePx),
                  borderRadius: '50%', cursor: 'pointer',
                  border: mk.style.ring === 'SOLID'
                    ? `2px solid ${mk.style.color}`
                    : `2px dashed ${mk.style.color}`,
                  background: mk.style.ring === 'HOLLOW'
                    ? 'transparent' : mk.style.color,
                  opacity: mk.style.opacity, color: '#04121c',
                  fontWeight: 900, fontSize: 13, padding: 0 }}>
                <span aria-hidden="true" style={{ display: 'inline-block',
                  transform: mk.headingDeg === null ? undefined
                    : `rotate(${mk.headingDeg}deg)` }}>✈</span>
              </button>
            ))}
            {layer.markers.length === 0 && (
              <p style={{ position: 'absolute', inset: 0, display: 'grid',
                placeItems: 'center', color: '#FFB020', fontWeight: 800,
                padding: 16, textAlign: 'center' }}>
                NO_DATA — {layer.reason ?? 'nothing paintable in this viewport'}
              </p>
            )}
          </div>
          <p style={{ fontFamily: 'monospace', fontSize: 12, color: '#9fd8ff' }}>
            {layer.label} · refused {layer.counts.refusedNonPaintable} ·
            faded layers {layer.counts.fadedLayers}
          </p>
          {layer.fadedLayers.map((f) => (
            <p key={f.layer} style={{ fontSize: 13, color: '#B8B8B8', margin: '2px 0' }}>
              {f.label}{f.tapCard ? ` — ${f.tapCard}` : ''}
            </p>
          ))}
          {layer.popup.state === 'PAINT_READY' && layer.popup.data && (
            <article aria-label={layer.popup.data.title}
              style={{ border: '1px solid #00B7FF', borderRadius: 12,
                padding: 12, marginTop: 8 }}>
              <strong>{layer.popup.data.title}</strong>
              <span style={{ fontFamily: 'monospace', fontSize: 12 }}>
                {' '}· {layer.popup.data.counts.valued} valued ·{' '}
                {layer.popup.data.counts.noData} NO_DATA
              </span>
              <dl style={{ display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
                gap: 6, margin: '8px 0 0' }}>
                {layer.popup.data.rows.map((row) => (
                  <div key={row.key}>
                    <dt style={{ fontSize: 11, color: '#8B5CFF', fontWeight: 800 }}>
                      {row.label}
                    </dt>
                    <dd style={{ margin: 0, fontSize: 15 }}>{row.value}</dd>
                  </div>
                ))}
              </dl>
              {layer.popup.data.strippedFields.length > 0 && (
                <p style={{ fontSize: 12, color: '#FFB020' }}>
                  Private fields stripped (names only):{' '}
                  {layer.popup.data.strippedFields.join(', ')}
                </p>
              )}
            </article>
          )}
          {layer.popup.state !== 'PAINT_READY' && layer.popup.markerId && (
            <p style={{ fontSize: 14, color: '#FFB020' }}>
              Popup {layer.popup.state} — {layer.popup.reason}
            </p>
          )}
        </>
      )}

      <h4 style={{ margin: '18px 0 6px', fontSize: 18 }}>
        🏠 Interiors tier render — {mode}
      </h4>
      {interiors && (
        <>
          <p aria-live="polite" style={{ fontSize: 14 }}>
            {interiors.label}
            {interiors.reason ? ` · ${interiors.reason}` : ''}
          </p>
          {(interiors.state === 'LAZY_NOT_LOADED') && (
            <button type="button" style={btn} disabled={intBusy}
              onClick={() => void loadInteriors()}>
              {intBusy ? 'Loading…' : '🏠 Load interiors render (on demand)'}
            </button>
          )}
          {interiors.state === 'PAINT_READY' && interiors.data && (
            <>
              <div role="img" aria-label={interiors.label}
                style={{ position: 'relative', height: 260, borderRadius: 12,
                  border: '1px dashed #FFB020', overflow: 'hidden',
                  background: '#0a0f16' }}>
                {rooms.map((room) => (
                  <div key={room.id} title={`${room.label} — SIMULATED`}
                    style={{ position: 'absolute',
                      left: `${(room.rect.xM / footW) * 100}%`,
                      top: `${(room.rect.yM / footD) * 100}%`,
                      width: `${(room.rect.wM / footW) * 100}%`,
                      height: `${(room.rect.dM / footD) * 100}%`,
                      border: '1px solid rgba(255,176,32,.7)',
                      background: 'rgba(255,176,32,.10)',
                      color: '#fff', fontSize: 12, padding: 4,
                      boxSizing: 'border-box', overflow: 'hidden' }}>
                    {room.label} · {room.areaM2}m²
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 13, color: '#FFB020' }}>
                {interiors.data.tier} — {interiors.data.tierReason}{' '}
                {interiors.data.note} Spawn: {interiors.data.spawn.roomId}{' '}
                (SIMULATED). Openings/furniture SIMULATED, never the real inside.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}

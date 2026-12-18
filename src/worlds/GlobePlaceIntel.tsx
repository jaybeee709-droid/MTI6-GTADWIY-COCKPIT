/* World Globe — Place Intelligence card (focus, nearby nodes, alerts). (split from WorldGlobe.tsx, v262).
 * Each panel takes { ctx }: { ctx: WorldGlobeCtx } and renders the same JSX
 * the component rendered inline. No behavior change. */
import { useMemo } from 'react';
import { bearingCompass } from './WorldGlobe-data';
import { formatDistance, haversineMeters } from '../gps/geo';
import { collectLocatedRecords } from '../gps/located';
import { getPosition, useGpsSnapshot } from '../gps/store';
import type { WorldGlobeCtx } from './WorldGlobe-context';
import { WORLD_ENGINE_STATS } from '../world-engine-data';

export function GlobePlaceIntel({ ctx }: { ctx: WorldGlobeCtx }) {
  const focusPoint = ctx.focusPoint;
  // GPS Phase 1: located nodes near the focus, from real records
  // only. Re-renders on GPS store changes; the counts refresh on
  // explicit panel refresh, never by polling.
  const gpsVersion = useGpsSnapshot();
  const gpsPosition = getPosition();
  const sc = ctx.selectedCamera;
  const windyAge = sc?.source === 'WINDY' && sc.updatedAt ? Math.max(0, Math.round((Date.now() - Date.parse(sc.updatedAt)) / 60000)) : null;
  const camImg = sc ? (
    <img key={ctx.camImgNonce} src={sc.source === 'WINDY' ? sc.imageUrl : `${sc.imageUrl}?t=${ctx.camImgNonce}`} alt={`Camera snapshot — ${sc.label}`} decoding="async" className="mt-1 w-full max-w-[320px] rounded border border-white/15" />
  ) : null;
  const gpsNearby = useMemo(() => {
    if (!focusPoint) return { nodes: [] as { id: string; title: string; layer: string; lat: number; lon: number; dist: number }[], totalLocated: 0 };
    const { records, totalLocated } = collectLocatedRecords();
    const nodes = records
      .map((r) => ({
        id: r.id,
        title: r.title,
        layer: r.layer,
        lat: r.lat,
        lon: r.lon,
        dist: haversineMeters(focusPoint.lat, focusPoint.lon, r.lat, r.lon),
      }))
      .filter((n) => n.dist <= 1000)
      .sort((a, b) => a.dist - b.dist);
    return { nodes, totalLocated };
  }, [focusPoint, gpsVersion]);
  return (
    <>
      {/* v225 — Place Intelligence: the World Engine relationship
          overlay for the focused place or stop. Every line is a
          real record or a measured distance; the map draws the
          focus ↔ nearby-node links and rings the focus. Ask STAR
          moved here from the place card so it works for a stop
          too. */}
      {focusPoint && (
        <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
          <div className="text-xs font-mono text-[#00B7FF]">
            {focusPoint === ctx.tappedPoint ? "WHAT'S HERE? — COMMAND MODE" : 'PLACE INTELLIGENCE — WORLD ENGINE RELATIONSHIPS'}
          </div>
          <p className="font-mono text-[10px] text-[#B8B8B8]">
            FOCUS: <span className="text-white">{focusPoint.label}</span> ·{' '}
            {focusPoint.lat.toFixed(5)}, {focusPoint.lon.toFixed(5)} · SOURCE:{' '}
            {ctx.selectedStop
              ? 'TRANSITLAND'
              : ctx.selectedPoi
                ? 'OPENSTREETMAP (NOMINATIM)'
                : ctx.selectedFlight
                  ? 'ADSB.LOL'
                  : ctx.selectedCamera
                    ? ctx.selectedCamera.source
                    : ctx.selectedQuake
                      ? 'USGS'
                      : ctx.selectedDisaster
                        ? ctx.selectedDisaster.source
                        : ctx.selectedStream
                          ? 'YOUTUBE (STATIC CATALOGUE ENTRY — VERIFIED LIVE NOV 25, 2026)'
                          : ctx.selectedTwitch
                            ? 'TWITCH'
                            : focusPoint === ctx.tappedPoint
                            ? ctx.tapNamed
                              ? 'NOMINATIM REVERSE'
                              : 'COORDINATES — REVERSE LOOKUP FAILED'
                            : 'GEOCODING PROVIDER'}
          </p>
          {ctx.selectedPoi && (
            <div>
              <div className="font-mono text-[10px] text-white">BUSINESS — OVERVIEW</div>
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                KIND: <span className="text-white">{ctx.selectedPoi.kind}</span>
                {ctx.selectedPoi.road && (
                  <>
                    {' '}· ADDRESS: <span className="text-white">{ctx.selectedPoi.road}</span>
                  </>
                )}
                {ctx.selectedPoi.suburb && (
                  <>
                    {', '}
                    <span className="text-white">{ctx.selectedPoi.suburb}</span>
                  </>
                )}
                {ctx.selectedPoi.postcode && (
                  <>
                    {' '}
                    <span className="text-white">{ctx.selectedPoi.postcode}</span>
                  </>
                )}
                {ctx.selectedPoi.city && (
                  <>
                    {', '}
                    <span className="text-white">{ctx.selectedPoi.city}</span>
                  </>
                )}
              </p>
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                Products/orders/deliveries are not in OpenStreetMap.
              </p>
            </div>
          )}
          {ctx.selectedFlight && (
            <div>
              <div className="font-mono text-base font-bold text-white">AIRCRAFT — {ctx.selectedFlight.label}</div>
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                CALLSIGN: <span className="text-white">{ctx.selectedFlight.label}</span>
                {' '}· ALTITUDE:{' '}
                <span className="text-white">
                  {ctx.selectedFlight.alt === 'ground'
                    ? 'ON GROUND'
                    : ctx.selectedFlight.alt !== null
                      ? `${ctx.selectedFlight.alt.toLocaleString()} FT`
                      : 'UNKNOWN'}
                </span>
                {' '}· SPEED:{' '}
                <span className="text-white">
                  {ctx.selectedFlight.speed !== null ? `${Math.round(ctx.selectedFlight.speed)} KT` : 'UNKNOWN'}
                </span>
                {' '}· HEADING:{' '}
                <span className="text-white">
                  {ctx.selectedFlight.heading !== null ? `${Math.round(ctx.selectedFlight.heading)}°` : 'UNKNOWN'}
                </span>
              </p>
              <p className="font-mono text-sm leading-relaxed text-[#B8B8B8]">
                {ctx.selectedFlight.reg ? `REG: ${ctx.selectedFlight.reg} · ` : ''}
                {ctx.selectedFlight.type ? `TYPE: ${ctx.selectedFlight.type} · ` : ''}
                {ctx.selectedFlight.distKm !== null ? `${ctx.selectedFlight.distKm.toFixed(1)} KM AWAY · ` : ''}
                ROUTE: NOT KNOWN · ADSB.LOL (ODbL 1.0)
              </p>
            </div>
          )}
          {ctx.selectedCamera && (
            <div>
              <div className="font-mono text-[10px] text-white">CAMERA — SNAPSHOT</div>
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                <span className="text-white">{ctx.selectedCamera.label}</span>
                {' '}· SOURCE: <span className="text-white">{ctx.selectedCamera.source}</span>
                {ctx.selectedCamera.detail !== null && ctx.selectedCamera.source !== 'WINDY' && (
                  <>
                    {' '}· <span className="text-white">{ctx.selectedCamera.detail}</span>
                  </>
                )}
              </p>
              {ctx.selectedCamera.openLabel !== null || ctx.selectedCamera.imageUrl.startsWith('http://') ? (
                <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                  {ctx.selectedCamera.openLabel === 'OPEN VIDEO'
                    ? 'VIDEO FEED — OPENS IN A NEW TAB.'
                    : ctx.selectedCamera.openLabel === 'OPEN CAMERA FEED'
                      ? 'LIVE CAMERA STREAM — OPENS IN A NEW TAB.'
                      : 'SNAPSHOT OPENS IN A NEW TAB (PLAIN HTTP).'}{' '}
                  <a href={ctx.selectedCamera.imageUrl} target="_blank" rel="noreferrer" className="font-semibold text-white underline decoration-[#00B7FF] underline-offset-2">
                    {ctx.selectedCamera.openLabel ?? 'OPEN SNAPSHOT'}
                  </a>
                </p>
              ) : (
                <>
                  {sc?.source === 'WINDY' && sc.detail ? (
                    <a href={sc.detail} target="_blank" rel="noreferrer">{camImg}</a>
                  ) : camImg}
                  <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    A STILL IMAGE — NOT VIDEO.{' '}
                    {sc?.source === 'WINDY' && (
                      <>SNAPSHOT{windyAge !== null ? ` · ${windyAge} MIN OLD${windyAge > 20 ? ' · STALE' : ''}` : ' · AGE UNKNOWN'} — NOT LIVE VIDEO. Webcams provided by{' '}
                        <a href="https://www.windy.com/" target="_blank" rel="noreferrer" className="text-white underline">windy.com</a>
                        {' '}— <a href="https://www.windy.com/webcams/add" target="_blank" rel="noreferrer" className="text-white underline">add a webcam</a>.
                        {sc.timelapseUrl && <> <a href={sc.timelapseUrl} target="_blank" rel="noreferrer" className="text-white underline">TIMELAPSE (NOT LIVE VIDEO)</a></>}
                        {' '}</>
                    )}
                    <button
                      type="button"
                      onClick={() => (sc?.source === 'WINDY' ? ctx.queryCameras() : ctx.setCamImgNonce((n) => n + 1))}
                      className="font-semibold text-white underline decoration-[#00B7FF] underline-offset-2"
                    >
                      REFRESH SNAPSHOT
                    </button>
                  </p>
                </>
              )}
            </div>
          )}
          {/* v237 — social live stream: the official YouTube
              player for a public live stream of a place.
              These are social live video, not traffic
              cameras. A stream can go offline at any time —
              the player shows the current state. */}
          {ctx.selectedStream && (
            <div>
              <div className="font-mono text-[10px] text-white">STREAM — STATIC CATALOGUE ENTRY · PLAYER SHOWS CURRENT STATE</div>
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                <span className="text-white">{ctx.selectedStream.title}</span>
                {' '}· <span className="text-white">{ctx.selectedStream.place}</span>
                {' '}· CHANNEL: <span className="text-white">{ctx.selectedStream.channel}</span>
              </p>
              <iframe
                key={ctx.selectedStream.videoId}
                src={`https://www.youtube-nocookie.com/embed/${ctx.selectedStream.videoId}?autoplay=1&mute=1&rel=0`}
                title={`Live stream — ${ctx.selectedStream.title}`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="mt-1 aspect-video w-full max-w-[320px] rounded border border-white/15"
              />
              <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                PUBLIC YOUTUBE STREAM FROM THE STATIC CATALOGUE — VERIFIED LIVE + EMBEDDABLE
                ON NOV 25, 2026; CURRENT STATE IS UNMEASURED HERE. IF THE PLAYER SHOWS
                OFFLINE, THE STREAM ENDED.{' '}
                <a
                  href={`https://www.youtube.com/watch?v=${ctx.selectedStream.videoId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-white underline decoration-[#00B7FF] underline-offset-2"
                >
                  OPEN ON YOUTUBE
                </a>
              </p>
            </div>
          )}
          {ctx.selectedQuake && (
            <div>
              <div className="font-mono text-[10px] text-white">QUAKE — SNAPSHOT</div>
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                MAGNITUDE: <span className="text-white">M{ctx.selectedQuake.mag.toFixed(1)}</span>
                {' '}· PLACE: <span className="text-white">{ctx.selectedQuake.place}</span>
                {' '}· TIME:{' '}
                <span className="text-white">
                  {new Date(ctx.selectedQuake.time).toLocaleString('en-US', { hour12: false })}
                </span>
                {' '}· DEPTH:{' '}
                <span className="text-white">
                  {ctx.selectedQuake.depth !== null ? `${ctx.selectedQuake.depth.toFixed(1)} KM` : 'UNKNOWN'}
                </span>
              </p>
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                PAST 24 H, USGS FEED.
                {ctx.selectedQuake.url !== null && (
                  <>
                    {' '}
                    <a href={ctx.selectedQuake.url} target="_blank" rel="noreferrer" className="font-semibold text-white underline decoration-[#00B7FF] underline-offset-2">
                      USGS EVENT PAGE
                    </a>
                  </>
                )}
              </p>
            </div>
          )}
          {ctx.selectedDisaster && (
            <div>
              <div className="font-mono text-[10px] text-white">DISASTER — SNAPSHOT</div>
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                TYPE: <span className="text-white">{ctx.selectedDisaster.type}</span>
                {' '}· NAME: <span className="text-white">{ctx.selectedDisaster.name}</span>
                {ctx.selectedDisaster.alertlevel !== null && (
                  <>
                    {' '}· LEVEL: <span className="text-white">{ctx.selectedDisaster.alertlevel}</span>
                  </>
                )}
                {ctx.selectedDisaster.country !== null && (
                  <>
                    {' '}· WHERE: <span className="text-white">{ctx.selectedDisaster.country}</span>
                  </>
                )}
              </p>
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                SOURCE: <span className="text-white">{ctx.selectedDisaster.source}</span>
                {ctx.selectedDisaster.source === 'GDACS' && (
                  <>
                    {' '}· {ctx.selectedDisaster.iscurrent ? 'CURRENT' : 'RECENT'}
                    {ctx.selectedDisaster.fromdate !== null && (
                      <>
                        {' '}· FROM: <span className="text-white">{ctx.selectedDisaster.fromdate.slice(0, 10)}</span>
                      </>
                    )}
                    {ctx.selectedDisaster.todate !== null && (
                      <>
                        {' '}· TO: <span className="text-white">{ctx.selectedDisaster.todate.slice(0, 10)}</span>
                      </>
                    )}
                  </>
                )}
                {ctx.selectedDisaster.source === 'NWS' && (
                  <>
                    {' '}· PIN IS THE CENTRE OF THE WARNING AREA — THE WARNING COVERS A REGION
                    {ctx.selectedDisaster.todate !== null && (
                      <>
                        {' '}· EXPIRES: <span className="text-white">{new Date(ctx.selectedDisaster.todate).toLocaleString('en-US', { hour12: false })}</span>
                      </>
                    )}
                  </>
                )}
              </p>
              {ctx.selectedDisaster.severitytext !== null && (
                <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                  <span className="text-white">{ctx.selectedDisaster.severitytext}</span>
                </p>
              )}
              {ctx.selectedDisaster.headline !== null && (
                <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                  <span className="text-white">{ctx.selectedDisaster.headline}</span>
                </p>
              )}
              {ctx.selectedDisaster.reportUrl !== null && (
                <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                  <a href={ctx.selectedDisaster.reportUrl} target="_blank" rel="noreferrer" className="font-semibold text-white underline decoration-[#00B7FF] underline-offset-2">
                    GDACS EVENT REPORT
                  </a>
                </p>
              )}
            </div>
          )}
          <div>
            <div className="font-mono text-[10px] text-white">NEARBY NODES — WITHIN 1 KM</div>
            {ctx.transitStops.length === 0 ? (
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                NO_DATA — no transit stops queried yet. Query stops near the centre first; the map
                then draws the links.
              </p>
            ) : ctx.nearbyStops.length === 0 ? (
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                NO STOPS WITHIN 1 KM OF THIS PLACE — {ctx.transitStops.length} stops are on the map;
                none is close enough to link.
              </p>
            ) : (
              <ul className="mt-1 space-y-0.5">
                {ctx.nearbyStops.map((n) => (
                  <li key={n.stop.id}>
                    <button
                      type="button"
                      onClick={() => {
                        ctx.setSelectedStop(n.stop);
                        ctx.setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
                        ctx.setDeparturesDay('TODAY');
                      }}
                      className="flex w-full justify-between gap-3 font-mono text-[10px] text-[#B8B8B8] hover:text-white"
                    >
                      <span className="truncate">{n.stop.label}</span>
                      <span className="shrink-0">
                        {Math.round(n.dist)} M ·{' '}
                        {bearingCompass(focusPoint.lat, focusPoint.lon, n.stop.lat, n.stop.lon)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <div className="font-mono text-[10px] text-white">NEARBY PLACES — WITHIN 1 KM</div>
            {Object.keys(ctx.poiRecords).length === 0 ? (
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                NO_DATA — no places queried yet. Turn PLACES on and tap QUERY PLACES; the map
                then lists the businesses near this point.
              </p>
            ) : ctx.nearbyPois.length === 0 ? (
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                NO PLACES WITHIN 1 KM OF THIS POINT — {Object.keys(ctx.poiRecords).length} places are
                on the map; none is close enough.
              </p>
            ) : (
              <ul className="mt-1 space-y-0.5">
                {ctx.nearbyPois.map((n) => (
                  <li key={n.poi.id}>
                    <button
                      type="button"
                      onClick={() => ctx.setSelectedPoi(n.poi)}
                      className="flex w-full justify-between gap-3 font-mono text-[10px] text-[#B8B8B8] hover:text-white"
                    >
                      <span className="truncate">
                        {n.poi.label} · {n.poi.kind}
                      </span>
                      <span className="shrink-0">
                        {Math.round(n.dist)} M ·{' '}
                        {bearingCompass(focusPoint.lat, focusPoint.lon, n.poi.lat, n.poi.lon)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <div className="font-mono text-[10px] text-white">GPS — LOCATED NODES WITHIN 1 KM</div>
            {gpsPosition.state === 'UNKNOWN' ? (
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                GPS POSITION: UNKNOWN — no live GPS in Phase 1, no device tracked. Distances below
                are measured from this focus point, not from you.
              </p>
            ) : (
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                GPS POSITION: KNOWN ({gpsPosition.lat.toFixed(5)}, {gpsPosition.lon.toFixed(5)} —
                OWNER-SET REFERENCE, NOT LIVE GPS).
              </p>
            )}
            {gpsNearby.nodes.length === 0 ? (
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                NO LOCATED RECORDS WITHIN 1 KM OF THIS PLACE — {gpsNearby.totalLocated} located
                record(s) exist in the GPS store in total; the overlay layers show only records
                that actually carry a location, and none do yet.
              </p>
            ) : (
              <ul className="mt-1 space-y-0.5">
                {gpsNearby.nodes.map((n) => (
                  <li key={n.id} className="flex w-full justify-between gap-3 font-mono text-[10px] text-[#B8B8B8]">
                    <span className="truncate">
                      {n.title} · {n.layer.toUpperCase()}
                    </span>
                    <span className="shrink-0">
                      {formatDistance(n.dist)} ·{' '}
                      {bearingCompass(focusPoint.lat, focusPoint.lon, n.lat, n.lon)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <div className="font-mono text-[10px] text-white">ALERTS IN THIS AREA</div>
            {ctx.areaAlerts.length === 0 ? (
              <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                NO_DATA — no alert carries an area for this place. Alerts record an area only when
                the owner sets one at intake.
              </p>
            ) : (
              <ul className="mt-1 space-y-0.5">
                {ctx.areaAlerts.map((a) => (
                  <li key={a.id} className="font-mono text-[10px] text-[#B8B8B8]">
                    {a.title} · <span className="text-white">{a.state}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            WORLD ENGINE — canonical graph: {WORLD_ENGINE_STATS.nodeCount} nodes · {WORLD_ENGINE_STATS.edgeCount} relationships · {WORLD_ENGINE_STATS.unresolvedCount} unresolved (frozen run
            over canonical records; live counts are never merged with frozen). This place has no verified link into it: encyclopedia records
            (2,784) and entities (50) carry no location, and MTI6 never links by name alone.
            Opportunities: radar candidates carry no location — nothing to pin here (D6).
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent('mti6:ask-star', {
                    detail: { text: `What does MTI6 know about ${focusPoint.label}?` },
                  }),
                )
              }
              className="rounded-lg border border-[#8B5CFF]/50 bg-[#8B5CFF]/10 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#B8B8B8] hover:text-white"
            >
              ASK STAR ABOUT THIS PLACE
            </button>
            <button
              type="button"
              onClick={() =>
                ctx.setMapFocus((f) => ({
                  lon: focusPoint.lon,
                  lat: focusPoint.lat,
                  nonce: (f?.nonce ?? 0) + 1,
                }))
              }
              className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#B8B8B8] hover:text-white"
            >
              ZOOM TO FOCUS
            </button>
          </div>
          <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
            COMMAND MODE — TAP ANYWHERE ON THE MAP TO ASK WHAT'S HERE. TAP A MARKER FOR ITS
            OWN CARD. THE ANSWER IS ONLY WHAT MTI6 HAS RECORDED OR MEASURED FOR THIS SPOT.
          </p>
        </div>
      )}
    </>
  );
}

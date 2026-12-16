/* World Globe — layer overlay panels, set 2: streams/Twitch, quakes, disasters, time travel, cinematic, transit. (split from WorldGlobe.tsx, v262).
 * Each panel takes { ctx }: { ctx: WorldGlobeCtx } and renders the same JSX
 * the component rendered inline. No behavior change. */
import { LIVE_STREAMS, TWITCH_CHANNELS } from './WorldGlobe-streams-data';
import type { WorldGlobeCtx } from './WorldGlobe-context';
import {
  globeQueryHeading,
  globeSnapshotNote,
  globeStreamCatalogLine,
  globeTwitchStateLabel,
} from '../globe-data-honesty';

export function GlobeStreamsPanel({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      {/* v237 — social live streams: 12 curated public
          YouTube live streams of places. Clicking one
          centres the map on it and opens the player in
          the Place Intelligence panel. */}
      {ctx.viewSel.streams && (
        <div className="pointer-events-auto self-start rounded border border-[#00B7FF]/50 bg-[#0b0b0b]/90 px-2.5 py-2 font-mono text-[11px] text-[#B8B8B8] 2xl:self-stretch">
          <span className="font-semibold text-[#00B7FF]">STREAM CATALOGUE — STATIC, SOCIAL.</span>{' '}
          {globeStreamCatalogLine(LIVE_STREAMS.length, 'NOV 25, 2026')} THESE ARE SOCIAL
          VIDEO, NOT TRAFFIC CAMERAS — THEY SHOW THE OFFICIAL YOUTUBE PLAYER.
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
            {LIVE_STREAMS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  ctx.setSelectedStream(s);
                  ctx.setSelectedTwitch(null);
                  ctx.setSelectedCamera(null);
                  ctx.setSelectedQuake(null);
                  ctx.setSelectedDisaster(null);
                  ctx.setSelectedFlight(null);
                  ctx.setSelectedPoi(null);
                  ctx.setSelectedStop(null);
                  ctx.setTappedPoint(null);
                  ctx.setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
                  ctx.setDeparturesDay('TODAY');
                  ctx.setMapFocus((f) => ({ lon: s.lon, lat: s.lat, nonce: (f?.nonce ?? 0) + 1 }));
                }}
                className={`underline decoration-[#00B7FF] underline-offset-2 ${ctx.selectedStream?.id === s.id ? 'font-semibold text-white' : ''}`}
              >
                {s.title.toUpperCase()} ({s.place.toUpperCase()})
              </button>
            ))}
          </div>
          {/* v238 — Twitch IRL channels: the official
              player embeds by channel, keyless. Only
              robcdee carries a pin (Tokyo, where his
              stream was when verified); the others move,
              so they have no pin and no invented home
              city — their player opens here, in this
              card. Instagram Live, TikTok LIVE and X
              Live have no public embed; Facebook Live
              embeds one video at a time and has no
              public live directory. Kick's player embeds
              by channel too, but no place-based Kick
              channel was verified. */}
          <div className="mt-2 border-t border-white/10 pt-2">
            <span className="font-semibold text-white">TWITCH — IRL CHANNELS.</span>{' '}
            THE PLAYER SHOWS WHETHER EACH CHANNEL IS LIVE RIGHT NOW. VERIFIED LIVE ON NOV 25,
            2026: JINNYTTY + ROBCDEE (TOKYO). ASIANANDY, CYR, EXTRAEMILY WERE OFFLINE AT
            THAT CHECK. INSTAGRAM LIVE, TIKTOK LIVE AND X LIVE HAVE NO PUBLIC EMBED — THEY
            CANNOT BE SHOWN HERE. FACEBOOK LIVE EMBEDS ONE VIDEO AT A TIME AND HAS NO
            PUBLIC LIVE DIRECTORY.
            <div className="mt-1">
              <span className="font-semibold text-white">HELIX LIVE STATUS (v251).</span>{' '}
              {ctx.twitchLiveQuery.message}
              {ctx.twitchLiveQuery.fetchedAt !== null && (
                <>
                  {' '}
                  SOURCE: TWITCH · FETCHED{' '}
                  {new Date(ctx.twitchLiveQuery.fetchedAt).toLocaleTimeString('en-US', { hour12: false })}
              {' '}· {globeSnapshotNote(ctx.twitchLiveQuery.fetchedAt)}
                </>
              )}
              <button
                type="button"
                onClick={ctx.queryTwitchLive}
                disabled={ctx.twitchLiveQuery.state === 'loading'}
                className="ml-2 font-semibold text-white underline decoration-[#00B7FF] underline-offset-2 disabled:opacity-50"
              >
                {ctx.twitchLiveQuery.state === 'loading' ? 'CHECKING…' : 'CHECK TWITCH LIVE STATUS'}
              </button>
            </div>
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
              {TWITCH_CHANNELS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    ctx.setSelectedTwitch(c);
                    ctx.setSelectedStream(null);
                    ctx.setSelectedCamera(null);
                    ctx.setSelectedQuake(null);
                    ctx.setSelectedDisaster(null);
                    ctx.setSelectedFlight(null);
                    ctx.setSelectedPoi(null);
                    ctx.setSelectedStop(null);
                    ctx.setTappedPoint(null);
                    ctx.setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
                    ctx.setDeparturesDay('TODAY');
                    if (c.lat !== null && c.lon !== null) {
                      ctx.setMapFocus((f) => ({ lon: c.lon as number, lat: c.lat as number, nonce: (f?.nonce ?? 0) + 1 }));
                    }
                  }}
                  className={`underline decoration-[#00B7FF] underline-offset-2 ${ctx.selectedTwitch?.id === c.id ? 'font-semibold text-white' : ''}`}
                >
                  {c.channel.toUpperCase()} (TWITCH{c.place !== null ? ` — ${c.place.toUpperCase()}` : ''}{ctx.twitchLive[c.channel] ? (ctx.twitchLive[c.channel].isLive ? ' ● LIVE AT LAST CHECK' : ' ○ OFFLINE AT LAST CHECK') : ''})
                </button>
              ))}
            </div>
            {ctx.selectedTwitch && (
              <div className="mt-2">
                <div className="font-mono text-[10px] text-white">TWITCH — {globeTwitchStateLabel(ctx.twitchLive[ctx.selectedTwitch.channel])}</div>
                <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                  <span className="text-white">{ctx.selectedTwitch.channel}</span>
                  {' '}· <span className="text-white">{ctx.selectedTwitch.kind}</span>
                  {ctx.selectedTwitch.place !== null && (
                    <>
                      {' '}· <span className="text-white">{ctx.selectedTwitch.place}</span>
                    </>
                  )}
                </p>
                {ctx.twitchLive[ctx.selectedTwitch.channel] && (
                  <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    SOURCE: TWITCH (HELIX) ·{' '}
                    {ctx.twitchLive[ctx.selectedTwitch.channel].isLive ? (
                      <>
                        <span className="text-white">LIVE AT LAST CHECK</span>
                        {ctx.twitchLive[ctx.selectedTwitch.channel].title !== null && (
                          <> — <span className="text-white">{ctx.twitchLive[ctx.selectedTwitch.channel].title}</span></>
                        )}
                        {ctx.twitchLive[ctx.selectedTwitch.channel].viewers !== null && (
                          <> · <span className="text-white">{ctx.twitchLive[ctx.selectedTwitch.channel].viewers} VIEWERS</span></>
                        )}
                      </>
                    ) : (
                      <span className="text-white">OFFLINE</span>
                    )}
                  </p>
                )}
                <iframe
                  key={ctx.selectedTwitch.channel}
                  src={`https://player.twitch.tv/?channel=${ctx.selectedTwitch.channel}&parent=mti6-gtadwiy-cockpit.netlify.app&parent=deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app&parent=localhost&autoplay=true&muted=true`}
                  title={`Twitch — ${ctx.selectedTwitch.channel}`}
                  loading="lazy"
                  allow="autoplay; fullscreen"
                  allowFullScreen
                  className="mt-1 aspect-video w-full max-w-[320px] rounded border border-white/15"
                />
                <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                  TWITCH CHANNEL — THE PLAYER SHOWS WHETHER THEY ARE LIVE RIGHT NOW. IF IT
                  SAYS OFFLINE, THEY ARE NOT STREAMING.{' '}
                  <a
                    href={`https://www.twitch.tv/${ctx.selectedTwitch.channel}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-white underline decoration-[#00B7FF] underline-offset-2"
                  >
                    OPEN ON TWITCH
                  </a>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function GlobeQuakesPanel({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      {/* v233 — live earthquakes: the USGS past-day feed,
          direct from the browser (ACAO *). Magnitude 2.5
          and up, strongest first. */}
      {ctx.viewSel.quakes && (
        <div className="pointer-events-auto self-start rounded border border-[#00B7FF]/50 bg-[#0b0b0b]/90 px-2.5 py-2 font-mono text-[11px] text-[#B8B8B8] 2xl:self-stretch">
          <span className="font-semibold text-[#00B7FF]">{globeQueryHeading('QUAKES', ctx.quakeQuery.state)}.</span>{' '}
          {ctx.quakeQuery.message}
          {ctx.quakeQuery.fetchedAt !== null && (
            <>
              {' '}
              SOURCE: USGS · FETCHED{' '}
              {new Date(ctx.quakeQuery.fetchedAt).toLocaleTimeString('en-US', { hour12: false })}
              {' '}· {globeSnapshotNote(ctx.quakeQuery.fetchedAt)}
            </>
          )}
          <button
            type="button"
            onClick={ctx.queryQuakes}
            disabled={ctx.quakeQuery.state === 'loading'}
            className="ml-2 font-semibold text-white underline decoration-[#00B7FF] underline-offset-2 disabled:opacity-50"
          >
            {ctx.quakeQuery.state === 'loading' ? 'QUERYING…' : 'QUERY QUAKES — PAST 24 H'}
          </button>
        </div>
      )}
    </>
  );
}

export function GlobeDisastersPanel({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      {/* v234 — disasters: hurricanes, volcanoes, tornadoes
          and everything else. GDACS is global (current +
          recent events, each pin carries its dates); NWS
          is US severe alerts at the map centre point.
          Amber markers are warnings, never MTI6 alerts. */}
      {ctx.viewSel.disasters && (
        <div className="pointer-events-auto self-start rounded border border-[#00B7FF]/50 bg-[#0b0b0b]/90 px-2.5 py-2 font-mono text-[11px] text-[#B8B8B8] 2xl:self-stretch">
          <span className="font-semibold text-[#00B7FF]">{globeQueryHeading('DISASTERS', ctx.disasterQuery.state)}.</span>{' '}
          {ctx.disasterQuery.message}
          {ctx.disasterQuery.fetchedAt !== null && (
            <>
              {' '}
              SOURCES: GDACS + NWS · FETCHED{' '}
              {new Date(ctx.disasterQuery.fetchedAt).toLocaleTimeString('en-US', { hour12: false })}
              {' '}· {globeSnapshotNote(ctx.disasterQuery.fetchedAt)}
            </>
          )}
          <button
            type="button"
            onClick={ctx.queryDisasters}
            disabled={ctx.disasterQuery.state === 'loading'}
            className="ml-2 font-semibold text-white underline decoration-[#00B7FF] underline-offset-2 disabled:opacity-50"
          >
            {ctx.disasterQuery.state === 'loading' ? 'QUERYING…' : 'QUERY DISASTERS'}
          </button>
          <div className="mt-1">
            GDACS = WORLD EVENTS, CURRENT + RECENT (DATES ON EACH PIN) — HURRICANES, VOLCANOES,
            FLOODS, WILDFIRES, EARTHQUAKES, DROUGHTS. NWS = SEVERE ALERTS AT THE MAP CENTRE —
            TORNADOES, HURRICANES, SEVERE STORMS. AMBER MEANS WARNING, NOT AN MTI6 ALERT.
          </div>
        </div>
      )}
    </>
  );
}

export function GlobeTimeTravelPanel({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      {/* v228 — Time travel (archive-backed): a simulated
          UTC time moves the day/night terminator (NOAA solar
          position — the same math, a different clock) and
          reads the app's own fetch archive as of that time.
          Live layers (transit, flights, weather, places, cameras, quakes, disasters)
          have no history — they keep showing the present
          and say so. */}
      {ctx.viewSel.timeTravel && (
        <div className="pointer-events-auto self-start rounded border border-[#00B7FF]/50 bg-[#0b0b0b]/90 px-2.5 py-2 font-mono text-[11px] text-[#B8B8B8] 2xl:self-stretch">
          <span className="font-semibold text-[#00B7FF]">TIME TRAVEL — ARCHIVE-BACKED.</span>{' '}
          {ctx.viewSel.simTime === null
            ? 'LIVE NOW — the terminator follows the real clock.'
            : `SIMULATED TIME — terminator computed for ${new Date(ctx.viewSel.simTime).toISOString().slice(0, 16).replace('T', ' ')} UTC.`}{' '}
          Live layers stay current; only the day/night line and the archive below respond to the chosen time.
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={ctx.simDate}
              onChange={(e) => ctx.setSimDate(e.target.value)}
              aria-label="Simulated date (UTC)"
              className="h-8 rounded border border-white/15 bg-[#101010] px-2 text-white"
            />
            <label className="flex items-center gap-1">
              <span>HOUR UTC</span>
              <input
                type="range"
                min={0}
                max={23}
                step={1}
                value={ctx.simHour}
                onChange={(e) => ctx.setSimHour(Number(e.target.value))}
                aria-label="Simulated hour (UTC)"
                className="w-24"
              />
              <span className="text-white">{String(ctx.simHour).padStart(2, '0')}:00</span>
            </label>
            <button
              type="button"
              onClick={() => {
                const d = new Date(`${ctx.simDate}T${String(ctx.simHour).padStart(2, '0')}:00:00Z`);
                if (!Number.isNaN(d.getTime())) ctx.setViewSel({ simTime: d.getTime() });
              }}
              className="font-semibold text-white underline decoration-[#00B7FF] underline-offset-2"
            >
              SET TIME
            </button>
            <button
              type="button"
              onClick={() => ctx.setViewSel({ simTime: null })}
              disabled={ctx.viewSel.simTime === null}
              className="font-semibold text-white underline decoration-[#00B7FF] underline-offset-2 disabled:opacity-50"
            >
              RETURN TO LIVE
            </button>
          </div>
          <div className="mt-1">
            ARCHIVE AS OF {ctx.viewSel.simTime === null ? 'NOW' : new Date(ctx.viewSel.simTime).toISOString().slice(0, 10)}:{' '}
            {ctx.archiveAsOf.total === 0
              ? 'ARCHIVE EMPTY ON THIS DEVICE — no governed fetches have been recorded yet, so there is nothing to replay.'
              : `${ctx.archiveAsOf.asOf} OF ${ctx.archiveAsOf.total} RECORDED FETCHES.`}
            {ctx.archiveAsOf.latest.map((e) => (
              <div key={e.id}>
                · {new Date(e.at).toISOString().slice(0, 19).replace('T', ' ')} UTC — {e.source}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export function GlobeCinematicPanel({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      {/* v228 — Cinematic camera: slow drift + smooth fly-to.
          Camera work only — it moves the view, never the
          data. The tour glides to the start address (2773
          Reservoir Ave, Bronx) and then the current focus. */}
      {ctx.viewSel.cinematic && (
        <div className="pointer-events-auto self-start rounded border border-[#00B7FF]/50 bg-[#0b0b0b]/90 px-2.5 py-2 font-mono text-[11px] text-[#B8B8B8] 2xl:self-stretch">
          <span className="font-semibold text-[#00B7FF]">CINEMATIC — CAMERA ONLY.</span>{' '}
          Slow drift + smooth fly-to. Dragging, tapping a marker, or switching CINEMATIC off takes the camera back.
          <button
            type="button"
            onClick={() => ctx.setTourActive((a) => !a)}
            className="ml-2 font-semibold text-white underline decoration-[#00B7FF] underline-offset-2"
          >
            {ctx.tourActive ? 'STOP TOUR' : 'TOUR: START ADDRESS → FOCUS'}
          </button>
          {ctx.tourActive && ' TOUR RUNNING — 3 s per stop.'}
        </div>
      )}
    </>
  );
}

export function GlobeTransitPanel({ ctx }: { ctx: WorldGlobeCtx }) {
  const selectedStop = ctx.selectedStop;
  return (
    <>
      {/* Live transit: an explicit query (never a poll) places
          real stops — the map's first sourced markers. */}
      {ctx.transitOn && (
        <div className="pointer-events-auto self-start rounded border border-[#00B7FF]/50 bg-[#0b0b0b]/90 px-2.5 py-2 font-mono text-[11px] text-[#B8B8B8] 2xl:self-stretch">
          <span className="font-semibold text-[#00B7FF]">{globeQueryHeading('TRANSIT', ctx.transitQuery.state)}.</span>{' '}
          {ctx.transitQuery.message}
          {ctx.transitQuery.fetchedAt !== null && (
            <>
              {' '}
              SOURCE: TRANSITLAND · FETCHED{' '}
              {new Date(ctx.transitQuery.fetchedAt).toLocaleTimeString('en-US', { hour12: false })}
              {' '}· {globeSnapshotNote(ctx.transitQuery.fetchedAt)}
            </>
          )}
          <button
            type="button"
            onClick={ctx.queryTransitStops}
            disabled={ctx.transitQuery.state === 'loading'}
            className="ml-2 font-semibold text-white underline decoration-[#00B7FF] underline-offset-2 disabled:opacity-50"
          >
            {ctx.transitQuery.state === 'loading' ? 'QUERYING…' : 'QUERY STOPS NEAR CENTRE'}
          </button>
          {selectedStop && (
            <div className="mt-1 hidden border-t border-white/10 pt-1 md:block">
              STOP: <span className="text-white">{selectedStop.label}</span> ·{' '}
              {selectedStop.lat.toFixed(5)}, {selectedStop.lon.toFixed(5)} · SOURCE:
              TRANSITLAND
              <button
                type="button"
                onClick={() => ctx.queryDepartures(selectedStop)}
                disabled={ctx.departures.state === 'loading'}
                className="ml-2 font-semibold text-white underline decoration-[#00B7FF] underline-offset-2 disabled:opacity-50"
              >
                {ctx.departures.state === 'loading' ? 'QUERYING…' : 'DEPARTURES'}
              </button>
              {ctx.departures.state !== 'idle' && (
                <div className="mt-1">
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
                      SOURCE: TRANSITLAND · FETCHED{' '}
                      {new Date(ctx.departures.fetchedAt).toLocaleTimeString('en-US', {
                        hour12: false,
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

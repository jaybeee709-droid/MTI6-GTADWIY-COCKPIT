/* Town cameras (owner Dec 25 19:36 EST): country -> state ->
 * town -> all live cameras in that town; Roam/Drone proximity
 * pop-ups at exact camera places. Honest status everywhere. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getWorldGeo } from '../world-data';
import {
  buildTowns, countriesOf, loadTownCamSettings, nearbyCameras,
  saveTownCamSettings, searchTowns, sourcesCovering, statesOf,
  streamsForTown, townsOf, wildlifeStreams, FISH_CAMS, assembleTown, type TownPlace, type TownStream,
} from '../town-cameras';
import type { CameraRecord } from './WorldGlobe-data';
import { WORLD_FEED_PROVIDERS } from '../world-feeds-registry';
import { loadOneMap, ONE_MAP_EVENT, saveOneMap, type OneMapState } from '../one-map';
import { approachTick, bypass, type Approach } from '../town-approach';
import { COUNTRY_SOURCE_LEGS, COUNTRY_SOURCE_QUEUE, countryCoverage, countrySourceCounts } from '../country-sources-data';
import { SAT_PROVIDERS, geoSectorForLongitude, satCounts } from '../satellite-live-feed-census';
import { HOOKUP_TYPES, hookupCounts } from '../provider-hookup-types';
import { SECTOR_LEGS, sectorLegCounts } from '../keyless-satellite-sectors';

const btn: React.CSSProperties = { minHeight: 56, borderRadius: 14, padding: '12px 16px', fontSize: 17, fontWeight: 700, border: '1px solid rgba(255,255,255,.25)', background: '#101820', color: '#fff', cursor: 'pointer', textAlign: 'left' };
const card: React.CSSProperties = { border: '1px solid rgba(255,255,255,.16)', borderRadius: 18, padding: 16, background: '#0D1218' };
const grid: React.CSSProperties = { display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', maxHeight: 420, overflowY: 'auto' };

function StreamZoom({ s, onClose }: { s: TownStream; onClose: () => void }) {
  return (
    <div role="dialog" aria-label={`${s.title} live feed`} style={{ ...card, border: '2px solid #00B7FF' }}>
      <h3 style={{ fontSize: 24, margin: '0 0 4px' }}>📹 {s.title}</h3>
      <p style={{ fontSize: 16, opacity: .9 }}>{s.place} · {s.lat.toFixed(4)}, {s.lon.toFixed(4)} · {s.channel} · status {s.status} — player shows current state</p>
      <iframe title={s.title} src={`https://www.youtube-nocookie.com/embed/${s.videoId}?autoplay=1&mute=1`}
        style={{ width: '100%', aspectRatio: '16/9', border: 0, borderRadius: 14, background: '#000' }}
        allow="autoplay; encrypted-media" allowFullScreen />
      <p style={{ fontSize: 15, opacity: .85 }}>🤖 Bots become everything in this live video — people slightly not them, vehicles, objects, animals, buildings. Pick bot + form in Settings → Design → Bot Lab → Become.</p>
      <button style={btn} onClick={onClose}>✕ CLOSE FEED</button>
    </div>
  );
}

export function TownCamerasPanel() {
  const towns = useMemo(() => buildTowns(getWorldGeo()), []);
  const countries = useMemo(() => countriesOf(getWorldGeo(), towns), [towns]);
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [town, setTown] = useState<TownPlace | null>(null);
  const [query, setQuery] = useState('');
  const [zoom, setZoom] = useState<TownStream | null>(null);
  const [traffic, setTraffic] = useState<CameraRecord[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [stamp, setStamp] = useState(0);
  const states = country ? statesOf(towns, country) : [];
  const townList = country ? townsOf(towns, country, state || undefined) : [];
  const streams = town ? streamsForTown(town) : [];
  const sources = town ? sourcesCovering(town) : [];
  const providers = town ? WORLD_FEED_PROVIDERS.filter((p) =>
    p.region.toLowerCase().includes(town.country.toLowerCase())
    || p.region.toLowerCase().includes(town.town.toLowerCase())
    || p.region === 'World' || p.region.includes('World')) : [];

  const pickTown = (t: TownPlace) => {
    setTown(t); setTraffic(null); setZoom(null);
    saveOneMap({ lat: t.lat, lon: t.lon, placeLabel: `${t.town}${t.state ? `, ${t.state}` : ''}, ${t.country}` });
  };
  const loadTraffic = async () => {
    if (!town) return;
    setBusy(true);
    const { fetchFor } = await import('./WorldGlobe-camera-sources-2');
    const rows: CameraRecord[] = [];
    await Promise.all(sources.map(async (s) => {
      try { rows.push(...(await fetchFor(s, town)).map((r) => r.rec)); } catch { /* honest empty */ }
    }));
    setTraffic(rows.slice(0, 60)); setStamp(Date.now()); setBusy(false);
  };

  return (
    <section style={card} aria-label="Live cameras by country state town">
      <h2 style={{ fontSize: 26, margin: '0 0 4px' }}>🌍 Live Cameras — Country → State → Town</h2>
      <p style={{ fontSize: 16, opacity: .9 }}>
        Pick a country, its states/regions pop up, pick one, its towns pop up,
        pick the town and every catalogued live camera there pops up.
        {' '}{countries.length} countries · {towns.length} towns in catalog.
      </p>
      <section aria-label="Per-country sources A to Z" data-testid="country-sources" style={{ marginBottom: 14 }}>
        <h3 style={{ fontSize: 21 }}>🌐 Every country — map, satellite, live feeds, news, social sources</h3>
        <p style={{ fontSize: 16 }}>
          Mapping + satellite: YES, every country, free — OpenStreetMap streets, Esri dated satellite,
          NASA GIBS/GOES near-live, Cesium Earth. Google Maps/Street View is licensed + billing, parked
          under the no-card rule, never scraped. Live cameras, news and social vary by country —
          counted below, gaps named, official embeds/APIs only.
          Countries catalogued {countrySourceCounts().countries} · news {countrySourceCounts().news} ·
          house portals {countrySourceCounts().portals} · directories {countrySourceCounts().directory} ·
          currencies {countrySourceCounts().currency} · source legs {countrySourceCounts().legs}
          ({countrySourceCounts().keylessLegs} keyless live).
        </p>
        {COUNTRY_SOURCE_LEGS.map((l) => (
          <p key={l.category} style={{ fontSize: 15, opacity: l.gate === 'KEYLESS_LIVE' ? 1 : 0.78 }}>
            <strong>{l.gate === 'KEYLESS_LIVE' ? '●' : '◐'} {l.category}</strong> [{l.gate}] — {l.providers}. {l.note}
          </p>))}
        <p style={{ fontSize: 15 }}><strong>Get-together queue:</strong> {COUNTRY_SOURCE_QUEUE.join(' · ')}</p>
        <div data-testid="satellite-census">
          <h4 style={{ fontSize: 19 }}>🛰️ Satellites + live feeds census — every country</h4>
          <p style={{ fontSize: 15 }}>
            {satCounts().total} providers: {satCounts().wiredFree} wired free · {satCounts().keyStored} key stored not connected ·
            {' '}{satCounts().notConnected} not connected · {satCounts().skipPaid} paid skip · {satCounts().park} park/verify ·
            {' '}{satCounts().dead} dead. No live satellite video anywhere: GEO weather stills every ~10-15 min
            (GOES Americas · Meteosat Europe/Africa/Indian Ocean · Himawari Asia/Pacific), optical/SAR dated scenes,
            live only planes/ships/cameras/radar/tracking.
            {town ? ` ${town.town} sky sector: ${geoSectorForLongitude(town.lon).sector}.` : ''}
          </p>
          <p style={{ fontSize: 15 }}>
            Hookup types a provider can connect by: {hookupCounts().total} ({hookupCounts().present} present seam ·
            {' '}{hookupCounts().partial} partial · {hookupCounts().missingGated} missing/gated) —{' '}
            {HOOKUP_TYPES.map((h) => h.name).join(' · ')}.
          </p>
          <p style={{ fontSize: 14, opacity: .85 }} data-testid="keyless-satellite-sectors">
            Keyless sector legs: {sectorLegCounts().plannerReady} planner-ready not connected ·{' '}
            {sectorLegCounts().alreadyWired} already wired · {sectorLegCounts().verifySlots} verify-id slots
            (NO_DATA, no guessed layer) —{' '}
            {SECTOR_LEGS.filter((l) => l.state === 'PLANNER_READY_NOT_CONNECTED')
              .map((l) => l.label).join(' · ')}.
            {' '}GOES-West/Himawari via NASA GIBS, Meteosat via EUMETView, no key/account;
            dated stills, never live; planner builds the request, viewer tap sends it.
          </p>
          <p style={{ fontSize: 14, opacity: .85 }}>
            Free get-next: {SAT_PROVIDERS.filter((p) => p.verdict === 'GET_FREE' && p.state === 'NOT_CONNECTED')
              .slice(0, 12).map((p) => p.name).join(' · ')}.
          </p>
        </div>
        <div style={{ ...grid, maxHeight: 300 }} role="list" aria-label="Country coverage A to Z">
          {countryCoverage().map((c) => (
            <button key={c.country} style={btn} onClick={() => setCountry(c.country)}>
              {c.country}<br />
              <small>
                {c.news ? '📰 news ✓' : '📰 news gap'} · {c.portals ? '🏠 portals ✓' : '🏠 gap'} ·
                {c.directory ? ' 📖 directory ✓' : ' 📖 gap'} · {c.currency ? '💱 currency ✓' : '💱 gap'}
                <br />Gaps: {c.gaps.join('; ')}
              </small>
            </button>))}
        </div>
      </section>
      <nav aria-label="Breadcrumb" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <button style={btn} onClick={() => { setCountry(''); setState(''); setTown(null); }}>🌍 ALL COUNTRIES</button>
        {country && <button style={btn} onClick={() => { setState(''); setTown(null); }}>{country}</button>}
        {state && <button style={btn} onClick={() => setTown(null)}>{state}</button>}
        {town && <span style={{ ...btn, background: '#00B7FF', color: '#000' }}>📍 {town.town}</span>}
      </nav>
      <input aria-label="Search towns" placeholder="🔎 Search town / state / country…"
        value={query} onChange={(e) => setQuery(e.target.value)}
        style={{ width: '100%', minHeight: 56, borderRadius: 12, padding: '12px 14px', fontSize: 17, background: '#0B0F14', color: '#fff', border: '1px solid rgba(255,255,255,.3)', marginBottom: 10, boxSizing: 'border-box' }} />
      {query.trim() && (
        <div style={grid} role="list" aria-label="Town search results">
          {searchTowns(towns, query).map((t) => (
            <button key={t.id} style={btn} onClick={() => { setCountry(t.country); setState(t.state); pickTown(t); setQuery(''); }}>
              📍 {t.town}<br /><small>{t.state ? `${t.state}, ` : ''}{t.country}</small>
            </button>))}
          {searchTowns(towns, query).length === 0 && <p>NO_DATA — no catalogued town matches. Live search providers deepen coverage.</p>}
        </div>
      )}
      {!country && !query.trim() && (
        <div style={grid} role="list" aria-label="Countries A to Z">
          {countries.map((c) => (
            <button key={c.name} style={btn} onClick={() => setCountry(c.name)}>
              {c.name}<br /><small>{c.towns} towns in catalog</small>
            </button>))}
        </div>
      )}
      {country && !town && (
        <>
          {states.length > 0 && (
            <>
              <h3 style={{ fontSize: 20 }}>States / regions in {country}</h3>
              <div style={grid} role="list" aria-label="States">
                <button style={{ ...btn, background: !state ? '#00B7FF' : '#101820', color: !state ? '#000' : '#fff' }} onClick={() => setState('')}>ALL OF {country.toUpperCase()}</button>
                {states.map((s) => (
                  <button key={s.name} style={{ ...btn, background: state === s.name ? '#00B7FF' : '#101820', color: state === s.name ? '#000' : '#fff' }}
                    onClick={() => setState(s.name)}>{s.name}<br /><small>{s.towns} towns</small></button>))}
              </div>
            </>
          )}
          {states.length === 0 && <p style={{ opacity: .85 }}>No state/region catalog for {country} yet — towns directly:</p>}
          <h3 style={{ fontSize: 20 }}>Towns{state ? ` in ${state}` : ` in ${country}`}</h3>
          <div style={grid} role="list" aria-label="Towns">
            {townList.map((t) => (
              <button key={t.id} style={btn} onClick={() => pickTown(t)}>
                📍 {t.town}<br /><small>{streamsForTown(t).length} stream cams · {sourcesCovering(t).length} sources</small>
              </button>))}
            {townList.length === 0 && <p>NO_DATA — no towns catalogued in {country} yet.</p>}
          </div>
        </>
      )}
      {town && (
        <div style={{ display: 'grid', gap: 12 }}>
          <h3 style={{ fontSize: 24, margin: 0 }}>📹 {town.town}{town.state ? `, ${town.state}` : ''}, {town.country} — live cameras</h3>
          <p style={{ margin: 0, opacity: .9, fontSize: 16 }}>
            Exact centre {town.lat.toFixed(4)}, {town.lon.toFixed(4)} · {streams.length} place streams in catalog ·
            {' '}{sources.length} public camera sources cover here ({sources.map((s) => s.label).join(', ') || 'none'})
          </p>
          {zoom && <StreamZoom s={zoom} onClose={() => setZoom(null)} />}
          <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))' }}>
            {streams.map((s) => (
              <button key={s.id} style={btn} onClick={() => setZoom(s)}>
                📹 {s.title}<br /><small>{s.place} · {s.lat.toFixed(4)}, {s.lon.toFixed(4)} · {s.status}</small>
              </button>))}
          </div>
          {streams.length === 0 && <p style={{ fontSize: 17 }}>NO_DATA — no catalogued place streams in {town.town} yet. Traffic/public sources below; provider queue deepens this town.</p>}
          <button style={{ ...btn, background: '#00B7FF', color: '#000', textAlign: 'center' }} disabled={busy || sources.length === 0} onClick={loadTraffic}>
            {busy ? 'LOADING CAMERAS…' : `▶ LOAD ALL PUBLIC CAMERAS IN ${town.town.toUpperCase()} (${sources.length} sources)`}
          </button>
          {traffic !== null && (
            <>
              <p style={{ margin: 0 }}>{traffic.length} cameras answered{stamp ? ` · ${new Date(stamp).toLocaleTimeString()}` : ''} · stills NEAR-LIVE, never claimed live video</p>
              <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
                {traffic.map((c) => (
                  <article key={c.id} style={card}>
                    <strong>{c.label}</strong>
                    <p style={{ margin: '4px 0', fontSize: 15 }}>{c.area ?? town.town} · {c.lat.toFixed(4)}, {c.lon.toFixed(4)} · {c.source} · NEAR-LIVE STILL</p>
                    {c.openLabel || !c.imageUrl.startsWith('https://')
                      ? <a href={c.imageUrl} target="_blank" rel="noreferrer" style={{ color: '#00B7FF', fontWeight: 800 }}>{c.openLabel ?? 'OPEN SNAPSHOT'} ↗</a>
                      : <img src={c.imageUrl} alt={`${c.label} camera still`} loading="lazy" style={{ width: '100%', borderRadius: 10 }} />}
                  </article>))}
              </div>
              {traffic.length === 0 && <p>NOT_CONNECTED — no source answered for {town.town} right now. Try again or pick a nearby town.</p>}
            </>
          )}
          <details>
            <summary style={{ fontSize: 17, fontWeight: 800, cursor: 'pointer', minHeight: 56 }}>Provider queue for {town.country} ({providers.length})</summary>
            {providers.map((p) => (
              <p key={p.id} style={{ fontSize: 15 }}><b>{p.label}</b> · {p.region} · {p.truth} · {p.coverageNote}</p>))}
            {providers.length === 0 && <p>NO_DATA — no provider row yet for this country.</p>}
          </details>
        </div>
      )}
    </section>
  );
}

/* Free Roam / Drone: as you go by/over a camera place it pops up. */
export function CameraProximityPopups() {
  const [settings, setSettings] = useState(loadTownCamSettings);
  const [pos, setPos] = useState(() => { const m = loadOneMap(); return { lat: m.lat, lon: m.lon, label: m.placeLabel }; });
  const [approach, setApproach] = useState<Approach | null>(null);
  const [zoom, setZoom] = useState<TownStream | null>(null);
  const dismissed = useRef<Record<string, number>>({});
  const near = useMemo(() => nearbyCameras(pos, settings.radiusKm), [pos, settings.radiusKm]);

  useEffect(() => {
    const on = (e: Event) => {
      const m = (e as CustomEvent<OneMapState>).detail;
      if (m) setPos({ lat: m.lat, lon: m.lon, label: m.placeLabel });
    };
    window.addEventListener(ONE_MAP_EVENT, on);
    return () => window.removeEventListener(ONE_MAP_EVENT, on);
  }, []);
  useEffect(() => {
    if (!settings.proximityPopups || near.length === 0) { setApproach(null); return; }
    const c = near[0];
    if ((dismissed.current[c.id] ?? 0) > Date.now()) return;
    setApproach((prev) => approachTick(prev, {
      name: c.title, kind: 'CITY', lat: c.lat, lon: c.lon, radiusKm: settings.radiusKm,
    } as Approach['place'], pos, Date.now()));
  }, [near, pos, settings]);

  const set = (p: Partial<typeof settings>) => {
    const n = { ...settings, ...p }; setSettings(n); saveTownCamSettings(n);
  };
  const cam = near[0];
  return (
    <section style={{ ...card, textAlign: 'left', width: '100%' }} aria-label="Camera proximity pop-ups">
      <h3 style={{ fontSize: 22, margin: '0 0 4px' }}>📹 Cameras as you roam / fly</h3>
      <p style={{ fontSize: 16, opacity: .9 }}>
        You are near {pos.label} ({pos.lat.toFixed(3)}, {pos.lon.toFixed(3)}).
        Go by or over a camera place and it pops up here with its exact place.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button style={btn} aria-pressed={settings.proximityPopups}
          onClick={() => set({ proximityPopups: !settings.proximityPopups })}>
          POP-UPS {settings.proximityPopups ? 'ON' : 'OFF'}
        </button>
        {[5, 25, 60].map((r) => (
          <button key={r} style={{ ...btn, background: settings.radiusKm === r ? '#00B7FF' : '#101820', color: settings.radiusKm === r ? '#000' : '#fff' }}
            aria-pressed={settings.radiusKm === r} onClick={() => set({ radiusKm: r })}>{r} KM</button>))}
        <button style={btn} aria-pressed={settings.trafficLayer} onClick={() => set({ trafficLayer: !settings.trafficLayer })}>🚗 TRAFFIC MOVING {settings.trafficLayer ? 'ON' : 'OFF'}</button>
        <button style={btn} aria-pressed={settings.peopleLayer} onClick={() => set({ peopleLayer: !settings.peopleLayer })}>🧍 PEOPLE {settings.peopleLayer ? 'ON' : 'OFF'}</button>
        <button style={btn} aria-pressed={settings.animalsLayer} onClick={() => set({ animalsLayer: !settings.animalsLayer })}>🐘 ANIMALS {settings.animalsLayer ? 'ON' : 'OFF'}</button>
        <button style={btn} aria-pressed={settings.fishLayer} onClick={() => set({ fishLayer: !settings.fishLayer })}>🐠 FISH / UNDERWATER {settings.fishLayer ? 'ON' : 'OFF'}</button>
        <button style={btn} aria-pressed={settings.mimicForms}
          onClick={() => set({ mimicForms: !settings.mimicForms })}>
          🤖 BOTS BECOME EVERYTHING {settings.mimicForms ? 'ON' : 'OFF'}
        </button>
      </div>
      {settings.trafficLayer && <p style={{ fontSize: 15, opacity: .85 }}>🚗 Traffic moving: vehicle flow from traffic cameras/feeds where wired (NEAR-LIVE stills + town wall LOAD ALL); where no feed answers, flow is SIMULATED, labelled.</p>}
      {settings.peopleLayer && <p style={{ fontSize: 15, opacity: .85 }}>🧍 People: visible in live feeds; in Roam/Drone bots mimic general appearance, slightly not them.</p>}
      {settings.animalsLayer && (
        <div style={{ display: 'grid', gap: 8 }}>
          <strong>🐘 Real animals — wildlife live cams ({wildlifeStreams().length} in catalog)</strong>
          {wildlifeStreams().slice(0, 6).map((w) => (
            <button key={w.id} style={btn} onClick={() => setZoom(w)}>🐘 {w.title}<br /><small>{w.place} · {w.status}</small></button>))}
        </div>)}
      {settings.fishLayer && (
        <div style={{ display: 'grid', gap: 8 }}>
          <strong>🐠 Real fish in the water — underwater / aquarium cams</strong>
          {FISH_CAMS.map((f) => (
            <a key={f.id} href={f.url} target="_blank" rel="noreferrer" style={{ ...btn, textDecoration: 'none', display: 'block' }}>
              {f.label}<br /><small>{f.place} · {f.status} official cam ↗</small></a>))}
        </div>)}
      {settings.mimicForms && (
        <p style={{ fontSize: 15, opacity: .85 }}>In live videos bots become people (slightly not them), vehicles, objects, animals and buildings — pick each bot + form in Settings → Design → Bot Lab → Become. Simulation forms, nameplates kept.</p>
      )}
      {zoom && <StreamZoom s={zoom} onClose={() => setZoom(null)} />}
      {settings.proximityPopups && cam && approach?.state === 'TOGGLE_SHOWN' && !zoom && (
        <div role="alert" style={{ ...card, border: '3px solid #00B7FF', marginTop: 10 }}>
          <strong style={{ fontSize: 20 }}>📹 Camera here: {cam.title}</strong>
          <p style={{ fontSize: 16 }}>{cam.place} · exact {cam.lat.toFixed(4)}, {cam.lon.toFixed(4)} · {cam.distKm.toFixed(1)} km from you · {cam.status}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button style={{ ...btn, background: '#00B7FF', color: '#000' }} onClick={() => setZoom(cam)}>▶ OPEN FEED</button>
            <button style={btn} onClick={() => {
              dismissed.current[cam.id] = Date.now() + 10 * 60 * 1000;
              setApproach((a) => (a ? bypass(a) : a));
            }}>KEEP GOING — DISMISS</button>
          </div>
        </div>
      )}
      {(() => { const a = assembleTown(pos, buildTowns(getWorldGeo())); return a ? (
        <div style={{ ...card, border: '2px solid #8B5CFF', marginTop: 10 }} aria-label="Town live feed assembly">
          <strong style={{ fontSize: 20 }}>🤖 Bots assembled {a.town.town} live feeds</strong>
          <p style={{ fontSize: 16 }}>{a.town.town}{a.town.state ? `, ${a.town.state}` : ''}, {a.town.country} · {a.distKm.toFixed(1)} km · {a.streams.length} place streams · {a.sources.length} traffic/public sources ({a.sources.map((x) => x.label).join(', ') || 'none — NO_DATA'}) · wildlife {wildlifeStreams().length} · fish {FISH_CAMS.length} official cams</p>
          <div style={{ display: 'grid', gap: 8 }}>
            {a.streams.slice(0, 4).map((w) => (
              <button key={w.id} style={btn} onClick={() => setZoom(w)}>📹 {w.title}<br /><small>{w.place} · {w.channel} · {w.status}</small></button>))}
            {a.streams.length === 0 && <p>NO_DATA — no catalogued streams in {a.town.town} yet; sources/provider queue deepen it, nothing invented.</p>}
          </div>
          {a.next && <p style={{ fontSize: 15, opacity: .85 }}>⏭️ Next town prefetch: {a.next.town}, {a.next.country} — bots ready its feeds as you arrive.</p>}
        </div>) : null; })()}
      {near.length > 0 ? (
        <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
          {near.slice(0, 8).map((c) => (
            <button key={c.id} style={btn} onClick={() => setZoom(c)}>
              📹 {c.title} — {c.distKm.toFixed(1)} km<br /><small>{c.place} · {c.lat.toFixed(4)}, {c.lon.toFixed(4)}</small>
            </button>))}
        </div>
      ) : <p style={{ fontSize: 16 }}>NO_DATA — no catalogued camera within {settings.radiusKm} km. Move on the map / GPS and cameras pop up as you pass their places.</p>}
    </section>
  );
}

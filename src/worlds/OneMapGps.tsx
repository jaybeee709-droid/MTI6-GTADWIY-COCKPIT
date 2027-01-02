/* OneMapGps (owner Dec 25, 2026): the GPS button zooms up this
 * full-screen GPS map — ONE map shared with World Map / Crypto
 * Globe / Earnings / World Engine / Free-Roam (src/one-map.ts).
 * Scrollable selector: only residents / only businesses / only
 * exchanges / only earning / all. Selecting pins every place of
 * that kind on the map. Tap the map to drop a precise pin; the
 * pin selector zooms up: NAVIGATE (your character in Free-Roam
 * gets there) or TELEPHONE. Direction arrows guide you.
 *
 * Honesty: residents are SIMULATED spawned public people — no
 * real-person tracking, ever. Exchanges are DISCOVERED city-level
 * places from the one-map catalog. Businesses are queried live
 * from keyless OpenStreetMap Nominatim ONLY on the owner's tap
 * (selecting the filter or QUERY), real lat/lon, phone only when
 * the record carries one; failure/empty = honest NO_DATA, never
 * invented. Earning has no recorded places shipped: NO_DATA,
 * never $0, zero pins. TELEPHONE is a tel: link only when a real
 * number is in the record — the owner's tap dials, never auto.
 * MY LOCATION is one-shot geolocation on tap, no position watching.
 * Double-tap zooms the one-map ladder; at the top step the next
 * double-tap enters Free-Roam at the pin (or centre). The +/-
 * buttons zoom deeper than the ladder so local residents and
 * businesses separate instead of stacking on the centre. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import {
  loadOneMap, saveOneMap, EXCHANGES, exchangePlaceLabel,
  simulatedResidents, distKm, bearingDeg, compass8, projectPct,
  nextZoomStep, type GpsFilter, type OneMapPin,
} from '../one-map';
import { setDeviceOneShotPosition } from '../gps/store';
import {
  GPS_CATEGORIES, gpsCategory, CATALOGS, listingLinks, INVEST_JOIN,
  TRAIN_ROUTES, FLIGHT_ROUTES, routePosition, loadHomes, saveHome,
  MY_HOMES_KEY, FAMILY_HOMES_KEY, type CatalogPlace,
} from '../gps-categories';
import {
  providersForCategory, HOUSE_PORTALS_BY_COUNTRY, DIRECTORY_BY_COUNTRY,
} from '../gps-providers';

type PinKind = GpsFilter | 'pin';
interface GpsPin extends OneMapPin {
  kind: PinKind; detail?: string; price?: string;
  links?: Array<{ label: string; url: string }>; heading?: number;
}
type BizState = 'not-queried' | 'loading' | 'ok' | 'empty' | 'error';

const FILTERS = GPS_CATEGORIES;
const KIND_ICON: Record<string, string> = Object.fromEntries(
  [...GPS_CATEGORIES.map((c) => [c.id, c.icon] as const), ['pin', '📍'] as const]);
/* +/- button zooms: the double-tap ladder, then deeper local
 * steps (span 360/zoom degrees) so nearby pins separate. */
const BUTTON_ZOOMS = [1, 1.6, 2.5, 4, 6.5, 12, 25, 50, 100, 250, 600, 1500, 3600, 7200];
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const fmtKm = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m` : km < 100 ? `${km.toFixed(1)} km` : `${Math.round(km).toLocaleString()} km`);
/* A telephone number is real only if it sanitizes to a dialable
 * shape; anything else stays honest NOT_CONNECTED. */
const dialable = (phone?: string): string | null => {
  if (!phone) return null;
  const clean = phone.replace(/[^+0-9]/g, '');
  return /^\+?\d{7,15}$/.test(clean) ? clean : null;
};

const CSS = `
.omg-sheet{animation:omg-zoom-up .28s ease-out}
@keyframes omg-zoom-up{from{transform:translateY(46%) scale(.92);opacity:0}to{transform:translateY(0) scale(1);opacity:1}}
.omg-arrow{transition:transform .3s ease-out}
.omg-scroll{scrollbar-width:thin}
@media (prefers-reduced-motion: reduce){
  .omg-sheet{animation:none}
  .omg-arrow{transition:none}
}`;

export function OneMapGps({ onFreeRoam, onClose }: {
  onFreeRoam: (lat: number, lon: number, label: string) => void;
  onClose: () => void;
}) {
  const [initial] = useState(loadOneMap);
  const [centre, setCentre] = useState({ lat: initial.lat, lon: initial.lon });
  const [placeLabel, setPlaceLabel] = useState(initial.placeLabel);
  const [zoom, setZoom] = useState(clamp(initial.zoom || 1, 1, 7200));
  const [filter, setFilter] = useState<GpsFilter>(initial.filter);
  const [pin, setPin] = useState<GpsPin | null>(
    initial.pin ? { ...initial.pin, kind: 'pin', detail: 'Saved one-map pin' } : null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [biz, setBiz] = useState<GpsPin[]>([]);
  const [bizState, setBizState] = useState<BizState>('not-queried');
  const [bizCentre, setBizCentre] = useState<string>('');
  const [osm, setOsm] = useState<Partial<Record<GpsFilter, GpsPin[]>>>({});
  const [osmState, setOsmState] = useState<Partial<Record<GpsFilter, BizState>>>({});
  const [homesTick, setHomesTick] = useState(0);
  const [tick, setTick] = useState(0);
  const [liveFlights, setLiveFlights] = useState<GpsPin[] | null>(null);
  const reducedMotion = typeof window !== 'undefined'
    && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [msg, setMsg] = useState('');
  const tapRef = useRef<{ t: number; x: number; y: number; timer: number } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!document.getElementById('mti6-onemap-gps-css')) {
      const el = document.createElement('style');
      el.id = 'mti6-onemap-gps-css';
      el.textContent = CSS;
      document.head.appendChild(el);
    }
    saveOneMap({ map: 'gps' });
    return () => { abortRef.current?.abort(); if (tapRef.current) window.clearTimeout(tapRef.current.timer); };
  }, []);

  /* model train/plane movement (paused: reduced motion/Eye Comfort) */
  useEffect(() => {
    if ((filter !== 'trains' && filter !== 'flights') || reducedMotion) return;
    if (document.documentElement.hasAttribute('data-eye-comfort')) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [filter, reducedMotion]);

  /* ---- view window: span 360/zoom lon, 180/zoom lat, centred
   * on the one-map centre, clamped inside the world. Pins are
   * projected with projectPct relative to the window's top-left:
   * x% = (projectPct(pin).x - projectPct(topLeft).x) * zoom. */
  const lonSpan = 360 / zoom;
  const latSpan = 180 / zoom;
  const winLon = lonSpan >= 360 ? 0 : clamp(centre.lon, -180 + lonSpan / 2, 180 - lonSpan / 2);
  const winLat = latSpan >= 180 ? 0 : clamp(centre.lat, -90 + latSpan / 2, 90 - latSpan / 2);
  const topLeft = projectPct(winLat + latSpan / 2, winLon - lonSpan / 2);
  const project = (lat: number, lon: number) => {
    const p = projectPct(lat, lon);
    return { x: (p.x - topLeft.x) * zoom, y: (p.y - topLeft.y) * zoom };
  };
  const inView = (lat: number, lon: number) => {
    const p = project(lat, lon);
    return p.x >= -2 && p.x <= 102 && p.y >= -2 && p.y <= 102;
  };

  /* ---- pin sets per kind (honest sources only) ---- */
  const residents = useMemo<GpsPin[]>(() => simulatedResidents(centre).map((r) => ({
    lat: r.lat, lon: r.lon, label: r.label, kind: 'residents' as const,
    detail: 'SIMULATED spawned public person — game resident, not a real person, no tracking',
  })), [centre]);
  const exchanges = useMemo<GpsPin[]>(() => EXCHANGES.map((e) => ({
    lat: e.lat, lon: e.lon, label: e.name, kind: 'exchanges' as const,
    detail: `${e.kind === 'crypto' ? 'Crypto' : 'Stock'} exchange · ${exchangePlaceLabel(e)} · DISCOVERED city-level`,
  })), []);
  /* Earning: app records only — no recorded earning places with
   * coordinates are shipped: zero pins, honest NO_DATA, never $0. */
  const earning: GpsPin[] = [];
  const catalogPins = (places: CatalogPlace[], kind: GpsFilter): GpsPin[] =>
    places.map((pl) => ({ lat: pl.lat, lon: pl.lon, label: pl.name, kind, detail: pl.detail }));
  const myHomes = useMemo<GpsPin[]>(() => loadHomes(MY_HOMES_KEY).map((h) => ({
    lat: h.lat, lon: h.lon, label: h.label, kind: 'my-homes' as const,
    detail: 'My home — your app record', ...(h.phone ? { phone: h.phone } : {}),
  })), [homesTick]);
  const familyHomes = useMemo<GpsPin[]>(() => loadHomes(FAMILY_HOMES_KEY).map((h) => ({
    lat: h.lat, lon: h.lon, label: h.label, kind: 'family-homes' as const,
    detail: 'Family home — your app record', ...(h.phone ? { phone: h.phone } : {}),
  })), [homesTick]);
  const opportunities = useMemo<GpsPin[]>(() => {
    let recs: GpsPin[] = [];
    try {
      const rows = JSON.parse(localStorage.getItem('mti6_opportunities_v1') ?? '[]') as
        Array<{ title?: string; label?: string; lat?: number; lon?: number }>;
      if (Array.isArray(rows)) recs = rows
        .filter((r) => typeof r.lat === 'number' && typeof r.lon === 'number')
        .map((r) => ({ lat: r.lat as number, lon: r.lon as number,
          label: r.title ?? r.label ?? 'Opportunity', kind: 'opportunities' as const,
          detail: 'Opportunity record — prepare-only, you approve' }));
    } catch { recs = []; }
    return [...recs, ...catalogPins(INVEST_JOIN, 'opportunities')];
  }, []);
  const nowSec = Date.now() / 1000 + tick;
  const modelPins = (routes: typeof TRAIN_ROUTES, kind: 'trains' | 'flights'): GpsPin[] =>
    routes.flatMap((r, i) => {
      const pos = routePosition(r, nowSec, i * 0.37);
      return [
        { lat: pos.lat, lon: pos.lon, label: `${kind === 'trains' ? '🚆' : '✈️'} ${r.name}`,
          kind, heading: pos.heading,
          detail: `SIMULATED model ${kind === 'trains' ? 'train' : 'plane'} on route ${r.from.name} → ${r.to.name} — not real-time position. Fare price NOT_CONNECTED (no keyless fare feed).`,
          price: 'Fare: NO_DATA / NOT_CONNECTED — official site has real prices now or later',
          links: [{ label: kind === 'trains' ? '🚆 Official train site — routes + prices' : '✈️ Google Flights — best prices', url: r.official }] },
        { lat: r.from.lat, lon: r.from.lon, label: r.from.name, kind,
          detail: `Route start · ${r.name} · DISCOVERED` },
        { lat: r.to.lat, lon: r.to.lon, label: r.to.name, kind,
          detail: `Route end · ${r.name} · DISCOVERED` },
      ];
    });
  const trainPins = modelPins(TRAIN_ROUTES, 'trains');
  const flightPins = liveFlights ?? modelPins(FLIGHT_ROUTES, 'flights');
  const pinsFor = (f: GpsFilter): GpsPin[] => {
    if (f === 'residents') return residents;
    if (f === 'businesses') return biz;
    if (f === 'exchanges') return exchanges;
    if (f === 'earning') return earning;
    if (f === 'my-homes') return myHomes;
    if (f === 'family-homes') return familyHomes;
    if (f === 'opportunities') return opportunities;
    if (f === 'trains') return trainPins;
    if (f === 'flights') return flightPins;
    if (CATALOGS[f]) return catalogPins(CATALOGS[f] as CatalogPlace[], f);
    if (osm[f]) return osm[f] as GpsPin[];
    return [];
  };
  const pins: GpsPin[] = filter === 'all'
    ? [...residents, ...biz, ...exchanges, ...earning, ...myHomes, ...familyHomes]
    : pinsFor(filter);
  const visiblePins = pins.filter((p) => inView(p.lat, p.lon));
  const bizStale = bizState !== 'not-queried' && bizCentre !== `${centre.lat.toFixed(3)},${centre.lon.toFixed(3)}`;

  /* ---- businesses: keyless Nominatim, explicit tap only ---- */
  const queryBusinesses = async (c = centre) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setBizState('loading');
    setMsg('');
    const d = 0.05; // ~5 km box around the centre
    const viewbox = [c.lon - d, c.lat + d, c.lon + d, c.lat - d].map((v) => v.toFixed(5)).join(',');
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=20&extratags=1&bounded=1&viewbox=${viewbox}&q=shop`;
    try {
      const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = (await res.json()) as Array<{
        lat: string; lon: string; name?: string; display_name?: string;
        extratags?: Record<string, string>;
      }>;
      const found: GpsPin[] = rows
        .map((r): GpsPin | null => {
          const lat = parseFloat(r.lat); const lon = parseFloat(r.lon);
          if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
          const phone = r.extratags?.phone ?? r.extratags?.['contact:phone'];
          return {
            lat, lon, kind: 'businesses' as const,
            label: r.name || (r.display_name ?? 'Business').split(',')[0],
            detail: `${r.display_name ?? ''} · OpenStreetMap (Nominatim)`,
            ...(phone ? { phone } : {}),
          };
        })
        .filter((p): p is GpsPin => p !== null);
      setBiz(found);
      setBizCentre(`${c.lat.toFixed(3)},${c.lon.toFixed(3)}`);
      setBizState(found.length ? 'ok' : 'empty');
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setBiz([]);
      setBizState('error');
    }
  };

  /* ---- local places: keyless Overpass (CORS-open), owner tap
   * only, small box around centre, fallback mirror, NO_DATA on
   * failure — never invented. Prices NO_DATA (OSM has none). ---- */
  const OSM_TAGS: Partial<Record<GpsFilter, string>> = {
    houses: 'nwr["building"~"^(house|residential|apartments|detached|terrace)$"]',
    'gas-ev': 'nwr["amenity"~"^(fuel|charging_station)$"]',
    stays: 'nwr["tourism"~"^(hotel|motel|hostel|guest_house|apartment|chalet|camp_site|caravan_site)$"]',
    parks: 'nwr["leisure"~"^(park|nature_reserve|water_park)$"];nwr["tourism"="theme_park"]',
    beaches: 'nwr["natural"="beach"]',
    land: 'nwr["landuse"~"^(meadow|farmland|grass)$"]',
  };
  const queryOsm = async (f: GpsFilter) => {
    const tags = OSM_TAGS[f];
    if (!tags) return;
    setOsmState((st) => ({ ...st, [f]: 'loading' }));
    const d = 0.06;
    const bbox = `${(centre.lat - d).toFixed(5)},${(centre.lon - d).toFixed(5)},${(centre.lat + d).toFixed(5)},${(centre.lon + d).toFixed(5)}`;
    const q = `[out:json][timeout:25];(${tags.split(';').map((t) => `${t}(${bbox});`).join('')});out center 40;`;
    const hosts = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
    for (const host of hosts) {
      try {
        const res = await fetch(host, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(q)}`,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { elements?: Array<{
          lat?: number; lon?: number; center?: { lat: number; lon: number };
          tags?: Record<string, string>;
        }> };
        const when = new Date().toLocaleString();
        const found: GpsPin[] = (data.elements ?? []).flatMap((el): GpsPin[] => {
          const lat = el.lat ?? el.center?.lat; const lon = el.lon ?? el.center?.lon;
          if (typeof lat !== 'number' || typeof lon !== 'number') return [];
          const t = el.tags ?? {};
          const phone = t.phone ?? t['contact:phone'];
          const kindWord = t.amenity === 'charging_station' ? 'EV charging'
            : t.amenity === 'fuel' ? 'Gas station' : t.tourism ?? t.leisure ?? t.natural ?? t.building ?? t.landuse ?? f;
          return [{
            lat, lon, kind: f,
            label: t.name ?? `${gpsCategory(f).label.replace(/^[^ ]+ /, '')} (${kindWord})`,
            detail: `${kindWord}${t.operator ? ` · ${t.operator}` : ''}${t['addr:street'] ? ` · ${t['addr:street']}` : ''} · OpenStreetMap fetched ${when}${f === 'houses' ? ' · house building — sale status/price NO_DATA, official listings below' : ''}${f === 'land' ? ' · open land — sale status/price NO_DATA, official listings below' : ''}`,
            price: 'Price: NO_DATA in OpenStreetMap — official links show real prices; good-price UNVERIFIED without area median',
            ...(phone ? { phone } : {}),
            ...(t.website ? { links: [{ label: '🌐 Official website', url: t.website }] } : {}),
          }];
        });
        setOsm((o) => ({ ...o, [f]: found }));
        setOsmState((st) => ({ ...st, [f]: found.length ? 'ok' : 'empty' }));
        return;
      } catch { /* try mirror, then NO_DATA */ }
    }
    setOsm((o) => ({ ...o, [f]: [] }));
    setOsmState((st) => ({ ...st, [f]: 'error' }));
  };

  /* flights live probe: adsb.lol keyless — LIVE only if the fetch
   * truly succeeds from this browser; else SIMULATED models. */
  const probeFlights = async () => {
    try {
      const res = await fetch(
        `https://api.adsb.lol/v2/lat/${centre.lat.toFixed(3)}/lon/${centre.lon.toFixed(3)}/dist/100`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { ac?: Array<{
        flight?: string; lat?: number; lon?: number; track?: number; alt_baro?: number;
      }> };
      const when = new Date().toLocaleTimeString();
      const found: GpsPin[] = (data.ac ?? [])
        .filter((a) => typeof a.lat === 'number' && typeof a.lon === 'number')
        .slice(0, 40)
        .map((a) => ({
          lat: a.lat as number, lon: a.lon as number, kind: 'flights' as const,
          label: `✈️ ${(a.flight ?? 'Flight').trim()}`,
          heading: a.track,
          detail: `LIVE position via adsb.lol fetched ${when}${a.alt_baro ? ` · altitude ${a.alt_baro} ft` : ''}. Fare NOT_CONNECTED.`,
          price: 'Fare: NO_DATA / NOT_CONNECTED — official flight sites have real prices',
          links: [{ label: '✈️ Google Flights — best prices', url: 'https://www.google.com/travel/flights' }],
        }));
      if (found.length) { setLiveFlights(found); setMsg(`✈️ ${found.length} LIVE flights near centre (adsb.lol ${when}).`); }
      else setMsg('✈️ Live flight feed answered with no planes near centre — showing SIMULATED model planes.');
    } catch {
      setMsg('✈️ Live flights NOT_CONNECTED from this browser — showing SIMULATED model planes, never claimed real-time.');
    }
  };

  const chooseFilter = (f: GpsFilter) => {
    setFilter(f);
    saveOneMap({ filter: f, map: 'gps' });
    /* Selecting businesses (or ALL, which includes them) is the
     * owner's explicit tap to query — never on mere opening. */
    if ((f === 'businesses' || f === 'all') && (bizState === 'not-queried' || bizStale)) {
      void queryBusinesses();
    }
    if (OSM_TAGS[f] && !osm[f]) void queryOsm(f);
    if (f === 'flights' && !liveFlights) void probeFlights();
  };

  const openPin = (p: GpsPin) => {
    setPin(p);
    setSheetOpen(true);
    saveOneMap({ pin: { lat: p.lat, lon: p.lon, label: p.label, ...(p.phone ? { phone: p.phone } : {}) }, map: 'gps' });
  };

  const navigate = () => {
    if (!pin) return;
    saveOneMap({
      pin: { lat: pin.lat, lon: pin.lon, label: pin.label, ...(pin.phone ? { phone: pin.phone } : {}) },
      lat: pin.lat, lon: pin.lon, placeLabel: pin.label, map: 'gps',
    });
    onFreeRoam(pin.lat, pin.lon, pin.label);
  };

  /* ---- map tap: single = precise pin, double = zoom ladder.
   * A short delay separates the two so a double-tap zooms
   * instead of dropping two pins. ---- */
  const onMapTap = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const fx = clamp((e.clientX - r.left) / r.width, 0, 1);
    const fy = clamp((e.clientY - r.top) / r.height, 0, 1);
    const lon = clamp(winLon - lonSpan / 2 + fx * lonSpan, -180, 180);
    const lat = clamp(winLat + latSpan / 2 - fy * latSpan, -85, 85);
    const now = Date.now();
    const prev = tapRef.current;
    if (prev && now - prev.t < 400 && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 48) {
      window.clearTimeout(prev.timer);
      tapRef.current = null;
      const step = nextZoomStep(zoom);
      if (step.enterFreeRoam) {
        const target = pin ?? { lat: centre.lat, lon: centre.lon, label: placeLabel };
        saveOneMap({
          pin: { lat: target.lat, lon: target.lon, label: target.label },
          lat: target.lat, lon: target.lon, placeLabel: target.label, map: 'gps',
        });
        onFreeRoam(target.lat, target.lon, target.label);
      } else {
        setZoom(step.zoom);
        setCentre({ lat, lon });
        saveOneMap({ lat, lon, zoom: step.zoom, map: 'gps' });
        setMsg(`Zoomed in — double-tap again to keep zooming; at the top step double-tap enters Free-Roam.`);
      }
      return;
    }
    const timer = window.setTimeout(() => {
      tapRef.current = null;
      openPin({
        lat, lon, kind: 'pin',
        label: `Pinned place ${lat.toFixed(5)}, ${lon.toFixed(5)}`,
        detail: 'Precise pin you dropped on the GPS map',
      });
    }, 320);
    tapRef.current = { t: now, x: e.clientX, y: e.clientY, timer };
  };

  const zoomBy = (dir: 1 | -1) => {
    const next = dir === 1
      ? BUTTON_ZOOMS.find((z) => z > zoom * 1.01) ?? BUTTON_ZOOMS[BUTTON_ZOOMS.length - 1]
      : [...BUTTON_ZOOMS].reverse().find((z) => z < zoom / 1.01) ?? 1;
    setZoom(next);
    saveOneMap({ zoom: next, map: 'gps' });
  };

  /* ---- MY LOCATION: one-shot, owner tap only, no tracking ---- */
  const myLocation = () => {
    if (!navigator.geolocation) {
      setMsg('MY LOCATION NOT_CONNECTED — this browser has no geolocation. Centre unchanged.');
      return;
    }
    setMsg('Asking your device for one location fix…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        setDeviceOneShotPosition(c.lat, c.lon, pos.coords.accuracy, pos.timestamp);
        setCentre(c);
        setPlaceLabel('My location (device GPS)');
        saveOneMap({ lat: c.lat, lon: c.lon, placeLabel: 'My location (device GPS)', map: 'gps' });
        setMsg(`Centre set to your device location ${c.lat.toFixed(5)}, ${c.lon.toFixed(5)} (one-shot, not tracked).`);
      },
      (err) => setMsg(`MY LOCATION NO_DATA — ${err.code === 1 ? 'permission denied' : err.code === 3 ? 'timed out' : 'position unavailable'}. Centre unchanged, nothing tracked.`),
      { timeout: 10000, maximumAge: 60000 },
    );
  };

  /* ---- graticule lines for the current window ---- */
  const gratStep = [30, 15, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01]
    .find((s) => lonSpan / s <= 12) ?? 0.01;
  const gratLons: number[] = [];
  for (let v = Math.ceil((winLon - lonSpan / 2) / gratStep) * gratStep; v <= winLon + lonSpan / 2 && gratLons.length < 40; v += gratStep) gratLons.push(v);
  const gratLats: number[] = [];
  for (let v = Math.ceil((winLat - latSpan / 2) / gratStep) * gratStep; v <= winLat + latSpan / 2 && gratLats.length < 40; v += gratStep) gratLats.push(v);
  const continents: Array<[number, number]> = [[45, -100], [-15, -60], [5, 20], [50, 15], [45, 90], [-25, 135]];
  const centrePos = project(centre.lat, centre.lon);
  const tel = pin ? dialable(pin.phone) : null;
  const pinBearing = pin ? bearingDeg(centre, pin) : 0;

  const btn = (active: boolean): CSSProperties => ({
    minHeight: 56, padding: '10px 18px', borderRadius: 14, flex: '0 0 auto',
    fontSize: 18, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap',
    color: active ? '#04121f' : 'var(--mti6-text,#eaf6ff)',
    background: active ? 'var(--mti6-accent,#00b7ff)' : 'var(--mti6-surface2,#0e1834)',
    border: `2px solid ${active ? 'var(--mti6-accent,#00b7ff)' : 'var(--mti6-border,#2a2a3a)'}`,
  });

  const cat = gpsCategory(filter);
  const osmSt = osmState[filter];
  const statusLine =
    filter === 'all' ? `🌐 ALL loaded: ${residents.length} SIMULATED residents · ${bizState === 'ok' ? biz.length : 'NO_DATA'} businesses · ${exchanges.length} exchanges · ${myHomes.length} my homes · ${familyHomes.length} family homes · earning NO_DATA (${visiblePins.length} in view). Pick a category to see ONLY that kind.`
    : filter === 'earning' ? '💰 ONLY EARNING: NO_DATA — no recorded earning places yet, never $0. Only your earnings show here.'
    : filter === 'my-homes' ? `🏡 MY HOMES: ${myHomes.length} from your records${myHomes.length ? '' : ' — none yet. Drop a pin anywhere and tap SAVE AS MY HOME'}.`
    : filter === 'family-homes' ? `🏘️ FAMILY HOMES: ${familyHomes.length} from your records${familyHomes.length ? '' : ' — none yet. Drop a pin and tap SAVE AS FAMILY HOME'}.`
    : filter === 'trains' ? `🚆 TRAINS: model trains moving on ${TRAIN_ROUTES.length} routes — SIMULATED movement (no keyless live Amtrak feed; MTA live needs probe). Tap a train/route for official prices.`
    : filter === 'flights' ? (liveFlights
      ? `✈️ FLIGHTS: ${liveFlights.length} LIVE planes near centre (adsb.lol). Fares NOT_CONNECTED + official links.`
      : `✈️ FLIGHTS: model planes moving on ${FLIGHT_ROUTES.length} routes — SIMULATED unless live feed connects. Fares NOT_CONNECTED + official links.`)
    : cat.source === 'osm' ? (osmSt === 'loading' ? `${cat.label}: querying OpenStreetMap around ${placeLabel}…`
      : osmSt === 'error' ? `${cat.label}: NO_DATA — OpenStreetMap query failed (offline/blocked). Official links below. Nothing invented.`
      : osmSt === 'empty' ? `${cat.label}: NO_DATA — none mapped near centre in OpenStreetMap. Official links below.`
      : `${cat.label}: ${pins.length} pinned near centre · ${cat.note} · © OpenStreetMap contributors.`)
    : `${cat.label}: ${pins.length} pinned (${visiblePins.length} in view — zoom out for the world list) · ${cat.note}.`;

  return (
    <div role="dialog" aria-modal="true" aria-label="GPS — One Map"
      className="fixed inset-0 z-[90] flex flex-col"
      style={{ background: 'var(--mti6-bg,#050505)', color: 'var(--mti6-text,#eaf6ff)' }}
      onKeyDown={(e) => { if (e.key === 'Escape') { if (sheetOpen) setSheetOpen(false); else onClose(); } }}>
      {/* header */}
      <div className="flex items-center gap-3 px-3 pt-3">
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 26, fontWeight: 900 }}>🧭 GPS — ONE MAP</div>
          <div style={{ fontSize: 15, color: 'var(--mti6-muted,#b8c7dd)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            Centre: {placeLabel} · {centre.lat.toFixed(4)}, {centre.lon.toFixed(4)} · {lonSpan >= 1 ? `${lonSpan.toFixed(lonSpan < 10 ? 1 : 0)}° across` : `≈${(lonSpan * 111).toFixed(1)} km across`}
          </div>
        </div>
        <button type="button" aria-label="Close GPS map" onClick={onClose}
          style={{ ...btn(false), minWidth: 56, fontSize: 24 }}>✕</button>
      </div>

      {/* scrollable filter selector */}
      <div role="listbox" aria-label="GPS category selector — select one, only that kind shows"
        className="omg-scroll flex gap-2 px-3 py-2" style={{ overflowX: 'auto' }}>
        {FILTERS.map((f) => (
          <button key={f.id} type="button" role="option" aria-selected={filter === f.id}
            style={btn(filter === f.id)} onClick={() => chooseFilter(f.id)}>
            {f.label}
          </button>
        ))}
        {(filter === 'businesses' || filter === 'all') && bizState !== 'loading' && (
          <button type="button" style={btn(false)} onClick={() => void queryBusinesses()}>
            🔎 QUERY BUSINESSES
          </button>
        )}
        {OSM_TAGS[filter] && osmState[filter] !== 'loading' && (
          <button type="button" style={btn(false)} onClick={() => void queryOsm(filter)}>
            🔎 QUERY {cat.label.replace(/^[^ ]+ /, '')} HERE
          </button>
        )}
      </div>
      <div aria-live="polite" className="px-3" style={{ fontSize: 16, minHeight: 24 }}>{statusLine}</div>
      {msg && <div aria-live="polite" className="px-3" style={{ fontSize: 15, color: 'var(--mti6-accent,#00b7ff)' }}>{msg}</div>}

      {(filter === 'houses' || filter === 'land' || filter === 'stays') && (
        <div aria-label="Official listing links" className="omg-scroll flex gap-2 px-3 pb-1" style={{ overflowX: 'auto' }}>
          {listingLinks(filter === 'stays' ? 'stays' : filter, placeLabel).map((l) => (
            <a key={l.url + l.label} href={l.url} target="_blank" rel="noreferrer"
              style={{ ...btn(false), fontSize: 16, textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
              {l.label} — real prices there
            </a>
          ))}
        </div>
      )}

      {/* source providers for this category, A-Z, status honest */}
      {filter !== 'all' && providersForCategory(filter).length > 0 && (
        <div aria-label="Source providers A-Z" className="omg-scroll flex gap-2 px-3 pb-1" style={{ overflowX: 'auto' }}>
          {providersForCategory(filter).map((p) => (
            <a key={p.name} href={p.url} target="_blank" rel="noreferrer" title={`${p.countries} · ${p.note}`}
              style={{ ...btn(false), fontSize: 15, textDecoration: 'none', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
              {p.name} · {p.status.replace(/_/g, ' ')}
            </a>
          ))}
        </div>
      )}
      {(filter === 'houses' || filter === 'land') && (
        <div aria-label="Homes portals by country A-Z" className="omg-scroll flex gap-2 px-3 pb-1" style={{ overflowX: 'auto' }}>
          {HOUSE_PORTALS_BY_COUNTRY.flatMap((c) => c.portals.map((p) => (
            <a key={`${c.country}-${p.name}`} href={p.url} target="_blank" rel="noreferrer"
              style={{ ...btn(false), fontSize: 15, textDecoration: 'none', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
              {c.country}: {p.name}
            </a>
          )))}
        </div>
      )}
      {filter === 'businesses' && (
        <div aria-label="Yellow Pages directories by country A-Z" className="omg-scroll flex gap-2 px-3 pb-1" style={{ overflowX: 'auto' }}>
          {DIRECTORY_BY_COUNTRY.flatMap((c) => c.portals.map((p) => (
            <a key={`${c.country}-${p.name}`} href={p.url} target="_blank" rel="noreferrer"
              style={{ ...btn(false), fontSize: 15, textDecoration: 'none', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
              📒 {c.country}: {p.name}
            </a>
          )))}
        </div>
      )}

      {/* flat equirect map */}
      <div role="button" tabIndex={0}
        aria-label="GPS map. Tap to drop a precise pin. Double-tap to zoom in; at the top zoom step double-tap enters Free-Roam."
        className="relative mx-3 my-2"
        style={{
          flex: 1, minHeight: 220, borderRadius: 16, overflow: 'hidden', cursor: 'crosshair',
          border: '2px solid var(--mti6-border,#2a2a3a)',
          background: 'linear-gradient(160deg,#06283d 0%,#07304a 45%,#0a3d2e 100%)',
          touchAction: 'manipulation',
        }}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          openPin({
            lat: centre.lat, lon: centre.lon, kind: 'pin',
            label: `Pinned place ${centre.lat.toFixed(5)}, ${centre.lon.toFixed(5)}`,
            detail: 'Precise pin you dropped on the GPS map (keyboard, map centre)',
          });
        }}
        onClick={onMapTap}>
        {zoom <= 6.5 && continents.map(([lat, lon], i) => {
          const p = project(lat, lon);
          return <span key={i} aria-hidden style={{
            position: 'absolute', left: `${p.x}%`, top: `${p.y}%`,
            width: `${Math.min(46, 17 * zoom)}%`, aspectRatio: '1.5',
            transform: 'translate(-50%,-50%)', borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(46,160,90,.34), rgba(46,160,90,0))',
          }} />;
        })}
        {gratLons.map((lon) => (
          <span key={`lon${lon}`} aria-hidden style={{
            position: 'absolute', top: 0, bottom: 0, left: `${project(0, lon).x}%`, width: 1,
            background: Math.abs(lon) < 1e-9 ? 'rgba(0,183,255,.5)' : 'rgba(0,183,255,.16)',
          }} />
        ))}
        {gratLats.map((lat) => (
          <span key={`lat${lat}`} aria-hidden style={{
            position: 'absolute', left: 0, right: 0, top: `${project(lat, 0).y}%`, height: 1,
            background: Math.abs(lat) < 1e-9 ? 'rgba(0,183,255,.5)' : 'rgba(0,183,255,.16)',
          }} />
        ))}
        {/* centre marker */}
        {centrePos.x >= 0 && centrePos.x <= 100 && centrePos.y >= 0 && centrePos.y <= 100 && (
          <span aria-hidden style={{
            position: 'absolute', left: `${centrePos.x}%`, top: `${centrePos.y}%`,
            transform: 'translate(-50%,-50%)', fontSize: 26, color: '#00e5c7',
            textShadow: '0 0 8px #000',
          }}>◎</span>
        )}
        {/* pins in view */}
        {visiblePins.map((p, i) => {
          const pos = project(p.lat, p.lon);
          const selected = pin !== null && pin.lat === p.lat && pin.lon === p.lon && pin.label === p.label;
          return (
            <button key={`${p.kind}-${p.label}-${i}`} type="button"
              aria-label={`${p.label}${p.detail ? ` — ${p.detail}` : ''}`}
              title={p.label}
              onClick={(e) => { e.stopPropagation(); openPin(p); }}
              style={{
                position: 'absolute', left: `${pos.x}%`, top: `${pos.y}%`,
                transform: 'translate(-50%,-92%)', width: 46, height: 46,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: selected ? 36 : 29, background: 'transparent', border: 'none',
                cursor: 'pointer', padding: 0, zIndex: selected ? 3 : 2,
                filter: selected ? 'drop-shadow(0 0 7px #ffb020)' : 'drop-shadow(0 1px 3px rgba(0,0,0,.8))',
                rotate: typeof p.heading === 'number' ? `${p.heading}deg` : undefined,
              }}>
              {KIND_ICON[p.kind]}
            </button>
          );
        })}
        {/* dropped / saved pin (when it is not one of the set) */}
        {pin && inView(pin.lat, pin.lon) && !visiblePins.some((p) => p.lat === pin.lat && p.lon === pin.lon && p.label === pin.label) && (
          <span aria-hidden style={{
            position: 'absolute', left: `${project(pin.lat, pin.lon).x}%`, top: `${project(pin.lat, pin.lon).y}%`,
            transform: 'translate(-50%,-92%)', fontSize: 38, zIndex: 3,
            filter: 'drop-shadow(0 0 7px #ffb020)',
          }}>📍</span>
        )}
        <span aria-hidden style={{
          position: 'absolute', left: 8, bottom: 6, fontSize: 14,
          color: '#dff2ff', textShadow: '0 1px 4px #000',
        }}>Tap = pin precise place · Double-tap = zoom · ◎ centre</span>
      </div>

      {/* scrollable pin chips — same pins, big tap targets */}
      {pins.length > 0 && (
        <div aria-label="Pins of the selected kind" className="omg-scroll flex gap-2 px-3 pb-1" style={{ overflowX: 'auto' }}>
          {pins.map((p, i) => (
            <button key={`chip-${p.kind}-${p.label}-${i}`} type="button"
              style={{ ...btn(pin?.label === p.label && pin?.lat === p.lat), fontSize: 16 }}
              onClick={() => openPin(p)}>
              {KIND_ICON[p.kind]} {p.label}
            </button>
          ))}
        </div>
      )}

      {/* direction arrows guide you */}
      {pin && (
        <div aria-live="polite" className="mx-3 my-1 flex items-center gap-3"
          style={{
            padding: '8px 12px', borderRadius: 14,
            background: 'var(--mti6-surface,#0b1226)',
            border: '2px solid var(--mti6-accent,#00b7ff)',
          }}>
          <span aria-hidden className="omg-arrow" style={{
            display: 'inline-block', fontSize: 52, lineHeight: 1, color: '#ffb020',
            transform: `rotate(${pinBearing}deg)`,
          }}>⬆</span>
          <div style={{ flex: 1, fontSize: 17 }}>
            <strong>{compass8(pinBearing)} {Math.round(pinBearing)}° · {fmtKm(distKm(centre, pin))}</strong>
            {' '}to {pin.label} — arrows guide you from the map centre.
          </div>
          <button type="button" style={{ ...btn(false), fontSize: 15, minHeight: 48 }}
            onClick={() => { setPin(null); setSheetOpen(false); saveOneMap({ pin: null }); }}>
            CLEAR PIN
          </button>
        </div>
      )}

      {/* my location + zoom */}
      <div className="flex gap-2 px-3 py-1" style={{ flexWrap: 'wrap' }}>
        <button type="button" style={{ ...btn(false), flex: '1 1 180px' }} onClick={myLocation}>
          🧭 MY LOCATION
        </button>
        <button type="button" aria-label="Zoom out" style={{ ...btn(false), minWidth: 64, fontSize: 24 }} onClick={() => zoomBy(-1)}>−</button>
        <button type="button" aria-label="Zoom in" style={{ ...btn(false), minWidth: 64, fontSize: 24 }} onClick={() => zoomBy(1)}>＋</button>
      </div>

      <div className="px-3 pb-3" style={{ fontSize: 13, color: 'var(--mti6-muted,#b8c7dd)' }}>
        residents SIMULATED · catalogs DISCOVERED · prices NO_DATA unless a real source carries them · trains/flights SIMULATED unless labelled LIVE ·
        businesses © OpenStreetMap when you query · earning NO_DATA, never $0 ·
        telephone only with a real catalog number, your tap dials.
      </div>

      {/* pin selector sheet — zooms up on pinning */}
      {sheetOpen && pin && (
        <div className="omg-sheet" role="dialog" aria-label={`Pin selector: ${pin.label}`}
          style={{
            position: 'absolute', left: 10, right: 10, bottom: 10, zIndex: 5,
            borderRadius: 18, padding: 16, display: 'grid', gap: 10,
            background: 'var(--mti6-surface,#0b1226)',
            border: '3px solid var(--mti6-accent,#00b7ff)',
            boxShadow: '0 -8px 40px rgba(0,0,0,.65)',
          }}>
          <div className="flex items-start gap-3">
            <span aria-hidden style={{ fontSize: 40 }}>{KIND_ICON[pin.kind]}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 22, fontWeight: 900 }}>{pin.label}</div>
              <div style={{ fontSize: 15, color: 'var(--mti6-muted,#b8c7dd)' }}>
                {pin.lat.toFixed(5)}, {pin.lon.toFixed(5)}
                {pin.detail ? ` · ${pin.detail}` : ''}
              </div>
              <div style={{ fontSize: 16 }}>
                <span aria-hidden className="omg-arrow" style={{
                  display: 'inline-block', color: '#ffb020', fontSize: 22,
                  transform: `rotate(${pinBearing}deg)`,
                }}>⬆</span>{' '}
                {compass8(pinBearing)} {Math.round(pinBearing)}° · {fmtKm(distKm(centre, pin))} from centre — arrows guide you.
              </div>
            </div>
            <button type="button" aria-label="Close pin selector"
              style={{ ...btn(false), minWidth: 56, fontSize: 22 }}
              onClick={() => setSheetOpen(false)}>✕</button>
          </div>
          {pin.price && <div style={{ fontSize: 16 }}>{pin.price}</div>}
          {pin.links?.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer"
              style={{ ...btn(false), fontSize: 18, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {l.label}
            </a>
          ))}
          <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
            <button type="button" style={{ ...btn(false), flex: '1 1 150px', fontSize: 16 }}
              onClick={() => { saveHome(MY_HOMES_KEY, { label: pin.label, lat: pin.lat, lon: pin.lon, ...(pin.phone ? { phone: pin.phone } : {}) }); setHomesTick((t) => t + 1); setMsg(`🏡 Saved to MY HOMES: ${pin.label}`); }}>
              🏡 SAVE AS MY HOME
            </button>
            <button type="button" style={{ ...btn(false), flex: '1 1 150px', fontSize: 16 }}
              onClick={() => { saveHome(FAMILY_HOMES_KEY, { label: pin.label, lat: pin.lat, lon: pin.lon, ...(pin.phone ? { phone: pin.phone } : {}) }); setHomesTick((t) => t + 1); setMsg(`🏘️ Saved to FAMILY HOMES: ${pin.label}`); }}>
              🏘️ SAVE AS FAMILY HOME
            </button>
          </div>
          <button type="button" style={{ ...btn(true), fontSize: 21, minHeight: 64 }} onClick={navigate}>
            🧭 NAVIGATE — character in Free-Roam gets there
          </button>
          {tel ? (
            <a href={`tel:${tel}`} style={{
              ...btn(false), fontSize: 21, minHeight: 64, textDecoration: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              📞 TELEPHONE {pin.phone}
            </a>
          ) : (
            <button type="button" disabled style={{
              ...btn(false), fontSize: 17, minHeight: 64, opacity: 0.55, cursor: 'not-allowed',
            }}>
              📞 TELEPHONE NOT_CONNECTED — no number in catalog
            </button>
          )}
        </div>
      )}
    </div>
  );
}

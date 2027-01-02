/* OneMapCryptoGlobe (owner Dec 25, 2026): DEX and CEX World Globe on
 * the ONE MAP, SUPER BIG in the centre. The 27 exchange toggles
 * are ant-size chips on a stationary orbit ring OUTSIDE the globe
 * (stocks arc gold, crypto arc cyan), each with a line from its
 * globe surface point to its toggle; toggles never move while the
 * globe spins. Currency chips sit on the globe at each country's
 * point. Tap a toggle name -> ExchangeZoomWindow; tap a currency
 * -> CountryZoomWindow (both lazy). Hold+drag spins, pinch/wheel
 * zooms, double-tap zooms a step and at the top step enters
 * Free-Roam. Honesty: exchange/currency places are DISCOVERED
 * city-level; prices/rates live only inside the zoom windows from
 * wired keyless feeds, else NO_DATA — never invented here.
 * Owner Dec 25 19:16/19:20: the 58 past crypto WORK screens sit
 * around the globe too, on the OUTER side of everything (outside
 * the exchange orbit), NO lines to the globe (exchanges keep
 * theirs), in their original familiar chip look with just a
 * little futuristic glow. Tap one -> that work screen zooms up
 * (WorkspaceDetail, lazy). Phone: top/bottom scrollable arcs. */
import React, {
  Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState,
} from 'react';
import {
  EXCHANGES, distKm, exchangePlaceLabel, loadOneMap,
  nextZoomStep, saveOneMap, type ExchangePlace,
} from '../one-map';
import { COUNTRY_CURRENCIES, type CountryCurrency } from '../country-currencies';
import { CRYPTO_WORKSPACES } from '../crypto-workspaces-data';
import { categoryForWorkspace } from '../crypto-categories';
import { STOCK_CATEGORIES, STOCK_SCREENS, type StockScreen } from '../stocks-world-data';
import type { AssetFilter } from '../markets-unified-data';
import { getWorldGeo } from '../world-data';
import { CONNECTION_GUARDIAN_NOTE, EARTH_PROVIDERS } from '../earth-provider-registry';

const ExchangeZoomWindow = lazy(() => import('./ExchangeZoomWindow'));
const CountryZoomWindow = lazy(() => import('./CountryZoomWindow'));
const WorkspaceDetail = lazy(() => import('../screens/CryptoWorkspaces-detail')
  .then((m) => ({ default: m.WorkspaceDetail })));
const StockDetail = lazy(() => import('./StocksWorld')
  .then((m) => ({ default: m.StockDetail })));

const normLon = (lon: number): number => ((lon + 540) % 360) - 180;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const rad = (d: number): number => (d * Math.PI) / 180;

/* Real land (owner Dec 26: "what happen the land making the world
 * u can zoom down in"): the globe used to draw 9 faint blue
 * ellipses that read as no land at all on a phone. Now the real
 * Natural Earth country rings already vendored in-repo
 * (js/data/world-map.js via world-data, public domain) are
 * projected orthographically, so continents are recognisable,
 * move with the spin/drag, and gain detail as you zoom down the
 * ladder toward Free-Roam. Fallback ellipses only if the vendored
 * geography somehow failed to load — never a blank ocean. */
const LAND_FALLBACK: Array<{ lat: number; lon: number; rx: number; ry: number }> = [
  { lat: 46, lon: -102, rx: 30, ry: 17 }, { lat: 18, lon: -96, rx: 13, ry: 9 },
  { lat: -12, lon: -60, rx: 17, ry: 22 }, { lat: 52, lon: 18, rx: 20, ry: 11 },
  { lat: 6, lon: 20, rx: 21, ry: 24 }, { lat: 48, lon: 88, rx: 34, ry: 16 },
  { lat: 22, lon: 78, rx: 12, ry: 14 }, { lat: 33, lon: 112, rx: 17, ry: 12 },
  { lat: -25, lon: 134, rx: 16, ry: 11 },
];

/** Proper orthographic projection about (centreLat, rotation):
 * x/y in [-1,1] disc units, visible on the facing hemisphere. */
export function orthoProject(
  lat: number, lon: number, centreLat: number, rotation: number,
): { x: number; y: number; visible: boolean } {
  const phi = rad(lat);
  const phi0 = rad(centreLat);
  const dLon = rad(lon - rotation);
  const cosC = Math.sin(phi0) * Math.sin(phi)
    + Math.cos(phi0) * Math.cos(phi) * Math.cos(dLon);
  return {
    x: Math.cos(phi) * Math.sin(dLon),
    y: -(Math.cos(phi0) * Math.sin(phi)
      - Math.sin(phi0) * Math.cos(phi) * Math.cos(dLon)),
    visible: cosC > 0.02,
  };
}

/* Deterministic twinkling stars inside the globe disc (% coords). */
const STARS = Array.from({ length: 44 }, (_, i) => {
  const a = i * 2.399963; // golden angle spread
  const r = 8 + ((i * 37) % 86);
  return {
    x: 50 + Math.cos(a) * r * 0.48, y: 50 + Math.sin(a) * r * 0.48,
    s: 2 + (i % 3), delay: (i % 11) * 0.27, dur: 2 + (i % 5) * 0.5,
    c: ['#7DF9FF', '#C4B5FD', '#FDE68A', '#6EE7B7', '#93C5FD'][i % 5],
  };
});

/* Orbit-ring anchors: n points at EQUAL ARC LENGTH around an
 * ellipse (uniform angle would cluster chips at the flat ends),
 * starting at the top and going clockwise, so the ordered list
 * (stocks first, then crypto) forms two contiguous arcs. Odd
 * chips sit on a slightly outer ring (alternating radius) so
 * neighbours clear each other on a 360px phone; every anchor is
 * clamped inside the stage so no chip leaves the screen. */
function orbitAnchors(
  cx: number, cy: number, rx: number, ry: number, n: number,
  alt: number, box: { w: number; h: number; mx: number; my: number },
): Array<{ x: number; y: number }> {
  const SAMPLES = 720;
  const pts: Array<{ t: number; len: number }> = [];
  let total = 0;
  let prev = { x: cx, y: cy - ry };
  for (let i = 0; i <= SAMPLES; i += 1) {
    const t = -Math.PI / 2 + (i / SAMPLES) * Math.PI * 2;
    const p = { x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) };
    if (i > 0) total += Math.hypot(p.x - prev.x, p.y - prev.y);
    pts.push({ t, len: total });
    prev = p;
  }
  const avgR = Math.max(40, (rx + ry) / 2);
  const out: Array<{ x: number; y: number }> = [];
  let j = 0;
  for (let i = 0; i < n; i += 1) {
    const target = ((i + 0.5) / n) * total;
    while (j < SAMPLES && pts[j + 1].len < target) j += 1;
    const a = pts[j];
    const b = pts[Math.min(SAMPLES, j + 1)];
    const f = b.len > a.len ? (target - a.len) / (b.len - a.len) : 0;
    const t = a.t + (b.t - a.t) * f;
    const scale = i % 2 === 1 ? 1 + alt / avgR : 1;
    out.push({
      x: clamp(cx + rx * Math.cos(t) * scale, box.mx, box.w - box.mx),
      y: clamp(cy + ry * Math.sin(t) * scale, box.my, box.h - box.my),
    });
  }
  return out;
}

/* Outer perimeter anchors for the 58 work-screen chips (desktop):
 * equal spacing around a rounded-rect frame OUTSIDE the exchange
 * orbit ellipse (its corners are empty), starting top-centre.
 * No lines connect these to the globe. */
function perimeterAnchors(w: number, h: number, n: number): Array<{ x: number; y: number }> {
  const mx = 42; const my = 27;
  const x0 = mx; const x1 = Math.max(mx + 1, w - mx);
  const y0 = my; const y1 = Math.max(my + 1, h - my);
  const segs = [
    { from: { x: w / 2, y: y0 }, to: { x: x1, y: y0 } },
    { from: { x: x1, y: y0 }, to: { x: x1, y: y1 } },
    { from: { x: x1, y: y1 }, to: { x: x0, y: y1 } },
    { from: { x: x0, y: y1 }, to: { x: x0, y: y0 } },
    { from: { x: x0, y: y0 }, to: { x: w / 2, y: y0 } },
  ].map((sg) => ({ ...sg, len: Math.hypot(sg.to.x - sg.from.x, sg.to.y - sg.from.y) }));
  const total = segs.reduce((a, sg) => a + sg.len, 0) || 1;
  const out: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < n; i += 1) {
    let d = ((i + 0.5) / n) * total;
    for (const sg of segs) {
      if (d <= sg.len || sg === segs[segs.length - 1]) {
        const f = sg.len > 0 ? clamp(d / sg.len, 0, 1) : 0;
        out.push({
          x: sg.from.x + (sg.to.x - sg.from.x) * f,
          y: sg.from.y + (sg.to.y - sg.from.y) * f,
        });
        break;
      }
      d -= sg.len;
    }
  }
  return out;
}

type Layer = 'exchanges' | 'currencies' | 'both';

export function OneMapCryptoGlobe({ onFreeRoam, onClose, onFixedTime }: {
  onFreeRoam: (lat: number, lon: number, label: string) => void;
  onClose: () => void;
  onFixedTime?: () => void;
}) {
  const initial = useMemo(loadOneMap, []);
  const [rotation, setRotation] = useState(initial.lon); // centre longitude
  const [centreLat, setCentreLat] = useState(clamp(initial.lat, -60, 60));
  const [zoom, setZoom] = useState(clamp(initial.zoom || 1, 1, 6.5));
  const [selected, setSelected] = useState<ExchangePlace | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<CountryCurrency | null>(null);
  const [selectedWork, setSelectedWork] = useState<string | null>(null);
  const [layer, setLayer] = useState<Layer>('both');
  /* Markets unified (owner Dec 25 20:26): CRYPTO/STOCKS/BOTH */
  const [asset, setAsset] = useState<AssetFilter>('both');
  const [selectedStock, setSelectedStock] = useState<StockScreen | null>(null);
  /* Satellite mode (owner Dec 26 01:46/01:47): see the land from
   * satellites, zoom down, Free-Roam/Drone at that place. Honest:
   * Esri imagery is DATED photos, never live; NASA GIBS is
   * NEAR-LIVE (about 10 min behind), labelled with its date. */
  const [satMode, setSatMode] = useState(false);
  const [satLayer, setSatLayer] = useState<'esri' | 'gibs' | 'osm' | 'sst'>('esri');
  const [moveDots, setMoveDots] = useState<Array<{ kind: string; lat: number; lon: number; label: string }>>([]);
  const [moveMsg, setMoveMsg] = useState('Live movement not loaded yet — tap LOAD LIVE MOVEMENT.');
  const [moveLayers, setMoveLayers] = useState<string[]>(['planes', 'ships', 'traffic', 'cameras', 'iss', 'satellites']);
  /* Full-screen map design (owner Dec 26 02:06): map is the
   * screen, floating edge toggles, VIEW selector, separate
   * LAYERS, ONE-TAP CLEAN MAP, Appearance Studio persisted. */
  const [cleanMap, setCleanMap] = useState(false);
  const [showGuardian, setShowGuardian] = useState(false);
  const [landColor, setLandColor] = useState<string>(() => {
    try { return localStorage.getItem('mti6_globe_land_color') || '#1E7A46'; } catch { return '#1E7A46'; }
  });
  const pickLandColor = (c: string) => {
    setLandColor(c);
    try { localStorage.setItem('mti6_globe_land_color', c); } catch { /* ignore */ }
  };
  const [size, setSize] = useState({ w: 960, h: 640 });

  const mainRef = useRef<HTMLDivElement | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{ x: number; y: number; moved: number; t: number } | null>(null);
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const lastTap = useRef(0);
  const lastZoomAt = useRef(0);
  const stateRef = useRef({ rotation, centreLat, zoom });
  stateRef.current = { rotation, centreLat, zoom };

  /* ---- geometry: globe as big as the stage allows, ring outside ---- */
  const phone = size.w < 640;
  const chipW = phone ? 54 : 76; // visual toggle width (hit area >= 44)
  const chipHalfW = chipW / 2;
  const chipHalfH = phone ? 15 : 18;
  const cx = size.w / 2;
  const cy = size.h / 2;
  const ringRx = Math.max(60, size.w / 2 - chipHalfW - 3);
  /* Phone: work-screen arcs scroll along top/bottom outside
   * everything, so the exchange ring insets vertically; the
   * globe is width-limited on phone and stays super big. */
  const workRailH = phone ? 56 : 0;
  const ringRy = Math.max(60, size.h / 2 - chipHalfH - 5 - workRailH);
  /* R0: ~0.44 of the smaller stage side, but never so big that a
   * ring toggle's inner edge crosses the globe rim. */
  const R0 = Math.max(70, Math.min(
    Math.min(size.w, size.h) * 0.44,
    ringRx - chipHalfW - 2,
    ringRy - chipHalfH - 2,
  ));
  /* Zoomed globe may overflow the stage (cropped) but is capped so
   * it never grows without bound; the ring fades/shrinks as the
   * globe grows over it. */
  const R = Math.min(R0 * Math.sqrt(zoom), Math.max(R0, Math.min(size.w, size.h) * 0.8));
  const ringOpacity = clamp(1.15 - (zoom - 1) * 0.5, 0.15, 1);
  const ringScale = clamp(1 - (zoom - 1) * 0.06, 0.78, 1);

  const ordered = useMemo(
    () => [
      ...EXCHANGES.filter((e) => e.kind === 'stock' && asset !== 'crypto'),
      ...EXCHANGES.filter((e) => e.kind === 'crypto' && asset !== 'stocks'),
    ],
    [asset],
  );
  const anchors = useMemo(
    () => orbitAnchors(cx, cy, ringRx, ringRy, ordered.length, phone ? 8 : 10, {
      w: size.w, h: size.h, mx: chipHalfW + 2, my: chipHalfH + 3,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [size.w, size.h, phone, ordered.length],
  );
  const anchorOf = useCallback(
    (e: ExchangePlace) => anchors[ordered.indexOf(e)] ?? { x: cx, y: cy },
    [anchors, ordered, cx, cy],
  );

  /* Measure the stage so globe/lines/ring share one space. */
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Idle slow spin — paused while dragging, while reading a window,
   * under Eye Comfort, and under prefers-reduced-motion. */
  useEffect(() => {
    const id = window.setInterval(() => {
      if (drag.current || selected || selectedCountry || selectedWork || selectedStock) return;
      if (document.documentElement.hasAttribute('data-eye-comfort')) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      setRotation((r) => normLon(r + 0.35));
    }, 60);
    return () => window.clearInterval(id);
  }, [selected, selectedCountry, selectedWork, selectedStock]);

  const centreLabel = useCallback((): string => {
    const { rotation: lon, centreLat: lat } = stateRef.current;
    let best: ExchangePlace | null = null;
    let bestKm = Infinity;
    for (const e of EXCHANGES) {
      const d = distKm({ lat, lon }, e);
      if (d < bestKm) { bestKm = d; best = e; }
    }
    if (best && bestKm < 900) return `${best.name} — ${exchangePlaceLabel(best)}`;
    return `Globe centre ${lat.toFixed(2)}°, ${normLon(lon).toFixed(2)}°`;
  }, []);

  const persistCentre = useCallback(() => {
    const s = stateRef.current;
    saveOneMap({
      lat: s.centreLat, lon: normLon(s.rotation), zoom: s.zoom,
      map: 'crypto', placeLabel: centreLabel(),
    });
  }, [centreLabel]);

  /* Double-tap / big + : zoom a little each time; at the top step
   * the next one enters Free-Roam at the globe centre. */
  const zoomInStep = useCallback(() => {
    const now = Date.now();
    if (now - lastZoomAt.current < 300) return;
    lastZoomAt.current = now;
    const step = nextZoomStep(stateRef.current.zoom);
    if (step.enterFreeRoam) {
      persistCentre();
      onFreeRoam(stateRef.current.centreLat, normLon(stateRef.current.rotation), centreLabel());
      return;
    }
    setZoom(step.zoom);
    stateRef.current = { ...stateRef.current, zoom: step.zoom };
    persistCentre();
  }, [centreLabel, onFreeRoam, persistCentre]);

  const zoomOutStep = useCallback(() => {
    const ladder = [1, 1.6, 2.5, 4, 6.5];
    const cur = stateRef.current.zoom;
    const prev = [...ladder].reverse().find((z) => z < cur - 0.01) ?? 1;
    setZoom(prev);
    stateRef.current = { ...stateRef.current, zoom: prev };
    persistCentre();
  }, [persistCentre]);

  /* ---- drag (tap-and-hold + move) / pinch / double-tap ---- */
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: stateRef.current.zoom };
      drag.current = null;
    } else {
      drag.current = { x: e.clientX, y: e.clientY, moved: 0, t: Date.now() };
    }
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch.current.dist > 0) {
        setZoom(clamp(pinch.current.zoom * (d / pinch.current.dist), 1, 6.5));
      }
      return;
    }
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.x = e.clientX; d.y = e.clientY;
    d.moved += Math.abs(dx) + Math.abs(dy);
    if (d.moved > 4) {
      const degPerPx = 90 / Math.max(60, R);
      setRotation((r) => normLon(r - dx * degPerPx));
      setCentreLat((la) => clamp(la + dy * degPerPx * 0.7, -60, 60));
    }
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pinch.current && pointers.current.size < 2) { pinch.current = null; persistCentre(); }
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.moved > 10) { persistCentre(); return; }
    if (Date.now() - d.t < 450) {
      const now = Date.now();
      if (now - lastTap.current < 380) { lastTap.current = 0; zoomInStep(); }
      else lastTap.current = now;
    }
  };
  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    setZoom((z) => clamp(z * Math.exp(-e.deltaY * 0.0012), 1, 6.5));
  };

  const pointFor = (lat: number, lon: number) => {
    const p = orthoProject(lat, lon, centreLat, rotation);
    return { visible: p.visible, x: cx + p.x * R, y: cy + p.y * R };
  };

  /* Real continent paths in disc units (-100..100), rebuilt as the
   * globe spins/tilts. Segments break at the horizon so far-side
   * land never smears across the disc. */
  const landPaths = useMemo(() => {
    const geo = getWorldGeo();
    if (!geo) return null;
    const paths: string[] = [];
    for (const country of geo.countries) {
      for (const ring of country.p) {
        let d = '';
        let pen = false;
        for (let i = 0; i + 1 < ring.length; i += 2) {
          const p = orthoProject(ring[i + 1], ring[i], centreLat, rotation);
          if (!p.visible) { pen = false; continue; }
          d += `${pen ? 'L' : 'M'}${(p.x * 100).toFixed(1)} ${(p.y * 100).toFixed(1)}`;
          pen = true;
        }
        if (d) paths.push(`${d}Z`);
      }
    }
    return paths;
  }, [rotation, centreLat]);

  /* Satellite tile mosaic around the globe centre. Zoom ladder
   * drives tile zoom, so zooming down goes globe → satellite →
   * Free-Roam/Drone at the same place. */
  const satZ = satLayer === 'gibs' || satLayer === 'sst'
    ? Math.min(7, zoom <= 1 ? 3 : zoom <= 1.6 ? 5 : 7)
    : (zoom <= 1 ? 3 : zoom <= 1.6 ? 5 : zoom <= 2.5 ? 7 : zoom <= 4 ? 9 : 11);
  const satTiles = useMemo(() => {
    const n = 2 ** satZ;
    const fx = ((rotation + 180) / 360) * n;
    const r = rad(clamp(centreLat, -80, 80));
    const fy = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n;
    const tilePx = Math.max(128, Math.ceil(Math.max(size.w, size.h) / 3));
    const tiles: Array<{ key: string; url: string; left: number; top: number; size: number }> = [];
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const tx = Math.floor(fx) + dx;
        const ty = Math.floor(fy) + dy;
        if (ty < 0 || ty >= n) continue;
        const xx = ((tx % n) + n) % n;
        const url = satLayer === 'sst'
          ? `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GHRSST_L4_MUR_Sea_Surface_Temperature/default/default/GoogleMapsCompatible_Level7/${satZ}/${ty}/${xx}.png`
          : satLayer === 'osm'
          ? `https://tile.openstreetmap.org/${satZ}/${xx}/${ty}.png`
          : satLayer === 'gibs'
          ? `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GOES-East_ABI_GeoColor/default/default/GoogleMapsCompatible_Level7/${satZ}/${ty}/${xx}.png`
          : `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${satZ}/${ty}/${xx}`;
        tiles.push({
          key: `${tx}-${ty}`, url, size: tilePx,
          left: cx + (tx - fx) * tilePx, top: cy + (ty - fy) * tilePx,
        });
      }
    }
    return tiles;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [satZ, satLayer, rotation, centreLat, size.w, size.h]);

  const loadMovement = useCallback(async () => {
    setMoveMsg('Loading live movement…');
    const dots: Array<{ kind: string; lat: number; lon: number; label: string }> = [];
    const notes: string[] = [];
    try {
      const iss = await fetch('https://api.wheretheiss.at/v1/satellites/25544').then((x) => x.json());
      if (typeof iss.latitude === 'number') {
        dots.push({ kind: 'iss', lat: iss.latitude, lon: iss.longitude, label: '🛰️ ISS (satellite)' });
        notes.push('ISS live');
      }
    } catch { notes.push('ISS NO_DATA'); }
    try {
      const ac = await fetch(`https://api.adsb.lol/v2/point/${centreLat.toFixed(3)}/${normLon(rotation).toFixed(3)}/100`).then((x) => x.json());
      const list = Array.isArray(ac.ac) ? ac.ac : [];
      for (const a of list.slice(0, 60)) {
        if (typeof a.lat === 'number' && typeof a.lon === 'number') {
          dots.push({ kind: 'planes', lat: a.lat, lon: a.lon, label: `✈️ ${a.flight?.trim() || a.hex || 'plane'}` });
        }
      }
      notes.push(list.length ? `${list.length} planes live (adsb.lol)` : 'planes NO_DATA here');
    } catch { notes.push('planes NO_DATA'); }
    setMoveDots(dots);
    setMoveMsg(`${notes.join(' · ')} · ships/traffic/cameras layers are in Live Feeds + town cameras (NO_DATA on this view until a feed answers) · ${new Date().toLocaleTimeString()}`);
  }, [centreLat, rotation]);

  const loadWater = useCallback(async () => {
    setMoveMsg('Loading live water data (NOAA)…');
    try {
      const j = await fetch('https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?date=latest&station=8518750&product=water_level&datum=MLLW&time_zone=lst_ldt&units=english&format=json').then((x) => x.json());
      const d = j.data?.[0];
      setMoveMsg(d
        ? `🌊 LIVE water level ${d.v} ft at The Battery, NYC (NOAA station 8518750) at ${d.t} — live gauge data; satellite water pictures are dated/near-live, never live video. Ocean temp layer: 🌊 OCEAN TEMP (NASA GIBS, near-live labelled).`
        : '🌊 Water gauge NO_DATA right now — satellite water pictures are dated/near-live, never live video.');
    } catch {
      setMoveMsg('🌊 Water gauge NO_DATA (feed did not answer) — satellite water pictures are dated/near-live, never live video.');
    }
  }, []);

  const goPlace = (drone: boolean) => {
    persistCentre();
    try {
      const entry = JSON.stringify({ lat: centreLat, lon: normLon(rotation), label: centreLabel() });
      sessionStorage.setItem('mti6_freeroam_entry', entry);
      if (drone) sessionStorage.setItem('mti6_drone_entry', entry);
    } catch { /* ignore */ }
    onFreeRoam(centreLat, normLon(rotation), centreLabel());
  };

  const showExchanges = layer !== 'currencies';
  const showCurrencies = layer !== 'exchanges';
  /* BOTH: major currencies only (clutter); CURRENCIES: all of them. */
  const currencies = layer === 'both'
    ? COUNTRY_CURRENCIES.filter((c) => c.major)
    : COUNTRY_CURRENCIES;

  /* Ant-size orbit toggle: tiny visual chip, >=44px hit area. */
  const ringBtn = (e: ExchangePlace) => {
    const a = anchorOf(e);
    const p = pointFor(e.lat, e.lon);
    const active = selected?.id === e.id;
    /* Bright = price feed wired; faded = no exchange/feed hooked
     * up yet, tap only explains (owner Dec 26). */
    const wired = !!e.priceSource;
    const col = wired ? (e.kind === 'crypto' ? '#00CFFF' : '#F5C542') : '#5B6B82';
    return (
      <button key={e.id} type="button"
        onPointerDown={(ev) => ev.stopPropagation()}
        onClick={(ev) => { ev.stopPropagation(); setSelected(e); }}
        aria-label={`${e.name}, ${exchangePlaceLabel(e)}${wired ? ', wired in' : ', faded off, no feed hooked up, tap why'}${p.visible ? '' : ', far side of globe'}`}
        title={`${e.name} — ${exchangePlaceLabel(e)}`}
        style={{
          position: 'absolute', left: a.x, top: a.y, zIndex: 20,
          transform: `translate(-50%,-50%) scale(${ringScale})`,
          width: Math.max(44, chipW), minHeight: 44, padding: 0,
          background: 'transparent', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: ringOpacity * (p.visible ? 1 : 0.45) * (wired ? 1 : 0.72),
          pointerEvents: 'auto',
        }}>
        <span style={{
          display: 'block', maxWidth: chipW, padding: '2px 5px',
          borderRadius: 8, textAlign: 'center', lineHeight: 1.15,
          background: active ? 'rgba(124,58,237,.55)' : 'rgba(4,18,38,.9)',
          border: `1px solid ${active ? '#a78bfa' : col}`,
          boxShadow: wired ? `0 0 6px ${col}55` : 'none',
          color: 'var(--mti6-text,#fff)',
        }}>
          <span style={{
            display: 'block', fontSize: phone ? 9 : 10, fontWeight: 800,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            maxWidth: chipW - 10,
          }}>
            {wired ? (e.kind === 'crypto' ? '🪙' : '📈') : '◐'} {e.name}
          </span>
          <span style={{
            display: 'block', fontSize: phone ? 7.5 : 8.5,
            color: 'var(--mti6-muted,#a9bfd6)',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            maxWidth: chipW - 10,
          }}>
            {phone ? e.town : exchangePlaceLabel(e)}
          </span>
        </span>
      </button>
    );
  };

  /* Crypto work-screen chip: original CryptoGlobe58 look (dark
   * pill, category-accent border, mono, star, short title) with
   * just a little futuristic glow on the edge. NO line to globe. */
  /* Unified outer work screens: 58 crypto + 19 stock, grouped by
   * asset filter, NO lines. Crypto opens WorkspaceDetail, stock
   * opens StockDetail. */
  type WorkChip = { key: string; title: string; kind: 'crypto' | 'stock'; accent: string; group: string };
  const workChips: WorkChip[] = [
    ...(asset !== 'stocks' ? CRYPTO_WORKSPACES.map((w) => ({
      key: `crypto-${w.id}`, title: w.title, kind: 'crypto' as const,
      accent: categoryForWorkspace(w.id)?.accent ?? '#00B7FF',
      group: categoryForWorkspace(w.id)?.label ?? 'Crypto',
    })) : []),
    ...(asset !== 'crypto' ? STOCK_SCREENS.map((w) => ({
      key: `stock-${w.id}`, title: w.title, kind: 'stock' as const,
      accent: STOCK_CATEGORIES[w.group] ?? '#F5C542', group: w.group,
    })) : []),
  ];
  const workAnchors = useMemo(
    () => perimeterAnchors(size.w, size.h, Math.max(1, workChips.length)),
    [size.w, size.h, workChips.length],
  );
  const workChip = (w: WorkChip, style: React.CSSProperties) => {
    const accent = w.accent;
    const active = w.kind === 'crypto'
      ? selectedWork === w.key.slice(7) : selectedStock?.id === w.key.slice(6);
    return (
      <button key={w.key} type="button" data-work-screen={w.key.slice(w.kind === 'crypto' ? 7 : 6)}
        data-work-kind={w.kind}
        onPointerDown={(ev) => ev.stopPropagation()}
        onClick={(ev) => {
          ev.stopPropagation();
          if (w.kind === 'crypto') setSelectedWork(w.key.slice(7));
          else setSelectedStock(STOCK_SCREENS.find((x) => x.id === w.key.slice(6)) ?? null);
        }}
        aria-label={`${w.title} ${w.kind} work screen, ${w.group}`}
        title={`${w.title} — ${w.group} (${w.kind})`}
        style={{
          minWidth: 44, minHeight: 44, padding: 0, background: 'transparent',
          border: 'none', cursor: 'pointer', flex: '0 0 auto',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          ...style,
        }}>
        <span style={{
          display: 'block', maxWidth: phone ? 92 : 78, padding: '3px 7px',
          borderRadius: 999, textAlign: 'center', lineHeight: 1.15,
          fontFamily: 'ui-monospace, monospace', fontSize: phone ? 9.5 : 8.5,
          fontWeight: 700, color: active ? '#050505' : 'var(--mti6-text,#fff)',
          background: active
            ? 'linear-gradient(135deg,#8B5CFF,#00B7FF)'
            : 'linear-gradient(160deg, rgba(16,24,44,.94), rgba(5,5,5,.92))',
          border: `1px solid ${accent}`,
          boxShadow: `0 0 7px ${accent}66, inset 0 0 6px ${accent}33`,
          backdropFilter: 'blur(3px)',
        }}>
          <span style={{ color: active ? '#050505' : accent }}>★</span>{' '}
          {w.kind === 'stock' ? '📈 ' : ''}{w.title.replace(/ Center| Command Center/g, '')}
        </span>
      </button>
    );
  };
  const selWork = CRYPTO_WORKSPACES.find((w) => w.id === selectedWork) ?? null;
  useEffect(() => { // laneD2 a11y: aria-modal work screen closes on Escape
    if (!selWork) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelectedWork(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selWork]);

  const layerBtn = (value: Layer, label: string) => (
    <button key={value} type="button" aria-pressed={layer === value}
      onClick={() => setLayer(value)}
      style={{
        minHeight: 40, padding: '4px 10px', borderRadius: 999,
        fontSize: 11, fontWeight: 900, letterSpacing: 0.5, cursor: 'pointer',
        border: `1px solid ${layer === value ? '#00CFFF' : 'rgba(0,207,255,.35)'}`,
        background: layer === value ? 'rgba(0,207,255,.28)' : 'rgba(4,18,38,.9)',
        color: 'var(--mti6-text,#fff)',
      }}>
      {label}
    </button>
  );

  const loadingFallback = (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,.72)', color: 'var(--mti6-text,#fff)' }}
      role="status" aria-label="Loading information window">
      <p style={{ fontSize: 28, fontWeight: 900 }}>⏳ Loading…</p>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[90] flex flex-col overflow-hidden"
      style={{ background: '#000', color: 'var(--mti6-text,#fff)' }}
      role="dialog" aria-label="Markets Globe, stocks and crypto, one map">
      <style>{`
        @keyframes omcg-twinkle{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.25)}}
        .omcg-star{animation:omcg-twinkle 2.6s ease-in-out infinite}
        @keyframes omcg-water{0%{background-position:0 0,60px 30px}100%{background-position:240px 90px,300px 150px}}
        .omcg-water{animation:omcg-water 14s linear infinite}
        html[data-eye-comfort] .omcg-water{animation:none}
        @media (prefers-reduced-motion:reduce){.omcg-water{animation:none}}
        html[data-eye-comfort] .omcg-star{animation:none;opacity:.25}
        @media (prefers-reduced-motion:reduce){.omcg-star{animation:none}}
      `}</style>

      {/* Header: title row + hint/layer-toggle row (toggle lives in
          the header so it never covers a ring toggle or the globe) */}
      <header className="px-3 py-2 shrink-0"
        style={{ background: 'rgba(2,10,24,.92)', borderBottom: '1px solid rgba(0,207,255,.35)' }}>
        <div className="flex items-center gap-3">
          <h2 className="text-lg sm:text-2xl font-black tracking-wide truncate min-w-0">
            🌐 MARKETS GLOBE — STOCKS + CRYPTO · ONE MAP
          </h2>
          <button type="button" onClick={onClose} aria-label="Close Markets Globe"
            className="ml-auto rounded-xl border font-black text-2xl shrink-0"
            style={{ minWidth: 56, minHeight: 56, borderColor: 'rgba(0,207,255,.6)', background: 'rgba(4,18,38,.9)', color: 'var(--mti6-text,#fff)' }}>
            ✕
          </button>
        </div>
        <div className="flex items-center gap-2 flex-wrap" style={{ marginTop: 2 }}>
          <p className="text-xs sm:text-sm" style={{
            color: 'var(--mti6-muted,#a9bfd6)', flex: '1 1 120px', minWidth: 0,
          }}>
            Drag to spin · double-tap zooms (top step → Free-Roam) · tap a ring
            name, a currency, or an outer ★ work screen · centre {centreLat.toFixed(1)}°,{' '}
            {normLon(rotation).toFixed(1)}° · zoom {zoom.toFixed(1)}×
          </p>
          <div className="flex gap-1.5 shrink-0" role="group" aria-label="Asset filter stocks crypto both">
            {(['crypto', 'stocks', 'both'] as AssetFilter[]).map((a) => (
              <button key={a} type="button" aria-pressed={asset === a} onClick={() => setAsset(a)}
                style={{
                  minHeight: 44, padding: '4px 12px', borderRadius: 999, fontSize: 12,
                  fontWeight: 900, cursor: 'pointer',
                  border: `1px solid ${asset === a ? (a === 'stocks' ? '#F5C542' : '#00CFFF') : 'rgba(255,255,255,.35)'}`,
                  background: asset === a ? 'rgba(139,92,255,.4)' : 'rgba(4,18,38,.9)',
                  color: 'var(--mti6-text,#fff)',
                }}>
                {a === 'crypto' ? '🪙 CRYPTO' : a === 'stocks' ? '📈 STOCKS' : '🌐 BOTH'}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5 shrink-0" role="group" aria-label="Globe layer">
            {layerBtn('exchanges', 'EXCHANGES')}
            {layerBtn('currencies', 'CURRENCIES')}
            {layerBtn('both', 'BOTH')}
            <button type="button" aria-pressed={satMode} onClick={() => setSatMode((v) => !v)}
              style={{
                minHeight: 44, padding: '4px 12px', borderRadius: 999, fontSize: 12,
                fontWeight: 900, cursor: 'pointer',
                border: `1px solid ${satMode ? '#57E389' : 'rgba(255,255,255,.35)'}`,
                background: satMode ? 'rgba(30,122,70,.55)' : 'rgba(4,18,38,.9)',
                color: 'var(--mti6-text,#fff)',
              }}>
              🛰️ SATELLITE
            </button>
          </div>
        </div>
        {!cleanMap && (
          <>
            {/* VIEW selector: scrollable, one Earth engine many views */}
            <div className="flex gap-1.5" role="group" aria-label="Map view selector"
              style={{ marginTop: 4, overflowX: 'auto', paddingBottom: 2 }}>
              {([
                ['🗺️ Flat', () => setSatMode(false)],
                ['🛰️ Satellite', () => { setSatLayer('esri'); setSatMode(true); }],
                ['🏙️ Streets', () => { setSatLayer('osm'); setSatMode(true); }],
                ['⛰️ Terrain', () => { setSatLayer('esri'); setSatMode(true); }],
                ['🌐 3D Globe', () => setSatMode(false)],
                ['🏢 3D City', () => goPlace(false)],
                ['🎛️ Command', () => setShowGuardian(true)],
                ['📈 Markets', () => setSatMode(false)],
                ['🚗 Traffic', () => { setSatMode(true); void loadMovement(); }],
                ['🌦️ Weather', () => { setSatLayer('gibs'); setSatMode(true); }],
                ['📡 Live Activity', () => { setSatMode(true); void loadMovement(); }],
                ['🎮 Free-Roam', () => goPlace(false)],
                ['🚁 Drone', () => goPlace(true)],
                ...(onFixedTime ? [['⏱️ Fixed-Time', onFixedTime] as [string, () => void]] : []),
              ] as Array<[string, () => void]>).map(([label, fn]) => (
                <button key={label} type="button" onClick={fn}
                  style={{
                    minHeight: 48, padding: '4px 12px', borderRadius: 999, fontSize: 13,
                    fontWeight: 900, cursor: 'pointer', whiteSpace: 'nowrap', flex: '0 0 auto',
                    border: '1px solid rgba(0,207,255,.5)', background: 'rgba(4,18,38,.9)',
                    color: 'var(--mti6-text,#fff)',
                  }}>{label}</button>
              ))}
            </div>
            {/* Appearance Studio + Connection Guardian */}
            <div className="flex items-center gap-1.5 flex-wrap" style={{ marginTop: 2 }}>
              <span className="text-xs font-black">🎨 Land:</span>
              {[['#1E7A46', 'green'], ['#0E7490', 'teal'], ['#B45309', 'gold'], ['#6D28D9', 'purple']].map(([c, name]) => (
                <button key={c} type="button" aria-label={`Land colour ${name}`} aria-pressed={landColor === c}
                  onClick={() => pickLandColor(c)}
                  style={{
                    minWidth: 48, minHeight: 48, borderRadius: 999, cursor: 'pointer',
                    border: landColor === c ? '3px solid #fff' : '1px solid rgba(255,255,255,.4)',
                    background: c,
                  }} />
              ))}
              <button type="button" onClick={() => setShowGuardian((v) => !v)}
                style={{
                  minHeight: 48, padding: '4px 12px', borderRadius: 999, fontSize: 13, fontWeight: 900,
                  cursor: 'pointer', border: '1px solid #F5C542', background: 'rgba(40,30,4,.92)', color: '#fff',
                }}>🛡️ CONNECTION GUARDIAN</button>
            </div>
          </>
        )}
        <button type="button" onClick={() => setCleanMap((v) => !v)} aria-pressed={cleanMap}
          style={{
            marginTop: 4, minHeight: 52, width: '100%', borderRadius: 12, fontSize: 15, fontWeight: 900,
            cursor: 'pointer', border: '1px solid #57E389',
            background: cleanMap ? 'rgba(30,122,70,.6)' : 'rgba(4,18,38,.92)', color: '#fff',
          }}>
          {cleanMap ? '👁️ SHOW CONTROLS' : '✨ ONE-TAP CLEAN MAP'}
        </button>
        {showGuardian && !cleanMap && (
          <div data-testid="connection-guardian" className="text-xs"
            style={{ marginTop: 6, maxHeight: 220, overflowY: 'auto', background: 'rgba(2,10,24,.95)', border: '1px solid #F5C542', borderRadius: 12, padding: 10 }}>
            <p className="font-black text-sm">🛡️ Connection Guardian — Earth providers</p>
            <p style={{ color: '#a9bfd6' }}>{CONNECTION_GUARDIAN_NOTE} Transit labels: LIVE POSITION / PREDICTED / SCHEDULED / ESTIMATED / UNAVAILABLE.</p>
            {EARTH_PROVIDERS.map((p) => (
              <p key={p.provider} style={{ marginTop: 6 }}>
                <b>{p.provider}</b> · {p.category} · <b>{p.status}</b> · {p.keyless ? 'keyless' : p.auth} · {p.cost} · {p.coverage} · {p.dataType} · refresh {p.refresh} · {p.license} · layers {p.layers.join('/')} · fallback {p.fallback}
              </p>
            ))}
          </div>
        )}
      </header>

      {/* Stage: super-big globe centre, orbit ring + lines outside */}
      <div ref={mainRef} className="relative flex-1 min-h-0 overflow-hidden">
        {/* Globe (spins with rotation, scales with zoom) */}
        <div className="absolute inset-0" style={{ touchAction: 'none', cursor: 'grab' }}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
          onWheel={onWheel} onDoubleClick={zoomInStep}
          aria-label="Spinning globe. Drag to spin, double-tap to zoom.">
          <div className="absolute rounded-full overflow-hidden"
            style={{
              width: R * 2, height: R * 2, left: cx - R, top: cy - R,
              background: 'radial-gradient(circle at 42% 38%, #14608A 0%, #0B4F6C 45%, #06334D 78%, #02182B 100%)',
              border: '3px solid #00CFFF',
              boxShadow: '0 0 34px rgba(0,207,255,.55), inset 0 0 60px rgba(0,120,255,.35)',
            }}>
            <svg viewBox="-100 -100 200 200" className="absolute inset-0 w-full h-full" aria-hidden
              data-testid="globe-land" data-land-paths={landPaths ? landPaths.length : 0}>
              {landPaths
                ? landPaths.map((d, i) => (
                  <path key={i} d={d} fill={landColor} fillOpacity="0.95"
                    stroke="#57E389" strokeWidth="0.55" strokeLinejoin="round" />
                ))
                : LAND_FALLBACK.map((l, i) => {
                  const p = orthoProject(l.lat, l.lon, centreLat, rotation);
                  if (!p.visible) return null;
                  return (
                    <ellipse key={i} cx={p.x * 100} cy={p.y * 100}
                      rx={l.rx} ry={l.ry} fill={landColor} opacity="0.9"
                      stroke="#57E389" strokeWidth="1" />
                  );
                })}
              <g fill="none" stroke="#00CFFF" strokeWidth="0.7" opacity="0.5">
                {[-60, -30, 0, 30, 60].map((la) => (
                  <ellipse key={la} cx="0"
                    cy={orthoProject(la, rotation, centreLat, rotation).y * 100}
                    rx={Math.cos(rad(la - centreLat)) * 100} ry={Math.cos(rad(la)) * 14} />
                ))}
                {[0, 30, 60, 90, 120, 150].map((off) => {
                  const rx = Math.abs(Math.cos(rad(rotation + off))) * 100;
                  return <ellipse key={off} cx="0" cy="0" rx={Math.max(1.5, rx)} ry="100" />;
                })}
              </g>
            </svg>
            {/* Moving water: animated currents/waves sheen over true-colour
                ocean; pauses Eye Comfort/reduced-motion. Effect, not live video. */}
            <span aria-hidden className="omcg-water absolute inset-0 pointer-events-none"
              style={{
                borderRadius: '50%', mixBlendMode: 'screen', opacity: 'var(--mti6-water-glow, 0.4)' as unknown as number,
                backgroundImage: 'repeating-radial-gradient(ellipse 90px 26px at 30% 40%, rgba(125,249,255,.16) 0 6px, transparent 7px 22px), repeating-radial-gradient(ellipse 120px 34px at 70% 65%, rgba(255,255,255,.10) 0 5px, transparent 6px 26px)',
                backgroundSize: '240px 120px, 300px 150px',
              }} />
            {STARS.map((s, i) => (
              <span key={i} aria-hidden className="omcg-star absolute rounded-full"
                style={{
                  left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s,
                  background: s.c, boxShadow: `0 0 6px ${s.c}`,
                  animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s`,
                }} />
            ))}
            <span className="absolute inset-x-0 text-center font-black pointer-events-none"
              style={{ top: '47%', color: '#B8F6FF', textShadow: '0 0 8px #000', fontSize: clamp(R * 0.11, 11, 26), letterSpacing: 1.5 }}>
              MTI6 GTADWIY
            </span>
          </div>
        </div>

        {/* Lines: globe surface point -> stationary orbit toggle
            (visible side only; clickable) */}
        {showExchanges && (
          <svg data-testid="exchange-lines" className="absolute inset-0 w-full h-full"
            style={{ pointerEvents: 'none', zIndex: 10, opacity: ringOpacity }}
            viewBox={`0 0 ${size.w} ${size.h}`} preserveAspectRatio="none" aria-hidden={false}>
            {ordered.map((e) => {
              const p = pointFor(e.lat, e.lon);
              if (!p.visible) return null;
              const a = anchorOf(e);
              const mx = (p.x + a.x) / 2;
              const my = (p.y + a.y) / 2;
              const dx = mx - cx;
              const dy = my - cy;
              const dl = Math.hypot(dx, dy) || 1;
              const qx = mx + (dx / dl) * 16;
              const qy = my + (dy / dl) * 16;
              const d = `M ${p.x} ${p.y} Q ${qx} ${qy} ${a.x} ${a.y}`;
              const active = selected?.id === e.id;
              const col = e.kind === 'crypto' ? '#00CFFF' : '#F5C542';
              return (
                <g key={e.id}>
                  <path d={d} fill="none" stroke={col}
                    strokeWidth={active ? 3 : 1.6} opacity={active ? 1 : 0.6} />
                  <path d={d} fill="none" stroke="transparent" strokeWidth="20"
                    style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                    onClick={() => setSelected(e)}>
                    <title>{e.name} — {exchangePlaceLabel(e)}</title>
                  </path>
                  <circle cx={p.x} cy={p.y} r={active ? 7 : 5} fill={col}
                    stroke="#fff" strokeWidth="1.5"
                    style={{ pointerEvents: 'all', cursor: 'pointer' }}
                    onClick={() => setSelected(e)}>
                    <title>{e.name}</title>
                  </circle>
                </g>
              );
            })}
          </svg>
        )}

        {/* Currency chips on the globe (visible side only; tap opens
            the country window, never starts a drag) */}
        {showCurrencies && (
          <div className="absolute inset-0" style={{ pointerEvents: 'none', zIndex: 12 }}
            aria-label="Country currencies on the globe">
            {currencies.map((c) => {
              const p = pointFor(c.lat, c.lon);
              if (!p.visible) return null;
              if (p.x < -30 || p.x > size.w + 30 || p.y < -30 || p.y > size.h + 30) return null;
              const active = selectedCountry?.code === c.code;
              return (
                <button key={c.code} type="button"
                  onPointerDown={(ev) => ev.stopPropagation()}
                  onClick={(ev) => { ev.stopPropagation(); setSelectedCountry(c); }}
                  aria-label={`${c.country}, ${c.name} ${c.code}`}
                  title={`${c.country} — ${c.name} (${c.code})`}
                  style={{
                    position: 'absolute', left: p.x, top: p.y,
                    transform: 'translate(-50%,-50%)',
                    minWidth: 44, minHeight: 32, padding: 0,
                    background: 'transparent', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    pointerEvents: 'auto',
                  }}>
                  <span style={{
                    display: 'block', padding: '1px 5px', borderRadius: 999,
                    fontSize: layer === 'currencies' ? 8.5 : 9.5, fontWeight: 800,
                    lineHeight: 1.2, whiteSpace: 'nowrap',
                    background: active ? 'rgba(124,58,237,.6)' : 'rgba(2,20,14,.88)',
                    border: `1px solid ${active ? '#a78bfa' : 'rgba(110,231,183,.75)'}`,
                    color: '#A7F3D0',
                  }}>
                    {c.symbol} {c.code}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Stationary orbit ring of exchange toggles (outside globe) */}
        {showExchanges && (
          <div className="absolute inset-0" style={{ pointerEvents: 'none', zIndex: 20 }}
            aria-label="Exchange orbit toggles">
            {ordered.map(ringBtn)}
          </div>
        )}

        {/* 58 crypto WORK screens on the OUTER side of everything,
            stationary while the globe spins, NO lines to the globe.
            Desktop: perimeter frame around the exchange orbit.
            Phone: scrollable arcs along the top and bottom. */}
        {!cleanMap && (<div data-testid="work-screen-toggles" className="absolute inset-0"
          style={{ pointerEvents: 'none', zIndex: 25 }}
          aria-label="Crypto and stock work screens around the globe">
          {phone ? (
            <>
              {[0, 1].map((half) => (
                <div key={half}
                  className="absolute inset-x-0 flex items-center gap-1 px-1"
                  style={{
                    [half === 0 ? 'top' : 'bottom']: 2, height: workRailH - 4,
                    overflowX: 'auto', overflowY: 'hidden', pointerEvents: 'auto',
                    scrollbarWidth: 'thin', WebkitOverflowScrolling: 'touch',
                  } as React.CSSProperties}
                  aria-label={half === 0
                    ? 'Work screens, first half, scroll sideways'
                    : 'Work screens, second half, scroll sideways'}>
                  {workChips
                    .slice(half * Math.ceil(workChips.length / 2), (half + 1) * Math.ceil(workChips.length / 2))
                    .map((w) => workChip(w, {}))}
                </div>
              ))}
            </>
          ) : (
            workChips.map((w, i) => {
              const a = workAnchors[i] ?? { x: cx, y: 27 };
              return workChip(w, {
                position: 'absolute', left: a.x, top: a.y,
                transform: 'translate(-50%,-50%)', pointerEvents: 'auto',
              });
            })
          )}

        </div>)}
        {/* Big zoom buttons, right-middle clear of the outer frame */}
        <button type="button" onClick={zoomInStep} aria-label="Zoom in"
          className="absolute rounded-full border font-black text-3xl"
          style={{
            right: 8, top: 'calc(50% - 62px)', zIndex: 40, minWidth: 56, minHeight: 56,
            background: 'rgba(4,18,38,.92)', borderColor: '#00CFFF',
            color: 'var(--mti6-text,#fff)',
          }}>+</button>
        <button type="button" onClick={zoomOutStep} aria-label="Zoom out"
          className="absolute rounded-full border font-black text-3xl"
          style={{
            right: 8, top: 'calc(50% + 6px)', zIndex: 40, minWidth: 56, minHeight: 56,
            background: 'rgba(4,18,38,.92)', borderColor: 'rgba(0,207,255,.6)',
            color: 'var(--mti6-text,#fff)',
          }}>−</button>

        {/* Satellite mode: land from satellites at the same centre.
            Dated imagery labelled, near-live NASA labelled, live
            movement on top, zoom down to Free-Roam/Drone here. */}
        {satMode && (
          <div className="absolute inset-0" data-testid="satellite-mode"
            style={{ zIndex: 35, background: '#01040d', overflow: 'hidden', touchAction: 'none' }}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove}
            onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
            onWheel={onWheel} onDoubleClick={zoomInStep}
            aria-label="Satellite view of the land. Drag to move, double-tap to zoom down.">
            {satTiles.map((t) => (
              <img decoding="async" key={t.key} src={t.url} alt="" draggable={false}
                style={{ position: 'absolute', left: t.left, top: t.top, width: t.size, height: t.size }} />
            ))}
            {/* Live movement dots (approx equirect offset from centre) */}
            {moveDots.filter((d) => moveLayers.includes(d.kind) || (d.kind === 'iss' && moveLayers.includes('satellites'))).map((d, i) => {
              const degPerPx = 360 / ((2 ** satZ) * 256) * (256 / Math.max(128, Math.ceil(Math.max(size.w, size.h) / 3)));
              const x = cx + (normLon(d.lon - rotation)) / degPerPx;
              const y = cy - (d.lat - centreLat) / degPerPx;
              if (x < -40 || x > size.w + 40 || y < -40 || y > size.h + 40) return null;
              return (
                <span key={i} title={d.label} style={{
                  position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)',
                  fontSize: 16, textShadow: '0 0 6px #000', pointerEvents: 'none',
                }}>{d.kind === 'iss' ? '🛰️' : '✈️'}</span>
              );
            })}
            <span aria-hidden style={{
              position: 'absolute', left: cx, top: cy, transform: 'translate(-50%,-50%)',
              color: '#fff', fontSize: 22, textShadow: '0 0 8px #000', pointerEvents: 'none',
            }}>◎</span>
            <div className="absolute inset-x-0 top-0 p-2" style={{ background: 'rgba(2,10,24,.88)' }}>
              <p className="text-sm font-black" style={{ color: '#fff' }}>
                {satLayer === 'esri'
                  ? '🛰️ Satellite photos of land and water in true colour — dated pictures, not live video'
                  : satLayer === 'osm'
                    ? '🏙️ Streets map — © OpenStreetMap contributors, dated map data'
                    : satLayer === 'sst'
                      ? '🌊 Ocean surface temperature from NASA satellites — near-live data picture, not live video'
                      : '🌎 NEAR-LIVE Earth photo from NASA satellites — a new picture every 10 minutes, about 40 minutes behind, Americas view, not live video'}
              </p>
              <p className="text-xs" style={{ color: '#a9bfd6' }}>
                {centreLabel()} · {centreLat.toFixed(2)}°, {normLon(rotation).toFixed(2)}° · zoom {zoom.toFixed(1)}×
                {' '}· {satLayer === 'esri' ? 'Esri, Maxar, Earthstar Geographics' : 'NASA GIBS'} · Ultra HD stays tap-only in World Earth
              </p>
              <div className="flex gap-1.5 flex-wrap" style={{ marginTop: 4 }}>
                {([['esri', '🛰️ DATED SATELLITE'], ['gibs', '🌎 NEAR-LIVE NASA'], ['osm', '🏙️ STREETS'], ['sst', '🌊 OCEAN TEMP']] as const).map(([v, label]) => (
                  <button key={v} type="button" aria-pressed={satLayer === v}
                    onPointerDown={(ev) => ev.stopPropagation()}
                    onClick={() => setSatLayer(v)}
                    style={{
                      minHeight: 44, padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 900, cursor: 'pointer',
                      border: `1px solid ${satLayer === v ? '#57E389' : 'rgba(255,255,255,.35)'}`,
                      background: satLayer === v ? 'rgba(30,122,70,.55)' : 'rgba(4,18,38,.9)', color: '#fff',
                    }}>{label}</button>
                ))}
                {['planes', 'ships', 'traffic', 'cameras', 'iss', 'satellites'].map((k) => (
                  <button key={k} type="button" aria-pressed={moveLayers.includes(k)}
                    onPointerDown={(ev) => ev.stopPropagation()}
                    onClick={() => setMoveLayers((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]))}
                    style={{
                      minHeight: 44, padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 800, cursor: 'pointer',
                      border: `1px solid ${moveLayers.includes(k) ? '#00CFFF' : 'rgba(255,255,255,.3)'}`,
                      background: moveLayers.includes(k) ? 'rgba(0,90,140,.6)' : 'rgba(4,18,38,.9)', color: '#fff',
                    }}>{k === 'planes' ? '✈️ planes' : k === 'ships' ? '🚢 ships' : k === 'traffic' ? '🚗 traffic' : k === 'cameras' ? '📹 cameras' : k === 'iss' ? '🛰️ ISS' : '🛰️ satellites'}</button>
                ))}
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-2" style={{ background: 'rgba(2,10,24,.9)' }}>
              <p className="text-xs" style={{ color: '#a9bfd6' }}>{moveMsg}</p>
              <div className="flex gap-1.5 flex-wrap" style={{ marginTop: 4 }}>
                {[
                  ['📡 LOAD LIVE MOVEMENT', () => { void loadMovement(); }],
                  ['🌊 LIVE WATER (NOAA TIDE)', () => { void loadWater(); }],
                  ['🎮 FREE ROAM HERE', () => goPlace(false)],
                  ['🚁 DRONE HERE', () => goPlace(true)],
                  ['🗺️ MAPS — BACK TO GLOBE', () => { persistCentre(); setSatMode(false); }],
                ].map(([label, fn]) => (
                  <button key={label as string} type="button"
                    onPointerDown={(ev) => ev.stopPropagation()}
                    onClick={fn as () => void}
                    style={{
                      minHeight: 52, padding: '6px 12px', borderRadius: 12, fontSize: 13, fontWeight: 900, cursor: 'pointer',
                      border: '1px solid #57E389', background: 'rgba(10,40,24,.92)', color: '#fff',
                    }}>{label as string}</button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {!cleanMap && (<footer className="px-3 py-1.5 text-[11px] sm:text-xs shrink-0"
        style={{ color: 'var(--mti6-muted,#a9bfd6)', background: 'rgba(2,10,24,.92)' }}>
        Outer ★ chips are your 58 crypto + 19 stock work screens (tap to open; no lines; CRYPTO/STOCKS/BOTH filters).
        Exchange and currency places are DISCOVERED city-level public locations —
        not verified street addresses. Prices/rates show only from a wired keyless
        feed inside the zoom windows, else NO_DATA / NOT_CONNECTED. UNKNOWN is
        never shown as zero. Prepare-only — nothing here trades or moves money.
      </footer>)}

      {/* Zoom-up windows (lazy; PIN / FREE ROAM keep prior behaviour) */}
      {selected && (
        <Suspense fallback={loadingFallback}>
          <ExchangeZoomWindow
            exchange={selected}
            onClose={() => setSelected(null)}
            onPin={() => {
              saveOneMap({
                pin: {
                  lat: selected.lat, lon: selected.lon,
                  label: `${selected.name} — ${exchangePlaceLabel(selected)}`,
                },
                lat: selected.lat, lon: selected.lon, zoom,
                map: 'crypto', placeLabel: exchangePlaceLabel(selected),
              });
            }}
            onFreeRoam={() => onFreeRoam(
              selected.lat, selected.lon,
              `${selected.name} — ${exchangePlaceLabel(selected)}`,
            )}
          />
        </Suspense>
      )}
      {selectedCountry && (
        <Suspense fallback={loadingFallback}>
          <CountryZoomWindow
            country={selectedCountry}
            onClose={() => setSelectedCountry(null)}
          />
        </Suspense>
      )}
      {selectedStock && (
        <Suspense fallback={loadingFallback}>
          <StockDetail screen={selectedStock} onClose={() => setSelectedStock(null)}
            onOpen={setSelectedStock} />
        </Suspense>
      )}
      {selWork && (
        <div className="fixed inset-0 z-[96] flex items-center justify-center p-2 sm:p-4"
          style={{ background: 'rgba(0,0,0,.72)' }}
          role="dialog" aria-modal="true" aria-label={`${selWork.title} work screen`}
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedWork(null); }}>
          <div className="flex w-full max-w-5xl flex-col overflow-hidden"
            style={{
              maxHeight: '92dvh', borderRadius: 16, background: '#0b0b0b',
              border: '1px solid rgba(139,92,255,.6)',
              boxShadow: '0 0 60px rgba(139,92,255,.35)',
              color: 'var(--mti6-text,#fff)',
            }}>
            <div className="flex items-center gap-2 p-2.5"
              style={{ borderBottom: '1px solid rgba(255,255,255,.12)' }}>
              <span style={{
                fontFamily: 'ui-monospace, monospace', fontSize: 13, fontWeight: 800,
              }}>
                ★ {selWork.title}
              </span>
              <span style={{
                fontFamily: 'ui-monospace, monospace', fontSize: 10,
                color: 'var(--mti6-muted,#a9bfd6)',
              }}>
                {categoryForWorkspace(selWork.id)?.label ?? ''} · CRYPTO WORK SCREEN
              </span>
              <button type="button" onClick={() => setSelectedWork(null)}
                aria-label={`Close ${selWork.title}`}
                className="ml-auto rounded-xl border font-black text-2xl"
                style={{
                  minWidth: 56, minHeight: 56, borderColor: 'rgba(139,92,255,.6)',
                  background: 'rgba(4,18,38,.9)', color: 'var(--mti6-text,#fff)',
                }}>✕</button>
            </div>
            <div className="overflow-y-auto p-3">
              <Suspense fallback={<p role="status" style={{ fontSize: 20, fontWeight: 800 }}>⏳ Loading {selWork.title}…</p>}>
                <WorkspaceDetail id={selWork.id}
                  onBack={() => setSelectedWork(null)}
                  onOpen={(id) => setSelectedWork(id)} />
              </Suspense>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

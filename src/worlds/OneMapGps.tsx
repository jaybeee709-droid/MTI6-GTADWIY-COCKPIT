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
 * MY LOCATION is one-shot geolocation on tap, no watchPosition.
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

type PinKind = 'resident' | 'business' | 'exchange' | 'earning' | 'pin';
interface GpsPin extends OneMapPin { kind: PinKind; detail?: string }
type BizState = 'not-queried' | 'loading' | 'ok' | 'empty' | 'error';

const FILTERS: Array<{ id: GpsFilter; label: string }> = [
  { id: 'residents', label: '👥 ONLY RESIDENTS' },
  { id: 'businesses', label: '🏪 ONLY BUSINESSES' },
  { id: 'exchanges', label: '📈 ONLY EXCHANGES' },
  { id: 'earning', label: '💰 ONLY EARNING' },
  { id: 'all', label: '🌐 ALL' },
];
const KIND_ICON: Record<PinKind, string> = {
  resident: '🧍', business: '🏪', exchange: '📈', earning: '💰', pin: '📍',
};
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
    lat: r.lat, lon: r.lon, label: r.label, kind: 'resident' as const,
    detail: 'SIMULATED spawned public person — game resident, not a real person, no tracking',
  })), [centre]);
  const exchanges = useMemo<GpsPin[]>(() => EXCHANGES.map((e) => ({
    lat: e.lat, lon: e.lon, label: e.name, kind: 'exchange' as const,
    detail: `${e.kind === 'crypto' ? 'Crypto' : 'Stock'} exchange · ${exchangePlaceLabel(e)} · DISCOVERED city-level`,
  })), []);
  /* Earning: no recorded earning places are shipped — zero pins,
   * honest NO_DATA panel below, never invented, never $0. */
  const earning: GpsPin[] = [];
  const pins: GpsPin[] =
    filter === 'residents' ? residents
    : filter === 'businesses' ? biz
    : filter === 'exchanges' ? exchanges
    : filter === 'earning' ? earning
    : [...residents, ...biz, ...exchanges, ...earning];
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
            lat, lon, kind: 'business' as const,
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

  const chooseFilter = (f: GpsFilter) => {
    setFilter(f);
    saveOneMap({ filter: f, map: 'gps' });
    /* Selecting businesses (or ALL, which includes them) is the
     * owner's explicit tap to query — never on mere opening. */
    if ((f === 'businesses' || f === 'all') && (bizState === 'not-queried' || bizStale)) {
      void queryBusinesses();
    }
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

  const statusLine =
    filter === 'residents' ? `👥 ${residents.length} SIMULATED residents around ${placeLabel} — spawned public people, not real tracking. Zoom + to separate them.`
    : filter === 'exchanges' ? `📈 ${exchanges.length} exchanges pinned — DISCOVERED city-level places (${visiblePins.length} in view).`
    : filter === 'earning' ? '💰 EARNING: NO_DATA — no recorded earning places yet, never $0.'
    : filter === 'businesses'
      ? bizState === 'not-queried' ? '🏪 Businesses NOT QUERIED yet — tap QUERY BUSINESSES (keyless OpenStreetMap, around the centre).'
        : bizState === 'loading' ? '🏪 Querying OpenStreetMap Nominatim around the centre…'
        : bizState === 'error' ? '🏪 Businesses NO_DATA — the OpenStreetMap query failed (offline or blocked). Nothing invented.'
        : bizState === 'empty' ? '🏪 Businesses NO_DATA — OpenStreetMap returned no shops near the centre. Nothing invented.'
        : `🏪 ${biz.length} businesses from OpenStreetMap around the centre${bizStale ? ' (centre moved — QUERY again for the new centre)' : ''}. © OpenStreetMap contributors.`
    : `🌐 ALL: ${residents.length} SIMULATED residents · ${bizState === 'ok' ? biz.length : 'NO_DATA'} businesses · ${exchanges.length} exchanges · earning NO_DATA (${visiblePins.length} pins in view).`;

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
      <div role="listbox" aria-label="GPS pin selector — only residents, businesses, exchanges, earning, or all"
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
      </div>
      <div aria-live="polite" className="px-3" style={{ fontSize: 16, minHeight: 24 }}>{statusLine}</div>
      {msg && <div aria-live="polite" className="px-3" style={{ fontSize: 15, color: 'var(--mti6-accent,#00b7ff)' }}>{msg}</div>}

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
        No live tracking of real people · residents SIMULATED · exchanges DISCOVERED city-level ·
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

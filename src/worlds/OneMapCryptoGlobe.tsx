/* OneMapCryptoGlobe (W3, owner Dec 25, 2026): Crypto World Globe
 * on the ONE MAP. Twinkling stars on a spinning globe; tap-and-hold
 * drag spins it, double-tap zooms a little each time and at the top
 * step enters Free-Roam automatically. Exchange panels (stock +
 * crypto) sit slid out to the edges and REMAIN STILL while the
 * globe spins; lines run from each visible exchange on the globe
 * to its stationary panel. Click a panel or a line for the zoom-up
 * information screen (name + town/state/country + analysis).
 * Honesty: places are DISCOVERED city-level (one-map.ts); BTC price
 * only from the wired keyless PRICE_SOURCES venue feed, else
 * NO_DATA; stock analysis NOT_CONNECTED — never invented. */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  EXCHANGES, distKm, exchangePlaceLabel, globeProject, loadOneMap,
  nextZoomStep, saveOneMap, type ExchangePlace,
} from '../one-map';
import { PRICE_SOURCES } from '../live-data-prices';

const normLon = (lon: number): number => ((lon + 540) % 360) - 180;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const rad = (d: number): number => (d * Math.PI) / 180;

/* Continent-ish land blobs (centre lat/lon + size) drawn through the
 * same orthographic projection as the exchanges, so the land moves
 * with the spin. Stylised, not a coastline claim. */
const LAND: Array<{ lat: number; lon: number; rx: number; ry: number }> = [
  { lat: 46, lon: -102, rx: 30, ry: 17 }, { lat: 18, lon: -96, rx: 13, ry: 9 },
  { lat: -12, lon: -60, rx: 17, ry: 22 }, { lat: 52, lon: 18, rx: 20, ry: 11 },
  { lat: 6, lon: 20, rx: 21, ry: 24 }, { lat: 48, lon: 88, rx: 34, ry: 16 },
  { lat: 22, lon: 78, rx: 12, ry: 14 }, { lat: 33, lon: 112, rx: 17, ry: 12 },
  { lat: -25, lon: 134, rx: 16, ry: 11 },
];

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

type PriceState =
  | { state: 'idle' | 'loading' | 'nodata' }
  | { state: 'live'; price: number; change24h: number | null; at: string };

export function OneMapCryptoGlobe({ onFreeRoam, onClose }: {
  onFreeRoam: (lat: number, lon: number, label: string) => void;
  onClose: () => void;
}) {
  const initial = useMemo(loadOneMap, []);
  const [rotation, setRotation] = useState(initial.lon); // centre longitude
  const [centreLat, setCentreLat] = useState(clamp(initial.lat, -60, 60));
  const [zoom, setZoom] = useState(clamp(initial.zoom || 1, 1, 6.5));
  const [selected, setSelected] = useState<ExchangePlace | null>(null);
  const [price, setPrice] = useState<PriceState>({ state: 'idle' });
  const [pinMsg, setPinMsg] = useState('');
  const [size, setSize] = useState({ w: 960, h: 640 });

  const mainRef = useRef<HTMLDivElement | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{ x: number; y: number; moved: number; t: number } | null>(null);
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const lastTap = useRef(0);
  const lastZoomAt = useRef(0);
  const stateRef = useRef({ rotation, centreLat, zoom });
  stateRef.current = { rotation, centreLat, zoom };

  const phone = size.w < 640;
  const panelW = phone ? 0 : clamp(size.w * 0.24, 196, 268);
  const bottomH = phone ? 118 : 0;
  const cx = size.w / 2;
  const cy = (size.h - bottomH) / 2;
  const baseR = Math.max(90, Math.min(size.w - panelW * 2, size.h - bottomH) * 0.42);
  const R = baseR * Math.sqrt(zoom);

  /* Measure the stage so lines/dots/panel anchors share one space. */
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

  /* Idle slow spin — paused while dragging, while reading a panel,
   * under Eye Comfort, and under prefers-reduced-motion. */
  useEffect(() => {
    const id = window.setInterval(() => {
      if (drag.current || selected) return;
      if (document.documentElement.hasAttribute('data-eye-comfort')) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      setRotation((r) => normLon(r + 0.35));
    }, 60);
    return () => window.clearInterval(id);
  }, [selected]);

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

  /* ---- zoom-up analysis: wired keyless venue BTC price only ---- */
  useEffect(() => {
    setPinMsg('');
    if (!selected) { setPrice({ state: 'idle' }); return; }
    const src = selected.priceSource;
    const fn = src ? PRICE_SOURCES[src] : undefined;
    if (!fn) { setPrice({ state: 'idle' }); return; }
    let live = true;
    setPrice({ state: 'loading' });
    fn('BTC')
      .then((v) => {
        if (!live) return;
        if (v && v.price > 0) {
          setPrice({
            state: 'live', price: v.price, change24h: v.change24h,
            at: new Date().toLocaleTimeString(),
          });
        } else setPrice({ state: 'nodata' });
      })
      .catch(() => { if (live) setPrice({ state: 'nodata' }); });
    return () => { live = false; };
  }, [selected]);

  const stocks = EXCHANGES.filter((e) => e.kind === 'stock');
  const cryptos = EXCHANGES.filter((e) => e.kind === 'crypto');

  /* Stationary panel anchors (panels never move; lines follow). */
  const anchorFor = (e: ExchangePlace): { x: number; y: number } => {
    if (phone) {
      const i = EXCHANGES.indexOf(e);
      return { x: ((i + 0.5) / EXCHANGES.length) * size.w, y: size.h - bottomH + 8 };
    }
    if (e.kind === 'stock') {
      const i = stocks.indexOf(e);
      return { x: panelW + 4, y: ((i + 0.5) / stocks.length) * size.h };
    }
    const i = cryptos.indexOf(e);
    return { x: size.w - panelW - 4, y: ((i + 0.5) / cryptos.length) * size.h };
  };

  const pointFor = (e: ExchangePlace) => {
    const p = globeProject(e.lat, e.lon, rotation);
    return {
      visible: p.visible,
      x: cx + p.x * R,
      y: cy + (p.y + Math.sin(rad(centreLat))) * R,
    };
  };

  const panelBtn = (e: ExchangePlace) => {
    const p = pointFor(e);
    const active = selected?.id === e.id;
    return (
      <button key={e.id} type="button" onClick={() => setSelected(e)}
        aria-label={`${e.name}, ${exchangePlaceLabel(e)}`}
        className="w-full text-left rounded-xl border px-3 py-2 shrink-0"
        style={{
          minHeight: 56, minWidth: phone ? 168 : undefined,
          color: 'var(--mti6-text,#fff)',
          background: active ? 'rgba(124,58,237,.38)' : 'rgba(4,18,38,.88)',
          borderColor: active ? '#a78bfa' : e.kind === 'crypto' ? 'rgba(0,207,255,.55)' : 'rgba(245,197,66,.5)',
          opacity: p.visible ? 1 : 0.62,
        }}>
        <span className="flex items-center gap-2">
          <span aria-hidden>{e.kind === 'crypto' ? '🪙' : '📈'}</span>
          <strong className="text-sm leading-tight">{e.name}</strong>
          <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded"
            style={{
              background: e.kind === 'crypto' ? 'rgba(0,207,255,.2)' : 'rgba(245,197,66,.2)',
              color: e.kind === 'crypto' ? '#7DF9FF' : '#FDE68A',
            }}>
            {e.kind === 'crypto' ? 'CRYPTO' : 'STOCK'}
          </span>
        </span>
        <span className="block text-xs mt-0.5" style={{ color: 'var(--mti6-muted,#a9bfd6)' }}>
          {exchangePlaceLabel(e)}{p.visible ? '' : ' · far side'}
        </span>
      </button>
    );
  };

  const selPoint = selected ? pointFor(selected) : null;

  return (
    <div className="fixed inset-0 z-[90] flex flex-col overflow-hidden"
      style={{ background: '#000', color: 'var(--mti6-text,#fff)' }}
      role="dialog" aria-label="Crypto World Globe, one map">
      <style>{`
        @keyframes omcg-twinkle{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.25)}}
        .omcg-star{animation:omcg-twinkle 2.6s ease-in-out infinite}
        @keyframes omcg-zoomup{from{opacity:0;transform:scale(.72) translateY(26px)}to{opacity:1;transform:scale(1) translateY(0)}}
        .omcg-zoomup{animation:omcg-zoomup .28s ease-out}
        html[data-eye-comfort] .omcg-star{animation:none;opacity:.25}
        html[data-eye-comfort] .omcg-zoomup{animation:none}
        @media (prefers-reduced-motion:reduce){.omcg-star,.omcg-zoomup{animation:none}}
      `}</style>

      {/* Header */}
      <header className="flex items-center gap-3 px-3 py-2 shrink-0"
        style={{ background: 'rgba(2,10,24,.92)', borderBottom: '1px solid rgba(0,207,255,.35)' }}>
        <div className="min-w-0">
          <h2 className="text-lg sm:text-2xl font-black tracking-wide truncate">
            🌐 CRYPTO WORLD GLOBE — ONE MAP
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--mti6-muted,#a9bfd6)' }}>
            Hold + drag to spin · double-tap zooms in (top step → Free-Roam) ·
            tap a panel or line · centre {centreLat.toFixed(1)}°, {normLon(rotation).toFixed(1)}° · zoom {zoom.toFixed(1)}×
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close Crypto World Globe"
          className="ml-auto rounded-xl border font-black text-2xl shrink-0"
          style={{ minWidth: 56, minHeight: 56, borderColor: 'rgba(0,207,255,.6)', background: 'rgba(4,18,38,.9)', color: 'var(--mti6-text,#fff)' }}>
          ✕
        </button>
      </header>

      {/* Stage + stationary outside panels + lines overlay */}
      <div ref={mainRef} className="relative flex-1 min-h-0">
        {/* Globe (centre; scales with zoom, spins with rotation) */}
        <div className="absolute inset-0" style={{ touchAction: 'none', cursor: 'grab' }}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
          onWheel={onWheel} onDoubleClick={zoomInStep}
          aria-label="Spinning globe. Drag to spin, double-tap to zoom.">
          <div className="absolute rounded-full overflow-hidden"
            style={{
              width: R * 2, height: R * 2, left: cx - R, top: cy - R,
              background: 'radial-gradient(circle at 42% 38%, #07294d 0%, #03162e 58%, #01040d 100%)',
              border: '3px solid #00CFFF',
              boxShadow: '0 0 34px rgba(0,207,255,.55), inset 0 0 60px rgba(0,120,255,.35)',
            }}>
            <svg viewBox="-100 -100 200 200" className="absolute inset-0 w-full h-full" aria-hidden>
              {LAND.map((l, i) => {
                const p = globeProject(l.lat, l.lon, rotation);
                if (!p.visible) return null;
                return (
                  <ellipse key={i} cx={p.x * 100}
                    cy={(p.y + Math.sin(rad(centreLat))) * 100}
                    rx={l.rx} ry={l.ry} fill="#0B4F8A" opacity="0.75"
                    stroke="#35B6FF" strokeWidth="1" />
                );
              })}
              <g fill="none" stroke="#00CFFF" strokeWidth="0.7" opacity="0.5">
                {[-60, -30, 0, 30, 60].map((la) => (
                  <ellipse key={la} cx="0"
                    cy={(-Math.sin(rad(la)) + Math.sin(rad(centreLat))) * 100}
                    rx={Math.cos(rad(la)) * 100} ry={Math.cos(rad(la)) * 14} />
                ))}
                {[0, 30, 60, 90, 120, 150].map((off) => {
                  const rx = Math.abs(Math.cos(rad(rotation + off))) * 100;
                  return <ellipse key={off} cx="0" cy={Math.sin(rad(centreLat)) * 100} rx={Math.max(1.5, rx)} ry="100" />;
                })}
              </g>
            </svg>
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

        {/* Lines: globe point → stationary panel (clickable) */}
        <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }}
          viewBox={`0 0 ${size.w} ${size.h}`} preserveAspectRatio="none" aria-hidden={false}>
          {EXCHANGES.map((e) => {
            const p = pointFor(e);
            if (!p.visible) return null;
            const a = anchorFor(e);
            const mx = (p.x + a.x) / 2;
            const my = (p.y + a.y) / 2 - 18;
            const d = `M ${p.x} ${p.y} Q ${mx} ${my} ${a.x} ${a.y}`;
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

        {/* Stationary panels, slid to the outside edges */}
        {phone ? (
          <div className="absolute inset-x-0 bottom-0 flex gap-2 overflow-x-auto px-2 py-2"
            style={{ height: bottomH, background: 'rgba(0,0,0,.72)' }}
            aria-label="Exchange panels">
            {EXCHANGES.map(panelBtn)}
          </div>
        ) : (
          <>
            <div className="absolute left-0 top-0 bottom-0 flex flex-col gap-1.5 overflow-y-auto px-1.5 py-2"
              style={{ width: panelW }} aria-label="Stock exchange panels">
              <p className="text-xs font-black tracking-widest px-1" style={{ color: '#FDE68A' }}>📈 STOCK EXCHANGES</p>
              {stocks.map(panelBtn)}
            </div>
            <div className="absolute right-0 top-0 bottom-0 flex flex-col gap-1.5 overflow-y-auto px-1.5 py-2"
              style={{ width: panelW }} aria-label="Crypto exchange panels">
              <p className="text-xs font-black tracking-widest px-1" style={{ color: '#7DF9FF' }}>🪙 CRYPTO EXCHANGES</p>
              {cryptos.map(panelBtn)}
            </div>
          </>
        )}

        {/* Big zoom buttons */}
        <div className="absolute flex flex-col gap-2" style={{
          right: phone ? 10 : panelW + 10, bottom: phone ? bottomH + 10 : 12, zIndex: 5,
        }}>
          <button type="button" onClick={zoomInStep} aria-label="Zoom in"
            className="rounded-full border font-black text-3xl"
            style={{ minWidth: 60, minHeight: 60, background: 'rgba(4,18,38,.92)', borderColor: '#00CFFF', color: 'var(--mti6-text,#fff)' }}>+</button>
          <button type="button" onClick={zoomOutStep} aria-label="Zoom out"
            className="rounded-full border font-black text-3xl"
            style={{ minWidth: 60, minHeight: 60, background: 'rgba(4,18,38,.92)', borderColor: 'rgba(0,207,255,.6)', color: 'var(--mti6-text,#fff)' }}>−</button>
        </div>
      </div>

      <footer className="px-3 py-1.5 text-[11px] sm:text-xs shrink-0"
        style={{ color: 'var(--mti6-muted,#a9bfd6)', background: 'rgba(2,10,24,.92)' }}>
        Exchange places are DISCOVERED city-level public locations — not verified street
        addresses. Prices show only from a wired keyless venue feed, else NO_DATA;
        stock analysis NOT_CONNECTED. UNKNOWN is never shown as zero. Prepare-only —
        nothing here trades or moves money.
      </footer>

      {/* Zoom-up information screen */}
      {selected && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-3"
          style={{ background: 'rgba(0,0,0,.72)' }}
          onClick={() => setSelected(null)}>
          <div className="omcg-zoomup w-full max-w-lg rounded-2xl border p-5"
            role="dialog" aria-modal="true" aria-label={`${selected.name} information`}
            style={{
              background: 'linear-gradient(160deg,#06203f,#020d1c)',
              borderColor: selected.kind === 'crypto' ? '#00CFFF' : '#F5C542',
              color: 'var(--mti6-text,#fff)', maxHeight: '92vh', overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}>
            <p className="text-xs font-black tracking-widest"
              style={{ color: selected.kind === 'crypto' ? '#7DF9FF' : '#FDE68A' }}>
              {selected.kind === 'crypto' ? '🪙 CRYPTO EXCHANGE' : '📈 STOCK EXCHANGE'} · DISCOVERED (city-level)
            </p>
            <h3 className="text-2xl sm:text-3xl font-black mt-1">{selected.name}</h3>
            <p className="text-base sm:text-lg mt-1">
              📍 {exchangePlaceLabel(selected)}
            </p>
            <p className="text-sm" style={{ color: 'var(--mti6-muted,#a9bfd6)' }}>
              {selected.lat.toFixed(2)}°, {selected.lon.toFixed(2)}°
              {selPoint && !selPoint.visible ? ' · currently on the far side of the globe — drag to spin it into view' : ''}
            </p>

            <div className="rounded-xl border px-4 py-3 mt-4"
              style={{ borderColor: 'rgba(0,207,255,.4)', background: 'rgba(0,0,0,.35)' }}>
              <p className="text-xs font-black tracking-widest" style={{ color: 'var(--mti6-muted,#a9bfd6)' }}>
                ANALYSIS
              </p>
              {selected.priceSource ? (
                price.state === 'loading' ? (
                  <p className="text-lg mt-1">Loading BTC from {selected.priceSource}…</p>
                ) : price.state === 'live' ? (
                  <>
                    <p className="text-2xl font-black mt-1">
                      BTC ${price.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      {price.change24h !== null && (
                        <span style={{ color: price.change24h >= 0 ? '#6EE7B7' : '#FCA5A5' }}>
                          {' '}{price.change24h >= 0 ? '▲' : '▼'} {Math.abs(price.change24h).toFixed(2)}% 24h
                        </span>
                      )}
                    </p>
                    <p className="text-sm" style={{ color: '#6EE7B7' }}>
                      ● LIVE — {selected.priceSource} keyless public feed · {price.at}
                    </p>
                  </>
                ) : (
                  <p className="text-lg mt-1">
                    BTC price NO_DATA — {selected.priceSource} feed did not answer. Nothing invented.
                  </p>
                )
              ) : (
                <p className="text-lg mt-1">
                  Stock analysis NOT_CONNECTED · NO_DATA — never invented.
                </p>
              )}
            </div>

            {pinMsg && <p className="text-base mt-3" style={{ color: '#6EE7B7' }}>{pinMsg}</p>}

            <div className="flex flex-wrap gap-2 mt-5">
              <button type="button" className="rounded-xl border font-bold px-4"
                style={{ minHeight: 56, borderColor: '#F5C542', background: 'rgba(245,197,66,.14)', color: 'var(--mti6-text,#fff)' }}
                onClick={() => {
                  saveOneMap({
                    pin: {
                      lat: selected.lat, lon: selected.lon,
                      label: `${selected.name} — ${exchangePlaceLabel(selected)}`,
                    },
                    lat: selected.lat, lon: selected.lon, zoom,
                    map: 'crypto', placeLabel: exchangePlaceLabel(selected),
                  });
                  setPinMsg(`📍 Pinned ${selected.name} on the One Map — every map now carries this pin.`);
                }}>
                📍 PIN HERE
              </button>
              <button type="button" className="rounded-xl border font-bold px-4"
                style={{ minHeight: 56, borderColor: '#00CFFF', background: 'rgba(0,207,255,.16)', color: 'var(--mti6-text,#fff)' }}
                onClick={() => onFreeRoam(
                  selected.lat, selected.lon,
                  `${selected.name} — ${exchangePlaceLabel(selected)}`,
                )}>
                🎮 FREE ROAM HERE
              </button>
              <button type="button" className="rounded-xl border font-bold px-4"
                style={{ minHeight: 56, borderColor: 'rgba(255,255,255,.4)', background: 'rgba(0,0,0,.4)', color: 'var(--mti6-text,#fff)' }}
                onClick={() => setSelected(null)}>
                ✕ CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

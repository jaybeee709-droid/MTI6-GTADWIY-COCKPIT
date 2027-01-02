import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ENTERABLE_TYPES, FURNISHING_KINDS, PLAN_SOURCES, TILE_ATTRIBUTION,
  botBuildInterior, clampDrone, flyStep, loadDrone, loadInteriors,
  overpassQuery, parseOverpassLabels, saveDrone, saveInterior, tileUrl,
  tileXY, zoomForAltitude,
  type DroneState, type Interior, type LabelPin, type PlaceType,
} from '../drone-floorplans';
import { loadOneMap, saveOneMap } from '../one-map';
import { MOVEMENT_LAYERS } from '../wireless-live';

/* Drone modes + floor plans/interiors (owner Dec 25 20:05 EST).
 * GLIDE satellite full movement / SIMPLE labelled no movement /
 * MOVEMENT toggle any mode. OVER-ONLY vs FULL DIRECTIONAL.
 * Interior designer: bots build up what we cannot see (BOT_BUILT),
 * owner redesigns every inside, saved per place. */
const btn = (on = false): React.CSSProperties => ({
  minHeight: 56, minWidth: 56, padding: '10px 14px', borderRadius: 14,
  border: `2px solid ${on ? '#00E5FF' : '#33506e'}`,
  background: on ? '#00305c' : 'rgba(0,10,24,.85)', color: '#fff',
  fontSize: 16, fontWeight: 800, cursor: 'pointer',
});
const h3: React.CSSProperties = { fontSize: 20, margin: '14px 0 8px', color: '#A5F3FC' };
const reduced = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.hasAttribute('data-eye-comfort'));

export function DroneFloorPanel() {
  const [drone, setDrone] = useState<DroneState>(() => {
    const d = loadDrone();
    const om = loadOneMap();
    return clampDrone({ ...d, lat: om.lat, lon: om.lon });
  });
  const [labels, setLabels] = useState<LabelPin[]>([]);
  const [labelMsg, setLabelMsg] = useState('Tap LOAD LABELS for street / park / water / address names here (OpenStreetMap).');
  const [card, setCard] = useState<LabelPin | null>(null);
  const [placeType, setPlaceType] = useState<PlaceType>('house');
  const [placeName, setPlaceName] = useState('My place');
  const [interior, setInterior] = useState<Interior | null>(null);
  const [inside, setInside] = useState(false);
  const [palette, setPalette] = useState<string>('Sofa');
  const [cardPlaceId, setCardPlaceId] = useState<string>('');
  const [snapshot, setSnapshot] = useState<Interior | null>(null);
  const [tick, setTick] = useState(0);
  const [tileFail, setTileFail] = useState(0);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const layers = loadOneMap().layers;

  const update = useCallback((d: DroneState) => {
    const next = saveDrone(d);
    setDrone(next);
    saveOneMap({ lat: next.lat, lon: next.lon });
  }, []);

  /* Movement animation tick (paused for reduced motion/Eye Comfort). */
  useEffect(() => {
    if (!drone.movement || reduced()) return;
    const t = setInterval(() => setTick((v) => v + 1), 900);
    return () => clearInterval(t);
  }, [drone.movement]);

  const z = zoomForAltitude(drone.altitudeM);
  const centre = tileXY(drone.lat, drone.lon, z);
  const tiles = useMemo(() => {
    const out: Array<{ key: string; url: string; dx: number; dy: number }> = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      out.push({
        key: `${dx},${dy}`, dx, dy,
        url: tileUrl(drone.view, z, centre.x + dx, centre.y + dy),
      });
    }
    return out;
  }, [drone.view, z, centre.x, centre.y]);

  const move = (heading: number) => {
    const km = Math.max(0.05, (drone.speedKmh / 3600) * 5);
    update(flyStep(drone, heading, km));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowUp: 0, ArrowRight: 90, ArrowDown: 180, ArrowLeft: 270,
      w: 0, d: 90, s: 180, a: 270,
    };
    if (e.key in map) { e.preventDefault(); move(map[e.key]); }
    if (e.key === 'q') update({ ...drone, altitudeM: drone.altitudeM * 1.4 });
    if (e.key === 'e') update({ ...drone, altitudeM: drone.altitudeM / 1.4 });
  };
  const voice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setLabelMsg('Voice seam: speech recognition NOT_CONNECTED in this browser — joystick, drag and keys fly the drone.'); return; }
    const rec = new SR();
    rec.lang = 'en-US';
    rec.onresult = (ev: any) => {
      const said = String(ev.results?.[0]?.[0]?.transcript ?? '').toLowerCase();
      if (said.includes('north') || said.includes('forward')) move(0);
      else if (said.includes('south') || said.includes('back')) move(180);
      else if (said.includes('east') || said.includes('right')) move(90);
      else if (said.includes('west') || said.includes('left')) move(270);
      else if (said.includes('up')) update({ ...drone, altitudeM: drone.altitudeM * 1.5 });
      else if (said.includes('down')) update({ ...drone, altitudeM: drone.altitudeM / 1.5 });
      setLabelMsg(`🎙️ Heard: “${said}”`);
    };
    rec.start();
  };

  const loadLabels = async () => {
    setLabelMsg('Loading labels from OpenStreetMap…');
    try {
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: `data=${encodeURIComponent(overpassQuery(drone.lat, drone.lon))}`,
      });
      if (!res.ok) throw new Error(String(res.status));
      const pins = parseOverpassLabels(await res.json());
      setLabels(pins);
      setLabelMsg(pins.length
        ? `${pins.length} labelled places here — streets, parks, waters, buildings, addresses (OpenStreetMap). Tap one.`
        : 'NO_DATA — no named places returned here yet.');
    } catch {
      setLabelMsg('NOT_CONNECTED — label source did not answer. Map still flies; tap LOAD LABELS to retry.');
    }
  };

  const placeId = cardPlaceId || `${placeType}-${placeName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'place'}-${drone.lat.toFixed(4)}-${drone.lon.toFixed(4)}`;
  const openInterior = () => {
    const saved = loadInteriors()[placeId];
    setInterior(saved ?? botBuildInterior(placeId, placeName, placeType));
    setInside(false);
  };
  const persist = (next: Interior) => setInterior(saveInterior(next));

  return (
    <section aria-label="Drone modes and floor plans" style={{ display: 'grid', gap: 10 }}>
      <h3 style={h3}>🚁 Drone — glide the city, or simple labelled map</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} role="group" aria-label="Drone view">
        <button type="button" style={btn(drone.view === 'glide')} aria-pressed={drone.view === 'glide'}
          onClick={() => update({ ...drone, view: 'glide', movement: true })}>
          🛰️ GLIDE — satellite + movement
        </button>
        <button type="button" style={btn(drone.view === 'simple')} aria-pressed={drone.view === 'simple'}
          onClick={() => update({ ...drone, view: 'simple', movement: false })}>
          🗺️ SIMPLE — labels, no movement
        </button>
        <button type="button" style={btn(drone.movement)} aria-pressed={drone.movement}
          onClick={() => update({ ...drone, movement: !drone.movement })}>
          {drone.movement ? '▶️ MOVEMENT ON' : '⏸️ MOVEMENT OFF'}
        </button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} role="group" aria-label="Fly style">
        <button type="button" style={btn(drone.fly === 'over-only')} aria-pressed={drone.fly === 'over-only'}
          onClick={() => update({ ...drone, fly: 'over-only' })}>
          🏙️ FLY OVER ONLY — above rooftops
        </button>
        <button type="button" style={btn(drone.fly === 'full-directional')} aria-pressed={drone.fly === 'full-directional'}
          onClick={() => update({ ...drone, fly: 'full-directional' })}>
          🧭 FULL DIRECTIONAL — between buildings
        </button>
      </div>

      <div
        role="application" aria-label={`Drone map ${drone.view} at ${drone.lat.toFixed(4)}, ${drone.lon.toFixed(4)}`}
        tabIndex={0} onKeyDown={onKey}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          const dy = e.clientY - drag.current.y;
          if (Math.abs(dx) + Math.abs(dy) < 24) return;
          drag.current = { x: e.clientX, y: e.clientY };
          move(dx > 0 ? 270 : dx < 0 ? 90 : dy > 0 ? 0 : 180);
        }}
        onPointerUp={() => { drag.current = null; }}
        style={{
          position: 'relative', height: 420, overflow: 'hidden', borderRadius: 18,
          border: '2px solid #155e75', background: '#04121e', touchAction: 'none',
        }}
      >
        {tiles.map((t) => (
          <img decoding="async" key={t.key} src={t.url} alt="" draggable={false} onError={() => setTileFail((v) => v + 1)}
            style={{
              position: 'absolute', width: 256, height: 256,
              left: `calc(50% + ${t.dx * 256 - 128}px)`,
              top: `calc(50% + ${t.dy * 256 - 128}px)`,
            }} />
        ))}
        {/* movement markers — layer truth labelled, positions illustrative around drone */}
        {drone.movement && MOVEMENT_LAYERS.filter((l) => layers.includes(l.id)).map((l, i) => {
          const a = ((i * 67 + tick * 18) % 360) * (Math.PI / 180);
          const r = 60 + (i % 4) * 34;
          return (
            <span key={l.id} title={`${l.label} · ${l.source} · ${l.truth}`}
              style={{
                position: 'absolute', left: `calc(50% + ${Math.cos(a) * r}px)`,
                top: `calc(50% + ${Math.sin(a) * r * 0.7}px)`,
                transform: 'translate(-50%,-50%)', fontSize: 22,
                filter: 'drop-shadow(0 0 6px #00E5FF)',
              }}>
              {l.label.split(' ')[0]}
            </span>
          );
        })}
        {labels.slice(0, 24).map((p) => (
          <button key={p.id} type="button" onClick={() => setCard(p)}
            aria-label={`${p.name}, ${p.kind}${p.address ? `, ${p.address}` : ''}`}
            style={{
              position: 'absolute',
              left: `${Math.max(8, Math.min(92, 50 + (p.lon - drone.lon) * 4000))}%`,
              top: `${Math.max(8, Math.min(92, 50 - (p.lat - drone.lat) * 4000))}%`,
              transform: 'translate(-50%,-50%)', maxWidth: 150,
              background: 'rgba(0,16,32,.88)', color: '#E0F2FE',
              border: '1px solid #38BDF8', borderRadius: 999,
              padding: '6px 10px', fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}>
            📍 {p.name}
          </button>
        ))}
        <span aria-hidden="true" style={{
          position: 'absolute', left: '50%', top: '50%',
          transform: 'translate(-50%,-50%)', fontSize: 40,
          filter: 'drop-shadow(0 0 10px #00E5FF)',
        }}>🚁</span>
        <span style={{
          position: 'absolute', left: 8, bottom: 8, background: 'rgba(0,0,0,.75)',
          color: '#fff', borderRadius: 8, padding: '4px 8px', fontSize: 12,
        }}>
          {drone.lat.toFixed(4)}, {drone.lon.toFixed(4)} · {Math.round(drone.altitudeM)}m · {drone.speedKmh}km/h · {TILE_ATTRIBUTION[drone.view]}{tileFail >= 9 ? ' · tiles NOT_CONNECTED here — drone still flies' : ''}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 64px)', gap: 8, justifyContent: 'center' }}
        role="group" aria-label="Drone joystick">
        <span />
        <button type="button" style={btn()} aria-label="Fly north" onClick={() => move(0)}>⬆️</button>
        <span />
        <button type="button" style={btn()} aria-label="Fly west" onClick={() => move(270)}>⬅️</button>
        <button type="button" style={btn()} aria-label="Voice fly" onClick={voice}>🎙️</button>
        <button type="button" style={btn()} aria-label="Fly east" onClick={() => move(90)}>➡️</button>
        <span />
        <button type="button" style={btn()} aria-label="Fly south" onClick={() => move(180)}>⬇️</button>
        <span />
      </div>
      <label style={{ fontSize: 16, fontWeight: 700 }}>
        Altitude {Math.round(drone.altitudeM)}m {drone.fly === 'over-only' ? '(over rooftops)' : '(street level allowed)'}
        <input type="range" min={drone.fly === 'over-only' ? 80 : 2} max={5000} step={10}
          value={drone.altitudeM} style={{ width: '100%', minHeight: 44 }}
          onChange={(e) => update({ ...drone, altitudeM: Number(e.target.value) })} />
      </label>
      <label style={{ fontSize: 16, fontWeight: 700 }}>
        Speed {drone.speedKmh} km/h
        <input type="range" min={0} max={220} step={5} value={drone.speedKmh}
          style={{ width: '100%', minHeight: 44 }}
          onChange={(e) => update({ ...drone, speedKmh: Number(e.target.value) })} />
      </label>
      <p style={{ margin: 0, fontSize: 15, opacity: 0.9 }}>
        Drag the map, use the joystick, arrow/WASD keys, Q/E altitude, or 🎙️ voice
        (“north / south / east / west / up / down”). The drone goes wherever you move it.
      </p>

      <button type="button" style={btn()} onClick={loadLabels}>
        🏷️ LOAD LABELS — homes, businesses, parks, waters, streets, highways
      </button>
      <p role="status" style={{ margin: 0, fontSize: 15 }}>{labelMsg}</p>
      {card && (
        <article aria-label={`Place card ${card.name}`} style={{
          border: '2px solid #38BDF8', borderRadius: 16, padding: 14,
          background: 'rgba(0,20,40,.92)',
        }}>
          <strong style={{ fontSize: 19 }}>📍 {card.name}</strong>
          <p style={{ margin: '6px 0', fontSize: 15 }}>
            {card.kind}{card.address ? ` · ${card.address}` : ' · address NO_DATA'}
            <br />{card.lat.toFixed(5)}, {card.lon.toFixed(5)} · source {card.source}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" style={btn()} onClick={() => {
              setPlaceName(card.name);
              setPlaceType(card.kind === 'building' ? 'building' : 'business');
              setCardPlaceId(`osm-${card.id}`);
            }}>🏠 DESIGN ITS INSIDE</button>
            <button type="button" style={btn()} onClick={() => setCard(null)}>✕ CLOSE</button>
          </div>
        </article>
      )}

      <h3 style={h3}>📐 Floor plans — real public plans, bots build the rest</h3>
      <div style={{ display: 'grid', gap: 8 }}>
        {PLAN_SOURCES.map((s) => (
          <div key={s.id} style={{
            display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap',
            border: '1px solid #1e3a5f', borderRadius: 12, padding: '10px 12px',
          }}>
            <span style={{ fontSize: 15 }}>
              <strong>{s.label}</strong> · {s.status}<br />
              <span style={{ opacity: 0.85 }}>{s.covers} · {s.licence}</span>
            </span>
            {s.url && (
              <a href={s.url} target="_blank" rel="noreferrer"
                style={{ ...btn(), display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
                OPEN ↗
              </a>
            )}
          </div>
        ))}
      </div>

      <h3 style={h3}>🛋️ Design each inside — enter any place</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} role="group" aria-label="Place type">
        {ENTERABLE_TYPES.map((t) => (
          <button key={t.type} type="button" style={btn(placeType === t.type)}
            aria-pressed={placeType === t.type} onClick={() => setPlaceType(t.type)}>
            {t.label}
          </button>
        ))}
      </div>
      <label style={{ fontSize: 16, fontWeight: 700 }}>
        Place name
        <input value={placeName} onChange={(e) => setPlaceName(e.target.value)}
          style={{
            display: 'block', width: '100%', minHeight: 56, fontSize: 18,
            borderRadius: 12, padding: '8px 12px', marginTop: 6,
            background: '#02101f', color: '#fff', border: '2px solid #33506e',
          }} />
      </label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" style={btn()} onClick={openInterior}>
          🤖 BOTS BUILD IT UP + OPEN DESIGNER
        </button>
        {interior && (
          <>
            <button type="button" style={btn(inside)} aria-pressed={inside}
              onClick={() => setInside(!inside)}>
              {inside ? '🚪 STEP OUTSIDE' : '🚪 ENTER INSIDE'}
            </button>
            <button type="button" style={btn()} onClick={() => {
              setSnapshot(interior);
              persist(botBuildInterior(placeId, placeName, placeType));
            }}>
              🔄 REDESIGN FROM SCRATCH
            </button>
            {snapshot && (
              <button type="button" style={btn()} onClick={() => { persist(snapshot); setSnapshot(null); }}>
                ↩️ UNDO REDESIGN
              </button>
            )}
          </>
        )}
      </div>

      {interior && (
        <div aria-label={`Interior of ${interior.placeLabel}`}>
          <p role="status" style={{ fontSize: 15, margin: '6px 0' }}>
            {interior.placeLabel} · {interior.type} · plan {interior.status} · {interior.note}
            {' '}Saved {new Date(interior.updatedAt).toLocaleString()}.
          </p>
          {inside ? (
            <div style={{
              borderRadius: 18, padding: 18, minHeight: 260,
              background: 'linear-gradient(180deg,#0b2a4a 0%,#123a5c 55%,#3a2a18 100%)',
              border: '2px solid #38BDF8',
            }}>
              <strong style={{ fontSize: 20 }}>🚪 Inside {interior.placeLabel} ({interior.status})</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
                {interior.rooms.map((r) => (
                  <span key={r.id} style={{
                    background: r.color, border: '2px solid #7DD3FC', borderRadius: 14,
                    padding: '18px 14px', fontSize: 16, fontWeight: 800,
                  }}>
                    {r.name}
                    <span style={{ display: 'block', fontWeight: 400, fontSize: 13 }}>
                      {interior.items.filter((i) =>
                        i.x >= r.x && i.x < r.x + r.w && i.y >= r.y && i.y < r.y + r.h)
                        .map((i) => i.label).join(' · ') || 'empty — design it'}
                    </span>
                  </span>
                ))}
              </div>
              <p style={{ fontSize: 14, opacity: 0.9 }}>
                Walk room to room here in Roam/Drone. Step outside to redesign the plan.
              </p>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} role="group" aria-label="Furniture palette">
                {FURNISHING_KINDS.map((k) => (
                  <button key={k} type="button" style={{ ...btn(palette === k), minHeight: 48 }}
                    aria-pressed={palette === k} onClick={() => setPalette(k)}>
                    {k}
                  </button>
                ))}
              </div>
              <p style={{ fontSize: 15, margin: '8px 0' }}>
                Tap a room to place the selected item. Tap an item chip under the plan to remove it.
              </p>
              <svg viewBox="0 0 90 90" role="img" aria-label="Floor plan"
                style={{ width: '100%', maxWidth: 520, background: '#02101f', borderRadius: 16, border: '2px solid #155e75' }}>
                {interior.rooms.map((r) => (
                  <g key={r.id} onClick={() => persist({
                    ...interior,
                    items: [...interior.items, {
                      id: `item-${Date.now()}`, kind: 'furniture', label: palette,
                      x: r.x + 1 + (interior.items.length % Math.max(1, r.w - 1)),
                      y: r.y + 1 + (interior.items.length % Math.max(1, r.h - 1)),
                    }],
                  })} style={{ cursor: 'pointer' }}>
                    <rect x={r.x * 10} y={r.y * 10} width={r.w * 10} height={r.h * 10}
                      fill={r.color} stroke="#7DD3FC" strokeWidth={0.7} />
                    <text x={r.x * 10 + 2} y={r.y * 10 + 6} fill="#fff" fontSize={4.2} fontWeight={700}>
                      {r.name}
                    </text>
                  </g>
                ))}
                {interior.items.map((i) => (
                  <g key={i.id}>
                    <circle cx={i.x * 10} cy={i.y * 10} r={2.6} fill="#FFC94D" stroke="#000" strokeWidth={0.4} />
                    <text x={i.x * 10 + 3} y={i.y * 10 + 1.4} fill="#FFE9A8" fontSize={3.4}>{i.label}</text>
                  </g>
                ))}
              </svg>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                {interior.items.map((i) => (
                  <button key={i.id} type="button" style={{ ...btn(), minHeight: 48 }}
                    aria-label={`Remove ${i.label}`}
                    onClick={() => persist({ ...interior, items: interior.items.filter((x) => x.id !== i.id) })}>
                    {i.label} ✕
                  </button>
                ))}
                <button type="button" style={btn()} onClick={() => persist({
                  ...interior,
                  rooms: [...interior.rooms, {
                    id: `room-${Date.now()}`, name: `Room ${interior.rooms.length + 1}`,
                    x: 0, y: 8, w: 4, h: 2, color: '#164e63',
                  }],
                })}>➕ ADD ROOM</button>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
export default DroneFloorPanel;

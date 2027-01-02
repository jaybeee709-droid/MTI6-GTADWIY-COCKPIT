import { useState } from 'react';
import { VERTICAL_BANDS, VERTICAL_LAYERS, SHOW_CAVES, SWIM_MODES, SWIM_TRANSITIONS, SWIM_HONESTY, initialSwim, swimMode, swimTransition, swimTick, verticalCensus } from './vertical-world-layers';
import type { SwimCharacter, SwimState, VerticalStatus } from './vertical-world-layers';
import { TRANSPORT_LAYERS, AGENCY_FEEDS, feedsForLayer, layerCanPaint, transportCounts } from './transport-live-layers';
import { DISPATCHER_RADIO_ROWS, dispatcherRadioCounts } from './dispatcher-radio';
import { PLACE_LEVEL_COMPLETENESS } from './place-completeness';
import { REALISM_TIERS, PHOTO_360_SOURCES } from './interiors-realism-pipeline';
import { STREAMING_RATIONALE, QA_CHECK_KINDS } from './angel-qa-streaming';
import { WORKING_VEHICLE_CATEGORIES, workingVehicleCounts } from './world-reality-vehicles';
import { WORLD_REALITY_SUBSYSTEMS, WORLD_REALITY_ENGINES } from './world-reality-buildings';
import { COMMERCE_MODES, MERCHANT_CATEGORIES, ORDER_FLOW } from './world-reality-commerce';
import { WORLD_REALITY_SOURCES, TRACKER_DISCOVERY_CATEGORIES, worldRealitySourceCounts } from './world-reality-sources';
import { TRANSIT_AUTHORITIES, transitCounts } from './world-reality-transit';
import { PLATFORM_INVENTORY_LISTS, UNIVERSAL_CONNECTOR_STATUS } from './platform-inventory-completeness';

/* Vertical World — sky to underground to underwater, transport, radio.
 * Inline styles (CSS ceiling). Counts derived from registries. */
/* Renderer colour law: #00B7FF wired/painting, amber #FFB020 catalog/faded,
 * grey gap/avoid — absence never green, no red (nothing here is a confirmed
 * active alert), violet #8B5CFF for the swim character (bot accent). */
const statusColor = (s: VerticalStatus) => s === 'WIRED' ? '#00B7FF' : s === 'CATALOG' || s === 'FADED_TAP' ? '#FFB020' : '#8a8a8a';

export function VerticalWorldPanel() {
  const [band, setBand] = useState('ALL');
  const [layer, setLayer] = useState('ALL');
  const [swim, setSwim] = useState<SwimCharacter>(() => initialSwim('FREE_ROAM'));
  const [swimMsg, setSwimMsg] = useState('');
  const trySwim = (to: SwimState) => { const r = swimTransition(swim, to); setSwim(r.character); setSwimMsg(r.ok ? r.reason : `Refused: ${r.reason}`); };
  const tickSwim = () => { const m = swimMode(swim.state); const r = swimTick(swim, m.breathesAir ? {} : { targetDepth: Math.min(m.depthMax, swim.depth + 4) }); setSwim(r.character); setSwimMsg(r.warning ?? `${m.label} · depth ${r.character.depth} m · oxygen ${r.character.oxygen}%`); };
  const vc = verticalCensus() as unknown as Record<string, unknown>;
  const tc = transportCounts() as unknown as Record<string, unknown>;
  const rc = dispatcherRadioCounts();
  const layers = VERTICAL_LAYERS.filter((l) => band === 'ALL' || l.band === band);
  const feeds = AGENCY_FEEDS.filter((f) => layer === 'ALL' || f.layers.includes(layer as never));
  const card = { border: '1px solid rgba(0,183,255,.35)', borderRadius: 14, padding: 14, background: 'rgba(0,183,255,.05)' } as const;
  const btn = (on: boolean) => ({ minHeight: 48, padding: '0 14px', borderRadius: 12, fontWeight: 800, border: '1px solid #00B7FF', background: on ? '#00B7FF' : 'transparent', color: on ? '#04121f' : '#fff' }) as const;
  return (
    <section aria-label="Vertical World sky ground underground underwater">
      <h3 style={{ fontSize: 22, fontWeight: 900 }}>🌍 Vertical World — sky · ground · underground · underwater</h3>
      <p style={{ color: '#B8B8B8', maxWidth: 900 }}>
        {VERTICAL_LAYERS.length} selectable layers · {SHOW_CAVES.length} published show caves (public only) · swim/dive {SWIM_MODES.length} states in Free-Roam and Story.
        Catalog is not live; faded needs your tap; gaps named, never faked. Census {JSON.stringify(vc)}
      </p>
      <div data-renderer="vertical-stack" aria-label="Vertical stack sky to underwater" style={{ display: 'grid', gap: 6, margin: '12px 0' }}>
        {VERTICAL_BANDS.map((b) => { const bl = VERTICAL_LAYERS.filter((l) => l.band === b.id); return (
          <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', border: '1px solid rgba(0,183,255,.25)', borderRadius: 12, padding: '8px 12px' }}>
            <strong style={{ minWidth: 150 }}>{b.icon} {b.label} · {bl.length}</strong>
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{bl.map((l) => <span key={l.id} title={`${l.label} — ${l.status}`} aria-label={`${l.label} ${l.status}`} style={{ width: 14, height: 14, borderRadius: '50%', background: statusColor(l.status), display: 'inline-block' }} />)}</span>
            <span style={{ color: '#B8B8B8', fontSize: 12 }}>{b.extent}</span>
          </div>); })}
        <span style={{ color: '#B8B8B8', fontSize: 12 }}>● <span style={{ color: '#00B7FF' }}>WIRED</span> · <span style={{ color: '#FFB020' }}>CATALOG / FADED_TAP</span> · <span style={{ color: '#8a8a8a' }}>GAP / AVOID</span> — absence never green.</span>
      </div>
      <div data-renderer="swim-indicator" aria-label="Swim dive character indicator" style={{ ...card, borderColor: 'rgba(139,92,255,.5)', background: 'rgba(139,92,255,.06)', marginBottom: 12 }}>
        <strong>🤿 Swim / dive character — </strong>
        <span style={{ background: '#8B5CFF', color: '#050505', borderRadius: 999, padding: '2px 12px', fontWeight: 800 }}>{swimMode(swim.state).label}</span>
        <span style={{ color: '#B8B8B8' }}> {swim.context} · speed ×{swimMode(swim.state).speed} · {swimMode(swim.state).breathesAir ? 'breathes air' : 'breath meter on'}</span>
        <div style={{ display: 'grid', gap: 6, marginTop: 10, maxWidth: 520 }}>
          <label style={{ fontSize: 12 }}>Depth {swim.depth} m / {swimMode(swim.state).depthMax} m<div style={{ height: 10, borderRadius: 6, background: 'rgba(255,255,255,.12)' }}><div style={{ height: 10, borderRadius: 6, background: '#8B5CFF', width: `${swimMode(swim.state).depthMax ? Math.min(100, (swim.depth / swimMode(swim.state).depthMax) * 100) : 0}%` }} /></div></label>
          <label style={{ fontSize: 12 }}>Oxygen {swim.oxygen}%<div style={{ height: 10, borderRadius: 6, background: 'rgba(255,255,255,.12)' }}><div style={{ height: 10, borderRadius: 6, background: '#8B5CFF', width: `${swim.oxygen}%` }} /></div></label>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {SWIM_TRANSITIONS[swim.state].map((to) => <button key={to} type="button" style={btn(false)} onClick={() => trySwim(to)}>{swimMode(to).label}</button>)}
          <button type="button" style={btn(false)} onClick={tickSwim}>Tick 1 game-second</button>
          <button type="button" style={btn(swim.scubaGear)} onClick={() => setSwim({ ...swim, scubaGear: !swim.scubaGear })}>Scuba gear {swim.scubaGear ? 'on' : 'off'}</button>
        </div>
        {swimMsg ? <p style={{ color: '#B8B8B8' }}>{swimMsg}</p> : null}
        <p style={{ color: '#B8B8B8', fontSize: 12 }}>{SWIM_HONESTY}</p>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" style={btn(band === 'ALL')} onClick={() => setBand('ALL')}>All bands</button>
        {VERTICAL_BANDS.map((b) => { const id = String((b as { id?: string }).id ?? b); return <button key={id} type="button" style={btn(band === id)} onClick={() => setBand(id)}>{id}</button>; })}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 12, marginTop: 12 }}>
        {layers.map((l) => <article key={l.id} style={card}><strong>{l.label ?? l.id}</strong><div style={{ color: '#00B7FF', fontFamily: 'monospace', fontSize: 11 }}>{l.status} · {l.source}</div><p style={{ color: '#B8B8B8' }}>{l.licence}</p></article>)}
      </div>
      <h4 style={{ fontSize: 19, fontWeight: 900 }}>🚆 Transport — pick only what you want to see</h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" style={btn(layer === 'ALL')} onClick={() => setLayer('ALL')}>All transport</button>
        {TRANSPORT_LAYERS.map((t) => <button key={t.id} type="button" style={btn(layer === t.id)} onClick={() => setLayer(t.id)}>{t.label ?? t.id}</button>)}
      </div>
      <p style={{ color: '#B8B8B8' }}>{AGENCY_FEEDS.length} agency feeds · {JSON.stringify(tc)} · tap a vehicle for operator, route, unit, speed, next stop — NO_DATA where the agency does not publish it.</p>
      <div data-renderer="transport-paint-strip" aria-label="Transport paint truth" style={{ display: 'grid', gap: 6, marginBottom: 12 }}>
        {TRANSPORT_LAYERS.map((t) => { const paints = layerCanPaint(t.id); const fl = feedsForLayer(t.id); const next = fl.find((f) => f.access === 'FADED_TAP_QUEUE') ?? fl[0]; return (
          <div key={t.id} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'baseline', border: `1px solid ${paints ? 'rgba(0,183,255,.45)' : 'rgba(255,176,32,.35)'}`, borderRadius: 12, padding: '8px 12px', opacity: paints ? 1 : 0.75 }}>
            <strong>{t.emoji} {t.label}</strong>
            <span style={{ color: paints ? '#00B7FF' : '#FFB020', fontFamily: 'monospace', fontSize: 12, fontWeight: 800 }}>{paints ? 'PAINTING — paints on World Globe flight markers (tap query, no polling)' : 'FADED — paints nothing yet'}</span>
            <span style={{ color: '#B8B8B8', fontSize: 12 }}>{fl.length} feed{fl.length === 1 ? '' : 's'}{paints ? '' : ` · next step: ${next ? next.tapStep : 'NO_DATA'}`}</span>
          </div>); })}
        <span style={{ color: '#B8B8B8', fontSize: 12 }}>Only a wired observed-position feed paints a moving vehicle — predicted arrivals and schedules never paint as positions. Zero fake positions.</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 12 }}>
        {feeds.map((f) => <article key={f.id} style={card}><strong>{f.label ?? f.id}</strong><div style={{ color: '#FFB020', fontFamily: 'monospace', fontSize: 11 }}>{f.access} · {f.coverage}</div></article>)}
      </div>
      <h4 style={{ fontSize: 19, fontWeight: 900 }}>📻 Dispatcher radio by place</h4>
      <p style={{ color: '#B8B8B8' }}>{DISPATCHER_RADIO_ROWS.length} rows · {JSON.stringify(rc.totals)} · public/official only, tap opens the provider page and plays there. MTA dispatcher radio has no official public stream — named GAP, never faked.</p>
      <h4 style={{ fontSize: 19, fontWeight: 900 }}>🗺️ Places · interiors · streaming</h4>
      <p style={{ color: '#B8B8B8' }}>
        Levels: {PLACE_LEVEL_COMPLETENESS.map((r) => `${r.level}`).join(' → ')} · interiors realism tiers {REALISM_TIERS.length}, photo/360 sources {PHOTO_360_SOURCES.length} licence-checked, BOT_BUILT always labelled, not every interior is known.
        Area streaming: {STREAMING_RATIONALE.length} principles — current area full, neighbors prefetch, far summary, Angel QA checks {QA_CHECK_KINDS.join('/')}.
      </p>
      <h4 style={{ fontSize: 19, fontWeight: 900 }}>🚛 World Reality — working vehicles, buildings, commerce</h4>
      <p style={{ color: '#B8B8B8' }}>
        {WORKING_VEHICLE_CATEGORIES.length} working-vehicle categories · {JSON.stringify(workingVehicleCounts())} — tap a vehicle for its intelligence panel, NO_DATA where not public, driver/plate/cargo never shown.
        Subsystems {WORLD_REALITY_SUBSYSTEMS.length} · engines {WORLD_REALITY_ENGINES.length} · Live Earth / Free Roam / Story / Drone labels always separate, simulated never presented real.
      </p>
      <p style={{ color: '#B8B8B8' }}>
        Commerce: {COMMERCE_MODES.map((m) => m.id).join(' / ')} never mixed · {MERCHANT_CATEGORIES.length} merchant categories · {ORDER_FLOW.length}-step order prepare-only, official-site fallback, you approve and pay there, payment in MTI6 DISABLED, simulation can never buy.
        Transit authorities worldwide {TRANSIT_AUTHORITIES.length} · {JSON.stringify(transitCounts())} — MTA is the example class, every agency feeds MTI6's own black/navy/electric-blue pop-up design, never provider UI. Sources {WORLD_REALITY_SOURCES.length} · {JSON.stringify(worldRealitySourceCounts())} · tracker discovery {TRACKER_DISCOVERY_CATEGORIES.length} categories public/authorized only.
        Inventories audited {PLATFORM_INVENTORY_LISTS.length} lists, every list counts sum, thin/gap named in docs/PLATFORM-INVENTORY-2026-12-30.md.
        Universal Connector: {UNIVERSAL_CONNECTOR_STATUS.length} status rows — registry/auth/fallback built, platform consumers partly wired, bots Tool Router owner-gated disabled until your grants tap.
      </p>
    </section>
  );
}

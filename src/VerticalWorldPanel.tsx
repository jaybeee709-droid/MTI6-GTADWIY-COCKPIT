import { useState } from 'react';
import { VERTICAL_BANDS, VERTICAL_LAYERS, SHOW_CAVES, SWIM_MODES, verticalCensus } from './vertical-world-layers';
import { TRANSPORT_LAYERS, AGENCY_FEEDS, transportCounts } from './transport-live-layers';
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
export function VerticalWorldPanel() {
  const [band, setBand] = useState('ALL');
  const [layer, setLayer] = useState('ALL');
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

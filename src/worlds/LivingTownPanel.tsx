import { useEffect, useState } from 'react';
import {
  GAUGES, INHERITANCE_KINDS, INHERITANCE_RULE, INHERITANCE_STEPS, INTELLIGENCE_KINDS, INTELLIGENCE_RULE,
  LIVING_HONESTY, LIVING_TOWN_MODES, PEDESTRIAN_ROUTINES, PEDESTRIAN_RULE, POLICE_RULE, POLICE_SERVICES,
  POLICE_UNITS, TOWNS, TOWN_ENTRY_STEPS, TRAFFIC_KINDS, TRAFFIC_RULES, WEATHER_FEED, WEATHER_MODES,
  gaugeBand, loadTown, pedestrianCard, saveTown, tickTown, trafficLabel, type TownState,
} from '../living-town';
import { CHARACTERS } from '../special-moves';
import { mediaByCategory } from '../town-media';
import { localNewsChain } from '../local-news';
import { dashboard, scan, PILOT } from '../global-intelligence';

const btn = { minHeight: 56, borderRadius: 12, padding: '10px 14px', fontWeight: 800, margin: 2 } as const;
const TABS = ['Gauges', 'Town Entry', 'Pedestrians', 'Police', 'Traffic', 'Weather', 'Inheritance', 'Intelligence'] as const;

export function LivingTownPanel() {
  const [s, setS] = useState<TownState>(() => loadTown());
  const [tab, setTab] = useState<(typeof TABS)[number]>('Gauges');
  const [ap, setAp] = useState('');
  useEffect(() => { saveTown(s); }, [s]);
  const town = TOWNS.find((t) => t.id === s.townId) ?? TOWNS[0];
  const say = (line: string, patch: Partial<TownState> = {}) =>
    setS((p) => ({ ...p, ...patch, log: [line, ...p.log].slice(0, 12) }));

  return (
    <section aria-label="Yahawah's World living town simulation" style={{ marginTop: 16, border: '1px solid #32D74B', borderRadius: 16, padding: 12 }}>
      <h4>🌍 {town.name}{s.inside ? ' (inside)' : ''} — GAME SIMULATION</h4>
      <p>{LIVING_HONESTY}</p>
      <div>
        {LIVING_TOWN_MODES.map((m) => (
          <button key={m.id} style={btn} aria-pressed={s.modeId === m.id}
            onClick={() => say(`Living mode: ${m.name} — ${m.note}`, { modeId: m.id })}>{m.name}</button>))}
        <button style={btn} onClick={() => { const n = tickTown(s, Date.now()); say('Tick (simulated).', { gauges: n.gauges }); }}>
          ⏭️ Tick</button>
      </div>
      <div role="tablist" aria-label="Living world sections">{TABS.map((t) => (
        <button key={t} role="tab" aria-selected={tab === t} style={btn} onClick={() => setTab(t)}>{t}</button>))}
      </div>

      {tab === 'Gauges' && <div>
        <h5>Gauges (simulated)</h5>
        {GAUGES.map((g) => { const v = s.gauges[g.id] ?? 0; return (
          <div key={g.id} style={{ margin: '8px 0' }}>
            <strong>{g.name}: {v}/100 ({gaugeBand(v)})</strong> <span>{g.low} → {g.high}</span>
            <div role="meter" aria-label={`${g.name} gauge simulated`} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}
              style={{ height: 18, borderRadius: 9, background: '#1f2937', overflow: 'hidden' }}>
              <div style={{ width: `${v}%`, height: '100%', background: v < 55 ? '#00B7FF' : v < 80 ? '#FFB020' : '#FF453A' }} />
            </div>
          </div>); })}
        <p>Simulated.</p>
      </div>}

      {tab === 'Town Entry' && <div>
        <h5>Towns · districts {TOWNS.reduce((a, t) => a + t.districts.length, 0)} · entry: {TOWN_ENTRY_STEPS.join(' → ')}</h5>
        {TOWNS.map((t) => (
          <button key={t.id} style={btn} aria-pressed={s.townId === t.id}
            onClick={() => say(`Welcome to ${t.name}. ${t.rule}`,
              { townId: t.id, inside: true })}>🚪 Enter {t.name}</button>))}
        <button style={btn} onClick={() => say(`Left ${town.name}.`, { inside: false })}>Leave</button>
        <p>{town.name} districts: {town.districts.join(' · ')}. Rule: {town.rule}</p>
      </div>}

      {tab === 'Pedestrians' && <div>
        <h5>Pedestrians (NPC)</h5>
        <p>{PEDESTRIAN_RULE}</p>
        <p>Routines: {PEDESTRIAN_ROUTINES.join(' · ')}</p>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <button key={i} style={btn} onClick={() => say(pedestrianCard(Date.now() + i * 7919))}>🚶 Pedestrian {i + 1}</button>))}
      </div>}

      {tab === 'Police' && <div>
        <h5>Police heat {s.gauges.heat ?? 0}</h5>
        <p>Units (6): {POLICE_UNITS.join(' · ')}</p>
        {POLICE_SERVICES.map((svc) => (
          <button key={svc} style={btn} onClick={() => say(`Police service (game): ${svc} in ${town.name}.`)}>{svc}</button>))}
        <button style={btn} onClick={() => say('Heat cleared (game).', { gauges: { ...s.gauges, heat: 0 } })}>
          Clear heat at station (game)</button>
        <p>{POLICE_RULE}</p>
      </div>}

      {tab === 'Traffic' && <div>
        <h5>Traffic {trafficLabel(s.gauges.traffic ?? 0)}</h5>
        <p>Kinds (8): {TRAFFIC_KINDS.join(' · ')}</p>
        <p>{TRAFFIC_RULES.join(' · ')}</p>
        <button style={btn} onClick={() => say(`Traffic (game): ${trafficLabel(s.gauges.traffic ?? 0)}`)}>
          🚦 Traffic</button>
      </div>}

      {tab === 'Weather' && <div>
        <h5>Weather (game)</h5>
        {WEATHER_MODES.map((w) => (
          <button key={w.id} style={btn} aria-pressed={s.weatherId === w.id}
            onClick={() => say(`Weather: ${w.name} — ${w.effect} (game simulation).`,
              { weatherId: w.id, gauges: { ...s.gauges, weather: w.severity } })}>{w.name}</button>))}
        <p>{WEATHER_FEED}</p>
      </div>}

      {tab === 'Inheritance' && <div>
        <h5>Inheritance (game)</h5>
        <p>Estate kinds (8): {INHERITANCE_KINDS.join(' · ')}</p>
        <p>Steps: {INHERITANCE_STEPS.join(' → ')}</p>
        <div>{CHARACTERS.map((c) => (
          <button key={c} style={btn} aria-pressed={s.heir === c}
            onClick={() => say(`Heir (game): ${c}`, { heir: c })}>Heir: {c}</button>))}
        </div>
        <button style={btn} onClick={() => say(`Will PREPARED (game): ${s.heir}`)}>
          📜 Prepare will (game)</button>
        <p>{INHERITANCE_RULE}</p>
      </div>}

      {tab === 'Intelligence' && <div>
        <h5>Intelligence</h5>
        {INTELLIGENCE_KINDS.map((k) => (
          <button key={k} style={btn} onClick={() => say(`${k}: GAME/SIMULATED; real NO_DATA`)}>
            📰 {k}</button>))}
        <p>{INTELLIGENCE_RULE}</p>
      </div>}

      <div aria-label="Town approach dashboard"><h5>🏘️ Bronx</h5>
        <button style={btn} onClick={() => setAp('shown')}>Approach</button>
        {ap === 'shown' && <span><button style={btn} onClick={() => setAp('open')}>📍 Open info</button>
          <button style={btn} onClick={() => setAp('')}>Bypass</button></span>}
        {ap === 'open' && <div>
          <p>Weather·Air·Cameras·311·News·Places</p>
          <div aria-label="Invest" style={{ maxHeight: 160, overflowY: 'auto' }}>
            {['Business','Property','DEX','Earning app','Market'].map(r => <p key={r}>💼 {r} — NO_DATA</p>)}
          </div>
          <h5>🌎 {scan(PILOT.place).connected}/30</h5>{dashboard(PILOT.place).map(c=><p key={c.id}>{c.icon} {c.label} · {c.status} · {c.source}</p>)}<h5>📸 Town media</h5>
          {mediaByCategory({name:'Bronx',admin1:'NY',country:'United States',cc:'US',lat:40.8448,lon:-73.8648,kind:'CITY',radiusKm:5}).map(g=>(
            <div key={g.category}><strong>{g.category}</strong>{g.rows.map(r=>(
              <p key={r.id}><a href={r.url} target="_blank" rel="noreferrer">{r.label}</a> · {r.truth} · {r.attribution}</p>))}</div>))}
          <h5>📰 Local news — Bronx / NY / US chain</h5>
          {localNewsChain({name:'Bronx',admin1:'New York',country:'United States'}).map(l=>(
            <p key={l.id}><a href={l.url} target="_blank" rel="noreferrer">{l.label}</a> · {l.status} · {l.note}</p>))}
          <p>NO_DATA where no source answers — never invented.</p>
          </div>}
      </div>
      <div role="status" aria-label="Living world log">
        {s.log.slice(0, 4).map((l, i) => <p key={i}>{l}</p>)}
      </div>
    </section>
  );
}

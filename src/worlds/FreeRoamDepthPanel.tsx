import React, { useState } from 'react';
import {
  FREEROAM_BUSINESSES, FREEROAM_CHARACTERS, FREEROAM_FLOORPLAN,
  FREEROAM_INVEST_CHECKLIST, FREEROAM_MOVEMENT, FREEROAM_TEAM_DOTS,
  loadFreeroamCommands, recordFreeroamCommand,
  type FreeroamCharacter, type FreeroamMovement,
} from '../freeroam-depth';
import { FreeRoamHealthPanel } from './FreeRoamHealthPanel';
import { FreeRoamMegaPanel } from './FreeRoamMegaPanel';
import { GtadwiyMasterPanel } from './GtadwiyMasterPanel';
import { SpecialMovesPanel } from './SpecialMovesPanel';
import { RealisticCombatPanel } from './RealisticCombatPanel';
import { LivingTownPanel } from './LivingTownPanel';
import { RegionalVoiceInspectionPanel } from './RegionalVoiceInspectionPanel';
import { RegionalPeoplePanel } from './RegionalPeoplePanel';
import { PlaceEarningsPanel } from './PlaceEarningsPanel';
import { PlaceMoneyLine } from './PlaceMoneyLine';
import type { EarningField } from '../place-earnings';

// Free Roam depth panel: minimap compass top-right with team dots
// (own bots), character switching, movement, businesses + investment
// prepare-only, conceptual floor plan. Inline styles (CSS ceiling).
const storage = (): Storage | null => { try { return window.localStorage; } catch { return null; } };
const btn: React.CSSProperties = { minHeight: 56, borderRadius: 12, border: '1px solid #155e75', background: '#001a33', color: '#e0f2fe', fontWeight: 700, padding: '10px 14px', cursor: 'pointer' };

export function FreeRoamDepthPanel() {
  const [character, setCharacter] = useState<FreeroamCharacter>('STAR');
  const [movement, setMovement] = useState<FreeroamMovement>('walk');
  const [gps, setGps] = useState(true);
  const [biz, setBiz] = useState<string | null>(null);
  const [inside, setInside] = useState(false);
  const [command, setCommand] = useState('');
  const [commands, setCommands] = useState(() => loadFreeroamCommands(storage()));
  const dot = FREEROAM_TEAM_DOTS[character];

  return (
    <section aria-label="Free Roam depth" style={{ position: 'relative', border: '1px solid #155e75', borderRadius: 16, padding: 16, background: 'linear-gradient(180deg,#001226,#000814)', color: '#fff' }}>
      {/* Minimap compass, top-right */}
      <div aria-label="Minimap compass" style={{ position: 'absolute', top: 12, right: 12, width: 132, height: 132, borderRadius: '50%', border: '2px solid #00B7FF', background: 'radial-gradient(circle,#00305c,#000814)', overflow: 'hidden', boxShadow: '0 0 18px rgba(0,183,255,.5)' }}>
        <span style={{ position: 'absolute', top: 2, left: '50%', transform: 'translateX(-50%)', fontSize: 11, fontWeight: 900, color: '#00B7FF' }}>N</span>
        {gps && <svg width="132" height="132" style={{ position: 'absolute', inset: 0 }} aria-hidden="true"><polyline points="20,110 55,75 80,80 105,35" fill="none" stroke="#FFC94D" strokeWidth="3" strokeDasharray="5 4" /></svg>}
        {FREEROAM_CHARACTERS.map((c) => { const d = FREEROAM_TEAM_DOTS[c]; return (
          <span key={c} title={c} style={{ position: 'absolute', left: `${d.x}%`, top: `${d.y}%`, width: c === character ? 12 : 7, height: c === character ? 12 : 7, borderRadius: '50%', background: c === character ? '#8B5CFF' : '#00B7FF', border: '1px solid #fff' }} />); })}
        <span aria-hidden="true" style={{ position: 'absolute', left: `${dot.x}%`, top: `${dot.y}%`, transform: `translate(-50%,-130%) rotate(${dot.heading}deg)`, color: '#FFC94D', fontSize: 16 }}>▲</span>
      </div>

      <h4 style={{ fontSize: 20, fontWeight: 900, color: '#7dd3fc', maxWidth: '65%' }}>🎮 Free Roam — you are {character}</h4>
      <p style={{ fontSize: 13, color: '#cbd5e1', maxWidth: '65%' }}>World Engine simulator layer. Businesses, interiors and investment signals prepare-only; conceptual where unverified.</p>
      <button type="button" style={{ ...btn, marginTop: 8 }} aria-pressed={gps} onClick={() => setGps(!gps)}>🧭 GPS route {gps ? 'ON' : 'OFF'}</button>

      <h5 style={{ marginTop: 16, fontWeight: 800 }}>Become any bot — team anywhere</h5>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {FREEROAM_CHARACTERS.map((c) => (
          <button key={c} type="button" aria-pressed={c === character} onClick={() => setCharacter(c)}
            style={{ ...btn, borderColor: c === character ? '#8B5CFF' : '#155e75', background: c === character ? '#2a1656' : '#001a33' }}>{c === 'STAR' ? '★ ' : ''}{c}</button>))}
      </div>

      <h5 style={{ marginTop: 16, fontWeight: 800 }}>Movement</h5>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {FREEROAM_MOVEMENT.map((m) => (
          <button key={m.id} type="button" aria-pressed={m.id === movement} onClick={() => setMovement(m.id)}
            style={{ ...btn, borderColor: m.id === movement ? '#00B7FF' : '#155e75' }}>{m.label} ×{m.speed}</button>))}
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
        <input aria-label={`Command for ${character}`} value={command} onChange={(e) => setCommand(e.target.value)}
          placeholder={`Command ${character} / team…`} style={{ flex: 1, minWidth: 200, minHeight: 56, borderRadius: 12, padding: '0 14px', fontSize: 16, background: '#000', color: '#fff', border: '1px solid #155e75' }} />
        <button type="button" style={btn} onClick={() => { if (!command.trim()) return; setCommands(recordFreeroamCommand(storage(), character, command, new Date())); setCommand(''); }}>Send command (prepare)</button>
      </div>
      {commands.slice(0, 3).map((c) => <p key={c.id} style={{ fontSize: 13, color: '#fcd34d' }}>▸ {c.character}: {c.text} — {c.state}</p>)}

      <h5 style={{ marginTop: 18, fontWeight: 800 }}>🏢 Businesses here — investment info</h5>
      <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
        {FREEROAM_BUSINESSES.map((b) => (
          <button key={b.id} type="button" aria-expanded={biz === b.id} onClick={() => setBiz(biz === b.id ? null : b.id)} style={{ ...btn, textAlign: 'left' }}>
            {b.label} <span style={{ color: '#fcd34d', fontSize: 12 }}>{b.state} · invest {b.investSignal}</span><PlaceMoneyLine place={b.id} />
            {biz === b.id && <span style={{ display: 'block', fontWeight: 400, fontSize: 13, marginTop: 6 }}>{b.note}<br />{FREEROAM_INVEST_CHECKLIST.join(' · ')}<PlaceEarningsPanel field={(b.id==='retail'||b.id==='food'?b.id:'general') as EarningField} /></span>}
          </button>))}
      </div>

      <button type="button" style={{ ...btn, marginTop: 16, width: '100%' }} aria-expanded={inside} onClick={() => setInside(!inside)}>
        🚪 {inside ? 'Exit building' : 'Enter building — floor plan'}
      </button>
      {inside && (
        <div style={{ marginTop: 10 }}>
          <svg viewBox="0 0 100 100" role="img" aria-label="Conceptual floor plan" style={{ width: '100%', maxHeight: 320, background: '#001226', borderRadius: 12, border: '1px solid #155e75' }}>
            {FREEROAM_FLOORPLAN.rooms.map((r) => (
              <g key={r.id}><rect x={r.x} y={r.y} width={r.w} height={r.h} fill="rgba(0,183,255,.14)" stroke="#00B7FF" />
              <text x={r.x + r.w / 2} y={r.y + r.h / 2} fill="#e0f2fe" fontSize="4.5" textAnchor="middle">{r.label}</text></g>))}
            <circle cx="20" cy="80" r="3" fill="#8B5CFF" stroke="#fff" />
          </svg>
          <p style={{ fontSize: 12, color: '#fcd34d' }}>{FREEROAM_FLOORPLAN.state} — {FREEROAM_FLOORPLAN.source}</p>
        </div>)}
      <FreeRoamHealthPanel character={character} /><FreeRoamMegaPanel /><GtadwiyMasterPanel /><SpecialMovesPanel /><RealisticCombatPanel /><LivingTownPanel /><RegionalPeoplePanel /><RegionalVoiceInspectionPanel />
    </section>
  );
}

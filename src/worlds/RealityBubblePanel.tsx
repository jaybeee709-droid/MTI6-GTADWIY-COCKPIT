/* 💎 QUALITY — Reality Bubble + custom profiles (owner Dec 26).
 * Built-in Reality Bubble, saved CUSTOM profiles, type-or-speak
 * creator. STAR/bots configure only supported settings; anything
 * unsupported is named, never pretended enabled. Guardian clamps
 * every profile to this device before it renders. */
import React, { useState } from 'react';
import {
  BUILTIN_PROFILES, BUBBLE_SIZE_MAX, BUBBLE_SIZE_MIN, BUBBLE_ZONES,
  bubbleSizeLabel, createCustomProfile, deleteProfile,
  duplicateProfile, guardianClamp, loadBubblePrefs, profileById,
  renameProfile, setActiveProfile, setBubbleSizeScale, setDefaultProfile,
  settingsFromInstruction, type BubblePrefs, type BubbleProfile,
} from '../reality-bubble';

const chip = (on: boolean): React.CSSProperties => ({
  fontSize: 16, padding: '10px 14px', minHeight: 56, borderRadius: 999,
  fontWeight: on ? 800 : 500,
});
const small: React.CSSProperties = { ...chip(false), minHeight: 48, fontSize: 14, padding: '6px 12px' };
const row: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' };
const inp: React.CSSProperties = { minHeight: 56, fontSize: 16, flex: 1, borderRadius: 999, padding: '0 16px' };

export const RealityBubblePanel: React.FC<{
  onPick: (profile: BubbleProfile) => void;
  /** Live slider apply — must NOT reload tiers/tokens. */
  onSize?: (scale: number, profile: BubbleProfile) => void;
}> = ({ onPick, onSize }) => {
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<BubblePrefs>(loadBubblePrefs);
  const [name, setName] = useState('');
  const [say, setSay] = useState('');
  const [note, setNote] = useState('');
  const active = profileById(prefs, prefs.activeId);
  const guard = guardianClamp(active.settings);
  const slide = (scale: number) => {
    const next = setBubbleSizeScale(prefs, scale);
    setPrefs(next); onSize?.(next.sizeScale, active);
  };
  const pick = (p: BubbleProfile) => {
    setPrefs(setActiveProfile(prefs, p.id)); onPick(p); setOpen(false);
  };
  const create = () => {
    const r = settingsFromInstruction(say || name, active.settings);
    const next = createCustomProfile(prefs, name || 'My Bubble', r.settings,
      r.applied.join(' · ') || 'Custom profile');
    setPrefs(next); setName(''); setSay('');
    setNote(`✅ Saved. Applied: ${r.applied.join(', ') || 'bubble defaults'}`
      + (r.unsupported.length ? ` · ⚠️ Not supported: ${r.unsupported.join('; ')}` : ''));
    onPick(profileById(next, next.activeId));
  };
  const voice = () => {
    const R = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!R) { setNote('🎤 Voice NO_DATA on this browser — type it instead'); return; }
    const r = new R(); setNote('🎤 Listening… say how your bubble should look');
    r.onresult = (e: any) => setSay(e.results[0][0].transcript);
    r.onerror = () => setNote('🎤 Voice ERROR — type it instead');
    r.start();
  };
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div style={row}>
        <button aria-expanded={open} aria-pressed={open} style={{ ...chip(open), minHeight: 64, fontSize: 17 }}
          onClick={() => setOpen(!open)}>💎 QUALITY · {active.name}</button>
        <span style={{ fontSize: 14 }}>
          {BUBBLE_ZONES.slice(0, 3).map((z) => z.label).join(' → ')} → 🌐 Beyond
        </span>
      </div>
      {/* Bubble size slider (owner Dec 26): slide big/small
          around drone or character. Always visible, big touch
          target, live-applies, saved on-device. Bigger bubble
          = more detail area + more data; smaller = less. */}
      <div style={{ display: 'grid', gap: 4 }}>
        <label htmlFor="bubble-size" style={{ fontSize: 16, fontWeight: 700 }}>
          💠 BUBBLE SIZE around drone / character: {bubbleSizeLabel(prefs.sizeScale)}
          {' '}· ~{Math.round(guard.settings.innerRadiusM * prefs.sizeScale)}m
        </label>
        <div style={row}>
          <span aria-hidden style={{ fontSize: 15 }}>◍ Small</span>
          <input id="bubble-size" type="range"
            aria-label="Bubble size around drone or character"
            min={BUBBLE_SIZE_MIN * 100} max={BUBBLE_SIZE_MAX * 100} step={5}
            value={Math.round(prefs.sizeScale * 100)}
            onChange={(e) => slide(Number(e.target.value) / 100)}
            style={{ flex: 1, minHeight: 56, height: 56, accentColor: '#00B7FF',
              cursor: 'pointer' }} />
          <span aria-hidden style={{ fontSize: 15 }}>⬤ Big</span>
          <button style={small} aria-label="Reset bubble size to 100 percent"
            onClick={() => slide(1)}>100%</button>
        </div>
      </div>
      {open && (
        <div role="listbox" aria-label="Quality profiles"
          style={{ maxHeight: 420, overflowY: 'auto', display: 'grid', gap: 8,
            border: '2px solid #00B7FF', borderRadius: 12, padding: 10 }}>
          {BUILTIN_PROFILES.map((p) => (
            <button key={p.id} role="option" aria-selected={prefs.activeId === p.id}
              style={{ ...chip(prefs.activeId === p.id), textAlign: 'left', borderRadius: 12 }}
              onClick={() => pick(p)}>
              {prefs.activeId === p.id ? '◉ ' : '○ '}{p.name} — {p.note}
              {prefs.defaultId === p.id ? ' · ⭐ default' : ''}
            </button>
          ))}
          <strong style={{ fontSize: 15 }}>CUSTOM</strong>
          {prefs.custom.length === 0 && (
            <span style={{ fontSize: 14 }}>No custom profiles yet — create one below.</span>)}
          {prefs.custom.map((p) => (
            <div key={p.id} style={row}>
              <button role="option" aria-selected={prefs.activeId === p.id}
                style={{ ...chip(prefs.activeId === p.id), textAlign: 'left', borderRadius: 12, flex: 1 }}
                onClick={() => pick(p)}>
                {prefs.activeId === p.id ? '◉ ' : '○ '}{p.name} — {p.note}
                {prefs.defaultId === p.id ? ' · ⭐ default' : ''}
              </button>
              <button style={small} aria-label={`Rename ${p.name}`}
                onClick={() => { const n = window.prompt('New name', p.name);
                  if (n) setPrefs(renameProfile(prefs, p.id, n)); }}>✏️</button>
              <button style={small} aria-label={`Duplicate ${p.name}`}
                onClick={() => setPrefs(duplicateProfile(prefs, p.id))}>📋</button>
              <button style={small} aria-label={`Set ${p.name} as default`}
                onClick={() => { const next = setDefaultProfile(prefs, p.id);
                  setPrefs(next); onPick(p); }}>⭐</button>
              <button style={small} aria-label={`Delete ${p.name}`}
                onClick={() => setPrefs(deleteProfile(prefs, p.id))}>🗑️</button>
            </div>
          ))}
          <strong style={{ fontSize: 15 }}>➕ Create your own — type or speak</strong>
          <div style={row}>
            <input aria-label="Profile name" placeholder="Profile name (e.g. My Reality Bubble)"
              value={name} onChange={(e) => setName(e.target.value)} style={inp} />
          </div>
          <div style={row}>
            <input aria-label="Describe your bubble"
              placeholder="STAR, max detail around me, distant basic 3D, smooth movement…"
              value={say} onChange={(e) => setSay(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && create()} style={inp} />
            <button style={chip(false)} aria-label="Speak instructions" onClick={voice}>🎤</button>
            <button style={{ ...chip(true), minHeight: 64 }} onClick={create}>💾 SAVE</button>
          </div>
          <span style={{ fontSize: 14 }}>
            🛡️ Guardian: {guard.device}
            {guard.clamped.length ? ` · clamped: ${guard.clamped.join('; ')}` : ' · within device limits'}
            {' '}· Source detail is the limit — no fake 8K, dated never live.
          </span>
          {note && <span aria-live="polite" style={{ fontSize: 15 }}>{note}</span>}
        </div>
      )}
    </div>
  );
};

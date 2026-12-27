import { useEffect, useRef, useState } from 'react';
import {
  AUDIO_LAYERS, AUDIO_RULE, GAME_ENTITIES, INSPECT_HONESTY, INSPECT_MODULES, INTERACTION_BUTTONS,
  REGIONAL_VOICES, SOURCE_STATUSES, VOICE_CHARACTERISTICS, VOICE_GAUGES, VOICE_GAUGE_ACTIONS, VOICE_RULE,
  WINDOW_CONTROLS, closeWindow, loadInspect, npcVoice, openWindow, parseInspectCommand, patchWindow,
  regionalVoiceTruth, saveInspect, starExplain, type GameEntity, type InspectState, type InspectWindow,
} from '../regional-voice-inspection';
import { speakAs, systemVoices } from '../voice-profiles';

const btn = { minHeight: 56, borderRadius: 12, padding: '10px 14px', fontWeight: 800, margin: 2, cursor: 'pointer' } as const;
const small = { minHeight: 44, borderRadius: 10, padding: '6px 10px', fontWeight: 700, margin: 2, cursor: 'pointer' } as const;
const TABS = ['Voices', 'Gauges', 'Inspect', 'Windows', 'STAR'] as const;

function speak(text: string, pitch = 0.55, rate = 0.92, volume = 1, langPrefix?: string) {
  return speakAs('STAR', text, undefined, { pitch, rate, volume, langPrefix }) > 0;
}

export function RegionalVoiceInspectionPanel() {
  const [s, setS] = useState<InspectState>(() => loadInspect());
  const [tab, setTab] = useState<(typeof TABS)[number]>('Voices');
  const [selected, setSelected] = useState<string | null>(null);
  const [command, setCommand] = useState('');
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  useEffect(() => { saveInspect(s); }, [s]);
  const region = REGIONAL_VOICES.find((r) => r.id === s.regionId) ?? REGIONAL_VOICES[0];
  const say = (line: string, patch: Partial<InspectState> = {}) =>
    setS((p) => ({ ...p, ...patch, log: [line, ...p.log].slice(0, 12) }));
  const entity = (id: string) => GAME_ENTITIES.find((e) => e.id === id) as GameEntity;
  const open = (id: string) => { setSelected(id); say(`Opened info window: ${entity(id).name} (${entity(id).status})`, { windows: openWindow(s.windows, id) }); };
  const patchWin = (id: string, patch: Partial<InspectWindow>) => setS((p) => ({ ...p, windows: patchWindow(p.windows, id, patch) }));
  const toggleFav = (id: string) => say(s.favorites.includes(id) ? `Removed favorite ${entity(id).name}` : `Saved favorite ${entity(id).name}`,
    { favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] });

  const act = (e: GameEntity, actionId: string) => {
    if (actionId === 'info' || actionId === 'customize') open(e.id);
    else if (actionId === 'talk' || actionId === 'listen') {
      const v = npcVoice(e.seed, s.regionId, s.gauges);
      const ok = speak(v.greeting, v.pitch, v.rate, v.volume, region.langPrefix);
      say(`${e.name}: “${v.greeting}” — ${v.style}, ${v.language}, ${v.personality}${ok ? '' : ' (device voice unavailable here — text only)'}`);
    } else if (actionId === 'star') { const line = starExplain(e); speak(line); say(line); }
    else if (actionId === 'map') say(`📍 ${e.name} game location marked on satellite GPS (${e.map.x}%, ${e.map.y}%).`);
    else say(`🎮 ${e.name} interactions: ${e.actions.join(' / ')} (game only, prepare-only).`);
  };

  const runCommand = () => {
    const parsed = parseInspectCommand(command);
    if (!parsed) { say(`STAR: I can open a building, character, vehicle, animal, or voice settings. Try “tell me about that building”.`); return; }
    if (parsed.target === 'voices') { setTab('Gauges'); say('STAR: Opening the regional voice settings.'); }
    else { const line = starExplain(entity(parsed.target)); speak(line); open(parsed.target); say(line); }
    setCommand('');
  };

  return (
    <section aria-label="Yahawah's World regional voice and universal inspection" style={{ marginTop: 16, border: '1px solid #8B5CFF', borderRadius: 16, padding: 12 }}>
      <h4>🗣️ Regional Voice &amp; Universal Inspection — {region.region} — GAME SIMULATION</h4>
      <p>{INSPECT_HONESTY}</p>
      <p>Modules: {INSPECT_MODULES.map(([id, n]) => `${id} ${n}`).join(' · ')}</p>
      <div role="tablist" aria-label="Regional voice inspection sections">{TABS.map((t) => (
        <button key={t} role="tab" aria-selected={tab === t} style={btn} onClick={() => setTab(t)}>{t}{t === 'Windows' && s.windows.length ? ` (${s.windows.length})` : ''}</button>))}
      </div>

      {tab === 'Voices' && <div>
        <h5>Regional voice libraries (10) — optional presets, mode: {s.mode === 'auto' ? 'AUTO REGIONAL' : 'CUSTOM VOICES'}</h5>
        {REGIONAL_VOICES.map((r) => (
          <button key={r.id} style={btn} aria-pressed={s.regionId === r.id}
            onClick={() => say(`Voice region: ${r.region} — ${r.styles.join(', ')}; languages ${r.languages.join(', ')}`, { regionId: r.id })}>{r.region}</button>))}
        <p>{VOICE_RULE}</p>
        <p>Device voices: {systemVoices().length || 'NO_DATA (none loaded yet)'} — {regionalVoiceTruth(s.regionId, systemVoices().map((v) => v.lang))}</p>
        <p>Per-character characteristics (13): {VOICE_CHARACTERISTICS.join(' · ')}</p>
        <h5>Sample NPC voices here — each unique</h5>
        {GAME_ENTITIES.filter((e) => e.kind === 'person').map((e) => { const v = npcVoice(e.seed, s.regionId, s.gauges); return (
          <div key={e.id}><strong>{e.icon} {e.name}</strong> — {v.style}, {v.language}, {v.personality}, pitch {v.pitch}, rate {v.rate}
            <button style={small} onClick={() => act(e, 'listen')}>👂 Preview voice</button></div>); })}
        <h5>Audio layers</h5>
        {AUDIO_LAYERS.map((a) => <p key={a.id}>{a.name}: <strong>{a.status}</strong></p>)}
        <p>{AUDIO_RULE}</p>
      </div>}

      {tab === 'Gauges' && <div>
        <h5>Town Settings → People → Voices &amp; Conversations — gauges (10)</h5>
        {VOICE_GAUGE_ACTIONS.map((a) => (
          <button key={a} style={btn} onClick={() => {
            if (a === 'AUTO REGIONAL') say('AUTO REGIONAL: voice preset follows the area you enter.', { mode: 'auto' });
            else if (a === 'CUSTOM VOICES') say('CUSTOM VOICES: your gauges below rule this town.', { mode: 'custom' });
            else if (a === 'RESET') say('Voice gauges reset to balanced.', { gauges: Object.fromEntries(VOICE_GAUGES.map((g) => [g.id, 50])) });
            else { const v = npcVoice(11, s.regionId, s.gauges); speak(v.greeting, v.pitch, v.rate, v.volume, region.langPrefix); say(`Preview: “${v.greeting}” (${v.style})`); }
          }}>{a}</button>))}
        {VOICE_GAUGES.map((g) => (
          <div key={g.id} style={{ margin: '10px 0' }}>
            <label htmlFor={`vg-${g.id}`}><strong>{g.name}: {s.gauges[g.id] ?? 50}/100</strong> <span>{g.low} → {g.high}</span></label>
            <input id={`vg-${g.id}`} type="range" min={0} max={100} value={s.gauges[g.id] ?? 50}
              aria-label={`${g.name} gauge`}
              style={{ width: '100%', minHeight: 44 }}
              onChange={(ev) => setS((p) => ({ ...p, mode: 'custom', gauges: { ...p.gauges, [g.id]: Number(ev.target.value) } }))} />
          </div>))}
        <p>Gauges shape fictional NPC conversation only — never a claim about real residents.</p>
      </div>}

      {tab === 'Inspect' && <div>
        <h5>Select anything — person, vehicle, building, animal, object</h5>
        <div aria-label="Circular satellite GPS with selectable markers"
          style={{ position: 'relative', width: 220, height: 220, borderRadius: '50%', border: '2px solid #00B7FF', background: 'radial-gradient(circle,#00305c,#000814)', margin: '8px 0' }}>
          <span style={{ position: 'absolute', top: 4, left: '50%', transform: 'translateX(-50%)', fontWeight: 900, color: '#00B7FF' }}>N · GPS</span>
          {GAME_ENTITIES.map((e) => (
            <button key={e.id} aria-label={`Inspect ${e.name} on GPS`} title={e.name} onClick={() => open(e.id)}
              style={{ position: 'absolute', left: `${e.map.x}%`, top: `${e.map.y}%`, transform: 'translate(-50%,-50%)', width: 44, height: 44, borderRadius: '50%', cursor: 'pointer' }}>{e.icon}</button>))}
        </div>
        <h5>Interaction buttons shown (tap to toggle)</h5>
        {INTERACTION_BUTTONS.map((b) => (
          <button key={b.id} style={small} aria-pressed={s.buttons.includes(b.id)} title={b.fn}
            onClick={() => setS((p) => ({ ...p, buttons: p.buttons.includes(b.id) ? p.buttons.filter((x) => x !== b.id) : [...p.buttons, b.id] }))}>
            {b.label} {s.buttons.includes(b.id) ? '✓' : '—'}</button>))}
        {GAME_ENTITIES.map((e) => (
          <div key={e.id} style={{ border: '1px solid #155e75', borderRadius: 12, padding: 10, margin: '8px 0' }}>
            <strong>{e.icon} {e.name}</strong> <span>[{e.kind} · {e.status}]</span>
            {s.favorites.includes(e.id) && <span> ⭐ favorite</span>}
            <div>{INTERACTION_BUTTONS.filter((b) => s.buttons.includes(b.id)).map((b) => (
              <button key={b.id} style={small} onClick={() => act(e, b.id)}>{b.label}</button>))}</div>
          </div>))}
        <p>Source statuses: {SOURCE_STATUSES.join(' · ')}. Fictional game data and real-world data stay in separate sections.</p>
      </div>}

      {tab === 'Windows' && <div>
        <h5>Universal information windows — multiple open at once</h5>
        <p>Controls: {WINDOW_CONTROLS.join(' · ')}</p>
        {s.windows.length === 0 && <p>No windows open — pick something in Inspect or tap a GPS marker. (NO_DATA, not zero windows invented.)</p>}
        <div style={{ position: 'relative', minHeight: s.windows.length ? 320 : 0 }}>
          {s.windows.map((w) => { const e = entity(w.entityId); return w.minimized ? (
            <div key={w.entityId} style={{ border: '1px solid #8B5CFF', borderRadius: 10, padding: 6, margin: 4, background: '#2a1656' }}>
              <span style={{ color: '#32D74B' }}>●</span> {e.icon} {e.name}
              <button style={small} onClick={() => patchWin(w.entityId, { minimized: false })}>Restore</button>
              <button style={small} onClick={() => say(`Closed ${e.name}`, { windows: closeWindow(s.windows, w.entityId) })}>Close</button>
            </div>) : (
            <article key={w.entityId} aria-label={`Information window ${e.name}`}
              style={{ position: 'relative', left: w.x, top: 0, width: w.maximized ? '100%' : w.size === 'S' ? '62%' : w.size === 'L' ? '96%' : '82%',
                border: '2px solid #8B5CFF', borderRadius: 14, padding: 12, margin: '10px 0', background: '#001226', maxHeight: w.maximized ? 'none' : 420, overflowY: 'auto' }}>
              <div role="button" tabIndex={0} aria-label={`Drag ${e.name} window`}
                style={{ cursor: 'grab', fontWeight: 900, padding: '8px 0' }}
                onPointerDown={(ev) => { drag.current = { id: w.entityId, dx: ev.clientX - w.x, dy: ev.clientY - w.y }; }}
                onPointerMove={(ev) => { if (drag.current?.id === w.entityId) patchWin(w.entityId, { x: Math.max(0, Math.min(120, ev.clientX - drag.current.dx)), y: ev.clientY - drag.current.dy }); }}
                onPointerUp={() => { drag.current = null; }}
                onKeyDown={(ev) => { if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { ev.preventDefault(); patchWin(w.entityId, { x: Math.max(0, Math.min(120, w.x + (ev.key === 'ArrowRight' ? 12 : -12))) }); } }}>
                ⠿ {e.icon} {e.name} [{e.status}]{w.pinned ? ' 📌' : ''}
              </div>
              <div>
                <button style={small} onClick={() => patchWin(w.entityId, { minimized: true })}>— Minimize</button>
                <button style={small} onClick={() => patchWin(w.entityId, { maximized: !w.maximized })}>▢ {w.maximized ? 'Restore size' : 'Maximize'}</button>
                <button style={small} onClick={() => patchWin(w.entityId, { pinned: !w.pinned })}>📌 {w.pinned ? 'Unpin' : 'Pin'}</button>
                <button style={small} onClick={() => patchWin(w.entityId, { expanded: !w.expanded })}>{w.expanded ? 'Collapse sections' : 'Expand sections'}</button>
                {(['S', 'M', 'L'] as const).map((z) => (
                  <button key={z} style={small} aria-pressed={w.size === z} onClick={() => patchWin(w.entityId, { size: z, maximized: false })}>Resize {z}</button>))}
                <button style={small} onClick={() => { const line = starExplain(e); speak(line); say(line); }}>⭐ Ask STAR</button>
                <button style={small} onClick={() => { try { void navigator.clipboard?.writeText(starExplain(e)); } catch { /* clipboard unavailable */ } say(`Copied ${e.name} information.`); }}>Copy</button>
                <button style={small} aria-pressed={s.favorites.includes(e.id)} onClick={() => toggleFav(e.id)}>⭐ Favorite</button>
                <button style={small} onClick={() => say(`Closed ${e.name}`, { windows: closeWindow(s.windows, w.entityId) })}>✕ Close</button>
              </div>
              {w.expanded && <div>
                <h6>🎮 Game information (SIMULATED)</h6>
                {e.game.map(([k, v]) => <p key={k}><strong>{k}:</strong> {v}</p>)}
                {e.kind === 'person' && (() => { const v = npcVoice(e.seed, s.regionId, s.gauges); return (
                  <p><strong>Voice:</strong> {v.style} · {v.language} · {v.personality} · pitch {v.pitch} · rate {v.rate}
                    <button style={small} onClick={() => act(e, 'listen')}>👂 Dialogue preview</button></p>); })()}
                <h6>🌎 Real-world information (separate)</h6>
                {e.real.map(([k, v]) => <p key={k}><strong>{k}:</strong> {v}</p>)}
                <p><strong>Actions:</strong> {e.actions.join(' / ')}</p>
                <p><strong>Related:</strong> {e.related.map((id) => (
                  <button key={id} style={small} onClick={() => open(id)}>{entity(id).icon} {entity(id).name}</button>))}</p>
              </div>}
            </article>); })}
        </div>
      </div>}

      {tab === 'STAR' && <div>
        <h5>⭐ Ask STAR about what you selected</h5>
        <p>Try: “STAR, tell me about that building” · “What about that character?” · “Change the neighborhood conversations.”</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input aria-label="Ask STAR to inspect" value={command} onChange={(ev) => setCommand(ev.target.value)}
            placeholder="STAR, tell me about that building…" style={{ flex: 1, minWidth: 220, minHeight: 56, borderRadius: 12, padding: '0 14px', fontSize: 16 }} />
          <button style={btn} onClick={runCommand}>⭐ Ask STAR</button>
        </div>
        {selected && <p>Selected: {entity(selected).icon} {entity(selected).name} — {starExplain(entity(selected))}</p>}
        <p>STAR opens the window and explains only labelled data: SIMULATED game facts, VERIFIED real facts with source, otherwise NO_DATA / UNKNOWN.</p>
      </div>}

      <div aria-live="polite">{s.log.slice(0, 4).map((l, i) => <p key={i}>▸ {l}</p>)}</div>
    </section>
  );
}

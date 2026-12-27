import { useEffect, useState } from 'react';
import {
  BOT_FIGHT_CONTROLS, CHARACTERS, COMBAT_BUTTONS, COMBAT_HONESTY, COMBO_CREATOR_STEPS, COMBO_MOVES,
  COMBO_PRESETS, DIALOGUE_CATEGORIES, EQUIPMENT_CATEGORIES, FIGHTING_STYLES, FINISH_FACTORS,
  FINISH_LIBRARY_SIZE, FINISH_TYPES, GAME_SHOPS, MECHANICS, MINIMAP_LAYERS, MINIMAP_RULE,
  REAL_WORLD_WEAPONS, REMOVED_SUPERNATURAL, SAMPLE_LINES, SHOP_FIELDS, VOICE_SETTINGS,
  finishSequence, loadCombat, nextFinish, saveCombat, validateCombo, type CombatSettings,
} from '../realistic-combat';

const btn = { minHeight: 56, borderRadius: 12, padding: '10px 14px', fontWeight: 800, margin: 2 } as const;
const TABS = ['Styles', 'Finish', 'Equipment & Shops', 'Combos', 'Voice', 'Bot Controls', 'Buttons', 'Minimap'] as const;

export function RealisticCombatPanel() {
  const [s, setS] = useState<CombatSettings>(() => loadCombat());
  const [tab, setTab] = useState<(typeof TABS)[number]>('Styles');
  const [dazed, setDazed] = useState(false);
  const [log, setLog] = useState('Pick a character and style. Grounded combat only — no supernatural powers.');
  useEffect(() => { saveCombat(s); }, [s]);
  const style = FIGHTING_STYLES.find((x) => x.id === s.styleId) ?? FIGHTING_STYLES[8];
  const set = (patch: Partial<CombatSettings>) => setS((p) => ({ ...p, ...patch }));

  return (
    <section aria-label="Yahawah's World realistic combat engine game" style={{ marginTop: 16, border: '1px solid #FFB020', borderRadius: 16, padding: 12, position: 'relative' }}>
      {/* Satellite minimap preview, top-right, circular (game simulation) */}
      <div aria-label="Satellite minimap preview game simulation" style={{ position: 'absolute', top: 8, right: 8, width: 104, height: 104, borderRadius: '50%', border: '3px solid #00B7FF', background: 'radial-gradient(circle at 40% 35%, #14532d, #052e16 60%, #02120a)', overflow: 'hidden' }}>
        <span style={{ position: 'absolute', top: 2, left: '46%', color: '#fff', fontWeight: 900 }}>N</span>
        <span title="Player" style={{ position: 'absolute', left: '47%', top: '47%', width: 10, height: 10, borderRadius: '50%', background: '#32D74B' }} />
        <span title="Companion bot" style={{ position: 'absolute', left: '62%', top: '58%', width: 8, height: 8, borderRadius: '50%', background: '#8B5CFF' }} />
        <span title="In-game shop" style={{ position: 'absolute', left: '26%', top: '30%', width: 8, height: 8, borderRadius: 2, background: '#D9A441' }} />
        <span title="Mission" style={{ position: 'absolute', left: '72%', top: '24%', width: 8, height: 8, borderRadius: 2, background: '#FFB020' }} />
      </div>
      <h4>🥊 Yahawah's World Realistic Combat &amp; Cinematic Action Engine — GAME ONLY</h4>
      <p style={{ maxWidth: 'calc(100% - 120px)' }}>{COMBAT_HONESTY}</p>
      <p><strong>Removed:</strong> {REMOVED_SUPERNATURAL.map(([r, g]) => `${r} → ${g}`).join(' · ')}</p>
      <div>{CHARACTERS.map((c) => (
        <button key={c} style={btn} aria-pressed={s.character === c} onClick={() => set({ character: c })}>{c}</button>))}
      </div>
      <div role="tablist" aria-label="Combat sections">{TABS.map((t) => (
        <button key={t} role="tab" aria-selected={tab === t} style={btn} onClick={() => setTab(t)}>{t}</button>))}
      </div>

      {tab === 'Styles' && <div>
        <h5>Fighting styles (9) — mechanics: {MECHANICS.join(' · ')}</h5>
        {FIGHTING_STYLES.map((f) => (
          <button key={f.id} style={btn} aria-pressed={s.styleId === f.id}
            onClick={() => { set({ styleId: f.id }); setLog(`${s.character} equips ${f.name}: ${f.focus}. Combo: ${f.combo.join(' → ')}`); }}>
            {f.name}</button>))}
        <p>{style.name}: {style.focus}. Signature combo: {style.combo.join(' → ')}. Impact, timing, animation, sound, camera — non-graphic.</p>
      </div>}

      {tab === 'Finish' && <div>
        <h5>Dazed opponent — finish prompt</h5>
        <p>Library: {FINISH_LIBRARY_SIZE} sequences (13 characters × 6 finish types), rotated so the same animation does not repeat. Varies by: {FINISH_FACTORS.join(' · ')}.</p>
        <button style={btn} onClick={() => { setDazed(true); setLog('OPPONENT STATUS: DAZED — FINISH AVAILABLE. Pick a button below (or let them recover).'); }}>
          Simulate dazed opponent</button>
        <button style={btn} onClick={() => { const n = nextFinish(s.lastFinish, Date.now()); setLog(`Suggested next finish (no repeat): ${n.name}`); }}>
          Suggest finish (no repeat)</button>
        {dazed && <div aria-label="Finish prompt">
          <strong>OPPONENT STATUS: DAZED · FINISH AVAILABLE</strong>
          {FINISH_TYPES.map((f) => (
            <button key={f.id} style={btn} onClick={() => { set({ lastFinish: f.id }); setDazed(false);
              setLog(finishSequence(s.character, style.name, f.id, 'nearby environment')); }}>
              {f.xbox}/{f.ps}/{f.keys} — {f.name}</button>))}
          <button style={btn} onClick={() => { setDazed(false); setLog('Opponent recovers. Fight continues.'); }}>Let recover</button>
        </div>}
      </div>}

      {tab === 'Equipment & Shops' && <div>
        <h5>Fictional game equipment (6 categories) + in-game shops (game coins only)</h5>
        {EQUIPMENT_CATEGORIES.map((c) => <p key={c.id}><strong>{c.name}</strong> — {c.customize}. Fictional game stats only; price NO_DATA until set in game, never $0.</p>)}
        {GAME_SHOPS.map((sh) => (
          <button key={sh.id} style={btn} onClick={() => setLog(`${sh.name}: sells ${sh.sells}. Currency: ${sh.currency}. Fields: ${SHOP_FIELDS.join(' · ')}`)}>
            🛒 {sh.name}</button>))}
        <p>{REAL_WORLD_WEAPONS}</p>
      </div>}

      {tab === 'Combos' && <div>
        <h5>Cinematic combo presets (5) + custom combo creator</h5>
        {COMBO_PRESETS.map((p) => (
          <button key={p.id} style={btn} aria-pressed={s.presetId === p.id}
            onClick={() => { set({ presetId: p.id }); setLog(`${s.character} preset ${p.name}: ${p.traits}`); }}>{p.name}</button>))}
        <p>Creator: {COMBO_CREATOR_STEPS.join(' → ')}. Tap moves to build (2–8):</p>
        {COMBO_MOVES.map((m) => (
          <button key={m} style={btn} onClick={() => set({ combo: [...s.combo, m].slice(0, 8) })}>+ {m}</button>))}
        <p>Your combo: {s.combo.length ? s.combo.join(' → ') : 'NO_DATA — none picked yet'}</p>
        <button style={btn} onClick={() => setLog(validateCombo(s.combo))}>Preview / validate combo</button>
        <button style={btn} onClick={() => set({ combo: [] })}>Clear combo</button>
      </div>}

      {tab === 'Voice' && <div>
        <h5>Combat voice &amp; dialogue — {s.character}</h5>
        <p>Categories (9): {DIALOGUE_CATEGORIES.join(' · ')}</p>
        <p>Settings (8): {VOICE_SETTINGS.join(' · ')}</p>
        {SAMPLE_LINES.map((l) => (
          <button key={l} style={btn} onClick={() => setLog(`${s.character} (game voice): “${l}”`)}>“{l}”</button>))}
      </div>}

      {tab === 'Bot Controls' && <div>
        <h5>Bot companion fighting controls (fictional game NPCs only)</h5>
        {BOT_FIGHT_CONTROLS.map((c) => (
          <label key={c.id} style={{ display: 'block', margin: '6px 0' }}>{c.name}{' '}
            <select aria-label={c.name} style={{ minHeight: 56, fontSize: 16 }}
              value={c.id === 'style' ? style.name : (s.bot[c.id] ?? c.options[0])}
              onChange={(e) => {
                if (c.id === 'style') { const f = FIGHTING_STYLES.find((x) => x.name === e.target.value); if (f) set({ styleId: f.id }); }
                else set({ bot: { ...s.bot, [c.id]: e.target.value } });
                setLog(`Bot ${c.name} = ${e.target.value} (game simulation)`);
              }}>
              {c.options.map((o) => <option key={o} value={o}>{o}</option>)}
            </select></label>))}
      </div>}

      {tab === 'Buttons' && <div>
        <h5>Assignable combat buttons (12) — Xbox / PlayStation / keyboard / touch, remap any</h5>
        {COMBAT_BUTTONS.map((b) => (
          <label key={b.action} style={{ display: 'block', margin: '6px 0' }}>
            <strong>{b.action}</strong> — Xbox {b.xbox} · PS {b.ps} · Keys {b.keys} · Touch {b.touch}{' '}
            <input aria-label={`Remap ${b.action}`} placeholder="Remap to…" style={{ minHeight: 56, fontSize: 16 }}
              value={s.remap[b.action] ?? ''}
              onChange={(e) => set({ remap: { ...s.remap, [b.action]: e.target.value } })} />
          </label>))}
        <button style={btn} onClick={() => { set({ remap: {} }); setLog('Combat buttons restored to defaults.'); }}>Restore defaults</button>
      </div>}

      {tab === 'Minimap' && <div>
        <h5>🛰️ Satellite GPS minimap — large circle, top-right (preview above)</h5>
        <p>{MINIMAP_RULE}</p>
        {MINIMAP_LAYERS.map((l) => (
          <button key={l} style={btn} aria-pressed={!!s.layers[l]}
            onClick={() => { set({ layers: { ...s.layers, [l]: !s.layers[l] } });
              setLog(`Minimap layer “${l}” ${s.layers[l] ? 'off' : 'on'} — game layer; physical GPS stays separate and off unless you enable it.`); }}>
            {s.layers[l] ? '✅' : '⬜'} {l}</button>))}
        <p>Selecting an in-game shop on the minimap opens its fictional inventory. Missing GPS = NO_DATA / NOT_CONNECTED, never 0,0.</p>
      </div>}

      <p role="status">{log}</p>
    </section>
  );
}

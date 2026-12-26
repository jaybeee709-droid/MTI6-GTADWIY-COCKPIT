/* Bot Lab (owner Dec 19): inside Design Settings — choose one
 * bot, change him head to toe, add glasses/jewelry/weapons,
 * save presets. Live preview is the real figure component. */
import { useState } from 'react';
import {
  armorOn, BOT_FORMS, BOT_LAB_BUILTIN_PRESETS, capeOn, crownOn, loadBotLab, saveBotLab,
  type BotLabLook, type BotLabStore,
} from './bot-lab';
import { ANGEL_LOOKS, TRIBE_LOOKS } from './bot-embodiment';
import { catalogSearchLinks, searchCatalog } from './bot-lab-catalog';
import { AngelFigure, StarFigure, TribeFigure, WorkerFigure } from './worlds/BotEmbodiment';
import { MOTIONS, type Motion } from './bot-animation';

const btn = 'flex min-h-[56px] items-center justify-center gap-2 rounded-xl border px-4 text-base font-bold';
interface BotChoice { id: string; name: string; kind: 'star' | 'tribe' | 'angel' | 'worker'; }
const BOTS: BotChoice[] = [
  { id: 'STAR', name: '★ STAR', kind: 'star' },
  ...TRIBE_LOOKS.map((l) => ({ id: l.principalId, name: l.name, kind: 'tribe' as const })),
  ...ANGEL_LOOKS.map((a) => ({ id: a.id, name: a.name, kind: 'angel' as const })),
  { id: 'WORKER', name: 'WORKER', kind: 'worker' },
];
const COLOR_ROWS: Array<{ field: keyof BotLabLook; label: string; fallback: string; kinds: string }> = [
  { field: 'skin', label: 'Skin', fallback: '#7a4a28', kinds: 'star tribe' },
  { field: 'eyes', label: 'Eyes', fallback: '#4a2a12', kinds: 'star tribe' },
  { field: 'hair', label: 'Hair colour', fallback: '#17110b', kinds: 'star tribe' },
  { field: 'beard', label: 'Beard colour', fallback: '#17110b', kinds: 'star tribe' },
  { field: 'glassesColor', label: 'Glasses colour', fallback: '#e8b64c', kinds: 'star tribe angel worker' },
  { field: 'robe', label: 'Robe', fallback: '#6d28d9', kinds: 'star tribe' },
  { field: 'trim', label: 'Robe trim', fallback: '#e8b64c', kinds: 'star tribe' },
  { field: 'jewelry', label: 'Jewelry / crown gold', fallback: '#e8b64c', kinds: 'star tribe angel worker' },
  { field: 'gem', label: 'Gems / crown jewels', fallback: '#e11d48', kinds: 'star tribe angel worker' },
  { field: 'armor', label: 'Ornate armor', fallback: '#e8b64c', kinds: 'star tribe angel' },
  { field: 'cape', label: 'Cape', fallback: '#4c1d95', kinds: 'star tribe' },
  { field: 'crownColor', label: 'Crown metal', fallback: '#f5c542', kinds: 'star tribe angel worker' },
  { field: 'crownJewel', label: 'Crown jewels', fallback: '#e11d48', kinds: 'star tribe angel worker' },
  { field: 'outfitColor', label: 'Clothes colour', fallback: '#111827', kinds: 'star tribe' },
  { field: 'outfitAccent', label: 'Clothes accent', fallback: '#f5c542', kinds: 'star tribe' },
  { field: 'angelMetal', label: 'Robot metal', fallback: '#374151', kinds: 'angel' },
  { field: 'angelGlow', label: 'Angel glow', fallback: '#00b7ff', kinds: 'angel' },
  { field: 'worker', label: 'Worker body', fallback: '#334155', kinds: 'worker' },
];

export function BotLabPanel() {
  const [store, setStore] = useState<BotLabStore>(loadBotLab);
  const [botId, setBotId] = useState('STAR');
  const [presetName, setPresetName] = useState('');
  const [note, setNote] = useState('');
  const [catalogTerm, setCatalogTerm] = useState('');
  const [tick, setTick] = useState(0);
  const [motion, setMotion] = useState<Motion>('idle');
  const bot = BOTS.find((b) => b.id === botId) ?? BOTS[0];
  const look: BotLabLook = store.looks[botId] ?? {};

  const commit = (next: BotLabStore, msg: string) => {
    setStore(next); saveBotLab(next); setTick(tick + 1); setNote(msg);
  };
  const patch = (p: Partial<BotLabLook>, msg?: string) =>
    commit({ ...store, looks: { ...store.looks, [botId]: { ...look, ...p } } },
      msg ?? `${bot.name} updated — head to toe, everywhere he appears.`);
  const applyPreset = (name: string, presetLook: BotLabLook) =>
    commit({ ...store, looks: { ...store.looks, [botId]: { ...presetLook } } }, `${name} on ${bot.name}.`);
  const savePreset = () => {
    const name = presetName.trim();
    if (!name) { setNote('Type a name first, then tap Save preset.'); return; }
    commit({ ...store, presets: [...store.presets, { id: `preset-${Date.now().toString(36)}`, name, look: { ...look } }] },
      `Preset “${name}” saved — put it on any bot anytime.`);
    setPresetName('');
  };

  const select = (label: string, value: string, options: Array<[string, string]>, onPick: (v: string) => void) => (
    <label className="block rounded-xl border border-white/15 p-3 text-base font-bold">{label}
      <select aria-label={`${bot.name} ${label}`} value={value} onChange={(e) => onPick(e.target.value)}
        className="mt-2 min-h-[56px] w-full rounded-xl border border-white/25 bg-black px-3 text-base text-white">
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
  /* Golden crown defaults ON for everybody (owner Dec 19) —
   * its toggle reads crownOn, not the raw unset field. */
  const toggle = (label: string, field: 'crown' | 'earrings' | 'necklace' | 'armorOn' | 'capeOn') => {
    const on = field === 'crown' ? crownOn(look) : field === 'armorOn' ? armorOn(look) : field === 'capeOn' ? capeOn(look) : !!look[field];
    return (
      <button type="button" aria-pressed={on} onClick={() => patch({ [field]: !on })}
        className={btn} style={{ borderColor: 'var(--mti6-accent, #00B7FF)', background: on ? 'rgba(0,183,255,.2)' : 'transparent' }}>
        {label} {on ? 'ON' : 'OFF'}
      </button>
    );
  };

  return (
    <section aria-label="Bot Lab — design one bot head to toe" className="mt-5 rounded-2xl border border-[#D9A441]/50 p-3">
      <h3 className="text-lg font-extrabold">🧪 Bot Lab — pick one bot, design him head to toe</h3>
      <p className="mt-1 text-base" style={{ color: 'var(--mti6-muted, #B8B8B8)' }}>
        Design him head to toe — changes show everywhere, save on this device.
      </p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose a bot">
        {BOTS.map((b) => (
          <button key={b.id} type="button" aria-pressed={b.id === botId} onClick={() => setBotId(b.id)}
            className={btn} style={{ borderColor: '#D9A441', background: b.id === botId ? 'rgba(217,164,65,.25)' : 'transparent' }}>
            {b.name}{store.looks[b.id] && Object.keys(store.looks[b.id]).length ? ' ✎' : ''}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-start gap-4">
        <figure key={`${botId}-${tick}`} className="rounded-2xl border border-white/15 p-3 text-center" aria-label={`${bot.name} live preview`}>
          {bot.kind === 'star' ? <StarFigure size={170} motion={motion} />
            : bot.kind === 'tribe' ? <TribeFigure principalId={bot.id} size={170} motion={motion} />
            : bot.kind === 'angel' ? <AngelFigure angelId={bot.id} size={170} motion={motion} />
            : <WorkerFigure size={170} motion={motion} />}
          <figcaption className="mt-1 text-base font-extrabold">{bot.name}</figcaption>
          <div className="mt-2 flex flex-wrap justify-center gap-2" role="group" aria-label="Animation">
            {MOTIONS.map((m) => (
              <button key={m.id} type="button" aria-pressed={motion === m.id} onClick={() => setMotion(m.id)}
                className={btn} style={{ borderColor: '#8B5CFF', background: motion === m.id ? 'rgba(139,92,255,.3)' : 'transparent' }}>{m.label}</button>
            ))}
          </div>
        </figure>

        <div className="grid flex-1 gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', minWidth: 260 }}>
          {COLOR_ROWS.filter((r) => r.kinds.includes(bot.kind)).map((r) => (
            <label key={r.field} htmlFor={`lab-${r.field}`} className="flex items-center gap-3 rounded-xl border border-white/15 p-3 text-base font-bold">
              <input id={`lab-${r.field}`} type="color" aria-label={`${bot.name} ${r.label} colour`}
                value={(look[r.field] as string | undefined) ?? r.fallback}
                onChange={(e) => patch({ [r.field]: e.target.value })}
                style={{ width: 64, height: 56, border: 'none', background: 'none', cursor: 'pointer', padding: 0 }} />
              {r.label}
            </label>
          ))}
          {(bot.kind === 'star' || bot.kind === 'tribe') && select('Hair style', look.hairStyle ?? '', [
            ['', 'His own hair'], ['braids', 'Braids'], ['twists', 'Twists'], ['plaits', 'Plaits'], ['afro', 'Afro'], ['long', 'Long hair'],
          ], (v) => patch({ hairStyle: (v || undefined) as BotLabLook['hairStyle'] }))}
          {(bot.kind === 'star' || bot.kind === 'tribe') && select('Beard style', look.beardStyle ?? '', [
            ['', 'His own beard'], ['long', 'Long beard'], ['full', 'Full beard'], ['pointed', 'Pointed beard'], ['none', 'No beard'],
          ], (v) => patch({ beardStyle: (v || undefined) as BotLabLook['beardStyle'] }))}
          {select('🤖 Become — everything in live videos', look.form ?? 'person',
            BOT_FORMS.map((f) => [f.id, f.label] as [string, string]),
            (v) => patch({ form: v as BotLabLook['form'], formKind: BOT_FORMS.find((f) => f.id === v)?.kinds[0] },
              `${bot.name} becomes ${v} — simulation form in Roam/Drone/live feeds.`))}
          {select('Become kind', look.formKind ?? '',
            (BOT_FORMS.find((f) => f.id === (look.form ?? 'person'))?.kinds ?? []).map((k) => [k, k] as [string, string]),
            (v) => patch({ formKind: v }))}
          {select('Glasses', look.glasses ?? 'none', [
            ['none', 'No glasses'], ['round', 'Round glasses'], ['square', 'Square glasses'], ['shades', 'Shades 🕶️'], ['gold', 'Gold frames'],
          ], (v) => patch({ glasses: v as BotLabLook['glasses'] }))}
          {(bot.kind === 'star' || bot.kind === 'tribe') && select('Custom clothes (no logos)', look.outfit ?? 'royal-robe', [
            ['royal-robe', '👑 Royal robe + armor'], ['tailored-suit', '🤵 Tailored suit'], ['streetwear', '🧢 Streetwear'], ['athletic', '🏃 Athletic'], ['denim', '👖 Denim'], ['leather', '🧥 Leather jacket'], ['none', 'No outfit overlay'],
          ], (v) => patch({ outfit: v as BotLabLook['outfit'] }))}
          {select('Crown design — custom-made', look.crownDesign ?? 'royal', [
            ['royal', '👑 Royal spikes'], ['tall', '👑 Tall crown'], ['halo', '👑 Halo crown'], ['sun', '☀️ Sun crown'], ['laurel', '🌿 Laurel crown'], ['gem-band', '💎 Gem band'],
          ], (v) => patch({ crownDesign: v as BotLabLook['crownDesign'], crown: true }))}
          {(bot.kind === 'star' || bot.kind === 'tribe') && select('Weapon', look.weapon ?? '', [
            ['', 'His own weapon'], ['sword', 'Sword'], ['axe', 'Axe'], ['spear', 'Spear'], ['bow', 'Bow'], ['staff', 'Staff'], ['shield', 'Shield'], ['none', 'No weapon'],
          ], (v) => patch({ weapon: (v || undefined) as BotLabLook['weapon'] }))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Golden crown and jewelry">
        {toggle('👑 Golden crown with jewels', 'crown')}
        {(bot.kind !== 'worker') && toggle('🛡️ Ornate armor', 'armorOn')}
        {(bot.kind === 'star' || bot.kind === 'tribe') && toggle('🧥 Cape', 'capeOn')}
        {(bot.kind === 'star' || bot.kind === 'tribe') && <>{toggle('💎 Earrings', 'earrings')}{toggle('📿 Necklace', 'necklace')}</>}
      </div>

      <h4 className="mt-4 text-base font-extrabold">Presets — tap to dress {bot.name}</h4>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Bot Lab presets">
        {BOT_LAB_BUILTIN_PRESETS.map((p) => (
          <button key={p.id} type="button" className={`${btn} border-[#D9A441]/70`} onClick={() => applyPreset(p.name, p.look)}>{p.name}</button>
        ))}
        {store.presets.map((p) => (
          <span key={p.id} className="flex gap-1">
            <button type="button" className={`${btn} border-white/25`} onClick={() => applyPreset(p.name, p.look)}>★ {p.name}</button>
            <button type="button" aria-label={`Delete preset ${p.name}`} className={`${btn} border-white/25 px-3`}
              onClick={() => commit({ ...store, presets: store.presets.filter((x) => x.id !== p.id) }, `Preset “${p.name}” deleted.`)}>✕</button>
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="lab-preset-name">Preset name</label>
        <input id="lab-preset-name" value={presetName} onChange={(e) => setPresetName(e.target.value)}
          placeholder="Name this look…" className="min-h-[56px] flex-1 rounded-xl border border-white/25 bg-black px-4 text-base text-white" style={{ minWidth: 200 }} />
        <button type="button" className={`${btn} border-[#32D74B]/70`} onClick={savePreset}>💾 Save preset</button>
        <button type="button" className={`${btn} border-white/25`}
          onClick={() => commit({ ...store, looks: { ...store.looks, [botId]: {} } }, `${bot.name} back to his own look.`)}>
          Reset {bot.name}
        </button>
        {(bot.kind === 'tribe') && (
          <button type="button" className={`${btn} border-white/25`}
            onClick={() => {
              const looks = { ...store.looks };
              for (const l of TRIBE_LOOKS) looks[l.principalId] = { ...look };
              commit({ ...store, looks }, `${bot.name}'s look copied to all 12 Tribes.`);
            }}>
            Copy look to all 12 Tribes
          </button>
        )}
      </div>

      <h4 className="mt-4 text-base font-extrabold">🌐 Internet catalog — public items, official links</h4>
      <p className="mt-1 text-base" style={{ color: 'var(--mti6-muted, #B8B8B8)' }}>
        Search crowns, armor, robes, weapons, jewelry, clothes — high brand, low/everyday, independent. No trademark logos copied. No copyrighted images embedded — tap a source to view, tap Wear to put that style on {bot.name} in procedural colours you can recolour above.
      </p>
      <label className="sr-only" htmlFor="lab-catalog-search">Search catalog</label>
      <input id="lab-catalog-search" value={catalogTerm} onChange={(e) => setCatalogTerm(e.target.value)}
        placeholder="Search: crown, armor, robe…" className="mt-2 min-h-[56px] w-full rounded-xl border border-white/25 bg-black px-4 text-base text-white" />
      <div className="mt-2 flex flex-wrap gap-2">
        {catalogSearchLinks(catalogTerm).map((l) => (
          <a key={l.label} href={l.url} target="_blank" rel="noreferrer" className={`${btn} border-[#00B7FF]/60`}>🔎 {l.label}</a>
        ))}
      </div>
      <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))' }}>
        {searchCatalog(catalogTerm).map((item) => (
          <div key={item.id} className="rounded-xl border border-white/15 p-3">
            <div aria-hidden="true" className="mb-2 flex h-14 items-center justify-center rounded-lg text-2xl" style={{ background: item.swatch }}>👑</div>
            <p className="text-base font-bold">{item.name}</p>
            <p className="text-sm" style={{ color: 'var(--mti6-muted, #B8B8B8)' }}>{item.category} · {item.source} · procedural style, no image copied</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={`${btn} border-[#32D74B]/70`}
                onClick={() => patch(item.look, `${item.name} style on ${bot.name} — recolour it above.`)}>Wear this style</button>
              <a href={item.url} target="_blank" rel="noreferrer" className={`${btn} border-white/25`}>View source ↗</a>
            </div>
          </div>
        ))}
      </div>
      <p role="status" aria-live="polite" className="mt-2 min-h-[24px] text-base font-semibold">{note}</p>
    </section>
  );
}

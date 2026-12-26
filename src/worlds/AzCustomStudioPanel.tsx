import React, { useMemo, useState } from 'react';
import {
  AZ_CATALOG, AZ_WEARABLES, AZ_CUSTOM_OPTIONS, AZ_TRUTH, azByLetter, azItem,
  defaultOptions, makeBuild, loadAzPrefs, saveAzPrefs,
  type AzBuild, type AzMode, type AzOptionGroup, type AzPlace,
} from '../az-custom-studio';
import { CUSTOM_SHOPS, SHOPS_TRUTH, botCustomize, fakeWallet, makeOwnBrand } from '../custom-shops';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const MODE_LABEL: Record<AzMode, string> = { RIDE: '🚗 Ride', FLY: '✈️ Fly', FLOAT: '⛵ Float', WEAR: '👑 Wear' };

export function AzCustomStudioPanel() {
  const [letter, setLetter] = useState('C');
  const [mode, setMode] = useState<AzMode>('RIDE');
  const [place, setPlace] = useState<AzPlace>('DEALER');
  const [itemId, setItemId] = useState('ride-c');
  const [options, setOptions] = useState(defaultOptions());
  const [builds, setBuilds] = useState<AzBuild[]>(() => loadAzPrefs().builds);
  const [notice, setNotice] = useState('');
  const [wallet] = useState(() => fakeWallet(50000));
  const [botText, setBotText] = useState('');
  const [botNote, setBotNote] = useState('');
  const [brandName, setBrandName] = useState('');
  const [brandNote, setBrandNote] = useState('');

  const items = useMemo(
    () => (mode === 'WEAR' ? AZ_WEARABLES : azByLetter(letter).filter((i) => i.mode === mode)),
    [letter, mode]);
  const item = azItem(itemId);
  const draft = item ? makeBuild(item.id, place, options) : null;

  const pick = (id: string) => { setItemId(id); setNotice(''); };
  const save = () => {
    if (!draft) return;
    const next = [draft, ...builds].slice(0, 64);
    setBuilds(next); saveAzPrefs({ builds: next, affectsCanonical: false });
    setNotice(`Saved “${draft.name}” at ${place === 'HOME' ? '🏠 home' : '🏪 dealer'} — ${draft.credits.toLocaleString()} game credits.`);
  };

  const btn = 'min-h-[56px] rounded-xl px-3 py-2 text-sm font-bold';
  return (
    <section aria-label="A-Z custom studio" className="rounded-2xl border border-cyan-400/30 bg-black/60 p-4 text-white">
      <h3 className="text-lg font-black">🔧 A–Z CUSTOM STUDIO — fly it, ride it, float it, wear it</h3>
      <p className="mt-1 text-xs text-slate-300">{AZ_TRUTH.dealer}</p>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Where you customize">
        {(['DEALER', 'HOME'] as AzPlace[]).map((p) => (
          <button key={p} aria-pressed={place === p} onClick={() => setPlace(p)}
            className={`${btn} ${place === p ? 'bg-cyan-500 text-black' : 'bg-slate-800'}`}>
            {p === 'DEALER' ? '🏪 Auto-Body Dealer' : '🏠 At Home'}
          </button>
        ))}
        {(Object.keys(MODE_LABEL) as AzMode[]).map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}
            className={`${btn} ${mode === m ? 'bg-violet-500 text-black' : 'bg-slate-800'}`}>{MODE_LABEL[m]}</button>
        ))}
      </div>

      {mode !== 'WEAR' && (
        <div className="mt-3 flex flex-wrap gap-1" role="group" aria-label="Pick a letter A to Z">
          {LETTERS.map((l) => (
            <button key={l} aria-pressed={letter === l} onClick={() => setLetter(l)}
              className={`min-h-[44px] min-w-[44px] rounded-lg font-black ${letter === l ? 'bg-amber-400 text-black' : 'bg-slate-800'}`}>{l}</button>
          ))}
        </div>
      )}

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((i) => (
          <button key={i.id} aria-pressed={itemId === i.id} onClick={() => pick(i.id)}
            className={`${btn} text-left ${itemId === i.id ? 'bg-cyan-500 text-black' : 'bg-slate-800'}`}>
            {i.letter} · {i.name} <span className="block text-xs font-normal opacity-80">{i.styleRef} · {i.baseCredits.toLocaleString()} credits</span>
          </button>
        ))}
      </div>

      {item && (
        <div className="mt-4">
          <p className="font-black">Customize your {item.name} {place === 'HOME' ? 'at home 🏠' : 'at the dealer 🏪'}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(Object.keys(AZ_CUSTOM_OPTIONS) as AzOptionGroup[]).map((g) => (
              <label key={g} className="text-xs font-bold uppercase text-slate-300">{g}
                <select aria-label={g} value={options[g]}
                  onChange={(e) => setOptions({ ...options, [g]: e.target.value })}
                  className="mt-1 min-h-[56px] w-full rounded-xl bg-slate-800 px-2 text-sm normal-case text-white">
                  {AZ_CUSTOM_OPTIONS[g].map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </label>
            ))}
          </div>
          <button onClick={save} className={`${btn} mt-3 w-full bg-emerald-500 text-black`}>
            💾 SAVE BUILD — {draft?.credits.toLocaleString()} game credits
          </button>
          {notice && <p role="status" className="mt-2 text-sm text-amber-300">{notice}</p>}
        </div>
      )}

      {builds.length > 0 && (
        <div className="mt-4">
          <p className="font-black">My builds ({builds.length})</p>
          <ul className="mt-1 space-y-1 text-sm text-slate-200">
            {builds.slice(0, 8).map((b) => (
              <li key={b.id}>{b.place === 'HOME' ? '🏠' : '🏪'} {b.name} — {b.options.paint} · {b.options.wheels} · {b.credits.toLocaleString()} credits</li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-5">
        <p className="font-black">🛍️ CUSTOM SHOPS — in the world + internet</p>
        <p className="text-xs text-slate-300">Fake money wallet: {wallet.credits.toLocaleString()} game credits · real money GATED</p>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {CUSTOM_SHOPS.map((sh) => (
            <div key={sh.id} className="rounded-xl bg-slate-800 p-3 text-sm">
              <p className="font-bold">{sh.name}</p>
              <p className="text-xs text-slate-300">{sh.where} · {sh.sells.join(', ')}</p>
              <p className="text-xs text-amber-300">{sh.note}</p>
            </div>
          ))}
        </div>
        <label className="mt-3 block text-xs font-bold uppercase text-slate-300">🤖 Tell the bots how to customize it
          <input value={botText} onChange={(e) => setBotText(e.target.value)}
            placeholder="gold chrome neon luxury…"
            className="mt-1 min-h-[56px] w-full rounded-xl bg-slate-800 px-3 text-sm normal-case text-white" />
        </label>
        <button className={`${btn} mt-2 w-full bg-violet-500 text-black`} onClick={() => {
          const plan = botCustomize(itemId, botText); setOptions(plan.options);
          setBotNote(`Bots applied: ${plan.applied.join(', ') || 'nothing matched'}${plan.unsupported.length ? ` · Can't: ${plan.unsupported.join('; ')}` : ''}`);
        }}>🤖 BOTS CUSTOMIZE IT</button>
        {botNote && <p role="status" className="mt-2 text-sm text-amber-300">{botNote}</p>}
        <label className="mt-3 block text-xs font-bold uppercase text-slate-300">👑 Your own brand name
          <input value={brandName} onChange={(e) => setBrandName(e.target.value)}
            placeholder="e.g. MTI6 Royal"
            className="mt-1 min-h-[56px] w-full rounded-xl bg-slate-800 px-3 text-sm normal-case text-white" />
        </label>
        <button className={`${btn} mt-2 w-full bg-amber-400 text-black`} onClick={() => {
          const r = makeOwnBrand(brandName, ['Electric Blue', 'Gold'], '');
          setBrandNote(r.ok ? `Your brand: ${r.brand.name} (${r.brand.crest}) — yours, no one else's logo.`
            : r.reason === 'KNOWN_TRADEMARK' ? 'That is a real brand name — pick your own.' : 'Type a brand name first.');
        }}>👑 MAKE MY BRAND</button>
        {brandNote && <p role="status" className="mt-2 text-sm text-amber-300">{brandNote}</p>}
        <p className="mt-3 text-[11px] text-slate-400">{SHOPS_TRUTH.fakeMoney} {SHOPS_TRUTH.realMoney} {SHOPS_TRUTH.internet}</p>
      </div>
      <p className="mt-3 text-[11px] text-slate-400">{AZ_TRUTH.trademark} {AZ_TRUTH.money}</p>
      <span className="hidden">{AZ_CATALOG.length}</span>
    </section>
  );
}
export default AzCustomStudioPanel;

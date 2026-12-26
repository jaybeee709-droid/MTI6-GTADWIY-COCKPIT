import React, { useMemo, useState } from 'react';
import {
  AZ_CATALOG, AZ_MATERIALS, AZ_MATERIAL_GROUP_LABEL, AZ_WEARABLES, AZ_CUSTOM_OPTIONS, AZ_PART_LABEL,
  AZ_TRUTH, azByLetter, azItem, azMaterial, defaultOptions, hexToHue, hslToHex, makeBuild,
  loadAzPrefs, materialPreview, partsForItem, sanitizeColor, saveAzPrefs,
  type AzMaterialGroup,
  type AzBuild, type AzMode, type AzOptionGroup, type AzPart, type AzPlace,
} from '../az-custom-studio';
import { CUSTOM_SHOPS, SHOPS_TRUTH, botCustomize, fakeWallet, makeOwnBrand, orderDelivery, type DeliveryKind } from '../custom-shops';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const MODE_LABEL: Record<AzMode, string> = { RIDE: '🚗 Ride', FLY: '✈️ Fly', FLOAT: '⛵ Float', WEAR: '👑 Wear' };

export function AzCustomStudioPanel() {
  const [letter, setLetter] = useState('C');
  const [mode, setMode] = useState<AzMode>('RIDE');
  const [place, setPlace] = useState<AzPlace>('DEALER');
  const [itemId, setItemId] = useState('ride-c');
  const [options, setOptions] = useState(defaultOptions());
  const [builds, setBuilds] = useState<AzBuild[]>(() => loadAzPrefs().builds);
  const [partColors, setPartColors] = useState<Partial<Record<AzPart, string>>>({});
  const [partMaterials, setPartMaterials] = useState<Partial<Record<AzPart, string>>>({});
  const [sat, setSat] = useState(90);
  const [light, setLight] = useState(55);
  const [part, setPart] = useState<AzPart>('body');
  const [recentColors, setRecentColors] = useState<string[]>(() => loadAzPrefs().recentColors);
  const [favoriteColors, setFavoriteColors] = useState<string[]>(() => loadAzPrefs().favoriteColors);
  const [shopId, setShopId] = useState('internet');
  const [deliverKind, setDeliverKind] = useState<DeliveryKind>('HERE');
  const [deliverLabel, setDeliverLabel] = useState('');
  const [notice, setNotice] = useState('');
  const [wallet, setWallet] = useState(() => fakeWallet(50000));
  const [botText, setBotText] = useState('');
  const [botNote, setBotNote] = useState('');
  const [brandName, setBrandName] = useState('');
  const [brandNote, setBrandNote] = useState('');

  const items = useMemo(
    () => (mode === 'WEAR' ? AZ_WEARABLES : azByLetter(letter).filter((i) => i.mode === mode)),
    [letter, mode]);
  const item = azItem(itemId);
  const draft = item ? makeBuild(item.id, place, options, undefined, partColors, partMaterials) : null;
  const activeMaterial = partMaterials[part] ?? 'gloss-paint';
  const activeColor = partColors[part] ?? '#00b7ff';
  const paintPart = (raw: string) => {
    const c = sanitizeColor(raw); if (!c) return;
    setPartColors({ ...partColors, [part]: c });
    setRecentColors([c, ...recentColors.filter((x) => x !== c)].slice(0, 12));
  };

  const pick = (id: string) => { setItemId(id); setNotice(''); };
  const save = () => {
    if (!draft) return;
    const next = [draft, ...builds].slice(0, 64);
    setBuilds(next); saveAzPrefs({ builds: next, recentColors, favoriteColors, affectsCanonical: false });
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
          <div className="mt-4 rounded-xl border border-fuchsia-400/30 p-3">
            <p className="font-black">🎨 ANY COLOR, ANY PART — top · chop · underneath · interior · lights, map shops + home</p>
            <p className="text-xs text-slate-300">{AZ_TRUTH.color}</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Pick a part to color">
              {partsForItem(item).map((pt) => (
                <button key={pt} aria-pressed={part === pt} onClick={() => setPart(pt)}
                  className={`${btn} ${part === pt ? 'bg-fuchsia-500 text-black' : 'bg-slate-800'}`}>
                  <span aria-hidden="true" className="mr-2 inline-block h-4 w-4 rounded-full border border-white/60 align-middle"
                    style={{ background: partColors[pt] ?? 'transparent' }} />{AZ_PART_LABEL[pt]}
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="text-xs font-bold uppercase text-slate-300">Find any color
                <input type="color" aria-label={`Color picker for ${AZ_PART_LABEL[part]}`} value={activeColor}
                  onChange={(e) => paintPart(e.target.value)}
                  className="mt-1 block min-h-[56px] min-w-[96px] cursor-pointer rounded-xl bg-slate-800 p-1" />
              </label>
              <label className="min-w-[180px] flex-1 text-xs font-bold uppercase text-slate-300">Slide the rainbow 🌈
                <input type="range" min={0} max={360} step={1} value={hexToHue(activeColor)}
                  aria-label="Hue slide bar" onChange={(e) => paintPart(hslToHex(Number(e.target.value), 90, 55))}
                  className="mt-3 min-h-[44px] w-full" />
              </label>
              <label className="text-xs font-bold uppercase text-slate-300">Hex code
                <input value={activeColor} aria-label="Hex color code"
                  onChange={(e) => paintPart(e.target.value)}
                  className="mt-1 min-h-[56px] w-28 rounded-xl bg-slate-800 px-3 text-sm normal-case text-white" />
              </label>
              <button className={`${btn} bg-amber-400 text-black`} onClick={() => {
                const fav = favoriteColors.includes(activeColor)
                  ? favoriteColors.filter((x) => x !== activeColor) : [activeColor, ...favoriteColors].slice(0, 12);
                setFavoriteColors(fav);
                saveAzPrefs({ builds, recentColors, favoriteColors: fav, affectsCanonical: false });
              }}>⭐ Favorite</button>
              <button className={`${btn} bg-slate-800`} onClick={() => {
                const next = { ...partColors }; delete next[part]; setPartColors(next);
              }}>Clear part</button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div aria-hidden="true" className="min-h-[72px] min-w-[120px] rounded-2xl border-2 border-white/50"
                style={{ background: materialPreview(activeMaterial, activeColor) }} />
              <label className="min-w-[150px] flex-1 text-xs font-bold uppercase text-slate-300">Bright / dull
                <input type="range" min={0} max={100} value={sat} aria-label="Saturation slide bar"
                  onChange={(e) => { setSat(Number(e.target.value)); paintPart(hslToHex(hexToHue(activeColor), Number(e.target.value), light)); }}
                  className="mt-3 min-h-[44px] w-full" />
              </label>
              <label className="min-w-[150px] flex-1 text-xs font-bold uppercase text-slate-300">Light / dark
                <input type="range" min={5} max={95} value={light} aria-label="Lightness slide bar"
                  onChange={(e) => { setLight(Number(e.target.value)); paintPart(hslToHex(hexToHue(activeColor), sat, Number(e.target.value))); }}
                  className="mt-3 min-h-[44px] w-full" />
              </label>
            </div>
            <p className="mt-4 font-black">🧰 ADVANCED COLOR BOX — wraps · carbon · metals · wood, every part</p>
            <p className="text-xs text-slate-300">{AZ_TRUTH.materials} Now on: {AZ_PART_LABEL[part]} = {azMaterial(activeMaterial)?.label} {activeColor}</p>
            {(Object.keys(AZ_MATERIAL_GROUP_LABEL) as AzMaterialGroup[]).map((g) => (
              <div key={g} className="mt-2">
                <p className="text-xs font-black uppercase text-slate-300">{AZ_MATERIAL_GROUP_LABEL[g]}</p>
                <div className="mt-1 flex flex-wrap gap-2" role="group" aria-label={`${AZ_MATERIAL_GROUP_LABEL[g]} materials`}>
                  {AZ_MATERIALS.filter((m) => m.group === g).map((m) => (
                    <button key={m.id} aria-pressed={activeMaterial === m.id}
                      onClick={() => setPartMaterials({ ...partMaterials, [part]: m.id })}
                      className={`${btn} ${activeMaterial === m.id ? 'bg-fuchsia-500 text-black' : 'bg-slate-800'}`}>
                      <span aria-hidden="true" className="mr-2 inline-block h-5 w-8 rounded border border-white/60 align-middle"
                        style={{ background: materialPreview(m.id, activeColor) }} />
                      {m.label}{m.credits ? ` · ${m.credits.toLocaleString()}` : ''}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {(recentColors.length > 0 || favoriteColors.length > 0) && (
              <div className="mt-2 flex flex-wrap items-center gap-2" aria-label="Recent and favorite colors">
                <span className="text-xs font-bold text-slate-300">Recent ⭐:</span>
                {[...favoriteColors, ...recentColors.filter((c) => !favoriteColors.includes(c))].slice(0, 16).map((c) => (
                  <button key={c} aria-label={`Use color ${c}`} onClick={() => paintPart(c)}
                    className="min-h-[44px] min-w-[44px] rounded-full border-2 border-white/50" style={{ background: c }} />
                ))}
              </div>
            )}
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
              <li key={b.id}>{b.place === 'HOME' ? '🏠' : '🏪'} {b.name} — {b.options.paint} · {[...Object.entries(b.partColors).map(([pt, c]) => `${pt} ${c}`), ...Object.entries(b.partMaterials).map(([pt, m]) => `${pt} ${azMaterial(m)?.label ?? m}`)].join(', ') || b.options.wheels} · {b.credits.toLocaleString()} credits</li>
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
        <div className="mt-4 rounded-xl border border-emerald-400/30 p-3">
          <p className="font-black">🚚 ORDER IT — DELIVERED WHEREVER YOU ARE</p>
          <p className="text-xs text-slate-300">Order from home or any shop. They deliver to where you are, home, or a picked map place. {SHOPS_TRUTH.delivery}</p>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <label className="text-xs font-bold uppercase text-slate-300">Order from
              <select aria-label="Order from shop" value={shopId} onChange={(e) => setShopId(e.target.value)}
                className="mt-1 min-h-[56px] w-full rounded-xl bg-slate-800 px-2 text-sm normal-case text-white">
                {CUSTOM_SHOPS.map((sh) => <option key={sh.id} value={sh.id}>{sh.name}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold uppercase text-slate-300">Deliver to
              <select aria-label="Delivery place" value={deliverKind}
                onChange={(e) => setDeliverKind(e.target.value as DeliveryKind)}
                className="mt-1 min-h-[56px] w-full rounded-xl bg-slate-800 px-2 text-sm normal-case text-white">
                <option value="HERE">📍 Where I am now</option>
                <option value="HOME">🏠 Home garage</option>
                <option value="MAP_PLACE">🗺️ Picked map place</option>
              </select>
            </label>
            <label className="text-xs font-bold uppercase text-slate-300">Place name (map place)
              <input value={deliverLabel} onChange={(e) => setDeliverLabel(e.target.value)}
                placeholder="e.g. Bronx corner"
                className="mt-1 min-h-[56px] w-full rounded-xl bg-slate-800 px-3 text-sm normal-case text-white" />
            </label>
          </div>
          <button className={`${btn} mt-3 w-full bg-emerald-500 text-black`} disabled={!draft} onClick={() => {
            if (!draft) return;
            const r = orderDelivery(draft, shopId,
              { kind: deliverKind, label: deliverKind === 'MAP_PLACE' ? deliverLabel : '' }, wallet);
            if (r.ok) {
              setWallet(r.wallet);
              const next = [draft, ...builds].slice(0, 64);
              setBuilds(next); saveAzPrefs({ builds: next, recentColors, favoriteColors, affectsCanonical: false });
              setNotice(`🚚 Ordered “${r.order.buildName}” — delivering to ${r.order.point.label}, about ${r.order.etaMinutes} game minutes. ${r.order.credits.toLocaleString()} fake credits. In-game delivery.`);
            } else {
              setNotice(r.reason === 'NOT_ENOUGH_FAKE_CREDITS'
                ? `Not enough fake credits: need ${r.needed?.toLocaleString()}, have ${r.have?.toLocaleString()}.`
                : 'Pick a shop first.');
            }
          }}>🚚 ORDER + DELIVER TO ME — {draft?.credits.toLocaleString()} fake credits</button>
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

import React, { useEffect, useMemo, useState } from 'react';
import { Building2, Plane, ShoppingBag, Sparkles, Users, Globe2 } from 'lucide-react';
import {
  BUILT_SYSTEMS, BUILT_SIM_LABEL, PHOTOREAL_TRUTH, SHOPPING_TRUTH_LINE,
  STARTING_FAKE_CREDITS, buyWithFakeCredits, cityWalkers, interiorFor,
  journeyProgress, planJourney, shopShelves, skyline, walkerX,
  CITY_TIERS, type BuiltSystemId, type CityTier, type Journey, type TravelMode,
} from '../yahawah-built-systems';
import { ENTERABLE_BUILDINGS } from '../enterable-buildings';
import { CUSTOM_SHOPS } from '../custom-shops';
import { AZ_CATALOG, AZ_WEARABLES } from '../az-custom-studio';
import { GTADWIY_PLACES, GTADWIY_MOVEMENT_MODES } from '../gtadwiy';

/* The five former construction sites + global shopping, playable.
 * Everything here is SIMULATED game content, labelled; the real
 * versions stay NOT_CONNECTED. Fake credits only. */
const btn = 'inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/10 px-3 py-2 text-xs font-bold text-cyan-100';
const chip = 'min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-bold';
const ICONS: Record<BuiltSystemId, React.ReactNode> = {
  'interiors-3d': <Building2 className="h-4 w-4" />,
  'shopping-interiors': <ShoppingBag className="h-4 w-4" />,
  'simulated-travel': <Plane className="h-4 w-4" />,
  'avatar-presence': <Users className="h-4 w-4" />,
  'photoreal-city': <Sparkles className="h-4 w-4" />,
  'global-shopping': <Globe2 className="h-4 w-4" />,
};

export function BuiltSystemsPanel() {
  const [tab, setTab] = useState<BuiltSystemId>('interiors-3d');
  const [wallet, setWallet] = useState(STARTING_FAKE_CREDITS);
  const [receipt, setReceipt] = useState('');
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 700);
    return () => clearInterval(t);
  }, []);
  const sys = BUILT_SYSTEMS.find((s) => s.id === tab) ?? BUILT_SYSTEMS[0];

  const buy = (item: { id: string; name: string; kind: string; credits: number; styleRef: string }) => {
    const r = buyWithFakeCredits(wallet, item);
    if (r.ok) { setWallet(r.wallet); setReceipt(r.receipt); }
    else setReceipt(`Not enough fake credits — need ${r.needed}, have ${r.have}. Earn more in game; real money is never used here.`);
  };

  return (
    <section className="rounded-xl border border-cyan-400/40 bg-black/60 p-4 sm:col-span-2">
      <h4 className="text-sm font-bold text-cyan-200">Built now — play them (simulated)</h4>
      <p className="mt-1 text-[11px] text-slate-400">
        These were the “construction sites — planned, not built.” All six work now as labelled simulation.
        The real-world versions stay NOT_CONNECTED. Wallet: <b className="text-[#FFC94D]">{wallet} fake game credits</b> (never real money).
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {BUILT_SYSTEMS.map((s) => (
          <button key={s.id} type="button" onClick={() => setTab(s.id)}
            className={`${chip} ${tab === s.id ? 'border-cyan-300 bg-cyan-500/20 text-white' : 'border-slate-600 text-slate-200'}`}>
            <span className="flex items-center gap-2">{ICONS[s.id]}{s.label}</span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-cyan-300">BUILT · SIMULATED</span>
            <span className="block text-[10px] font-normal uppercase tracking-wider text-amber-300">real: NOT_CONNECTED</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-200"><b>{sys.label}:</b> {sys.doNow}</p>
      <p className="text-[11px] text-slate-400">{BUILT_SIM_LABEL}. {sys.realNote}</p>
      {receipt && <p role="status" className="mt-2 rounded-xl border border-[#FFC94D]/40 bg-black/70 p-3 text-xs text-slate-100">{receipt}</p>}

      {tab === 'interiors-3d' && <Interiors />}
      {tab === 'shopping-interiors' && <ShopInside buy={buy} />}
      {tab === 'simulated-travel' && <Travel tick={tick} />}
      {tab === 'avatar-presence' && <Walkers tick={tick} />}
      {tab === 'photoreal-city' && <City />}
      {tab === 'global-shopping' && <GlobalShop buy={buy} />}
    </section>
  );
}

function Interiors() {
  const [buildingId, setBuildingId] = useState(ENTERABLE_BUILDINGS[3].id);
  const interior = useMemo(() => interiorFor(buildingId), [buildingId]);
  const [roomId, setRoomId] = useState<string | null>(null);
  const room = interior.rooms.find((r) => r.id === roomId) ?? interior.rooms.find((r) => r.isEntrance) ?? interior.rooms[0];
  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {ENTERABLE_BUILDINGS.map((b) => (
          <button key={b.id} type="button" className={btn} onClick={() => { setBuildingId(b.id); setRoomId(null); }}>{b.label}</button>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-slate-400">{interior.label_line}</p>
      <div className="mt-2 rounded-xl border border-slate-600 bg-slate-900/70 p-3">
        <p className="text-sm font-bold text-white">🚪 {room.name} <span className="text-[10px] uppercase text-cyan-300">SIMULATED room · floor {room.floor + 1}/{interior.floors}</span></p>
        <p className="mt-1 text-xs text-slate-300">Inside: {room.furnishings.join(', ')}.</p>
        {room.occupants.length > 0 && <p className="text-xs text-slate-300">Here: {room.occupants.join(', ')} (SIM people)</p>}
        <p className="mt-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Walk through a door:</p>
        <div className="mt-1 flex flex-wrap gap-2">
          {room.doorsTo.map((id) => {
            const next = interior.rooms.find((r) => r.id === id);
            return next ? <button key={id} type="button" className={btn} onClick={() => setRoomId(id)}>→ {next.name}</button> : null;
          })}
          {interior.floors > 1 && interior.rooms.filter((r) => r.floor !== room.floor && r.isStairs).slice(0, 2).map((r) => (
            <button key={r.id} type="button" className={btn} onClick={() => setRoomId(r.id)}>🛗 Stairs/lift to floor {r.floor + 1}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ShopInside({ buy }: { buy: (i: { id: string; name: string; kind: string; credits: number; styleRef: string }) => void }) {
  const [shopId, setShopId] = useState(CUSTOM_SHOPS[3].id);
  const shop = CUSTOM_SHOPS.find((s) => s.id === shopId) ?? CUSTOM_SHOPS[0];
  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {CUSTOM_SHOPS.map((s) => <button key={s.id} type="button" className={btn} onClick={() => setShopId(s.id)}>{s.name}</button>)}
      </div>
      <p className="mt-2 text-xs text-slate-300">You are inside <b>{shop.name}</b> ({shop.where}). {shop.note}</p>
      <p className="text-[11px] text-slate-400">{SHOPPING_TRUTH_LINE}</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {shopShelves(shopId).map((item) => (
          <div key={item.id} className="rounded-xl border border-slate-600 p-3 text-xs text-slate-200">
            <b>{item.name}</b> <span className="text-slate-400">· {item.kind} · {item.styleRef}</span>
            <span className="block text-[#FFC94D]">{item.credits} fake credits</span>
            <button type="button" className={`${btn} mt-2`} onClick={() => buy(item)}>Buy in game</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Travel({ tick }: { tick: number }) {
  const [from, setFrom] = useState(GTADWIY_PLACES[0].id);
  const [to, setTo] = useState(GTADWIY_PLACES[1].id);
  const [mode, setMode] = useState<TravelMode>('drive');
  const [journey, setJourney] = useState<Journey | null>(null);
  const [startTick, setStartTick] = useState(0);
  const prog = journey ? journeyProgress(journey, (tick - startTick) * 0.7) : null;
  const place = (id: string) => GTADWIY_PLACES.find((p) => p.id === id)?.label ?? id;
  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {GTADWIY_PLACES.map((p) => (
          <button key={`f-${p.id}`} type="button" className={btn} onClick={() => setFrom(p.id)}>From: {p.label}{from === p.id ? ' ✓' : ''}</button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {GTADWIY_PLACES.map((p) => (
          <button key={`t-${p.id}`} type="button" className={btn} onClick={() => setTo(p.id)}>To: {p.label}{to === p.id ? ' ✓' : ''}</button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {GTADWIY_MOVEMENT_MODES.map((m) => (
          <button key={m.id} type="button" className={btn} onClick={() => setMode(m.id)}>{m.label}{mode === m.id ? ' ✓' : ''}</button>
        ))}
        <button type="button" className={btn} onClick={() => { setJourney(planJourney(from, to, mode)); setStartTick(tick); }}>▶ Start journey</button>
      </div>
      {journey && prog && (
        <div className="mt-3 rounded-xl border border-slate-600 bg-slate-900/70 p-3 text-xs text-slate-200">
          <p><b>{place(journey.fromId)} → {place(journey.toId)}</b> by {journey.mode} · {journey.distanceKm} game km · about {journey.minutes} game minutes · SIMULATED journey, no real trip.</p>
          <div className="mt-2 h-4 overflow-hidden rounded-full bg-slate-700">
            <div className="h-full bg-cyan-400 transition-all" style={{ width: `${prog.pct}%` }} />
          </div>
          <p className="mt-1">{prog.arrived ? `✅ Arrived in ${place(journey.toId)} (simulated).` : `Travelling… ${prog.pct}%`}</p>
        </div>
      )}
    </div>
  );
}

function Walkers({ tick }: { tick: number }) {
  const walkers = useMemo(() => cityWalkers(), []);
  const [picked, setPicked] = useState<string | null>(null);
  const person = walkers.find((w) => w.id === picked);
  return (
    <div className="mt-3">
      <div className="relative h-44 overflow-hidden rounded-xl border border-slate-600 bg-gradient-to-b from-slate-800 to-slate-950">
        {walkers.map((w) => (
          <button key={w.id} type="button" aria-label={`${w.name} simulated avatar`}
            onClick={() => setPicked(w.id)}
            className="absolute min-h-[44px] text-center"
            style={{ left: `${walkerX(w, tick)}%`, top: `${12 + w.lane * 30}%`, transition: 'left 0.7s linear' }}>
            <span className="block text-2xl">{w.kind === 'STAR' ? '⭐' : w.kind === 'ANGEL' ? '😇' : '🚶'}</span>
            <span className="block text-[9px] font-bold text-cyan-200">{w.name} SIM</span>
          </button>
        ))}
        <div className="absolute bottom-0 h-6 w-full bg-slate-700/80 text-center text-[10px] text-slate-300">SIMULATED city street — bot avatars walking, not live people</div>
      </div>
      {person && <p role="status" className="mt-2 text-xs text-slate-200"><b>{person.name}</b> ({person.kind}) — {person.role}. Simulated bot avatar; talk to them in Free-Roam talk.</p>}
    </div>
  );
}

function City() {
  const [tier, setTier] = useState<CityTier>('NIGHT');
  const buildings = useMemo(() => skyline(7), []);
  const sky = tier === 'DAY' ? 'from-sky-400 to-sky-200' : tier === 'SUNSET' ? 'from-orange-500 via-rose-500 to-indigo-900' : 'from-slate-950 to-indigo-950';
  const body = tier === 'DAY' ? '#64748b' : tier === 'SUNSET' ? '#334155' : '#0f172a';
  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {CITY_TIERS.map((t) => <button key={t.id} type="button" className={btn} onClick={() => setTier(t.id)}>{t.label}{tier === t.id ? ' ✓' : ''}</button>)}
      </div>
      <div className={`relative mt-2 h-52 overflow-hidden rounded-xl border border-slate-600 bg-gradient-to-b ${sky}`}>
        {tier !== 'DAY' && <div className="absolute right-6 top-4 text-2xl">{tier === 'NIGHT' ? '🌙' : '🌇'}</div>}
        {buildings.map((b, i) => (
          <div key={i} className="absolute bottom-0" style={{ left: `${b.x}%`, width: `${b.w}%`, height: `${b.h}%`, background: body }}>
            {Array.from({ length: b.windows }).map((_, k) => (
              <span key={k} className="block" style={{
                height: 4, margin: '3px 20%',
                background: tier === 'DAY' ? '#bae6fd' : (k + b.litSeed) % 3 === 0 ? '#fbbf24' : '#1e293b',
              }} />
            ))}
          </div>
        ))}
        <div className="absolute bottom-0 h-5 w-full bg-black/70 text-center text-[10px] text-slate-200">
          {CITY_TIERS.find((t) => t.id === tier)?.truth}
        </div>
      </div>
      <p className="mt-2 text-[11px] text-slate-400">{PHOTOREAL_TRUTH}</p>
    </div>
  );
}

function GlobalShop({ buy }: { buy: (i: { id: string; name: string; kind: string; credits: number; styleRef: string }) => void }) {
  const [q, setQ] = useState('');
  const all = [...AZ_CATALOG, ...AZ_WEARABLES];
  const shown = all.filter((i) => !q || `${i.name} ${i.kind} ${i.letter}`.toLowerCase().includes(q.toLowerCase())).slice(0, 12);
  return (
    <div className="mt-3">
      <p className="text-[11px] text-slate-400">{all.length} items A–Z ride/fly/float/wear. Fake credits, delivered wherever you are in game. No merchant links recorded; real orders gated.</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the world catalog" placeholder="Search the world catalog…"
        className="mt-2 min-h-[44px] w-full rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm text-white" />
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {shown.map((item) => (
          <div key={item.id} className="rounded-xl border border-slate-600 p-3 text-xs text-slate-200">
            <b>{item.letter} · {item.name}</b> <span className="text-slate-400">· {item.mode} · {item.kind} · {item.styleRef}</span>
            <span className="block text-[#FFC94D]">{item.baseCredits} fake credits</span>
            <button type="button" className={`${btn} mt-2`}
              onClick={() => buy({ id: item.id, name: item.name, kind: item.kind, credits: item.baseCredits, styleRef: item.styleRef })}>
              Order in game — deliver here
            </button>
          </div>
        ))}
      </div>
      {shown.length === 0 && <p className="mt-2 text-xs text-slate-300">Nothing matches — try a letter A–Z.</p>}
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { ArrowLeft, Building2, Gamepad2, MapPin, Play, Save, Settings as SettingsIcon, ShoppingBag, Sparkles, Users } from 'lucide-react';
import {
  GTADWIY_BUILDINGS,
  GTADWIY_HONESTY,
  GTADWIY_MOVEMENT_MODES,
  GTADWIY_PRESENCE_LABEL,
  GTADWIY_MENU,
  GTADWIY_PLACES,
  clearCheckpoints,
  loadCheckpoints,
  saveCheckpoint,
  type GtadwiyCheckpoint,
  type GtadwiyMenuItem,
  type GtadwiyPlace,
} from '../gtadwiy';
import { TRIBE_PRINCIPALS } from '../worlds-data';

// GTADWIY Free Roam shell (owner Dec 14, 2026). World Engine is the
// reality layer; GTADWIY is the free-roam layer on top. Launch art is
// conceptual CSS art, labelled as such. Checkpoints are local-recorded
// real saved state. Interiors/presence/shopping stay honest
// NOT_CONNECTED until recorded data exists. Colour law: electric blue
// command, violet STAR/AI, gold value, amber caution, green verified
// only (none here), red verified alerts only (none here).

type Stage = 'launch' | 'menu' | 'roam' | 'checkpoints' | 'settings';

const storage = (): Storage | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

function ConceptualSkyline() {
  // Stylized CSS skyline — conceptual art, never photorealistic.
  const bars = [42, 68, 55, 84, 62, 96, 74, 58, 88, 66, 78, 50, 92, 70, 60, 82];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center gap-1 opacity-70">
      {bars.map((h, i) => (
        <div
          key={i}
          className="w-4 rounded-t-sm sm:w-6"
          style={{
            height: `${h * 1.6}px`,
            background: 'linear-gradient(180deg, rgba(0,183,255,0.35), rgba(0,40,90,0.9))',
            boxShadow: '0 0 12px rgba(0,183,255,0.35)',
          }}
        />
      ))}
    </div>
  );
}

export function GtadwiyWorld({ onExit }: { onExit: () => void }) {
  const [stage, setStage] = useState<Stage>('launch');
  const [checkpoints, setCheckpoints] = useState<GtadwiyCheckpoint[]>(() => loadCheckpoints(storage()));
  const [place, setPlace] = useState<GtadwiyPlace>(GTADWIY_PLACES[0]);
  const [entered, setEntered] = useState<GtadwiyPlace | null>(null);
  const [movement, setMovement] = useState<string>('teleport');
  const [building, setBuilding] = useState<string>('');
  const [notice, setNotice] = useState<string>('');
  const latest = checkpoints[0] ?? null;
  const tribes = useMemo(() => TRIBE_PRINCIPALS.map((p) => p.displayName), []);

  const goRoam = (p: GtadwiyPlace) => {
    setPlace(p);
    setEntered(null);
    setStage('roam');
  };

  const onMenu = (item: GtadwiyMenuItem) => {
    setNotice('');
    if (item === 'EXIT TO COCKPIT') return onExit();
    if (item === 'FREE ROAM') return goRoam(place);
    if (item === 'LOAD CHECKPOINT') return setStage('checkpoints');
    if (item === 'SETTINGS') return setStage('settings');
    if (item === 'NEW GAME') {
      clearCheckpoints(storage());
      setCheckpoints([]);
      setNotice('New game started. Previous local checkpoints cleared.');
      return goRoam(GTADWIY_PLACES[0]);
    }
    // CONTINUE
    if (!latest) {
      setNotice('No checkpoint recorded yet — start FREE ROAM or NEW GAME.');
      return;
    }
    const p = GTADWIY_PLACES.find((x) => x.id === latest.placeId) ?? GTADWIY_PLACES[0];
    goRoam(p);
  };

  const btn =
    'flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-[#001a33]/80 px-4 py-3 text-sm font-bold tracking-widest text-cyan-100 transition hover:border-cyan-300 hover:bg-[#00305c] focus:outline-none focus:ring-2 focus:ring-cyan-300';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#000814] text-white">
      <ConceptualSkyline />
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center">
        <p className="text-[11px] font-bold tracking-[0.3em] text-cyan-300">GTADWIY · FREE ROAM LAYER</p>
        <h2
          className="mt-2 text-5xl font-black tracking-wider text-white sm:text-6xl"
          style={{ textShadow: '0 0 24px rgba(0,183,255,0.9), 0 0 64px rgba(139,92,255,0.6)' }}
        >
          GTADWIY
        </h2>
        <p className="mt-1 text-sm font-semibold tracking-widest text-[#FFC94D]">Grand Theft AI: Do What Is Yours</p>
        <p className="mt-2 text-[11px] text-slate-300">{GTADWIY_HONESTY.art}</p>
        <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-300">
          The World Engine is the reality layer — real places, real data. GTADWIY is the free-roam
          layer on top: explore named places, save local checkpoints, and meet STAR and the Tribes
          as presence panels. Interiors, shopping and simulated avatars stay NOT_CONNECTED until
          recorded data exists — nothing here is fabricated.
        </p>

        {stage === 'launch' && (
          <button type="button" onClick={() => setStage('menu')} className={`${btn} mt-8 max-w-xs animate-pulse text-base`}>
            <Play className="h-5 w-5" /> START
          </button>
        )}

        {stage !== 'launch' && (
          <div className="mt-8 w-full max-w-md space-y-2">
            {GTADWIY_MENU.map((item) => (
              <button key={item} type="button" onClick={() => onMenu(item)} className={btn}>
                {item === 'SETTINGS' ? <SettingsIcon className="h-4 w-4" /> : item === 'FREE ROAM' ? <Gamepad2 className="h-4 w-4" /> : null}
                {item}
                {item === 'CONTINUE' && latest ? <span className="text-[11px] font-normal text-cyan-300">({latest.label})</span> : null}
              </button>
            ))}
            {notice && <p role="status" className="pt-1 text-xs text-amber-300">{notice}</p>}
          </div>
        )}

        {stage === 'checkpoints' && (
          <div className="mt-6 w-full max-w-md rounded-xl border border-slate-600/60 bg-black/60 p-4 text-left">
            <h3 className="text-sm font-bold tracking-widest text-cyan-200">LOAD CHECKPOINT</h3>
            <p className="mt-1 text-[11px] text-slate-400">{GTADWIY_HONESTY.checkpoints}</p>
            {checkpoints.length === 0 ? (
              <p className="mt-3 text-sm text-slate-300">No checkpoints recorded. Empty means empty.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {checkpoints.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      className={btn}
                      onClick={() => goRoam(GTADWIY_PLACES.find((x) => x.id === c.placeId) ?? GTADWIY_PLACES[0])}
                    >
                      <MapPin className="h-4 w-4" /> {c.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {stage === 'settings' && (
          <div className="mt-6 w-full max-w-md rounded-xl border border-slate-600/60 bg-black/60 p-4 text-left text-sm text-slate-200">
            <h3 className="font-bold tracking-widest text-cyan-200">SETTINGS</h3>
            <p className="mt-2 text-xs text-slate-400">Shell settings only. World data comes from the World Engine; GTADWIY adds no separate data.</p>
            <button
              type="button"
              className={`${btn} mt-3`}
              onClick={() => {
                clearCheckpoints(storage());
                setCheckpoints([]);
                setNotice('Local GTADWIY checkpoints cleared.');
              }}
            >
              Clear local checkpoints
            </button>
          </div>
        )}

        {stage === 'roam' && (
          <div className="mt-6 w-full max-w-2xl text-left">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-cyan-100">
                <MapPin className="h-5 w-5 text-cyan-300" /> FREE ROAM — {place.label}
              </h3>
              <button
                type="button"
                className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#FFC94D]/50 px-3 py-2 text-xs font-bold text-[#FFC94D]"
                onClick={() => {
                  setCheckpoints(saveCheckpoint(storage(), place, new Date()));
                  setNotice(`Checkpoint saved at ${place.label} (local-recorded).`);
                }}
              >
                <Save className="h-4 w-4" /> SAVE CHECKPOINT
              </button>
            </div>
            {notice && <p role="status" className="mt-2 text-xs text-amber-300">{notice}</p>}

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {GTADWIY_PLACES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => goRoam(p)}
                  aria-pressed={p.id === place.id}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-bold ${
                    p.id === place.id ? 'border-cyan-300 bg-[#00305c] text-white' : 'border-slate-600 bg-black/50 text-slate-200'
                  }`}
                >
                  {p.label}
                  <span className="block text-[10px] font-normal uppercase tracking-wider text-slate-400">{p.kind}</span>
                </button>
              ))}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <section className="rounded-xl border border-slate-600/60 bg-black/60 p-4">
                <h4 className="flex items-center gap-2 text-sm font-bold text-cyan-200"><Building2 className="h-4 w-4" /> Enterable buildings</h4>
                <p className="mt-2 text-xs text-slate-300">{place.note}</p>
                <p className="mt-1 text-[11px] font-semibold text-amber-300">{GTADWIY_HONESTY.interiors}</p>
                <button type="button" className={`${btn} mt-3`} onClick={() => setEntered(place)}>
                  Enter {place.label}
                </button>
                {entered && (
                  <p role="status" className="mt-2 text-xs text-slate-300">
                    Interior of {entered.label}: NOT_CONNECTED — no recorded interior data yet. Exterior presence only.
                  </p>
                )}
              </section>

              <section className="rounded-xl border border-[#8B5CFF]/50 bg-black/60 p-4">
                <h4 className="flex items-center gap-2 text-sm font-bold text-[#C4B0FF]"><Sparkles className="h-4 w-4" /> STAR &amp; Tribes presence</h4>
                <p className="mt-2 text-xs text-slate-300">STAR command presence panel. {GTADWIY_PRESENCE_LABEL}. {GTADWIY_HONESTY.presence}.</p>
                <p className="mt-2 flex items-start gap-2 text-xs text-slate-200">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CFF]" />
                  <span>{tribes.join(' · ')}</span>
                </p>
              </section>

              <section className="rounded-xl border border-slate-600/60 bg-black/60 p-4 sm:col-span-2">
                <h4 className="text-sm font-bold text-cyan-200">Movement — navigation modes</h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {GTADWIY_MOVEMENT_MODES.map((m) => (
                    <button key={m.id} type="button" aria-pressed={movement === m.id} onClick={() => setMovement(m.id)}
                      className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold ${movement === m.id ? 'border-cyan-300 bg-[#00305c] text-white' : 'border-slate-600 text-slate-200'}`}>
                      {m.label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-slate-400">Navigation modes over recorded places — not simulated travel. Cities-alive markers render recorded data only; none recorded yet, so none render.</p>
              </section>

              <section className="rounded-xl border border-slate-600/60 bg-black/60 p-4 sm:col-span-2">
                <h4 className="text-sm font-bold text-cyan-200">Buildings at {place.label}</h4>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {GTADWIY_BUILDINGS.map((b) => (
                    <button key={b.id} type="button" onClick={() => setBuilding(b.id)}
                      className="min-h-[44px] rounded-xl border border-slate-600 px-3 py-2 text-left text-xs font-bold text-slate-100">
                      {b.label}
                      <span className="block text-[10px] font-normal uppercase tracking-wider text-amber-300">{b.tier} · {b.access}</span>
                      {building === b.id && <span className="mt-1 block font-normal normal-case tracking-normal text-slate-300">{b.note} Interior NOT_CONNECTED.</span>}
                    </button>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-slate-600/60 bg-black/60 p-4 sm:col-span-2">
                <h4 className="flex items-center gap-2 text-sm font-bold text-[#FFC94D]"><ShoppingBag className="h-4 w-4" /> Global shopping</h4>
                <p className="mt-2 text-xs text-slate-300">{GTADWIY_HONESTY.shopping}. When real merchant links are recorded, they open externally — GTADWIY never executes a purchase.</p>
              </section>
            </div>

            <button type="button" className={`${btn} mt-4`} onClick={() => setStage('menu')}>
              <ArrowLeft className="h-4 w-4" /> Back to menu
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

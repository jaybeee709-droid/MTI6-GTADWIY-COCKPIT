import React, { Suspense, lazy, useMemo, useState } from 'react';
import { ArrowLeft, Building2, Gamepad2, MapPin, Play, Save, Settings as SettingsIcon, ShoppingBag, Sparkles } from 'lucide-react';
import { BotNameplatesPanel } from './BotNameplatesPanel';
import { NycFreeRoamPanel } from './NycFreeRoamPanel';
import { CameraProximityPopups } from './TownCamerasPanel';
import { FreeRoamDepthPanel } from './FreeRoamDepthPanel';
import { RoamMiniMap } from './RoamMiniMap';
import { MapQualitySelector } from './MapQualitySelector';
const LandscapePrefsPanel = lazy(() => import('../components/LandscapeTiles').then((m) => ({ default: m.LandscapePrefsPanel })));
const TalkingBotsPanel = lazy(() => import('./TalkingBotsPanel'));
const FreeRoamTalkPanel = lazy(() => import('./FreeRoamTalkPanel'));
const StoryTimePanel = lazy(() => import('./StoryTimePanel'));
const MessengerPanel = lazy(() => import('./MessengerPanel'));
const DroneFloorPanel = lazy(() => import('./DroneFloorPanel'));
const EnterableBuildingPanel = lazy(() => import('./EnterableBuildingPanel').then((m) => ({ default: m.EnterableBuildingPanel })));
const EnterableEverythingPanel = lazy(() => import('./EnterableEverythingPanel').then((m) => ({ default: m.EnterableEverythingPanel })));
// Owner Dec 26: Free-Roam + Drone get the same CesiumJS Earth as
// World Map (photoreal providers, sky/water, SIM life). Lazy so
// Cesium stays out of the entry chunk; autoOpen = FREE tier only,
// ULTRA photoreal still needs Daniel's explicit tap (quota-safe).
const CesiumGlobe = lazy(() => import('./CesiumGlobe').then((m) => ({ default: m.CesiumGlobe })));
const RealismProvidersPanel = lazy(() => import('./RealismProvidersPanel').then((m) => ({ default: m.RealismProvidersPanel })));
const AzCustomStudioPanel = lazy(() => import('./AzCustomStudioPanel').then((m) => ({ default: m.AzCustomStudioPanel })));
import {
  GTADWIY_BUILDINGS,
  GTADWIY_HONESTY,
  GTADWIY_MOVEMENT_MODES,
  GTADWIY_MENU,
  GTADWIY_PLACES,
  clearCheckpoints,
  loadCheckpoints,
  saveCheckpoint,
  type GtadwiyCheckpoint,
  type GtadwiyMenuItem,
  type GtadwiyPlace,
} from '../gtadwiy';
import {
  GTADWIY_CONSTRUCTION_SITES,
  GTADWIY_DEPTH_HONESTY,
  GTADWIY_DISTRICTS,
  gtadwiyDistrictCensus,
  gtadwiyQuestChain,
  gtadwiyQuests,
  loadGtadwiyProgress,
  recordBuildingEntry,
  recordDistrictVisit,
  recordStarView,
  starRoamingState,
  starRoamingTrail,
  type GtadwiyDistrict,
  type GtadwiyDistrictBuilding,
} from '../gtadwiy-depth';

// GTADWIY Free Roam shell (owner Dec 14, 2026). World Engine is the
// reality layer; GTADWIY is the free-roam layer on top. Launch art is
// conceptual CSS art, labelled as such. Checkpoints are local-recorded
// real saved state. Interiors/presence/shopping stay honest
// NOT_CONNECTED until recorded data exists. Colour law: electric blue
// command, violet STAR/AI, gold value, amber caution, green verified
// only (none here), red verified alerts only (none here).

type Stage = 'launch' | 'menu' | 'story' | 'roam' | 'checkpoints' | 'settings';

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

export function GtadwiyWorld({ onExit, onNavigate }: { onExit: () => void; onNavigate?: (worldId: string) => void }) {
  // One Map handoff (owner Dec 25): zoom-all-the-way-in / GPS
  // NAVIGATE lands the character in Free-Roam at that place.
  const [entry] = useState<{ lat: number; lon: number; label: string } | null>(() => {
    try {
      const raw = sessionStorage.getItem('mti6_freeroam_entry');
      if (!raw) return null;
      sessionStorage.removeItem('mti6_freeroam_entry');
      const e = JSON.parse(raw);
      return typeof e?.lat === 'number' && typeof e?.lon === 'number'
        ? { lat: e.lat, lon: e.lon, label: String(e.label ?? 'Pinned place') } : null;
    } catch { return null; }
  });
  const [stage, setStage] = useState<Stage>(entry ? 'roam' : 'launch');
  const [checkpoints, setCheckpoints] = useState<GtadwiyCheckpoint[]>(() => loadCheckpoints(storage()));
  const [place, setPlace] = useState<GtadwiyPlace>(GTADWIY_PLACES[0]);
  const [entered, setEntered] = useState<GtadwiyPlace | null>(null);
  const [movement, setMovement] = useState<string>('teleport');
  const [building, setBuilding] = useState<string>('');
  const [notice, setNotice] = useState<string>('');
  // Depth (Dec 15): districts/buildings/quests/STAR from recorded data.
  const [progress, setProgress] = useState(() => loadGtadwiyProgress(storage()));
  const [district, setDistrict] = useState<GtadwiyDistrict>(GTADWIY_DISTRICTS[0]);
  const [panelBuilding, setPanelBuilding] = useState<GtadwiyDistrictBuilding | null>(null);
  const latest = checkpoints[0] ?? null;
  const census = useMemo(() => gtadwiyDistrictCensus(), []);
  const questChain = gtadwiyQuestChain(gtadwiyQuests(progress, checkpoints.length));
  const star = starRoamingState(progress, latest?.placeId ?? null, latest?.savedAt ?? null);
  const starTrail = starRoamingTrail(progress);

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
        <p className="text-[11px] font-bold tracking-[0.3em] text-cyan-300">YAHAWAH'S WORLD · FREE ROAM</p>
        <h2
          className="mt-2 text-5xl font-black tracking-wider text-white sm:text-6xl"
          style={{ textShadow: '0 0 24px rgba(0,183,255,0.9), 0 0 64px rgba(139,92,255,0.6)' }}
        >
          YAHAWAH'S WORLD
        </h2>
        <p className="mt-1 text-sm font-semibold tracking-widest text-[#FFC94D]">Hell and Heaven on Earth</p>
        <p className="mt-2 text-[11px] text-slate-300">{GTADWIY_HONESTY.art}</p>
        <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-300">
          World Engine = reality layer. Yahawah's World = free roam on top: real places,
          checkpoints, STAR + Tribe bot labels. Unrecorded things stay NOT_CONNECTED.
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
            <button type="button" onClick={() => { setNotice(''); setStage('story'); }} className={btn}>
              📖 STORY TIME
            </button>
            {notice && <p role="status" className="pt-1 text-xs text-amber-300">{notice}</p>}
          </div>
        )}

        {stage === 'story' && (
          <div className="mt-6 w-full max-w-2xl">
            <Suspense fallback={<div>📖 Story Time loading…</div>}>
              <StoryTimePanel onFreeRoam={(note) => { setNotice(note); goRoam(place); }} />
            </Suspense>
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
          <div className="mt-6 w-full max-w-3xl rounded-xl border border-slate-600/60 bg-black/60 p-4 text-left text-sm text-slate-200">
            <h3 className="font-bold tracking-widest text-cyan-200">SETTINGS</h3>
            <p className="mt-2 text-xs text-slate-400">Shell settings only. World data comes from the World Engine; Yahawah's World adds no separate data.</p>
            {/* Photo setup on the game menu too (owner Dec 26):
                same six landscape sections as entry/Settings. */}
            <div className="mt-4 text-white"><Suspense fallback={<div>🖼️ Landscape setup loading…</div>}><LandscapePrefsPanel /></Suspense></div>
            <button
              type="button"
              className={`${btn} mt-3`}
              onClick={() => {
                clearCheckpoints(storage());
                setCheckpoints([]);
                setNotice('Local checkpoints cleared.');
              }}
            >
              Clear local checkpoints
            </button>
          </div>
        )}

        {stage === 'roam' && (
          <div className="mt-6 w-full max-w-2xl text-left">
            <RoamMiniMap placeLabel={place.label} />
            <div className="mb-3 flex items-center gap-2" aria-label="Quality bubble">
              <span className="rounded-full border border-[#00B7FF]/50 bg-black/80 px-3 py-2 font-mono text-[11px] font-bold text-cyan-100">🎛️ QUALITY starts CUSTOM — your controls decide</span>
              <MapQualitySelector />
            </div>
            {entry && (
              <div role="status" className="mb-3 rounded-xl border-2 border-[#32D74B] bg-black/70 p-4 text-left">
                <p className="text-lg font-extrabold">🧭 YOU ARE HERE — {entry.label}</p>
                <p className="text-sm text-white/80">Character spawned in Free-Roam at {entry.lat.toFixed(4)}, {entry.lon.toFixed(4)} (One Map pin). Arrows on the GPS map guide you back; 🗺️ MAPS on the map edge returns to any map, same place. Bots mimic people slightly-not-them in roam.</p>
              </div>
            )}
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

            <div className="mt-4"><Suspense fallback={<div>🚶 Free-Roam talk loading…</div>}><FreeRoamTalkPanel place={place.label} /></Suspense></div>
            <div className="mt-4"><Suspense fallback={<div>🗣️ Talking bots loading…</div>}><TalkingBotsPanel context="FREE ROAM" /><MessengerPanel context="FREE ROAM" /></Suspense></div>
            <div className="mt-4"><FreeRoamDepthPanel /></div>
            <div className="mt-4"><CameraProximityPopups /></div>
            <div className="mt-4"><Suspense fallback={<div>🌐 Free-Roam Earth loading…</div>}><CesiumGlobe surface="FREE-ROAM + DRONE — EARTH" autoOpen height="min(78dvh,900px)" /></Suspense></div>
            <div className="mt-4"><Suspense fallback={<div>🎬 Realism providers loading…</div>}><RealismProvidersPanel /></Suspense></div>
            <div className="mt-4"><Suspense fallback={<div>🚁 Drone loading…</div>}><DroneFloorPanel /></Suspense></div>
            <div className="mt-4"><Suspense fallback={<div>🚪 Enterable buildings loading…</div>}><EnterableBuildingPanel placeLabel={place.label} /></Suspense></div>
            <div className="mt-4"><Suspense fallback={<div>🚪 Everything enterable loading…</div>}><EnterableEverythingPanel /></Suspense></div>
            <div className="mt-4"><Suspense fallback={<div>🔧 A–Z custom studio loading…</div>}><AzCustomStudioPanel /></Suspense></div>
            <div className="mt-4"><NycFreeRoamPanel /></div>

            <div className="mt-4"><BotNameplatesPanel /></div>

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
                    Interior of {entered.label}: real recorded interior NOT_CONNECTED — walk the SIMULATED inside in 🚪 Enterable buildings above.
                  </p>
                )}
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

              <section className="rounded-xl border border-cyan-500/40 bg-black/60 p-4 sm:col-span-2">
                <h4 className="text-sm font-bold text-cyan-200">Districts — recorded cockpit data</h4>
                <p className="mt-1 text-[11px] text-slate-400">
                  {census.districts} districts · {census.buildings} buildings (the {census.buildings} recorded cockpit screens) ·{' '}
                  {census.recordedPanels} recorded interior panels · 3D interiors NOT_CONNECTED. {GTADWIY_DEPTH_HONESTY.districts}.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {GTADWIY_DISTRICTS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={d.id === district.id}
                      onClick={() => {
                        setDistrict(d);
                        setPanelBuilding(null);
                        setProgress(recordDistrictVisit(storage(), d.id, new Date()));
                      }}
                      className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-bold ${
                        d.id === district.id ? 'border-cyan-300 bg-[#00305c] text-white' : 'border-slate-600 bg-black/50 text-slate-200'
                      }`}
                    >
                      {d.label}
                      {star.districtId === d.id && (
                        <span className="ml-1 text-[#8B5CFF]" aria-label="STAR roaming visual here">★ STAR</span>
                      )}
                      <span className="block text-[10px] font-normal uppercase tracking-wider text-slate-400">
                        {d.buildings.length} buildings{progress.visitedDistricts[d.id] ? ' · visited (recorded)' : ' · not visited yet'}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-slate-400">{district.theme} · anchored at {GTADWIY_PLACES.find((p) => p.id === district.anchorPlaceId)?.label ?? district.anchorPlaceId}</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {district.buildings.map((bd) => (
                    <button
                      key={bd.worldId}
                      type="button"
                      onClick={() => {
                        setPanelBuilding(bd);
                        setProgress(recordBuildingEntry(storage(), bd.worldId, new Date()));
                      }}
                      className="min-h-[44px] rounded-xl border border-slate-600 px-3 py-2 text-left text-xs font-bold text-slate-100"
                    >
                      {bd.label}
                      <span className="block text-[10px] font-normal uppercase tracking-wider text-amber-300">
                        interior panel RECORDED · 3D NOT_CONNECTED{progress.enteredBuildings[bd.worldId] ? ' · entered (recorded)' : ''}
                      </span>
                    </button>
                  ))}
                </div>
                {panelBuilding && (
                  <div role="status" className="mt-3 rounded-xl border border-[#FFC94D]/40 bg-black/70 p-3 text-xs text-slate-200">
                    <p className="font-bold text-[#FFC94D]">{panelBuilding.label} — interior panel</p>
                    <p className="mt-1">{panelBuilding.recordedDesc}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Recorded cockpit screen “{panelBuilding.worldId}” is the interior panel. 3D interior NOT_CONNECTED — no recorded interior data.
                    </p>
                    {onNavigate && panelBuilding.worldId !== 'gtadwiy' && (
                      <button type="button" className={`${btn} mt-2`} onClick={() => onNavigate(panelBuilding.worldId)}>
                        Enter {panelBuilding.label} in cockpit
                      </button>
                    )}
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-[#8B5CFF]/50 bg-black/60 p-4 sm:col-span-2">
                <h4 className="flex items-center gap-2 text-sm font-bold text-[#C4B0FF]"><Sparkles className="h-4 w-4" /> STAR roaming</h4>
                <p className="mt-2 text-xs text-slate-300">{star.label}</p>
                {starTrail.length > 0 && (
                  <p className="mt-1 text-[11px] text-slate-400">
                    Recorded trail: {starTrail.map((t) => t.districtLabel).join(' → ')}
                  </p>
                )}
                <button
                  type="button"
                  className={`${btn} mt-3`}
                  onClick={() => setProgress(recordStarView(storage(), new Date()))}
                >
                  Open STAR roaming panel (recorded view)
                </button>
              </section>

              <section className="rounded-xl border border-slate-600/60 bg-black/60 p-4 sm:col-span-2">
                <h4 className="text-sm font-bold text-cyan-200">Checkpoint quests — recorded action only</h4>
                <p className="mt-1 text-[11px] text-slate-400">{GTADWIY_DEPTH_HONESTY.quests}. No XP, no currency — completion is a recorded fact.</p>
                <ul className="mt-2 space-y-2">
                  {questChain.map((q) => (
                    <li key={q.id} className="flex min-h-[44px] flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-600 px-3 py-2 text-xs">
                      <span className="font-bold text-slate-100">{q.label} <span className="font-normal text-slate-400">— {q.requirement}</span></span>
                      <span className={q.chainState === 'NEXT' ? 'font-bold text-cyan-300' : 'text-amber-300'}>
                        {q.chainState} · {q.recorded}/{q.target} recorded
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border border-amber-500/40 bg-black/60 p-4 sm:col-span-2">
                <h4 className="text-sm font-bold text-amber-300">Construction sites — planned, not built</h4>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {GTADWIY_CONSTRUCTION_SITES.map((site) => (
                    <div key={site.id} className="min-h-[44px] rounded-xl border border-slate-600 px-3 py-2 text-xs text-slate-200">
                      <span className="font-bold">{site.label}</span>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-amber-300">{site.state} · {site.connection}</span>
                      <span className="mt-1 block text-slate-400">{site.note}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-slate-600/60 bg-black/60 p-4 sm:col-span-2">
                <h4 className="flex items-center gap-2 text-sm font-bold text-[#FFC94D]"><ShoppingBag className="h-4 w-4" /> Global shopping</h4>
                <p className="mt-2 text-xs text-slate-300">{GTADWIY_HONESTY.shopping}. When real merchant links are recorded, they open externally — Yahawah's World never executes a purchase.</p>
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

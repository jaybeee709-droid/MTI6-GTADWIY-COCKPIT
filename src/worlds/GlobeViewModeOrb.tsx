/* World Globe — View Mode Orb (Lane Y, Dec 14, 2026).
 * Far-right orb opens the mode sheet: standard real-world modes,
 * MTI6 signature modes (Electric Blue Command default), future
 * modes labelled FUTURE / NOT_CONNECTED and never applied.
 * Applying a mode drives the existing map-view seams only
 * (base/terrain/lens/toggles + Globe Designer floor treatment).
 * Unavailable layers are named in the sheet — never faked.
 * Colour law: electric blue live accent, violet STAR, gold value,
 * amber caution; green/red never used as decoration here. */
import { useEffect, useRef, useState } from 'react';
import { Globe2, X } from 'lucide-react';
import {
  DEFAULT_GLOBE_MODE_ID,
  EARNINGS_DATA_LAYERS,
  earningsPulseLegend,
  globeModeUnavailable,
  EARNINGS_SCORE_RULE,
  EARNINGS_STREAM_RULE,
  GLOBE_EARTH_LAYERS,
  GLOBE_ZOOM_HIERARCHY,
  canApplyGlobeMode,
  globeModeById,
  globeModeCensus,
  globeModesByGroup,
  type GlobeModeGroup,
  type GlobeViewMode,
} from '../globe-view-modes';
import { applyAppearance, applyGlobeDesign, loadAppearance, saveAppearance } from '../appearance';
import type { WorldGlobeCtx } from './WorldGlobe-context';
import { loadOpportunities } from '../earnings-world';

const GROUP_LABELS: Record<GlobeModeGroup, string> = {
  standard: 'REAL WORLD',
  signature: 'MTI6 SIGNATURE',
  future: 'FUTURE — NOT CONNECTED',
};

/* Lane 28: PARTIAL reads amber caution everywhere (was silver — a
 * PARTIAL mode must never look neutral-complete); FUTURE dashed grey,
 * never red, never applied. LIVE cyan, never green-for-presence. */
const STATE_CHIP: Record<GlobeViewMode['state'], string> = {
  LIVE: 'border-[#00B7FF]/60 text-[#00B7FF]',
  PARTIAL: 'border-[#FFB020]/60 text-[#FFB020]',
  FUTURE: 'border-dashed border-white/25 text-[#B8B8B8]',
};

const STATE_RING: Record<GlobeViewMode['state'] | 'CUSTOM', string> = {
  LIVE: '#00B7FF',
  PARTIAL: '#FFB020',
  FUTURE: '#B8B8B8',
  CUSTOM: '#8B5CFF',
};

export function GlobeViewModeOrb({ ctx }: { ctx: WorldGlobeCtx }) {
  const [open, setOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const census = globeModeCensus();
  const orbRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); orbRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  // Active mode is DERIVED from the live view selection; a manual
  // MAP VIEW change that breaks the preset match reads CUSTOM.
  const derivedActiveId = (() => {
    const v = ctx.viewSel;
    /* Lane 28 worker fix: derivation ignored globeType, so preset-
     * identical modes collided (Wireframe/Holographic read back as
     * Electric Blue Command). Two passes: exact globeType match
     * first, then preset-only fallback for modes without one. */
    const currentGlobeType = loadAppearance().globeType;
    const candidates = [...globeModesByGroup('signature'), ...globeModesByGroup('standard')]
      .filter((m) => m.preset)
      .filter((m) => {
        const p = m.preset!;
        const total = {
          base: p.base, terrain: p.terrain ?? 'off', night: p.night ?? true,
          places: p.places ?? false, flights: p.flights ?? false,
          weather: p.weather ?? false, cameras: p.cameras ?? false,
          quakes: p.quakes ?? false, disasters: p.disasters ?? false,
          streams: p.streams ?? false,
        };
        return Object.entries(total).every(([k, val]) => (v as unknown as Record<string, unknown>)[k] === val)
          && (p.lens ?? 'world') === v.lens;
      });
    return (candidates.find((m) => m.preset!.globeType === currentGlobeType)
      ?? candidates.find((m) => !m.preset!.globeType)
      ?? null)?.id ?? null;
  })();
  const detail = detailId ? globeModeById(detailId) : null;
  const activeMode = derivedActiveId ? globeModeById(derivedActiveId) : null;
  const orbState = activeMode?.state ?? 'CUSTOM';
  const orbRing = open ? '#8B5CFF' : STATE_RING[orbState];

  const applyMode = (mode: GlobeViewMode) => {
    setDetailId(mode.id);
    if (!canApplyGlobeMode(mode) || !mode.preset) return; // FUTURE: honest no-op
    const p = mode.preset;
    if (p.globeType) {
      const next = { ...loadAppearance(), globeType: p.globeType };
      saveAppearance(next);
      applyAppearance(next);
      applyGlobeDesign(p.globeType);
    }
    const { globeType: _globeType, lens, ...view } = p;
    // Total preset: unnamed toggles turn OFF so leftover layers from
    // the previous mode cannot make this mode's label a lie.
    ctx.setViewSel({
      terrain: 'off', night: true, places: false, flights: false,
      weather: false, cameras: false, quakes: false, disasters: false,
      streams: false, ...view,
    });
    if (lens === 'world' || lens === 'coverage') {
      ctx.setActiveLayers(['base']);
      ctx.applyLens(lens);
    } else if (lens) ctx.applyLens(lens);
    if (p.weather) ctx.queryWeather();
    if (p.cameras) ctx.queryCameras();
    if (p.places) ctx.queryPlaces();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        ref={orbRef}
        aria-label={`View mode: ${activeMode ? `${activeMode.label}, ${activeMode.state}` : 'CUSTOM / MIXED'}. Tap to change.`}
        className="absolute right-[calc(0.5rem+env(safe-area-inset-right))] top-[calc(3.5rem+env(safe-area-inset-top))] z-40 flex h-14 w-14 flex-col items-center justify-center rounded-full border bg-[#050505]/85 font-mono text-[10px] font-bold text-white backdrop-blur transition active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#00B7FF]"
        style={{ borderColor: `${orbRing}B3`, boxShadow: `0 0 18px ${orbRing}59` }}
      >
        <Globe2 className="h-5 w-5" style={{ color: orbRing }} aria-hidden />
        MODES
        <span className="text-[10px] leading-none" style={{ color: orbRing }}>
          {orbState}
        </span>
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Globe view mode sheet"
          className="absolute right-[calc(0.5rem+env(safe-area-inset-right))] top-[calc(7.5rem+env(safe-area-inset-top))] z-50 max-h-[calc(100dvh-9rem)] w-[min(320px,86vw)] overflow-y-auto rounded-xl border border-[#00B7FF]/30 bg-[#050505]/95 p-3 font-mono backdrop-blur"
        >
          <div className="sticky top-0 z-10 -mx-3 -mt-3 flex items-center justify-between gap-2 border-b border-white/10 bg-[#050505]/95 px-3 pb-2 pt-3">
            <p className="text-[11px] font-bold text-white">
              VIEW MODE ORB{' '}
              <span className="font-normal text-[#B8B8B8]">
                {census.live} LIVE · {census.partial} PARTIAL · {census.future} FUTURE
              </span>
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close view modes"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/15 text-[#B8B8B8] hover:border-white/40"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-[#B8B8B8]">
            {census.live} live · {census.partial} partial · {census.future} future of {census.total} modes · active: {derivedActiveId ? globeModeById(derivedActiveId)?.label : 'CUSTOM / MIXED'}.
            A mode renders only wired layers. LIVE is derived (preset + no unavailable core layer); extras a mode does not claim are named NOT CLAIMED / NOT_CONNECTED, never implied. Applying a mode sets the Globe Designer floor treatment. Manual MAP VIEW changes read CUSTOM.
          </p>
          {(['signature', 'standard', 'future'] as const).map((group) => (
            <div key={group} className="mt-3">
              <p className="text-[10px] font-bold tracking-wider text-[#B8B8B8]">{GROUP_LABELS[group]}</p>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {globeModesByGroup(group).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => applyMode(mode)}
                    aria-pressed={derivedActiveId === mode.id}
                    className={`flex min-h-[44px] flex-col items-start justify-center gap-0.5 rounded border px-2 py-1.5 text-left transition active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#00B7FF] ${
                      derivedActiveId === mode.id
                        ? 'bg-white/10 text-white'
                        : mode.state === 'FUTURE'
                          ? 'border-dashed border-white/15 text-[#B8B8B8] hover:border-white/40'
                          : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
                    }`}
                    style={derivedActiveId === mode.id ? { borderColor: mode.accent } : undefined}
                  >
                    <span className="text-[10px] font-bold leading-tight text-white">
                      {derivedActiveId === mode.id ? '▸ ' : ''}{mode.label}
                    </span>
                    <span className={`rounded border px-1 text-[10px] font-bold ${STATE_CHIP[mode.state]}`}>
                      {mode.state}
                      {mode.id === DEFAULT_GLOBE_MODE_ID ? ' · DEFAULT' : ''}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          {detail && (
            <div className="mt-3 rounded border border-white/15 bg-white/5 p-2.5">
              <p className="text-[11px] font-bold" style={{ color: detail.accent }}>
                {detail.label}
              </p>
              <p className="mt-1 text-[10px] leading-relaxed text-[#B8B8B8]">{detail.blurb}</p>
              {detail.layers.length > 0 && (
                <ul className="mt-1.5 space-y-0.5 text-[10px] text-white">
                  {detail.layers.map((l) => (
                    <li key={l}>▸ {l}</li>
                  ))}
                </ul>
              )}
              {detail.unavailable.length > 0 && (
                <ul className="mt-1.5 space-y-0.5 text-[10px] text-[#FFB020]">
                  {globeModeUnavailable(detail, loadOpportunities().length).map((u) => (
                    <li key={u}>▸ {u}</li>
                  ))}
                </ul>
              )}
              {(detail.notClaimed?.length ?? 0) > 0 && (
                <ul className="mt-1.5 space-y-0.5 text-[10px] text-[#B8B8B8]">
                  {detail.notClaimed!.map((u) => (
                    <li key={u}>▸ NOT CLAIMED: {u}</li>
                  ))}
                </ul>
              )}
              <p className="mt-1.5 text-[10px] leading-snug text-[#8B5CFF]">
                Intel: provenance = wired seams above · truth {detail.state} (derived) · Intel Fabric prepare-only, CAN_EXECUTE=false
              </p>
              {!canApplyGlobeMode(detail) && (
                <p className="mt-1.5 text-[10px] font-bold text-[#B8B8B8]">
                  FUTURE — selecting this mode does not change the map.
                </p>
              )}
            </div>
          )}
          <div className="mt-3 border-t border-white/10 pt-2">
            <p className="text-[10px] font-bold tracking-wider text-[#B8B8B8]">
              WORLD MAP ENGINE — FOUR EARTH LAYERS
            </p>
            <ul className="mt-1 space-y-1 text-[10px] leading-relaxed text-[#B8B8B8]">
              {GLOBE_EARTH_LAYERS.map((l) => (
                <li key={l.id}>
                  <span className="text-white">{l.label}</span>{' '}
                  <span className={l.state === 'LIVE' ? 'text-[#00B7FF]' : 'text-[#FFB020]'}>{l.state}</span>
                  {' — '}{l.detail} ({l.census.live} LIVE / {l.census.partial} PARTIAL / {l.census.notConnected} NOT_CONNECTED of {l.census.total} toggle groups)
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3 border-t border-white/10 pt-2">
            <p className="text-[10px] font-bold tracking-wider text-[#B8B8B8]">
              WORLD EARNINGS ENGINE — PULSE LEGEND
            </p>
            <ul className="mt-1 space-y-1 text-[10px] leading-relaxed text-[#B8B8B8]">
              {earningsPulseLegend(loadOpportunities().length).map((l) => (
                <li key={l.meaning}>
                  <span style={{ color: l.colour }}>●</span>{' '}
                  <span className="text-white">{l.meaning}</span> — {l.state}
                </li>
              ))}
            </ul>
            <p className="mt-1.5 text-[10px] leading-relaxed text-[#B8B8B8]">{EARNINGS_STREAM_RULE}</p>
            <p className="mt-1 text-[10px] leading-relaxed text-[#B8B8B8]">{EARNINGS_SCORE_RULE}</p>
            <ul className="mt-1.5 space-y-1 text-[10px] leading-relaxed text-[#B8B8B8]">
              {EARNINGS_DATA_LAYERS.map((l) => (
                <li key={l.id}>
                  <span className="text-white">{l.label}</span>{' '}
                  <span className="text-[#FFB020]">{l.state}</span>
                  {' — '}{l.detail}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3 border-t border-white/10 pt-2">
            <p className="text-[10px] font-bold tracking-wider text-[#B8B8B8]">ZOOM HIERARCHY — HONEST COVERAGE</p>
            <ul className="mt-1 space-y-1 text-[10px] leading-relaxed text-[#B8B8B8]">
              {GLOBE_ZOOM_HIERARCHY.map((z) => (
                <li key={z.level}>
                  <span className="text-white">{z.level}</span> — {z.coverage}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}

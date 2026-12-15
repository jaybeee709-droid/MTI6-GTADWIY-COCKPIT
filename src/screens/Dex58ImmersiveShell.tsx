/* DEX58 shared immersive shell (2026-12-13, Track A+C).
 *
 * Every one of the 58 Crypto Globe screens opens inside this one
 * stage: the selected screen large in the middle (children), a
 * truth strip quoting the measured counts distinctly (53/58 live
 * + 2 structured · modes 31 · bots 58/58), a sub-layer dock with
 * truth strip quoting the measured counts distinctly (53 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg · modes 31 · bots 58/58), a sub-layer dock with
 * session pin + S/M/L resize, and — on the thinnest live screens
 * (Track C) — a depth note naming what the live leg does and
 * does not observe. STAR (he/him, violet) supervises; the
 * embodied Tribe presenter stage above stays the 58/58 figure.
 * Presentation only: no provider mounted, no status flipped, no
 * figure claimed, absence never green, red never used, UNKNOWN
 * never zero, reduced-motion respected, 44px targets, layout is
 * in-session only. Execution/signing DISABLED — Daniel signs. */
import React, { useState } from 'react';
import { MonoLine } from './shared';
import { dex58SeatShellFor } from '../dex58-seat-shells';
import {
  DEX58_DOCK_SIZE_CLASS, DEX58_SHELL_LAYERS, DEX58_STAR_VIOLET,
  dex58AccentFor, dex58CountsLine, dex58ScreenState, toggleDex58Pin,
  weakestLiveNoteFor, type Dex58DockSize, type Dex58ShellLayerId,
} from '../dex58-immersive';

interface ShellState { active: Dex58ShellLayerId; pinned: string[]; size: Dex58DockSize }
const shellKey = (id: string) => `mti6_dex58_shell_${id}`;
function loadShell(id: string): ShellState {
  const fallback: ShellState = { active: 'stage', pinned: ['truth'], size: 'L' };
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(shellKey(id)) ?? 'null');
    if (!raw || typeof raw !== 'object') return fallback;
    const r = raw as Partial<ShellState>;
    return {
      active: DEX58_SHELL_LAYERS.some((l) => l.id === r.active)
        ? (r.active as Dex58ShellLayerId) : 'stage',
      pinned: Array.isArray(r.pinned)
        ? r.pinned.filter((x): x is string =>
            DEX58_SHELL_LAYERS.some((l) => l.id === x)) : ['truth'],
      size: r.size === 'S' || r.size === 'M' ? r.size : 'L',
    };
  } catch { return fallback; }
}

export const Dex58ImmersiveShell: React.FC<{
  id: string;
  title: string;
  children: React.ReactNode;
}> = ({ id, title, children }) => {
  const [shell, setShell] = useState<ShellState>(() => loadShell(id));
  const accent = dex58AccentFor(id);
  const state = dex58ScreenState(id);
  const note = weakestLiveNoteFor(id);
  const seatShell = dex58SeatShellFor(id);
  const save = (next: ShellState) => {
    setShell(next);
    try { sessionStorage.setItem(shellKey(id), JSON.stringify(next)); } catch { /* session only */ }
  };
  const shown: Dex58ShellLayerId[] = [
    shell.active,
    ...(shell.pinned.filter((l) => l !== shell.active) as Dex58ShellLayerId[]),
  ];

  const layerBody = (layer: Dex58ShellLayerId) => {
    if (layer === 'stage') return <>{children}</>;
    if (layer === 'truth') return (
      <div className="space-y-1.5">
        <MonoLine>
          DEX58 COUNTS (MEASURED, KEPT DISTINCT): {dex58CountsLine()} — NEVER COLLAPSED
          INTO 58 LIVE.
        </MonoLine>
        <MonoLine>
          THIS SCREEN: {state === 'STRUCTURED'
            ? 'STRUCTURED — NO GOVERNED LIVE SOURCE YET; ITS FOCUS ENVIRONMENT BELOW IS RECORDED DEPTH, NOT A LIVE FIGURE'
            : state === 'LIVE_PANEL'
              ? 'LIVE PANEL — A GOVERNED LEG IS MOUNTED BELOW; ANY LEG THAT IS NOT_CONNECTED OR NO_DATA READS AS ITSELF'
              : seatShell
                ? seatShell.headline
                : 'UNKNOWN — NOT IN THE 58 REGISTRY; NOTHING IS CLAIMED FOR IT'}
        </MonoLine>
        {seatShell && (
          <MonoLine>
            RECORDED SEAM: {seatShell.recordedSeam} GAP: {seatShell.gap} FLIP EVIDENCE:{' '}
            {seatShell.flipEvidence.join(' · ')}.
          </MonoLine>
        )}
        <MonoLine>
          STAR SUPERVISES THIS STAGE — HE ANSWERS FROM THE SAME RECORDS SHOWN HERE.
          MODES WHERE SUITED STOP AT OWNER APPROVAL IN EVERY MODE. UNKNOWN IS NEVER
          ZERO. EXECUTION DISABLED — BOTS PREPARE, DANIEL SIGNS.
        </MonoLine>
      </div>
    );
    return note ? (
      <div className="space-y-1.5">
        <p className="font-mono text-[9px] tracking-[0.2em] text-[#FFB020]">
          DEPTH NOTE — THIN LIVE LEG, SAID OUT LOUD
        </p>
        <MonoLine>OBSERVES TODAY: {note.observes.toUpperCase()}</MonoLine>
        <MonoLine>DOES NOT OBSERVE: {note.notObserved.toUpperCase()}</MonoLine>
        <MonoLine>NEXT EVIDENCE: {note.nextEvidence.toUpperCase()}</MonoLine>
      </div>
    ) : (
      <MonoLine>
        NO THIN-LEG DEPTH NOTE IS RECORDED FOR THIS SCREEN — ITS GOVERNED PANELS
        BELOW STATE THEIR OWN SOURCE AND STATE; NOT_CONNECTED / NO_DATA LEGS READ
        AS THEMSELVES, NEVER AS ZERO.
      </MonoLine>
    );
  };

  return (
    <section
      aria-label={`${title} — DEX58 immersive stage, ${state}`}
      className="overflow-hidden rounded-3xl border bg-[#050505] shadow-[0_0_50px_rgba(139,92,255,0.16)]"
      style={{
        borderColor: `${accent}66`,
        backgroundImage:
          `radial-gradient(760px 380px at 50% -10%, ${accent}2b, transparent 65%),` +
          `radial-gradient(560px 320px at 88% 112%, ${DEX58_STAR_VIOLET}24, transparent 60%),` +
          'radial-gradient(1px 1px at 16% 20%, rgba(255,255,255,.5), transparent 100%),' +
          'radial-gradient(1px 1px at 74% 12%, rgba(255,255,255,.38), transparent 100%),' +
          'radial-gradient(1.5px 1.5px at 90% 40%, rgba(255,255,255,.32), transparent 100%)',
      }}>
      <div className="space-y-3 p-3 sm:p-5">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[9px] tracking-[0.25em]" style={{ color: accent }}>
              DEX58 IMMERSIVE STAGE · {dex58CountsLine()}
            </p>
            <h3 className="mt-1 break-words text-xl font-bold text-white sm:text-2xl">{title}</h3>
          </div>
          <span
            className="shrink-0 rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold"
            style={state !== 'LIVE_PANEL'
              ? { borderColor: '#FFB02099', color: '#FFB020', backgroundColor: '#FFB0201a' }
              : { borderColor: `${accent}99`, color: accent, backgroundColor: `${accent}1a` }}>
            {state}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="tablist"
          aria-label="DEX58 immersive sub-layers">
          {DEX58_SHELL_LAYERS.map((l) => (
            <button key={l.id} type="button" role="tab"
              aria-selected={shell.active === l.id}
              onClick={() => save({ ...shell, active: l.id })}
              className={`min-h-[44px] rounded-full border px-3 font-mono text-[10px] transition motion-reduce:transition-none ${
                shell.active === l.id
                  ? 'font-bold text-black'
                  : 'border-white/20 bg-[#101010]/85 text-white'}`}
              style={shell.active === l.id ? { backgroundColor: accent } : undefined}>
              {l.label}{shell.pinned.includes(l.id) ? ' 📌' : ''}
              {l.id === 'depth' && note ? ' · THIN LEG' : ''}
            </button>
          ))}
          <span className="ml-auto flex flex-wrap items-center gap-1.5">
            <button type="button"
              onClick={() => save({ ...shell, pinned: toggleDex58Pin(shell.pinned, shell.active) })}
              className="min-h-[44px] rounded-full border border-white/20 bg-[#101010]/85 px-3 font-mono text-[10px] text-white">
              {shell.pinned.includes(shell.active) ? 'UNPIN LAYER' : 'PIN LAYER'}
            </button>
            {(['S', 'M', 'L'] as Dex58DockSize[]).map((s) => (
              <button key={s} type="button" aria-label={`Resize immersive stage ${s}`}
                aria-pressed={shell.size === s}
                onClick={() => save({ ...shell, size: s })}
                className="min-h-[44px] min-w-[44px] rounded-full border border-white/20 bg-[#101010]/85 px-2.5 font-mono text-[10px] text-white"
                style={shell.size === s ? { backgroundColor: DEX58_STAR_VIOLET } : undefined}>
                {s}
              </button>
            ))}
          </span>
        </div>

        {shown.map((layer) => (
          <div key={layer}
            className={`overflow-y-auto rounded-2xl border border-white/10 bg-[#0b0b0b]/90 p-3 ${DEX58_DOCK_SIZE_CLASS[shell.size]}`}>
            <p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-[#00B7FF]">
              {DEX58_SHELL_LAYERS.find((l) => l.id === layer)?.label}
              {shell.pinned.includes(layer) && layer !== shell.active ? ' · PINNED' : ''}
            </p>
            {layerBody(layer)}
          </div>
        ))}
      </div>
    </section>
  );
};

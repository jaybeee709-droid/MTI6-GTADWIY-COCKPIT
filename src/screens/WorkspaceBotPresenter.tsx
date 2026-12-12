/* Embodied AGI presenter on every Crypto/DEX screen (58/58).
 * STAR supervises; canonical Tribe principal presents in
 * rotation (presentation only, never a role assignment);
 * approved Angel support on security screens. Holographic
 * frame, blink/expression from real state, talking only while
 * real speech synthesis is speaking. Photoreal Phase 2 stays
 * PLANNED / NOT_CONNECTED — illustration, never claimed real. */
import React from 'react';
import { AngelFigure, StarFigure, TribeFigure, speakLines } from '../worlds/BotEmbodiment';
import {
  AGI_VISUAL_PHASES, presenterExpression, presenterFor, presenterLines,
} from '../bot-presenter-layer';
import { loadModes, modeFor } from '../workspace-modes';
import { CRYPTO_WORKSPACES } from '../crypto-workspaces-data';

export const WorkspaceBotPresenter: React.FC<{ id: string }> = ({ id }) => {
  const [speaking, setSpeaking] = React.useState(false);
  const [big, setBig] = React.useState(false);
  const w = CRYPTO_WORKSPACES.find((x) => x.id === id);
  if (!w) return null;
  const p = presenterFor(id);
  const mode = modeFor(id, loadModes());
  const lines = presenterLines(id, mode);
  const expression = speaking ? 'talking' : presenterExpression(id, mode);
  const size = big ? 210 : 128;
  const figure = p.kind === 'STAR'
    ? <StarFigure size={size} expression={expression} speaking={speaking} />
    : <TribeFigure principalId={p.botId} size={size} expression={expression} speaking={speaking} />;
  return (
    <div className="overflow-hidden rounded-2xl border border-[#8B5CFF]/40 bg-[#050505]"
      aria-label={`Bot presenter for ${w.title}: ${p.name}, STAR supervising`}>
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span className="font-mono text-[11px] font-bold tracking-widest text-white">
          AGI PRESENTER — {p.name} · STAR SUPERVISES
        </span>
        <span className="font-mono text-[10px] text-[#B8B8B8]">
          {speaking ? 'SPEAKING NOW (real voice)' : 'NOT SPEAKING — text presentation only'} · EXECUTION DISABLED
        </span>
        <span className="ml-auto flex gap-2">
          <button type="button" onClick={() => setBig((b) => !b)}
            className="flex min-h-[44px] items-center rounded-lg border border-white/20 px-3 font-mono text-[10px] text-white">
            {big ? 'SMALL SCREEN' : 'BIG SCREEN'}
          </button>
          <button type="button" disabled={speaking}
            onClick={() => { if (!speakLines(lines, setSpeaking)) setSpeaking(false); }}
            className="flex min-h-[44px] items-center rounded-lg border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50">
            ▶ HAVE {p.name} PRESENT ALOUD
          </button>
        </span>
      </div>
      <div className="relative flex flex-col items-center gap-2 px-4 py-4 sm:flex-row sm:items-end"
        style={{ backgroundImage: 'radial-gradient(560px 300px at 50% 30%, rgba(139,92,255,.22), transparent 65%), radial-gradient(420px 240px at 50% 85%, rgba(0,183,255,.14), transparent 60%)' }}>
        <div className="relative z-10 flex shrink-0 items-end sm:-mr-6">
          {figure}
          {p.supportAngelId && (
            <span className="-ml-8 hidden sm:block">
              <AngelFigure angelId={p.supportAngelId} size={Math.round(size * 0.72)} speaking={false} />
            </span>
          )}
        </div>
        <div className="w-full flex-1 rounded-xl border border-[#00B7FF]/40 bg-[#0b0b12]/95 p-4 shadow-[0_0_40px_rgba(0,183,255,.18)]">
          <p className="font-mono text-[10px] tracking-widest text-[#00B7FF]">
            {w.title.toUpperCase()} — RECORDED STATE, PRESENTED
          </p>
          <div className="mt-2 space-y-1.5">
            {lines.map((l, i) => (
              <p key={i} className="font-mono text-[11px] leading-relaxed text-white">{l}</p>
            ))}
          </div>
          <p className="mt-3 border-t border-white/10 pt-2 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
            AGI VISUAL ROUTE: {AGI_VISUAL_PHASES.map((ph) => `PHASE ${ph.phase} ${ph.state.replace(/_/g, ' ')}`).join(' · ')}
            {' '}— PHASE 1 ILLUSTRATION (STAR FACE = DANIEL PORTRAIT, HE/HIM); BLINK/EXPRESSION FOLLOW REAL
            STATE, TALKING ONLY DURING REAL SPEECH. NO FAKE AUTONOMY, NO EXECUTION.
          </p>
        </div>
      </div>
    </div>
  );
};

/* Live digital humans stage (owner Dec 23 2026). Real-time
 * talking/moving realistic figures: pick STAR, any Tribe,
 * Angel or worker; gaze follows pointer/touch; motion buttons;
 * SPEAK uses real browser voice — mouth + caption highlight
 * follow actual speech, never faked. Reduced-motion respected
 * by figure CSS. PAGE_OPEN only; execution NOT_CONNECTED. */
import React, { useRef, useState } from 'react';
import { DIGITAL_HUMANS, DIGITAL_HUMAN_MOTIONS, gazeAt, captionWordAt, type DigitalHuman } from '../live-digital-humans';
import type { Motion } from '../bot-animation';
import { AngelFigure, StarFigure, TribeFigure, WorkerFigure } from './BotEmbodiment';

export const LiveDigitalHumansPanel: React.FC = () => {
  const [sel, setSel] = useState<DigitalHuman>(DIGITAL_HUMANS[0]);
  const [motion, setMotion] = useState<Motion>('idle');
  const [speaking, setSpeaking] = useState(false);
  const [word, setWord] = useState(-1);
  const [note, setNote] = useState('');
  const [gaze, setGaze] = useState({ x: 0, y: 0, tilt: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  const figure = sel.kind === 'STAR' ? <StarFigure size={210} speaking={speaking} motion={speaking ? 'talk' : motion} />
    : sel.kind === 'TRIBE' ? <TribeFigure principalId={sel.id} size={200} speaking={speaking} motion={speaking ? 'talk' : motion} />
    : sel.kind === 'ANGEL' ? <AngelFigure angelId={sel.id} size={190} active={speaking} speaking={speaking} motion={speaking ? 'talk' : motion} />
    : <WorkerFigure size={180} speaking={speaking} motion={speaking ? 'talk' : motion} />;

  const speak = () => {
    try {
      if (!('speechSynthesis' in window)) { setNote('No browser voice here — captions only, no talking faked.'); return; }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(sel.line);
      u.onstart = () => { setSpeaking(true); setNote(''); };
      u.onboundary = (e) => setWord(captionWordAt(sel.line, e.charIndex));
      const end = () => { setSpeaking(false); setWord(-1); };
      u.onend = end; u.onerror = end;
      window.speechSynthesis.speak(u);
    } catch { setSpeaking(false); setNote('Voice failed — captions only.'); }
  };
  const stop = () => { try { window.speechSynthesis?.cancel(); } catch { /* noop */ } setSpeaking(false); setWord(-1); };

  return (
    <section aria-label="Live digital humans — STAR Tribes Angels workers talking and moving"
      className="rounded-xl border border-[#8B5CFF]/50 bg-[#050505] p-4">
      <h3 className="font-mono text-xs font-bold tracking-widest text-white">
        LIVE DIGITAL HUMANS — STAR · 12 TRIBES · 7 ANGELS · WORKERS
      </h3>
      <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        {speaking ? 'SPEAKING NOW (real voice)' : 'NOT SPEAKING'} · gaze follows your touch ·
        realistic animated figures, not photographs · PAGE_OPEN · execution NOT_CONNECTED
      </p>
      <div ref={stageRef}
        onPointerMove={(e) => { const r = stageRef.current?.getBoundingClientRect(); if (r) setGaze(gazeAt(e.clientX, e.clientY, r.left + r.width / 2, r.top + r.height / 2)); }}
        className="mt-3 flex flex-col items-center rounded-2xl border border-[#00B7FF]/30 px-4 py-5"
        style={{ backgroundImage: 'radial-gradient(520px 300px at 50% 30%, rgba(139,92,255,.25), transparent 65%), radial-gradient(420px 240px at 50% 90%, rgba(0,183,255,.16), transparent 60%)' }}>
        <div style={{ transform: `translate(${gaze.x}px, ${gaze.y}px) rotate(${gaze.tilt}deg)`, transition: 'transform .18s ease-out' }}>
          {figure}
        </div>
        <p className="mt-2 font-mono text-sm font-bold text-white">{sel.name} <span className="text-[#00B7FF]">· {sel.kind}</span></p>
        <p aria-live="polite" className="mt-1 max-w-xl text-center font-mono text-[11px] leading-relaxed text-zinc-300">
          {sel.line.split(/\s+/).map((w, i) => (
            <span key={i} className={i === word ? 'rounded bg-[#8B5CFF]/50 px-0.5 text-white' : undefined}>{w} </span>
          ))}
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={speak} disabled={speaking}
            className="min-h-[56px] rounded-lg border border-[#32D74B]/70 px-4 font-mono text-xs font-bold text-white disabled:opacity-50">
            ▶ {sel.name} SPEAK
          </button>
          <button type="button" onClick={stop} disabled={!speaking}
            className="min-h-[56px] rounded-lg border border-[#FF3B30]/70 px-4 font-mono text-xs font-bold text-white disabled:opacity-50">
            ■ STOP
          </button>
          {DIGITAL_HUMAN_MOTIONS.map((m) => (
            <button key={m.id} type="button" aria-pressed={motion === m.id} onClick={() => setMotion(m.id)}
              className={`min-h-[56px] rounded-lg border px-3 font-mono text-xs font-bold text-white ${motion === m.id ? 'border-[#00B7FF] bg-[#00B7FF]/15' : 'border-white/20'}`}>
              {m.label}
            </button>
          ))}
        </div>
        {note && <p className="mt-2 font-mono text-[10px] text-[#FFB020]">{note}</p>}
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Choose digital human">
        {DIGITAL_HUMANS.map((h) => (
          <button key={h.id} type="button" aria-pressed={sel.id === h.id}
            onClick={() => { stop(); setSel(h); }}
            className={`min-h-[56px] shrink-0 rounded-lg border px-3 font-mono text-[10px] font-bold text-white ${sel.id === h.id ? 'border-[#8B5CFF] bg-[#8B5CFF]/20' : 'border-white/15'}`}>
            {h.name}<span className="block text-[8px] text-[#B8B8B8]">{h.kind}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

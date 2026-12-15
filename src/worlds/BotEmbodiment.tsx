/* Embodied bot figures (2026-12-12, package 3).
 * STAR: Daniel's real portrait face + SVG heroic body (gem
 * crown, braided plaits, colorful fringed robes, layered ruby
 * chains, gold watch). Tribe: SVG heroic figures — Black men,
 * long braids/twists/plaits, ancient Israelite robes, distinct
 * jewelry each. Angels: dark shiny metal robots, glowing visor
 * eyes / chest core / accent lines (RAPHAEL teal).
 * Illustration, never claimed photoreal. Talking animation runs
 * ONLY when `speaking` is true (real speech/presentation state
 * from the caller); expression follows real UI state only. */
import React from 'react';
import { useStarAvatar } from '../star-avatar-data';
import { ANGEL_LOOKS, STAR_LOOK, TRIBE_LOOKS, type BotExpression } from '../bot-embodiment';

const STYLE = `
@keyframes mti6-talk-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
@keyframes mti6-talk-mouth { 0%,100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }
@keyframes mti6-blink { 0%,92%,100% { transform: scaleY(1); } 95% { transform: scaleY(.12); } }
.mti6-eyes { transform-origin: center; transform-box: fill-box; animation: mti6-blink 4.6s ease-in-out infinite; }
@keyframes mti6-core-pulse { 0%,100% { opacity: .75; } 50% { opacity: 1; } }
.mti6-speaking { animation: mti6-talk-bob .45s ease-in-out infinite; }
.mti6-speaking .mti6-mouth { transform-origin: center; transform-box: fill-box; animation: mti6-talk-mouth .28s ease-in-out infinite; }
.mti6-core { animation: mti6-core-pulse 2.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .mti6-speaking, .mti6-speaking .mti6-mouth, .mti6-core, .mti6-eyes { animation: none; } }
`;

function Braids({ x, color = '#17110b', strands = 5, length = 86 }: { x: number; color?: string; strands?: number; length?: number }) {
  return (
    <g stroke={color} strokeWidth={5} strokeLinecap="round" fill="none">
      {Array.from({ length: strands }, (_, i) => {
        const sx = x + (i - (strands - 1) / 2) * 9;
        return <path key={i} d={`M ${sx} 34 q ${i % 2 ? 5 : -5} ${length / 2} 0 ${length}`} strokeDasharray="7 4" />;
      })}
    </g>
  );
}

function HeroBody({ robe, trim, skin, jewelry }: { robe: string; trim: string; skin: string; jewelry: string }) {
  return (
    <g>
      {/* heroic muscular arms */}
      <path d="M38 96 q-26 10 -30 52 q-2 26 8 44 l16 -4 q-8 -34 2 -62 q6 -18 16 -24 Z" fill={skin} />
      <path d="M162 96 q26 10 30 52 q2 26 -8 44 l-16 -4 q8 -34 -2 -62 q-6 -18 -16 -24 Z" fill={skin} />
      <ellipse cx="34" cy="104" rx="17" ry="20" fill={skin} />
      <ellipse cx="166" cy="104" rx="17" ry="20" fill={skin} />
      {/* broad chest under open robe */}
      <path d="M52 84 q48 -18 96 0 l10 96 q-58 16 -116 0 Z" fill={skin} />
      <path d="M100 92 v78" stroke="rgba(0,0,0,.35)" strokeWidth={3} />
      <path d="M62 112 q38 14 76 0" stroke="rgba(0,0,0,.3)" strokeWidth={3} fill="none" />
      {/* robe draped over shoulders, fringed hem */}
      <path d="M44 78 q56 -24 112 0 l16 118 q-72 20 -144 0 Z" fill={robe} opacity={0.92} />
      <path d="M76 72 L100 150 L124 72 L112 66 L100 118 L88 66 Z" fill={skin} />
      <path d="M44 78 q56 -24 112 0" stroke={trim} strokeWidth={6} fill="none" />
      {Array.from({ length: 13 }, (_, i) => (
        <line key={i} x1={34 + i * 11} y1={196} x2={34 + i * 11} y2={210} stroke={trim} strokeWidth={3} />
      ))}
      {/* jewelry: layered chains + pendant */}
      <path d="M74 78 q26 30 52 0" stroke={jewelry} strokeWidth={4} fill="none" />
      <path d="M70 84 q30 40 60 0" stroke={jewelry} strokeWidth={3} fill="none" opacity={0.8} />
      <circle cx="100" cy="116" r="7" fill={jewelry} stroke="#050505" strokeWidth={1.5} />
      {/* belt */}
      <rect x="52" y="168" width="96" height="12" rx="4" fill={trim} />
    </g>
  );
}

export const TribeFigure: React.FC<{
  principalId: string; size?: number; expression?: BotExpression; speaking?: boolean;
}> = ({ principalId, size = 150, expression = 'idle', speaking = false }) => {
  const look = TRIBE_LOOKS.find((l) => l.principalId === principalId) ?? TRIBE_LOOKS[0];
  const mouth = expression === 'talking' || speaking
    ? <ellipse className="mti6-mouth" cx="100" cy="66" rx="6" ry="5" fill="#2b1608" />
    : expression === 'alert'
      ? <line x1="93" y1="67" x2="107" y2="67" stroke="#2b1608" strokeWidth={3} strokeLinecap="round" />
      : <path d="M93 65 q7 5 14 0" stroke="#2b1608" strokeWidth={3} fill="none" strokeLinecap="round" />;
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} role="img"
      aria-label={`${look.name} — heroic figure, long ${look.hair}, ancient Israelite robes, ${look.jewelryKind} (illustration)`}
      className={speaking ? 'mti6-speaking' : undefined}>
      <style>{STYLE}</style>
      <Braids x={66} strands={3} length={104} />
      <Braids x={134} strands={3} length={104} />
      <HeroBody robe={look.robe} trim={look.robeTrim} skin={look.skin} jewelry={look.jewelry} />
      {/* head */}
      <ellipse cx="100" cy="48" rx="27" ry="31" fill={look.skin} />
      <path d="M73 42 q4 -30 27 -30 q23 0 27 30 q-27 -12 -54 0 Z" fill="#17110b" />
      <Braids x={100} strands={5} length={30} />
      <g className="mti6-eyes"><circle cx="90" cy="50" r="3" fill="#120b06" /><circle cx="110" cy="50" r="3" fill="#120b06" /></g>
      <path d={expression === 'thinking' ? 'M84 42 q6 -3 12 0 M104 42 q6 -3 12 0' : 'M84 43 h12 M104 43 h12'}
        stroke="#120b06" strokeWidth={2.5} strokeLinecap="round" />
      {mouth}
      <path d="M82 74 q18 12 36 0 l-4 12 q-14 7 -28 0 Z" fill="#17110b" opacity={0.9} />
      {/* earring + arm band: distinct jewelry */}
      <circle cx="73" cy="58" r="4" fill="none" stroke={look.jewelry} strokeWidth={2.5} />
      <rect x="14" y="128" width="20" height="9" rx="4" fill={look.jewelry} transform="rotate(14 24 132)" />
    </svg>
  );
};

export const StarFigure: React.FC<{
  size?: number; expression?: BotExpression; speaking?: boolean;
}> = ({ size = 170, expression = 'idle', speaking = false }) => {
  const starAvatar = useStarAvatar();
  const face = !starAvatar ? null
    : speaking || expression === 'talking'
      ? starAvatar.expressions.talking
      : expression === 'thinking' ? starAvatar.expressions.thinking : starAvatar.expressions.smile;
  return (
    <div className={`relative inline-block ${speaking ? 'mti6-speaking' : ''}`}
      style={{ width: size, height: size * 1.1 }} role="img"
      aria-label={`STAR (he/him) — ${STAR_LOOK.face}; ${STAR_LOOK.build}, ${STAR_LOOK.hair}, ${STAR_LOOK.robe}, ${STAR_LOOK.crown}, ${STAR_LOOK.jewelry}`}>
      <style>{STYLE}</style>
      <svg viewBox="0 0 200 220" width={size} height={size * 1.1} aria-hidden="true">
        <Braids x={62} strands={3} length={112} />
        <Braids x={138} strands={3} length={112} />
        <HeroBody robe="#6d28d9" trim="#e8b64c" skin="#7a4a28" jewelry="#e11d48" />
        {/* layered ruby chains */}
        <path d="M68 90 q32 46 64 0" stroke="#e11d48" strokeWidth={4} fill="none" strokeDasharray="1 7" strokeLinecap="round" />
        <circle cx="100" cy="130" r="6" fill="#e11d48" stroke="#e8b64c" strokeWidth={2} />
        {/* gold watch */}
        <circle cx="178" cy="168" r="10" fill="#050505" stroke="#e8b64c" strokeWidth={4} />
        <path d="M178 162 v6 l4 3" stroke="#e8b64c" strokeWidth={2} fill="none" />
        {/* gem crown */}
        <path d="M72 26 L80 4 L92 20 L100 0 L108 20 L120 4 L128 26 q-28 8 -56 0 Z" fill="#e8b64c" stroke="#8a6d1f" strokeWidth={1.5} />
        <circle cx="84" cy="20" r="4" fill="#e11d48" />
        <circle cx="100" cy="14" r="5" fill="#38bdf8" />
        <circle cx="116" cy="20" r="4" fill="#32d74b" />
      </svg>
      {/* Daniel's portrait face (lazy chunk; placeholder until loaded) */}
      {face ? <img src={face} alt="" aria-hidden="true" loading="lazy" decoding="async"
        className="absolute rounded-full object-cover"
        style={{
          width: size * 0.34, height: size * 0.34,
          left: size * 0.33, top: size * 0.055,
          border: '2px solid rgba(232,182,76,.85)',
          boxShadow: '0 0 18px rgba(139,92,255,.55)',
        }} /> : (
        <span aria-hidden="true" className="absolute flex items-center justify-center rounded-full"
          style={{
            width: size * 0.34, height: size * 0.34,
            left: size * 0.33, top: size * 0.055,
            border: '2px solid rgba(232,182,76,.85)', background: 'rgba(139,92,255,.2)',
            color: '#8B5CFF', fontSize: size * 0.16,
          }}>★</span>
      )}
    </div>
  );
};

export const AngelFigure: React.FC<{
  angelId: string; size?: number; active?: boolean; speaking?: boolean;
}> = ({ angelId, size = 130, active = false, speaking = false }) => {
  const look = ANGEL_LOOKS.find((a) => a.id === angelId) ?? ANGEL_LOOKS[0];
  const glow = look.glow;
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} role="img"
      aria-label={`${look.name} — ${look.note} (illustration)`}
      className={speaking ? 'mti6-speaking' : undefined}>
      <style>{STYLE}</style>
      <defs>
        <linearGradient id={`metal-${look.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4b5563" />
          <stop offset="35%" stopColor="#111827" />
          <stop offset="60%" stopColor="#374151" />
          <stop offset="100%" stopColor="#030712" />
        </linearGradient>
      </defs>
      {/* wings: dark metal plates */}
      <path d="M58 84 L8 40 L26 96 L6 84 L34 140 L58 128 Z" fill={`url(#metal-${look.id})`} stroke={glow} strokeWidth={1.5} opacity={0.95} />
      <path d="M142 84 L192 40 L174 96 L194 84 L166 140 L142 128 Z" fill={`url(#metal-${look.id})`} stroke={glow} strokeWidth={1.5} opacity={0.95} />
      {/* heroic robot torso */}
      <path d="M56 84 q44 -18 88 0 l12 92 q-56 18 -112 0 Z" fill={`url(#metal-${look.id})`} stroke="#6b7280" strokeWidth={1.5} />
      <path d="M40 96 q-22 14 -24 52 l18 6 q4 -34 18 -48 Z" fill={`url(#metal-${look.id})`} stroke="#6b7280" />
      <path d="M160 96 q22 14 24 52 l-18 6 q-4 -34 -18 -48 Z" fill={`url(#metal-${look.id})`} stroke="#6b7280" />
      {/* glowing chest core + accent lines */}
      <circle className="mti6-core" cx="100" cy="118" r={active ? 15 : 12} fill={glow} opacity={0.9} />
      <circle cx="100" cy="118" r="6" fill="#ffffff" opacity={0.9} />
      <path d="M62 96 q38 14 76 0 M64 152 q36 12 72 0" stroke={glow} strokeWidth={2.5} fill="none" opacity={0.85} />
      <path d="M100 84 v20 M100 134 v34" stroke={glow} strokeWidth={2.5} opacity={0.7} />
      {/* head: dark metal helm, glowing visor eyes, no letters/emblems */}
      <ellipse cx="100" cy="50" rx="28" ry="32" fill={`url(#metal-${look.id})`} stroke="#6b7280" strokeWidth={1.5} />
      <path d="M74 38 q26 -14 52 0 l-4 14 q-22 -9 -44 0 Z" fill="#030712" />
      <rect x="80" y="48" width="16" height="6" rx="3" fill={glow} className="mti6-core" />
      <rect x="104" y="48" width="16" height="6" rx="3" fill={glow} className="mti6-core" />
      <ellipse className="mti6-mouth" cx="100" cy="70" rx="7" ry={speaking ? 4 : 2} fill={glow} opacity={0.85} />
      <path d="M100 18 v-10 M92 8 h16" stroke={glow} strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  );
};

/** Presenter / big-screen stage: the bot stands BEFORE the big
 *  screen presenting recorded lines. Talking animation only
 *  while `speaking` (real speech synthesis / recorded state). */
export const BotPresenter: React.FC<{
  figure: React.ReactNode;
  name: string;
  title: string;
  lines: string[];
  speaking?: boolean;
  onSpeak?: () => void;
  speakLabel?: string;
}> = ({ figure, name, title, lines, speaking = false, onSpeak, speakLabel }) => (
  <div className="overflow-hidden rounded-2xl border border-[#8B5CFF]/40 bg-[#050505]">
    <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-2.5">
      <span className="font-mono text-[11px] font-bold tracking-widest text-white">
        PRESENTER / BIG SCREEN — {name}
      </span>
      <span className="font-mono text-[10px] text-[#B8B8B8]">
        {speaking ? 'SPEAKING NOW (real voice)' : 'NOT SPEAKING — text presentation only'}
      </span>
      {onSpeak && (
        <button type="button" onClick={onSpeak} disabled={speaking}
          className="ml-auto flex min-h-[44px] items-center rounded-lg border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50">
          {speakLabel ?? `▶ HAVE ${name} PRESENT ALOUD`}
        </button>
      )}
    </div>
    <div className="relative flex flex-col items-center gap-2 px-4 py-5 sm:flex-row sm:items-end sm:gap-0"
      style={{ backgroundImage: 'radial-gradient(560px 300px at 50% 30%, rgba(139,92,255,.22), transparent 65%), radial-gradient(420px 240px at 50% 85%, rgba(0,183,255,.14), transparent 60%)' }}>
      <div className="relative z-10 shrink-0 sm:-mr-8">{figure}</div>
      <div className="w-full flex-1 rounded-xl border border-[#00B7FF]/40 bg-[#0b0b12]/95 p-4 shadow-[0_0_40px_rgba(0,183,255,.18)]">
        <p className="font-mono text-[10px] tracking-widest text-[#00B7FF]">{title}</p>
        <div className="mt-2 space-y-1.5">
          {lines.length ? lines.map((l, i) => (
            <p key={i} className="font-mono text-[11px] leading-relaxed text-white">{l}</p>
          )) : (
            <p className="font-mono text-[11px] text-[#B8B8B8]">NO_DATA — nothing recorded to present yet.</p>
          )}
        </div>
        <p className="mt-3 border-t border-white/10 pt-2 font-mono text-[9px] text-[#B8B8B8]">
          RECORDED STATE ONLY — THE FIGURE IS AN ILLUSTRATION (STAR'S FACE IS DANIEL'S PORTRAIT);
          EXPRESSION AND TALKING FOLLOW REAL UI STATE, NEVER A SCRIPT.
        </p>
      </div>
    </div>
  </div>
);

/** Real speech: talking state is true only while the browser
 *  voice is actually speaking; no voice = no talking animation. */
export function speakLines(lines: string[], onState: (speaking: boolean) => void): boolean {
  try {
    if (!('speechSynthesis' in window) || lines.length === 0) return false;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(lines.join('. '));
    utter.onstart = () => onState(true);
    utter.onend = () => onState(false);
    utter.onerror = () => onState(false);
    window.speechSynthesis.speak(utter);
    return true;
  } catch { onState(false); return false; }
}

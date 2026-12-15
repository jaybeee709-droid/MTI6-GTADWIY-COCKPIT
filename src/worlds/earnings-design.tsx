import React, { useEffect } from 'react';
import { X } from 'lucide-react';

/* Earnings design system (owner Dec 14, 2026: "design them
 * beautiful with our color set up gamify style of uses and classy
 * professional look for each screens that pop up").
 *
 * Colour law: black/navy/deep-blue base, electric blue/cyan live
 * accent, violet #8B5CFF STAR/AI, gold value/treasury, green
 * #32D74B verified/profits ONLY (never absence — unused in empty
 * states), amber #FFB020 caution/structured, red ACTIVE CRITICAL
 * only (unused here). Gamify honestly: rings, badges and quest
 * cards are tied to REAL recorded state only (recorded visits,
 * recorded entries, pipeline stages) — never fake earnings, never
 * XP from money not earned. Qualitative tiers, no numeric rating,
 * no percent figures rendered as scores. */

export const EARN = {
  navy: '#060B1E', deepBlue: '#0A1B3D', panel: '#0B1226', card: '#0E1834',
  cyan: '#00B7FF', electric: '#2E7CF6', violet: '#8B5CFF',
  /* One colour-law gold (Lane 29): goldBright kept as a key for
   * call-site compatibility, same canonical value — no second gold. */
  gold: '#D9A441', goldBright: '#D9A441', amber: '#FFB020',
  silver: '#C7CEDA', muted: '#93A0B8',
} as const;

export const heroGradient =
  `linear-gradient(135deg, ${EARN.navy} 0%, ${EARN.deepBlue} 55%, #12306E 100%)`;
export const cardGradient = (accent: string) =>
  `linear-gradient(160deg, ${EARN.card} 0%, ${EARN.panel} 70%, ${accent}14 100%)`;
export const goldTrim = `linear-gradient(90deg, transparent, ${EARN.gold}, transparent)`;

/** Qualitative explorer tier from RECORDED visits only. */
export function explorerTier(visited: number, total: number): string {
  if (visited <= 0) return 'UNEXPLORED';
  if (visited < Math.ceil(total / 3)) return 'SCOUT';
  if (visited < Math.ceil((total * 2) / 3)) return 'EXPLORER';
  if (visited < total) return 'PATHFINDER';
  return 'CARTOGRAPHER';
}

/** Progress ring over real recorded counts (visited/total). */
export const QuestRing: React.FC<{
  done: number; total: number; label: string; accent?: string; size?: number;
}> = ({ done, total, label, accent = EARN.cyan, size = 64 }) => {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const frac = total > 0 ? Math.min(1, Math.max(0, done / total)) : 0;
  return (
    <span className="inline-flex flex-col items-center gap-1" role="img"
      aria-label={`${label}: ${done} of ${total} recorded`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="#FFFFFF1F" strokeWidth="5" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={accent} strokeWidth="5" strokeLinecap="round"
          strokeDasharray={`${(frac * c).toFixed(1)} ${c.toFixed(1)}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle"
          fill="#FFFFFF" fontSize="13" fontFamily="monospace" fontWeight="700">
          {done}/{total}
        </text>
      </svg>
      <span className="font-mono text-[10px] tracking-widest" style={{ color: EARN.muted }}>
        {label}
      </span>
    </span>
  );
};

/** Classy badge — gold for value tiers, violet for STAR/AI. */
export const EarnBadge: React.FC<{
  children: React.ReactNode; tone?: 'gold' | 'violet' | 'cyan' | 'amber' | 'silver';
}> = ({ children, tone = 'silver' }) => {
  const color = { gold: EARN.goldBright, violet: EARN.violet, cyan: EARN.cyan,
    amber: EARN.amber, silver: EARN.silver }[tone];
  return (
    <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-wider"
      style={{ borderColor: `${color}66`, color, background: `${color}14` }}>
      {children}
    </span>
  );
};

/** Pop-up detail sheet: 360px-safe, scrollable, 44px close,
 *  provenance + next action footer. Escape/backdrop closes. */
export const PopSheet: React.FC<{
  title: string; eyebrow: string; accent: string;
  provenance: string; nextAction: string;
  onClose: () => void; children: React.ReactNode;
}> = ({ title, eyebrow, accent, provenance, nextAction, onClose, children }) => {
  const closeRef = React.useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog" aria-modal="true" aria-label={`${title} detail sheet`}>
      <button type="button" aria-label="Close detail sheet" onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <article className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border sm:rounded-2xl"
        style={{ borderColor: `${accent}88`, background: heroGradient,
          boxShadow: `0 0 44px ${accent}33` }}>
        <div className="h-[2px] w-full shrink-0" style={{ background: goldTrim }} />
        <header className="flex shrink-0 items-start justify-between gap-3 p-4 pb-2">
          <div className="min-w-0 space-y-1">
            <p className="font-mono text-[10px] tracking-widest" style={{ color: accent }}>
              {eyebrow}
            </p>
            <h3 className="truncate text-2xl font-semibold text-white">{title}</h3>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={`Close ${title}`}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-white/25 text-white">
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 pt-2">{children}</div>
        <footer className="shrink-0 space-y-1 border-t border-white/10 bg-black/40 p-4">
          <p className="font-mono text-[10px] leading-relaxed" style={{ color: EARN.muted }}>
            PROVENANCE · {provenance}
          </p>
          <p className="font-mono text-[10px] leading-relaxed" style={{ color: EARN.goldBright }}>
            NEXT ACTION · {nextAction}
          </p>
        </footer>
      </article>
    </div>
  );
};

/** Quest-style section header with gold rule. */
export const QuestHeader: React.FC<{
  eyebrow: string; title: string; right?: React.ReactNode;
}> = ({ eyebrow, title, right }) => (
  <div className="space-y-1.5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <p className="font-mono text-[10px] tracking-widest" style={{ color: EARN.cyan }}>
          {eyebrow}
        </p>
        <h2 className="text-base font-semibold tracking-wide text-white">{title}</h2>
      </div>
      {right}
    </div>
    <div className="h-px w-full" style={{ background: goldTrim }} />
  </div>
);

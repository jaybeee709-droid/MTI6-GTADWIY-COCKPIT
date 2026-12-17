// Shared building blocks for the migrated screens (src/screens/*).
//
// Visual language matches the existing shell (OtherWorlds.tsx etc.):
// #101010 panels, white/10 borders, #00B7FF accent, #B8B8B8 secondary
// text. These are presentation helpers only — they carry no data and
// no second source of truth.

import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { armSoundEngine, playSound } from '../sound-engine';

export const ScreenHeader: React.FC<{
  icon: LucideIcon;
  title: string;
  subtitle: string;
  note?: string;
  accent?: string;
}> = ({ icon: Icon, title, subtitle, note, accent = '#00B7FF' }) => (
  <div className="mti6-clean-card p-3 sm:p-5">
    <div className="flex min-w-0 items-start gap-3 sm:items-center">
      <div
        className="flex h-10 w-10 items-center justify-center rounded-xl border"
        style={{ backgroundColor: `${accent}26`, color: accent, borderColor: `${accent}4D` }}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <h2 className="break-words text-base font-semibold sm:text-lg">{title}</h2>
        <p className="text-xs text-[#B8B8B8]">{subtitle}</p>
        {note ? <p className="mt-0.5 text-xs text-[#B8B8B8]">{note}</p> : null}
      </div>
    </div>
  </div>
);

export const Panel: React.FC<{ title?: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mti6-clean-card p-3 sm:p-5">
    {title ? <h3 className="mb-3 text-sm font-semibold">{title}</h3> : null}
    {children}
  </div>
);

export const StatusPill: React.FC<{
  status: string;
  // 'live' = cyan presence/freshness (LIVE, CONNECTED, MEASURED, ACTIVE);
  // 'ok' = green, verified/profit/executed ONLY — never mere presence.
  tone?: 'neutral' | 'warn' | 'bad' | 'ok' | 'live';
}> = ({
  status,
  tone = 'neutral',
}) => {
  // Colour law guard: absence is never green (profit/verified
  // only) and never red (confirmed-active only), whatever tone a
  // caller passes for an absent/unavailable state.
  const absence = /UNAVAILABLE|NO[_ ]DATA|NOT[_ ]CONNECTED|UNKNOWN|DISABLED|NOT[_ ]CONFIGURED/i.test(status);
  const effectiveTone = absence && (tone === 'ok' || tone === 'bad' || tone === 'live') ? 'neutral' : tone;
  const tones: Record<string, string> = {
    neutral: 'bg-[#151515] text-[#B8B8B8] border-white/10',
    warn: 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/40',
    bad: 'bg-[#FF3B30]/15 text-[#FF3B30] border-[#FF3B30]/40',
    ok: 'bg-[#32D74B]/15 text-[#32D74B] border-[#32D74B]/40',
    live: 'bg-[#00B7FF]/15 text-[#00B7FF] border-[#00B7FF]/40',
  };
  return (
    <span
      className={`inline-block shrink-0 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${tones[effectiveTone]}`}
    >
      {status}
    </span>
  );
};

export const TabBar: React.FC<{
  tabs: readonly string[];
  active: string;
  onSelect: (tab: string) => void;
}> = ({ tabs, active, onSelect }) => (
  <div className="mti6-scroll-selector mt-4 flex gap-1.5 overflow-x-auto pb-1" role="tablist">
    {tabs.map((t) => (
      <button
        key={t}
        onClick={() => onSelect(t)}
        className={`flex min-h-[44px] shrink-0 items-center rounded-full border px-3 py-1.5 text-xs font-medium transition ${
          active === t
            ? 'border-[#00B7FF] bg-[#00B7FF] font-semibold text-black'
            : 'border-white/10 bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'
        }`}
      >
        {t}
      </button>
    ))}
  </div>
);

export const EmptyState: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="rounded-xl bg-[#151515] p-4 text-xs text-[#B8B8B8]">{children}</p>
);

export const MonoLine: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="mt-2 min-w-0 break-words font-mono text-[11px] leading-relaxed text-[#B8B8B8]">{children}</p>
);

/* Clean gamified primitives (Daniel 2026-12-16 19:25): toggles,
 * scrollable selectors, progress rings, badges. Presentation
 * only — they carry no data and change no canonical state.
 * Disabled toggles stay disabled (gated = honest). */
export const ToggleSwitch: React.FC<{
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (next: boolean) => void;
}> = ({ label, checked, disabled = false, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => { armSoundEngine(); playSound(!checked ? 'toggle-on' : 'toggle-off'); onChange?.(!checked); }}
    className={`relative h-11 w-14 shrink-0 rounded-full border transition ${
      checked
        ? 'border-[#00B7FF]/60 bg-[#00B7FF]/30'
        : 'border-white/15 bg-[#202020]'
    } ${disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
  >
    <span
      className={`absolute top-[9px] h-6 w-6 rounded-full transition-all ${
        checked ? 'left-[26px] bg-[#00B7FF]' : 'left-1 bg-[#B8B8B8]'
      }`}
    />
  </button>
);

export const ScrollSelector: React.FC<{
  label: string;
  options: { id: string; label: string; badge?: string }[];
  activeId: string;
  onSelect: (id: string) => void;
}> = ({ label, options, activeId, onSelect }) => (
  <div
    role="tablist"
    aria-label={label}
    className="mti6-scroll-selector flex gap-1.5 overflow-x-auto pb-1"
  >
    {options.map((o) => (
      <button
        key={o.id}
        role="tab"
        aria-selected={activeId === o.id}
        onClick={() => { armSoundEngine(); playSound('select'); onSelect(o.id); }}
        className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
          activeId === o.id
            ? 'border-[#00B7FF] bg-[#00B7FF] font-semibold text-black'
            : 'border-white/10 bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'
        }`}
      >
        <span className="whitespace-nowrap">{o.label}</span>
        {o.badge ? (
          <span
            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
              activeId === o.id ? 'bg-black/20 text-black' : 'bg-[#8B5CFF]/20 text-[#B79CFF]'
            }`}
          >
            {o.badge}
          </span>
        ) : null}
      </button>
    ))}
  </div>
);

export const ProgressRing: React.FC<{
  percent: number;
  label: string;
  size?: number;
}> = ({ percent, label, size = 72 }) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - 10) / 2;
  const circumference = 2 * Math.PI * r;
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}: ${clamped}%`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#202020" strokeWidth="6" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#00B7FF"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">
        {clamped}%
      </span>
    </div>
  );
};

export const Badge: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-block shrink-0 rounded-full border border-[#8B5CFF]/40 bg-[#8B5CFF]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#B79CFF]">
    {children}
  </span>
);

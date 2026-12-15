// Shared building blocks for the migrated screens (src/screens/*).
//
// Visual language matches the existing shell (OtherWorlds.tsx etc.):
// #101010 panels, white/10 borders, #00B7FF accent, #B8B8B8 secondary
// text. These are presentation helpers only — they carry no data and
// no second source of truth.

import React from 'react';
import type { LucideIcon } from 'lucide-react';

export const ScreenHeader: React.FC<{
  icon: LucideIcon;
  title: string;
  subtitle: string;
  note?: string;
  accent?: string;
}> = ({ icon: Icon, title, subtitle, note, accent = '#00B7FF' }) => (
  <div className="min-w-0 rounded-2xl border border-white/10 bg-[#101010] p-3 sm:p-5">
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
  <div className="min-w-0 rounded-2xl border border-white/10 bg-[#101010] p-3 sm:p-5">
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
  <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
    {tabs.map((t) => (
      <button
        key={t}
        onClick={() => onSelect(t)}
        className={`flex min-h-[44px] shrink-0 items-center rounded-lg px-3 py-1.5 text-xs font-medium transition ${
          active === t
            ? 'bg-[#00B7FF] font-semibold text-black'
            : 'bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'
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

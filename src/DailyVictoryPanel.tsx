import React, { useMemo, useState } from 'react';
import {
  ANTI_FAKE_WIN_LAW, BASELINE_WINDOWS, DEFAULT_VICTORY_SETTINGS, STAR_VICTORY_INTENTS,
  VICTORY_TIERS, buildStarDailyReport, enforceFloors, greenVictoryBadges, qualifyGain,
  starAuditChecklist, switchProfile, transparencyCard, validateVictorySettings, weightedVictory,
  type GainRecord, type ThresholdProfile, type VictoryAreaId, type VictoryMode, type VictorySettings,
} from './truthful-gains';

/**
 * Daily Victory + Settings → Victory System + STAR Daily Report.
 * Recorded-only: with no recorded gain records handed in, this
 * panel honestly reads NO_VERIFIED_WIN / NO_BASELINE / NO_DATA.
 * It invents no earnings. Only VERIFIED + REALIZED + net-positive
 * (truthful-gains contract, the authority) earns full celebration
 * and green; ESTIMATED is moderate, UNREALIZED a small glow.
 * Settings persist locally (localStorage UI preference only —
 * IndexedDB stays v3, untouched).
 */
const STORAGE_KEY = 'mti6-victory-settings-v1';

function loadSettings(): VictorySettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return enforceFloors({ ...DEFAULT_VICTORY_SETTINGS, ...JSON.parse(raw) });
  } catch { /* preference only; defaults are honest */ }
  return DEFAULT_VICTORY_SETTINGS;
}

const chip = (active: boolean) =>
  `min-h-[44px] rounded-lg px-3 py-1.5 text-xs font-medium ${active ? 'bg-[#00B7FF] text-black font-semibold' : 'bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'}`;

export const DailyVictoryPanel: React.FC<{ records?: GainRecord[]; dateLabel?: string }> = ({
  records = [], dateLabel = 'Today',
}) => {
  const [settings, setSettingsState] = useState<VictorySettings>(loadSettings);
  const setSettings = (next: VictorySettings) => {
    const clamped = enforceFloors(next);
    setSettingsState(clamped);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(clamped)); } catch { /* in-session only */ }
  };
  const custom = (patch: Partial<VictorySettings>) =>
    setSettings({ ...settings, ...patch, profile: 'CUSTOM' });

  const report = useMemo(
    () => buildStarDailyReport({ dateLabel, records, settings }), [dateLabel, records, settings]);
  const first = records[0];
  const firstQual = first ? qualifyGain(first, settings) : null;
  const audit = first && firstQual ? starAuditChecklist(first, firstQual) : [];
  const card = first && firstQual ? transparencyCard(first, firstQual) : null;
  const weighted = weightedVictory([], settings);
  const badges = greenVictoryBadges([], settings);
  const violations = validateVictorySettings(settings);
  const verified = report.result === 'FULL_CELEBRATION';

  const num = (label: string, value: number, onChange: (n: number) => void, step = 1) => (
    <label className="flex items-center justify-between gap-2">
      <span className="text-[#B8B8B8]">{label}</span>
      <input type="number" step={step} value={value} aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-24 rounded-lg bg-[#151515] px-2 py-1 text-right text-white border border-white/10" />
    </label>
  );

  return (
    <div className="space-y-4 text-xs">
      <p className="text-[#B8B8B8]">{ANTI_FAKE_WIN_LAW}</p>

      {/* Daily Victory result — green only for a verified win */}
      <div className={`rounded-xl border p-4 ${verified ? 'border-[#32D74B]/50 bg-[#32D74B]/10' : 'border-white/10 bg-[#151515]'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Daily Victory — {dateLabel}</h3>
          <span className={`rounded-full px-2 py-0.5 font-bold ${verified ? 'bg-[#32D74B] text-black' : 'bg-[#202020] text-[#B8B8B8]'}`}>
            {report.confidenceLabel}
          </span>
        </div>
        <p className="mt-1 text-base font-semibold">{report.result.replace(/_/g, ' ')}</p>
        <p className="text-[#B8B8B8]">{report.starLine}</p>
        {report.blockers.length > 0 && <p className="mt-1">Blockers: {report.blockers.join(', ')}</p>}
        {records.length === 0 && <p className="mt-1 text-[#B8B8B8]">NO_BASELINE / NO_DATA — no recorded gains handed to the engine yet. Nothing is invented to fill the day.</p>}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {VICTORY_TIERS.map((t) => (
            <span key={t.id} className="rounded-full bg-[#202020] px-2 py-0.5">
              {t.medal} {t.label} ≥ ${t.minNetUsd} net
            </span>
          ))}
        </div>
      </div>

      {/* Settings → Victory System: fully adjustable thresholds */}
      <div className="rounded-xl border border-white/10 bg-[#151515] p-4 space-y-3">
        <h3 className="text-sm font-semibold">Settings → Victory System</h3>
        <div className="flex flex-wrap gap-1.5" aria-label="Victory mode">
          {(['MONEY', 'POINT', 'HYBRID'] as VictoryMode[]).map((m) => (
            <button key={m} className={chip(settings.mode === m)} onClick={() => custom({ mode: m })}>{m} mode</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5" aria-label="Threshold profile">
          {(['CONSERVATIVE', 'BALANCED', 'AGGRESSIVE', 'CUSTOM'] as ThresholdProfile[]).map((p) => (
            <button key={p} className={chip(settings.profile === p)}
              onClick={() => setSettings(switchProfile(settings, p))}>{p}</button>
          ))}
          <span className="self-center text-[#B8B8B8]">Profile switching is instant; anti-manipulation floors always hold.</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {num('Min net win (USD)', settings.minNetUsd, (n) => custom({ minNetUsd: n }))}
          {num('Min points', settings.minPoints, (n) => custom({ minPoints: n }))}
          {num('Min % vs baseline', settings.minPctVsBaseline, (n) => custom({ minPctVsBaseline: n }), 0.5)}
          {num('Min sample size', settings.minSampleSize, (n) => custom({ minSampleSize: n }))}
          {num('Max largest-day share %', settings.maxLargestDaySharePct, (n) => custom({ maxLargestDaySharePct: n }))}
          {num('Stability min days', settings.stabilityMinDays, (n) => custom({ stabilityMinDays: n }))}
        </div>
        <div className="flex flex-wrap gap-1.5" aria-label="Baseline window">
          {BASELINE_WINDOWS.map((w) => (
            <button key={w.id} className={chip(settings.baselineWindow === w.id)}
              onClick={() => custom({ baselineWindow: w.id })}>{w.label}</button>
          ))}
          <span className="self-center text-[#B8B8B8]">Percentage criteria: +1% / +5% / +10% / +20% / new record, equal-timeframe only.</span>
        </div>
        <div>
          <p className="mb-1 text-[#B8B8B8]">Weighted areas (Daniel's victory formula, must sum to 100 — not a confidence/risk score):</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {weighted.rows.map((r) => (
              <span key={r.area}>{num(`${r.label} weight %`, settings.areaWeights[r.area],
                (n) => custom({ areaWeights: { ...settings.areaWeights, [r.area as VictoryAreaId]: n } }))}</span>
            ))}
          </div>
          {violations.length > 0 && <p className="mt-1 text-[#FFB800]">Settings need fixing: {violations.join(', ')}</p>}
        </div>
        <div className="flex flex-wrap gap-1.5" aria-label="Celebration settings">
          {([['fullCelebration', 'Full celebration (verified only)'], ['moderateRecognition', 'Moderate recognition (estimated)'],
             ['unrealizedGlow', 'Unrealized small glow'], ['sound', 'Sound']] as const).map(([key, label]) => (
            <button key={key} className={chip(settings.celebration[key])}
              onClick={() => setSettings({ ...settings, celebration: { ...settings.celebration, [key]: !settings.celebration[key] } })}>
              {label}: {settings.celebration[key] ? 'on' : 'off'}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2">
          <span className="text-[#B8B8B8]">STAR Daily Report time</span>
          <input type="time" value={settings.dailyReportTime} aria-label="STAR Daily Report time"
            onChange={(e) => setSettings({ ...settings, dailyReportTime: e.target.value })}
            className="rounded-lg bg-[#101010] px-2 py-1 text-white border border-white/10" />
          <button className={chip(settings.dailyReportEnabled)}
            onClick={() => setSettings({ ...settings, dailyReportEnabled: !settings.dailyReportEnabled })}>
            Report {settings.dailyReportEnabled ? 'enabled' : 'disabled'}
          </button>
        </label>
      </div>

      {/* Multidimensional weighted victory — qualitative rows visible */}
      <div className="rounded-xl border border-white/10 bg-[#151515] p-4">
        <h3 className="text-sm font-semibold">Multidimensional Victory</h3>
        <p className="text-[#B8B8B8]">{weighted.note}</p>
        {weighted.rows.map((r) => (
          <div key={r.area} className="mt-1 flex justify-between gap-2">
            <span>{r.label} ({r.weightPct}%) — {r.qualitative}</span>
            <span>{r.pctChange === null ? 'UNKNOWN' : `${r.pctChange.toFixed(2)}%`} · {r.reality}</span>
          </div>
        ))}
      </div>

      {/* Transparency + STAR audit checklist before any win */}
      {card ? (
        <div className="rounded-xl border border-white/10 bg-[#151515] p-4">
          <h3 className="text-sm font-semibold">Transparency Card</h3>
          <p>{card.plainLanguage}</p>
          <p className="text-[#B8B8B8]">Provenance: {card.provenance} · Period: {card.periodLabel}</p>
          <h4 className="mt-2 font-semibold">STAR Audit Checklist (all must PASS before a win)</h4>
          {audit.map((a) => (
            <div key={a.id} className="mt-1 flex justify-between gap-2">
              <span>{a.label}</span><span>{a.status} — {a.detail}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[#B8B8B8]">Transparency card + STAR audit checklist appear with the first recorded gain; until then there is nothing to audit and no win to declare.</p>
      )}

      {/* 9PM STAR Daily Report */}
      <div className="rounded-xl border border-white/10 bg-[#151515] p-4">
        <div className="flex flex-wrap justify-between gap-2">
          <h3 className="text-sm font-semibold">STAR Daily Report — {report.reportTime}</h3>
          <span className="font-bold">{report.confidenceLabel}</span>
        </div>
        {report.sections.map((s) => (
          <div key={s.id} className="mt-1 flex justify-between gap-2">
            <span>{s.label}: {s.summary}</span><span>{s.reality}</span>
          </div>
        ))}
        <p className="mt-2 text-[#B8B8B8]">{report.starLine} Celebration permitted: {report.celebrationPermitted}.</p>
      </div>

      {/* Green Victory Badges — canonical Tribe, never ranked */}
      <div className="rounded-xl border border-white/10 bg-[#151515] p-4">
        <h3 className="text-sm font-semibold">Green Victory Badges (never ranked)</h3>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {badges.map((b) => (
            <span key={b.tribeId} title={b.reason}
              className={`rounded-full px-2 py-0.5 ${b.state === 'EARNED' ? 'bg-[#32D74B] text-black font-semibold' : 'bg-[#202020] text-[#B8B8B8]'}`}>
              {b.displayName}: {b.state}
            </span>
          ))}
        </div>
        <p className="mt-1 text-[#B8B8B8]">Earned only on verified equal-period improvement, shown in canonical order, never ranked against each other.</p>
      </div>

      <div className="text-[#B8B8B8]">
        {STAR_VICTORY_INTENTS.map((i) => <p key={i.id}>“{i.phrase}” — {i.action}</p>)}
      </div>
    </div>
  );
};

/* Settings: Daniel chooses trading risk + indicators
 * (owner Dec 24 2026: toggle buttons to choose different
 * risks and indicators from the inventory box).
 *
 * Plain truth, shown on the panel itself: choosing a
 * risk profile or turning an indicator on does NOT
 * enable trading. Execution stays LOCKED/GATED, Daniel
 * confirms first, and no indicator or profile promises
 * profit — there is no 100% profit. Local pref only;
 * integration mounts this panel later. */
import React, { useState } from 'react';
import {
  INDICATOR_CATALOG,
  RISK_GUARDS,
  RISK_PROFILES,
  TIMEFRAME_RELEVANCE_NOTE,
  groupedIndicators,
  loadTradingRiskSettings,
  saveTradingRiskSettings,
  tradingRiskNowLine,
  withGuardToggle,
  withIndicatorToggle,
  withRiskProfile,
  type IndicatorId,
  type RiskGuardId,
  type RiskProfileId,
  type TradingRiskSettings,
} from '../../trading-risk-settings';
import { TRADING_RISKS } from '../../trading-risk-inventory';

const btn = (active: boolean) =>
  `min-h-[56px] rounded-lg border px-3 py-2 text-left font-mono ` +
  `text-sm font-bold text-white ${
    active
      ? 'border-[#00B7FF] bg-[#00B7FF]/15'
      : 'border-white/20 bg-white/5'}`;

export const TradingRiskSettingsPanel: React.FC = () => {
  const [settings, setSettings] =
    useState<TradingRiskSettings>(loadTradingRiskSettings);

  const pickProfile = (id: RiskProfileId) =>
    setSettings(saveTradingRiskSettings(withRiskProfile(settings, id)));
  const tapGuard = (id: RiskGuardId) =>
    setSettings(saveTradingRiskSettings(withGuardToggle(settings, id)));
  const tapIndicator = (id: IndicatorId) =>
    setSettings(saveTradingRiskSettings(withIndicatorToggle(settings, id)));

  return (
    <section
      aria-label="Trading risk and indicators: choose a risk profile, safety guards, and chart indicators"
      className="mb-4 rounded-xl border border-[#00B7FF]/50 bg-[#050505] p-4"
    >
      <h3 className="font-mono text-xs font-bold tracking-widest text-white">
        TRADING RISK + INDICATORS
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">
        Pick how careful the bots prepare, which safety guards stay on,
        and which chart indicators you want to see. Saved on this device.
      </p>
      <p aria-live="polite" className="mt-2 font-mono text-xs font-bold text-[#00B7FF]">
        {tradingRiskNowLine(settings)}
      </p>
      <p className="mt-2 rounded-lg border border-[#FFB700]/50 bg-[#FFB700]/10 px-3 py-2 text-xs leading-relaxed text-white">
        Honest: choosing a risk or an indicator does NOT enable trading.
        Execution is LOCKED/GATED, Daniel confirms first, and nothing
        here promises profit — there is no 100% profit.
      </p>

      <p className="mt-4 font-mono text-[10px] font-bold tracking-widest text-[#B8B8B8]">
        RISK PROFILE — TAP ONE
      </p>
      <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2"
        role="group" aria-label="Risk profiles">
        {RISK_PROFILES.map((p) => {
          const active = settings.profile === p.id;
          return (
            <button key={p.id} type="button" aria-pressed={active}
              onClick={() => pickProfile(p.id)} className={btn(active)}>
              {active ? '✓ ' : ''}{p.label}
              <span className="mt-1 block font-sans text-xs font-normal leading-relaxed text-[#B8B8B8]">
                {p.plain}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-4 font-mono text-[10px] font-bold tracking-widest text-[#B8B8B8]">
        SAFETY GUARDS — TAP TO TURN ON OR OFF
      </p>
      <div className="mt-1 grid grid-cols-1 gap-2"
        role="group" aria-label="Safety guards">
        {RISK_GUARDS.map((g) => {
          const on = settings.guards[g.id];
          return (
            <button key={g.id} type="button" aria-pressed={on}
              aria-disabled={g.mandatory || undefined}
              onClick={() => tapGuard(g.id)} className={btn(on)}>
              {on ? '✓ ON' : '○ OFF'} — {g.label}
              {g.mandatory ? ' (always on)' : ''}
              <span className="mt-1 block font-sans text-xs font-normal leading-relaxed text-[#B8B8B8]">
                {g.plain}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">
        Tapping a guard makes your profile CUSTOM. Stop-loss and
        “Daniel confirms first” always stay on.
      </p>

      <p className="mt-4 font-mono text-[10px] font-bold tracking-widest text-[#B8B8B8]">
        INDICATORS — TAP TO SHOW OR HIDE ({INDICATOR_CATALOG.length} IN THE BOX)
      </p>
      {groupedIndicators().map(({ group, items }) => (
        <div key={group} className="mt-2">
          <p className="font-mono text-[10px] font-bold tracking-widest text-[#B8B8B8]">
            {group.toUpperCase()} ({items.length})
          </p>
          <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2"
            role="group" aria-label={`${group} indicators`}>
            {items.map((i) => {
              const on = settings.indicators[i.id];
              return (
                <button key={i.id} type="button" aria-pressed={on}
                  onClick={() => tapIndicator(i.id)} className={btn(on)}>
                  {on ? '✓ ON' : '○ OFF'} — {i.label}
                  <span className="mt-1 block font-sans text-xs font-normal leading-relaxed text-[#B8B8B8]">
                    {i.plain} {i.timeframeNote}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <details className="mt-4">
        <summary className="min-h-[56px] cursor-pointer rounded-lg border border-white/20 bg-white/5 px-3 py-2 font-mono text-sm font-bold text-white">
          RISK INVENTORY BOX — ALL {TRADING_RISKS.length} RISKS (TAP TO OPEN)
        </summary>
        <div className="mt-2 grid grid-cols-1 gap-2">
          {TRADING_RISKS.map((r) => (
            <div key={r.id} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
              <p className="font-mono text-xs font-bold text-white">
                {r.plainName} · {r.category} · {r.severity}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">
                {r.whatItIs} Guard: {r.defaultGuard}
              </p>
            </div>
          ))}
        </div>
      </details>

      <p className="mt-3 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        {TIMEFRAME_RELEVANCE_NOTE} Indicators are reading tools, not
        promises: they can all agree and still be wrong. Observe and
        prepare only — this panel never buys or sells.
      </p>
    </section>
  );
};

/* Settings: Daniel chooses the chart timeframe (owner
 * Dec 24 2026). AUTO: bots pick per asset/device — seconds
 * scan, minutes confirm, hours trend, days/months context,
 * never below 1 minute without a live tick feed, slower on
 * a weak device or a low-liquidity asset. MANUAL: tap one
 * timeframe and it sticks; the pick stays saved under AUTO.
 * Observe only: this changes what the chart shows, never
 * canonical data or execution (DISABLED), and no timeframe
 * promises profit. Honest limit: under 1 minute needs a
 * live tick feed, which is NOT_CONNECTED yet. */
import React, { useState } from 'react';
import {
  TIMEFRAME_AUTO_RULES,
  autoPickTimeframe,
  groupedTimeframes,
  isSubMinuteTimeframe,
  loadTimeframeSettings,
  saveTimeframeSettings,
  withAutoTimeframe,
  withManualTimeframe,
  type DeviceStrength,
  type TimeframeId,
  type TimeframeSettings,
} from '../../timeframe-settings';
import { getTimeframe } from '../../timeframe-selector';
import { pickGraphics, readDeviceCaps } from '../../appearance-modes';

function deviceStrength(): DeviceStrength {
  const tier = pickGraphics(readDeviceCaps()).tier;
  return tier === 'LOW' ? 'WEAK' : tier === 'MEDIUM' ? 'OK' : 'STRONG';
}

export const TimeframeSettingsPanel: React.FC = () => {
  const [settings, setSettings] =
    useState<TimeframeSettings>(loadTimeframeSettings);
  const device = deviceStrength();
  // Liquidity is per-asset and UNKNOWN here, so AUTO stays
  // careful; tick feed is NOT_CONNECTED, floor stays 1m.
  const auto = autoPickTimeframe({ role: 'CONFIRM', device, liquidity: null });
  const manualLabel =
    getTimeframe(settings.manualId)?.label ?? settings.manualId;

  const pickAuto = () =>
    setSettings(saveTimeframeSettings(withAutoTimeframe(settings)));
  const pickManual = (id: TimeframeId) =>
    setSettings(saveTimeframeSettings(withManualTimeframe(settings, id)));

  return (
    <section
      aria-label="Chart timeframe: let bots pick automatically, or tap one timeframe yourself"
      className="mb-4 rounded-xl border border-[#00B7FF]/50 bg-[#050505] p-4"
    >
      <h3 className="font-mono text-xs font-bold tracking-widest text-white">
        CHART TIMEFRAME
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">
        How much time each chart bar covers. AUTO lets the bots pick for each
        asset and this device. Or tap one timeframe yourself — your pick
        sticks and saves on this device.
      </p>
      <p aria-live="polite" className="mt-2 font-mono text-xs font-bold text-[#00B7FF]">
        {settings.mode === 'AUTO'
          ? `NOW: AUTO — bots pick per asset + device (confirm layer here: ${auto.label})`
          : `NOW: ${manualLabel} — your pick`}
      </p>

      <button type="button" aria-pressed={settings.mode === 'AUTO'}
        onClick={pickAuto}
        className={`mt-3 min-h-[56px] w-full rounded-lg border px-3 py-2 font-mono text-sm font-bold text-white ${
          settings.mode === 'AUTO'
            ? 'border-[#00B7FF] bg-[#00B7FF]/15'
            : 'border-white/20 bg-white/5'}`}>
        {settings.mode === 'AUTO' ? '✓ ' : ''}AUTO — BOTS PICK PER ASSET + DEVICE
      </button>
      <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#B8B8B8]">
        {Object.values(TIMEFRAME_AUTO_RULES).map((r) => (
          <li key={r.role}>{r.plain}</li>
        ))}
        <li>
          Weak device or low-liquidity asset: bots slow down on purpose.
          {settings.mode === 'AUTO' ? ` ${auto.reason}` : ''}
        </li>
      </ul>

      {groupedTimeframes().map(({ group, items }) => (
        <div key={group} className="mt-3">
          <p className="font-mono text-[10px] font-bold tracking-widest text-[#B8B8B8]">
            {group.toUpperCase()}
          </p>
          <div className="mt-1 grid grid-cols-3 gap-2 sm:grid-cols-4"
            role="group" aria-label={`${group} timeframes`}>
            {items.map((t) => {
              const active =
                settings.mode === 'MANUAL' && settings.manualId === t.id;
              return (
                <button key={t.id} type="button" aria-pressed={active}
                  onClick={() => pickManual(t.id as TimeframeId)}
                  className={`min-h-[56px] rounded-lg border px-2 py-2 font-mono text-sm font-bold text-white ${
                    active
                      ? 'border-[#00B7FF] bg-[#00B7FF]/15'
                      : 'border-white/20 bg-white/5'}`}>
                  {active ? '✓ ' : ''}{t.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <p className="mt-3 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        Honest: under 1 minute needs a live tick feed — NOT_CONNECTED yet,
        so AUTO never picks under 1 minute
        {settings.mode === 'MANUAL' && isSubMinuteTimeframe(settings.manualId)
          ? ', and your under-1-minute pick is saved but cannot show real tick data until that feed connects'
          : ''}
        . Observe only: timeframe changes the chart view, never buys or
        sells, and no timeframe promises profit.
      </p>
    </section>
  );
};

/* PocketChartChrome — Pocket Option-style chart chrome for MTI6
 * (lane C, 2026-12-24): asset tabs on top, chart-type selector,
 * indicator chips, timeframe label. Props-driven only: this strip
 * owns no data and fetches nothing.
 *
 * Truth rules (Daniel): payout is NO_DATA — no payout figure is
 * ever invented here. Only the Line chart is live; Candles, Area
 * and Bars are NOT_CONNECTED and disabled until a real feed backs
 * them. Execution is GATED: picking an asset, chart type or
 * indicator only changes what the chart shows — it never places,
 * signs or submits a trade.
 *
 * Vision-impaired first: every tap target is at least 56px tall
 * and wide, labels are large and plain. */

import React from 'react';
import { MTI6_COLORS } from '../tokens';

export type PocketChartType = 'line' | 'candles' | 'area' | 'bars';

export interface PocketIndicator {
  id: string;
  label: string;
  on: boolean;
}

export interface PocketChartChromeProps {
  /** Asset symbols for the top tabs, e.g. ['BTC/USD', 'ETH/USD']. */
  assets: readonly string[];
  selectedAsset: string;
  onSelectAsset: (symbol: string) => void;
  /** Only 'line' is live; the rest render NOT_CONNECTED/disabled. */
  chartType?: PocketChartType;
  onChartTypeChange?: (type: PocketChartType) => void;
  indicators: readonly PocketIndicator[];
  onToggleIndicator: (id: string) => void;
  /** Plain timeframe label from the parent, e.g. '1 minute'. */
  timeframeLabel: string;
}

export const PAYOUT_NO_DATA_LABEL = 'Payout: NO_DATA';
export const CHART_NOT_CONNECTED_LABEL = 'NOT_CONNECTED';
export const POCKET_CHROME_EXECUTION_NOTE =
  'Look only — execution is GATED. Tapping here never places a trade.';

const CHART_TYPES: ReadonlyArray<{
  id: PocketChartType;
  label: string;
  live: boolean;
}> = [
  { id: 'line', label: 'Line', live: true },
  { id: 'candles', label: 'Candles', live: false },
  { id: 'area', label: 'Area', live: false },
  { id: 'bars', label: 'Bars', live: false },
];

const TAP =
  'min-h-[56px] min-w-[56px] shrink-0 rounded-2xl border px-4 py-2 ' +
  'focus:outline-none focus-visible:ring-4 focus-visible:ring-[#00B7FF]';

export const PocketChartChrome: React.FC<PocketChartChromeProps> = ({
  assets,
  selectedAsset,
  onSelectAsset,
  chartType = 'line',
  onChartTypeChange,
  indicators,
  onToggleIndicator,
  timeframeLabel,
}) => (
  <div
    role="group"
    aria-label="Chart controls"
    data-pocket-chart-chrome="observe-only"
    className="rounded-2xl border border-white/10 bg-[#151515] p-3"
  >
    {/* Top asset tabs + honest payout (NO_DATA, never a made-up figure) */}
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-base font-bold text-white">Asset</span>
      <span
        role="status"
        className="rounded-full border border-white/20 px-3 py-1 text-sm font-bold text-[#B8B8B8]"
      >
        {PAYOUT_NO_DATA_LABEL}
      </span>
    </div>
    <div
      role="tablist"
      aria-label="Assets"
      className="mt-2 flex gap-2 overflow-x-auto pb-1"
    >
      {assets.map((symbol) => {
        const selected = symbol === selectedAsset;
        return (
          <button
            key={symbol}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-label={`Asset ${symbol}${selected ? ', selected' : ''}`}
            data-asset-symbol={symbol}
            onClick={() => onSelectAsset(symbol)}
            className={`${TAP} text-lg font-bold ${
              selected
                ? 'border-[#8B5CFF] bg-[#8B5CFF]/20 text-white'
                : 'border-white/15 bg-[#151515] text-[#B8B8B8]'
            }`}
            style={selected ? { borderColor: MTI6_COLORS.accentViolet } : undefined}
          >
            {selected ? '✓ ' : ''}
            {symbol}
          </button>
        );
      })}
      {assets.length === 0 ? (
        <p className="text-base font-semibold text-[#B8B8B8]">
          No assets to show — NO_DATA, not zero.
        </p>
      ) : null}
    </div>

    {/* Chart type: Line is live; the rest are honestly not connected */}
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
      <span className="text-base font-bold text-white">Chart type</span>
      <span role="status" aria-live="polite" className="text-base font-semibold text-[#00B7FF]">
        Timeframe: {timeframeLabel}
      </span>
    </div>
    <div role="group" aria-label="Chart type" className="mt-2 flex gap-2 overflow-x-auto pb-1">
      {CHART_TYPES.map((type) => {
        const selected = type.live && chartType === type.id;
        return (
          <button
            key={type.id}
            type="button"
            disabled={!type.live}
            aria-pressed={selected}
            aria-label={
              type.live
                ? `Chart type ${type.label}${selected ? ', selected' : ''}`
                : `Chart type ${type.label}, ${CHART_NOT_CONNECTED_LABEL}, not available yet`
            }
            data-chart-type={type.id}
            data-chart-type-state={type.live ? 'LIVE' : CHART_NOT_CONNECTED_LABEL}
            onClick={type.live ? () => onChartTypeChange?.(type.id) : undefined}
            className={`${TAP} flex flex-col items-center justify-center gap-0.5 ${
              selected
                ? 'border-[#00B7FF] bg-[#00B7FF]/20 text-white'
                : 'border-white/15 bg-[#151515] text-[#B8B8B8]'
            } ${type.live ? '' : 'cursor-not-allowed opacity-60'}`}
          >
            <span className="text-lg font-bold leading-tight">
              {selected ? '✓ ' : ''}
              {type.label}
            </span>
            {!type.live ? (
              <span className="text-[11px] font-bold leading-tight">
                {CHART_NOT_CONNECTED_LABEL}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>

    {/* Indicator chips: names and on/off come from props */}
    <div className="mt-3 text-base font-bold text-white">Indicators</div>
    <div role="group" aria-label="Indicators" className="mt-2 flex gap-2 overflow-x-auto pb-1">
      {indicators.map((indicator) => (
        <button
          key={indicator.id}
          type="button"
          aria-pressed={indicator.on}
          aria-label={`Indicator ${indicator.label}, ${indicator.on ? 'on' : 'off'}`}
          data-indicator-id={indicator.id}
          data-indicator-state={indicator.on ? 'ON' : 'OFF'}
          onClick={() => onToggleIndicator(indicator.id)}
          className={`${TAP} text-base font-bold ${
            indicator.on
              ? 'border-[#00B7FF] bg-[#00B7FF]/20 text-white'
              : 'border-white/15 bg-[#151515] text-[#B8B8B8]'
          }`}
        >
          {indicator.on ? '✓ ' : ''}
          {indicator.label}: {indicator.on ? 'On' : 'Off'}
        </button>
      ))}
      {indicators.length === 0 ? (
        <p className="text-base font-semibold text-[#B8B8B8]">
          No indicators to show — NO_DATA, not zero.
        </p>
      ) : null}
    </div>

    <p className="mt-3 border-t border-white/10 pt-2 text-sm font-semibold text-[#B8B8B8]">
      {POCKET_CHROME_EXECUTION_NOTE}
    </p>
  </div>
);

export default PocketChartChrome;

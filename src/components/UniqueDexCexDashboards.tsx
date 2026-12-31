/* Unique DEX/CEX dashboards (Daniel Dec 31): one unique screen
 * per trade way in trading / Pocket-Options style — circle-icon
 * selector rail, big price, up/down pads, expiry chips where
 * they fit. Design surface only: every figure slot renders
 * NO_DATA until its existing governed feed is wired into it;
 * nothing is invented, PREPARED/paper only, execution DISABLED.
 * Colour law: accent is identity, violet selected, green profits
 * only (not used here), red confirmed-active only (not used),
 * amber watch/paper, absence never green. */
import React, { useState } from 'react';
import { UNIQUE_DEX_CEX_DASHBOARDS, type UniqueDashboard } from '../unique-dex-cex-dashboards-20261231';
import { CircleSelectorRow } from './CircleIconSelector';

const CHART_GLYPH: Record<UniqueDashboard['chart'], string> = {
  candles: '▂▅▃▇▅', line: '╱╲╱▔', depth: '▇▅▃▁▃▅▇', tape: '≡≡≡',
  bars: '▂▄▆█', gauge: '◐', spread: '⇤⇥', heatmap: '▦▦▦',
  ladder: '☰', countdown: '◷', equity: '╱▔╱', shield: '⛨',
  bell: '🔔', headline: '📰', wallet: '👛',
};

const Screen: React.FC<{ d: UniqueDashboard }> = ({ d }) => (
  <section aria-label={d.title} data-unique-dashboard={d.id}
    style={{ border: `1px solid ${d.accent}55`, borderRadius: 16, background: '#0A0A0A', padding: 16 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
      <div>
        <div style={{ color: d.accent, fontFamily: 'monospace', fontSize: 11 }}>{d.group} · {d.mode} · {d.readiness}</div>
        <h3 style={{ color: '#FFFFFF', margin: '4px 0', fontSize: 20 }}>{d.title}</h3>
        <div style={{ color: '#B8B8B8', fontSize: 12 }}>{d.layout}</div>
      </div>
      <div aria-hidden="true" style={{ color: d.accent, fontSize: 28 }}>{CHART_GLYPH[d.chart]}</div>
    </div>

    {d.bigPrice ? (
      <div style={{ marginTop: 14 }}>
        <div style={{ color: '#B8B8B8', fontSize: 11, fontFamily: 'monospace' }}>PRICE</div>
        <div style={{ color: '#FFFFFF', fontSize: 36, fontWeight: 800 }}>NO_DATA</div>
        <div style={{ color: '#FFB020', fontSize: 12 }}>{d.emptyState}</div>
      </div>
    ) : (
      <p style={{ color: '#FFB020', fontSize: 12, marginTop: 14 }}>{d.emptyState}</p>
    )}

    {d.expiryChips.length ? (
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }} aria-label="Expiry">
        {d.expiryChips.map((c) => (
          <span key={c} style={{ border: `1px solid ${d.accent}`, color: '#FFFFFF', borderRadius: 999, padding: '6px 12px', fontSize: 12 }}>{c}</span>
        ))}
      </div>
    ) : null}

    {d.upDown ? (
      <div style={{ display: 'flex', gap: 12, marginTop: 14 }}>
        {['UP', 'DOWN'].map((side) => (
          <button key={side} type="button" disabled aria-disabled="true"
            style={{ flex: 1, minHeight: 52, borderRadius: 12, border: `1px solid ${d.accent}`,
              background: '#151515', color: '#B8B8B8', fontWeight: 800, cursor: 'not-allowed' }}>
            {side} · {d.mode}
          </button>
        ))}
      </div>
    ) : null}

    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
      {d.controls.map((c) => (
        <span key={c} style={{ background: '#151515', border: '1px solid rgba(255,255,255,.15)',
          color: '#FFFFFF', borderRadius: 999, padding: '6px 12px', fontSize: 12 }}>{c}</span>
      ))}
    </div>

    <p style={{ color: '#B8B8B8', fontSize: 12, lineHeight: 1.5, marginTop: 14 }}>
      Feed: {d.feed}. {d.truth} Execution DISABLED — Daniel approves and signs himself.
    </p>
  </section>
);

export const UniqueDexCexDashboards: React.FC = () => {
  const [sel, setSel] = useState(UNIQUE_DEX_CEX_DASHBOARDS[0].id);
  const active = UNIQUE_DEX_CEX_DASHBOARDS.find((d) => d.id === sel) ?? UNIQUE_DEX_CEX_DASHBOARDS[0];
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <div style={{ color: '#00B7FF', fontFamily: 'monospace', fontSize: 12 }}>
          UNIQUE DEX/CEX DASHBOARDS — ONE SCREEN PER TRADE WAY
        </div>
        <p style={{ color: '#B8B8B8', fontSize: 12, lineHeight: 1.5 }}>
          Each way gets its own layout, accent, chart and controls in trading style.
          Figures render NO_DATA until the named governed feed is wired in — nothing invented.
        </p>
      </div>
      <div role="listbox" aria-label="Trade way screens">
        {UNIQUE_DEX_CEX_DASHBOARDS.map((d) => (
          <CircleSelectorRow key={d.id} name={d.title} symbol={d.group}
            subtitle={`${d.layout} · ${d.mode}`}
            meta={d.readiness} selected={d.id === sel}
            onSelect={() => setSel(d.id)} ariaLabel={d.title} />
        ))}
      </div>
      <Screen d={active} />
    </div>
  );
};

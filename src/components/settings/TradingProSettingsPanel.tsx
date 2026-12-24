import React, { useState } from 'react';
import { ORDER_BOOK_VENUE_FEED } from '../../trading-orderbook';
import { ALERT_KIND_CATALOG, JOURNAL_STAGES } from '../../trading-alerts-journal';
import {
  PRO_PANEL_CATEGORIES, TRADING_SCREEN_PRO_PANELS, defaultPanelToggles,
} from '../../trading-screen-pro';

/** Order book/depth + alerts + journal + manual/pro panels. Observe/prepare
 *  only; venue feed NOT_CONNECTED (no fake levels); execution gated. */
export const TradingProSettingsPanel: React.FC = () => {
  const [toggles, setToggles] = useState<Record<string, boolean>>(defaultPanelToggles);
  const on = TRADING_SCREEN_PRO_PANELS.filter((p) => toggles[p.id]).length;
  return (
    <section aria-label="Trading pro panels" className="mt-6 space-y-4">
      <h3 className="text-base font-semibold">ORDER BOOK · ALERTS · JOURNAL · PRO PANELS</h3>
      <p role="status" className="text-sm text-[#B8B8B8]">
        NOW: order book {ORDER_BOOK_VENUE_FEED.status} — NO DATA, no fake levels ·{' '}
        {ALERT_KIND_CATALOG.length} alert kinds (measured only) · journal{' '}
        {JOURNAL_STAGES.join('/')} · {on}/{TRADING_SCREEN_PRO_PANELS.length} pro panels ON ·
        trading LOCKED, observe/prepare only, no profit guarantee.
      </p>
      {PRO_PANEL_CATEGORIES.map((cat) => (
        <div key={cat}>
          <h4 className="text-sm font-semibold">{cat.replace(/_/g, ' ')}</h4>
          <div className="mt-2 grid gap-2">
            {TRADING_SCREEN_PRO_PANELS.filter((p) => p.category === cat).map((p) => (
              <button key={p.id} type="button" aria-pressed={!!toggles[p.id]}
                onClick={() => setToggles((t) => ({ ...t, [p.id]: !t[p.id] }))}
                className="min-h-[56px] rounded-xl border border-white/10 bg-[#151515] p-3 text-left">
                <span className="text-sm font-semibold">{toggles[p.id] ? '✓ ' : ''}{p.name}</span>
                <span className="block text-xs text-[#B8B8B8]">
                  {p.beginnerPlain} · {p.level} · {p.dataState}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
};

/* Payment / Money / Wallet stack summary — Settings Roadmap.
 * Presentation only, derived from built records. Everything
 * DESIGN_ONLY / NOT_CONNECTED, balances NO_DATA, execution
 * DISABLED; live activation needs PAY-12 Daniel approval. */
import React, { useState } from 'react';
import { paymentMoneyWalletSummary } from '../../payment-money-wallet-summary';
import { Badge, ScrollSelector } from '../../screens/shared';

export const PaymentMoneyWalletSummaryPanel: React.FC = () => {
  const summary = paymentMoneyWalletSummary();
  const [rowId, setRowId] = useState(summary.rows[0].id);
  const row = summary.rows.find((r) => r.id === rowId) ?? summary.rows[0];

  return (
    <div className="mti6-clean-card space-y-3 p-4">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold">Payment · Money · Wallet Stack</h3>
        <p className="mt-1 text-xs text-[#B8B8B8]">
          Built records, honestly not connected: balances {summary.balances}, no
          account accessed, no funds moved, execution {summary.execution}. Tap a
          selector item to zoom its summary.
        </p>
      </div>
      <ScrollSelector
        label="Payment money wallet summary"
        options={summary.rows.map((r) => ({
          id: r.id,
          label: r.label,
          badge: r.state,
        }))}
        activeId={rowId}
        onSelect={setRowId}
      />
      <div className="rounded-xl border border-white/10 bg-[#151515]/70 p-3">
        <p className="break-words text-xs font-semibold">{row.label}</p>
        <p className="mt-1 break-words text-[11px] leading-relaxed text-[#B8B8B8]">
          {row.detail}
        </p>
        <p className="mt-2 flex flex-wrap gap-1">
          <Badge>{row.state}</Badge>
          <Badge>EXECUTION {row.execution}</Badge>
          <Badge>BALANCES NO_DATA</Badge>
        </p>
      </div>
    </div>
  );
};

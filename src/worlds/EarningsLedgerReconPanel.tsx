import React, { useState } from 'react';
import { Scale } from 'lucide-react';
import {
  LEDGER_RECON_LAWS, LEDGER_RECON_SOURCES, reconcileEarningsLedgers,
} from '../earnings-ledger-recon';
import { loadMiningEarnings } from '../mining-apps';
import { loadOpportunities } from '../earnings-world';

/* Earnings ledger reconciliation (Lane 31): venture evidence
 * ledger vs mining earnings ledger reconciled BY REFERENCE —
 * one recorded-payout truth, amounts never duplicated.
 * UNKNOWN never $0; green never renders (nothing VERIFIED). */
export const EarningsLedgerReconPanel: React.FC = () => {
  const [recon] = useState(() =>
    reconcileEarningsLedgers(loadMiningEarnings(), loadOpportunities()));
  return (
    <section className="space-y-3 rounded-xl border border-[#D9A441]/25 bg-[#0A1B3D] p-4">
      <h3 className="flex min-h-[44px] flex-wrap items-center gap-2 font-mono text-sm text-[#FFD76A]">
        <Scale className="h-4 w-4 shrink-0" /> EARNINGS LEDGER RECONCILIATION
        <span className="rounded border border-[#FFB020]/40 px-1.5 py-0.5 text-[10px] text-[#FFB020]">
          {recon.payoutTruth.replace(/_/g, ' ')}
        </span>
      </h3>
      <p className="font-mono text-[11px] leading-relaxed text-[#B9D6FF]">{recon.display}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {LEDGER_RECON_SOURCES.map((s) => (
          <div key={s.id} className="rounded-lg border border-white/10 bg-black/30 p-3 space-y-1">
            <p className="font-mono text-[11px] text-white">{s.label}</p>
            <p className="font-mono text-[10px] text-[#00B7FF]">{s.role.replace(/_/g, ' ')} · {s.storeKey}</p>
            <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{s.truth}</p>
          </div>
        ))}
      </div>
      {recon.totalsByUnit.length === 0 ? (
        <p className="font-mono text-[11px] text-[#FFB020]">
          Recorded payout total: UNKNOWN — none recorded yet, never $0.
        </p>
      ) : (
        <ul className="space-y-1">
          {recon.totalsByUnit.map((t) => (
            <li key={t.unit} className="flex min-h-[44px] flex-wrap items-center gap-2 font-mono text-[11px] text-[#B9D6FF]">
              <span className="text-[#D9A441]">{t.total} {t.unit}</span>
              <span>{t.records} referenced records</span>
              <span className="rounded border border-[#FFB020]/40 px-1.5 py-0.5 text-[10px] text-[#FFB020]">UNVERIFIED</span>
            </li>
          ))}
        </ul>
      )}
      {recon.flagged > 0 && (
        <p className="font-mono text-[11px] text-[#FFB020]">
          {recon.flagged} referenced records flagged (duplicate suspect / orphan / closed-app / unit variant) — owner review, never silently merged.
        </p>
      )}
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        Venture revenue: UNKNOWN across {recon.ventureRevenue.length} ventures until a real payout is recorded.
      </p>
      <ul className="space-y-1">
        {LEDGER_RECON_LAWS.map((law) => (
          <li key={law} className="font-mono text-[10px] leading-relaxed text-[#8FA8C8]">· {law}</li>
        ))}
      </ul>
    </section>
  );
};

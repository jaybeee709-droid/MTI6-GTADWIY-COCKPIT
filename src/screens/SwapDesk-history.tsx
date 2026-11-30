/* Swap Desk panel — history section (split from SwapDeskPanel.tsx, Tier A 2026-11-30).
 *
 * SwapDesk-history.tsx — SwapDeskHistory: the prepared-swaps list
 * (approve / SIGN HANDOFF per swap) and the sign-handoff box.
 */
import React from 'react';
import { quoteFreshness, type PreparedSwap } from '../swap-desk';
import { btn, micro } from './SwapDesk-watch';

export const SwapDeskHistory: React.FC<{
  swaps: PreparedSwap[];
  handoffBusy: string | null;
  handoffBox: { swap: PreparedSwap; link: string } | null;
  onApprove: (id: string) => void;
  onHandoff: (id: string) => void;
}> = ({ swaps, handoffBusy, handoffBox, onApprove, onHandoff }) => {
  return (
    <>
      {/* Prepared swaps */}
      <div className="space-y-1.5">
        <div className={micro}>PREPARED SWAPS ({swaps.length})</div>
        {swaps.length === 0 ? (
          <p className="text-[11px] text-[#B8B8B8]">None prepared yet. A prepared swap is an intent record with the quote observed at preparation — not a trade.</p>
        ) : (
          swaps.slice(0, 8).map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/10 px-2 py-1.5">
              <span className="font-mono text-[11px] text-[#E8EAF0]">
                {s.fromAmount} {s.fromSymbol} → ~{s.toAmount} {s.toSymbol}
                <span className="text-[#8A93A3]"> · {s.network.toUpperCase()} · {s.quoteSource ?? '—'} · {s.state}{s.state === 'PREPARED' ? ` · QUOTE ${quoteFreshness(s)}` : ''}{s.candidateAsset ? ` · FROM RADAR ${s.candidateAsset}` : ''}</span>
              </span>
              {s.state === 'PREPARED' && (
                <button type="button" className={btn} onClick={() => onApprove(s.id)}>
                  APPROVE
                </button>
              )}
              {s.state === 'OWNER_APPROVED' && (
                <button type="button" className={btn} onClick={() => onHandoff(s.id)} disabled={handoffBusy === s.id}>
                  {handoffBusy === s.id ? 'CHECKING…' : 'SIGN HANDOFF'}
                </button>
              )}
              {s.state === 'HANDED_OFF' && (
                <span className={micro}>→ {s.handoffVenue ?? 'VENUE'} · AWAITING YOUR SIGNATURE THERE</span>
              )}
            </div>
          ))
        )}
        {handoffBox && (
          <div className="space-y-1.5 rounded-md border border-white/15 bg-black/30 px-2 py-2">
            <div className={micro}>SIGN IN YOUR WALLET — {handoffBox.swap.fromAmount} {handoffBox.swap.fromSymbol} → ~{handoffBox.swap.toAmount} {handoffBox.swap.toSymbol}</div>
            <a
              href={handoffBox.link}
              target="_blank"
              rel="noreferrer"
              className="inline-block rounded-md border border-white/20 bg-white/10 px-3 py-1.5 font-mono text-[11px] text-[#E8EAF0]"
            >
              OPEN IN UNISWAP TO SIGN
            </a>
            <p className="text-[11px] leading-relaxed text-[#B8B8B8]">
              The venue opens with your exact pair and amount. Its own quote rules there — compare it with the desk's fresh
              quote above before you sign, and sign only if it matches your intent. MTI6 never sees your key and cannot
              sign or send anything.
              {handoffBox.swap.safety
                ? ` Security gate: Honeypot.is on ${handoffBox.swap.toSymbol} — honeypot: ${handoffBox.swap.safety.toIsHoneypot === null ? 'UNMEASURED' : handoffBox.swap.safety.toIsHoneypot ? 'YES' : 'NO'}, risk: ${handoffBox.swap.safety.toRisk ?? 'unknown'}; catalogue support ${handoffBox.swap.safety.toSupport}.`
                : ''}
            </p>
          </div>
        )}
      </div>
    </>
  );
};

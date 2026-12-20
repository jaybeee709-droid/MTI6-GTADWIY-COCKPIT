// Lane 8: earning queue panel — Honeygain joined (owner-reported),
// Swagbucks next one-by-one, Kryptex last. NO_DATA balances.
import { EARNING_QUEUE, earningQueueSummary } from '../earning-queue';

export function EarningQueuePanel() {
  const s = earningQueueSummary();
  return (
    <section role="region" aria-label="Earning queue one by one"
      className="rounded-xl border border-[#00B7FF]/40 bg-[#0B1226] p-3">
      <h3 className="text-base font-black">🎯 Earning Queue — one by one</h3>
      <p className="font-mono text-[11px] text-[#FFB020]">
        Honeygain JOINED (owner-reported) · next: Swagbucks · Kryptex LAST ·
        balance/payout NO_DATA until recorded · CAN_EXECUTE=false
      </p>
      <ol className="mt-2 space-y-2">
        {EARNING_QUEUE.map((q) => (
          <li key={q.id} className="rounded-lg border border-white/10 p-2">
            <p className="font-bold">{q.order}. {q.title}</p>
            <p className="font-mono text-[11px] text-[#B8B8B8]">
              {q.state} · balance {q.balance} · payout {q.payout} · {q.walkthrough}
            </p>
            <p className="text-sm text-[#B8B8B8]">{q.nextAction}</p>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-sm text-[#B8B8B8]">{s.note} Bots never join, install, or mine — owner joins himself.</p>
    </section>
  );
}

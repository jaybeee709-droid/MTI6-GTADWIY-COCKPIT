/* Earnings Ventures Depth (Lane 18, Dec 15 2026): Honeygain-first
 * playbook surface, payout-mode picker prep, quest chain
 * recorded-only, evidence recording depth. Owner joins himself,
 * one by one; bots never sign up or submit evidence. No fake
 * balances: recorded payouts NO_DATA until a verified payout is
 * owner-recorded; UNKNOWN never $0; green only verified payout.
 * Colour law via earnings-design; 44px; 360px-safe wrapping. */
import React, { useState } from 'react';
import {
  PAYOUT_MODE_OPTIONS, PAYOUT_PICKER_COPY, PLAYBOOK_NEVER_LIST,
  VENTURES_DEPTH_LAWS, VENTURES_DEPTH_PROVENANCE,
  deriveHoneygainQuest, deriveLadderState, loadVentureEvidence,
  recordVentureEvidence, ventureQuestChain, venturesDepthSummary,
  type PayoutModeId, type VentureEvidenceRecord, type VentureEvidenceType,
} from '../earnings-ventures-depth';
import { EARN, EarnBadge, QuestHeader, QuestRing, cardGradient, goldTrim } from './earnings-design';

const inputCls = 'min-h-[44px] w-full rounded-lg border border-white/15 bg-[#060B1E] px-3 py-2 text-base text-white';
const btnCls = 'min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold';

export const EarningsVenturesDepthPanel: React.FC = () => {
  const [records, setRecords] = useState<VentureEvidenceRecord[]>(() => loadVentureEvidence());
  const [picked, setPicked] = useState<PayoutModeId | null>(null);
  const [msg, setMsg] = useState('');
  const [evType, setEvType] = useState<VentureEvidenceType>('BALANCE_SNAPSHOT');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [destination, setDestination] = useState('');
  const [note, setNote] = useState('');
  const [attest, setAttest] = useState(false);

  const quest = deriveHoneygainQuest(records);
  const ladder = deriveLadderState(records);
  const summary = venturesDepthSummary(records);
  const ventures = ventureQuestChain(records);

  const submit = (input: Parameters<typeof recordVentureEvidence>[0], okMsg: string) => {
    const res = recordVentureEvidence(input);
    if (res.ok) { setRecords(res.records); setMsg(okMsg); }
    else setMsg(res.errors.join(' '));
  };
  const recordStep = (type: VentureEvidenceType, noteText: string) =>
    submit({ type, subjectId: 'honeygain-bandwidth', note: noteText, attestation: true },
      'Recorded. Progress counts records — remove a record and the ring moves back. That is the point.');

  return (
    <section className="space-y-4" aria-label="Honeygain-first playbook and ventures quest depth">
      <div className="rounded-2xl border p-4" style={{ borderColor: `${EARN.cyan}55`, background: cardGradient(EARN.cyan) }}>
        <div className="mb-3 h-[2px] w-full" style={{ background: goldTrim }} />
        <QuestHeader eyebrow="TOP STRATEGY · RANK 1 OF 6 · PHONE-ONLY / NO CAPITAL / US"
          title="Honeygain first — one by one"
          right={<QuestRing done={quest.done} total={quest.total} label="HONEYGAIN QUEST" accent={EARN.gold} />} />
        <div className="mt-2 flex flex-wrap gap-1.5">
          <EarnBadge tone={quest.stage === 'PAID_VERIFIED' ? 'gold' : 'cyan'}>
            {quest.stage === 'PAID_VERIFIED' ? 'PAID ✓ VERIFIED' : quest.done === 0 ? 'QUEST OPEN' : quest.stage}
          </EarnBadge>
          <EarnBadge tone="amber">PAYOUT: VENDOR CLAIM UNTIL RECORDED</EarnBadge>
          <EarnBadge tone="silver">EFFORT: NEAR-ZERO</EarnBadge>
          {quest.payoutMode && (
            <EarnBadge tone="gold">PAYOUT MODE: {quest.payoutMode} · RECORDED {quest.payoutModeRecordedAt?.slice(0, 10)}</EarnBadge>
          )}
        </div>
        <p className="mt-2 font-mono text-xs" style={{ color: quest.verifiedPayouts.length ? EARN.goldBright : EARN.muted }}>
          {quest.recordedPayoutLabel}
        </p>
        <p className="mt-1 text-xs text-[#B8B8B8]">{summary.display}</p>

        {/* Payout-mode picker prep — decision before earning */}
        <h4 className="mt-4 text-sm font-semibold text-white">{PAYOUT_PICKER_COPY.header}</h4>
        <p className="mt-1 text-xs text-[#B8B8B8]">{PAYOUT_PICKER_COPY.body}</p>
        <div className="mt-2 space-y-2" role="radiogroup" aria-label="Honeygain payout mode">
          {PAYOUT_MODE_OPTIONS.map((o) => (
            <button key={o.id} type="button" role="radio" aria-checked={picked === o.id}
              onClick={() => setPicked(o.id)}
              className="block min-h-[44px] w-full rounded-xl border bg-[#0E1834]/80 p-3 text-left"
              style={{ borderColor: picked === o.id ? EARN.cyan : `${EARN.electric}55` }}>
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-white">{o.label}</span>
                {o.badges.map((b) => <EarnBadge key={b} tone="amber">{b}</EarnBadge>)}
                {picked === o.id && <EarnBadge tone="cyan">SELECTED</EarnBadge>}
              </span>
              <span className="mt-1 block text-xs font-semibold" style={{ color: EARN.goldBright }}>{o.minimumLabel}</span>
              <span className="mt-1 block text-xs text-[#B8B8B8]">{o.tradeoff}</span>
              <span className="mt-1 block font-mono text-[10px]" style={{ color: EARN.muted }}>{o.provenance}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 border-l-2 pl-2 text-xs text-[#B8B8B8]" style={{ borderColor: EARN.violet }}>
          <EarnBadge tone="violet">STAR</EarnBadge> {PAYOUT_PICKER_COPY.starPrep}
        </p>
        <button type="button" disabled={!picked}
          onClick={() => picked && submit(
            { type: quest.payoutMode ? 'PAYOUT_MODE_CHANGED' : 'PAYOUT_MODE_RECORDED',
              subjectId: 'honeygain-bandwidth', payoutMode: picked, attestation: true,
              note: quest.payoutMode ? PAYOUT_PICKER_COPY.switchWarning : 'Picked before earning.' },
            `Payout mode recorded: ${picked}. Join step unlocked.`)}
          className={`${btnCls} mt-2 w-full text-white disabled:opacity-40`}
          style={{ background: EARN.electric }}>
          {picked ? `Record my payout mode: ${picked === 'PAYPAL' ? 'PayPal' : 'JumpTask'}` : 'Pick a payout mode above first'}
        </button>

        {/* Quest steps — recorded-only completion */}
        <ol className="mt-4 space-y-2">
          {quest.steps.map(({ step, done, recordedAt, locked }, i) => (
            <li key={step.id} className="rounded-xl border border-[#2E7CF6]/20 bg-[#0E1834]/80 p-3"
              style={locked ? { opacity: 0.55 } : undefined}>
              <p className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-white">
                <span style={{ color: done ? EARN.goldBright : EARN.cyan }}>{done ? '✓' : i + 1}</span>
                {step.label}
                <EarnBadge tone={done ? 'gold' : locked ? 'amber' : 'cyan'}>
                  {done ? `RECORDED ✓ ${recordedAt?.slice(0, 10)}` : locked ? step.lockNote ?? 'LOCKED' : 'QUEST OPEN'}
                </EarnBadge>
              </p>
              <p className="mt-1 text-xs text-[#B8B8B8]">{step.instruction}</p>
              {!done && !locked && step.id !== 'pick-mode' && step.id !== 'payout' && (
                <button type="button" className={`${btnCls} mt-2 border border-white/20 text-white`}
                  onClick={() => recordStep(step.completesOn, step.label)}>
                  {step.id === 'read' ? 'I read this — record it'
                    : step.id === 'join' ? 'I joined myself — record it'
                    : step.id === 'wifi' ? 'Wi-Fi only is set — record it'
                    : 'Record snapshot — amount UNKNOWN (or use evidence form below)'}
                </button>
              )}
            </li>
          ))}
        </ol>
      </div>

      {/* Evidence recording depth */}
      <form className="space-y-2 rounded-2xl border border-[#2E7CF6]/20 bg-[#0B1226] p-4"
        aria-label="Record venture evidence"
        onSubmit={(e) => {
          e.preventDefault();
          submit({
            type: evType, subjectId: 'honeygain-bandwidth',
            amount: amount.trim() === '' ? null : Number(amount),
            currency, destination: destination || null, note, attestation: attest,
          }, 'Evidence recorded. UNKNOWN stays UNKNOWN — never $0.');
        }}>
        <h4 className="text-sm font-semibold text-white">Record evidence — what you actually saw</h4>
        <p className="text-xs" style={{ color: EARN.amber }}>
          Never enter a seed phrase, private key, password, or full account number here. MTI6 never needs them.
          Bots never submit evidence.
        </p>
        <label className="block text-xs text-[#B8B8B8]">Evidence type
          <select className={inputCls} value={evType} onChange={(e) => setEvType(e.target.value as VentureEvidenceType)}>
            <option value="BALANCE_SNAPSHOT">Balance snapshot (evidence, not income)</option>
            <option value="PAYOUT_RECEIVED">Payout received</option>
            <option value="JOIN_CONFIRMED">Joined — myself</option>
            <option value="STOPPED">Stopped / problem</option>
          </select>
        </label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="block text-xs text-[#B8B8B8]">Amount (blank = UNKNOWN, never $0)
            <input className={inputCls} inputMode="decimal" value={amount}
              onChange={(e) => setAmount(e.target.value)} placeholder="UNKNOWN" />
          </label>
          <label className="block text-xs text-[#B8B8B8]">Currency / unit
            <input className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)} />
          </label>
        </div>
        <label className="block text-xs text-[#B8B8B8]">Destination kind (required for payout; kind only, no account numbers)
          <select className={inputCls} value={destination} onChange={(e) => setDestination(e.target.value)}>
            <option value="">Not applicable / not recorded</option>
            <option value="PAYPAL">PayPal</option>
            <option value="JUMPTASK">JumpTask</option>
            <option value="WALLET_I_CONTROL">Wallet I control</option>
            <option value="OTHER">Other</option>
          </select>
        </label>
        <label className="block text-xs text-[#B8B8B8]">Note — what did you actually see?
          <input className={inputCls} value={note} maxLength={280} onChange={(e) => setNote(e.target.value)} />
        </label>
        <label className="flex min-h-[44px] items-center gap-2 text-xs text-[#B8B8B8]">
          <input type="checkbox" checked={attest} onChange={(e) => setAttest(e.target.checked)}
            className="h-5 w-5 shrink-0" />
          I did this myself and this is what I saw. No bot joined or earned for me.
        </label>
        <button type="submit" disabled={!attest}
          className={`${btnCls} w-full text-white disabled:opacity-40`} style={{ background: EARN.electric }}>
          Record evidence
        </button>
        {msg && <p className="text-xs" style={{ color: EARN.goldBright }} role="status">{msg}</p>}
        {records.length > 0 && (
          <ul className="space-y-1">
            {records.slice(0, 8).map((r) => (
              <li key={r.id} className="rounded-lg border border-white/10 bg-[#0E1834]/80 px-3 py-2 font-mono text-[11px] text-[#B8B8B8]">
                {r.eventDate} · {r.type} · {r.amount === null
                  ? <span style={{ color: EARN.amber }}>UNKNOWN</span>
                  : `${r.amount} ${r.currency ?? ''}`}
                {r.destination ? ` · ${r.destination}` : ''}{r.note ? ` · ${r.note}` : ''}
              </li>
            ))}
          </ul>
        )}
      </form>

      {/* One-by-one ladder + ventures chain */}
      <div className="rounded-2xl border border-[#2E7CF6]/20 bg-[#0B1226] p-4">
        <h4 className="text-sm font-semibold text-white">Playbook ladder — one at a time</h4>
        <ol className="mt-2 space-y-1.5">
          {ladder.rungs.map(({ playbook: p, state }) => (
            <li key={p.id} className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#0E1834]/80 px-3 py-2 text-xs text-[#B8B8B8]">
              <span className="font-semibold text-white">#{p.rank} {p.title}</span>
              <EarnBadge tone={state === 'CURRENT' ? 'cyan' : state === 'JOINED_OWNER_CONFIRMED' ? 'gold' : 'amber'}>
                {state.replace(/_/g, ' ')}
              </EarnBadge>
              {p.rank === ladder.rungs.length && <EarnBadge tone="amber">EXPERIMENT LAST</EarnBadge>}
              <span>{p.oneByOneNote}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-[#B8B8B8]">Never list: {PLAYBOOK_NEVER_LIST.join(' · ')}</p>
        <h4 className="mt-4 text-sm font-semibold text-white">Ventures quest chain — recorded milestones only</h4>
        <ul className="mt-2 space-y-1.5">
          {ventures.map((v) => (
            <li key={v.ventureId} className="rounded-lg border border-white/10 bg-[#0E1834]/80 px-3 py-2 text-xs text-[#B8B8B8]">
              <span className="font-semibold text-white">{v.title}</span> · {v.state} ·{' '}
              {v.phases.filter((x) => x.recorded).length}/{v.phases.length} phases owner-recorded · revenue {v.revenueLabel}
            </li>
          ))}
        </ul>
        <ul className="mt-3 space-y-1 text-[11px] text-[#B8B8B8]">
          {VENTURES_DEPTH_LAWS.map((l) => <li key={l}>• {l}</li>)}
        </ul>
        <p className="mt-2 font-mono text-[10px]" style={{ color: EARN.muted }}>
          PROVENANCE · {VENTURES_DEPTH_PROVENANCE}
        </p>
      </div>
    </section>
  );
};

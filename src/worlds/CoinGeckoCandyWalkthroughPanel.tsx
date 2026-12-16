/* CoinGecko Candy walkthrough (Wave56 EARNING-18, Dec 16 2026,
 * base e95dee7): walkthrough #18 — queue 8 after Fetch #10,
 * next after DutchyCorp #17; Gener8 #15 gap flagged not
 * built, no playbook rank, points perks not cash.
 * Observation-only: MTI6 never joins, claims, auto-claims,
 * deposits, or gambles; live seam NOT_CONNECTED. Payout
 * route before earning, owner joins himself, official
 * site only, never spend to earn. DISCOVERED not VERIFIED;
 * recorded payouts NO_DATA until owner-recorded; UNKNOWN
 * never $0; no rate claims; no green/red. 44px; 360px-safe. */
import React, { useState } from 'react';
import {
  COINGECKO_CANDY_EVIDENCE_PATH, COINGECKO_CANDY_GALAXY_A14, COINGECKO_CANDY_INTEL, COINGECKO_CANDY_LAWS,
  COINGECKO_CANDY_PAYOUT_COPY, COINGECKO_CANDY_PAYOUT_OPTIONS, COINGECKO_CANDY_PROVENANCE,
  COINGECKO_CANDY_RISKS, COINGECKO_CANDY_SOURCE, deriveCoinGeckoCandyQuest, coinGeckoCandySummary,
} from '../coingecko-candy-walkthrough';
import {
  loadVentureEvidence, recordVentureEvidence,
  type PayoutModeId, type VentureEvidenceRecord, type VentureEvidenceType,
} from '../earnings-ventures-depth';
import { EARN, EarnBadge, QuestHeader, QuestRing, cardGradient, goldTrim } from './earnings-design';

const btnCls = 'min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold';
const COMPONENTS = ['profitability', 'reliability', 'risk', 'effort', 'hardware'] as const;

export const CoinGeckoCandyWalkthroughPanel: React.FC = () => {
  const [records, setRecords] = useState<VentureEvidenceRecord[]>(() => loadVentureEvidence());
  const [picked, setPicked] = useState<PayoutModeId | null>(null);
  const [msg, setMsg] = useState('');
  const quest = deriveCoinGeckoCandyQuest(records);
  const summary = coinGeckoCandySummary(records);
  const intel = COINGECKO_CANDY_INTEL;

  const submit = (input: Parameters<typeof recordVentureEvidence>[0], okMsg: string) => {
    const res = recordVentureEvidence(input);
    if (res.ok) { setRecords(res.records); setMsg(okMsg); }
    else setMsg(res.errors.join(' '));
  };
  const recordStep = (type: VentureEvidenceType, noteText: string) =>
    submit({ type, subjectId: 'coingecko-candy', note: noteText, attestation: true },
      'Recorded. Progress counts records only — UNKNOWN stays UNKNOWN, never $0.');

  return (
    <section className="space-y-4" aria-label="CoinGecko Candy walkthrough">
      <div className="rounded-2xl border p-4" style={{ borderColor: `${EARN.cyan}55`, background: cardGradient(EARN.cyan) }}>
        <div className="mb-3 h-[2px] w-full" style={{ background: goldTrim }} />
        <QuestHeader eyebrow="WALKTHROUGH #18 · QUEUE 8 AFTER FETCH #10 · POINTS PERKS NOT CASH · GENER8 #15 GAP FLAGGED · NO RANK CLAIMED"
          title="CoinGecko Candy — pick route first, points are perks not cash, never deposit or spend to earn"
          right={<QuestRing done={quest.done} total={quest.total} label="COINGECKO_CANDY QUEST" accent={EARN.gold} />} />
        <div className="mt-2 flex flex-wrap gap-1.5">
          <EarnBadge tone="amber">{COINGECKO_CANDY_SOURCE.truth} — NOT VERIFIED</EarnBadge>
          <EarnBadge tone="amber">PAYOUT: VENDOR CLAIM UNTIL RECORDED</EarnBadge>
          <EarnBadge tone="silver">{COINGECKO_CANDY_SOURCE.platform} · {COINGECKO_CANDY_SOURCE.eligibility}</EarnBadge>
          <EarnBadge tone="cyan">CAN_EXECUTE=false · OBSERVATION-ONLY · NOT_CONNECTED · STRICT NO-PAY · NEVER DEPOSIT · NEVER SPEND TO EARN</EarnBadge>
          {quest.payoutMode && (
            <EarnBadge tone="gold">PAYOUT MODE: {quest.payoutMode} · RECORDED {quest.payoutModeRecordedAt?.slice(0, 10)}</EarnBadge>
          )}
        </div>
        <p className="mt-2 text-xs text-[#B8B8B8]">
          {COINGECKO_CANDY_SOURCE.description} Recorded payouts: {COINGECKO_CANDY_SOURCE.payoutsRecorded}.{' '}
          {COINGECKO_CANDY_SOURCE.labelNote} Risk flags: {COINGECKO_CANDY_SOURCE.riskFlags.join('; ')}.
          Official site (join there yourself, never via a sent link): {COINGECKO_CANDY_SOURCE.officialUrl}
        </p>
        <p className="mt-2 font-mono text-xs" style={{ color: quest.verifiedPayouts.length ? EARN.goldBright : EARN.muted }}>
          {quest.recordedPayoutLabel}
        </p>
        <p className="mt-1 text-xs text-[#B8B8B8]">{summary.display}</p>

        {/* Payout-mode choice BEFORE earning */}
        <h4 className="mt-4 text-sm font-semibold text-white">{COINGECKO_CANDY_PAYOUT_COPY.header}</h4>
        <p className="mt-1 text-xs text-[#B8B8B8]">{COINGECKO_CANDY_PAYOUT_COPY.body}</p>
        <div className="mt-2 space-y-2" role="radiogroup" aria-label="CoinGeckoCandy payout route">
          {COINGECKO_CANDY_PAYOUT_OPTIONS.map((o) => (
            <button key={o.id} type="button" role="radio" aria-checked={picked === o.id}
              onClick={() => setPicked(o.id)}
              className="block min-h-[44px] w-full rounded-xl border bg-[#0E1834]/80 p-3 text-left"
              style={{ borderColor: picked === o.id ? EARN.cyan : `${EARN.electric}55` }}>
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-white">{o.label}</span>
                {o.badges.map((b) => <EarnBadge key={b} tone="amber">{b}</EarnBadge>)}
                {picked === o.id && <EarnBadge tone="cyan">SELECTED</EarnBadge>}
              </span>
              <span className="mt-1 block text-xs font-semibold" style={{ color: EARN.amber }}>{o.minimumLabel}</span>
              <span className="mt-1 block text-xs text-[#B8B8B8]">{o.tradeoff}</span>
              <span className="mt-1 block font-mono text-[10px]" style={{ color: EARN.muted }}>{o.provenance}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 border-l-2 pl-2 text-xs text-[#B8B8B8]" style={{ borderColor: EARN.violet }}>
          <EarnBadge tone="violet">STAR</EarnBadge> {COINGECKO_CANDY_PAYOUT_COPY.starPrep}
        </p>
        <button type="button" disabled={!picked}
          onClick={() => picked && submit(
            { type: quest.payoutMode ? 'PAYOUT_MODE_CHANGED' : 'PAYOUT_MODE_RECORDED',
              subjectId: 'coingecko-candy', payoutMode: picked, attestation: true,
              note: quest.payoutMode ? COINGECKO_CANDY_PAYOUT_COPY.switchWarning : 'Picked before earning.' },
            `Payout route recorded: ${picked}. Join step unlocked.`)}
          className={`${btnCls} mt-2 w-full text-white disabled:opacity-40`}
          style={{ background: EARN.electric }}>
          {picked ? `Record my payout route: ${picked}` : 'Pick a payout route above first'}
        </button>

        {/* Step-by-step — owner does each step himself */}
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
                    : step.id === 'join' ? 'I joined myself, official source, no deposit, no spend-to-earn — record it'
                    : step.id === 'terms' ? 'Terms screenshotted + my time line is set — record it'
                    : 'Record snapshot — amount UNKNOWN'}
                </button>
              )}
            </li>
          ))}
        </ol>
        {msg && <p className="mt-2 text-xs" style={{ color: EARN.goldBright }} role="status">{msg}</p>}
      </div>

      {/* Risks + intel locks */}
      <div className="rounded-2xl border border-[#2E7CF6]/20 bg-[#0B1226] p-4">
        <h4 className="text-sm font-semibold text-white">Galaxy A14 impact — {COINGECKO_CANDY_GALAXY_A14.device}</h4>
        <ul className="mt-2 space-y-1 text-[11px] text-[#B8B8B8]">
          {COINGECKO_CANDY_GALAXY_A14.points.map((pt) => <li key={pt}>• {pt}</li>)}
        </ul>
        <p className="mt-1 font-mono text-[10px]" style={{ color: EARN.muted }}>{COINGECKO_CANDY_GALAXY_A14.provenance}</p>
        <h4 className="mt-4 text-sm font-semibold text-white">Venture-evidence path</h4>
        <ul className="mt-2 space-y-1 text-[11px] text-[#B8B8B8]">
          {COINGECKO_CANDY_EVIDENCE_PATH.map((pt) => <li key={pt}>• {pt}</li>)}
        </ul>

        <h4 className="text-sm font-semibold text-white">Risks — named before you join</h4>
        <ul className="mt-2 space-y-1.5">
          {COINGECKO_CANDY_RISKS.map((r) => (
            <li key={r.id} className="rounded-lg border border-white/10 bg-[#0E1834]/80 px-3 py-2 text-xs text-[#B8B8B8]">
              <span className="font-semibold text-white">{r.title}</span>{' '}
              <EarnBadge tone="amber">{r.label}</EarnBadge>
              <span className="mt-1 block">{r.detail}</span>
            </li>
          ))}
        </ul>

        <h4 className="mt-4 text-sm font-semibold text-white">
          Intel — five shown components, no single score
        </h4>
        {intel.components && (
          <ul className="mt-2 space-y-1.5">
            {COMPONENTS.map((k) => (
              <li key={k} className="rounded-lg border border-white/10 bg-[#0E1834]/80 px-3 py-2 text-xs text-[#B8B8B8]">
                <span className="font-semibold text-white">{k}: {intel.components![k].state}</span>
                <span className="mt-1 block">{intel.components![k].evidence}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 font-mono text-[10px]" style={{ color: EARN.muted }}>{intel.rankReason} Live seam: {intel.seams.live} (observation-only).</p>
        <p className="mt-2 text-xs text-[#B8B8B8]">
          Capital ladder stage {intel.capitalStage.stage} · {intel.capitalStage.title} —{' '}
          {intel.capitalStage.entryEvidence} {intel.capitalStage.guardrail}
        </p>
        {intel.strategyPlay && (
          <p className="mt-1 text-xs text-[#B8B8B8]">
            Strategy: {intel.strategyPlay.title} — {intel.strategyPlay.play}{' '}
            Downside: {intel.strategyPlay.downside} Scale gate: {intel.strategyPlay.scaleGate}
          </p>
        )}
        <ul className="mt-2 space-y-1 text-[11px] text-[#B8B8B8]">
          {intel.riskLocks.map((r) => (
            <li key={r.id}>🔒 <span className="font-semibold text-white">{r.title}</span> — {r.rule} Downside: {r.downside}</li>
          ))}
        </ul>
        <p className="mt-2 border-l-2 pl-2 text-xs text-[#B8B8B8]" style={{ borderColor: EARN.violet }}>
          <EarnBadge tone="violet">STAR</EarnBadge>{' '}
          Assignment proposal: {intel.assignmentProposal.tribe} · {intel.assignmentProposal.role} ·{' '}
          {intel.assignmentProposal.state} — {intel.assignmentProposal.mission}{' '}
          Denied: {intel.assignmentProposal.denied.join(', ')}.
        </p>
        <p className="mt-1 text-xs text-[#B8B8B8]">Next owner step: {intel.nextOwnerStep}</p>
        <ul className="mt-3 space-y-1 text-[11px] text-[#B8B8B8]">
          {COINGECKO_CANDY_LAWS.map((l) => <li key={l}>• {l}</li>)}
        </ul>
        <p className="mt-2 font-mono text-[10px]" style={{ color: EARN.muted }}>
          PROVENANCE · {COINGECKO_CANDY_PROVENANCE}
        </p>
      </div>
    </section>
  );
};

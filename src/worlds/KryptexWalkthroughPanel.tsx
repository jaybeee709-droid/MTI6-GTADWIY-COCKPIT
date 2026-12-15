/* Kryptex walkthrough (wave3 W3-1, Dec 15 2026):
 * walkthrough #6, rank-6 EXPERIMENT LAST, mirroring #1-#5.
 * Observation-only: MTI6 never mines, installs, deposits,
 * or gambles; live seam NOT_CONNECTED. RAM gate + payout
 * route before earning, owner joins himself, official APK
 * only, never deposit. DISCOVERED not VERIFIED; recorded
 * payouts NO_DATA until owner-recorded; UNKNOWN never $0;
 * no rate claims; no green/red. 44px; 360px-safe. */
import React, { useState } from 'react';
import {
  KRYPTEX_EVIDENCE_PATH, KRYPTEX_GALAXY_A14, KRYPTEX_INTEL, KRYPTEX_LAWS,
  KRYPTEX_PAYOUT_COPY, KRYPTEX_PAYOUT_OPTIONS, KRYPTEX_PROVENANCE,
  KRYPTEX_RISKS, KRYPTEX_SOURCE, deriveKryptexQuest, kryptexSummary,
} from '../kryptex-walkthrough';
import {
  loadVentureEvidence, recordVentureEvidence,
  type PayoutModeId, type VentureEvidenceRecord, type VentureEvidenceType,
} from '../earnings-ventures-depth';
import { EARN, EarnBadge, QuestHeader, QuestRing, cardGradient, goldTrim } from './earnings-design';

const btnCls = 'min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold';
const COMPONENTS = ['profitability', 'reliability', 'risk', 'effort', 'hardware'] as const;

export const KryptexWalkthroughPanel: React.FC = () => {
  const [records, setRecords] = useState<VentureEvidenceRecord[]>(() => loadVentureEvidence());
  const [picked, setPicked] = useState<PayoutModeId | null>(null);
  const [msg, setMsg] = useState('');
  const quest = deriveKryptexQuest(records);
  const summary = kryptexSummary(records);
  const intel = KRYPTEX_INTEL;

  const submit = (input: Parameters<typeof recordVentureEvidence>[0], okMsg: string) => {
    const res = recordVentureEvidence(input);
    if (res.ok) { setRecords(res.records); setMsg(okMsg); }
    else setMsg(res.errors.join(' '));
  };
  const recordStep = (type: VentureEvidenceType, noteText: string) =>
    submit({ type, subjectId: 'kryptex', note: noteText, attestation: true },
      'Recorded. Progress counts records only — UNKNOWN stays UNKNOWN, never $0.');

  return (
    <section className="space-y-4" aria-label="Kryptex walkthrough">
      <div className="rounded-2xl border p-4" style={{ borderColor: `${EARN.cyan}55`, background: cardGradient(EARN.cyan) }}>
        <div className="mb-3 h-[2px] w-full" style={{ background: goldTrim }} />
        <QuestHeader eyebrow="WALKTHROUGH #6 · TOP STRATEGY RANK 6 KRYPTEX MOBILE MINING · EXPERIMENT LAST"
          title="Kryptex — experiment last: RAM gate + payout route first, never deposit"
          right={<QuestRing done={quest.done} total={quest.total} label="KRYPTEX QUEST" accent={EARN.gold} />} />
        <div className="mt-2 flex flex-wrap gap-1.5">
          <EarnBadge tone="amber">{KRYPTEX_SOURCE.truth} — NOT VERIFIED</EarnBadge>
          <EarnBadge tone="amber">PAYOUT: VENDOR CLAIM UNTIL RECORDED</EarnBadge>
          <EarnBadge tone="silver">{KRYPTEX_SOURCE.platform} · {KRYPTEX_SOURCE.eligibility}</EarnBadge>
          <EarnBadge tone="cyan">CAN_EXECUTE=false · OBSERVATION-ONLY · NOT_CONNECTED · EXPERIMENT NEVER INCOME · NEVER DEPOSIT</EarnBadge>
          {quest.payoutMode && (
            <EarnBadge tone="gold">PAYOUT MODE: {quest.payoutMode} · RECORDED {quest.payoutModeRecordedAt?.slice(0, 10)}</EarnBadge>
          )}
        </div>
        <p className="mt-2 text-xs text-[#B8B8B8]">
          {KRYPTEX_SOURCE.description} Recorded payouts: {KRYPTEX_SOURCE.payoutsRecorded}.{' '}
          {KRYPTEX_SOURCE.labelNote} Risk flags: {KRYPTEX_SOURCE.riskFlags.join('; ')}.
          Official site (join there yourself, never via a sent link): {KRYPTEX_SOURCE.officialUrl}
        </p>
        <p className="mt-2 font-mono text-xs" style={{ color: quest.verifiedPayouts.length ? EARN.goldBright : EARN.muted }}>
          {quest.recordedPayoutLabel}
        </p>
        <p className="mt-1 text-xs text-[#B8B8B8]">{summary.display}</p>

        {/* Payout-mode choice BEFORE earning */}
        <h4 className="mt-4 text-sm font-semibold text-white">{KRYPTEX_PAYOUT_COPY.header}</h4>
        <p className="mt-1 text-xs text-[#B8B8B8]">{KRYPTEX_PAYOUT_COPY.body}</p>
        <div className="mt-2 space-y-2" role="radiogroup" aria-label="Kryptex payout route">
          {KRYPTEX_PAYOUT_OPTIONS.map((o) => (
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
          <EarnBadge tone="violet">STAR</EarnBadge> {KRYPTEX_PAYOUT_COPY.starPrep}
        </p>
        <button type="button" disabled={!picked}
          onClick={() => picked && submit(
            { type: quest.payoutMode ? 'PAYOUT_MODE_CHANGED' : 'PAYOUT_MODE_RECORDED',
              subjectId: 'kryptex', payoutMode: picked, attestation: true,
              note: quest.payoutMode ? KRYPTEX_PAYOUT_COPY.switchWarning : 'Picked before earning.' },
            `Payout route recorded: ${picked}. Join step unlocked.`)}
          className={`${btnCls} mt-2 w-full text-white disabled:opacity-40`}
          style={{ background: EARN.electric }}>
          {picked ? `Record my payout route: ${picked === 'GIFT_CARD' ? 'Gift card' : 'Self-custody'}` : 'Pick a payout route above first'}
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
                    : step.id === 'join' ? 'I joined myself, official source, no deposit — record it'
                    : step.id === 'cap' ? 'My experiment bounds + stop rules are set — record it'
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
        <h4 className="text-sm font-semibold text-white">Galaxy A14 impact — {KRYPTEX_GALAXY_A14.device}</h4>
        <ul className="mt-2 space-y-1 text-[11px] text-[#B8B8B8]">
          {KRYPTEX_GALAXY_A14.points.map((pt) => <li key={pt}>• {pt}</li>)}
        </ul>
        <p className="mt-1 font-mono text-[10px]" style={{ color: EARN.muted }}>{KRYPTEX_GALAXY_A14.provenance}</p>
        <h4 className="mt-4 text-sm font-semibold text-white">Venture-evidence path</h4>
        <ul className="mt-2 space-y-1 text-[11px] text-[#B8B8B8]">
          {KRYPTEX_EVIDENCE_PATH.map((pt) => <li key={pt}>• {pt}</li>)}
        </ul>

        <h4 className="text-sm font-semibold text-white">Risks — named before you join</h4>
        <ul className="mt-2 space-y-1.5">
          {KRYPTEX_RISKS.map((r) => (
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
        <p className="mt-1 text-xs text-[#B8B8B8]">{intel.strategyPlayNote}</p>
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
          {KRYPTEX_LAWS.map((l) => <li key={l}>• {l}</li>)}
        </ul>
        <p className="mt-2 font-mono text-[10px]" style={{ color: EARN.muted }}>
          PROVENANCE · {KRYPTEX_PROVENANCE}
        </p>
      </div>
    </section>
  );
};

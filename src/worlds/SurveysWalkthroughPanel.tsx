/* Surveys walkthrough (lane 03-earning4, Dec 15 2026):
 * walkthrough #4, rank-4 dead-time filler, mirroring #1/#2/#3.
 * Payout kind before earning, owner joins ONE panel and
 * answers himself, risks and intel locks shown with
 * components. DISCOVERED not VERIFIED; recorded payouts
 * NO_DATA until owner-recorded; UNKNOWN never $0; no
 * green/red on this surface. 44px; 360px-safe wrapping. */
import React, { useState } from 'react';
import {
  SURVEYS_CANDIDATES, SURVEYS_EVIDENCE_PATH, SURVEYS_GALAXY_A14,
  SURVEYS_INTEL, SURVEYS_LAWS, SURVEYS_PAYOUT_COPY,
  SURVEYS_PAYOUT_OPTIONS, SURVEYS_PROVENANCE, SURVEYS_RISKS,
  SURVEYS_SOURCE, deriveSurveysQuest, surveysSummary,
} from '../surveys-walkthrough';
import {
  loadVentureEvidence, recordVentureEvidence,
  type PayoutModeId, type VentureEvidenceRecord, type VentureEvidenceType,
} from '../earnings-ventures-depth';
import { EARN, EarnBadge, QuestHeader, QuestRing, cardGradient, goldTrim } from './earnings-design';

const btnCls = 'min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold';
const COMPONENTS = ['profitability', 'reliability', 'risk', 'effort', 'hardware'] as const;

export const SurveysWalkthroughPanel: React.FC = () => {
  const [records, setRecords] = useState<VentureEvidenceRecord[]>(() => loadVentureEvidence());
  const [picked, setPicked] = useState<PayoutModeId | null>(null);
  const [msg, setMsg] = useState('');
  const quest = deriveSurveysQuest(records);
  const summary = surveysSummary(records);
  const intel = SURVEYS_INTEL;

  const submit = (input: Parameters<typeof recordVentureEvidence>[0], okMsg: string) => {
    const res = recordVentureEvidence(input);
    if (res.ok) { setRecords(res.records); setMsg(okMsg); }
    else setMsg(res.errors.join(' '));
  };
  const recordStep = (type: VentureEvidenceType, noteText: string) =>
    submit({ type, subjectId: 'surveys', note: noteText, attestation: true },
      'Recorded. Progress counts records only — UNKNOWN stays UNKNOWN, never $0.');

  return (
    <section className="space-y-4" aria-label="Surveys walkthrough">
      <div className="rounded-2xl border p-4" style={{ borderColor: `${EARN.cyan}55`, background: cardGradient(EARN.cyan) }}>
        <div className="mb-3 h-[2px] w-full" style={{ background: goldTrim }} />
        <QuestHeader eyebrow="WALKTHROUGH #4 · TOP STRATEGY RANK 4 SURVEYS · AFTER HONEYGAIN + SWAGBUCKS + BRAVE"
          title="Surveys — pick payout kind first, dead time only"
          right={<QuestRing done={quest.done} total={quest.total} label="SURVEYS QUEST" accent={EARN.gold} />} />
        <div className="mt-2 flex flex-wrap gap-1.5">
          <EarnBadge tone="amber">{SURVEYS_SOURCE.truth} — NOT VERIFIED</EarnBadge>
          <EarnBadge tone="amber">PAYOUT: VENDOR CLAIM UNTIL RECORDED</EarnBadge>
          <EarnBadge tone="silver">EFFORT {SURVEYS_SOURCE.effort} · RISK {SURVEYS_SOURCE.risk} · {SURVEYS_SOURCE.cost}</EarnBadge>
          <EarnBadge tone="cyan">CAN_EXECUTE=false · BOTS PREPARE ONLY</EarnBadge>
          {quest.payoutMode && (
            <EarnBadge tone="gold">PAYOUT MODE: {quest.payoutMode} · RECORDED {quest.payoutModeRecordedAt?.slice(0, 10)}</EarnBadge>
          )}
        </div>
        <p className="mt-2 text-xs text-[#B8B8B8]">
          {SURVEYS_SOURCE.playbookPlay} Decision rule: {SURVEYS_SOURCE.decisionRule}
        </p>
        <p className="mt-2 font-mono text-xs" style={{ color: quest.verifiedPayouts.length ? EARN.goldBright : EARN.muted }}>
          {quest.recordedPayoutLabel}
        </p>
        <p className="mt-1 text-xs text-[#B8B8B8]">{summary.display}</p>

        {/* Recorded candidates — owner picks ONE, none ranked */}
        <h4 className="mt-4 text-sm font-semibold text-white">
          Recorded panels — pick ONE yourself, none ranked above another
        </h4>
        <ul className="mt-2 space-y-1.5">
          {SURVEYS_CANDIDATES.map((c) => (
            <li key={c.id} className="rounded-lg border border-white/10 bg-[#0E1834]/80 px-3 py-2 text-xs text-[#B8B8B8]">
              <span className="font-semibold text-white">{c.name}</span>{' '}
              <EarnBadge tone="amber">{c.truth}</EarnBadge>{' '}
              <EarnBadge tone="silver">{c.platform}</EarnBadge>
              <span className="mt-1 block">{c.description} Payouts recorded: {c.payoutsRecorded}. Eligibility: {c.eligibility}.</span>
              <span className="mt-1 block">Risk flags: {c.riskFlags.join('; ')}</span>
              <span className="mt-1 block font-mono text-[10px]" style={{ color: EARN.muted }}>
                Official site (join there yourself, never via a sent link): {c.officialUrl}
              </span>
            </li>
          ))}
        </ul>

        {/* Payout-kind choice BEFORE earning */}
        <h4 className="mt-4 text-sm font-semibold text-white">{SURVEYS_PAYOUT_COPY.header}</h4>
        <p className="mt-1 text-xs text-[#B8B8B8]">{SURVEYS_PAYOUT_COPY.body}</p>
        <div className="mt-2 space-y-2" role="radiogroup" aria-label="Surveys payout kind">
          {SURVEYS_PAYOUT_OPTIONS.map((o) => (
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
          <EarnBadge tone="violet">STAR</EarnBadge> {SURVEYS_PAYOUT_COPY.starPrep}
        </p>
        <button type="button" disabled={!picked}
          onClick={() => picked && submit(
            { type: quest.payoutMode ? 'PAYOUT_MODE_CHANGED' : 'PAYOUT_MODE_RECORDED',
              subjectId: 'surveys', payoutMode: picked, attestation: true,
              note: quest.payoutMode ? SURVEYS_PAYOUT_COPY.switchWarning : 'Picked before earning.' },
            `Payout kind recorded: ${picked}. Join step unlocked.`)}
          className={`${btnCls} mt-2 w-full text-white disabled:opacity-40`}
          style={{ background: EARN.electric }}>
          {picked ? `Record my payout kind: ${picked === 'PAYPAL' ? 'PayPal' : picked === 'GIFT_CARD' ? 'Gift card' : 'Bank'}` : 'Pick a payout kind above first'}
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
                    : step.id === 'join' ? 'I joined ONE panel myself — record it'
                    : step.id === 'floor' ? 'My $/hour floor is set — record it'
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
        <h4 className="text-sm font-semibold text-white">Galaxy A14 impact — {SURVEYS_GALAXY_A14.device}</h4>
        <ul className="mt-2 space-y-1 text-[11px] text-[#B8B8B8]">
          {SURVEYS_GALAXY_A14.points.map((pt) => <li key={pt}>• {pt}</li>)}
        </ul>
        <p className="mt-1 font-mono text-[10px]" style={{ color: EARN.muted }}>{SURVEYS_GALAXY_A14.provenance}</p>
        <h4 className="mt-4 text-sm font-semibold text-white">Venture-evidence path</h4>
        <ul className="mt-2 space-y-1 text-[11px] text-[#B8B8B8]">
          {SURVEYS_EVIDENCE_PATH.map((pt) => <li key={pt}>• {pt}</li>)}
        </ul>

        <h4 className="mt-4 text-sm font-semibold text-white">Risks — named before you join</h4>
        <ul className="mt-2 space-y-1.5">
          {SURVEYS_RISKS.map((r) => (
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
        <ul className="mt-2 space-y-1.5">
          {COMPONENTS.map((k) => (
            <li key={k} className="rounded-lg border border-white/10 bg-[#0E1834]/80 px-3 py-2 text-xs text-[#B8B8B8]">
              <span className="font-semibold text-white">{k}: {intel.components[k].state}</span>
              <span className="mt-1 block">{intel.components[k].evidence}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 font-mono text-[10px]" style={{ color: EARN.muted }}>
          {intel.rankReason} Live seam: {intel.seams.live}.
        </p>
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
          {SURVEYS_LAWS.map((l) => <li key={l}>• {l}</li>)}
        </ul>
        <p className="mt-2 font-mono text-[10px]" style={{ color: EARN.muted }}>
          PROVENANCE · {SURVEYS_PROVENANCE}
        </p>
      </div>
    </section>
  );
};

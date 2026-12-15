import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import {
  SURVEYS_CANDIDATES, SURVEYS_EVIDENCE_PATH, SURVEYS_GALAXY_A14,
  SURVEYS_INTEL, SURVEYS_PAYOUT_COPY, SURVEYS_PAYOUT_OPTIONS,
  SURVEYS_RISKS, SURVEYS_SOURCE, deriveSurveysQuest, surveysSummary,
} from '../../../packages/knowledge-data/src/surveys-walkthrough';

/** Mobile parity (lane 03-earning4): Surveys walkthrough #4,
 *  same registry as web, no new section/tab/count. Evidence is
 *  web-recorded; mobile shows UNKNOWN/NO_DATA until recorded.
 *  DISCOVERED not VERIFIED; 44px touch.min targets. */
export default function SurveysWalkthroughPanel() {
  const [picked, setPicked] = useState<string | null>(null);
  const quest = deriveSurveysQuest([]);
  const summary = surveysSummary([]);
  const intel = SURVEYS_INTEL;
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>
        📋 Surveys walkthrough #4 — pick payout kind first, dead time only
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        {summary.display} · {SURVEYS_SOURCE.truth} not VERIFIED · HIGH effort, owner-set $/hour floor,
        not guaranteed · owner joins ONE panel and answers himself, bots never sign up or answer ·
        CAN_EXECUTE=false.
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{quest.recordedPayoutLabel}</Text>
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        Recorded panels — pick ONE yourself, none ranked
      </Text>
      {SURVEYS_CANDIDATES.map((c) => (
        <Text key={c.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>{c.name}</Text>
          {' '}({c.truth} · {c.platform}) — {c.description} Payouts: {c.payoutsRecorded}.
          Eligibility: {c.eligibility}. Risk: {c.riskFlags.join('; ')} Official: {c.officialUrl}
        </Text>
      ))}
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        {SURVEYS_PAYOUT_COPY.header}
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{SURVEYS_PAYOUT_COPY.body}</Text>
      {SURVEYS_PAYOUT_OPTIONS.map((o) => (
        <Pressable key={o.id} accessibilityRole="radio" accessibilityLabel={o.label}
          accessibilityState={{ selected: picked === o.id }} onPress={() => setPicked(o.id)}
          style={[shellStyles.chip, { minHeight: touch.min }, picked === o.id && { borderColor: colors.borderActive }]}>
          <Text style={{ color: colors.textPrimary, fontSize: 12 }}>
            {o.label} · {o.minimumLabel}{picked === o.id ? ' · SELECTED (record on web)' : ''}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{o.tradeoff}</Text>
        </Pressable>
      ))}
      <Text style={{ color: colors.purpleAi, fontSize: 12 }}>⭐ STAR: {SURVEYS_PAYOUT_COPY.starPrep}</Text>
      {quest.steps.map(({ step, locked }, i) => (
        <Text key={step.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>{i + 1}. {step.label}</Text>
          {locked ? ` · ${step.lockNote}` : ''} — {step.instruction}
        </Text>
      ))}
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        Galaxy A14 impact — {SURVEYS_GALAXY_A14.device}
      </Text>
      {SURVEYS_GALAXY_A14.points.map((pt) => (
        <Text key={pt} style={{ color: colors.textSecondary, fontSize: 12 }}>• {pt}</Text>
      ))}
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>Venture-evidence path</Text>
      {SURVEYS_EVIDENCE_PATH.map((pt) => (
        <Text key={pt} style={{ color: colors.textSecondary, fontSize: 12 }}>• {pt}</Text>
      ))}
      {SURVEYS_RISKS.map((r) => (
        <Text key={r.id} style={{ color: colors.yellowCaution, fontSize: 12 }}>
          ⚠ {r.title} ({r.label}): {r.detail}
        </Text>
      ))}
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        Intel (no single score): profitability {intel.components.profitability.state} · reliability{' '}
        {intel.components.reliability.state} · risk {intel.components.risk.state} · effort{' '}
        {intel.components.effort.state} · hardware {intel.components.hardware.state}. Live seam{' '}
        {intel.seams.live}. Capital stage {intel.capitalStage.stage} {intel.capitalStage.id}.
        Assignment {intel.assignmentProposal.tribe} · {intel.assignmentProposal.role} ·{' '}
        {intel.assignmentProposal.state}. Risk locks: {intel.riskLocks.map((r) => r.title).join(', ')}.
      </Text>
      <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>
        Quest {quest.done}/{quest.total} {quest.stage} — progress counts owner-recorded evidence only.
        Record payout kind + evidence in Earnings World on web; mobile shows UNKNOWN until then, never $0.
      </Text>
    </View>
  );
}

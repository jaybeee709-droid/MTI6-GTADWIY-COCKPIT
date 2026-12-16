import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import {
  MICROSOFT_REWARDS_EVIDENCE_PATH, MICROSOFT_REWARDS_GALAXY_A14, MICROSOFT_REWARDS_INTEL, MICROSOFT_REWARDS_PAYOUT_COPY,
  MICROSOFT_REWARDS_PAYOUT_OPTIONS, MICROSOFT_REWARDS_RISKS, MICROSOFT_REWARDS_SOURCE, deriveMicrosoftRewardsQuest, microsoftRewardsSummary,
} from '../../../packages/knowledge-data/src/microsoft-rewards-walkthrough';

/** Mobile parity (Wave35 EARNING-14): Microsoft Rewards walkthrough #14,
 *  same registry as web, no new section/tab/count. Evidence is
 *  web-recorded; mobile shows UNKNOWN/NO_DATA until recorded
 *  and never enrolls, searches, automates, or pays. Observation-only NOT_CONNECTED;
 *  strict no-pay; never deposit. DISCOVERED not VERIFIED;
 *  44px touch.min targets. */
export default function MicrosoftRewardsWalkthroughPanel() {
  const [picked, setPicked] = useState<string | null>(null);
  const quest = deriveMicrosoftRewardsQuest([]);
  const summary = microsoftRewardsSummary([]);
  const intel = MICROSOFT_REWARDS_INTEL;
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>
        Microsoft Rewards walkthrough #14 — queue 4 after Fetch #10, points expire, automated searching prohibited: pick gift-card store first, never spend to earn
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        {summary.display} · {MICROSOFT_REWARDS_SOURCE.truth} not VERIFIED · {MICROSOFT_REWARDS_SOURCE.labelNote} ·
        owner enrolls himself, bots never sign up, search, automate, spend, or deposit · observation-only
        NOT_CONNECTED · CAN_EXECUTE=false.
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{quest.recordedPayoutLabel}</Text>
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        {MICROSOFT_REWARDS_PAYOUT_COPY.header}
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{MICROSOFT_REWARDS_PAYOUT_COPY.body}</Text>
      {MICROSOFT_REWARDS_PAYOUT_OPTIONS.map((o) => (
        <Pressable key={o.id} accessibilityRole="radio" accessibilityLabel={o.label}
          accessibilityState={{ selected: picked === o.id }} onPress={() => setPicked(o.id)}
          style={[shellStyles.chip, { minHeight: touch.min }, picked === o.id && { borderColor: colors.borderActive }]}>
          <Text style={{ color: colors.textPrimary, fontSize: 12 }}>
            {o.label} · {o.minimumLabel}{picked === o.id ? ' · SELECTED (record on web)' : ''}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{o.tradeoff}</Text>
        </Pressable>
      ))}
      <Text style={{ color: colors.purpleAi, fontSize: 12 }}>⭐ STAR: {MICROSOFT_REWARDS_PAYOUT_COPY.starPrep}</Text>
      {quest.steps.map(({ step, locked }, i) => (
        <Text key={step.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>{i + 1}. {step.label}</Text>
          {locked ? ` · ${step.lockNote}` : ''} — {step.instruction}
        </Text>
      ))}
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        Galaxy A14 impact — {MICROSOFT_REWARDS_GALAXY_A14.device}
      </Text>
      {MICROSOFT_REWARDS_GALAXY_A14.points.map((pt) => (
        <Text key={pt} style={{ color: colors.textSecondary, fontSize: 12 }}>• {pt}</Text>
      ))}
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>Venture-evidence path</Text>
      {MICROSOFT_REWARDS_EVIDENCE_PATH.map((pt) => (
        <Text key={pt} style={{ color: colors.textSecondary, fontSize: 12 }}>• {pt}</Text>
      ))}
      {MICROSOFT_REWARDS_RISKS.map((r) => (
        <Text key={r.id} style={{ color: colors.yellowCaution, fontSize: 12 }}>
          ⚠ {r.title} ({r.label}): {r.detail}
        </Text>
      ))}
      {intel.components && (
        <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
          Intel (no single score): profitability {intel.components.profitability.state} · reliability{' '}
          {intel.components.reliability.state} · risk {intel.components.risk.state} · effort{' '}
          {intel.components.effort.state} · hardware {intel.components.hardware.state}. Live seam {intel.seams.live}. Capital stage{' '}
          {intel.capitalStage.stage} {intel.capitalStage.id}. Assignment {intel.assignmentProposal.tribe} ·{' '}
          {intel.assignmentProposal.role} · {intel.assignmentProposal.state}. Risk locks:{' '}
          {intel.riskLocks.map((r) => r.title).join(', ')}.
        </Text>
      )}
      <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>
        Quest {quest.done}/{quest.total} {quest.stage} — progress counts owner-recorded evidence only.
        Record payout mode + evidence in Earnings World on web; mobile shows UNKNOWN until then, never $0.
      </Text>
    </View>
  );
}

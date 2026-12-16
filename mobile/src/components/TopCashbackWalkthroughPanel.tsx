import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import {
  TOPCASHBACK_EVIDENCE_PATH, TOPCASHBACK_GALAXY_A14, TOPCASHBACK_INTEL, TOPCASHBACK_PAYOUT_COPY,
  TOPCASHBACK_PAYOUT_OPTIONS, TOPCASHBACK_RISKS, TOPCASHBACK_SOURCE, deriveTopCashbackQuest, topCashbackSummary,
} from '../../../packages/knowledge-data/src/topcashback-walkthrough';

/** Mobile parity (Wave71 EARNING-19): TopCashback walkthrough #19,
 * same registry as web, no new section/tab/count. Observation-only
 * NOT_CONNECTED; DISCOVERED not VERIFIED; 44px targets. */
export default function TopCashbackWalkthroughPanel() {
  const [picked, setPicked] = useState<string | null>(null);
  const quest = deriveTopCashbackQuest([]);
  const summary = topCashbackSummary([]);
  const intel = TOPCASHBACK_INTEL;
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>
        TopCashback walkthrough #18 — queue 8 after Fetch #10, next after DutchyCorp #17 (Gener8 #15 gap flagged): pick route first, points perks not cash, never spend to earn
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        {summary.display} · {TOPCASHBACK_SOURCE.truth} not VERIFIED · {TOPCASHBACK_SOURCE.labelNote} ·
        owner joins himself, bots never sign up, install, shop, claim, spend, or deposit · observation-only
        NOT_CONNECTED · CAN_EXECUTE=false.
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{quest.recordedPayoutLabel}</Text>
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        {TOPCASHBACK_PAYOUT_COPY.header}
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{TOPCASHBACK_PAYOUT_COPY.body}</Text>
      {TOPCASHBACK_PAYOUT_OPTIONS.map((o) => (
        <Pressable key={o.id} accessibilityRole="radio" accessibilityLabel={o.label}
          accessibilityState={{ selected: picked === o.id }} onPress={() => setPicked(o.id)}
          style={[shellStyles.chip, { minHeight: touch.min }, picked === o.id && { borderColor: colors.borderActive }]}>
          <Text style={{ color: colors.textPrimary, fontSize: 12 }}>
            {o.label} · {o.minimumLabel}{picked === o.id ? ' · SELECTED (record on web)' : ''}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{o.tradeoff}</Text>
        </Pressable>
      ))}
      <Text style={{ color: colors.purpleAi, fontSize: 12 }}>⭐ STAR: {TOPCASHBACK_PAYOUT_COPY.starPrep}</Text>
      {quest.steps.map(({ step, locked }, i) => (
        <Text key={step.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>{i + 1}. {step.label}</Text>
          {locked ? ` · ${step.lockNote}` : ''} — {step.instruction}
        </Text>
      ))}
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        Galaxy A14 impact — {TOPCASHBACK_GALAXY_A14.device}
      </Text>
      {TOPCASHBACK_GALAXY_A14.points.map((pt) => (
        <Text key={pt} style={{ color: colors.textSecondary, fontSize: 12 }}>• {pt}</Text>
      ))}
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>Venture-evidence path</Text>
      {TOPCASHBACK_EVIDENCE_PATH.map((pt) => (
        <Text key={pt} style={{ color: colors.textSecondary, fontSize: 12 }}>• {pt}</Text>
      ))}
      {TOPCASHBACK_RISKS.map((r) => (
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

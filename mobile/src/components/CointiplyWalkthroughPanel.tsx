import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import {
  COINTIPLY_EVIDENCE_PATH, COINTIPLY_GALAXY_A14, COINTIPLY_INTEL, COINTIPLY_PAYOUT_COPY,
  COINTIPLY_PAYOUT_OPTIONS, COINTIPLY_RISKS, COINTIPLY_SOURCE, deriveCointiplyQuest, cointiplySummary,
} from '../../../packages/knowledge-data/src/cointiply-walkthrough';

/** Mobile parity (wave2 B1): Cointiply walkthrough #5,
 *  same registry as web, no new section/tab/count. Evidence is
 *  web-recorded; mobile shows UNKNOWN/NO_DATA until recorded.
 *  Observation-only NOT_CONNECTED; never deposit/gamble.
 *  DISCOVERED not VERIFIED; 44px touch.min targets. */
export default function CointiplyWalkthroughPanel() {
  const [picked, setPicked] = useState<string | null>(null);
  const quest = deriveCointiplyQuest([]);
  const summary = cointiplySummary([]);
  const intel = COINTIPLY_INTEL;
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>
        🪙 Cointiply walkthrough #5 — pick payout route first, capped game, never deposit or gamble
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        {summary.display} · {COINTIPLY_SOURCE.truth} not VERIFIED · {COINTIPLY_SOURCE.labelNote} ·
        owner joins himself, bots never sign up, claim, deposit, or gamble · observation-only
        NOT_CONNECTED · CAN_EXECUTE=false.
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{quest.recordedPayoutLabel}</Text>
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        {COINTIPLY_PAYOUT_COPY.header}
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{COINTIPLY_PAYOUT_COPY.body}</Text>
      {COINTIPLY_PAYOUT_OPTIONS.map((o) => (
        <Pressable key={o.id} accessibilityRole="radio" accessibilityLabel={o.label}
          accessibilityState={{ selected: picked === o.id }} onPress={() => setPicked(o.id)}
          style={[shellStyles.chip, { minHeight: touch.min }, picked === o.id && { borderColor: colors.borderActive }]}>
          <Text style={{ color: colors.textPrimary, fontSize: 12 }}>
            {o.label} · {o.minimumLabel}{picked === o.id ? ' · SELECTED (record on web)' : ''}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{o.tradeoff}</Text>
        </Pressable>
      ))}
      <Text style={{ color: colors.purpleAi, fontSize: 12 }}>⭐ STAR: {COINTIPLY_PAYOUT_COPY.starPrep}</Text>
      {quest.steps.map(({ step, locked }, i) => (
        <Text key={step.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>{i + 1}. {step.label}</Text>
          {locked ? ` · ${step.lockNote}` : ''} — {step.instruction}
        </Text>
      ))}
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        Galaxy A14 impact — {COINTIPLY_GALAXY_A14.device}
      </Text>
      {COINTIPLY_GALAXY_A14.points.map((pt) => (
        <Text key={pt} style={{ color: colors.textSecondary, fontSize: 12 }}>• {pt}</Text>
      ))}
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>Venture-evidence path</Text>
      {COINTIPLY_EVIDENCE_PATH.map((pt) => (
        <Text key={pt} style={{ color: colors.textSecondary, fontSize: 12 }}>• {pt}</Text>
      ))}
      {COINTIPLY_RISKS.map((r) => (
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

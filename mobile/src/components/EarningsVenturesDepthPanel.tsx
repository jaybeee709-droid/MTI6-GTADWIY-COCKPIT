import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import {
  PAYOUT_MODE_OPTIONS, PAYOUT_PICKER_COPY, deriveHoneygainQuest,
  deriveLadderState, venturesDepthSummary,
} from '../../../packages/knowledge-data/src/earnings-ventures-depth';

/** Mobile parity (Lane 18): Honeygain-first playbook + payout-mode
 *  picker prep, same registry, no new section/tab/count. Evidence
 *  recording is web-recorded; mobile reads UNKNOWN until recorded
 *  evidence exists on this device. 44px touch.min targets. */
export default function EarningsVenturesDepthPanel() {
  const [picked, setPicked] = useState<string | null>(null);
  const quest = deriveHoneygainQuest([]);
  const ladder = deriveLadderState([]);
  const summary = venturesDepthSummary([]);
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>🍯 Honeygain first — one by one</Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        {summary.display} · returns vary, not guaranteed · owner joins himself, bots never sign up.
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{quest.recordedPayoutLabel}</Text>
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        {PAYOUT_PICKER_COPY.header}
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{PAYOUT_PICKER_COPY.body}</Text>
      {PAYOUT_MODE_OPTIONS.map((o) => (
        <Pressable key={o.id} accessibilityRole="radio" accessibilityLabel={o.label}
          accessibilityState={{ selected: picked === o.id }} onPress={() => setPicked(o.id)}
          style={[shellStyles.chip, { minHeight: touch.min }, picked === o.id && { borderColor: colors.borderActive }]}>
          <Text style={{ color: colors.textPrimary, fontSize: 12 }}>
            {o.label} · {o.minimumLabel}{picked === o.id ? ' · SELECTED (record on web)' : ''}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{o.tradeoff}</Text>
        </Pressable>
      ))}
      <Text style={{ color: colors.purpleAi, fontSize: 12 }}>⭐ STAR: {PAYOUT_PICKER_COPY.starPrep}</Text>
      {ladder.rungs.map(({ playbook: p, state }) => (
        <Text key={p.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>#{p.rank} {p.title}</Text>
          {' '}· {state.replace(/_/g, ' ')}{p.rank === ladder.rungs.length ? ' · EXPERIMENT LAST' : ''}
        </Text>
      ))}
      <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>
        Quest {quest.done}/{quest.total} {quest.stage} — progress counts owner-recorded evidence only.
        Record payout mode + evidence in Earnings World on web; mobile shows UNKNOWN until then, never $0.
      </Text>
    </View>
  );
}

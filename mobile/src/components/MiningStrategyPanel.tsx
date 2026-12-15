import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import {
  MINING_KNOWLEDGE_CATEGORIES, OWNER_SITUATION, TOP_STRATEGY,
  miningAdvisorAnswer, miningKnowledgeSummary,
} from '../../../packages/knowledge-data/src/mining-knowledge';

/** Mobile parity: STAR Mining Knowledge + Top Strategy, same
 *  registry, no new section/tab/count. 44px touch.min chips. */
export default function MiningStrategyPanel() {
  const s = miningKnowledgeSummary();
  const [cat, setCat] = useState(MINING_KNOWLEDGE_CATEGORIES[0].id);
  const answer = miningAdvisorAnswer('Is Honeygain better than Kryptex on my phone?');
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>⭐⛏ STAR Mining Knowledge + Top Strategy</Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        {s.entries} entries · {s.categories} categories · {s.playbooks} playbooks for {OWNER_SITUATION.profile} ·
        returns vary, not guaranteed · UNKNOWN never $0.
      </Text>
      {TOP_STRATEGY.map((p) => (
        <Text key={p.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>#{p.rank} {p.title}</Text>
          {' '}· effort {p.effort} · risk {p.risk} · {p.decisionRule}
        </Text>
      ))}
      <View style={shellStyles.chipRow}>
        {MINING_KNOWLEDGE_CATEGORIES.map((c) => (
          <Pressable key={c.id} accessibilityRole="button" accessibilityLabel={c.label}
            accessibilityState={{ selected: cat === c.id }} onPress={() => setCat(c.id)}
            style={[shellStyles.chip, { minHeight: touch.min }, cat === c.id && { borderColor: colors.borderActive }]}>
            <Text style={{ color: colors.textPrimary, fontSize: 12 }}>{c.label}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={{ color: colors.purpleAi, fontSize: 12 }}>
        ⭐ STAR: [{answer.truth}] {answer.answer}
      </Text>
      <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>
        Decision order: profitability → reliability → risk → hardware. Mining experiment last.
      </Text>
    </View>
  );
}

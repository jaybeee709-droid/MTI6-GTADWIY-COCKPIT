import React from 'react';
import { Text, View } from 'react-native';
import { colors } from '../theme/tokens';
import {
  COMMAND_CENTER, EARN_VS_MINE, FAMILY_61_MINING, MOBILE_MINING_FACTS,
  earnVsMineRecommendation, miningPerfectionSummary,
} from '../../../packages/knowledge-data/src/mining-perfection';

/** Mobile parity: Mining Operations Command Center summary,
 *  same registry, no new section/tab/count. */
export default function MiningPerfectionPanel() {
  const s = miningPerfectionSummary();
  const facts = MOBILE_MINING_FACTS[0];
  return (
    <View style={{ backgroundColor: '#0A1B3D', borderColor: '#1E3A6E', borderWidth: 1, borderRadius: 14, padding: 12, gap: 8 }}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>⛏ Mining Operations Command Center</Text>
      <Text style={{ color: '#B9D6FF', fontSize: 12 }}>
        Family 61 · {s.tierNodes} tier nodes · {s.commandCategories} categories · {s.miningBots} bots MANUAL prepare-only ·
        {' '}{s.miningApps} apps · cloud verified {s.cloudVerified} · UNKNOWN never ranked or $0.
      </Text>
      <Text style={{ color: '#00B7FF', fontSize: 12 }}>
        {COMMAND_CENTER.map((c) => c.label).join(' · ')}
      </Text>
      <Text style={{ color: '#B9D6FF', fontSize: 12 }}>
        {FAMILY_61_MINING.map((t) => `${t.label} (${t.nodes.length})`).join(' · ')}
      </Text>
      <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>
        📱 {facts.app} · {facts.safety} · {facts.estimatedMonthlyRange} RAM: {facts.ramRequirement}
      </Text>
      <Text style={{ color: '#B9D6FF', fontSize: 12 }}>
        Earn vs Mine: {EARN_VS_MINE.map((r) => r.method).join(' · ')}
      </Text>
      <Text style={{ color: colors.gold, fontSize: 12 }}>{earnVsMineRecommendation()}</Text>
      <Text style={{ color: colors.purpleAi, fontSize: 12 }}>
        ⭐ STAR Mining Advisor ranks profitability → reliability → risk → hardware; UNKNOWN honest.
      </Text>
    </View>
  );
}

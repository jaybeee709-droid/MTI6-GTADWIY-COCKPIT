import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import {
  CAPITAL_LADDER, RISK_LOCKS, STRATEGY_PLAYS, intelOpportunities, intelSummary, rankIntel,
} from '../../../packages/knowledge-data/src/intel-fabric';
import { intelEvidenceAudit } from '../../../packages/knowledge-data/src/intel-fabric-audit';

/** Mobile parity: Intelligence Fabric, same registry,
 *  no new section/tab/count. Prepare/rank only. */
export default function IntelFabricPanel() {
  const s = intelSummary();
  const audit = intelEvidenceAudit();
  const [lane, setLane] = useState<'ALL' | 'EARNING' | 'DEX'>('ALL');
  const ranked = rankIntel(
    intelOpportunities().filter((o) => lane === 'ALL' || o.lane === lane),
  ).slice(0, 6);
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>🧠 Intelligence Fabric — Earning + DEX</Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        {s.total} ranked ({s.earning} earning · {s.dex} DEX) · {s.unknownProfitability} profitability UNKNOWN
        (never $0) · CAN_EXECUTE=false · no guaranteed returns.
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        Audit (depth-3, measured): integrity {audit.integrity} · evidence {audit.evidenceCoverage.named}/{audit.evidenceCoverage.measured} named ·
        {' '}{audit.gapProfile.anyUnknown} records carry an UNKNOWN component · live NOT_CONNECTED {audit.seams.liveNotConnected}/{audit.total} ·
        proposals PROPOSED_NOT_ASSIGNED {audit.proposals.proposedNotAssigned}/{audit.total} · workers {audit.workers}.
      </Text>
      <View style={shellStyles.chipRow}>
        {(['ALL', 'EARNING', 'DEX'] as const).map((l) => (
          <Pressable key={l} accessibilityRole="button" accessibilityLabel={l}
            accessibilityState={{ selected: lane === l }} onPress={() => setLane(l)}
            style={[shellStyles.chip, { minHeight: touch.min }, lane === l && { borderColor: colors.borderActive }]}>
            <Text style={{ color: colors.textPrimary, fontSize: 12 }}>{l}</Text>
          </Pressable>
        ))}
      </View>
      {ranked.map((o, i) => (
        <Text key={o.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>#{i + 1} {o.title}</Text>
          {' '}· {o.lane} · {o.truth} · profit {o.components.profitability.state} · reliability{' '}
          {o.components.reliability.state} · risk {o.components.risk.state} · effort{' '}
          {o.components.effort.state} · hardware {o.components.hardware.state}
          {' '}· <Text style={{ color: colors.purpleAi }}>⭐ {o.assignmentProposal.tribe} proposed</Text>
        </Text>
      ))}
      {CAPITAL_LADDER.map((st) => (
        <Text key={st.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.gold, fontWeight: '600' }}>{st.stage}. {st.title}</Text>
          {' '}— {st.honestRange}
        </Text>
      ))}
      <Text style={{ color: colors.yellowCaution, fontWeight: '700', fontSize: 12 }}>🔒 Strategies + Risks — tight lock</Text>
      {STRATEGY_PLAYS.map((pl) => (
        <Text key={pl.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>{pl.title}</Text>
          {' '}— downside: {pl.downside} Scale gate: {pl.scaleGate}
        </Text>
      ))}
      {RISK_LOCKS.map((r) => (
        <Text key={r.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.yellowCaution, fontWeight: '600' }}>{r.title}:</Text> {r.rule}
        </Text>
      ))}
      <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>Never guarantee never-losing. {s.note}</Text>
    </View>
  );
}

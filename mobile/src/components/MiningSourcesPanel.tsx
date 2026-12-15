import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import { colors, touch } from '../theme/tokens';
import {
  MINING_SOURCES, MINING_CLOUD_WARNING, miningSourcesSummary,
  type MiningSourceKind,
} from '../../../packages/knowledge-data/src/mining-sources';

/** Mining Sources — same shared registry as web. LIVE_PROBED
 * only with keyless probe evidence; KEY_REQUIRED seams hold no
 * keys; cloud mining zero catalogued. 44px targets. */
const KINDS: MiningSourceKind[] = [
  'NETWORK_API', 'POOL_PUBLIC_API', 'POOL_ACCOUNT_API', 'PUBLIC_RPC',
  'MINING_APP', 'PROFITABILITY_INPUT', 'AGGREGATOR',
];

export default function MiningSourcesPanel() {
  const [kind, setKind] = useState<MiningSourceKind>('NETWORK_API');
  const summary = miningSourcesSummary();
  const rows = MINING_SOURCES.filter((s) => s.kind === kind);
  return (
    <View style={shellStyles.card}>
      <Text style={shellStyles.cardTitle}>⛏ Mining Sources — APIs · Pools · RPC</Text>
      <Text style={shellStyles.body}>
        {summary.total} sources · {summary.byState.LIVE_PROBED ?? 0} live-probed ·{' '}
        {summary.byState.KEY_REQUIRED ?? 0} key-required (no keys held) · cloud mining: 0
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {KINDS.map((k) => (
          <Pressable
            key={k}
            onPress={() => setKind(k)}
            accessibilityRole="button"
            accessibilityState={{ selected: kind === k }}
            style={{
              minHeight: touch.min, justifyContent: 'center', borderRadius: 999,
              borderWidth: 1, paddingHorizontal: 12,
              borderColor: kind === k ? colors.gold : colors.border,
            }}
          >
            <Text style={{ color: kind === k ? colors.gold : colors.textMuted, fontSize: 12 }}>
              {k} ({summary.byKind[k] ?? 0})
            </Text>
          </Pressable>
        ))}
      </View>
      {rows.map((s) => (
        <View key={s.id} style={{ marginTop: 8 }}>
          <Text style={shellStyles.body}>
            {s.name} — {s.coins.join(' · ')} — {s.state}
          </Text>
          {s.risk ? <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>⚠ {s.risk}</Text> : null}
        </View>
      ))}
      <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 8 }}>
        {MINING_CLOUD_WARNING.rule}
      </Text>
    </View>
  );
}

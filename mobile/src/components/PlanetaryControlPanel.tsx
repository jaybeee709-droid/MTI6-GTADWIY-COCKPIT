import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '../theme/tokens';
import { PCC_LAYERS, PCC_VIEW_MODES, PCC_WORLDS, pccAlertCenterRows, pccLayerCensus } from '../../../packages/knowledge-data/src/planetary-control-center';
import { PCC_LAYERS, PCC_VIEW_MODES, PCC_WORLDS, pccAlertCounts, pccLayerCensus } from '../../../packages/knowledge-data/src/planetary-control-center';
import { GLOBE_EARTH_LAYERS } from '../../../packages/knowledge-data/src/globe-layers';

/** Planetary Control Center parity: same registry, honest states.
 * Mobile map engine NOT_CONNECTED — toggles are visibility only. */
export default function PlanetaryControlPanel() {
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(PCC_LAYERS.map((l) => [l.id, l.defaultOn])));
  const census = pccLayerCensus();
  const alertRows = pccAlertCenterRows([]);
  return (
    <View style={styles.card}>
      <Text style={styles.title}>PLANETARY CONTROL CENTER</Text>
      <Text style={styles.sub}>Worlds: {PCC_WORLDS.map((w) => w.label).join(' · ')}</Text>
      <Text style={styles.sub}>Layers {census.live} LIVE · {census.partial} PARTIAL · {census.notConnected} NOT_CONNECTED of {census.total}. Mobile map engine NOT_CONNECTED — nothing renders fake.</Text>
      <Text style={styles.sub}>Alert Center (no alert store mirrored to mobile): {alertRows.map((r) => `${r.category} ${r.state === 'NOT_CONNECTED' ? 'NOT_CONNECTED' : r.count}`).join(' · ')} — never fake zeros.</Text>
      <Text style={styles.sub}>Layers {census.live} LIVE · {census.partial} PARTIAL · {census.notConnected} NOT_CONNECTED of {census.total} (web seam states). Mobile map engine NOT_CONNECTED — nothing renders fake. Counts unavailable read —, never zero. Crypto sphere-only (D6), no crypto pins.</Text>
      <Text style={styles.sub}>Alert Center: {counts.total} recorded · {counts.verifiedActive} verified active (derived, never fabricated).</Text>
      <Text style={styles.sub}>Earth layers (derived rollup of the toggle groups): {GLOBE_EARTH_LAYERS.map((e) => `${e.label} ${e.state} (${e.census.live}L/${e.census.partial}P/${e.census.notConnected}NC of ${e.census.total})`).join(' · ')}</Text>
      {PCC_LAYERS.map((l) => (
        <Pressable key={l.id} accessibilityRole="button" accessibilityState={{ selected: !!on[l.id] }}
          accessibilityLabel={`${l.label} layer ${l.state}`} onPress={() => setOn((v) => ({ ...v, [l.id]: !v[l.id] }))} style={styles.row}>
          <Text style={styles.label}>{l.icon} {l.label}</Text>
          <Text style={styles.state}>{l.state} · {on[l.id] ? 'ON' : 'OFF'}</Text>
        </Pressable>
      ))}
      <Text style={styles.sub}>View modes: {PCC_VIEW_MODES.length} aliases of the 28 globe modes — open the View Modes sheet.</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: colors.blueElectric, borderRadius: radius.card, padding: spacing.s4, gap: spacing.s2, backgroundColor: colors.panel },
  title: { color: colors.textPrimary, fontSize: fontSize.body, fontWeight: '700' },
  sub: { color: colors.textMuted, fontSize: fontSize.caption },
  row: { minHeight: 44, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, paddingHorizontal: spacing.s2 },
  label: { color: colors.textPrimary, fontSize: fontSize.body },
  state: { color: colors.textMuted, fontSize: fontSize.caption, fontFamily: 'monospace' },
});

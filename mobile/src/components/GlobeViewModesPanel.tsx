import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing, touch } from '../theme/tokens';
import {
  GLOBE_VIEW_MODES,
  globeModeCensus,
  globeModeUnavailable,
} from '../../../packages/knowledge-data/src/globe-view-modes';

/**
 * Globe View Modes — mobile parity card (Lane Y, Dec 14, 2026).
 * Single-home registry in packages/knowledge-data; web orb is the
 * applying surface. No terrain/map engine is connected on mobile
 * yet, so selecting a mode here shows its honest state and changes
 * nothing — mobile application reads NOT_CONNECTED. FUTURE modes
 * never apply anywhere.
 */
export default function GlobeViewModesPanel() {
  const [selected, setSelected] = useState<string | null>(null);
  const census = globeModeCensus();
  const active = GLOBE_VIEW_MODES.find((m) => m.id === selected) ?? null;
  return (
    <View>
      <Text style={styles.heading}>View modes</Text>
      <Text style={styles.caption}>
        {census.live} live · {census.partial} partial · {census.future} future of {census.total} modes
        on web. Mobile map engine NOT_CONNECTED — selecting a mode here shows its honest state and
        changes nothing.
      </Text>
      <View style={styles.grid}>
        {GLOBE_VIEW_MODES.map((mode) => (
          <Pressable
            key={mode.id}
            accessibilityRole="button"
            accessibilityLabel={`Globe mode ${mode.label}, ${mode.state}`}
            accessibilityState={{ selected: selected === mode.id }}
            onPress={() => setSelected(mode.id)}
            style={[
              styles.chip,
              mode.state === 'FUTURE' && styles.chipFuture,
              selected === mode.id && styles.chipActive,
            ]}
          >
            <Text style={styles.chipLabel}>
              {selected === mode.id ? '▸ ' : ''}
              {mode.label}
            </Text>
            <Text
              style={[
                styles.chipState,
                mode.state === 'LIVE' && styles.stateLive,
                mode.state === 'PARTIAL' && styles.statePartial,
              ]}
            >
              {mode.state}
            </Text>
          </Pressable>
        ))}
      </View>
      {active ? (
        <View>
          <Text style={styles.caption}>
            {active.label}: {active.blurb}
          </Text>
          {globeModeUnavailable(active, null).map((u) => (
            <Text key={u} style={styles.unavailable}>
              ▸ {u}
            </Text>
          ))}
          {(active.notClaimed ?? []).map((u) => (
            <Text key={u} style={styles.caption}>
              ▸ NOT CLAIMED: {u}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { color: colors.textPrimary, fontSize: fontSize.title, fontWeight: '700', marginBottom: spacing.s2 },
  caption: { color: colors.textMuted, fontSize: fontSize.caption, lineHeight: 17, marginTop: spacing.s2 },
  unavailable: { color: colors.yellowCaution, fontSize: fontSize.caption, lineHeight: 17, marginTop: spacing.s1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2, marginTop: spacing.s2 },
  chip: {
    minHeight: touch.min,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingHorizontal: spacing.s3,
    paddingVertical: spacing.s2,
  },
  chipActive: { borderColor: colors.blueElectric, backgroundColor: colors.panelRaised },
  chipFuture: { borderStyle: 'dashed' },
  chipLabel: { color: colors.textPrimary, fontSize: fontSize.caption, fontWeight: '700' },
  chipState: { color: colors.textMuted, fontSize: fontSize.floor, fontWeight: '700', marginTop: 2 },
  stateLive: { color: colors.blueElectric },
  statePartial: { color: colors.yellowCaution },
});

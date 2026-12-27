import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '../theme/tokens';
import {
  GTADWIY_CONSTRUCTION_SITES,
  GTADWIY_DISTRICTS,
  gtadwiyDistrictCensus,
} from '../../../packages/knowledge-data/src/gtadwiy-depth';

// GTADWIY mobile parity card (owner Dec 14, 2026). Free-roam layer
// over the World Engine; shell only on mobile — interiors, presence
// and shopping honestly NOT_CONNECTED, checkpoints live on web
// local-recorded state. No fake avatars, no purchasing.
export default function GtadwiyCard() {
  const [started, setStarted] = useState(false);
  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>YAHAWAH'S WORLD · FREE ROAM LAYER</Text>
      <Text style={styles.logo} accessibilityRole="header">YAHAWAH'S WORLD</Text>
      <Text style={styles.tagline}>Grand Theft AI: Do What Is Yours</Text>
      <Text style={styles.note}>Conceptual shell — not photorealistic imagery. World Engine is the reality layer; Yahawah's World roams on top.</Text>
      {!started ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Yahawah's World START"
          onPress={() => setStarted(true)}
          style={styles.startBtn}
        >
          <Text style={styles.startText}>START</Text>
        </Pressable>
      ) : (
        <View style={styles.menu}>
          {['CONTINUE', 'NEW GAME', 'LOAD CHECKPOINT', 'FREE ROAM', 'SETTINGS', 'EXIT TO COCKPIT'].map((item) => (
            <View key={item} style={styles.menuRow}>
              <Text style={styles.menuText}>{item}</Text>
              <Text style={styles.menuState}>
                {item === 'FREE ROAM' ? 'shell' : item === 'EXIT TO COCKPIT' ? 'close sheet' : 'web-recorded'}
              </Text>
            </View>
          ))}
          <Text style={styles.note}>
            Simulated interiors/shops/travel/avatars/city built in game; real versions NOT_CONNECTED, no real purchasing.
            Checkpoints are local-recorded on web; empty means empty.
          </Text>
          <Text style={styles.note}>
            Districts (recorded cockpit data): {gtadwiyDistrictCensus().districts} districts ·{' '}
            {gtadwiyDistrictCensus().buildings} buildings = recorded screens ·{' '}
            {GTADWIY_CONSTRUCTION_SITES.length} construction sites NOT_CONNECTED.
          </Text>
          {GTADWIY_DISTRICTS.map((d) => (
            <View key={d.id} style={styles.menuRow}>
              <Text style={styles.menuText}>{d.label}</Text>
              <Text style={styles.menuState}>{d.buildings.length} buildings</Text>
            </View>
          ))}
          <Text style={styles.note}>
            Checkpoint quests + STAR roaming progress are recorded on web local state; mobile progress
            NOT_CONNECTED — nothing seeded, empty means empty.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.blueElectric,
    borderRadius: radius.sheet,
    backgroundColor: '#000814',
    padding: spacing.s4,
    gap: spacing.s2,
  },
  kicker: { color: colors.blueElectric, fontSize: fontSize.caption, fontWeight: '700', letterSpacing: 2 },
  logo: { color: '#FFFFFF', fontSize: 36, fontWeight: '900', letterSpacing: 2 },
  tagline: { color: colors.gold, fontSize: fontSize.body, fontWeight: '700' },
  note: { color: colors.textMuted, fontSize: fontSize.caption },
  startBtn: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.blueElectric,
    borderRadius: radius.card,
    paddingVertical: spacing.s3,
  },
  startText: { color: '#FFFFFF', fontWeight: '800', letterSpacing: 3 },
  menu: { gap: spacing.s2 },
  menuRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingHorizontal: spacing.s3,
  },
  menuText: { color: '#FFFFFF', fontWeight: '700', letterSpacing: 1 },
  menuState: { color: colors.yellowCaution, fontSize: fontSize.caption },
});

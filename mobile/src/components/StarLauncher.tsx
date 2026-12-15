import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontSize, touch } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import {
  STAR_LAUNCHER_TOKEN,
  launcherClearance,
  type StarLauncherState,
} from '../../../packages/knowledge-data/src/parity-surface';
import { loadOrbLayout, miniOrbItems, miniOrbPositions, nextOrbLayout, saveOrbLayout, type MiniOrbItem, type OrbLayout } from '../../../packages/knowledge-data/src/orb-mini-orbs';

/** Colour law (Daniel 2026-12-12): purple idle, electric blue
 *  active (STAR open/talking), red ONLY for a CONFIRMED +
 *  ACTIVE urgent alert. The state rule itself lives in the
 *  shared single home (parity-surface starLauncherState) so
 *  phone/tablet/web cannot drift; this component only maps the
 *  shared token to the mobile palette. No confirmed-alert
 *  source is connected on mobile yet, so urgent is unreachable
 *  in the app today — the state exists so wiring a real alert
 *  source cannot accidentally paint red for anything less. */
const TOKEN_PALETTE: Record<string, { border: string; bg: string; shadow: string }> = {
  'star-violet': { border: colors.purpleAi, bg: colors.starDeepB, shadow: colors.purpleAi },
  'star-electric-blue': { border: colors.blueElectric, bg: colors.blueDeep, shadow: colors.blueElectric },
  'alert-red-confirmed-only': { border: colors.redAlarm, bg: colors.redAlarmSurface, shadow: colors.redAlarm },
};

interface Props {
  onPress: () => void;
  state?: StarLauncherState;
  activeWorld?: string;
  onMiniOrb?: (item: MiniOrbItem) => void;
}

/**
 * The persistent STAR launcher — mirrors the web cockpit:
 * bottom-right circle, purple at rest, electric blue while
 * STAR is open, red only for confirmed urgent alerts. Stays
 * visible above the panel while active (tap closes STAR), so
 * the workspace behind Focus Mode is never lost.
 */
export default function StarLauncher({ onPress, state = 'idle', activeWorld = 'globe', onMiniOrb }: Props) {
  const [miniOpen, setMiniOpen] = React.useState(false);
  const [orbLayout, setOrbLayout] = React.useState<OrbLayout>(() => loadOrbLayout());
  const miniItems = miniOrbItems({ activeWorld, alertState: state === 'urgent' ? 'ACTIVE' : 'NONE', starBusy: false, starOpen: state === 'active' });
  const miniPos = miniOrbPositions(orbLayout, miniItems.length);
  const layout = useResponsive();
  const insets = useSafeAreaInsets();
  const clearance = launcherClearance(layout, insets.bottom, insets.right);
  const palette = TOKEN_PALETTE[STAR_LAUNCHER_TOKEN[state]];
  return (
    <>
    {miniOpen && (
      <View pointerEvents="box-none" style={[styles.miniWrap, { bottom: clearance.bottom + 28, right: clearance.right + 28 }]}>
        {miniItems.map((item, i) => (
          <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.label}
            onPress={() => { setMiniOpen(false); if (item.id === 'chat') onPress(); else onMiniOrb?.(item); }}
            style={[styles.miniOrb, { left: miniPos[i].x - 24, top: miniPos[i].y - 24, borderColor: item.color }]}>
            <Text style={styles.miniGlyph}>{item.glyph}</Text>
            <Text style={styles.miniLabel} numberOfLines={1}>{item.label.toUpperCase()}</Text>
          </Pressable>
        ))}
        <Pressable accessibilityRole="button" accessibilityLabel={`Orb layout ${orbLayout}`}
          onPress={() => { const n = nextOrbLayout(orbLayout); setOrbLayout(n); saveOrbLayout(n); }}
          style={[styles.layoutBtn, { left: -170, top: -170 }]}>
          <Text style={styles.miniLabel}>{orbLayout.toUpperCase()} ⇄</Text>
        </Pressable>
      </View>
    )}
    <Pressable
      onPress={() => { if (state === 'active') onPress(); else setMiniOpen((v) => !v); }}
      accessibilityRole="button"
      accessibilityState={{ expanded: miniOpen || state === 'active' }}
      accessibilityLabel={
        state === 'active' ? 'Close STAR' : state === 'urgent' ? 'Open STAR — confirmed urgent alert' : 'Open STAR'
      }
      style={({ pressed }) => [
        styles.launcher,
        {
          bottom: clearance.bottom,
          right: clearance.right,
          borderColor: palette.border,
          backgroundColor: palette.bg,
          shadowColor: palette.shadow,
          zIndex: state === 'active' ? 210 : 130,
        },
        pressed && styles.launcherPressed,
      ]}
    >
      <Text style={styles.glyph}>✨</Text>
    </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  launcher: {
    position: 'absolute',
    right: 16,
    bottom: 92, // clears the bottom tab bar
    width: touch.starLauncher,
    height: touch.starLauncher,
    borderRadius: touch.starLauncher / 2,
    borderWidth: 2,
    borderColor: colors.purpleAi,
    backgroundColor: colors.starDeepB,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.purpleAi,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
    zIndex: 130, // web --z-star-launcher
  },
  launcherPressed: {
    opacity: 0.85,
  },
  glyph: { fontSize: 24 },
  miniWrap: { position: 'absolute', width: 1, height: 1, zIndex: 140 },
  miniOrb: { position: 'absolute', width: 48, height: 48, borderRadius: 24, borderWidth: 2, backgroundColor: colors.miniOrbBg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  miniGlyph: { fontSize: 14, lineHeight: 16 },
  miniLabel: { color: colors.textWhite, fontSize: fontSize.floor, fontWeight: '700' },
  layoutBtn: { position: 'absolute', minWidth: touch.min, minHeight: touch.min, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: colors.layoutBtnBorder, backgroundColor: colors.layoutBtnBg, paddingHorizontal: 8, paddingVertical: 5 },
});

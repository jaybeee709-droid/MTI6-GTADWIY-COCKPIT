import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import {
  STAR_LAUNCHER_TOKEN,
  type StarLauncherState,
} from '../../../packages/knowledge-data/src/parity-surface';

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
  'alert-red-confirmed-only': { border: colors.redAlarm, bg: '#3a0f16', shadow: colors.redAlarm },
};

interface Props {
  onPress: () => void;
  state?: StarLauncherState;
}

/**
 * The persistent STAR launcher — mirrors the web cockpit:
 * bottom-right circle, purple at rest, electric blue while
 * STAR is open, red only for confirmed urgent alerts. Stays
 * visible above the panel while active (tap closes STAR), so
 * the workspace behind Focus Mode is never lost.
 */
export default function StarLauncher({ onPress, state = 'idle' }: Props) {
  const layout = useResponsive();
  const palette = TOKEN_PALETTE[STAR_LAUNCHER_TOKEN[state]];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: state === 'active' }}
      accessibilityLabel={
        state === 'active' ? 'Close STAR' : state === 'urgent' ? 'Open STAR — confirmed urgent alert' : 'Open STAR'
      }
      style={({ pressed }) => [
        styles.launcher,
        {
          bottom: layout.isTablet ? 24 : 92,
          right: layout.isTablet ? 24 : 16,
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
  glyph: {
    fontSize: 24,
  },
});

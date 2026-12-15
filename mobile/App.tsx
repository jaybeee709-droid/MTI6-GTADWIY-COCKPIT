import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import StarLauncher from './src/components/StarLauncher';
import {
  closeFocus,
  openFocus,
  starLauncherState,
  type FocusSession,
} from '../packages/knowledge-data/src/parity-surface';
import StarPanel, { sendToStar } from './src/components/StarPanel';
import { currentOrbWorld, openOrbWorld } from './src/navigation/navigationRef';
import type { MiniOrbItem } from '../packages/knowledge-data/src/orb-mini-orbs';
import { colors } from './src/theme/tokens';

/**
 * MTI6 Mobile Cockpit — phone + tablet, same setup as web.
 *
 * A native interface into the same canonical platform as the web
 * cockpit, sharing contracts from packages/knowledge-data. The
 * STAR launcher floats above every screen (purple idle, electric
 * blue active, red only for confirmed urgent alerts — none
 * connected yet, so never red today), exactly as STAR stays
 * reachable across the web command deck.
 */
export default function App() {
  // Focus Mode (shared parity-surface contract): opening STAR
  // preserves the workspace exactly — the navigator underneath
  // never unmounts, it only fades — and closing restores it
  // bit-for-bit via closeFocus. The preserved snapshot is the
  // opaque workspace identity; no state is mutated while open.
  const [focus, setFocus] = useState<FocusSession<string> | null>(null);
  const starOpen = focus !== null;
  const toggleStar = () =>
    setFocus((cur) => (cur ? (closeFocus(cur), null) : openFocus('workspace-preserved')));
  // STAR mini-orbs wired (census gap Dec 15, 2026): world orbs
  // route via the root navigation ref, prompt orbs open STAR and
  // deliver the prompt to the local brain, collapse just closes
  // the fan. Voice stays NOT_CONNECTED inside the panel — the
  // Talk orb opens the honest text thread, never fake audio.
  const [orbWorld, setOrbWorld] = useState('globe');
  const handleMiniOrb = (item: MiniOrbItem) => {
    if (item.id === 'collapse') return;
    if (item.world) {
      if (openOrbWorld(item.world)) setOrbWorld(item.world);
      return;
    }
    if (item.prompt) {
      sendToStar(item.prompt);
      setFocus((cur) => cur ?? openFocus('workspace-preserved'));
    }
  };
  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <View style={[styles.workspace, starOpen && styles.workspaceFaded]}>
          <RootNavigator />
        </View>
        <StarLauncher
          state={starLauncherState({ panelOpen: starOpen, confirmedActiveAlert: false })}
          activeWorld={orbWorld}
          onPress={() => { setOrbWorld(currentOrbWorld()); toggleStar(); }}
          onMiniOrb={handleMiniOrb}
        />
        <StarPanel visible={starOpen} onClose={toggleStar} />
        <StatusBar style="light" />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgVoid,
  },
  workspace: { flex: 1 },
  // Faded preserved workspace behind STAR Focus Mode (RN has no
  // blur without a native dep; fade is the honest equivalent).
  workspaceFaded: { opacity: 0.45 },
});

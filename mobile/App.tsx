import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import StarLauncher, { starLauncherState } from './src/components/StarLauncher';
import StarPanel from './src/components/StarPanel';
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
  const [starOpen, setStarOpen] = useState(false);
  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <RootNavigator />
        <StarLauncher
          state={starLauncherState({ panelOpen: starOpen, confirmedUrgentAlert: false })}
          onPress={() => setStarOpen((open) => !open)}
        />
        <StarPanel visible={starOpen} onClose={() => setStarOpen(false)} />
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
});

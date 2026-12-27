import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer, DarkTheme, type Theme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../theme/tokens';
import type { DeckTabParamList, RootStackParamList } from './types';
import GlobeScreen from '../screens/GlobeScreen';
import SectionsScreen from '../screens/SectionsScreen';
import CryptoWorldScreen from '../screens/CryptoWorldScreen';
import BotOperationsScreen from '../screens/BotOperationsScreen';
import OpportunitiesScreen from '../screens/OpportunitiesScreen';
import EarningsScreen from '../screens/EarningsScreen';
import PositionsScreen from '../screens/PositionsScreen';
import EncyclopediaScreen from '../screens/EncyclopediaScreen';
import OperationsScreen from '../screens/OperationsScreen';
import AccountsScreen from '../screens/AccountsScreen';
import SecurityScreen from '../screens/SecurityScreen';
import SettingsScreen from '../screens/SettingsScreen';
import GtadwiyScreen from '../screens/GtadwiyScreen';
import KnowledgeScreen from '../screens/KnowledgeScreen';
import UrbanWalletScreen from '../screens/UrbanWalletScreen';
import MissionTasksScreen from '../screens/MissionTasksScreen';
import MissionProjectsScreen from '../screens/MissionProjectsScreen';
import CockpitStatusScreen from '../screens/CockpitStatusScreen';
import CryptoWorkspacesScreen from '../screens/CryptoWorkspacesScreen';
import ResourceTrackerScreen from '../screens/ResourceTrackerScreen';
import BotProfileScreen from '../screens/BotProfileScreen';
import MoneyRadarScreen from '../screens/MoneyRadarScreen';
import OpportunityDashboardScreen from '../screens/OpportunityDashboardScreen';
import CryptoMarketScreen from '../screens/CryptoMarketScreen';
import WebBotWorkScreen from '../screens/WebBotWorkScreen';
import DataAnalyticsScreen from '../screens/DataAnalyticsScreen';
import { navigationRef } from './navigationRef';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../theme/useResponsive';
import {
  tabBarHeightWithInset,
} from '../../../packages/knowledge-data/src/parity-surface';

const Tab = createBottomTabNavigator<DeckTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bgVoid,
    card: colors.panel,
    text: colors.textPrimary,
    border: colors.border,
    primary: colors.blueElectric,
    notification: colors.redAlarm,
  },
};

function tabIcon(glyph: string) {
  return function TabIcon() {
    return <Text accessible={false} style={{ fontSize: 19 }}>{glyph}</Text>;
  };
}

function DeckTabs() {
  const layout = useResponsive();
  const insets = useSafeAreaInsets();
  const rail = layout.tabPosition === 'left';
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarPosition: layout.tabPosition,
        tabBarStyle: {
          backgroundColor: colors.panel,
          borderTopColor: colors.border,
          borderRightColor: colors.border,
          height: rail ? undefined : tabBarHeightWithInset(insets.bottom),
          width: rail ? 92 : undefined,
          paddingBottom: rail ? 6 : 6 + insets.bottom,
          paddingTop: rail ? 24 : 4,
        },
        tabBarActiveTintColor: colors.blueElectric,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
        tabBarItemStyle: { minHeight: 44 },
      }}
    >
      <Tab.Screen
        name="Globe"
        component={GlobeScreen}
        options={{ title: 'Globe', tabBarAccessibilityLabel: 'Globe', tabBarIcon: tabIcon('🌐') }}
      />
      <Tab.Screen
        name="CryptoWorld"
        component={CryptoWorldScreen}
        options={{ title: 'Crypto', tabBarAccessibilityLabel: 'Crypto World', tabBarIcon: tabIcon('₿') }}
      />
      <Tab.Screen
        name="BotOperations"
        component={BotOperationsScreen}
        options={{ title: 'Bots', tabBarAccessibilityLabel: 'Bot Operations', tabBarIcon: tabIcon('🤖') }}
      />
      <Tab.Screen
        name="Opportunities"
        component={OpportunitiesScreen}
        options={{ title: 'Opps', tabBarAccessibilityLabel: 'Opportunities', tabBarIcon: tabIcon('🎯') }}
      />
      <Tab.Screen
        name="Sections"
        component={SectionsScreen}
        options={{ title: 'Deck', tabBarAccessibilityLabel: 'All Sections deck', tabBarIcon: tabIcon('☰') }}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.panel },
          headerTintColor: colors.blueElectric,
          headerTitleStyle: { color: colors.textPrimary, fontWeight: '700' },
          contentStyle: { backgroundColor: colors.bgVoid },
        }}
      >
        <Stack.Screen name="Deck" component={DeckTabs} options={{ headerShown: false }} />
        <Stack.Screen name="Earnings" component={EarningsScreen} options={{ title: 'Earnings' }} />
        <Stack.Screen
          name="Positions"
          component={PositionsScreen}
          options={{ title: 'Positions & Assets' }}
        />
        <Stack.Screen
          name="Encyclopedia"
          component={EncyclopediaScreen}
          options={{ title: 'Encyclopedia' }}
        />
        <Stack.Screen
          name="Operations"
          component={OperationsScreen}
          options={{ title: 'Operations' }}
        />
        <Stack.Screen
          name="Accounts"
          component={AccountsScreen}
          options={{ title: 'Accounts & Finance' }}
        />
        <Stack.Screen name="Security" component={SecurityScreen} options={{ title: 'Security' }} />
        <Stack.Screen name="Gtadwiy" component={GtadwiyScreen} options={{ title: "Yahawah's World" }} />
        <Stack.Screen name="Knowledge" component={KnowledgeScreen} options={{ title: 'Knowledge' }} />
        <Stack.Screen
          name="UrbanWallet"
          component={UrbanWalletScreen}
          options={{ title: 'Urban Wallet' }}
        />
        <Stack.Screen
          name="MissionTasks"
          component={MissionTasksScreen}
          options={{ title: 'Mission Control Tasks' }}
        />
        <Stack.Screen
          name="MissionProjects"
          component={MissionProjectsScreen}
          options={{ title: 'Mission Control Projects' }}
        />
        <Stack.Screen
          name="CockpitStatus"
          component={CockpitStatusScreen}
          options={{ title: 'Cockpit Status' }}
        />
        <Stack.Screen
          name="CryptoWorkspaces"
          component={CryptoWorkspacesScreen}
          options={{ title: 'Crypto Workspaces' }}
        />
        <Stack.Screen
          name="ResourceTracker"
          component={ResourceTrackerScreen}
          options={{ title: 'Resource Tracker' }}
        />
        <Stack.Screen name="BotProfile" component={BotProfileScreen} options={{ title: 'Bot Profile' }} />
        <Stack.Screen name="MoneyRadar" component={MoneyRadarScreen} options={{ title: 'Money Radar' }} />
        <Stack.Screen
          name="OpportunityDashboard"
          component={OpportunityDashboardScreen}
          options={{ title: 'Opportunity Dashboard' }}
        />
        <Stack.Screen name="CryptoMarket" component={CryptoMarketScreen} options={{ title: 'Crypto Market' }} />
        <Stack.Screen name="WebBotWork" component={WebBotWorkScreen} options={{ title: 'Web — Bot Work' }} />
        <Stack.Screen name="DataAnalytics" component={DataAnalyticsScreen} options={{ title: 'Data Analytics' }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

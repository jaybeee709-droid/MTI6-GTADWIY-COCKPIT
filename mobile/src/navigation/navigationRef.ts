import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from './types';
import { sections, type SectionDef } from '../data/sections';

/**
 * Root navigation handle for surfaces that live OUTSIDE the
 * NavigationContainer (STAR launcher mini-orbs in App.tsx).
 * Census gap closed Dec 15, 2026: mini-orbs were rendered but
 * unwired because no handle existed where the handler lives.
 */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

/** Open a canonical section from outside the container: tab
 *  sections nest under Deck, stack sections push directly. */
export function openSectionFromRoot(section: SectionDef): boolean {
  if (!navigationRef.isReady()) return false;
  if (section.target.kind === 'tab') {
    navigationRef.navigate('Deck', { screen: section.target.tab } as never);
  } else {
    navigationRef.navigate(section.target.screen as never);
  }
  return true;
}

/** Web world id (mini-orb contract) → mobile section id.
 *  Ids differ by design; this table is the one translation. */
export const ORB_WORLD_TO_SECTION: Record<string, string> = {
  globe: 'globe',
  'crypto-workspaces': 'crypto-workspaces',
  'resource-tracker': 'resource-tracker',
  'bot-profile': 'bot-profile',
  crypto: 'crypto-world',
  earnings: 'earnings',
  bots: 'bot-ops',
  security: 'security',
  wallet: 'urban-wallet',
  gtadwiy: 'gtadwiy',
  knowledge: 'knowledge',
  'mission-tasks': 'mission-tasks',
  'mission-projects': 'mission-projects',
  'cockpit-status': 'cockpit-status',
  'money-radar': 'money-radar',
  'opportunity-dashboard': 'opportunity-dashboard',
  'crypto-market': 'crypto-market',
  'web-bot-work': 'web-bot-work',
  'data-analytics': 'data-analytics',
};

export function openOrbWorld(world: string): boolean {
  const sectionId = ORB_WORLD_TO_SECTION[world];
  const section = sections.find((s) => s.id === sectionId);
  return section ? openSectionFromRoot(section) : false;
}

/** Current route name → orb world id, so the fan drops the
 *  world already on screen (was hardcoded to globe). */
const ROUTE_TO_ORB_WORLD: Record<string, string> = {
  Globe: 'globe',
  CryptoWorld: 'crypto-workspaces',
  BotOperations: 'bots',
  Earnings: 'earnings',
  Security: 'security',
  UrbanWallet: 'wallet',
  Gtadwiy: 'gtadwiy',
  Knowledge: 'knowledge',
  MissionTasks: 'mission-tasks',
  MissionProjects: 'mission-projects',
  CockpitStatus: 'cockpit-status',
  CryptoWorkspaces: 'crypto-workspaces',
  ResourceTracker: 'resource-tracker',
  BotProfile: 'bot-profile',
  MoneyRadar: 'money-radar',
  OpportunityDashboard: 'opportunity-dashboard',
  CryptoMarket: 'crypto-market',
  WebBotWork: 'web-bot-work',
  DataAnalytics: 'data-analytics',
};

export function currentOrbWorld(): string {
  if (!navigationRef.isReady()) return 'globe';
  const route = navigationRef.getCurrentRoute();
  return (route && ROUTE_TO_ORB_WORLD[route.name]) || 'globe';
}

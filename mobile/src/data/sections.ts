/**
 * MTI6 Mobile Cockpit — the 25 canonical sections (11 original + GTADWIY, Knowledge,
 * Urban Wallet added Dec 15, 2026 closing the screen-census
 * mobile parity gaps, + Mission Control Tasks/Projects wave2 lane E
 * slice 1 reusing the existing MissionControlPanel — no new store;
 * + Cockpit Status slice 2, derived on-device census + measured storage;
 * + Wave 4: Crypto Workspaces / Resource Tracker / Bot Profile,
 * read-only over the existing registry facades — no new store;
 * + Wave 5: Money Radar / Opportunity Dashboard / Crypto Market,
 * read-only over the existing L3/L4 facades — no new store;
 * + Wave 6: Web — Bot Work / Data Analytics, the last two gaps,
 * read-only over registry/L3 facades — no new store, parity 25/25).
 *
 * This is navigation STRUCTURE only: names, order, glyphs and the
 * truthful shell state of each section. It is not platform
 * data — no Encyclopedia taxonomy, entity records, balances, or any
 * other canonical data are copied here. Every section's state is the
 * honest shell state of that section (shared-data panels inside a
 * section carry their own exact labels); an unwired source reads
 * NOT_CONNECTED, exactly as on web.
 */
import type { TruthState } from '../theme/tokens';
import type { DeckTabParamList, RootStackParamList } from '../navigation/types';

export type SectionTarget =
  | { kind: 'tab'; tab: keyof DeckTabParamList }
  | { kind: 'stack'; screen: keyof RootStackParamList };

export interface SectionDef {
  id: string;
  title: string;
  subtitle: string;
  glyph: string;
  target: SectionTarget;
  /** Honest shell state of this section (panels carry their own labels). */
  state: TruthState;
}

export const sections: SectionDef[] = [
  {
    id: 'globe',
    title: 'World Globe',
    subtitle: 'Home · master entry point',
    glyph: '🌐',
    target: { kind: 'tab', tab: 'Globe' },
    state: 'NOT_CONNECTED',
  },
  {
    id: 'crypto-world',
    title: 'Crypto World',
    subtitle: 'Activities, entities, intelligence',
    glyph: '₿',
    target: { kind: 'tab', tab: 'CryptoWorld' },
    state: 'UNVERIFIED',
  },
  {
    id: 'bot-ops',
    title: 'Bot Operations',
    subtitle: 'STAR · Tribes · workers',
    glyph: '🤖',
    target: { kind: 'tab', tab: 'BotOperations' },
    state: 'UNVERIFIED',
  },
  {
    id: 'opportunities',
    title: 'Opportunities',
    subtitle: 'Pipeline records — observation only',
    glyph: '🎯',
    target: { kind: 'tab', tab: 'Opportunities' },
    state: 'UNVERIFIED',
  },
  {
    id: 'earnings',
    title: 'Earnings',
    subtitle: 'Requires a connected financial authority',
    glyph: '📈',
    target: { kind: 'stack', screen: 'Earnings' },
    state: 'UNAVAILABLE',
  },
  {
    id: 'positions',
    title: 'Positions & Assets',
    subtitle: 'Wallets and holdings',
    glyph: '💼',
    target: { kind: 'stack', screen: 'Positions' },
    state: 'NOT_CONNECTED',
  },
  {
    id: 'encyclopedia',
    title: 'Encyclopedia',
    subtitle: 'Canonical knowledge backbone',
    glyph: '📚',
    target: { kind: 'stack', screen: 'Encyclopedia' },
    state: 'UNVERIFIED',
  },
  {
    id: 'operations',
    title: 'Operations',
    subtitle: 'Platform status and build record',
    glyph: '🛰',
    target: { kind: 'stack', screen: 'Operations' },
    state: 'UNVERIFIED',
  },
  {
    id: 'accounts',
    title: 'Accounts & Finance',
    subtitle: 'Wallet Intelligence summary',
    glyph: '🏦',
    target: { kind: 'stack', screen: 'Accounts' },
    state: 'NOT_CONNECTED',
  },
  {
    id: 'security',
    title: 'Security',
    subtitle: 'Angel Security',
    glyph: '🛡',
    target: { kind: 'stack', screen: 'Security' },
    state: 'UNVERIFIED',
  },
  {
    id: 'gtadwiy',
    title: 'GTADWIY',
    subtitle: 'Free-roam layer over the World Engine',
    glyph: '🎮',
    target: { kind: 'stack', screen: 'Gtadwiy' },
    state: 'UNVERIFIED',
  },
  {
    id: 'knowledge',
    title: 'Knowledge',
    subtitle: 'Notes, references & the record',
    glyph: '📚',
    target: { kind: 'stack', screen: 'Knowledge' },
    state: 'UNVERIFIED',
  },
  {
    id: 'urban-wallet',
    title: 'Urban Wallet',
    subtitle: 'Wallet & treasury — read-only, not connected',
    glyph: '👛',
    target: { kind: 'stack', screen: 'UrbanWallet' },
    state: 'NOT_CONNECTED',
  },
  {
    id: 'mission-tasks',
    title: 'Mission Control Tasks',
    subtitle: 'Mission Control task board — NO_DATA',
    glyph: '☑',
    target: { kind: 'stack', screen: 'MissionTasks' },
    state: 'NOT_CONNECTED',
  },
  {
    id: 'mission-projects',
    title: 'Mission Control Projects',
    subtitle: 'Mission Control project board — NO_DATA',
    glyph: '🗂',
    target: { kind: 'stack', screen: 'MissionProjects' },
    state: 'NOT_CONNECTED',
  },
  {
    id: 'cockpit-status',
    title: 'Cockpit Status',
    subtitle: 'Shell, data & connection status — measured on device',
    glyph: '🧭',
    target: { kind: 'stack', screen: 'CockpitStatus' },
    state: 'UNKNOWN',
  },
  {
    id: 'crypto-workspaces',
    title: 'Crypto Workspaces',
    subtitle: 'All recorded crypto workspaces — coverage, not activity',
    glyph: '🗂',
    target: { kind: 'stack', screen: 'CryptoWorkspaces' },
    state: 'UNVERIFIED',
  },
  {
    id: 'resource-tracker',
    title: 'Resource Tracker',
    subtitle: 'Provider registry & capability chains — usage UNKNOWN',
    glyph: '🧮',
    target: { kind: 'stack', screen: 'ResourceTracker' },
    state: 'UNKNOWN',
  },
  {
    id: 'bot-profile',
    title: 'Bot Profile',
    subtitle: 'Bot identities, roles & assignments — NOT_CONNECTED',
    glyph: '👤',
    target: { kind: 'stack', screen: 'BotProfile' },
    state: 'NOT_CONNECTED',
  },
  {
    id: 'money-radar',
    title: 'Money Radar',
    subtitle: 'Scan surface — feeds NOT_CONNECTED until a scan runs',
    glyph: '📡',
    target: { kind: 'stack', screen: 'MoneyRadar' },
    state: 'NOT_CONNECTED',
  },
  {
    id: 'opportunity-dashboard',
    title: 'Opportunity Dashboard',
    subtitle: 'Pipeline ends at PREPARED — costs UNKNOWN, nothing executes',
    glyph: '🔭',
    target: { kind: 'stack', screen: 'OpportunityDashboard' },
    state: 'UNVERIFIED',
  },
  {
    id: 'crypto-market',
    title: 'Crypto Market',
    subtitle: 'Market screens — feeds NOT_CONNECTED, observation only',
    glyph: '📊',
    target: { kind: 'stack', screen: 'CryptoMarket' },
    state: 'NOT_CONNECTED',
  },
  {
    id: 'web-bot-work',
    title: 'Web — Bot Work',
    subtitle: 'Web work queue for bots — queue NOT_CONNECTED, activity UNMEASURED',
    glyph: '🖥',
    target: { kind: 'stack', screen: 'WebBotWork' },
    state: 'NOT_CONNECTED',
  },
  {
    id: 'data-analytics',
    title: 'Data Analytics',
    subtitle: 'Charts & analysis — real data only, NO_DATA draws nothing',
    glyph: '📉',
    target: { kind: 'stack', screen: 'DataAnalytics' },
    state: 'NOT_CONNECTED',
  },
  {
    id: 'settings',
    title: 'Settings',
    subtitle: 'Mobile shell preferences',
    glyph: '⚙',
    target: { kind: 'stack', screen: 'Settings' },
    state: 'UNKNOWN',
  },
];

export function sectionById(id: string): SectionDef {
  const found = sections.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown section: ${id}`);
  return found;
}

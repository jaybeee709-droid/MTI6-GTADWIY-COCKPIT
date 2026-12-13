// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import { CryptoWorld } from './worlds/CryptoWorld';
import { WorldGlobe } from './worlds/WorldGlobe';
import { EarningsWorld } from './worlds/EarningsWorld';
import { BotOperations } from './worlds/BotOperations';
import { UrbanWallet } from './worlds/UrbanWallet';
import { OpportunitiesWorld, PositionsAssetsWorld, EncyclopediaWorld, SecurityWorld, SettingsWorld } from './worlds/OtherWorlds';
import { CockpitStatusScreen, KnowledgeScreen, MissionControlTasksScreen, MissionControlProjectsScreen, ResourceTrackerScreen, CryptoMarketScreen, BotProfileScreen, OperationsScreen, AccountsFinanceScreen, WebBotWorkScreen, DataAnalyticsScreen, CryptoWorkspacesScreen, MoneyRadarScreen, OpportunityDashboardScreen } from './screens';
import { focusOpportunity } from './screens/opportunity-dashboard-data';
import { WorldId } from './app-types';
import { WorldEngineMapPanel } from './worlds/WorldEngineMapPanel';
import { BotExpansionPanel } from './worlds/BotExpansionPanel';
import { type AppState } from './app-core';

export function WorldContent({ app, id }: { app: AppState; id: WorldId }) {
  const { appearance, handleSelectWorld, setActiveWorld, setWorkspaceFocus, updateAppearance, viewMode, workspaceFocus } = app;
    switch (id) {
      case 'globe':
        return <WorldGlobe onSelectWorld={handleSelectWorld} viewMode={viewMode} />;
      case 'crypto':
        return <CryptoWorld onOpenWorkspaces={() => setActiveWorld('crypto-workspaces')} onOpenWorld={setActiveWorld} />;
      case 'earnings':
        return (<><EarningsWorld onOpenWorld={setActiveWorld} /><WorldEngineMapPanel surface="earnings" /></>);
      case 'bots':
        return (<><BotOperations /><WorldEngineMapPanel surface="bot-ops" /><BotExpansionPanel surface="bot-ops" /></>);
      case 'wallet':
        return <UrbanWallet />;
      case 'opportunities':
        return (<><OpportunitiesWorld /><WorldEngineMapPanel surface="opportunities" /></>);
      case 'positions':
        return (<><PositionsAssetsWorld /><WorldEngineMapPanel surface="positions" /></>);
      case 'encyclopedia':
        return <EncyclopediaWorld />;
      case 'security':
        return <SecurityWorld />;
      case 'settings':
        return <SettingsWorld appearance={appearance} onAppearanceChange={updateAppearance} />;
      case 'cockpit-status':
        return <CockpitStatusScreen />;
      case 'knowledge':
        return <KnowledgeScreen />;
      case 'mission-tasks':
        return <MissionControlTasksScreen />;
      case 'mission-projects':
        return <MissionControlProjectsScreen />;
      case 'resource-tracker':
        return <ResourceTrackerScreen />;
      case 'crypto-market':
        return <CryptoMarketScreen />;
      case 'bot-profile':
        return <BotProfileScreen />;
      case 'operations':
        return <OperationsScreen />;
      case 'accounts-finance':
        return <AccountsFinanceScreen />;
      case 'web-bot-work':
        return <WebBotWorkScreen />;
      case 'data-analytics':
        return <DataAnalyticsScreen />;
      case 'crypto-workspaces':
        return (
          <CryptoWorkspacesScreen
            focusId={workspaceFocus}
            onFocusHandled={() => setWorkspaceFocus(null)}
            onOpenWorld={setActiveWorld}
          />
        );
      case 'money-radar':
        return (
          <MoneyRadarScreen
            onAskStar={(q) => {
              app.setStarInput(q);
              app.setStarOrbOpen(true);
            }}
            onViewCandidate={(id) => {
              focusOpportunity(id);
              setActiveWorld('opportunity-dashboard');
            }}
          />
        );
      case 'opportunity-dashboard':
        return (
          <OpportunityDashboardScreen
            onAskStar={(q) => {
              app.setStarInput(q);
              app.setStarOrbOpen(true);
            }}
          />
        );
      default:
        return <WorldGlobe onSelectWorld={handleSelectWorld} />;
    }
}

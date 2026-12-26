// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
//
// Lane L (bundle + performance, Dec 14, 2026): every world/screen
// except the World Globe home is a lazy chunk (React.lazy), so the
// entry bundle + PWA precache carry the shell + globe only. Worlds
// load on first navigation and are runtime-cached by the service
// worker (vite.config.ts); a world never visited while online
// cannot load offline — the error boundary below says so honestly
// (NOT_CACHED) instead of rendering blank or fake content. No
// screen content, data, or behaviour changes.
import { Component, Suspense, lazy, type ReactNode } from 'react';
import { WorldGlobe } from './worlds/WorldGlobe';
import { focusOpportunity } from './screens/opportunity-dashboard-data';
import { WorldId } from './app-types';
import { type AppState } from './app-core';

const CryptoWorld = lazy(() => import('./worlds/CryptoWorld').then((m) => ({ default: m.CryptoWorld })));
const EarningsWorld = lazy(() => import('./worlds/EarningsWorld').then((m) => ({ default: m.EarningsWorld })));
const BotOperations = lazy(() => import('./worlds/BotOperations').then((m) => ({ default: m.BotOperations })));
const UrbanWallet = lazy(() => import('./worlds/UrbanWallet').then((m) => ({ default: m.UrbanWallet })));
const OpportunitiesWorld = lazy(() => import('./worlds/OtherWorlds').then((m) => ({ default: m.OpportunitiesWorld })));
const PositionsAssetsWorld = lazy(() => import('./worlds/OtherWorlds').then((m) => ({ default: m.PositionsAssetsWorld })));
const EncyclopediaWorld = lazy(() => import('./worlds/OtherWorlds').then((m) => ({ default: m.EncyclopediaWorld })));
const SecurityWorld = lazy(() => import('./worlds/OtherWorlds').then((m) => ({ default: m.SecurityWorld })));
const SettingsWorld = lazy(() => import('./worlds/OtherWorlds').then((m) => ({ default: m.SettingsWorld })));
const WorldEngineMapPanel = lazy(() => import('./worlds/WorldEngineMapPanel').then((m) => ({ default: m.WorldEngineMapPanel })));
const CameraSafetyWorld = lazy(() => import('./worlds/CameraSafetyWorld').then((m) => ({ default: m.CameraSafetyWorld })));
const StocksWorld = lazy(() => import('./worlds/StocksWorld').then((m) => ({ default: m.StocksWorld })));
const MarketsWorld = lazy(() => import('./worlds/MarketsWorld').then((m) => ({ default: m.MarketsWorld })));
const GtadwiyWorld = lazy(() => import('./worlds/GtadwiyWorld').then((m) => ({ default: m.GtadwiyWorld })));
const BotExpansionPanel = lazy(() => import('./worlds/BotExpansionPanel').then((m) => ({ default: m.BotExpansionPanel })));
const CockpitStatusScreen = lazy(() => import('./screens/CockpitStatusScreen').then((m) => ({ default: m.CockpitStatusScreen })));
const KnowledgeScreen = lazy(() => import('./screens/KnowledgeScreen').then((m) => ({ default: m.KnowledgeScreen })));
const MissionControlTasksScreen = lazy(() => import('./screens/MissionControlTasksScreen').then((m) => ({ default: m.MissionControlTasksScreen })));
const MissionControlProjectsScreen = lazy(() => import('./screens/MissionControlProjectsScreen').then((m) => ({ default: m.MissionControlProjectsScreen })));
const ResourceTrackerScreen = lazy(() => import('./screens/ResourceTrackerScreen').then((m) => ({ default: m.ResourceTrackerScreen })));
const CryptoMarketScreen = lazy(() => import('./screens/CryptoMarketScreen').then((m) => ({ default: m.CryptoMarketScreen })));
const BotProfileScreen = lazy(() => import('./screens/BotProfileScreen').then((m) => ({ default: m.BotProfileScreen })));
const OperationsScreen = lazy(() => import('./screens/OperationsScreen').then((m) => ({ default: m.OperationsScreen })));
const AccountsFinanceScreen = lazy(() => import('./screens/AccountsFinanceScreen').then((m) => ({ default: m.AccountsFinanceScreen })));
const WebBotWorkScreen = lazy(() => import('./screens/WebBotWorkScreen').then((m) => ({ default: m.WebBotWorkScreen })));
const DataAnalyticsScreen = lazy(() => import('./screens/DataAnalyticsScreen').then((m) => ({ default: m.DataAnalyticsScreen })));
const CryptoWorkspacesScreen = lazy(() => import('./screens/CryptoWorkspacesScreen').then((m) => ({ default: m.CryptoWorkspacesScreen })));
const MoneyRadarScreen = lazy(() => import('./screens/MoneyRadarScreen').then((m) => ({ default: m.MoneyRadarScreen })));
const OpportunityDashboardScreen = lazy(() => import('./screens/OpportunityDashboardScreen').then((m) => ({ default: m.OpportunityDashboardScreen })));

function WorldLoading() {
  return (
    <div className="p-6 text-sm tracking-widest text-cyan-300/80" role="status">
      LOADING WORLD…
    </div>
  );
}

// Honest offline state: lazy world chunks are runtime-cached after
// first visit (CacheFirst, 30-day expiry, browser-evictable); a
// chunk error may be offline, eviction/expiry, or a load failure —
// this boundary cannot tell which, so it must not assert OFFLINE
// as the measured cause, nor promise visited worlds stay available.
// Say NOT_CACHED / UNMEASURED plainly — never blank, never fake.
class WorldChunkBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="p-6 space-y-3">
          <p className="text-sm tracking-widest text-amber-300">WORLD NOT_CACHED — COULD NOT LOAD</p>
          <p className="text-sm text-white/70">
            This world chunk could not be loaded — it may never have been downloaded, its cached copy
            may have expired or been evicted, or the connection may be down (cause UNMEASURED here).
            Reconnect and retry. Visited worlds are runtime-cached, but cache presence on this device
            is not guaranteed.
          </p>
          <button
            type="button"
            className="px-4 py-2 min-h-[44px] rounded border border-cyan-400/40 text-cyan-200 text-sm"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function WorldContent({ app, id }: { app: AppState; id: WorldId }) {
  const { appearance, handleSelectWorld, setActiveWorld, setWorkspaceFocus, updateAppearance, viewMode, workspaceFocus } = app;
  const content = (() => {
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
      case 'stocks':
        return <StocksWorld onFreeRoam={() => setActiveWorld('gtadwiy')} />;
      case 'markets':
        return <MarketsWorld onFreeRoam={() => setActiveWorld('gtadwiy')} />;
      case 'cameras':
        return <CameraSafetyWorld />;
      case 'gtadwiy':
        return <GtadwiyWorld onExit={() => setActiveWorld('globe')} onNavigate={(id) => setActiveWorld(id as Parameters<typeof setActiveWorld>[0])} />;
      default:
        // Named fallback (Lane 10): an unknown world id never
        // silently pretends to have opened — say so, then show
        // the globe home.
        return (
          <div className="flex h-full flex-col">
            <p role="alert" className="border-b border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
              UNKNOWN WORLD '{String(id)}' — no such screen is recorded; showing World Globe instead.
            </p>
            <div className="min-h-0 flex-1">
              <WorldGlobe onSelectWorld={handleSelectWorld} />
            </div>
          </div>
        );
    }
  })();
  if (id === 'globe') return content;
  return (
    <WorldChunkBoundary key={id}>
      <Suspense fallback={<WorldLoading />}>{content}</Suspense>
    </WorldChunkBoundary>
  );
}

/* Bot Operations — barrel / component shell (v263 split).
 *
 * BotOperations.tsx was 129,197 bytes — too large for the other chat's
 * tools (reads truncated, saves never persisted). It is now modules, each
 * readable on its own:
 *   BotOperations-core.tsx        composer: calls state A then B, merges BotOpsState
 *   BotOperations-state-a.tsx     state/handlers half 1 (tabs/assignments/tasks/runtime/discovery)
 *   BotOperations-state-b.tsx     state/handlers half 2 (harvest/build/browser/takeovers/console)
 *   BotOperations-header.tsx      header card + runtime truth band
 *   BotOperations-team.tsx        TEAM LOOP
 *   BotOperations-build.tsx       BUILD QUEUE
 *   BotOperations-browser.tsx     BOT BROWSER
 *   BotOperations-panels.tsx      extension search / lessons / job cards /
 *                                 api registry / project knowledge / angels /
 *                                 bot intelligence / mistake alerts /
 *                                 network earning ops
 *   BotOperations-hub.tsx         3-Pane Operational Hub (tabs + assignment + console)
 *   BotOperations-workqueue.tsx   BOT WORK QUEUE
 *   BotOperations-runtime.tsx     WORKER RUNTIME
 *   BotOperations-harvest.tsx     WEB HARVEST
 *   BotOperations-theater.tsx     BOT THEATER + MONEY RADAR
 *   BotOperations-registries1.tsx SOURCE CATALOG + CONTRACT DISCOVERY + DEX REGISTRY
 *   BotOperations-registries2.tsx BRIDGE + POOL/VAULT + APPROVAL PACKAGE +
 *                                 ASSET UNIVERSE + BOT MEMORY
 *   BotOperations-console.tsx     COMMAND CONSOLE HUD (Priority 4):
 *                                 principal + worker profiles per the
 *                                 data contract — read surface only,
 *                                 no new route, no new store key
 * Existing importers keep importing from './BotOperations' — the public
 * API is unchanged: the only export is BotOperations.
 */
import { Suspense, lazy, type FC } from 'react';
const CamerasPicsLiveFeedsPanel = lazy(() => import('../CamerasPicsLiveFeedsPanel').then((m) => ({ default: m.CamerasPicsLiveFeedsPanel })));
import { SPACE_BG } from '../space-bg';
import { useBotOperationsState } from './BotOperations-core';
import { BotOpsHeader } from './BotOperations-header';
import { WorkbenchSection } from './BotOperations-workbench';
import { BotResearchSection } from './BotOperations-research';
import { GmailDriveIntakeSection } from './BotOperations-intake';
import { TeamLoopSection } from './BotOperations-team';
import { MissionsSection } from './BotOperations-missions';
import { RegistrySection } from './BotOperations-registry';
import { ConsoleSection } from './BotOperations-console';
import { BuildQueueSection } from './BotOperations-build';
import { BotBrowserSection } from './BotOperations-browser';
import { BotPanelsSection } from './BotOperations-panels';
import { OpsHubSection } from './BotOperations-hub';
import { WorkQueueSection } from './BotOperations-workqueue';
import { WorkerRuntimeSection } from './BotOperations-runtime';
import { WebHarvestSection } from './BotOperations-harvest';
import { TheaterRadarSection } from './BotOperations-theater';
import { Registries1Section } from './BotOperations-registries1';
import { Registries2Section } from './BotOperations-registries2';
import { CandidateDiscoverySection } from './BotOperations-candidate-discovery';
import { BotKnowledgeSection } from './BotOperations-knowledge';
import { GithubIntelSection } from './BotOperations-github';
import { BotCapabilityBoard } from './BotCapabilityBoard';
import { BotPresenceBoard } from './BotPresenceBoard';
import { StarCommandPanel } from './StarCommandPanel';
import { StarCommandWorkersPanel } from './StarCommandWorkersPanel';
import { BotOpsDepthPanel } from './BotOpsDepthPanel';
import { StarPcConsoleSection } from './BotOperations-starpc';
import { FreeBrainLadderSection } from './BotOperations-freebrain';
import { SecureCredentialsPanel } from './SecureCredentialsPanel';
import { PrivateMultiCloudPanel } from './PrivateMultiCloudPanel';
import { UnlimitedWorkersSection } from './BotOperations-unlimited';
import { BotChatScreen } from './BotChatScreen';

export const BotOperations: FC = () => {
  const ops = useBotOperationsState();
  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 md:p-6 space-y-5" style={SPACE_BG}>
      <BotOpsHeader ops={ops} />
      <StarPcConsoleSection />
      <BotChatScreen activeWorkers={ops.runningIds.length} />
      <FreeBrainLadderSection />
      <SecureCredentialsPanel />
      <PrivateMultiCloudPanel />
      <UnlimitedWorkersSection />
      <BotCapabilityBoard />
      <StarCommandPanel />
      <BotPresenceBoard />
      <StarCommandWorkersPanel />
      <BotOpsDepthPanel />
      <WorkbenchSection ops={ops} />
      <BotResearchSection />
      <GmailDriveIntakeSection />
      <TeamLoopSection ops={ops} />
      <MissionsSection ops={ops} />
      <RegistrySection ops={ops} />
      <ConsoleSection ops={ops} />
      <BuildQueueSection ops={ops} />
      <BotBrowserSection ops={ops} />
      <GithubIntelSection />
      <BotPanelsSection ops={ops} />
      <OpsHubSection ops={ops} />
      <WorkQueueSection ops={ops} />
      <WorkerRuntimeSection ops={ops} />
      <WebHarvestSection ops={ops} />
      <TheaterRadarSection ops={ops} />
      <Registries1Section ops={ops} />
      <Registries2Section ops={ops} />
      <CandidateDiscoverySection />
      <BotKnowledgeSection />
      <Suspense fallback={null}><CamerasPicsLiveFeedsPanel variant="botops" /></Suspense>
    </div>
  );
};

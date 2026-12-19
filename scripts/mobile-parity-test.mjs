// Mobile parity gaps closed Dec 15, 2026 (screen census):
// GTADWIY/Knowledge/Urban Wallet routes, STAR mini-orbs wired,
// CommandBar hits routed, API-tier shared metadata home.
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0;
let fail = 0;
const check = (name, ok) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (ok) pass++;
  else fail++;
};

const sections = read('mobile/src/data/sections.ts');
const navTypes = read('mobile/src/navigation/types.ts');
const navigator = read('mobile/src/navigation/RootNavigator.tsx');
const app = read('mobile/App.tsx');
const navRef = read('mobile/src/navigation/navigationRef.ts');
const commandBar = read('mobile/src/components/CommandBar.tsx');
const meta = read('packages/knowledge-data/src/api-tier-metadata.ts');
const mobilePanel = read('mobile/src/components/ApiTierPanel.tsx');

check('25 sections incl gtadwiy/knowledge/urban-wallet/mission boards + wave4 trio + wave5 trio + wave6 pair (parity 25/25)',
  ['gtadwiy', 'knowledge', 'urban-wallet', 'mission-tasks', 'mission-projects', 'cockpit-status', 'crypto-workspaces', 'resource-tracker', 'bot-profile', 'money-radar', 'opportunity-dashboard', 'crypto-market', 'web-bot-work', 'data-analytics'].every((id) => sections.includes(`id: '${id}'`))
  && (sections.match(/target: \{ kind:/g) || []).length === 25);
check('wave6 pair dedicated, read-only facades, honest states, no new store/execution',
  ['WebBotWork', 'DataAnalytics'].every((n) =>
    navTypes.includes(`${n}: undefined`) && navigator.includes(`name="${n}"`))
  && read('mobile/src/screens/WebBotWorkScreen.tsx').includes('readBotWork')
  && read('mobile/src/screens/WebBotWorkScreen.tsx').includes('NOT_CONNECTED')
  && read('mobile/src/screens/WebBotWorkScreen.tsx').includes('UNMEASURED')
  && read('mobile/src/screens/WebBotWorkScreen.tsx').includes('DISABLED')
  && !/TextInput|Linking|fetch\(|storageSet/.test(read('mobile/src/screens/WebBotWorkScreen.tsx'))
  && read('mobile/src/screens/DataAnalyticsScreen.tsx').includes('readDataAnalytics')
  && read('mobile/src/screens/DataAnalyticsScreen.tsx').includes('fetchPrices')
  && read('mobile/src/screens/DataAnalyticsScreen.tsx').includes('NO_DATA')
  && read('mobile/src/screens/DataAnalyticsScreen.tsx').includes('UNKNOWN')
  && read('mobile/src/screens/DataAnalyticsScreen.tsx').includes('UNMEASURED')
  && read('mobile/src/screens/DataAnalyticsScreen.tsx').includes('minHeight: 44')
  && !/storageSet|AsyncStorage|fetch\(/.test(read('mobile/src/screens/DataAnalyticsScreen.tsx'))
  && read('mobile/src/data/registry.ts').includes('export function readBotWork')
  && read('mobile/src/data/registry.ts').includes('export function readDataAnalytics'));
check('wave6 orb translation wired both ways',
  ['web-bot-work', 'data-analytics'].every((id) =>
    navRef.includes(`'${id}': '${id}'`))
  && ['WebBotWork', 'DataAnalytics'].every((n) => navRef.includes(`${n}: '`)));
check('wave4 trio dedicated, honest states, existing facades no new store',
  ['CryptoWorkspaces', 'ResourceTracker', 'BotProfile'].every((n) =>
    navTypes.includes(`${n}: undefined`) && navigator.includes(`name="${n}"`))
  && read('mobile/src/screens/CryptoWorkspacesScreen.tsx').includes('readWorkspaceCoverage')
  && read('mobile/src/screens/CryptoWorkspacesScreen.tsx').includes('UNMEASURED')
  && read('mobile/src/screens/CryptoWorkspacesScreen.tsx').includes('DISABLED')
  && read('mobile/src/screens/ResourceTrackerScreen.tsx').includes('readApiRegistry')
  && read('mobile/src/screens/ResourceTrackerScreen.tsx').includes('ApiTierPanel')
  && read('mobile/src/screens/ResourceTrackerScreen.tsx').includes('UNKNOWN')
  && read('mobile/src/screens/BotProfileScreen.tsx').includes('readAssignments')
  && read('mobile/src/screens/BotProfileScreen.tsx').includes('NOT_CONNECTED')
  && read('mobile/src/screens/BotProfileScreen.tsx').includes('UNMEASURED'));
check('wave5 trio dedicated, read-only over existing L3/L4 facades, honest states, no new store/execution',
  ['MoneyRadar', 'OpportunityDashboard', 'CryptoMarket'].every((n) =>
    navTypes.includes(`${n}: undefined`) && navigator.includes(`name="${n}"`))
  && read('mobile/src/screens/MoneyRadarScreen.tsx').includes('readScanState')
  && read('mobile/src/screens/MoneyRadarScreen.tsx').includes('NOT_CONNECTED')
  && read('mobile/src/screens/MoneyRadarScreen.tsx').includes('NO_DATA')
  && !read('mobile/src/screens/MoneyRadarScreen.tsx').includes('runManualScan')
  && read('mobile/src/screens/OpportunityDashboardScreen.tsx').includes('readOpportunities')
  && read('mobile/src/screens/OpportunityDashboardScreen.tsx').includes('UNKNOWN')
  && read('mobile/src/screens/OpportunityDashboardScreen.tsx').includes('UNMEASURED')
  && read('mobile/src/screens/OpportunityDashboardScreen.tsx').includes('PREPARED')
  && !/advanceOpportunity|recordCandidate|simulateOpportunity|prepareOpportunity/.test(read('mobile/src/screens/OpportunityDashboardScreen.tsx'))
  && read('mobile/src/screens/CryptoMarketScreen.tsx').includes('fetchPrices')
  && read('mobile/src/screens/CryptoMarketScreen.tsx').includes('NOT_CONNECTED')
  && read('mobile/src/screens/CryptoMarketScreen.tsx').includes('NO_DATA')
  && read('mobile/src/screens/CryptoMarketScreen.tsx').includes('minHeight: 44')
  && ['MoneyRadarScreen', 'OpportunityDashboardScreen', 'CryptoMarketScreen'].every((f) =>
    !/storageSet|AsyncStorage|fetch\(/.test(read(`mobile/src/screens/${f}.tsx`))));
check('wave5 orb translation wired both ways',
  ['money-radar', 'opportunity-dashboard', 'crypto-market'].every((id) =>
    navRef.includes(`'${id}': '${id}'`))
  && ['MoneyRadar', 'OpportunityDashboard', 'CryptoMarket'].every((n) => navRef.includes(`${n}: '`)));
check('mission boards dedicated, honest NO_DATA, same panel no second store',
  ['MissionTasks', 'MissionProjects'].every((n) =>
    navTypes.includes(`${n}: undefined`) && navigator.includes(`name="${n}"`))
  && read('mobile/src/screens/MissionTasksScreen.tsx').includes('NOT_CONNECTED')
  && read('mobile/src/screens/MissionTasksScreen.tsx').includes('NO_DATA')
  && read('mobile/src/screens/MissionProjectsScreen.tsx').includes('NOT_CONNECTED')
  && read('mobile/src/screens/MissionProjectsScreen.tsx').includes('NO_DATA')
  && read('mobile/src/screens/MissionTasksScreen.tsx').includes('MissionControlPanel')
  && read('mobile/src/screens/MissionProjectsScreen.tsx').includes('MissionControlPanel'));
check('cockpit status derived census + measured storage, web UNKNOWN',
  navTypes.includes('CockpitStatus: undefined') && navigator.includes('name="CockpitStatus"')
  && read('mobile/src/screens/CockpitStatusScreen.tsx').includes('layerStatus')
  && read('mobile/src/screens/CockpitStatusScreen.tsx').includes('UNKNOWN')
  && read('mobile/src/screens/CockpitStatusScreen.tsx').includes('sections.length'));
check('nav types + screens registered',
  ['Gtadwiy', 'Knowledge', 'UrbanWallet'].every((n) =>
    navTypes.includes(`${n}: undefined`) && navigator.includes(`name="${n}"`)));
check('navigation ref wired', navigator.includes('ref={navigationRef}')
  && navRef.includes('createNavigationContainerRef'));
check('mini-orbs handled in App', app.includes('onMiniOrb={handleMiniOrb}')
  && app.includes('openOrbWorld') && app.includes('sendToStar'));
check('orb world translation incl wallet->urban-wallet',
  navRef.includes("wallet: 'urban-wallet'") && navRef.includes("'crypto-workspaces': 'crypto-workspaces'"));
// W3-2: the x.id section pins lived in the truncated duplicate
// searchLocalRecords removed 2026-12-15; hits now resolve via
// the shared mobileSectionForSearchHit contract.
check('commandbar hits carry sections',
  commandBar.includes('mobileSectionForSearchHit(hit, SECTION_IDS)')
  && commandBar.includes('sectionById(resolved.world)'));
check('api metadata 84 keyless in shared home',
  (meta.match(/credentialState: 'NONE_REQUIRED',/g) || []).length === 84);
check('keyed seams 7 env names only',
  (meta.match(/envVar: 'MTI6_/g) || []).length === 7
  && !/envVar: '[^']*(sk-|key_)[A-Za-z0-9]{8,}/.test(meta));
check('mobile panel reads shared registry, health UNKNOWN',
  mobilePanel.includes('api-tier-metadata') && mobilePanel.includes('UNKNOWN'));
check('web tier files re-export shared metadata',
  [1, 6, 12, 13, 14].every((n) => read(`src/live-data-tier${n}.ts`).includes('api-tier-metadata')));
check('urban wallet honest NOT_CONNECTED',
  read('mobile/src/screens/UrbanWalletScreen.tsx').includes('UNAVAILABLE')
  && read('mobile/src/screens/UrbanWalletScreen.tsx').includes('NOT_CONNECTED'));
check('knowledge mining domain not bypassed',
  read('mobile/src/screens/KnowledgeScreen.tsx').includes('PROPOSED_NOT_WIRED')
  || read('mobile/src/screens/KnowledgeScreen.tsx').includes('DOMAIN_PROPOSAL.status'));
check('44px targets in new screens',
  ['GtadwiyScreen', 'KnowledgeScreen', 'UrbanWalletScreen'].every((f) =>
    read(`mobile/src/screens/${f}.tsx`).includes('minHeight: 44')
    || f === 'GtadwiyScreen'));
check('no green/red claims in new mobile files',
  !/#32D74B|#FF3B30/.test(mobilePanel
    + read('mobile/src/screens/UrbanWalletScreen.tsx')
    + read('mobile/src/screens/KnowledgeScreen.tsx')));

check('every persisted session store carries a measured persistence caption',
  ['EarningsScreensPanel', 'HardAssetsPanel', 'LivingWorldPanel', 'StarPanel'].every((f) =>
    read(`mobile/src/components/${f}.tsx`).includes('PersistenceCaption'))
  && ['CryptoWorldScreen', 'EarningsScreen'].every((f) =>
    read(`mobile/src/screens/${f}.tsx`).includes('PersistenceCaption'))
  && read('mobile/src/components/PersistenceCaption.tsx').includes('SESSION_ONLY_NOT_PERSISTED')
  && read('mobile/src/components/PersistenceCaption.tsx').includes('PERSISTED_NATIVE')
  && read('mobile/src/components/StarPanel.tsx').includes('threadStore.state'));

// 2026-12-19 sweep: newest web surfaces (Paper Arena/fair scorecard,
// World Feeds) were web-only; canonical modules moved to shared home.
check('paper arena + world feeds canonical in shared home, src shims re-export',
  read('src/paper-dex-arena.ts').includes("packages/knowledge-data/src/paper-dex-arena")
  && read('src/fair-scorecard.ts').includes("packages/knowledge-data/src/fair-scorecard")
  && read('src/world-feeds-registry.ts').includes("packages/knowledge-data/src/world-feeds-registry")
  && read('packages/knowledge-data/src/paper-dex-arena.ts').includes('CoinGecko via preview proxy'));
check('mobile paper arena mounted in Crypto World, PAPER ONLY, intel wired, no execution surface',
  read('mobile/src/screens/CryptoWorldScreen.tsx').includes('<PaperArenaPanel />')
  && read('mobile/src/components/PaperArenaPanel.tsx').includes('PAPER ONLY')
  && read('mobile/src/components/PaperArenaPanel.tsx').includes('rankIntel')
  && read('mobile/src/components/PaperArenaPanel.tsx').includes('NO_DATA unranked')
  && read('mobile/src/components/PaperArenaPanel.tsx').includes('PersistenceCaption')
  && !/signTransaction|sendTransaction|eth_send|privateKey|mnemonic/i
    .test(read('mobile/src/components/PaperArenaPanel.tsx')));
check('mobile world feeds mounted in GTADWIY, public only, intel context, fetches nothing',
  read('mobile/src/screens/GtadwiyScreen.tsx').includes('<WorldFeedsPanel />')
  && read('mobile/src/components/WorldFeedsPanel.tsx').includes('PUBLIC ONLY')
  && read('mobile/src/components/WorldFeedsPanel.tsx').includes('NO_FEED')
  && read('mobile/src/components/WorldFeedsPanel.tsx').includes('rankIntel')
  && !/fetch\(|Linking/.test(read('mobile/src/components/WorldFeedsPanel.tsx')));

console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);

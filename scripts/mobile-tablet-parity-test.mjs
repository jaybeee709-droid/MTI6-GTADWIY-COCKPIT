// Mobile + tablet parity (Daniel 2026-12-12: "Make sure the
// mobile part is getting the same set up to tablet too").
// Proves: responsive bands phone/compact/tablet/large, shared
// single-home contracts (modes 31 suitable 7/21/3, Living World
// 2.0 themes/forms/twin layers, Conversational v3), Expo wiring
// (edge tabs, mode buttons on the 58, council in STAR panel,
// tablet left rail + right sheet), orientation unlocked.
// On-device proof (Galaxy/tablet render, EAS build) remains
// Daniel's pending step and is NOT claimed here.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const { check, report } = makeChecks('mobile-tablet-parity');
const read = (f) => readFileSync(f, 'utf8');

// --- Responsive bands ---
const resp = await loadBundled('mobile/src/theme/responsive.ts', 'parity-responsive');
check('phone band 390dp bottom tabs + bottom sheet',
  resp.layoutFor(390, 844).band === 'phone' &&
  resp.layoutFor(390, 844).tabPosition === 'bottom' &&
  resp.layoutFor(390, 844).starSheet === 'bottom' &&
  resp.layoutFor(390, 844).columns === 1);
check('phone landscape 844x390 is tablet band, landscape flagged',
  resp.layoutFor(844, 390).band === 'tablet' && resp.layoutFor(844, 390).isLandscape);
check('compact 700dp 2 columns', resp.layoutFor(700, 1000).columns === 2);
check('tablet 1024dp left rail + right STAR sheet + edge rails',
  resp.layoutFor(1024, 1366).tabPosition === 'left' &&
  resp.layoutFor(1024, 1366).starSheet === 'right' &&
  resp.layoutFor(1024, 1366).edgeTabs === 'rails' &&
  resp.layoutFor(1024, 1366).columns === 3);
check('large 1366dp 4 columns, content capped',
  resp.layoutFor(1366, 1024).band === 'large' &&
  resp.layoutFor(1366, 1024).columns === 4 &&
  resp.layoutFor(1366, 1024).contentMaxWidth === 1180);
check('globe grows phone -> tablet, never exceeds viewport',
  resp.layoutFor(390, 844).globeSize < resp.layoutFor(1024, 1366).globeSize &&
  resp.layoutFor(320, 640).globeSize <= 320);
check('cell width positive in every band',
  [390, 700, 1024, 1366].every((w) => resp.cellWidth(resp.layoutFor(w, 900), 12) > 0));

// --- Shared contracts: single home, web shims re-export ---
for (const name of ['workspace-modes', 'living-world-2', 'conversational-v3']) {
  check(`web src/${name} is a shim to packages single home`,
    read(`src/${name}.ts`).includes(`packages/knowledge-data/src/${name}`));
}
const modes = await loadBundled('packages/knowledge-data/src/workspace-modes.ts', 'parity-modes');
check('modes: 31 suitable screens', modes.MODE_SUITABLE_IDS.length === 31);
const byMode = { AUTOMATIC: 0, MANUAL: 0, MANUAL_BOT_ASSIST: 0 };
for (const id of modes.MODE_SUITABLE_IDS) byMode[modes.assignedMode(id)] += 1;
check('modes assigned 7 automatic / 21 bot-assist / 3 manual',
  byMode.AUTOMATIC === 7 && byMode.MANUAL_BOT_ASSIST === 21 && byMode.MANUAL === 3,
  JSON.stringify(byMode));
check('mode violations empty', modes.workspaceModeViolations().length === 0);
check('bot-assist plan ends OWNER APPROVAL, never EXECUTE step',
  modes.botAssistPlan('swap', 'MANUAL_BOT_ASSIST').at(-1).startsWith('OWNER APPROVAL') &&
  !modes.botAssistPlan('swap', 'AUTOMATIC').some((s) => /^EXECUTE/.test(s)));
check('gated/record screens get no modes',
  ['identity', 'gamefi', 'socialfi', 'encyclopedia', 'globe'].every((id) => !modes.modeSuitable(id)));

const living = await loadBundled('packages/knowledge-data/src/living-world-2.ts', 'parity-living2');
check('living 2.0: 6 themes / 4 bot forms / 10 twin layers',
  living.WORLD_THEMES.length === 6 && living.BOT_FORMS.length === 4 && living.TWIN_LAYERS.length === 10);
check('living 2.0: STAR + 12 canonical Tribe, no invented bots',
  living.BOT_NAMES.length === 13 && living.BOT_NAMES[0] === 'STAR');
check('voice mimic consent-gated NOT_CONNECTED by default',
  living.voiceIdentityStatus(living.defaultPrefs().identity).mimic.includes('OWNER CONSENT REQUIRED'));
check('deliveries twin layer off + NOT_CONNECTED labelled',
  living.defaultPrefs().twinLayers.deliveries === false &&
  living.TWIN_LAYERS.find((l) => l.id === 'deliveries').source.includes('NOT_CONNECTED'));

const conv = await loadBundled('packages/knowledge-data/src/conversational-v3.ts', 'parity-conv3');
check('conversational: 4 levels / 4 layouts / 4 entry-exit styles',
  conv.PARTICIPATION_LEVELS.length === 4 && conv.CONVERSATION_LAYOUTS.length === 4 &&
  conv.ENTRY_EXIT_STYLES.length === 4);
check('observer/muted never speak, lead speaks next',
  !conv.canSpeak('observer') && !conv.canSpeak('muted') &&
  conv.responseQueue([
    { name: 'A', level: 'active', rank: 0, joinedAt: 0, urgentAlert: false },
    { name: 'STAR', level: 'lead', rank: 9, joinedAt: 1, urgentAlert: false },
    { name: 'B', level: 'muted', rank: 0, joinedAt: 2, urgentAlert: false },
  ]).map((c) => c.name).join(',') === 'STAR,A');

// --- Expo wiring ---
const app = JSON.parse(read('mobile/app.json')).expo;
check('orientation unlocked for phone landscape + tablet', app.orientation === 'default');
check('tablet support declared', app.ios.supportsTablet === true);
const globe = read('mobile/src/screens/GlobeScreen.tsx');
check('GlobeScreen responsive + Living World mounted',
  globe.includes('useResponsive') && globe.includes('LivingWorldPanel') && globe.includes('cellWidth'));
const panel = read('mobile/src/components/LivingWorldPanel.tsx');
for (const label of ['Layers', 'Intelligence', 'Earnings', 'Bot Activity', 'Alerts',
  'Data Sources', 'Filters', 'View Modes', 'Analytics', 'Missions']) {
  check(`edge tab parity: ${label}`, panel.includes(`label: '${label}'`));
}
check('LivingWorldPanel uses shared contract, rails on tablet',
  panel.includes('packages/knowledge-data/src/living-world-2') && panel.includes("edgeTabs === 'rails'"));
const crypto = read('mobile/src/screens/CryptoWorldScreen.tsx');
check('Crypto 58 selectable + mode buttons + reset + checklist',
  crypto.includes('tap one of the 58') && crypto.includes('WORKSPACE_MODES.map') &&
  crypto.includes('RESET TO RECOMMENDED') && crypto.includes('botAssistPlan'));
const star = read('mobile/src/components/StarPanel.tsx');
check('STAR council: participants, single-lead demotion, layouts, tablet right sheet',
  star.includes('BOT_NAMES.map') && star.includes("levels[k] = 'active'") &&
  star.includes('CONVERSATION_LAYOUTS.map') && star.includes("starSheet === 'right'"));
const nav = read('mobile/src/navigation/RootNavigator.tsx');
check('navigator left rail on tablet', nav.includes('tabBarPosition: layout.tabPosition'));
const shell = read('mobile/src/components/SectionShell.tsx');
check('section shell content capped + centered on tablet',
  shell.includes('contentMaxWidth') && shell.includes('useResponsive'));

// --- Shared contracts moved 2026-12-13 (queued/structured/
// earnings/depth2/level-curve): single home, web shims bind ---
for (const name of ['queued-intelligence', 'structured-depth', 'earnings-world', 'level-curve']) {
  check(`web src/${name} binds packages single home`,
    read(`src/${name}.ts`).includes(`packages/knowledge-data/src/${name}`));
}
check('web depth2 fetch wires shared parsers',
  read('src/live-data-depth2.ts').includes('packages/knowledge-data/src/live-data-depth2') &&
  read('src/live-data-depth2.ts').includes('fetchDepth2'));
check('scanner lanes single-homed in structured-depth, re-exported',
  read('src/opportunity-scanner.ts').includes("from './structured-depth'"));
check('world-data D4 rules re-exported from earnings-world',
  read('src/world-data.ts').includes("from './earnings-world'"));
check('crypto-progress level curve re-exported from level-curve',
  read('src/crypto-progress.ts').includes("from './level-curve'"));

const queued = await loadBundled('packages/knowledge-data/src/queued-intelligence.ts', 'parity-queued');
const fakeUniverse = [{ symbol: 'USDC', subclass: 'STABLECOIN', tiers: [1], families: [], contract: null }];
check('queued violations clean with injected universe',
  queued.queuedIntelligenceViolations(fakeUniverse).length === 0);
check('queued dependency map watches swap, cascades UNMEASURED',
  queued.dependencyForWorkspace('swap').nodes.length > 0 &&
  queued.CASCADE_PATHS.every((c) => c.state === 'UNMEASURED'));
check('queued evidence rows UNKNOWN/NOT_CONNECTED/NO_DATA only',
  [...queued.TOKENOMICS_ROWS, ...queued.TREASURY_ROWS, ...queued.MEV_ROWS]
    .every((r) => ['UNKNOWN', 'NOT_CONNECTED', 'NO_DATA'].includes(r.state)));
check('simulator comparison empty = NO_DATA, not rankable',
  queued.compareSimulationPaths([]).verdict === 'NOT_RANKABLE_BY_OUTCOME');
check('per-token unknown symbol null, contract unknown honest',
  queued.perTokenSurface('NOT-A-REAL-SYMBOL-XYZ', fakeUniverse) === null &&
  queued.perTokenSurface('USDC', fakeUniverse).contractState === 'CONTRACT UNKNOWN');

const structured = await loadBundled('packages/knowledge-data/src/structured-depth.ts', 'parity-structured');
check('structured risk matrix 19 UNKNOWN, no score',
  structured.riskEvidenceMatrix().length === 19 &&
  structured.riskEvidenceMatrix().every((r) => r.state === 'UNKNOWN' && !('score' in r)));
check('structured encyclopedia 60 UNVERIFIED, 0 VERIFIED',
  structured.encyclopediaSearch('', 'ALL').total === 60 &&
  structured.encyclopediaSearch('', 'VERIFIED').rows.length === 0);
check('structured pipeline ends PREPARED, 16 NO_DATA lanes',
  structured.OPPORTUNITY_PIPELINE.at(-1) === 'PREPARED' &&
  structured.OPPORTUNITY_NO_DATA_LANES.length === 16);
check('structured gated seats OWNER_GATED unmounted',
  Object.values(structured.GATED_SEAT_DEPTH).every((s) => s.state === 'OWNER_GATED' && s.mounted === false));
check('globe registry summary 58, no verified crypto locations',
  structured.globeRegistrySummary().total === 58 &&
  structured.globeRegistrySummary().verifiedCryptoLocations === 'NONE_RECORDED');

const earnings = await loadBundled('packages/knowledge-data/src/earnings-world.ts', 'parity-earnings');
check('earnings honesty violations clean, D4 3/5/12',
  earnings.earningsHonestyViolations().length === 0 &&
  earnings.computeEarningsSummary([], {}).categories.filter((c) => c.rule === 'PLACE_BOUND').length === 3 &&
  earnings.computeEarningsSummary([], {}).categories.filter((c) => c.rule === 'PIN_FROM_RECORD').length === 5 &&
  earnings.computeEarningsSummary([], {}).categories.filter((c) => c.rule === 'NEVER').length === 12);
check('earnings zero state: 0 records/pins/XP, level 1',
  earnings.computeEarningsSummary([], {}).totalPins === 0 &&
  earnings.computeEarningsSummary([], {}).xp === 0);

const depth2 = await loadBundled('packages/knowledge-data/src/live-data-depth2.ts', 'parity-depth2');
check('depth2 parsers NO_DATA on empty, never zero-filled',
  depth2.parseMempoolMining(null, null).length === 0 &&
  depth2.parseLidoApr({}).length === 0 &&
  depth2.parseCurveGauges({}).length === 0 &&
  depth2.DEPTH2_KINDS.length === 3);

const level = await loadBundled('packages/knowledge-data/src/level-curve.ts', 'parity-level');
check('level curve 0 XP = L1, 100 XP = L2',
  level.levelForXp(0).level === 1 && level.levelForXp(100).level === 2);

// --- Mobile parity wiring 2026-12-13 ---
check('Globe one-viewport: edge rails + sheets + transport, no stale BUILD 1 copy',
  globe.includes('EDGE_TABS_LEFT') && globe.includes('TRANSPORT_MODES') &&
  globe.includes('toggleSheet') && !globe.includes('BUILD 1') &&
  !globe.includes('demo mode on this shell'));
check('tablet globe larger than old 340 cap',
  resp.layoutFor(1024, 1366).globeSize > 340);
check('Crypto intelligence detail + tablet two-pane',
  crypto.includes('WorkspaceIntelligence') && crypto.includes('dependencyForWorkspace') &&
  crypto.includes("layout.cryptoPanes === 'two-pane'") && crypto.includes('GATED_SEAT_DEPTH'));
const earningsScreen = read('mobile/src/screens/EarningsScreen.tsx');
check('Earnings screen shared contract, totals unavailable',
  earningsScreen.includes('computeEarningsSummary') &&
  earningsScreen.includes('packages/knowledge-data/src/earnings-world') &&
  earningsScreen.includes('UNAVAILABLE'));
const commandBar = read('mobile/src/components/CommandBar.tsx');
// Lane 10 (2026-12-15): CommandBar migrated from canonical-60
// encyclopediaSearch to the shared deepSearch (full parity);
// pin updated to the new wiring, same honesty intent.
check('CommandBar wired local search, mic disabled honest',
  commandBar.includes('searchLocalRecords') && commandBar.includes('deepSearch') &&
  commandBar.includes('mobileSectionForSearchHit') &&
  commandBar.includes('not connected yet'));
const launcher = read('mobile/src/components/StarLauncher.tsx');
check('STAR launcher purple/blue/red-confirmed-only states, rule single-homed',
  launcher.includes('STAR_LAUNCHER_TOKEN') &&
  launcher.includes('packages/knowledge-data/src/parity-surface') &&
  !launcher.includes('confirmedUrgentAlert') &&
  !launcher.includes('export function starLauncherState') &&
  read('mobile/App.tsx').includes('confirmedActiveAlert: false') &&
  read('mobile/App.tsx').includes('starLauncherState'));
check('STAR panel simultaneous multi-bot bubbles + Focus Mode',
  star.includes('expandedBots') && star.includes('toggleBubble') &&
  star.includes('bubbleColor') && star.includes('bubbleTablet') &&
  star.includes('Focus Mode') && !star.includes('bubbleExpanded'));
check('App Focus preserve/restore via shared contract, workspace faded not unmounted',
  read('mobile/App.tsx').includes('openFocus') &&
  read('mobile/App.tsx').includes('closeFocus') &&
  read('mobile/App.tsx').includes('workspaceFaded'));
check('Globe deck/rails from shared layout rule',
  globe.includes("layout.globeDeck === 'overlay'") &&
  globe.includes("layout.edgeTabs === 'rails'") &&
  globe.includes('Close globe sheet'));
check('Crypto pop/pin session wiring from shared contract',
  crypto.includes('togglePin(cur') && crypto.includes('cryptoPopViolations') &&
  crypto.includes('Pinned this session') &&
  crypto.includes('packages/knowledge-data/src/parity-surface'));
check('Earnings D4 category gate from shared contract',
  earningsScreen.includes('earningsPinRule(selected)') &&
  earningsScreen.includes('earningsPinAllowed(selected'));
check('CommandBar governed search gate, manual origin labelled',
  commandBar.includes("searchGate(query, 'manual')") &&
  commandBar.includes('Origin: MANUAL'));
check('web CryptoGlobe58 pop/pin rule single-homed via shim',
  read('src/worlds/CryptoGlobe58.tsx').includes('sharedTogglePin') &&
  read('src/worlds/CryptoGlobe58.tsx').includes("from '../parity-surface'"));


// --- Federation/acquisition/RPC contracts consumed on mobile/tablet
// (2026-12-13): latest shared contracts, recorded catalog only ---
const fed = await loadBundled('mobile/src/data/federation.ts', 'parity-federation');
const fedOverview = fed.readFederationOverview();
check('federation facade gate-ok, categories x 5 slots = routes',
  fedOverview.ok && fedOverview.data.federated.categories > 0 &&
  fedOverview.data.federated.routes === fedOverview.data.federated.categories * 5);
check('federation contract violations empty (all 4 contracts)',
  fedOverview.data.violations.length === 0,
  JSON.stringify(fedOverview.data.violations));
check('live health UNKNOWN + RPC liveNow null, never zero',
  fedOverview.liveHealth === 'UNKNOWN' && fedOverview.data.rpc.liveNow === null &&
  fedOverview.data.rpc.measuredNow === null);
check('sovereign forbidden EXECUTE/SIGN/BROADCAST every role',
  ['EXECUTE', 'SIGN', 'BROADCAST'].every((a) =>
    fedOverview.data.sovereign.forbiddenActions.includes(a)));
check('acquisition priorities cover every domain exactly once',
  fedOverview.data.acquisition.p0 + fedOverview.data.acquisition.p1 +
  fedOverview.data.acquisition.p2 + fedOverview.data.acquisition.p3 ===
  fedOverview.data.acquisition.domains);
const fedDetail = fed.readFederationCategory('crypto-prices');
check('category detail: 5-slot plan, cache EMPTY/NO_DATA not served',
  fedDetail.ok && fedDetail.data.plan.attempts.length === 5 &&
  fedDetail.data.plan.attempts[4].decision === 'EMERGENCY' &&
  fedDetail.data.cache.state === 'EMPTY' && fedDetail.data.cache.serve === false);
check('unknown category stays null, no nearest-match invention',
  fed.readFederationCategory('not-a-real-category-xyz').data === null);
const fedFacade = read('mobile/src/data/federation.ts');
check('facade single-homes all 4 contracts, no fetch/provider call',
  ['federated-data', 'sovereign-federation', 'data-acquisition', 'rpc-federation']
    .every((n) => fedFacade.includes(`packages/knowledge-data/src/${n}`)) &&
  !fedFacade.includes('fetch('));
const fedPanel = read('mobile/src/components/FederationPanel.tsx');
check('FederationPanel tablet pairs cards, phone stacks, a11y picker',
  fedPanel.includes("layout.isTablet ? '48%' : '100%'") &&
  fedPanel.includes('accessibilityState={{ selected: selectedId === c.id }}') &&
  fedPanel.includes('UNKNOWN — not probed'));
check('Operations mounts FederationPanel',
  read('mobile/src/screens/OperationsScreen.tsx').includes('<FederationPanel />'));
const pkgExports = JSON.parse(read('packages/knowledge-data/package.json')).exports;
check('package exports cover federation/acquisition/RPC/orb/parity',
  ['federated-data', 'sovereign-federation', 'data-acquisition',
   'rpc-federation', 'orb-mini-orbs', 'parity-surface']
    .every((n) => pkgExports[`./${n}`] === `./src/${n}.ts`));

// --- Sections deck tablet grid + mobile a11y floors (2026-12-13) ---
const sectionsScreen = read('mobile/src/screens/SectionsScreen.tsx');
check('Sections deck responsive grid, capped/centred, no stale Build 1',
  sectionsScreen.includes('useResponsive') && sectionsScreen.includes('cellWidth') &&
  sectionsScreen.includes('contentMaxWidth') && !sectionsScreen.includes('Build 1'));
check('deck columns phone1/compact2/tablet3/large4 via shared layout',
  resp.layoutFor(390, 844).columns === 1 && resp.layoutFor(700, 1000).columns === 2 &&
  resp.layoutFor(1024, 1366).columns === 3 && resp.layoutFor(1366, 1024).columns === 4);
check('shared chip style meets 44px touch floor for Pressable chips',
  shell.includes('minHeight: 44') && shell.includes("justifyContent: 'center'"));
check('section card + status pill announce truth state to AT',
  read('mobile/src/components/SectionCard.tsx').includes('State: ${truthLabels[section.state]}') &&
  read('mobile/src/components/StatusPill.tsx').includes('accessibilityLabel={`State: ${label}`}'));
check('tab bar AT labels on all 5 tabs + 44px item floor',
  (nav.match(/tabBarAccessibilityLabel/g) || []).length === 5 &&
  nav.includes('tabBarItemStyle: { minHeight: 44 }'));

// --- Web responsive ---
check('web living panel widens on tablet, grid collapses on tiny phone',
  read('src/worlds/LivingWorldLayer.tsx').includes('md:w-[min(440px,54vw)]') &&
  read('src/worlds/LivingWorldLayer.tsx').includes('min-[420px]:grid-cols-2'));
check('web talk stage widens on tablet',
  read('src/worlds/BotTalkFullScreen.tsx').includes('md:max-w-3xl'));

// --- Visual/a11y floors + safe-area clearance (2026-12-13) ---
check('shared floors consumed: launcher clearance + tab bar inset',
  launcher.includes('launcherClearance(layout, insets.bottom, insets.right)') &&
  launcher.includes('useSafeAreaInsets') &&
  nav.includes('tabBarHeightWithInset(insets.bottom)'));
check('launcher expanded tracks mini-orbs, layout btn 44px, no 7px label',
  launcher.includes('expanded: miniOpen || state === \'active\'') &&
  launcher.includes('minWidth: touch.min, minHeight: touch.min') &&
  !launcher.includes('fontSize: 7'));
check('mobile text floor: no sub-10 fontSize in launcher/globe edge',
  launcher.includes('fontSize: fontSize.floor') &&
  globe.includes('edgeLabel: { color: colors.textMuted, fontSize: fontSize.floor') &&
  !globe.includes('fontSize: 9'));
check('shared 44px input single-homed, screens consume it',
  shell.includes('input: {') && shell.includes('minHeight: 44') &&
  read('mobile/src/screens/EncyclopediaScreen.tsx').includes('style={shellStyles.input}') &&
  read('mobile/src/screens/EncyclopediaScreen.tsx').includes('accessibilityLabel="Search Encyclopedia titles"') &&
  (read('mobile/src/screens/OpportunitiesScreen.tsx').match(/shellStyles\.input/g) || []).length === 2 &&
  (earningsScreen.match(/shellStyles\.input/g) || []).length === 3 &&
  !earningsScreen.includes('inputStyle'));
// Lane 10: hits are enabled (section-resolved); disabled only
// when no navigation handler is mounted, still announced.
check('command bar chip 44px + disabled states announced',
  commandBar.includes('metaChipBtn: { minHeight: touch.min') &&
  commandBar.includes('accessibilityState={{ disabled: true }}') &&
  commandBar.includes('accessibilityState={{ disabled: !onOpenSection }}'));
const tokens = read('mobile/src/theme/tokens.ts');
check('mobile tokens aligned to web colour law, floor token present',
  tokens.includes("bgVoid: '#050505'") && tokens.includes("purpleAi: '#8B5CFF'") &&
  tokens.includes("greenVerified: '#32D74B'") && tokens.includes("blueElectric: '#00B7FF'") &&
  tokens.includes("redAlarm: '#FF3B30'") && tokens.includes('floor: 10') &&
  !tokens.includes('#8b5cf6') && !tokens.includes('#05070a'));

finish(report());

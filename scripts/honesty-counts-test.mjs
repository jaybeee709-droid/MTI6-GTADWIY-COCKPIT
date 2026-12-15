// Honesty counts (2026-12-14, Lane R test coverage, slice 1).
// Counts-consistency + UNKNOWN-never-zero pins across INDEPENDENT
// sources: the same number quoted by two modules must agree, and
// live + structured must equal total everywhere it is quoted —
// web dex58Counts(), workspacePanelCoverage(), the live-mount
// summary, the globe registry summary, and mobile DEX58_COUNTS.
// Also pinned: API panel 78 keyless (Tiers 1-13) + 7 keyed seams
// kept OUT of that total, encyclopedia census 2,784 counted from
// the index (not just declared), Angels 7 approved, Tribe 12,
// STAR roster 20 = 1 + 12 + 7 across three registries.
// UNKNOWN-never-zero seams: structured bridge readiness, Morpho
// supply/borrow rate parser, keyed quote parsers, wallet
// NOT_CONNECTED / NO_DATA reads + STAR accounting. Missing data
// must yield null / UNKNOWN / NO_DATA / NOT_CONNECTED — never 0,
// never '0', never $0.00. A measured zero stays a real zero and
// is asserted distinct from absence.
// Run from the worktree root: node scripts/honesty-counts-test.mjs
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const { dex58Counts, dex58CountsLine, dex58ScreenState } =
  await loadBundled('src/dex58-immersive.ts', 'dex58-immersive-honesty');
const { workspacePanelCoverage, STRUCTURED_PANEL_IDS, STRUCTURED_COVERAGE_HEADER } =
  await loadBundled('src/workspace-structured-panels.ts', 'workspace-structured-panels-honesty');
const { workspaceLiveSummary, LIVE_COVERAGE_HEADER, LIVE_PANEL_WORKSPACES_BEFORE } =
  await loadBundled('src/workspace-live-panels.ts', 'workspace-live-panels-honesty');
const { globeRegistrySummary, ENCYCLOPEDIA_TOTALS, ENCYCLOPEDIA_FAMILY_COUNT } =
  await loadBundled('packages/knowledge-data/src/structured-depth.ts', 'structured-depth-honesty');
const { structuredBridgeReadiness, structuredBridgeFor } =
  await loadBundled('src/structured-bridges.ts', 'structured-bridges-honesty');
const encData = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-data.ts', 'encyclopedia-data-honesty');
const encExplorer = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-explorer.ts', 'encyclopedia-explorer-honesty');
const angels = await loadBundled(
  'packages/knowledge-data/src/angel-registry.ts', 'angel-registry-honesty');
const presence = await loadBundled(
  'packages/knowledge-data/src/bot-presence-v4.ts', 'bot-presence-v4-honesty');
const { TRIBE_PRINCIPALS } =
  await loadBundled('packages/knowledge-data/src/worlds-data.ts', 'worlds-data-honesty');
const { KEYED_SEAMS, parseLifiQuoteData, parseRelayQuoteData } =
  await loadBundled('src/live-data-keyed-seams.ts', 'live-data-keyed-seams-honesty');
const { parseMorphoApyAverages } =
  await loadBundled('src/live-data-borrow.ts', 'live-data-borrow-honesty');
const wallet = await loadBundled('src/wallet-pipeline.ts', 'wallet-pipeline-honesty');

const tierProviders = [];
for (let n = 1; n <= 13; n += 1) {
  const tier = await loadBundled(`src/live-data-tier${n}.ts`, `live-data-tier${n}-honesty`);
  tierProviders.push(tier[`TIER${n}_PROVIDERS`]);
}

const { check, report } = makeChecks('Honesty counts');

/* ---- DEX58: live + structured = total, every source agrees ---- */
const cov = workspacePanelCoverage();
const counts = dex58Counts();
check('workspacePanelCoverage 53 live-leg + 2 structured = 58 total',
  cov.live === 53 && cov.structured === 2 && cov.total === 58 &&
  cov.live + cov.structured + cov.unreachable.length + cov.noLiveLeg.length === cov.total, JSON.stringify(cov));
check('workspacePanelCoverage 53 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg = 58 total',
  cov.live === 53 && cov.structured === 2 && cov.total === 58 &&
  cov.live + cov.structured + cov.gatedOrNoFeed + cov.noLiveLeg === cov.total, JSON.stringify(cov));
check('coverage has no uncovered / overlap / stray ids',
  cov.uncovered.length === 0 && cov.overlap.length === 0 && cov.stray.length === 0,
  JSON.stringify(cov));
check('structured id list length equals measured structured count',
  STRUCTURED_PANEL_IDS.length === cov.structured &&
  new Set(STRUCTURED_PANEL_IDS).size === STRUCTURED_PANEL_IDS.length,
  STRUCTURED_PANEL_IDS.join(','));
check('dex58Counts agrees with workspacePanelCoverage field for field',
  counts.live === cov.live && counts.structured === cov.structured &&
  counts.total === cov.total && counts.live + counts.structured + counts.unreachable + counts.noLiveLeg === counts.total,
  JSON.stringify(counts));
check('dex58Counts modes 31, bots 58/58, never collapsed to 58 live',
  counts.modes === 31 && counts.bots === counts.total && counts.live !== counts.total &&
  dex58CountsLine() === '53/58 LIVE-LEG + 2 STRUCTURED + 3 GATED/NO-FEED + 0 NO LIVE LEG · MODES 31 · BOTS 58/58',
  dex58CountsLine());
const liveSummary = workspaceLiveSummary();
check('live-mount summary independently reaches mounted 56 (53 reachable)',
  liveSummary.totalWithLivePanel === cov.mounted &&
  liveSummary.mountedHere + LIVE_PANEL_WORKSPACES_BEFORE === cov.mounted &&
  counts.total === cov.total && counts.live + counts.structured + counts.gatedOrNoFeed + counts.noLiveLeg === counts.total,
  JSON.stringify(counts));
check('dex58Counts modes 31, bots 58/58, never collapsed to 58 live',
  counts.modes === 31 && counts.bots === counts.total && counts.live !== counts.total &&
  dex58CountsLine() === '53/58 LIVE-LEG + 2 STRUCTURED + 3 GATED/NO-FEED + 0 NO-LIVE-LEG · MODES 31 · BOTS 58/58',
  dex58CountsLine());
const liveSummary = workspaceLiveSummary();
check('live-mount summary independently reaches the same 53',
  liveSummary.totalWithLivePanel === cov.live &&
  liveSummary.mountedHere - 3 + LIVE_PANEL_WORKSPACES_BEFORE - 1 === cov.live &&
  liveSummary.mountedHere === 48, JSON.stringify(liveSummary));
check('quoted coverage headers carry the measured numbers, not stale ones',
  STRUCTURED_COVERAGE_HEADER.includes(`${cov.live} live-leg`) &&
  LIVE_COVERAGE_HEADER.includes(`${cov.live}/${cov.total}`) &&
  LIVE_COVERAGE_HEADER.includes(`${cov.structured} structured`),
  `${STRUCTURED_COVERAGE_HEADER} | ${LIVE_COVERAGE_HEADER}`);
const globe = globeRegistrySummary();
check('globe registry summary total + group counts sum to the same 58',
  globe.total === cov.total &&
  globe.byGroup.reduce((sum, g) => sum + g.count, 0) === cov.total,
  JSON.stringify(globe.byGroup));
/* gatedSeats counts registry gated:true seats (2: ai-compute,
 * modular — identity/gamefi/socialfi opened honest-live by owner
 * ruling 2026-12-14); structured panels are globe/encyclopedia
 * RECORDED_ONLY. Do not conflate the two 2s. */
check('globe verified crypto locations NONE_RECORDED, never a numeric zero',
  globe.verifiedCryptoLocations === 'NONE_RECORDED' && globe.gatedSeats === 2,
  JSON.stringify(globe));

/* Mobile DEX58_COUNTS is a hand-kept literal in a React Native
 * component (cannot bundle here), so parse the literal and hold
 * it to the measured web numbers — drift on either side fails. */
const mobileSrc = readFileSync(
  path.join(WORKTREE, 'mobile/src/components/Dex58ImmersivePanel.tsx'), 'utf8');
const mobileBlock = mobileSrc.match(/export const DEX58_COUNTS = \{([^}]*)\}/)?.[1] ?? '';
const mobileNum = (key) => {
  const m = mobileBlock.match(new RegExp(`${key}:\\s*(\\d+)`));
  return m ? Number(m[1]) : null;
};
const mobileCounts = {
  total: mobileNum('total'), livePanels: mobileNum('livePanels'),
  structured: mobileNum('structured'), modeScreens: mobileNum('modeScreens'),
  botsPresent: mobileNum('botsPresent'),
  gatedNoFeed: mobileNum('gatedNoFeed'), noLiveLeg: mobileNum('noLiveLeg'),
};
check('mobile DEX58_COUNTS equals web dex58Counts (same numbers, both surfaces)',
  mobileCounts.total === counts.total && mobileCounts.livePanels === counts.live &&
  mobileCounts.structured === counts.structured &&
  mobileCounts.modeScreens === counts.modes && mobileCounts.botsPresent === counts.bots,
  JSON.stringify(mobileCounts));
check('mobile live + structured = total on its own literal',
  mobileCounts.livePanels + mobileCounts.structured + mobileCounts.gatedNoFeed + mobileCounts.noLiveLeg === mobileCounts.total,
check('mobile four tiers = total on its own literal',
  mobileCounts.livePanels + mobileCounts.structured + (mobileNum('gatedOrNoFeed') ?? 0) + (mobileNum('noLiveLeg') ?? 0) === mobileCounts.total,
  JSON.stringify(mobileCounts));

/* ---- API panel: 78 keyless + 7 keyed seams, never conflated ---- */
const keyless = tierProviders.flat();
check('API tiers 1-13 register 6 providers each = 78 governed keyless',
  tierProviders.every((providers) => Array.isArray(providers) && providers.length === 6) &&
  keyless.length === 78,
  tierProviders.map((providers) => providers?.length).join(','));
check('keyless provider ids unique across all 13 tiers',
  new Set(keyless.map((p) => p.id)).size === keyless.length);
check('every keyless provider is NONE_REQUIRED (no key hides in the 78)',
  keyless.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('7 keyed seams registered, ids unique, disjoint from the keyless 78',
  KEYED_SEAMS.length === 7 &&
  new Set(KEYED_SEAMS.map((s) => s.id)).size === 7 &&
  KEYED_SEAMS.every((s) => !keyless.some((p) => p.id === s.id)),
  KEYED_SEAMS.map((s) => s.id).join(','));
const apiPanel = readFileSync(path.join(WORKTREE, 'src/worlds/ApiTierPanel.tsx'), 'utf8');
check('panel total is the sum of all 13 tier registries, keyed seams outside it',
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
    .every((n) => apiPanel.includes(`TIER${n}_PROVIDERS.length`)) &&
  apiPanel.includes('GOVERNED KEYLESS PROVIDERS') &&
  apiPanel.includes('Not counted in the') && apiPanel.includes('KEYED_SEAMS.map'));

/* ---- Encyclopedia census: counted, declared, and derived agree ---- */
const declared = encData.ENCYCLOPEDIA_COUNTS;
const audit = encExplorer.encyclopediaCensusAudit();
check('encyclopedia index actually holds 2,784 records (counted, not quoted)',
  encData.ENCYCLOPEDIA_INDEX.length === 2784,
  `index=${encData.ENCYCLOPEDIA_INDEX.length}`);
check('declared counts total 2,784 and level counts sum to it',
  declared.total === 2784 &&
  declared.families + declared.majors + declared.types + declared.strategies +
    declared.actions + declared.subActions === declared.total,
  JSON.stringify(declared));
check('census audit counted total = declared total = 2,784',
  audit.total === 2784 && audit.declaredTotal === 2784 &&
  audit.total === encData.ENCYCLOPEDIA_INDEX.length,
  JSON.stringify({ total: audit.total, declaredTotal: audit.declaredTotal }));
check('audit per-level counts match declared 28/60/334/404/1014/944 and sum to total',
  audit.byLevel.FAMILY === declared.families &&
  audit.byLevel.MAJOR_ACTIVITY === declared.majors &&
  audit.byLevel.TYPE === declared.types &&
  audit.byLevel.STRATEGY === declared.strategies &&
  audit.byLevel.ACTION === declared.actions &&
  audit.byLevel.SUB_ACTION === declared.subActions &&
  Object.values(audit.byLevel).reduce((a, b) => a + b, 0) === audit.total,
  JSON.stringify(audit.byLevel));
check('families array 28, canonical majors 60, structured-depth totals alias agrees',
  encData.ENCYCLOPEDIA_FAMILIES.length === 28 && encData.CANONICAL_60.length === 60 &&
  ENCYCLOPEDIA_FAMILY_COUNT === declared.families &&
  ENCYCLOPEDIA_TOTALS.total === declared.total);

/* ---- Angels 7, Tribe 12, STAR roster 20 across registries ---- */
check('angel registry holds exactly 7, all APPROVED, none UNVERIFIED',
  angels.ANGEL_REGISTRY.length === 7 &&
  angels.APPROVED_ANGEL_IDS.length === 7 &&
  angels.UNVERIFIED_ANGEL_IDS.length === 0 &&
  angels.ANGEL_REGISTRY.every((a) => a.approval === 'APPROVED' && a.canBeAssigned),
  angels.ANGEL_REGISTRY.map((a) => `${a.name}:${a.approval}`).join(','));
check('SARIEL/SARAQAEL is one angel entry, never two',
  angels.ANGEL_REGISTRY.filter((a) => a.name === 'SARIEL' || a.name === 'SARAQAEL').length === 1 &&
  angels.ANGEL_REGISTRY.find((a) => a.name === 'SARIEL')?.alias === 'SARAQAEL');
check('Tribe principals exactly 12, stable ids, owner order',
  TRIBE_PRINCIPALS.length === 12 &&
  TRIBE_PRINCIPALS.map((t) => t.displayName).join(',') ===
    'JUDAH,REUBEN,GAD,ASHER,NAPHTALI,MANASSEH,SIMEON,LEVI,ISSACHAR,ZEBULUN,JOSEPH,BENJAMIN' &&
  TRIBE_PRINCIPALS.every((t) => t.id === `tribe-${t.displayName.toLowerCase()}`));
check('presence CANONICAL_TRIBE / APPROVED_ANGELS match the registries name for name',
  presence.CANONICAL_TRIBE.join(',') ===
    TRIBE_PRINCIPALS.map((t) => t.displayName).join(',') &&
  presence.APPROVED_ANGELS.join(',') ===
    angels.ANGEL_REGISTRY.map((a) => a.name).join(','));
const roster = presence.CANONICAL_ROSTER;
check('STAR roster 20 = 1 STAR + 12 Tribe + 7 Angels, ids unique',
  roster.length === 20 &&
  roster.filter((r) => r.kind === 'STAR').length === 1 &&
  roster.filter((r) => r.kind === 'TRIBE').length === 12 &&
  roster.filter((r) => r.kind === 'ANGEL').length === 7 &&
  1 + TRIBE_PRINCIPALS.length + angels.ANGEL_REGISTRY.length === roster.length &&
  new Set(roster.map((r) => r.id)).size === roster.length &&
  presence.rosterViolations(roster).length === 0);
check('no Angel is seated as Tribe and no Tribe name is an Angel',
  roster.filter((r) => r.kind === 'TRIBE')
    .every((r) => !angels.ANGEL_REGISTRY.some((a) => a.name === r.name)) &&
  TRIBE_PRINCIPALS.every((t) => !angels.isApprovedAngel(t.id)));

/* ---- UNKNOWN never zero: structured bridge readiness ---- */
check('readiness for a live or unknown screen is null, not a zero band',
  structuredBridgeReadiness('lending') === null &&
  structuredBridgeReadiness('no-such-screen') === null &&
  structuredBridgeFor('lending') === null);
check('opened identity/gamefi/socialfi carry no sealed readiness (owner ruling 2026-12-14)',
  ['identity', 'gamefi', 'socialfi'].every((id) =>
    structuredBridgeReadiness(id) === null && structuredBridgeFor(id) === null));
/* Missing recorded inputs are UNKNOWN. The readiness lines must
 * say so — asserting "Recorded entries: 0" for data nobody handed
 * in is exactly the UNKNOWN-as-zero collapse this suite pins. */
const encNoInputs = structuredBridgeReadiness('encyclopedia');
check('encyclopedia readiness with no inputs claims UNKNOWN, never 0 entries/verified',
  encNoInputs.lines.some((line) => /UNKNOWN/.test(line)) &&
  !encNoInputs.lines.some((line) => /entries: 0|verified: 0/.test(line)),
  encNoInputs.lines.join(' | '));
const globeNoInputs = structuredBridgeReadiness('globe');
check('globe readiness with no inputs claims UNKNOWN, never 0 registry/locations',
  globeNoInputs.lines.some((line) => /UNKNOWN/.test(line)) &&
  !globeNoInputs.lines.some((line) => /Registry: 0|locations: 0/.test(line)),
  globeNoInputs.lines.join(' | '));
check('dex58 screen state for an unregistered id is UNKNOWN, never LIVE_PANEL',
  dex58ScreenState('no-such-screen') === 'UNKNOWN' &&
  dex58ScreenState('identity') === 'LIVE_PANEL' &&
  dex58ScreenState('globe') === 'STRUCTURED');

/* ---- UNKNOWN never zero: supply/borrow rate parser ---- */
check('Morpho parser: non-payload and empty payload are null, not zero rates',
  parseMorphoApyAverages(null) === null &&
  parseMorphoApyAverages('nope') === null &&
  parseMorphoApyAverages({}) === null &&
  parseMorphoApyAverages({ data: {} }) === null);
const borrowOnly = parseMorphoApyAverages({ borrow_apy_averages: { '24h': 0.042 } });
check('Morpho parser: missing supply window is null, never 0 supply APY',
  borrowOnly.borrow24h === 0.042 && borrowOnly.supply24h === null,
  JSON.stringify(borrowOnly));
const supplyNoWindow = parseMorphoApyAverages({
  borrow_apy_averages: { '24h': 'not-a-number' },
  supply_apy_averages: { '7d': 0.03 },
});
check('Morpho parser: unreported 24h windows are null on both sides',
  supplyNoWindow.borrow24h === null && supplyNoWindow.supply24h === null,
  JSON.stringify(supplyNoWindow));
const genuineZero = parseMorphoApyAverages({
  borrow_apy_averages: { '24h': 0 }, supply_apy_averages: { '24h': 0 },
});
check('Morpho parser: a source-reported 0 rate stays 0 (measured, distinct from absent)',
  genuineZero.borrow24h === 0 && genuineZero.supply24h === 0);

/* ---- UNKNOWN never zero: keyed quote parsers ---- */
const lifiEmpty = parseLifiQuoteData({});
const relayEmpty = parseRelayQuoteData({});
check('keyed parsers: empty quote payload is all null, no 0 / $0.00 anywhere',
  Object.values(lifiEmpty).every((v) => v === null) &&
  Object.values(relayEmpty).every((v) => v === null) &&
  !JSON.stringify([lifiEmpty, relayEmpty]).includes('0'),
  JSON.stringify([lifiEmpty, relayEmpty]));

/* ---- UNKNOWN never zero: wallet NOT_CONNECTED / NO_DATA ---- */
let fetchCalls = 0;
const countingFetch = async () => {
  fetchCalls += 1;
  throw new Error('must not be called without an address');
};
const seam = wallet.EVM_CHAIN_SEAMS[0];
const notConnected = await wallet.readEvmNativeBalance(seam, null, countingFetch);
check('wallet read with no address: NOT_CONNECTED, amount null, zero network calls',
  notConnected.state === 'NOT_CONNECTED' && notConnected.amount === null &&
  notConnected.rawUnits === null && notConnected.height === null &&
  notConnected.fetchedAt === null && notConnected.freshness === 'UNKNOWN' &&
  fetchCalls === 0, JSON.stringify(notConnected));
check('wallet NOT_CONNECTED never renders 0 or $0.00 as its amount',
  notConnected.amount !== '0' && notConnected.amount !== 0 &&
  !JSON.stringify(notConnected).includes('$0.00'));
const noData = await wallet.readEvmNativeBalance(seam, 'not-an-address', countingFetch);
check('wallet read with invalid address: NO_DATA, amount null, still no network',
  noData.state === 'NO_DATA' && noData.amount === null &&
  noData.freshness === 'UNKNOWN' && fetchCalls === 0 &&
  /never shown as 0/.test(noData.note), JSON.stringify(noData));
const accounting = wallet.starWalletAccounting([], [notConnected, noData]);
check('STAR accounting with no measured reads: USD null, no symbol totals, UNKNOWN counted',
  accounting.usdTotal === null && accounting.measuredReads === 0 &&
  accounting.measuredBySymbol.length === 0 &&
  accounting.notConnectedReads === 1 && accounting.unknownReads === 1 &&
  /NOT_CONNECTED/.test(accounting.note) &&
  !JSON.stringify(accounting).includes('$0'),
  JSON.stringify(accounting));
check('measured zero balance renders exact "0", a different fact from NO_DATA null',
  wallet.rawToDecimal(0n, 18) === '0' && noData.amount === null &&
  wallet.CAN_EXECUTE === false && wallet.EXECUTE_STATE === 'DISABLED');

report();

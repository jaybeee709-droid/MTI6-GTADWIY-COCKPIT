/* Platform inventory completeness + Universal Connector status
 * (Lane G, 2026-12-30). Owner: "full up entire platform inventories
 * each list every entry no missing; providers hookups continue
 * keyless wire / keyed tap; Universal Connector verify honestly
 * bots/platform use now vs wiring owed, Tool Router grants
 * owner-gated disabled."
 *
 * This module invents NO entries. Every list derives its counts
 * from the registry that already owns it (imported below) or, where
 * importing would drag React/heavy state into a data module, cites
 * the owning file and the test pins the cited count against that
 * file. Parts (wired/catalog/faded/discovered/gap/avoid) must sum to each
 * list total — validator-enforced. Denominators that overlap
 * (e.g. hookup matrix 179 vs proper census 179, databases 105 vs
 * 86) are named as separate denominators and NEVER summed across
 * lists. Empty/thin lists name the hunt owed; missing entries are
 * fill actions for the integrator, evidenced in registries/queues.
 * Execution DISABLED; nothing here fetches, connects, or grants.
 * Not wired into any panel yet (no shared edits this lane). */
import { screenWaysCounts } from './screen-ways-data';
import { COIN_CATALOG, COIN_CATEGORIES } from './coin-catalog-data';
import { ASSET_UNIVERSE } from './asset-universe-data';
import { dexCexAreasSummary } from './dex-cex-operational-areas';
import { providerRegistryCounts, PROVIDER_IMPORT_LANES } from './provider-registry-2100';
import { keyless420Counts } from './keyless-420-registry';
import { GATEWAY_CENSUS_COUNTS } from './gateway-action-census';
import { apiHookupCounts } from './api-full-hookup-matrix';
import { properConnectionCounts } from './proper-connection-census';
import { masterRegistryCounts } from './master-universal-api-registry';
import { acquisitionCounts } from './universal-connector-acquisition';
import { worldCamCounts } from './research2928-worldcams';
import { worldCameraCounts } from './world-camera-registry';
import { globalDatabaseCounts } from './global-databases';
import { globalDbCounts } from './global-database-categories';
import { hookupsCounts } from './hookups-full';
import { universalConnectorCounts } from './universal-connector-registry';
import { methodFetcherCounts } from './method-fetchers';
import { masterFallbackCounts } from './master-fallback-engine';
import { resourceCounts } from './resource-registry-az';
import { inventoryAzCounts } from './inventory-az';
import { TRIBE_PRINCIPALS, APPROVED_ANGELS, APPROVED_WORKER_NAMES } from './principal-registry';
import { missNothingCensus, OWNER_TAP_QUEUE } from './miss-nothing-checklist';
import { keylessHookupCounts } from './keyless-hookups-20261230';
import { acquisitionCounts as apiAcquisitionCounts } from './api-acquisition-registry';
import { summarizeApiKeySeams } from './api-key-seam-inventory';

export const PLATFORM_INVENTORY_DATE = '2026-12-30' as const;
export const PLATFORM_INVENTORY_CAN_EXECUTE = false as const;

export interface InventoryParts {
  wired: number; catalog: number; faded: number;
  /* Cycle8: DISCOVERED is its own bucket (providers-2100 fold);
   * 0 for every list that does not record discovered rows.
   * Never folded into wired/catalog. */
  discovered: number; gap: number; avoid: number;
}
export interface InventoryList {
  id: string;
  label: string;
  /** Owning registry file — the single home of the entries. */
  source: string;
  /** DERIVED = counted by import here; CITED = count pinned by test
   *  against the source file (import would drag React/state). */
  derivation: 'DERIVED' | 'CITED';
  total: number;
  parts: InventoryParts;
  denominator: string;
  /** Named empty/thin spots; hunt owed, never silently zero. */
  thin: string[];
  huntOwed: string;
}

const P = (wired = 0, catalog = 0, faded = 0, gap = 0, avoid = 0,
  discovered = 0): InventoryParts =>
  ({ wired, catalog, faded, discovered, gap, avoid });
const n = (rec: Record<string, number>, ...keys: string[]) =>
  keys.reduce((s, k) => s + (rec[k] ?? 0), 0);

function buildLists(): InventoryList[] {
  const ways = screenWaysCounts();
  const coinStatus: Record<string, number> = {};
  for (const c of COIN_CATALOG) coinStatus[c.status] = (coinStatus[c.status] ?? 0) + 1;
  const assetStatus: Record<string, number> = {};
  for (const a of ASSET_UNIVERSE) assetStatus[a.status] = (assetStatus[a.status] ?? 0) + 1;
  const dex = dexCexAreasSummary();
  const prov = providerRegistryCounts();
  const k420 = keyless420Counts();
  const gw = GATEWAY_CENSUS_COUNTS;
  const matrix = apiHookupCounts();
  const proper = properConnectionCounts();
  const master = masterRegistryCounts();
  const acq = acquisitionCounts();
  const cams = worldCamCounts();
  const camSrc = worldCameraCounts();
  const dbs = globalDatabaseCounts();
  const gdb = globalDbCounts();
  const hook = hookupsCounts();
  const uc = universalConnectorCounts();
  const methods = methodFetcherCounts();
  const fb = masterFallbackCounts();
  const res = resourceCounts();
  const az = inventoryAzCounts();
  const miss = missNothingCensus();
  const keyless30 = keylessHookupCounts();
  const apiAcq = apiAcquisitionCounts();
  const seams = summarizeApiKeySeams();
  const dbThin = dbs.perCategory.filter((c) => c.WIRED === 0).map((c) => c.id);

  return [
    { id: 'screens-worlds', label: 'Screens / sections (worlds)', source: 'src/app-types.tsx',
      derivation: 'CITED', total: 28, parts: P(0, 28),
      denominator: '28 WORLDS entries; 14 in MENU_WORLD_IDS, 8 MENU_GROUPS. Bright/faded per screen is not recorded in the registry, so all 28 are catalog here — not a claim any screen is dark.',
      thin: ['per-screen bright/faded state unrecorded'],
      huntOwed: 'Integrator: record wired/catalog/faded per world from rendered checks; do not infer from menu presence.' },
    { id: 'screen-ways', label: 'Ways to earn/trade per screen', source: 'src/screen-ways-data.ts',
      derivation: 'DERIVED', total: ways.ways, parts: P(ways.brightWays, 0, ways.fadedWays),
      denominator: `${ways.screens} screens, ${ways.ways} ways; ${ways.botPaperWays} bot-paper ways are a subset, not added.`,
      thin: [], huntOwed: 'Faded ways turn on only via their named feed/KYC tap; no new ways invented here.' },
    { id: 'dex-cex-areas', label: 'DEX and CEX operational areas', source: 'src/dex-cex-operational-areas.ts',
      derivation: 'DERIVED', total: dex.total, parts: P(dex.wired, dex.alreadyIn, 0, dex.discoveredGaps),
      denominator: '35 areas in registry; miss-nothing checklist carries 37 rows for this section (35 + 2) — discrepancy named, not merged.',
      thin: ['wired = 0 of 35', 'checklist 37 vs registry 35'],
      huntOwed: 'Integrator: identify the 2 checklist-only rows; fill 4 family-only + 6 workspace-only gaps from evidenced areas only.' },
    { id: 'coin-catalog', label: 'Coin catalog', source: 'src/coin-catalog-data.ts',
      derivation: 'DERIVED', total: COIN_CATALOG.length,
      parts: P(0, n(coinStatus, 'CATALOGUED'), n(coinStatus, 'DISTRESSED'),
        n(coinStatus, 'DISCOVERED_UNVERIFIED'), n(coinStatus, 'AVOID_SCAM')),
      denominator: `${COIN_CATALOG.length} coins in ${COIN_CATEGORIES.length} categories; catalogued is not wired/live-priced.`,
      thin: [`${n(coinStatus, 'DISCOVERED_UNVERIFIED')} DISCOVERED_UNVERIFIED`],
      huntOwed: 'Verify or drop the unverified coins; price legs stay NO_DATA until a lawful leg is probed.' },
    { id: 'asset-universe', label: 'Asset classes', source: 'src/asset-universe-data.ts',
      derivation: 'DERIVED', total: ASSET_UNIVERSE.length,
      parts: P(n(assetStatus, 'GATEWAY', 'LIVE_KEYLESS'), n(assetStatus, 'CATALOG'), 0, n(assetStatus, 'NO_DATA')),
      denominator: 'Asset classes, not symbols; availability law: no exchange hooked up = no asset works.',
      thin: [], huntOwed: 'NO_DATA classes need a keyless leg or owner tap; never shown as working.' },
    { id: 'encyclopedia', label: 'Encyclopedia records', source: 'src/encyclopedia-adoption.ts',
      derivation: 'CITED', total: 2784, parts: P(0, 2784),
      denominator: '2,784 records, all UNVERIFIED; promotion needs owner per-record-class ruling.',
      thin: ['0 verified of 2,784'],
      huntOwed: 'Owner ruling owed before any promotion; never re-import blindly or regenerate IDs.' },
    { id: 'providers-2100', label: 'Providers vs 2,100 target', source: 'src/provider-registry-2100.ts',
      derivation: 'DERIVED', total: prov.target,
      parts: P(n(prov.byFree, 'KEYLESS_VERIFIED'),
        n(prov.byFree, 'KEYLESS_CANDIDATE', 'SELF_HOSTED_FREE', 'UNKNOWN_TRIAGE', 'FREE_ACCOUNT_EMBED', 'LOCAL_DEVICE'),
        n(prov.byFree, 'FREE_REGISTRATION_CANDIDATE', 'FREE_REGISTRATION_KEY_STORED', 'OWNER_RULING', 'NEEDS_BRIDGE_OR_HUB', 'APPROVAL_GATED'),
        prov.shortfall, n(prov.byFree, 'DEAD_OR_SKIP'),
        n(prov.byFree, 'DISCOVERED')),
      denominator: `Seed ${prov.seedUnique} unique (base ${prov.baseSeedUnique} + DISCOVERED ${prov.discovered} folded cycle8) + shortfall ${prov.shortfall} = target ${prov.target}. DISCOVERED is faded/inert, never wired/catalog, never claimed free/connected; UNKNOWN_TRIAGE is catalog, never claimed free/connected.`,
      thin: [`DISCOVERED ${prov.discovered} awaiting triage/probe/owner tap`, 'Universal connection methods lane: 2 seed rows'],
      huntOwed: `Triage DISCOVERED rows per provider (licence/quota/cost/auth/coverage): A dated probe, B/C owner tap one by one; import lanes (${PROVIDER_IMPORT_LANES.map((l) => l.catalog).join('; ')}) now feed surplus beyond target, never double-counted.` },
    { id: 'keyless-420', label: 'Keyless-420 registry', source: 'src/keyless-420-registry.ts',
      derivation: 'DERIVED', total: k420.total,
      parts: P(k420.byPlatform.WIRED_KEYLESS_CONSUMER ?? 0,
        n(k420.byClass, 'KEYLESS_CANDIDATE', 'SELF_HOSTED_FREE'), n(k420.byClass, 'NEEDS_KEY_OR_ACCOUNT')),
      denominator: `420 entries / ${k420.categories} categories but ${k420.uniqueNames} unique names (${k420.duplicateEntries} duplicate entries) — entries denominator, dedupe owed.`,
      thin: [`${k420.duplicateEntries} duplicate entries`],
      huntOwed: 'Dedupe to unique providers before counting toward the 2,100; candidates need dated probes.' },
    { id: 'gateway-families', label: 'Gateway families', source: 'src/gateway-action-census.ts',
      derivation: 'DERIVED', total: gw.families,
      parts: P(gw.keylessOrInternalFamilies, 0, gw.keyedFamilies),
      denominator: `${gw.families} families / ${gw.actions} actions; keyed families are faded until key stored + dated probe. ${gw.orphans} orphan rows separate.`,
      thin: [`probe defined for only ${gw.probeDefinedFamilies} of ${gw.families} families`],
      huntOwed: `Define dated probes for the ${gw.noProbeFamilies} families without one; signup queued for ${gw.signupQueuedFamilies}.` },
    { id: 'hookup-matrix', label: 'API full-hookup matrix rows', source: 'src/api-full-hookup-matrix.ts',
      derivation: 'DERIVED', total: matrix.total,
      parts: P(n(matrix.byStatus, 'CONNECTION_TESTED', 'RECORDED_LIVE', 'WIRED_KEYLESS_UNTESTED', 'LOCAL_ONLY'),
        n(matrix.byStatus, 'CONFIGURED_UNTESTED'),
        n(matrix.byStatus, 'KEY_STORED', 'RATE_LIMITED', 'UPSTREAM_ERROR'),
        n(matrix.byStatus, 'NOT_CONNECTED')),
      denominator: `${matrix.total} rows covering ${matrix.gatewayActionsCovered} gateway actions / ${matrix.censusFamiliesCovered} census families; WIRED_KEYLESS_UNTESTED is wired, not measured.`,
      thin: [], huntOwed: 'Keyless rows: dated probe. Keyed rows: owner tap, secure paste, dated TEST LIVE. Stored is not connected.' },
    { id: 'proper-census', label: 'Proper connection census (same matrix denominator)', source: 'src/proper-connection-census.ts',
      derivation: 'DERIVED', total: proper.total,
      parts: P(n(proper.byVerdict, 'MEASURED_BEFORE_RECHECK', 'CONNECTION_TESTED_DATED_RECHECK'),
        n(proper.byVerdict, 'WIRED_UNTESTED', 'LOCAL_ONLY'),
        n(proper.byVerdict, 'KEY_STORED_TEST_NEXT', 'RATE_LIMITED_HARD_STOP', 'UPSTREAM_ERROR_NOT_TESTED'),
        n(proper.byVerdict, 'SEAM_READY_NOT_CONNECTED', 'BLOCKED_OR_GATED')),
      denominator: `Same ${proper.total} rows as the hookup matrix, judged stricter (measured vs wired). Do NOT add the two lists.`,
      thin: [`${proper.rowsWithoutProbe} rows without a probe definition`],
      huntOwed: 'Recheck measured rows by date; 429 is a hard stop for that provider, move to a distinct fallback.' },
    { id: 'master-chain-legs', label: 'Master registry chain legs', source: 'src/master-universal-api-registry.ts',
      derivation: 'DERIVED', total: master.chainLegs,
      parts: P(n(master.byState, 'RECORDED_LIVE', 'CONNECTION_TESTED', 'WIRED_KEYLESS_UNTESTED'),
        n(master.byState, 'CANDIDATE_NOT_CONNECTED', 'CONFIGURED_UNTESTED', 'LOCAL_ONLY'),
        n(master.byState, 'KEY_STORED', 'GATED_OWNER_RULING'),
        n(master.byState, 'NOT_CONNECTED'), n(master.byState, 'DEAD_DO_NOT_GET', 'SKIP_DELIBERATE')),
      denominator: `${master.chainLegs} legs across ${master.domains} domains / ${master.screensCovered} screens; fallback lanes ${master.fallbackLanes}.`,
      thin: [], huntOwed: 'Candidates wire keyless or queue for owner tap in chain order; floor is NO_DATA, never invented.' },
    { id: 'acquisition-queue', label: 'Universal Connector acquisition queue', source: 'src/universal-connector-acquisition.ts',
      derivation: 'DERIVED', total: acq.total,
      parts: P(n(acq.byAction, 'LOCAL_READY'), n(acq.byAction, 'DATED_PROBE', 'RECHECK_DATED'),
        n(acq.byAction, 'FREE_SIGNUP'), n(acq.byAction, 'WIRE_KEYLESS', 'BLOCKED', 'OWNER_RULING'),
        n(acq.byAction, 'DEAD_OR_SKIP')),
      denominator: `${acq.total} queue rows from ${acq.domains} master domains; ${acq.domainsWithAnswer} domains have an answering leg.`,
      thin: acq.domainsNoAnswer.map((d) => `no answering leg: ${d}`),
      huntOwed: 'Work in queue order: wire keyless, owner-tap keyed, dated probe; no-answer domains hunt first.' },
    { id: 'cameras-countries', label: 'World traffic cameras by country', source: 'src/research2928-worldcams.ts',
      derivation: 'DERIVED', total: cams.total,
      parts: P(cams.byClass.WIRED_KEYLESS ?? 0, cams.byClass.CATALOG_OFFICIAL_LINK ?? 0,
        cams.byClass.KEYED_OR_AGREEMENT_FADED ?? 0, cams.byClass.NO_DATA_GAP ?? 0),
      denominator: '179 country rows (177 spine + 2 supplemental). Whole-world NOT done while gap > 0.',
      thin: ['Africa 49 gap', 'Asia 37 gap', 'North America 15 gap', 'Europe 12 gap'],
      huntOwed: 'Per-country official keyless source hunt, Africa/Asia first; gap stays NO_DATA, never a borrowed feed.' },
    { id: 'camera-sources', label: 'Camera sources registry', source: 'src/world-camera-registry.ts',
      derivation: 'DERIVED', total: camSrc.total,
      parts: P(n(camSrc.byState, 'WIRED_MAP', 'WIRED_GATEWAY', 'CONNECTION_TESTED_DATED', 'RECORDED_LIVE_DATED'),
        n(camSrc.byState, 'CANDIDATE_FREE', 'LINK_OUT'), n(camSrc.byState, 'KEY_STORED_NOT_TESTED'),
        n(camSrc.byState, 'BLOCKED_AGREEMENT', 'BLOCKED_APPROVAL', 'BLOCKED_NO_OFFICIAL_API', 'EMPTY_UPSTREAM')),
      denominator: '82 named sources — a different denominator from the 179 country rows; do not add.',
      thin: ['South America 1 source', 'Africa 2 sources'],
      huntOwed: 'Blocked stays blocked until agreement/approval; stills are NEAR-LIVE dated, never live video.' },
    { id: 'databases-rows', label: 'Global databases (22 categories)', source: 'src/global-databases.ts',
      derivation: 'DERIVED', total: dbs.rows, parts: P(dbs.totals.WIRED, dbs.totals.CATALOG, dbs.totals.FADED, dbs.totals.GAP),
      denominator: `${dbs.categories} categories / ${dbs.rows} rows; tap queue ${dbs.tapQueue}; ${dbs.localSeams} local seams separate. Whole-world done: no category claims it.`,
      thin: dbThin.map((id) => `zero wired: ${id}`),
      huntOwed: 'Wire keyless rows, owner-tap keyed rows, hunt a lawful source for each GAP slot.' },
    { id: 'global-db-sources', label: 'Global DB category sources (86 denominator)', source: 'src/global-database-categories.ts',
      derivation: 'DERIVED', total: gdb.sources,
      parts: P(gdb.byStatus.WIRED ?? 0, n(gdb.byStatus, 'CATALOG', 'DISCOVERED'),
        gdb.byStatus.FADED ?? 0, 0, gdb.byStatus.DO_NOT_GET ?? 0),
      denominator: '86 candidate sources across the same 22 categories — overlaps the 105-row list; do not add.',
      thin: [], huntOwed: 'Reconcile 86 vs 105 into one derived home (integrator); DISCOVERED is not verified.' },
    { id: 'connector-catalog', label: 'Connector catalog (hookups)', source: 'src/hookups-full.ts',
      derivation: 'DERIVED', total: hook.connectors, parts: P(hook.connectorsKeylessLive, 0, 0, hook.connectorsNotConnected),
      denominator: '47 connectors; only GitHub is KEYLESS_LIVE. MQTT feeds (5) counted in UC audit, not here.',
      thin: ['1 wired of 47'],
      huntOwed: 'Each NOT_CONNECTED connector needs its auth-class path (keyless wire / owner tap / link-out).' },
    { id: 'uc-profiles', label: 'Universal Connector seed profiles', source: 'src/universal-connector-registry.ts',
      derivation: 'DERIVED', total: uc.profiles,
      parts: P(uc.bright, n(uc.byStatus, 'CATALOG_ONLY', 'LINK_OUT_ONLY', 'MANUAL_IMPORT_ONLY'),
        n(uc.byStatus, 'WAITING_OWNER_TAP', 'KEYLESS_WIRED_UNMEASURED'), 0, uc.traps),
      denominator: `14 seed profiles exercising ${uc.families} families / auth A-G / ${uc.categories} categories — shape demo, not the provider census.`,
      thin: ['14 profiles vs 999 seed providers'],
      huntOwed: 'Generate a profile per seed provider from registry fields; bright only with dated measured health.' },
    { id: 'method-fetchers', label: 'Method fetchers / parsers', source: 'src/method-fetchers.ts',
      derivation: 'DERIVED', total: methods.methods,
      parts: P(methods.wiredEvidenced, methods.seamParserBuilt + methods.seamPartialExisting,
        0, methods.recognizedOnly + methods.notConnected),
      denominator: '19 connection methods; parser built is a seam, not a consumer.',
      thin: ['1 wired-evidenced of 19', 'no importing consumer in src/'],
      huntOwed: 'Wire parsers into gateway/panel consumers method by method with dated probes.' },
    { id: 'fallback-methods', label: 'Master fallback methods', source: 'src/master-fallback-engine.ts',
      derivation: 'DERIVED', total: fb.methods,
      parts: P(fb.wiredEvidenced, fb.seamPartial + fb.recognizedOnly, 0, fb.notConnected),
      denominator: `29 methods across ${fb.routers.API_ROUTER + fb.routers.FILE_ROUTER + fb.routers.DEVICE_ROUTER} router assignments (API/file/device seams).`,
      thin: ['2 wired-evidenced of 29', 'no importing consumer in src/'],
      huntOwed: 'Route real requests through selectFallback; protected items and hard gates stay enforced.' },
    { id: 'resource-az', label: 'A-Z resources', source: 'src/resource-registry-az.ts',
      derivation: 'DERIVED', total: res.legs, parts: P(res.liveKeyless, res.linkOut, res.ownerTap, 0, res.skip),
      denominator: `${res.categories} categories / ${res.legs} legs.`,
      thin: res.gaps,
      huntOwed: 'Named gaps hunted keyless-first; link-out stays link-out, never scraped.' },
    { id: 'inventory-az-boxes', label: 'Inventory A-Z boxes', source: 'src/inventory-az.ts',
      derivation: 'DERIVED', total: az.totalBoxes, parts: P(0, az.totalBoxes),
      denominator: `${az.letters} letter boxes + ${az.sectionBoxes} section + ${az.gapBoxes} gap playbooks; instruction cards only, execution DISABLED.`,
      thin: ['0 wired — cards, not connections'],
      huntOwed: 'Bots prepare/monitor per card; owner approves; no card upgrades an honest state.' },
    { id: 'bots-roster', label: 'Bots: Tribes + Angels + approved worker names', source: 'src/principal-registry.ts',
      derivation: 'DERIVED', total: TRIBE_PRINCIPALS.length + APPROVED_ANGELS.length + APPROVED_WORKER_NAMES.length,
      parts: P(0, TRIBE_PRINCIPALS.length + APPROVED_ANGELS.length + APPROVED_WORKER_NAMES.length),
      denominator: `12 Tribes + 7 Angels + ${APPROVED_WORKER_NAMES.length} approved worker names; STAR is the owner, counted separately (roster 1+12+7=20). Registry presence is not a running worker — WORKERS ACTIVE needs fresh heartbeats.`,
      thin: [`only ${APPROVED_WORKER_NAMES.length} approved worker names; rest NAME_PENDING`],
      huntOwed: 'Worker names only from the owner scriptural registry; uncertain stays REQUIRES VERIFICATION, never guessed.' },
    { id: 'tool-router-tools', label: 'Tool Router tools', source: 'src/tool-router.ts',
      derivation: 'CITED', total: 16, parts: P(0, 0, 16),
      denominator: '16 registered tools, 0 enabled / 0 available; 15 confirmable for STAR, grants owner-gated and session-only. Faded = proposed, not granted.',
      thin: ['0 available until owner confirms grants'],
      huntOwed: 'Owner tap confirms STAR grants (scope first); principal/worker picker and Angel RQ5 still owed.' },
    { id: 'miss-nothing', label: 'Miss-nothing checklist', source: 'src/miss-nothing-checklist.ts',
      derivation: 'DERIVED', total: miss.total,
      parts: P(miss.byDisposition.WIRED, miss.byDisposition.CATALOG, miss.byDisposition.TAP_QUEUE,
        miss.byDisposition.OWED, miss.byDisposition.AVOID),
      denominator: `${miss.total} rows / ${miss.sections} sections; TAP_QUEUE shown as faded, OWED as gap.`,
      thin: [], huntOwed: 'Work OWED + TAP_QUEUE rows in section order; a row leaves OWED only with evidence.' },
    { id: 'owner-tap-queue', label: 'Owner tap queue', source: 'src/miss-nothing-checklist.ts',
      derivation: 'DERIVED', total: OWNER_TAP_QUEUE.length, parts: P(0, 0, OWNER_TAP_QUEUE.length),
      denominator: 'Sequenced owner taps (key/OAuth/phone/paid-ruling/probe); Muse prepares, owner taps, secure destination only.',
      thin: ['all entries await owner tap; none wired by listing'], huntOwed: 'One by one in sequence; keys to Netlify env NAME only, never chat/GitHub/code.' },
    { id: 'keyless-hookups-20261230', label: 'Keyless hookups 2026-12-30 batch', source: 'src/keyless-hookups-20261230.ts',
      derivation: 'DERIVED', total: keyless30.total,
      parts: P(keyless30.wiredNew + keyless30.already, 0, keyless30.tap, keyless30.gap, keyless30.avoid),
      denominator: '62 researched rows; new legs are CONFIGURED_UNTESTED until a dated probe passes.',
      thin: [], huntOwed: 'Dated probe each new leg; tap rows queue behind the owner tap queue.' },
    { id: 'api-acquisition-legs', label: 'API acquisition legs (3+ per function)', source: 'src/api-acquisition-registry.ts',
      derivation: 'DERIVED', total: apiAcq.legs, parts: P(apiAcq.liveKeyless, 0, apiAcq.ownerTap, 0, apiAcq.dead + apiAcq.skip),
      denominator: `${apiAcq.legs} legs / ${apiAcq.functions} functions, every function 3+ legs.`,
      thin: [], huntOwed: 'Owner-tap legs in signup order; dead/skip never retried as fallbacks.' },
    { id: 'key-seams', label: 'API key seams (env names)', source: 'src/api-key-seam-inventory.ts',
      derivation: 'DERIVED', total: seams.totalNames,
      parts: P(0, seams.registryRecorded + seams.ownerLockNames + seams.infraNames, 0, seams.registryGaps),
      denominator: `${seams.totalNames} env NAMES (${seams.serverOnly} server-only, ${seams.clientPublicIds} client public IDs, ${seams.ownerLockNames} owner-lock, ${seams.infraNames} infra); stored state UNKNOWN — a name is not a stored key.`,
      thin: [`${seams.registryGaps} provider seams missing from the registry`],
      huntOwed: 'Record every provider seam in the registry; values live in Netlify only.' },
  ];
}

export const PLATFORM_INVENTORY_LISTS: InventoryList[] = buildLists();

/* ---- Universal Connector: built vs consumed, honest ---- */
export type UcConsumerState = 'WIRED_CONSUMER' | 'BUILT_NO_CONSUMER' | 'OWED' | 'OWNER_GATED_DISABLED';
export interface UcStatusRow {
  id: string; piece: string; state: UcConsumerState;
  evidence: string; truth: string; nextStep: string;
}
export const UNIVERSAL_CONNECTOR_STATUS: UcStatusRow[] = [
  { id: 'uc-registry-profiles', piece: 'Connector registry: 6 families, auth A-G, 20 categories, 14 seed profiles + validator',
    state: 'BUILT_NO_CONSUMER', evidence: 'src/universal-connector-registry.ts',
    truth: 'No panel, gateway, or bot imports it; only the miss-nothing checklist cites it as a string. Bots/platform cannot use profiles yet.',
    nextStep: 'Integrator: import into a connector surface (FunctionHooksPanel) and generate profiles for the 999 seed providers.' },
  { id: 'uc-acquisition-panel', piece: 'Acquisition queue (312 rows) + panel',
    state: 'WIRED_CONSUMER', evidence: 'src/components/settings/UniversalConnectorAcquisitionPanel.tsx',
    truth: 'Mounted inside FunctionHooksPanel, itself mounted in Settings (OtherWorlds-settings). Viewing connects nothing.',
    nextStep: 'Work the queue: 73 wire-keyless, 59 free-signup owner taps, 145 probe/recheck.' },
  { id: 'master-registry-panel', piece: 'Master registry: 24 domains / 212 chain legs + protections',
    state: 'WIRED_CONSUMER', evidence: 'src/components/settings/FunctionHooksPanel.tsx',
    truth: 'Panel reads domains/protections; guardian-approvals and provider-registry also consume it. Read-only verdicts.',
    nextStep: 'Chain legs turn bright only on dated probe / owner tap + TEST LIVE.' },
  { id: 'gateway-universal-actions', piece: 'Gateway universal.status / universal.route / universal.probe',
    state: 'WIRED_CONSUMER', evidence: 'netlify/functions/mti6-proxy-universal.mjs',
    truth: 'Real handler walks registry legs in order to a NO_DATA floor; it reads a copied registry (mti6-universal-registry-data.mjs), so drift from src/ is possible.',
    nextStep: 'Integrator: generate the netlify copy from src/ or add a drift test; dated-probe routable legs.' },
  { id: 'runtime-connect-seam', piece: 'Client runtime-connect seam (universalRoute/Probe/Status)',
    state: 'WIRED_CONSUMER', evidence: 'src/universal-runtime-connect.ts',
    truth: 'Only FunctionHooksPanel calls it; no bot, screen, or STAR path routes through it yet.',
    nextStep: 'Wire screens/bots to route by domain instead of per-provider calls, behind grants.' },
  { id: 'method-parsers', piece: 'Method fetchers/parsers (19 methods: RSS, GeoJSON, OGC, CSV, GTFS, STAC, HLS, GitHub, manual import…)',
    state: 'BUILT_NO_CONSUMER', evidence: 'src/method-fetchers.ts',
    truth: '14 seam parsers built + 2 partial, 1 wired-evidenced; nothing in src/ imports the module.',
    nextStep: 'Consume parsers in gateway handlers/panels per method; each needs a dated probe on a real source.' },
  { id: 'fallback-engine', piece: 'Master fallback engine (29 methods, API/file/device router seams)',
    state: 'BUILT_NO_CONSUMER', evidence: 'src/master-fallback-engine.ts',
    truth: 'Selection logic + hard gates built; only the checklist cites it. Live fallback today is the gateway chain walk, not this engine.',
    nextStep: 'Route universal.route selection through selectFallback or record why the gateway walk stays.' },
  { id: 'bot-tool-router', piece: 'Bot use via Tool Router (16 tools, 23 classes)',
    state: 'OWNER_GATED_DISABLED', evidence: 'src/tool-router-grants.ts',
    truth: '0 tools enabled/available; STAR grants proposed (15 confirmable) but scope not in force until owner tap; session-only. No Universal Connector tool is registered, so bots cannot call connectors through the router today.',
    nextStep: 'Owner confirms STAR grants; integrator registers a read-only connector tool behind grant+scope; Angel stays proposal-only (RQ5).' },
  { id: 'bot-brain-tools', piece: 'Bot brain tool gate (grant + scope + budget decision)',
    state: 'BUILT_NO_CONSUMER', evidence: 'src/bot-brain-tools.ts',
    truth: 'Decision gate built over Tool Router ids; with grants at 0 every request denies honestly.',
    nextStep: 'After owner grant tap, prove one read-only tool end to end with decision log evidence.' },
  { id: 'auth-classes-live', piece: 'Auth A-G in practice: keyless wire / keyed tap',
    state: 'OWED', evidence: 'src/universal-connector-registry.ts',
    truth: 'A (keyless) legs wire + dated probe; B/C/D stay faded until owner tap + secure paste + dated TEST LIVE; E device chooser, F repo discovery, G manual import never claim live API data.',
    nextStep: 'Continue hookups in acquisition order; stored is never connected.' },
];

export interface FillAction { id: string; action: string; evidence: string; owner: 'INTEGRATOR' | 'OWNER_TAP' | 'HUNT' }
export const INVENTORY_FILL_ACTIONS: FillAction[] = [
  { id: 'fill-providers-1101', action: 'Import + triage 1,101 providers via the 5 named catalog lanes to reach 2,100 unique', evidence: 'src/provider-registry-2100.ts', owner: 'HUNT' },
  { id: 'fill-uc-profiles', action: 'Generate Universal Connector profiles for the 999 seed providers (14 seed profiles today) and mount the registry in a panel', evidence: 'src/universal-connector-registry.ts', owner: 'INTEGRATOR' },
  { id: 'fill-method-consumers', action: 'Wire method parsers + fallback engine into gateway/panel consumers (built, zero importers)', evidence: 'src/method-fetchers.ts', owner: 'INTEGRATOR' },
  { id: 'fill-gateway-probes', action: 'Define dated probes for 128 gateway families / 127 census rows without one', evidence: 'src/gateway-action-census.ts', owner: 'INTEGRATOR' },
  { id: 'fill-camera-gaps', action: 'Hunt official keyless camera sources for 129 gap countries (Africa 49, Asia 37 first)', evidence: 'src/research2928-worldcams.ts', owner: 'HUNT' },
  { id: 'fill-dex-areas-2', action: 'Reconcile DEX/CEX areas 35 (registry) vs 37 (checklist); fill 10 gap areas from evidence only', evidence: 'src/dex-cex-operational-areas.ts', owner: 'INTEGRATOR' },
  { id: 'fill-db-reconcile', action: 'Reconcile databases 105 rows vs 86 sources into one derived home; wire 8 zero-wired categories', evidence: 'src/global-databases.ts', owner: 'INTEGRATOR' },
  { id: 'fill-key-seams-63', action: 'Record 63 provider key seams missing from the registry (env names only)', evidence: 'src/api-key-seam-inventory.ts', owner: 'INTEGRATOR' },
  { id: 'fill-screen-states', action: 'Record bright/faded state per world screen from rendered checks (28 catalog-only today)', evidence: 'src/app-types.tsx', owner: 'INTEGRATOR' },
  { id: 'fill-tap-queue', action: 'Owner taps in sequence: 63 tap-queue entries + 59 free-signup queue rows, secure paste, dated TEST LIVE each', evidence: 'src/miss-nothing-checklist.ts', owner: 'OWNER_TAP' },
  { id: 'fill-tool-grants', action: 'Owner confirms STAR Tool Router grants (15 confirmable, 0 available); then register read-only connector tool for bots', evidence: 'src/tool-router-grants.ts', owner: 'OWNER_TAP' },
  { id: 'fill-worker-names', action: 'Approve further worker names from the scriptural registry (3 approved; rest NAME_PENDING)', evidence: 'src/principal-registry.ts', owner: 'OWNER_TAP' },
];

export function platformInventoryCounts() {
  const lists = PLATFORM_INVENTORY_LISTS;
  return {
    lists: lists.length,
    derived: lists.filter((l) => l.derivation === 'DERIVED').length,
    cited: lists.filter((l) => l.derivation === 'CITED').length,
    listsWithGap: lists.filter((l) => l.parts.gap > 0).length,
    listsWithThin: lists.filter((l) => l.thin.length > 0).length,
    ucRows: UNIVERSAL_CONNECTOR_STATUS.length,
    ucWired: UNIVERSAL_CONNECTOR_STATUS.filter((r) => r.state === 'WIRED_CONSUMER').length,
    ucBuiltNoConsumer: UNIVERSAL_CONNECTOR_STATUS.filter((r) => r.state === 'BUILT_NO_CONSUMER').length,
    ucOwnerGated: UNIVERSAL_CONNECTOR_STATUS.filter((r) => r.state === 'OWNER_GATED_DISABLED').length,
    fillActions: INVENTORY_FILL_ACTIONS.length,
    canExecute: false as const,
  };
}

export function platformInventoryProblems(
  lists: InventoryList[] = PLATFORM_INVENTORY_LISTS,
): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  for (const l of lists) {
    if (ids.has(l.id)) bad.push(`dup:${l.id}`);
    ids.add(l.id);
    const sum = l.parts.wired + l.parts.catalog + l.parts.faded + l.parts.discovered + l.parts.gap + l.parts.avoid;
    if (sum !== l.total) bad.push(`parts-sum:${l.id}:${sum}!=${l.total}`);
    if (l.total <= 0) bad.push(`empty-list:${l.id}`);
    if (!l.source.startsWith('src/')) bad.push(`source:${l.id}`);
    if (l.denominator.length < 20) bad.push(`denominator:${l.id}`);
    if (l.huntOwed.length < 20) bad.push(`hunt:${l.id}`);
    for (const [k, v] of Object.entries(l.parts)) {
      if (!Number.isInteger(v) || v < 0) bad.push(`part:${l.id}:${k}`);
    }
    // A list that is mostly gap/catalog must name what is thin.
    if ((l.parts.gap > 0 || l.parts.wired === 0) && l.thin.length === 0
      && l.id !== 'screen-ways' && l.id !== 'asset-universe' && l.id !== 'hookup-matrix'
      && l.id !== 'master-chain-legs' && l.id !== 'miss-nothing'
      && l.id !== 'keyless-hookups-20261230') {
      bad.push(`thin-unnamed:${l.id}`);
    }
  }
  for (const r of UNIVERSAL_CONNECTOR_STATUS) {
    if (r.truth.length < 30 || r.nextStep.length < 20) bad.push(`uc-row:${r.id}`);
  }
  if (!UNIVERSAL_CONNECTOR_STATUS.some((r) => r.state === 'OWNER_GATED_DISABLED')) {
    bad.push('uc:tool-router-gate-missing');
  }
  return bad;
}

export function platformInventoryCanExecute(): false { return false; }

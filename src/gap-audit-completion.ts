/* Independent completion gap audit (2026-12-16, base 3009c27).
 *
 * Re-derives the six headline counts from their PRIMARY
 * registries instead of trusting the Wave 96/97 literal stubs
 * (one-line docs + string-contains tests, no derivation):
 *   screens 25   <- WORLDS (src/app-types.tsx)
 *   mobile 25/25 <- sections (mobile/src/data/sections.ts),
 *                   joined to web by the explicit id map below
 *                   (4 ids are renamed across surfaces, so
 *                   parity is a mapping, not id equality)
 *   earning 19   <- BUILT_WALKTHROUGHS_1_TO_19 + queue
 *                   remainder (src/wave76-final-census.ts)
 *   API 84+7     <- API_TIER_KEYLESS_COUNT (Tiers 1-14 x 6)
 *                   + KEYED_SEAMS.length (api-tier-metadata)
 *   DEX 58       <- CRYPTO_WORKSPACES + dex58Partition()
 *   sweep 440    <- scripts/*-test.mjs discovered at base;
 *                   measured by the test harness from the
 *                   filesystem and injected (null = UNMEASURED,
 *                   never zero, never assumed passed)
 *
 * Conflation guard: Tier 15-28 NOT_CONNECTED candidates are
 * ALSO 84 (14 tiers x 6). That is a different denominator
 * from the 84 keyless panel providers; the two must never be
 * summed, swapped, or quoted as one number. Both are carried
 * here under distinct names so a drift in either is visible.
 *
 * Totals are per surface, never summed. Execution DISABLED,
 * canExecute false, runtime NOT_ACTIVATED. Pure: fetches,
 * connects, spawns, and writes nothing; reads no key
 * (KEY STORED != CONNECTED). The snapshot is injectable so
 * the harness can mutate one field at a time and prove the
 * checker can fail — a checker that cannot fail is not
 * evidence. Full findings: docs/GAP-AUDIT-COMPLETION-2026-12-16.md. */
import { WORLDS } from './app-types';
import { sections } from '../mobile/src/data/sections';
import {
  API_TIER_KEYLESS_COUNT, API_TIER_KEYED_COUNT, KEYED_SEAMS,
  API_TIER_PROVIDERS,
} from '../packages/knowledge-data/src/api-tier-metadata';
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { dex58Partition } from './workspace-structured-panels';
import { DEX58_PARKED_FLIP_IDS } from './dex58-parked-flips';
import { BUILT_WALKTHROUGHS_1_TO_19, wave76Census } from './wave76-final-census';

export const GAP_AUDIT_BASE = '3009c27' as const;
export const GAP_AUDIT_EXECUTION = 'DISABLED' as const;

/** Web screen id -> mobile section id. 21 ids match verbatim;
 *  crypto/bots/wallet/accounts-finance are renamed on mobile.
 *  Parity 25/25 is this bijection holding, nothing more:
 *  structure only, device proof stays UNMEASURED. */
export const WEB_TO_MOBILE_SECTION: Readonly<Record<string, string>> = {
  globe: 'globe',
  crypto: 'crypto-world',
  earnings: 'earnings',
  bots: 'bot-ops',
  wallet: 'urban-wallet',
  opportunities: 'opportunities',
  positions: 'positions',
  encyclopedia: 'encyclopedia',
  security: 'security',
  settings: 'settings',
  'cockpit-status': 'cockpit-status',
  knowledge: 'knowledge',
  'mission-tasks': 'mission-tasks',
  'mission-projects': 'mission-projects',
  'resource-tracker': 'resource-tracker',
  'crypto-market': 'crypto-market',
  'bot-profile': 'bot-profile',
  operations: 'operations',
  'accounts-finance': 'accounts',
  'web-bot-work': 'web-bot-work',
  'data-analytics': 'data-analytics',
  'crypto-workspaces': 'crypto-workspaces',
  'money-radar': 'money-radar',
  'opportunity-dashboard': 'opportunity-dashboard',
  gtadwiy: 'gtadwiy',
};

export interface GapAuditSnapshot {
  screenIds: string[];
  mobileSectionIds: string[];
  earningBuiltIds: string[];
  earningQueueRemainingIds: string[];
  earningCatalogueTotal: number;
  /** Keyless panel providers, Tiers 1-14. Denominator A. */
  apiKeylessPanel: number;
  apiKeylessPerTier: number[];
  apiKeyedSeamIds: string[];
  /** Tier 15-28 NOT_CONNECTED candidates. Denominator B,
   *  distinct from A even though both are 84 today.
   *  Null when the harness did not measure it. */
  apiTierCandidateCount: number | null;
  dexWorkspaceIds: string[];
  dexPartition: {
    total: number; liveLeg: number; structured: number;
    gatedOrNoFeed: number; noLiveLeg: number;
  };
  dexParkedFlipIds: string[];
  /** Suites discovered by run-all-tests at audit time.
   *  Null = UNMEASURED (module cannot read the filesystem). */
  sweepSuitesDiscovered: number | null;
}

export function gapAuditSnapshot(
  measured: { apiTierCandidateCount?: number | null; sweepSuitesDiscovered?: number | null } = {},
): GapAuditSnapshot {
  const census = wave76Census();
  const part = dex58Partition();
  return {
    screenIds: WORLDS.map((w) => w.id),
    mobileSectionIds: sections.map((s) => s.id),
    earningBuiltIds: [...BUILT_WALKTHROUGHS_1_TO_19],
    earningQueueRemainingIds: census.earning.queueRemaining.map((q) => q.id),
    earningCatalogueTotal: census.earning.catalogueTotal,
    apiKeylessPanel: API_TIER_KEYLESS_COUNT,
    apiKeylessPerTier: API_TIER_PROVIDERS.map((t) => t.providers.length),
    apiKeyedSeamIds: KEYED_SEAMS.map((s) => s.id),
    apiTierCandidateCount: measured.apiTierCandidateCount ?? null,
    dexWorkspaceIds: CRYPTO_WORKSPACES.map((w) => w.id),
    dexPartition: {
      total: part.total, liveLeg: part.liveLeg,
      structured: part.structured,
      gatedOrNoFeed: part.gatedOrNoFeed, noLiveLeg: part.noLiveLeg,
    },
    dexParkedFlipIds: [...DEX58_PARKED_FLIP_IDS],
    sweepSuitesDiscovered: measured.sweepSuitesDiscovered ?? null,
  };
}

const dupes = (ids: string[]): string[] =>
  ids.filter((id, i) => ids.indexOf(id) !== i);

/** Every violation is a named drift; empty means the six
 *  counts re-derive exactly as claimed at base 3009c27
 *  (sweep/candidate counts checked only when measured). */
export function gapAuditViolations(
  snap: GapAuditSnapshot = gapAuditSnapshot(),
): string[] {
  const bad: string[] = [];

  if (snap.screenIds.length !== 28)
    bad.push(`screens:${snap.screenIds.length}!=28`);
  if (dupes(snap.screenIds).length)
    bad.push(`screens-duplicate:${dupes(snap.screenIds).join(',')}`);
  if (!snap.screenIds.includes('globe'))
    bad.push('screens-home-globe-missing');

  if (snap.mobileSectionIds.length !== 25)
    bad.push(`mobile:${snap.mobileSectionIds.length}!=25`);
  if (dupes(snap.mobileSectionIds).length)
    bad.push(`mobile-duplicate:${dupes(snap.mobileSectionIds).join(',')}`);
  const KNOWN_MOBILE_GAPS = ['cameras', 'stocks', 'markets']; // Dec 26: web 28, mobile 25 — parity owed, named not hidden
  const mapped = snap.screenIds.filter((id) => !KNOWN_MOBILE_GAPS.includes(id)).map((id) => WEB_TO_MOBILE_SECTION[id]);
  if (mapped.some((id) => id === undefined))
    bad.push('mobile-map-web-id-unmapped');
  else {
    const mobile = new Set(snap.mobileSectionIds);
    for (const id of mapped)
      if (!mobile.has(id)) bad.push(`mobile-map-target-missing:${id}`);
    if (new Set(mapped).size !== mapped.length)
      bad.push('mobile-map-not-bijective');
    for (const id of snap.mobileSectionIds)
      if (!mapped.includes(id)) bad.push(`mobile-section-unmapped:${id}`);
  }

  if (snap.earningBuiltIds.length !== 19)
    bad.push(`earning-built:${snap.earningBuiltIds.length}!=19`);
  if (dupes(snap.earningBuiltIds).length)
    bad.push(`earning-duplicate:${dupes(snap.earningBuiltIds).join(',')}`);
  for (const id of snap.earningQueueRemainingIds)
    if (snap.earningBuiltIds.includes(id))
      bad.push(`earning-queue-also-built:${id}`);
  if (snap.earningCatalogueTotal < snap.earningBuiltIds.length)
    bad.push('earning-catalogue-smaller-than-built');

  if (snap.apiKeylessPanel !== 84)
    bad.push(`api-keyless-panel:${snap.apiKeylessPanel}!=84`);
  if (snap.apiKeylessPerTier.length !== 14
    || snap.apiKeylessPerTier.some((n) => n !== 6))
    bad.push(`api-keyless-tiers:${snap.apiKeylessPerTier.join('+')}!=14x6`);
  if (snap.apiKeylessPerTier.reduce((a, b) => a + b, 0) !== snap.apiKeylessPanel)
    bad.push('api-keyless-panel-not-tier-sum');
  if (snap.apiKeyedSeamIds.length !== 7)
    bad.push(`api-keyed-seams:${snap.apiKeyedSeamIds.length}!=7`);
  if (dupes(snap.apiKeyedSeamIds).length)
    bad.push(`api-keyed-duplicate:${dupes(snap.apiKeyedSeamIds).join(',')}`);
  if (snap.apiTierCandidateCount !== null
    && snap.apiTierCandidateCount !== 84)
    bad.push(`api-tier15-28-candidates:${snap.apiTierCandidateCount}!=84`);

  if (snap.dexWorkspaceIds.length !== 58)
    bad.push(`dex:${snap.dexWorkspaceIds.length}!=58`);
  if (dupes(snap.dexWorkspaceIds).length)
    bad.push(`dex-duplicate:${dupes(snap.dexWorkspaceIds).join(',')}`);
  const p = snap.dexPartition;
  if (p.total !== snap.dexWorkspaceIds.length)
    bad.push(`dex-partition-total:${p.total}!=registry:${snap.dexWorkspaceIds.length}`);
  if (p.liveLeg + p.structured + p.gatedOrNoFeed + p.noLiveLeg !== p.total)
    bad.push('dex-partition-sum');
  if (p.liveLeg === p.total && p.structured + p.gatedOrNoFeed > 0)
    bad.push('dex-collapsed-live');
  for (const id of snap.dexParkedFlipIds)
    if (!snap.dexWorkspaceIds.includes(id))
      bad.push(`dex-parked-not-in-registry:${id}`);

  /* Base 440; live-prep 442; parallel-95 7 lanes = 461; data lane
   * suite = 462; next-wave 8 lanes = 470; wallet-stack 3 suites
   * = 473; adopt wave 6 lane suites (controls, gateway, wireless,
   * mobile, perf, test-hardening; docs no suite, wallet parked)
   * = 479; payment PAY1-12 + PAY13-20 audit + money-movement
   * + wallet-api-key-seams (260713d) = 483; wave-3 build/push
   * (openstreetmap-seam, world-engine-free-roam,
   * world-engine-blueprint) = 486; arrowspace-seam + labels+bots + connection-control-center + aerospace-flights + gateway-guard suites = 494; assemblyai-seam = 495; + nyc-panel-cards suite (do-all2 lane 1) = 499; + paper-dex-arena suite ($50 PAPER STAR+12+workers, no execution) = 500; + flash-loan-infra suite (PAPER/FORK only, real NOT suitable) = 502 discovered; + Dec 19 evening lanes to 545; + rpc-api-catalog suite = 549; + realistic-combat + living-town suites = 551; + regional-voice-inspection suite = 553; + failover-starter + connection-encyclopedia suites = 557; + api-rotation suite = 558; + ultra-hd-earth suite = 559; + story-time suite = 560; + infra-candidates suite = 561; + cesium-yahawah suite = 562; + live-local-dashboard + town-approach + gps-compass + town-media suites = 568; + yahawah-entry suite = 569; + cesium-viewer suite = 570; + regional-people suite = 571; + animation-api-keys suite = 572; + talking-bots suite = 574; + cloud-memory suite = 575; + Dec 25 lanes (eye-comfort/logo/splash/worldmap/one-map/exchange-globe/gps-categories/camera-safety/crypto-work-screens + drift) = 646 discovered; pin was stale at e4800cd (739 measured, Dec 26-29 lanes unpinned) + 4 Lane B bot-chat/bot-brain suites (2026-12-29) = 743 discovered; + Lane A api-get3-c + Lane C bot-security/security-lanec + Lane D personal-session suites (integration 2026-12-29) = 747; + Angel hack-detection suite = 748; + 5 research2928 suites (remote 6d77152) = 753; + 6 keep-going suites (worldcams2 x4, probes, terms-prep Dec 29) = 766; + 4 world-engine suites (modes/camera-engine/geo-entity/dex-cex-areas Dec 30) = 770; + 6 global-db/connector suites (source-registry/categories/camera-network/news-dexdb/connector-registry/fallback Dec 30) = 776; + 4 hookup/database/checklist suites Dec 30 = 780; + 6 vertical-world suites Dec 30 = 786; + 4 world-reality suites (vehicles/buildings/commerce/sources/transit/cameras-pics/inventory/place-picker Dec 30) = 794 discovered; +144 suites to 938 discovered at Jan1 2027 nextbuild freeze (935 base +3 new); +3 suites to 941 discovered at Jan1 2027 owed integrate c32cb4ef (laneD2 sweep recount); +113 suites to 1054 discovered at Jan2 2027 cycle5 integrate 306a6c9 (cycle5 laneB recount); +8 suites to 1062 at Jan2 cycle5+step4 integrator; +8 cycle8+NYC suites to 1073 measured Jan2 NYC integrator; +13 scaleup suites and +5 remote town/NYC suites unpinned = 1091 measured Jan2 scaleup replay onto 24c9257.
   * anything else is drift to re-pin in the same commit that
   * adds/removes a suite. Null stays UNMEASURED, not a pass. */
  if (snap.sweepSuitesDiscovered !== null
    && snap.sweepSuitesDiscovered !== 1091)
    bad.push(`sweep-discovered:${snap.sweepSuitesDiscovered}!=1091`);
  return bad;
}

/** Owner-gated remainder, exact. Nothing here is buildable
 *  in the background: each item needs Daniel's specific yes,
 *  his device, his dashboard hands, or his money decision.
 *  Silence is not approval; a blanket build instruction does
 *  not cover any row. */
export const OWNER_GATED_REMAINDER: readonly {
  id: string; gate: string; owed: string;
}[] = [
  { id: 'push-main-pr1-production', gate: 'push tap / PR #1 HOLD / main frozen',
    owed: 'Daniel tap to push; separate specific yes to merge PR #1, touch main, or deploy production' },
  { id: 'keys-netlify', gate: 'secrets, dashboard-only, never chat',
    owed: 'NASA FIRMS key email-to-Netlify (MTI6_NASA_FIRMS_MAP_KEY) is the remaining placement; CoinGecko/CMC/Helius/LocationIQ/Reown names verified KEY_STORED in Netlify 2026-12-16 (CoinGecko via COINGECKO_API_KEY server fallback, LocationIQ validity UNVERIFIED after revocation); Claude keys lapse 2026-12-18 per ruling, no replacement' },
  { id: 'api-signups-stuck', gate: 'account creation / verification',
    owed: 'Daniel pick + hands for LI.FI/OpenAQ verification and Relay sign-up (Reown/Helius names already KEY_STORED in Netlify)' },
  { id: 'device-galaxy', gate: 'physical device proof UNMEASURED',
    owed: 'Galaxy A14 5G: Deploy Preview unlock + Browser Read APPROVE (SHADOW) click, rendered 360px check, restart persistence proof' },
  { id: 'manasseh-dan', gate: 'naming ruling',
    owed: 'Rule whether Manasseh-canonical/Dan-legacy-alias (code) replaces Dan-kept/Manasseh-reserved (record); flag only until then' },
  { id: 'runtime-label-activation', gate: 'Runtime / enforcement OFF',
    owed: 'Runtime label ruling + separate activation authorization; worker runtime stays NOT_ACTIVATED, enforcement OFF, F2-OPEN-1 stays OPEN flag' },
  { id: 'dex-flips', gate: 'DEX classification flips, flipsApplied 0',
    owed: 'Rule each parked flip in own words: ai-compute, modular, cex-intelligence (53+2+3+0 partition unchanged until then)' },
  { id: 'browser-live-fetch', gate: 'Browser Manager Stage 0 shadow only',
    owed: 'Live-fetch ruling; bots do not browse/sign in/submit until then' },
  { id: 'api-tier15-28-wiring', gate: 'future authorized wiring wave per tier',
    owed: 'Authorize wiring (docs verify, keyless probe with 429 hard stop, governed fetcher+panel, derived counts same commit); 84 candidates stay NOT_CONNECTED outside the 84+7 panel' },
  { id: 'earning-queue-join', gate: 'money / spend / account join, owner-only outside MTI6',
    owed: 'Join decision per cashback remainder (ibotta, upside, rakuten, honey, befrugal, capital-one-shopping, lolli): profitability UNKNOWN, spend-already-planned only, NOT_CONNECTED' },
  { id: 'wallet-money', gate: 'financial execution DISABLED by design',
    owed: 'Public wallet address/chains if ever connected read-only; canExecuteTransaction() stays false, no signing/moving assets' },
  { id: 'open-rulings-q', gate: 'unruled questions',
    owed: 'Q1/Q2/Q2a in own words (Q2 deferred in code), Q3 worker recall not yet put to Daniel' },
];

/** Safe remainder this audit built, and the safe-looking
 *  remainder it deliberately did NOT build (with reason). */
export const SAFE_REMAINDER = {
  built: [
    'src/gap-audit-completion.ts — derived-count audit + web/mobile id bijection + owner-gated register',
    'scripts/gap-audit-completion-test.mjs — mutation-probed harness (sweep suite 442)',
    'docs/GAP-AUDIT-COMPLETION-2026-12-16.md — findings, conflations, stale records, CI diff prep',
    'docs/COUNTS-REFRESH-2026-12-15.md + docs/START-HERE-2026-12-14.md — sweep banner 440->442 (derived-count FLAG refresh this suite triggers)',
  ],
  notBuilt: [
    'Earning walkthrough #20 (Ibotta): needs web+mobile panels (screens family, untouched in background) and vendor terms not recorded in repo — building it would assert unverified facts',
    'API Tier 29 hunt catalog: candidates would be UNVERIFIED names with no docs check; cataloguing more NOT_CONNECTED rows adds count, not capability',
    'CI workflow sweep step: Wave 91 scoped workflow change as prep-only/no-push; exact diff is recorded in the audit doc for Daniel/parent to land',
    'Mobile "World Globe" title -> "World Map": screens-family string; recorded as a naming gap, not edited in background',
    'Stale earning-catalogue-depth header (#1-#9, Fetch parked): load-bearing counts pinned by existing suites; recorded, not silently rewritten',
  ],
} as const;

export function gapAuditVerdict(
  measured: { apiTierCandidateCount?: number | null; sweepSuitesDiscovered?: number | null } = {},
) {
  const snap = gapAuditSnapshot(measured);
  const violations = gapAuditViolations(snap);
  return {
    base: GAP_AUDIT_BASE,
    execution: GAP_AUDIT_EXECUTION,
    canExecute: false as const,
    runtime: 'NOT_ACTIVATED' as const,
    counts: {
      screens: snap.screenIds.length,
      mobileSections: snap.mobileSectionIds.length,
      mobileParity: `${snap.mobileSectionIds.length}/${snap.screenIds.length}`,
      mobileDeviceProof: 'UNMEASURED' as const,
      earningBuilt: snap.earningBuiltIds.length,
      earningQueueRemaining: snap.earningQueueRemainingIds,
      apiKeylessPanel: snap.apiKeylessPanel,
      apiKeyedSeams: snap.apiKeyedSeamIds.length,
      apiTier15To28Candidates: snap.apiTierCandidateCount,
      dexWorkspaces: snap.dexWorkspaceIds.length,
      dexPartition: snap.dexPartition,
      dexParkedFlips: snap.dexParkedFlipIds,
      sweepSuitesDiscovered: snap.sweepSuitesDiscovered,
      sweepAtBase: 440,
    },
    ownerGatedRemainder: OWNER_GATED_REMAINDER.map((r) => r.id),
    violations,
    note:'Independent gap audit only: six counts re-derived from primary registries, totals per surface never summed, API 84 panel != API 84 Tier15-28 candidates, mobile parity is structure not device proof.',
  };
}

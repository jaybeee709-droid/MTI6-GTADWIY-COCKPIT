/**
 * Mobile Registry Layer 2 facade (read-only).
 *
 * Shapes canonical shared-package records for mobile screens.
 * No registry data is defined or copied here: workspaces,
 * lifecycle, Angels, API catalog, and Tribe principals all read
 * from @mti6/knowledge-data (single home, web shims re-export).
 * Reads pass the shared 7-step Knowledge Layer gate first, the
 * same encyclopedia-counts check EncyclopediaScreen and the STAR
 * local brain use (the gate has no registry domain; none is
 * invented here). A refusal withholds the data and is shown.
 *
 * Honest states: records are UNVERIFIED / frozen, never LIVE.
 * Assignment records live in the web cockpit's local store and
 * are NOT mirrored to mobile, so assignments read
 * NOT_CONNECTED — never invented, never zero-as-measured.
 * Workers active stays "—" (Runtime held). Nothing here writes,
 * executes, or calls a provider/cloud service. The Lane B
 * adapter seam is reported, not used to fake persistence.
 */
import {
  CRYPTO_WORKSPACES,
  CRYPTO_WORKSPACE_GROUPS,
  type CryptoWorkspaceRow,
} from '../../../packages/knowledge-data/src/crypto-workspaces-data';
import {
  LIFECYCLE_STAGES,
  lifecycleCounts,
} from '../../../packages/knowledge-data/src/lifecycle-data';
import { angelStatus } from '../../../packages/knowledge-data/src/angel-registry';
import {
  ALERT_STATE_MEANINGS,
  ALERT_STATES,
  SAFE_REMEDIATIONS,
  SECURITY_DOMAINS,
  domainSummary,
  starSecuritySummary,
} from '../../../packages/knowledge-data/src/angel-security-model';
import {
  API_REGISTRY,
  getNoFallbackEntries,
  getWiredFallbackEntries,
} from '../../../packages/knowledge-data/src/api-registry-core';
import { TRIBE_PRINCIPALS } from '../../../packages/knowledge-data/src/worlds-data';
import { ENCYCLOPEDIA_COUNTS } from '../../../packages/knowledge-data/src/encyclopedia-core';
import {
  STAR_ACTOR,
  checkAccess,
  denialNote,
} from '../../../packages/knowledge-data/src/knowledge-gate';
import { LANE_B_LAYERS, REACTIVE_LAYER } from '../storage/adapter';

export interface RegistryRead<T> {
  ok: boolean;
  /** Null when the gate refused — refusal is shown, data withheld. */
  data: T | null;
  refusal: string | null;
  provenance: string;
  freshness: 'FROZEN';
  truth: 'UNVERIFIED';
}

function gated<T>(provenance: string, read: () => T): RegistryRead<T> {
  const verdict = checkAccess(
    { actor: STAR_ACTOR, domain: 'encyclopedia', query: { kind: 'counts' }, by: 'owner' },
    {},
  );
  if (verdict.verdict !== 'ALLOWED') {
    return {
      ok: false,
      data: null,
      refusal:
        verdict.verdict === 'DENIED'
          ? denialNote(verdict.deniedFor, verdict.axis, 'encyclopedia')
          : verdict.reason,
      provenance,
      freshness: 'FROZEN',
      truth: 'UNVERIFIED',
    };
  }
  return { ok: true, data: read(), refusal: null, provenance, freshness: 'FROZEN', truth: 'UNVERIFIED' };
}

export interface WorkspaceCoverage {
  total: number;
  byGroup: { id: string; label: string; count: number }[];
  byStatus: { status: string; count: number }[];
  gated: number;
  ladderTops: { rung: string; count: number }[];
  rows: CryptoWorkspaceRow[];
}

export function readWorkspaceCoverage(): RegistryRead<WorkspaceCoverage> {
  return gated('packages/knowledge-data crypto-workspaces-data (mirror of js/crypto-workspace-registry.js)', () => {
    const countBy = (key: (r: CryptoWorkspaceRow) => string) => {
      const map = new Map<string, number>();
      for (const row of CRYPTO_WORKSPACES) map.set(key(row), (map.get(key(row)) ?? 0) + 1);
      return [...map.entries()].map(([k, count]) => ({ k, count }));
    };
    return {
      total: CRYPTO_WORKSPACES.length,
      byGroup: CRYPTO_WORKSPACE_GROUPS.map((g) => ({
        id: g.id,
        label: g.label,
        count: CRYPTO_WORKSPACES.filter((r) => r.group === g.id).length,
      })),
      byStatus: countBy((r) => r.status).map(({ k, count }) => ({ status: k, count })),
      gated: CRYPTO_WORKSPACES.filter((r) => r.gated).length,
      ladderTops: countBy((r) => r.ladderTop).map(({ k, count }) => ({ rung: k, count })),
      rows: CRYPTO_WORKSPACES,
    };
  });
}

export function readLifecycle() {
  return gated('packages/knowledge-data lifecycle-data', () => ({
    stages: LIFECYCLE_STAGES,
    counts: lifecycleCounts(),
  }));
}

export function readAngels() {
  // No alert store is mirrored to mobile, so no alerts are passed:
  // approved Angels read STANDBY (all seven approved Dec 14, 2026).
  // Alerts themselves stay UNAVAILABLE (no detector connected).
  return gated('packages/knowledge-data angel-registry; alerts NOT_CONNECTED', () => angelStatus([]));
}

export function readSecurityModel() {
  // Shared Angel security model (single home, same as web). No
  // alert store is mirrored to mobile, so summaries derive over
  // zero recorded alerts and read QUIET / NOT_CONNECTED — a
  // recorded absence, never a measured all-clear.
  return gated('packages/knowledge-data angel-security-model; alerts NOT_CONNECTED', () => ({
    domains: domainSummary([]),
    domainCatalog: SECURITY_DOMAINS,
    states: ALERT_STATES,
    stateMeanings: ALERT_STATE_MEANINGS,
    remediations: SAFE_REMEDIATIONS,
    posture: starSecuritySummary([]),
  }));
}

export function readApiRegistry() {
  return gated('packages/knowledge-data api-registry catalogs (names only, no key values)', () => ({
    total: API_REGISTRY.length,
    wired: API_REGISTRY.filter((e) => e.wired).length,
    wiredFallback: getWiredFallbackEntries().length,
    noFallback: getNoFallbackEntries().length,
    keyConfigured: API_REGISTRY.filter((e) => e.keyStatus === 'CONFIGURED').length,
    usage: 'UNKNOWN' as const,
  }));
}

export function readAssignments() {
  return gated('canonical TRIBE_PRINCIPALS; assignment store NOT mirrored to mobile', () => ({
    principals: TRIBE_PRINCIPALS,
    assignmentsState: 'NOT_CONNECTED' as const,
    workersActive: '—' as const,
    /* Unmirrored = unmeasured, never 0-as-measured (Lane 10). */
    workersRecorded: '—' as const,
    note: 'Assignment records live in the web cockpit store and are not mirrored here, so assignments and worker counts are NOT_CONNECTED / —, never zero-as-measured. Principals are permanent identities; roles are assignments, never identity replacements. Mission dispatch is HOLD in the workforce engine; no worker executes from mobile.',
  }));
}

/** Capability ladder as recorded per workspace (ladderTop).
 *  EXECUTE appears in no row and stays DISABLED. */
export const CAPABILITY_LADDER = [
  'MONITOR',
  'ANALYZE',
  'RECOMMEND',
  'PREPARE',
  'SIMULATE',
  'OWNER APPROVAL',
  'EXECUTE',
] as const;

export function readBuildRecord() {
  return gated('mobile app.json version + canonical counts; web head/cache not polled from mobile', () => ({
    rows: [
      ['Mobile app', 'MTI6 Mobile Cockpit · 1.0.0 (Expo SDK 58)'],
      ['Registry layer', 'Layer 2 read-only · shared canonical package'],
      ['Encyclopedia records', `${ENCYCLOPEDIA_COUNTS.total} · UNVERIFIED · frozen`],
      ['Crypto workspaces', `${CRYPTO_WORKSPACES.length} · coverage recorded, not live`],
      ['Web head / cache', 'UNKNOWN from mobile — not polled, never guessed'],
      ['Storage (Lane B)', `${REACTIVE_LAYER.technology} + ${LANE_B_LAYERS.map((l) => `${l.technology} ${l.state}`).join(' + ')}`],
      ['Financial execution', 'DISABLED'],
      ['STAR backend', 'NOT_CONNECTED (local brain DEMO)'],
      ['Runtime / workers', 'HOLD · workers active —'],
    ] as [string, string][],
  }));
}

/** Wave 6 mobile parity — Web — Bot Work read-only facade.
 *  Mirrors the web screen's honest contract: this window fetches
 *  nothing itself, embeds no video player, and never bypasses a
 *  page that blocks fetching. Page fetching lives in the Tribe
 *  Web Harvest on web Bot Operations; that harvest store, the
 *  Bot Work Queue, and saved bot knowledge are NOT mirrored to
 *  mobile, so queue/activity/knowledge read NOT_CONNECTED /
 *  UNMEASURED ("—"), never a measured zero and never activity.
 *  Principals are the canonical roster identities only; roles
 *  are assignments (NOT_CONNECTED). Runtime HOLD, dispatch 0,
 *  execution DISABLED. No input, link, fetch, or write here. */
export function readBotWork() {
  return gated('canonical TRIBE_PRINCIPALS; harvest/queue/knowledge stores NOT mirrored to mobile', () => ({
    principals: TRIBE_PRINCIPALS,
    queueState: 'NOT_CONNECTED' as const,
    harvestState: 'NOT_CONNECTED' as const,
    knowledgeState: 'NOT_CONNECTED' as const,
    activityState: 'UNMEASURED' as const,
    workersActive: '—' as const,
    dispatched: 0 as const,
    execution: 'DISABLED' as const,
    channels: [
      {
        id: 'video-link',
        label: 'Video link',
        state: 'UNKNOWN',
        note: 'No embedded player (owner choice). On web a valid http(s) video link opens in the phone default browser; mobile opens nothing from this read-only facade.',
      },
      {
        id: 'public-page',
        label: 'Public page URL',
        state: 'NOT_CONNECTED',
        note: 'Fetching lives in the Tribe Web Harvest on web Bot Operations and saves to the RAW harvest store. That store is not mirrored here; blocked pages are never bypassed.',
      },
      {
        id: 'topic',
        label: 'Topic',
        state: 'NOT_CONNECTED',
        note: 'Saved bot knowledge and headline search live on web. No knowledge store is mirrored to mobile, so no match or count is claimed.',
      },
    ] as const,
    note: 'No bot work is claimed on this device: the queue, harvest, and activity log are NOT_CONNECTED / UNMEASURED here, not a measured zero. Assign web work on web Bot Operations; nothing browses, signs in, submits, or executes from mobile.',
  }));
}

/** Wave 6 mobile parity — Data Analytics read-only facade.
 *  Panel census mirrors the web screen (charts from real data
 *  only). The one mobile-measurable series is 24h change over
 *  the existing L3 price read (fetchPrices, same as Crypto
 *  Market — the screen reads it, this facade defines no second
 *  transport). Every other web panel has no mobile source:
 *  price history / DEX volume / pool yield+TVL read NO_DATA
 *  (no line, no bar, never zero-filled; a pool rate is an
 *  observation, never earnings and no APY figure is derived),
 *  recorded earnings UNKNOWN (web device store not mirrored,
 *  absence never $0), spending/cockpit counts/API usage
 *  NOT_CONNECTED / UNKNOWN / UNMEASURED, earnings chart
 *  NO_DATA by design. Execution DISABLED. */
export function readDataAnalytics() {
  return gated('web Data Analytics panel census; only L3 price read is mobile-measurable', () => ({
    execution: 'DISABLED' as const,
    panels: [
      { id: 'price-history', label: 'Crypto — price history', state: 'NO_DATA', note: 'No history transport on mobile; no line is drawn and no point is invented.' },
      { id: 'change-24h', label: 'Crypto — 24h change', state: 'NOT_CONNECTED', note: 'Measured only when the existing L3 price read lands below; a missing change is NO_DATA, never a zero bar.' },
      { id: 'dex-volume', label: 'DEX activity — 24h volume', state: 'NO_DATA', note: 'No DEX volume transport on mobile; absence is never charted as zero volume.' },
      { id: 'dex-share', label: 'DEX share — returned volume', state: 'NO_DATA', note: 'No returned-volume set on mobile, so no share is claimed.' },
      { id: 'pool-apy', label: 'Earn — watched pool APY', state: 'NOT_CONNECTED', note: 'Crypto earning rates are NOT_CONNECTED on mobile; no APY figure is derived and a rate would be observation, not earnings.' },
      { id: 'pool-tvl', label: 'Earn — watched pool TVL', state: 'NO_DATA', note: 'No pool TVL transport on mobile; missing TVL is never charted as $0.' },
      { id: 'recorded-earnings', label: 'Recorded earnings (your evidence)', state: 'UNKNOWN', note: 'Recorded payouts live in the web device store and are not mirrored here; absence is UNKNOWN, never $0.' },
      { id: 'spending', label: 'Spending by category (your data)', state: 'NOT_CONNECTED', note: 'Expenses store is NOT_CONNECTED; no category total or share is shown.' },
      { id: 'cockpit-counts', label: 'Your cockpit at a glance', state: 'NOT_CONNECTED', note: 'Notes/tasks/projects/expenses stores are not connected; no count is claimed.' },
      { id: 'api-usage', label: 'API calls today (this device)', state: 'UNMEASURED', note: 'API usage is UNMEASURED on mobile; no call count is claimed.' },
      { id: 'earnings-chart', label: 'Earnings', state: 'NO_DATA', note: 'No earnings chart by design until real income is recorded; nothing is projected or estimated.' },
    ] as const,
    note: 'Charts from real data only: NO_DATA draws no line and no bar. Prices are observations, not balances, returns, or trading advice; nothing executes from here.',
  }));
}

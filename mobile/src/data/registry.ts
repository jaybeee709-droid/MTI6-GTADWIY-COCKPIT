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

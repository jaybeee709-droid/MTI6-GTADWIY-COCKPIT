/* Structured pipeline bridges (2026-12-14, Lane 2 DEX58;
 * structured-7 depth lane same day mounted opportunities + risk
 * on their probed governed legs — 53/58 live + 5 structured).
 *
 * The 5 structured screens (53/58 live + 5 structured, modes 31,
 * bots 58/58 — counts never collapse) each get a named pipeline
 * bridge: candidate governed sources that COULD observe the
 * subject, with access class, cost class, provenance fields,
 * fallback chain (primary + 2, automatic-API workflow), cache
 * TTL and the truth state shown while the bridge is down.
 *
 * A bridge is a PIPELINE, not a mount: every candidate below is
 * NOT_CONNECTED on its screen until it is recorded in the
 * registry for that workspace and probed keyless. Naming a
 * candidate is never coverage. identity/gamefi/socialfi stay
 * OWNER_GATED (kept-A, 2026-12-12): their bridges are drafts
 * behind the owner gate + a canonical Major Activity, and
 * nothing here opens a seat or invents a major. No figure, no
 * score, UNKNOWN is never zero, execution/signing DISABLED.
 *
 * Readiness is derived ONLY from recorded local evidence the
 * caller injects (scanner board, risk recorder, encyclopedia
 * totals, registry counts, gated checklist) and reported as a
 * qualitative band — never a numeric score or ranking.
 * Shared single home: web src/structured-bridges.ts re-exports;
 * mobile imports this contract directly (phone = tablet). */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { GATED_SEAT_DEPTH } from './structured-depth';

export type BridgeAccess = 'KEYLESS_PUBLIC' | 'OWNER_RECORDS' | 'EVIDENCE_ONLY';
export type BridgeCostClass = 'FREE' | 'FREE_WITH_LIMITS' | 'UNKNOWN';
export type BridgeDownState = 'NOT_CONNECTED' | 'NO_DATA' | 'OWNER_GATED';

/** Recorded probe evidence (wave-2 lane W2-1, 2026-12-14): the
 *  candidate was live-probed keyless and registry-recorded FOR
 *  THIS WORKSPACE. A probe record is evidence about the source,
 *  never coverage of the screen: the screen stays structured
 *  until it genuinely observes its subject under governance. */
export interface BridgeProbeEndpoint {
  label: string;
  httpStatus: number;
  /** CORS as observed: '*' / reflected origin / none observed. */
  cors: string;
  /** Bytes observed in the probe (partial reads say so). */
  bytesObserved: number;
  shapeNote: string;
}
export interface BridgeProbeRecord {
  probedAt: string;
  /** API registry entry ids recording this workspace's use. */
  registryIds: string[];
  endpoints: BridgeProbeEndpoint[];
  /** Rate limits exactly as observed — UNKNOWN unless headers said. */
  limitsNote: string;
  /** Why the screen still does not flip live. */
  notLiveBecause: string;
}

export interface BridgeCandidate {
  provider: string;
  /** What it would observe — the subject itself, never a lens. */
  observes: string;
  access: BridgeAccess;
  costClass: BridgeCostClass;
  /** Endpoint/record shape only — never a key, never a signup. */
  endpointShape: string;
  /** Fields every row must carry before it may render. */
  provenanceFields: string[];
  /** Fallback chain after this candidate (primary + 2 rule). */
  fallback: string;
  cacheTtlSeconds: number;
  /** Truth state on this screen while the bridge is down. */
  downState: BridgeDownState;
  /** Probe/registry step required before any mount. */
  probeFirst: string;
  /** Present only after the probe-first step was executed and
   *  recorded for this workspace. Never on gated seats. */
  probeRecord?: BridgeProbeRecord;
}

export interface StructuredBridge {
  workspaceId: string;
  /** Screen truth state today — a bridge never flips it. */
  state: 'RECORDED_ONLY' | 'OWNER_GATED';
  bridgeState:
    | 'PIPELINE_DRAFT_NOT_CONNECTED'
    | 'REGISTRY_RECORDED_PROBED_NOT_MOUNTED'
    | 'OWNER_GATED_PIPELINE_DRAFT';
  candidates: BridgeCandidate[];
  /** What recorded evidence already exists on-device. */
  recordedBase: string;
}

const C = (x: BridgeCandidate): BridgeCandidate => x;

export const STRUCTURED_BRIDGES: Record<string, StructuredBridge> = {
  globe: {
    workspaceId: 'globe', state: 'RECORDED_ONLY',
    bridgeState: 'REGISTRY_RECORDED_PROBED_NOT_MOUNTED',
    recordedBase: 'Registry counts measured from the 58-workspace registry; verified crypto locations NONE_RECORDED.',
    candidates: [
      C({
        provider: 'Owner-verified crypto-location dataset (recorded import)',
        observes: 'Verified crypto place records with per-record provenance — the only thing that may light pins',
        access: 'EVIDENCE_ONLY', costClass: 'UNKNOWN',
        endpointShape: 'Recorded dataset import; no live geocoding of names into pins',
        provenanceFields: ['place identity anchor', 'source', 'verifiedAt', 'coordinates provenance'],
        fallback: 'Registry-count sphere (already recorded) → NO_DATA pins, sphere-only (D6)',
        cacheTtlSeconds: 86400, downState: 'NO_DATA',
        probeFirst: 'Record dataset + provider in the registry; verify records one by one before any pin renders',
      }),
      C({
        provider: 'OpenStreetMap Overpass API (community place records, candidate)',
        observes: 'Community-mapped crypto place records (e.g. amenity=atm with currency:XBT) — sourced but UNVERIFIED, never pin truth',
        access: 'KEYLESS_PUBLIC', costClass: 'FREE_WITH_LIMITS',
        endpointShape: 'POST Overpass QL count/element query over a bounded bbox (keyless)',
        provenanceFields: ['OSM element id', 'tags as mapped', 'bbox', 'observedAt', 'verification state'],
        fallback: 'Registry-count sphere (already recorded) → NO_DATA pins, sphere-only (D6)',
        cacheTtlSeconds: 86400, downState: 'NO_DATA',
        probeFirst: 'Probe recorded 2026-12-14 (below); a usable instance + per-record verification ruling required before any mount',
        probeRecord: {
          probedAt: '2026-12-14T21:57Z',
          registryIds: ['overpass-api'],
          endpoints: [
            {
              label: 'Overpass interpreter count query (NYC bbox, crypto ATMs)', httpStatus: 200,
              cors: '*', bytesObserved: 225,
              shapeNote: 'HTTP 200 with error body: queries from this egress are permanently banned on overpass-api.de — no element data returned, count UNKNOWN (never zero); 8.9 s',
            },
          ],
          limitsNote: 'Main instance refuses this egress outright; limits otherwise UNKNOWN, never assumed unlimited. No mirror-hunting to evade the ban.',
          notLiveBecause: 'The only probed instance returns no data from here, and community-mapped records are unverified besides: D6 keeps crypto sphere-only until a sourced, verified dataset is recorded. Screen stays structured.',
        },
      }),
    ],
  },
  encyclopedia: {
    workspaceId: 'encyclopedia', state: 'RECORDED_ONLY',
    bridgeState: 'REGISTRY_RECORDED_PROBED_NOT_MOUNTED',
    recordedBase: 'Canonical-60 backbone + drill records, all UNVERIFIED imports; VERIFIED filter honestly empty.',
    candidates: [
      C({
        provider: 'External verification evidence per record (e.g. DefiLlama protocol listing as existence evidence for protocol entities)',
        observes: 'Existence/identity evidence for ONE record at a time — never whole-backbone promotion',
        access: 'KEYLESS_PUBLIC', costClass: 'FREE_WITH_LIMITS',
        endpointShape: 'GET protocol index (keyless) matched by identity anchor, not name alone',
        provenanceFields: ['record id', 'evidence source', 'matched identity anchor', 'verifiedAt'],
        fallback: 'UNVERIFIED label stands → VERIFIED filter stays NO_DATA',
        cacheTtlSeconds: 86400, downState: 'NO_DATA',
        probeFirst: 'Evidence-promotion ruling per record class; import status alone never promotes truthState',
        probeRecord: {
          probedAt: '2026-12-14T21:57Z',
          registryIds: ['defillama-protocols'],
          endpoints: [
            {
              label: 'DefiLlama Protocols index', httpStatus: 200, cors: '*',
              bytesObserved: 9888849,
              shapeNote: 'JSON array 9,249 protocol rows (id/name/slug/category/chains/url listed); 9.89 MB in 5.4 s — heavy, governed leg caches 600 s and trims fields',
            },
          ],
          limitsNote: 'No rate-limit headers observed; limits UNKNOWN, never assumed unlimited.',
          notLiveBecause: 'A protocol listing is existence evidence for protocol entities only; encyclopedia records stay UNVERIFIED until a per-record-class promotion ruling matches identity anchors one by one. Screen stays structured.',
        },
      }),
    ],
  },
  identity: {
    workspaceId: 'identity', state: 'OWNER_GATED',
    bridgeState: 'OWNER_GATED_PIPELINE_DRAFT',
    recordedBase: 'ENS recorded only as a verified Snapshot governance space — recorded, NOT mounted.',
    candidates: [
      C({
        provider: 'ENS public resolver via public Ethereum RPC eth_call (candidate, behind the gate)',
        observes: 'Name resolution records for named identities — only after the seat opens',
        access: 'KEYLESS_PUBLIC', costClass: 'FREE_WITH_LIMITS',
        endpointShape: 'eth_call to ENS registry/resolver via governed public RPC leg (read-only)',
        provenanceFields: ['name identity anchor', 'resolver', 'block number', 'observedAt'],
        fallback: 'Recorded Snapshot governance space only → NO_DATA identity feed, seat stays sealed',
        cacheTtlSeconds: 900, downState: 'OWNER_GATED',
        probeFirst: 'Owner opens seat + canonical Major Activity recorded FIRST; only then probe + registry-record the source',
      }),
      C({
        provider: 'Snapshot space registry read (candidate, behind the gate)',
        observes: 'Governance-space identity records as recorded by Snapshot — space existence, not personhood',
        access: 'KEYLESS_PUBLIC', costClass: 'FREE_WITH_LIMITS',
        endpointShape: 'GraphQL space query via governed Snapshot leg (read-only)',
        provenanceFields: ['space id', 'ens anchor as recorded', 'observedAt'],
        fallback: 'Recorded Snapshot governance space only → NO_DATA identity feed, seat stays sealed',
        cacheTtlSeconds: 900, downState: 'OWNER_GATED',
        probeFirst: 'Owner opens seat + canonical Major Activity recorded FIRST; only then probe + registry-record the source',
      }),
    ],
  },
  gamefi: {
    workspaceId: 'gamefi', state: 'OWNER_GATED',
    bridgeState: 'OWNER_GATED_PIPELINE_DRAFT',
    recordedBase: 'Owner-gated checklist only; no game-economy source recorded, no candidate named as coverage.',
    candidates: [
      C({
        provider: 'DefiLlama Protocols category read (candidate, behind the gate; category name verified at probe time)',
        observes: 'Protocol-reported game-economy context — not player activity, not rewards truth',
        access: 'KEYLESS_PUBLIC', costClass: 'FREE_WITH_LIMITS',
        endpointShape: 'GET protocols filtered by recorded category (keyless)',
        provenanceFields: ['protocol identity anchor', 'category', 'chains', 'observedAt'],
        fallback: 'Gated checklist only → NO_DATA play/rewards layer, arena stays dark',
        cacheTtlSeconds: 900, downState: 'OWNER_GATED',
        probeFirst: 'Owner opens seat + canonical Major Activity recorded FIRST; verify category exists before naming it',
      }),
      C({
        provider: 'DefiLlama Fees Overview category read (candidate, behind the gate)',
        observes: 'Protocol-reported fee context for game-economy protocols — not player activity, not rewards truth',
        access: 'KEYLESS_PUBLIC', costClass: 'FREE_WITH_LIMITS',
        endpointShape: 'GET fees overview filtered by recorded category (keyless)',
        provenanceFields: ['protocol identity anchor', 'category', 'chains', 'observedAt'],
        fallback: 'Gated checklist only → NO_DATA layer, seat stays sealed',
        cacheTtlSeconds: 900, downState: 'OWNER_GATED',
        probeFirst: 'Owner opens seat + canonical Major Activity recorded FIRST; verify category exists before naming it',
      }),
    ],
  },
  socialfi: {
    workspaceId: 'socialfi', state: 'OWNER_GATED',
    bridgeState: 'OWNER_GATED_PIPELINE_DRAFT',
    recordedBase: 'Owner-gated checklist only; no social-economy source recorded, no feed invented.',
    candidates: [
      C({
        provider: 'DefiLlama Protocols category read (candidate, behind the gate; category name verified at probe time)',
        observes: 'Protocol-reported social-economy context — not follower counts, not a social feed',
        access: 'KEYLESS_PUBLIC', costClass: 'FREE_WITH_LIMITS',
        endpointShape: 'GET protocols filtered by recorded category (keyless)',
        provenanceFields: ['protocol identity anchor', 'category', 'chains', 'observedAt'],
        fallback: 'Gated checklist only → NO_DATA social feed, commons stays sealed',
        cacheTtlSeconds: 900, downState: 'OWNER_GATED',
        probeFirst: 'Owner opens seat + canonical Major Activity recorded FIRST; verify category exists before naming it',
      }),
      C({
        provider: 'Snapshot space registry read (candidate, behind the gate)',
        observes: 'Governance-space presence for social protocols — not follower counts, not a social feed',
        access: 'KEYLESS_PUBLIC', costClass: 'FREE_WITH_LIMITS',
        endpointShape: 'GraphQL space query via governed Snapshot leg (read-only)',
        provenanceFields: ['protocol identity anchor', 'category', 'chains', 'observedAt'],
        fallback: 'Gated checklist only → NO_DATA layer, seat stays sealed',
        cacheTtlSeconds: 900, downState: 'OWNER_GATED',
        probeFirst: 'Owner opens seat + canonical Major Activity recorded FIRST; verify category exists before naming it',
      }),
    ],
  },
};

export function structuredBridgeFor(id: string): StructuredBridge | null {
  return STRUCTURED_BRIDGES[id] ?? null;
}

/** Recorded-evidence inputs the caller injects (measured, local). */
export interface BridgeReadinessInputs {
  riskSubjects?: number;
  riskDimensionsRecorded?: number;
  /** encyclopedia: recorded entries + externally verified count. */
  encyclopediaEntries?: number;
  encyclopediaVerified?: number;
  /** globe: registry totals + verified locations (NONE_RECORDED). */
  registryTotal?: number;
  verifiedLocations?: number;
}

export type BridgeReadinessBand =
  | 'GATED_SEALED' | 'RECORDED_BASE_ONLY' | 'RECORDED_EVIDENCE_GROWING' | 'UNKNOWN';

export interface BridgeReadiness {
  workspaceId: string;
  band: BridgeReadinessBand;
  lines: string[];
  execution: 'DISABLED';
}

/** Qualitative readiness from recorded evidence only. Counts are
 *  measured record counts, never capability or return claims. */
export function structuredBridgeReadiness(
  id: string, inputs: BridgeReadinessInputs = {},
): BridgeReadiness | null {
  const bridge = structuredBridgeFor(id);
  if (!bridge) return null;
  if (bridge.state === 'OWNER_GATED') {
    const seat = GATED_SEAT_DEPTH[id];
    const unmet = seat ? seat.checklist.length : 0;
    return {
      workspaceId: id, band: 'GATED_SEALED', execution: 'DISABLED',
      lines: [
        `Seat sealed: ${unmet} checklist item(s) unmet, nothing mounted.`,
        'Bridge is a draft behind the owner gate + canonical Major Activity.',
      ],
    };
  }
  const lines: string[] = [bridge.recordedBase];
  let growing = false;
  if (id === 'encyclopedia') {
    const entries = inputs.encyclopediaEntries ?? 0;
    const verified = inputs.encyclopediaVerified ?? 0;
    lines.push(`Recorded entries: ${entries}; externally verified: ${verified} — promotion is per record, never wholesale.`);
    growing = verified > 0;
  } else if (id === 'globe') {
    const total = inputs.registryTotal ?? 0;
    const locs = inputs.verifiedLocations ?? 0;
    lines.push(`Registry: ${total} workspaces measured; verified crypto locations: ${locs} recorded.`);
    growing = locs > 0;
  }
  const probe = bridge.candidates.find((c) => c.probeRecord)?.probeRecord;
  if (bridge.bridgeState === 'REGISTRY_RECORDED_PROBED_NOT_MOUNTED' && probe) {
    // A probe that returned no usable data (e.g. globe Overpass
    // ban body) is evidence of a closed door, not growing cover.
    if (probe.endpoints.some((e) => e.httpStatus === 200 && !/banned|error body/i.test(e.shapeNote)))
      growing = true;
    lines.push(
      `Probe evidence recorded ${probe.probedAt}: ${probe.endpoints
        .map((e) => `${e.label} HTTP ${e.httpStatus}, CORS ${e.cors}`)
        .join('; ')}. Registry: ${probe.registryIds.join(', ')}. ${probe.limitsNote}`,
    );
    lines.push(`Still not mounted: ${probe.notLiveBecause}`);
  } else {
    lines.push('Candidate bridge stays NOT_CONNECTED on this screen until registry-recorded and probed.');
  }
  return {
    workspaceId: id,
    band: growing ? 'RECORDED_EVIDENCE_GROWING' : 'RECORDED_BASE_ONLY',
    lines, execution: 'DISABLED',
  };
}

export function structuredBridgeViolations(): string[] {
  const bad: string[] = [];
  const ids = Object.keys(STRUCTURED_BRIDGES).sort();
  const expected = ['encyclopedia', 'gamefi', 'globe', 'identity', 'socialfi'];
  if (JSON.stringify(ids) !== JSON.stringify(expected)) bad.push(`bridge-ids:${ids.join(',')}`);
  for (const bridge of Object.values(STRUCTURED_BRIDGES)) {
    const w = CRYPTO_WORKSPACES.find((x) => x.id === bridge.workspaceId);
    if (!w) { bad.push(`${bridge.workspaceId}:not-in-registry`); continue; }
    if (w.gated && bridge.state !== 'OWNER_GATED') bad.push(`${bridge.workspaceId}:gated-state`);
    if (w.gated && bridge.bridgeState !== 'OWNER_GATED_PIPELINE_DRAFT')
      bad.push(`${bridge.workspaceId}:gated-bridge-state`);
    if (!w.gated && bridge.state !== 'RECORDED_ONLY') bad.push(`${bridge.workspaceId}:recorded-state`);
    if (bridge.candidates.length === 0) bad.push(`${bridge.workspaceId}:no-candidate`);
    for (const c of bridge.candidates) {
      if (!c.provider.trim() || !c.observes.trim() || !c.endpointShape.trim())
        bad.push(`${bridge.workspaceId}:candidate-incomplete`);
      if (c.provenanceFields.length < 3) bad.push(`${bridge.workspaceId}:provenance-thin`);
      if (!c.fallback.trim() || !c.probeFirst.trim()) bad.push(`${bridge.workspaceId}:fallback-or-probe-missing`);
      if (!(c.cacheTtlSeconds > 0)) bad.push(`${bridge.workspaceId}:ttl`);
      if (w.gated && c.downState !== 'OWNER_GATED') bad.push(`${bridge.workspaceId}:gated-downstate`);
      if (/api[_-]?key|secret|password|seed phrase/i.test(c.endpointShape))
        bad.push(`${bridge.workspaceId}:secret-shape`);
      if (w.gated && c.probeRecord) bad.push(`${bridge.workspaceId}:gated-probe-record`);
      if (c.probeRecord) {
        if (bridge.bridgeState !== 'REGISTRY_RECORDED_PROBED_NOT_MOUNTED')
          bad.push(`${bridge.workspaceId}:probe-record-state`);
        if (!c.probeRecord.probedAt.trim() || c.probeRecord.registryIds.length === 0)
          bad.push(`${bridge.workspaceId}:probe-record-incomplete`);
        if (c.probeRecord.endpoints.length === 0 ||
          c.probeRecord.endpoints.some((e) => !(e.httpStatus > 0) || !e.shapeNote.trim()))
          bad.push(`${bridge.workspaceId}:probe-endpoint-incomplete`);
        if (!c.probeRecord.notLiveBecause.trim())
          bad.push(`${bridge.workspaceId}:probe-not-live-missing`);
      }
    }
    if (bridge.bridgeState === 'REGISTRY_RECORDED_PROBED_NOT_MOUNTED' &&
      !bridge.candidates.some((c) => c.probeRecord))
      bad.push(`${bridge.workspaceId}:probed-state-without-record`);
    const readiness = structuredBridgeReadiness(bridge.workspaceId);
    if (!readiness || readiness.execution !== 'DISABLED')
      bad.push(`${bridge.workspaceId}:readiness-execution`);
    if (w.gated && readiness?.band !== 'GATED_SEALED')
      bad.push(`${bridge.workspaceId}:gated-readiness-band`);
  }
  const text = JSON.stringify(STRUCTURED_BRIDGES);
  if (/guaranteed|win ?rate|confidence score|risk score|risk grade|expected return|\bapy\b|profit/i.test(text))
    bad.push('claim-text');
  if (/"LIVE"/.test(text)) bad.push('live-claim');
  return bad;
}

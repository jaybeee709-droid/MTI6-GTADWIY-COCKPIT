/* Lanes 21-30 of 50 (Dec 27, 2026): second-pass triage refresh
 * over sources lanes 9-17 already consumer-wired — Planetary
 * STAC (21), Mobility Database (22), Transitland Atlas (23),
 * NASA CMR (24), Geofabrik (25), public-apis (26), APIs.guru
 * (27), awesome-selfhosted (28), provider-registry dedupe
 * counts (29), acquisition-queue refresh (30).
 *
 * This layer adds NO provider rows, duplicates no existing
 * consumer, fetches nothing, creates no account, reads no key
 * value, installs nothing and spends nothing. Every parser
 * takes caller-supplied text/JSON; every network step stays a
 * named plan in the lane modules it reuses. A catalog listing,
 * a licence URL, a READY_KEYLESS verdict or a CC0 metadata
 * default is NOT verified-free: VERIFIED_FREE comes only from
 * assessEvidence() with per-provider licence+quota+cost+auth,
 * each sourced and dated. Counts reported here must sum;
 * UNKNOWN is never zero. Execution DISABLED, main FROZEN,
 * PR #1 HOLD, money OWNER_ONLY, 429 hard stop, DeepSeek absent.
 */
import { PC_COLLECTIONS, PC_STAC_ROOT, pcProblems }
  from './lanes9-12-planetary.ts';
import { triageMobilityCsv, mobilityCounts, MOBILITY_CATALOG_CSV }
  from './lanes9-12-mobility.ts';
import { parseTransitlandAtlas, TRANSITLAND_ATLAS_PLANS }
  from './lanes13-16-transitland-atlas.ts';
import { parseCmrSearch, parseGeofabrikIndex, GEOFABRIK_PLANS }
  from './lanes13-16-nasa-cmr-geofabrik.ts';
import { parsePublicApisReadme }
  from './lanes13-16-public-apis-triage.ts';
import { parseApisGuruList } from './lanes13-16-apis-guru-triage.ts';
import {
  assessEvidence, alreadyInSeed760, normProviderName, seed760Count,
  type ProviderEvidence, type TriageFreeStatus,
} from './lanes13-16-triage-core.ts';
import { AWESOME_SELFHOSTED_TRIAGE, awesomeSelfHostedCounts }
  from './awesome-selfhosted-triage.ts';
import {
  PROVIDER_REGISTRY_SEED, PROVIDER_TARGET, PROVIDER_IMPORT_LANES,
  providerRegistryCounts,
} from './provider-registry-2100.ts';
import { KEYLESS_420 } from './keyless-420-registry.ts';
import {
  ACQUISITION_QUEUE, acquisitionCounts, nextAcquisitions,
  type AcquisitionAction,
} from './universal-connector-acquisition.ts';

export const LANES_21_30_BASE =
  'dated-probes-1227 tree (parent-named base efad7a8 not in this repo)';
export const LANES_21_30_DATE = '2026-12-27';

export interface LaneRefreshRecord {
  lane: number;
  source: string;
  status: 'NOT_CONNECTED';
  /** Only ever true via complete sourced evidence (lane 21). */
  verifiedFree: boolean;
  freeStatus: TriageFreeStatus;
  execution: 'DISABLED';
  nextStep: string;
}

const record = (
  lane: number, source: string, nextStep: string,
  freeStatus: TriageFreeStatus = 'UNKNOWN_TRIAGE',
): LaneRefreshRecord => ({
  lane, source, status: 'NOT_CONNECTED',
  verifiedFree: freeStatus === 'VERIFIED_FREE',
  freeStatus, execution: 'DISABLED', nextStep,
});

/* ---- Lane 21: Planetary Computer STAC refresh ---- */
/* Collection licence text in the allowlist is one evidence leg
 * only; without sourced quota+cost+auth the collection stays
 * UNKNOWN_TRIAGE. Imagery is dated HISTORICAL, never live;
 * Planetary Computer Pro (paid) is excluded. */
export function lane21PlanetaryRefresh(
  evidenceByCollection: Record<string, ProviderEvidence> = {},
) {
  const collections = PC_COLLECTIONS.map((c) => {
    const a = assessEvidence(evidenceByCollection[c.id]);
    return {
      id: c.id, label: c.label, licence: c.licence,
      attribution: c.attribution, truth: c.truth,
      freeStatus: a.freeStatus, verifiedFree: a.verifiedFree,
      missingEvidence: a.missing, status: 'NOT_CONNECTED' as const,
      execution: 'DISABLED' as const,
    };
  });
  const verifiedFree = collections.filter((c) => c.verifiedFree).length;
  return {
    record: record(21, 'Microsoft Planetary Computer STAC',
      'One bounded keyless STAC search plan per collection in '
      + 'preview; SAS-sign asset hrefs read-in-place only, '
      + 'signed URLs never stored.'),
    stacRoot: PC_STAC_ROOT,
    counts: {
      collections: collections.length,
      verifiedFree,
      unknownTriage: collections.length - verifiedFree,
    },
    collections,
    problems: pcProblems(),
  };
}

/* ---- Lane 22: Mobility Database triage refresh ---- */
/* READY_KEYLESS means active+https+no-auth+licence-URL-present;
 * the licence terms themselves are unread, so it is not
 * verified-free and no feed is downloaded here. */
export function lane22MobilityRefresh(csv: string) {
  const feeds = triageMobilityCsv(csv);
  const counts = mobilityCounts(feeds);
  const providers = [...new Set(feeds.map((f) => f.provider)
    .filter(Boolean))];
  const inSeed = providers.filter((p) => alreadyInSeed760(p)).length;
  return {
    record: record(22, 'Mobility Database',
      'Read each READY_KEYLESS feed licence before first '
      + 'download; agency-key feeds need Daniel tap + signup.'),
    catalogCsv: MOBILITY_CATALOG_CSV,
    counts: {
      ...counts,
      distinctProviders: providers.length,
      providersInSeed760: inSeed,
      providersNewCandidate: providers.length - inSeed,
      verifiedFree: 0,
    },
    feeds,
  };
}

/* ---- Lane 23: Transitland Atlas refresh ---- */
export function lane23TransitlandRefresh(docs: unknown[]) {
  const atlas = parseTransitlandAtlas(docs);
  return {
    record: record(23, 'Transitland Atlas',
      'Atlas DMFR is CC-BY catalog data; feed contents keep '
      + 'operator licences. Hosted REST needs a free key '
      + '(TRANSITLAND_API_KEY by name only, owner step).'),
    counts: { ...atlas.counts, verifiedFree: 0 },
    plans: TRANSITLAND_ATLAS_PLANS,
    atlas,
  };
}

/* ---- Lane 24: NASA CMR refresh ---- */
/* Search metadata is keyless; granule download needs a free
 * Earthdata Login and per-collection licence/EULA check, so
 * download free status stays UNKNOWN_TRIAGE per record. */
export function lane24NasaCmrRefresh(
  doc: unknown, kind: 'COLLECTION' | 'GRANULE',
  cmrHitsHeader?: string | number | null,
) {
  const cmr = parseCmrSearch(doc, kind, cmrHitsHeader);
  return {
    record: record(24, 'NASA CMR (Earthdata)',
      'Keyless metadata search plan only; download login + '
      + 'per-collection EULA check are owner steps.'),
    counts: { ...cmr.counts, totalHits: cmr.totalHits, verifiedFree: 0 },
    cmr,
  };
}

/* ---- Lane 25: Geofabrik refresh ---- */
/* Regions are discovery units over ODbL OSM extracts, not new
 * providers; they never inflate the 760 -> 2,100 count. */
export function lane25GeofabrikRefresh(doc: unknown) {
  const geo = parseGeofabrikIndex(doc);
  return {
    record: record(25, 'Geofabrik',
      'Bounded region extract plan with ODbL attribution/'
      + 'share-alike; no bulk mirror, internal server excluded.'),
    counts: { ...geo.counts, verifiedFree: 0 },
    plans: GEOFABRIK_PLANS,
    geo,
  };
}

/* ---- Lane 26: public-apis triage refresh ---- */
export function lane26PublicApisRefresh(markdown: string) {
  const parsed = parsePublicApisReadme(markdown);
  return {
    record: record(26, 'public-apis community list',
      'Per-provider licence/quota/cost/auth evidence on the '
      + 'provider site before any row counts or connects.'),
    counts: parsed.counts,
    parsed,
  };
}

/* ---- Lane 27: APIs.guru triage refresh ---- */
export function lane27ApisGuruRefresh(doc: unknown) {
  const parsed = parseApisGuruList(doc);
  return {
    record: record(27, 'APIs.guru OpenAPI Directory',
      'Provider-domain dedupe only; free/key status verified '
      + 'per provider, never assumed from the listing.'),
    counts: parsed.counts,
    parsed,
  };
}

/* ---- Lane 28: awesome-selfhosted triage refresh ---- */
/* Nothing is installed; every candidate needs a host/compute
 * decision (no VPS/laptop purchase authorized) plus licence
 * re-verification before it can count toward 2,100. */
export function lane28SelfHostedRefresh() {
  const counts = awesomeSelfHostedCounts();
  const byState: Record<string, number> = {};
  for (const c of AWESOME_SELFHOSTED_TRIAGE)
    byState[c.state] = (byState[c.state] ?? 0) + 1;
  return {
    record: record(28, 'awesome-selfhosted catalog',
      'Host decision by Daniel first, then per-candidate '
      + 'licence check; listing installs nothing.'),
    counts: { ...counts, byState, verifiedFree: 0 },
  };
}

/* ---- Lane 29: provider registry dedupe counts ---- */
/* Measured overlap across the three named inventories by
 * normalized name (parentheticals stripped, so name variants
 * of one provider collapse — duplicatesWithin is a normalized-
 * name census, not proof of duplicate rows). Union is a dedupe
 * census, NOT a connected count and NOT progress toward 2,100
 * until each import row passes per-provider triage. */
export function lane29DedupeCounts() {
  const seedNames = PROVIDER_REGISTRY_SEED.map((p) => normProviderName(p.name));
  const keylessNames = KEYLESS_420.map((e) => normProviderName(e.name));
  const selfHostedNames = AWESOME_SELFHOSTED_TRIAGE
    .map((c) => normProviderName(c.name));
  const dupWithin = (names: string[]) =>
    names.length - new Set(names).size;
  const seedSet = new Set(seedNames);
  const keylessSet = new Set(keylessNames);
  const overlap = (a: string[], b: Set<string>) =>
    [...new Set(a)].filter((n) => b.has(n)).length;
  const union = new Set([...seedNames, ...keylessNames, ...selfHostedNames]);
  const registry = providerRegistryCounts();
  return {
    record: record(29, 'Provider registry dedupe census',
      'Import rows count toward 2,100 only after licence/'
      + 'quota/cost/auth triage and id dedupe.'),
    target: PROVIDER_TARGET,
    seed760: seed760Count(),
    seedUnique: registry.seedUnique,
    shortfall: registry.shortfall,
    inventories: {
      seed: seedNames.length,
      keyless420: keylessNames.length,
      selfHostedCandidates: selfHostedNames.length,
    },
    duplicatesWithin: {
      seed: dupWithin(seedNames),
      keyless420: dupWithin(keylessNames),
      selfHosted: dupWithin(selfHostedNames),
    },
    overlaps: {
      keyless420InSeed: overlap(keylessNames, seedSet),
      selfHostedInSeed: overlap(selfHostedNames, seedSet),
      selfHostedInKeyless420: overlap(selfHostedNames, keylessSet),
    },
    unionUniqueNames: union.size,
    importLanes: PROVIDER_IMPORT_LANES.map((l) => l.catalog),
    verifiedFree: 0,
  };
}

/* ---- Lane 30: acquisition queue refresh ---- */
/* Re-derives the queue census and heads it with the next
 * actionable entries, then appends one refresh entry per
 * lane 21-28 source that is not already a queue provider —
 * deduped by normalized name, never double-queued. Blocked,
 * gated and dead entries never head the refresh. */
export interface Lane30RefreshEntry {
  lane: number;
  source: string;
  action: AcquisitionAction;
  alreadyQueued: boolean;
  nextStep: string;
  execution: 'DISABLED';
}

const LANE_SOURCES: Array<[number, string, AcquisitionAction, string]> = [
  [21, 'Microsoft Planetary Computer', 'WIRE_KEYLESS',
    'Bounded keyless STAC search in preview; dated imagery only.'],
  [22, 'Mobility Database', 'WIRE_KEYLESS',
    'Catalog CSV triage; per-feed licence read before download.'],
  [23, 'Transitland', 'FREE_SIGNUP',
    'Atlas catalog keyless; hosted REST free key is an owner step.'],
  [24, 'NASA Earthdata', 'FREE_SIGNUP',
    'CMR search keyless; granule download needs Earthdata Login.'],
  [25, 'Geofabrik', 'WIRE_KEYLESS',
    'Region index + bounded ODbL extract plan.'],
  [26, 'public-apis community list', 'BLOCKED',
    'Discovery list only; per-provider evidence gate before queueing.'],
  [27, 'APIs.guru OpenAPI Directory', 'BLOCKED',
    'Discovery list only; per-provider evidence gate before queueing.'],
  [28, 'awesome-selfhosted catalog', 'OWNER_RULING',
    'Host/compute decision by Daniel before any install.'],
];

export function lane30AcquisitionRefresh(nextN = 20) {
  const counts = acquisitionCounts();
  const queuedNames = new Set(ACQUISITION_QUEUE
    .map((e) => normProviderName(e.provider)));
  const laneEntries: Lane30RefreshEntry[] = LANE_SOURCES.map(
    ([lane, source, action, nextStep]) => ({
      lane, source, action,
      alreadyQueued: queuedNames.has(normProviderName(source)),
      nextStep, execution: 'DISABLED' as const,
    }));
  return {
    record: record(30, 'Acquisition queue refresh',
      'Work nextActionable in order; 429 hard-stops that '
      + 'provider and the fallback behind it answers.'),
    counts: {
      total: counts.total,
      byAction: counts.byAction,
      actionable: counts.actionable,
      domains: counts.domains,
      domainsNoAnswer: counts.domainsNoAnswer,
      laneEntries: laneEntries.length,
      laneEntriesAlreadyQueued:
        laneEntries.filter((e) => e.alreadyQueued).length,
      laneEntriesNew:
        laneEntries.filter((e) => !e.alreadyQueued).length,
    },
    nextActionable: nextAcquisitions(nextN).map((e) => ({
      provider: e.provider, domain: e.domain, action: e.action,
      nextProvider: e.nextProvider, execution: e.execution,
    })),
    laneEntries,
  };
}

/** All ten lane records, in lane order, for panels/audits. */
export function lanes21to30Records(): LaneRefreshRecord[] {
  return [
    lane21PlanetaryRefresh().record,
    record(22, 'Mobility Database',
      'Catalog triage refresh; see lane22MobilityRefresh(csv).'),
    record(23, 'Transitland Atlas',
      'DMFR triage refresh; see lane23TransitlandRefresh(docs).'),
    record(24, 'NASA CMR (Earthdata)',
      'Metadata triage refresh; see lane24NasaCmrRefresh(doc).'),
    record(25, 'Geofabrik',
      'Region index refresh; see lane25GeofabrikRefresh(doc).'),
    record(26, 'public-apis community list',
      'List triage refresh; see lane26PublicApisRefresh(md).'),
    record(27, 'APIs.guru OpenAPI Directory',
      'Directory triage refresh; see lane27ApisGuruRefresh(doc).'),
    lane28SelfHostedRefresh().record,
    lane29DedupeCounts().record,
    lane30AcquisitionRefresh().record,
  ];
}

export function lanes21to30Problems(): string[] {
  const out: string[] = [];
  const records = lanes21to30Records();
  if (records.length !== 10) out.push('lane records not 10');
  records.forEach((r, i) => {
    if (r.lane !== 21 + i) out.push(`lane order broken at ${i}`);
    if (r.status !== 'NOT_CONNECTED') out.push(`lane ${r.lane} status`);
    if (r.execution !== 'DISABLED') out.push(`lane ${r.lane} execution`);
    if (r.verifiedFree) out.push(`lane ${r.lane} verified-free w/o evidence`);
    if (/deepseek/i.test(r.source)) out.push('excluded provider present');
  });
  const d = lane29DedupeCounts();
  if (d.seed760 !== d.seedUnique)
    out.push(`seed census mismatch: ${d.seed760}/${d.seedUnique}`);
  if (d.seedUnique + d.shortfall !== PROVIDER_TARGET)
    out.push('seed + shortfall != target');
  if (d.unionUniqueNames > d.inventories.seed + d.inventories.keyless420
      + d.inventories.selfHostedCandidates)
    out.push('union larger than inventories');
  const q = lane30AcquisitionRefresh();
  const byActionSum = Object.values(q.counts.byAction)
    .reduce((a, b) => a + b, 0);
  if (byActionSum !== q.counts.total) out.push('queue byAction != total');
  if (q.counts.laneEntriesAlreadyQueued + q.counts.laneEntriesNew
      !== q.counts.laneEntries)
    out.push('lane entry dedupe counts do not sum');
  if (q.nextActionable.some((e) =>
    !['DATED_PROBE', 'WIRE_KEYLESS', 'FREE_SIGNUP'].includes(e.action)))
    out.push('blocked/gated/dead heads the refresh queue');
  return out;
}

export function lanes21to30CanExecute(): false { return false; }

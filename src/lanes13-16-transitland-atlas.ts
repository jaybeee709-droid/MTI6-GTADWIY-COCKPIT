/* Lane 13 — Transitland Atlas registry consumer (Dec 27, 2026).
 *
 * Existing state audited at 6e831e7: 'Transitland' and
 * 'Transitland public datasets' are already rows in the 760
 * seed, the discovery registry already lists 'Transitland
 * Atlas' (CC-BY download, REST key gated, NOT_CONNECTED), and
 * transit-geo-seams records TRANSITLAND_API_KEY by NAME only
 * (KEY STORED != CONNECTED, stops/departures NOT_CONNECTED).
 * This lane therefore adds the missing CONSUMER: a pure DMFR
 * parser/normalizer for Atlas feed/operator records supplied
 * by the caller, with per-feed licence/auth triage and dedupe
 * against the 760. It adds no provider row, fetches nothing,
 * and claims no live transit data.
 *
 * Evidence (checked Dec 27 via public docs): Atlas repo is an
 * open catalog of feeds/operators in DMFR JSON, released
 * CC-BY 4.0 with attribution link; feed contents stay under
 * each operator's own licence stanza (url / spdx_identifier /
 * use_without_attribution / create_derived_product, each may
 * be 'unknown'); authorization stanza types are header,
 * basic_auth, query_param, path_segment and credentials are
 * never stored in DMFR. Hosted Transitland REST needs a free
 * key; GraphQL/paid tiers are gated. Quota: UNKNOWN here —
 * not restated from third-party summaries.
 */
import {
  alreadyInSeed760, normProviderName, PLAN_GUARD,
  type FetchPlan,
} from './lanes13-16-triage-core.ts';

export type AtlasFeedClass =
  | 'VERIFIED_FREE_CANDIDATE' | 'ATTRIBUTION_REQUIRED'
  | 'NEEDS_KEY_OR_ACCOUNT' | 'UNKNOWN_TRIAGE'
  | 'REJECTED_INVALID' | 'DUPLICATE';

export interface AtlasFeed {
  onestopId: string;
  spec: string;
  staticCurrentUrl: string | null;
  realtimeUrls: string[];
  licenceSpdx: string | null;
  licenceUrl: string | null;
  useWithoutAttribution: 'yes' | 'no' | 'unknown';
  authType: string | null;
  operatorNames: string[];
  classification: AtlasFeedClass;
  reasons: string[];
  execution: 'DISABLED';
}

export interface AtlasOperator {
  onestopId: string;
  name: string;
  shortName: string | null;
  associatedFeedIds: string[];
  /** Already a named row in the audited 760 seed. */
  inSeed760: boolean;
  /** New-provider candidate only when not already in the seed. */
  newProviderCandidate: boolean;
  execution: 'DISABLED';
}

export interface AtlasParseResult {
  feeds: AtlasFeed[];
  operators: AtlasOperator[];
  counts: {
    feedsTotal: number;
    byClass: Record<AtlasFeedClass, number>;
    operatorsTotal: number;
    operatorsInSeed760: number;
    operatorsNewCandidate: number;
    operatorsDuplicate: number;
  };
  problems: string[];
  status: 'NOT_CONNECTED';
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj =>
  (v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string | null =>
  (typeof v === 'string' && v.trim() ? v.trim() : null);

function classifyFeed(f: Omit<AtlasFeed, 'classification' | 'reasons' | 'execution'>):
  { classification: AtlasFeedClass; reasons: string[] } {
  const reasons: string[] = [];
  if (!/^f-[a-z0-9]/.test(f.onestopId)) reasons.push('feed onestop_id must start f-');
  if (!f.spec) reasons.push('missing spec');
  if (!f.staticCurrentUrl && f.realtimeUrls.length === 0)
    reasons.push('no feed URL (static_current or realtime)');
  if (f.staticCurrentUrl && !/^https:\/\//.test(f.staticCurrentUrl))
    reasons.push('static_current is not https');
  if (reasons.length) return { classification: 'REJECTED_INVALID', reasons };
  if (f.authType) {
    return {
      classification: 'NEEDS_KEY_OR_ACCOUNT',
      reasons: [`authorization type ${f.authType}; credential never in DMFR, key placement is an owner step`],
    };
  }
  const licenceEvidence = !!(f.licenceSpdx || f.licenceUrl);
  if (!licenceEvidence) {
    return {
      classification: 'UNKNOWN_TRIAGE',
      reasons: ['no licence spdx_identifier or url in DMFR; feed contents licence unverified'],
    };
  }
  if (f.useWithoutAttribution === 'no') {
    return {
      classification: 'ATTRIBUTION_REQUIRED',
      reasons: ['licence evidenced; attribution required by feed terms'],
    };
  }
  if (f.useWithoutAttribution === 'unknown') {
    return {
      classification: 'UNKNOWN_TRIAGE',
      reasons: ['use_without_attribution is unknown; attribution terms unverified'],
    };
  }
  return {
    classification: 'VERIFIED_FREE_CANDIDATE',
    reasons: ['licence evidenced in DMFR, no authorization stanza, https feed URL; still NOT_CONNECTED until a dated probe answers'],
  };
}

/** Parse one or more DMFR documents (already-fetched JSON). */
export function parseTransitlandAtlas(docs: unknown[]): AtlasParseResult {
  const feeds: AtlasFeed[] = [];
  const operators: AtlasOperator[] = [];
  const problems: string[] = [];
  const seenFeeds = new Set<string>();
  const seenOps = new Set<string>();
  let operatorsDuplicate = 0;

  const addOperator = (raw: unknown, feedId: string | null): string | null => {
    const o = obj(raw);
    const name = str(o.name);
    if (!name) { problems.push('operator without name skipped'); return null; }
    const id = str(o.onestop_id) ?? `o-unregistered-${normProviderName(name).replace(/ /g, '-')}`;
    if (seenOps.has(id)) {
      operatorsDuplicate++;
      const existing = operators.find((x) => x.onestopId === id);
      if (existing && feedId && !existing.associatedFeedIds.includes(feedId))
        existing.associatedFeedIds.push(feedId);
      return name;
    }
    seenOps.add(id);
    const inSeed = alreadyInSeed760(name);
    operators.push({
      onestopId: id, name, shortName: str(o.short_name),
      associatedFeedIds: [
        ...arr(o.associated_feeds).map(str).filter((x): x is string => !!x),
        ...(feedId ? [feedId] : []),
      ],
      inSeed760: inSeed, newProviderCandidate: !inSeed,
      execution: 'DISABLED',
    });
    return name;
  };

  for (const doc of docs) {
    const d = obj(doc);
    for (const rawFeed of arr(d.feeds)) {
      const f = obj(rawFeed);
      const urls = obj(f.urls);
      const licence = obj(f.license);
      const authorization = obj(f.authorization);
      const onestopId = str(f.onestop_id) ?? '';
      const operatorNames = arr(f.operators)
        .map((o) => addOperator(o, onestopId || null))
        .filter((x): x is string => !!x);
      const base = {
        onestopId,
        spec: str(f.spec) ?? '',
        staticCurrentUrl: str(urls.static_current),
        realtimeUrls: [
          str(urls.gtfs_realtime_vehicle_positions),
          str(urls.gtfs_realtime_trip_updates),
          str(urls.gtfs_realtime_alerts),
          str(urls.gbfs_auto_discovery),
        ].filter((x): x is string => !!x),
        licenceSpdx: str(licence.spdx_identifier),
        licenceUrl: str(licence.url),
        useWithoutAttribution:
          (str(licence.use_without_attribution) as AtlasFeed['useWithoutAttribution'])
          ?? 'unknown',
        authType: str(authorization.type),
        operatorNames,
      };
      if (onestopId && seenFeeds.has(onestopId)) {
        feeds.push({
          ...base, classification: 'DUPLICATE',
          reasons: ['duplicate feed onestop_id; counted once as duplicate, never as a second provider'],
          execution: 'DISABLED',
        });
        continue;
      }
      if (onestopId) seenFeeds.add(onestopId);
      const { classification, reasons } = classifyFeed(base);
      feeds.push({ ...base, classification, reasons, execution: 'DISABLED' });
    }
    for (const rawOp of arr(d.operators)) addOperator(rawOp, null);
  }

  const byClass: Record<AtlasFeedClass, number> = {
    VERIFIED_FREE_CANDIDATE: 0, ATTRIBUTION_REQUIRED: 0,
    NEEDS_KEY_OR_ACCOUNT: 0, UNKNOWN_TRIAGE: 0,
    REJECTED_INVALID: 0, DUPLICATE: 0,
  };
  for (const f of feeds) byClass[f.classification]++;

  return {
    feeds, operators,
    counts: {
      feedsTotal: feeds.length, byClass,
      operatorsTotal: operators.length + operatorsDuplicate,
      operatorsInSeed760: operators.filter((o) => o.inSeed760).length,
      operatorsNewCandidate: operators.filter((o) => o.newProviderCandidate).length,
      operatorsDuplicate,
    },
    problems, status: 'NOT_CONNECTED',
  };
}

export const TRANSITLAND_ATLAS_PLANS: FetchPlan[] = [
  {
    lane: 13, purpose: 'Download Atlas DMFR registry files (feeds/operators) for offline triage',
    method: 'GET', url: 'https://github.com/transitland/transitland-atlas',
    auth: 'KEYLESS', envVarName: null,
    licence: 'Atlas data CC-BY 4.0, attribution link required; feed contents per operator licence stanza',
    quota: 'UNKNOWN', status: 'NOT_CONNECTED', executed: false, guard: PLAN_GUARD,
  },
  {
    lane: 13, purpose: 'Hosted Transitland REST feeds/operators search (future connection test only)',
    method: 'GET', url: 'https://transit.land/api/v2/rest/feeds',
    auth: 'FREE_KEY_ENV_NAME_ONLY', envVarName: 'TRANSITLAND_API_KEY',
    licence: 'Transitland terms; attribution link on non-enterprise plans; GraphQL/paid gated',
    quota: 'UNKNOWN', status: 'NOT_CONNECTED', executed: false, guard: PLAN_GUARD,
  },
];

export function transitlandAtlasProblems(r: AtlasParseResult): string[] {
  const out = [...r.problems];
  const classSum = Object.values(r.counts.byClass).reduce((a, b) => a + b, 0);
  if (classSum !== r.counts.feedsTotal) out.push('feed class counts do not sum');
  const opSum = r.counts.operatorsInSeed760 + r.counts.operatorsNewCandidate
    + r.counts.operatorsDuplicate;
  if (opSum !== r.counts.operatorsTotal) out.push('operator counts do not sum');
  if (r.feeds.some((f) => f.execution !== 'DISABLED')) out.push('execution not disabled');
  if (/deepseek/i.test(JSON.stringify(r))) out.push('excluded provider present');
  return out;
}

export function transitlandAtlasCanExecute(): false { return false; }

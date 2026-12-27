/* Lane 16 — APIs.guru provider triage toward 2,100
 * (Dec 27, 2026). Same rules as lane 15.
 *
 * The 760-seed registry already names 'APIs.guru OpenAPI
 * Directory' as an import lane (distinct provider domain, not
 * API endpoints; free/key status verified per provider, never
 * assumed from listing). This lane is that triage consumer: a
 * pure parser for the directory's list.json / providers.json
 * supplied by the caller, collapsing API keys
 * (provider.domain[:service]) to distinct provider domains,
 * plus the shared evidence gate.
 *
 * Honesty rules: list.json carries info (title,
 * x-providerName, x-apisguru-categories, x-origin, sometimes
 * licence/contact) but not quota, cost, or the security
 * schemes inside each spec — those stay UNKNOWN_TRIAGE and
 * endpoint counts are UNKNOWN (never derived from the index).
 * A licence named in info is partial evidence only; it cannot
 * alone yield VERIFIED_FREE. Providers already in the 760
 * seed and the excluded provider are counted separately.
 * Metrics/providers endpoints are small; list.json is large —
 * plans prefer metrics + providers first, no bulk spec crawl.
 */
import {
  alreadyInSeed760, assessEvidence, normProviderName, PLAN_GUARD,
  type FetchPlan, type ProviderEvidence, type TriageAssessment,
} from './lanes13-16-triage-core.ts';

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj =>
  (v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string | null =>
  (typeof v === 'string' && v.trim() ? v.trim() : null);

export interface ApisGuruProvider {
  /** Distinct provider domain: list key before any ':service'. */
  providerDomain: string;
  providerName: string | null;
  apiKeys: string[];
  versions: number;
  categories: string[];
  /** Licence named in spec info, partial evidence only. */
  licenceNamedInInfo: string | null;
  originUrls: string[];
  quota: 'UNKNOWN_TRIAGE';
  cost: 'UNKNOWN_TRIAGE';
  auth: 'UNKNOWN_TRIAGE';
  endpoints: 'UNKNOWN';
  freeStatus: 'UNKNOWN_TRIAGE';
  inSeed760: boolean;
  excluded: boolean;
  countsToward2100Now: false;
  execution: 'DISABLED';
}

export interface ApisGuruParseResult {
  providers: ApisGuruProvider[];
  counts: {
    apiKeysTotal: number;
    providersTotal: number;
    versionsTotal: number;
    withLicenceNamed: number;
    withoutLicenceNamed: number;
    inSeed760: number;
    excluded: number;
    newCandidatesUnknownTriage: number;
    verifiedFree: 0;
  };
  problems: string[];
  status: 'NOT_CONNECTED';
}

/** Parse APIs.guru list.json (object keyed by provider[:service]). */
export function parseApisGuruList(doc: unknown): ApisGuruParseResult {
  const root = obj(doc);
  const byDomain = new Map<string, ApisGuruProvider>();
  const problems: string[] = [];
  let versionsTotal = 0;
  for (const [apiKey, rawEntry] of Object.entries(root)) {
    const domain = apiKey.split(':')[0].toLowerCase();
    if (!domain.includes('.')) {
      problems.push(`APIs.guru key without provider domain skipped: ${apiKey}`);
      continue;
    }
    const entry = obj(rawEntry);
    const versions = obj(entry.versions);
    const versionKeys = Object.keys(versions);
    versionsTotal += versionKeys.length;
    const preferred = str(entry.preferred);
    const info = obj(obj(versions[preferred ?? versionKeys[0] ?? '']).info);
    const existing = byDomain.get(domain);
    const providerName = str(info['x-providerName']);
    const licence = str(obj(info.license).name) ?? str(info.license);
    const origins = arr(info['x-origin'])
      .map((o) => str(obj(o).url)).filter((x): x is string => !!x);
    const categories = arr(info['x-apisguru-categories'])
      .map(str).filter((x): x is string => !!x);
    if (existing) {
      existing.apiKeys.push(apiKey);
      existing.versions += versionKeys.length;
      existing.providerName ??= providerName;
      existing.licenceNamedInInfo ??= licence;
      for (const c of categories)
        if (!existing.categories.includes(c)) existing.categories.push(c);
      for (const o of origins)
        if (!existing.originUrls.includes(o)) existing.originUrls.push(o);
      continue;
    }
    const excluded = /deepseek/i.test(domain)
      || /deepseek/i.test(providerName ?? '');
    byDomain.set(domain, {
      providerDomain: domain, providerName,
      apiKeys: [apiKey], versions: versionKeys.length,
      categories, licenceNamedInInfo: licence, originUrls: origins,
      quota: 'UNKNOWN_TRIAGE', cost: 'UNKNOWN_TRIAGE',
      auth: 'UNKNOWN_TRIAGE', endpoints: 'UNKNOWN',
      freeStatus: 'UNKNOWN_TRIAGE',
      inSeed760: alreadyInSeed760(providerName ?? domain)
        || alreadyInSeed760(domain.replace(/\.(com|io|org|net|dev|app)$/, '')),
      excluded, countsToward2100Now: false, execution: 'DISABLED',
    });
  }
  const providers = [...byDomain.values()]
    .sort((a, b) => a.providerDomain.localeCompare(b.providerDomain));
  const inSeed760 = providers.filter((p) => p.inSeed760 && !p.excluded).length;
  const excluded = providers.filter((p) => p.excluded).length;
  return {
    providers,
    counts: {
      apiKeysTotal: providers.reduce((a, p) => a + p.apiKeys.length, 0),
      providersTotal: providers.length,
      versionsTotal,
      withLicenceNamed: providers.filter((p) => p.licenceNamedInInfo).length,
      withoutLicenceNamed: providers.filter((p) => !p.licenceNamedInInfo).length,
      inSeed760, excluded,
      newCandidatesUnknownTriage: providers.length - inSeed760 - excluded,
      verifiedFree: 0,
    },
    problems, status: 'NOT_CONNECTED',
  };
}

/** Parse providers.json ({ data: [domain, ...] }) supplied by caller. */
export function parseApisGuruProviders(doc: unknown): {
  domains: string[]; total: number; duplicates: number;
} {
  const raw = arr(obj(doc).data).map(str).filter((x): x is string => !!x);
  const domains = [...new Set(raw.map((d) => d.toLowerCase()))].sort();
  return { domains, total: raw.length, duplicates: raw.length - domains.length };
}

/** Cross-check: domains in providers.json but absent from list parse. */
export function apisGuruCrossCheck(
  list: ApisGuruParseResult, providerDomains: string[],
): { inBoth: number; onlyInProvidersJson: string[]; onlyInList: string[] } {
  const listSet = new Set(list.providers.map((p) => p.providerDomain));
  const provSet = new Set(providerDomains);
  return {
    inBoth: [...provSet].filter((d) => listSet.has(d)).length,
    onlyInProvidersJson: [...provSet].filter((d) => !listSet.has(d)).sort(),
    onlyInList: [...listSet].filter((d) => !provSet.has(d)).sort(),
  };
}

/** Only path to VERIFIED_FREE: complete per-provider evidence. */
export function triageApisGuruProvider(
  provider: ApisGuruProvider, evidence: ProviderEvidence | undefined,
): TriageAssessment {
  if (provider.excluded) {
    return {
      freeStatus: 'REJECTED_EXCLUDED', missing: [],
      verifiedFree: false, note: 'Excluded provider, never imported.',
    };
  }
  if (provider.inSeed760) {
    return {
      freeStatus: 'UNKNOWN_TRIAGE', missing: [],
      verifiedFree: false,
      note: 'Already in the audited 760 seed; not a new provider.',
    };
  }
  return assessEvidence(evidence);
}

export const APIS_GURU_PLANS: FetchPlan[] = [
  {
    lane: 16, purpose: 'APIs.guru metrics roll-up first (counts only, small)',
    method: 'GET', url: 'https://api.apis.guru/v2/metrics.json',
    auth: 'KEYLESS', envVarName: null,
    licence: 'Directory metadata; listed API licences are per provider',
    quota: 'UNKNOWN', status: 'NOT_CONNECTED', executed: false, guard: PLAN_GUARD,
  },
  {
    lane: 16, purpose: 'APIs.guru provider domain list for dedupe cross-check',
    method: 'GET', url: 'https://api.apis.guru/v2/providers.json',
    auth: 'KEYLESS', envVarName: null,
    licence: 'Directory metadata; listed API licences are per provider',
    quota: 'UNKNOWN', status: 'NOT_CONNECTED', executed: false, guard: PLAN_GUARD,
  },
  {
    lane: 16, purpose: 'APIs.guru full list.json for offline provider triage (large, once)',
    method: 'GET', url: 'https://api.apis.guru/v2/list.json',
    auth: 'KEYLESS', envVarName: null,
    licence: 'Directory metadata; per-provider licence/quota/cost/auth UNKNOWN_TRIAGE until evidenced',
    quota: 'UNKNOWN', status: 'NOT_CONNECTED', executed: false,
    guard: `${PLAN_GUARD} Index only; never crawl every spec body in bulk — evidence per provider, bounded.`,
  },
];

export function apisGuruProblems(r: ApisGuruParseResult): string[] {
  const out = [...r.problems];
  const c = r.counts;
  if (c.withLicenceNamed + c.withoutLicenceNamed !== c.providersTotal)
    out.push('licence-named counts do not sum');
  if (c.inSeed760 + c.excluded + c.newCandidatesUnknownTriage
    !== c.providersTotal)
    out.push('dedupe counts do not sum');
  if (r.providers.some((p) => p.freeStatus !== 'UNKNOWN_TRIAGE'
    || p.countsToward2100Now !== false || p.endpoints !== 'UNKNOWN'))
    out.push('imported provider claimed free/countable/endpoints without evidence');
  const domains = new Set(r.providers.map((p) => normProviderName(p.providerDomain)));
  if (domains.size !== r.providers.length)
    out.push('duplicate provider domain after dedupe');
  return out;
}

export function apisGuruCanExecute(): false { return false; }

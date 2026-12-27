/* MTI6 Universal Connector Acquisition Queue (owner Dec 26, 2026).
 *
 * Daniel direction: all universal connectors on the platform, so
 * whatever provider a function needs, we get it — with the next
 * provider behind it. This module derives ONE acquisition queue
 * from the Master Universal API Registry (24 capability domains,
 * ordered fallback chains) plus every proper-connection census
 * row, so no provider/function is silently dropped.
 *
 * Every leg gets exactly one honest disposition:
 *  - RECHECK_DATED: worked before (dated), recheck owed.
 *  - LOCAL_READY: on-device only, never a provider connection.
 *  - DATED_PROBE: key stored / wired untested; one dated
 *    read/catalog test decides. KEY_STORED is not connected.
 *  - WIRE_KEYLESS: public/keyless leg to wire + dated test.
 *  - FREE_SIGNUP: candidate; free-first, email-only-or-skip
 *    (card/phone/ID hard = skip to next provider), one key
 *    home (Netlify secret NAME), wire read/catalog, dated test.
 *  - BLOCKED: phone/human/agreement/closed blocker named.
 *  - OWNER_RULING: Daniel specific yes first (paid/card/lapsed).
 *  - DEAD_OR_SKIP: never get; fallback behind it carries.
 *
 * Priority: functions with no answering leg first, then cheapest
 * honest step (probe before signup), then chain position (the
 * provider in front before the one behind it). A 429 hard-stops
 * that provider for the run and moves once to a distinct next
 * provider. This module connects nothing, fetches nothing,
 * creates no account, reads no env value, spends no credit.
 * Execution DISABLED, main FROZEN, DeepSeek REVOKED/absent.
 */
import {
  MASTER_API_DOMAINS, MASTER_CENSUS_COVERAGE,
  type MasterChainLeg, type MasterDomain, type MasterProviderState,
} from './master-universal-api-registry.ts';
import {
  PROPER_CONNECTION_CENSUS, type ProperConnectionRow,
} from './proper-connection-census.ts';

export type AcquisitionAction =
  | 'RECHECK_DATED' | 'LOCAL_READY' | 'DATED_PROBE' | 'WIRE_KEYLESS'
  | 'FREE_SIGNUP' | 'BLOCKED' | 'OWNER_RULING' | 'DEAD_OR_SKIP';

export interface AcquisitionEntry {
  id: string;
  domain: string;
  domainLabel: string;
  screens: string[];
  provider: string;
  state: MasterProviderState;
  censusId: string | null;
  /** 1-based position in the domain fallback chain; 0 = census-only row. */
  chainPosition: number;
  /** Provider directly behind this one in the chain, if any. */
  nextProvider: string | null;
  action: AcquisitionAction;
  /** Lower = do sooner. */
  priority: number;
  /** Env NAME(s) only, never values. Proposed name for candidates. */
  keyEnvNames: string[];
  keyHome: string;
  gatewayActions: string[];
  probeIds: string[];
  blocker: string;
  steps: string[];
  execution: 'DISABLED';
}

const censusById = new Map(PROPER_CONNECTION_CENSUS.map((r) => [r.id, r]));

/* Candidates known public/keyless from the registry record:
 * wire the read leg, no signup, no key to place. */
const KEYLESS_CANDIDATES = new Set([
  'Digitraffic Marine (keyless)', 'NASA GIBS', 'Esri World Imagery',
  'Overture Maps', 'Copernicus Data Space', 'USGS', 'NASA Earthdata',
  'OSM Buildings', 'Panoramax', 'Mapillary', 'KartaView',
  'airplanes.live', 'adsb.fi', 'OurAirports', 'AISHub',
  'Global Fishing Watch', 'MarineCadastre', 'EMODnet',
  'Mobility Database', 'OneBusAway', 'TfL Unified API', 'Amtrak data',
  'NYC Open Data', 'Open511', 'Valhalla', '511NY cameras',
  'National park webcams', 'NOAA cameras', 'RainViewer',
  'DexScreener', 'GeckoTerminal', 'CoinPaprika', 'Blockscout',
  '0x', '1inch', 'CoW Protocol', 'DefiLlama', 'The Graph',
  'World Bank', 'SEC EDGAR', 'SAM.gov', 'Grants.gov', 'USAJobs', 'BLS',
  'Meilisearch', 'Typesense', 'Qdrant', 'pgvector',
  'TalkingHead + HeadTTS (local)', 'three-vrm (local)',
  'Three.js (local)', 'Babylon.js', 'Godot', 'Blender pipeline',
  'Piper local TTS', 'Vosk', 'Whisper-compatible',
  'PostgreSQL', 'SQLite', 'IndexedDB (local)',
]);

function proposedEnvName(provider: string): string {
  const slug = provider.toUpperCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  return `MTI6_${slug}_API_KEY`;
}

function actionFor(
  leg: MasterChainLeg, row: ProperConnectionRow | undefined,
): AcquisitionAction {
  switch (leg.state) {
    case 'RECORDED_LIVE':
    case 'CONNECTION_TESTED':
    /* 429 hard stop / 502 upstream error: later dated
     * recheck only, never a retry. */
    case 'RATE_LIMITED':
    case 'UPSTREAM_ERROR': return 'RECHECK_DATED';
    case 'LOCAL_ONLY': return 'LOCAL_READY';
    case 'KEY_STORED': return 'DATED_PROBE';
    case 'CONFIGURED_UNTESTED':
    case 'WIRED_KEYLESS_UNTESTED': return 'DATED_PROBE';
    case 'DEAD_DO_NOT_GET':
    case 'SKIP_DELIBERATE': return 'DEAD_OR_SKIP';
    case 'GATED_OWNER_RULING': return 'OWNER_RULING';
    case 'CANDIDATE_NOT_CONNECTED':
      return KEYLESS_CANDIDATES.has(leg.provider)
        ? 'WIRE_KEYLESS' : 'FREE_SIGNUP';
    case 'NOT_CONNECTED': {
      const text = `${leg.note} ${row?.blocker ?? ''} ${row?.nextStep ?? ''}`;
      if (/phone|human|checkbox|registrations closed|agreement|approval|affiliate|watch-only|public address|deliberate skip|do not sign up/i.test(text))
        return 'BLOCKED';
      if (row && row.keyHome === 'KEYLESS_OR_INTERNAL' && !row.keyEnvNames.length)
        return 'WIRE_KEYLESS';
      return 'FREE_SIGNUP';
    }
  }
}

const ACTION_RANK: Record<AcquisitionAction, number> = {
  DATED_PROBE: 1, WIRE_KEYLESS: 2, FREE_SIGNUP: 3, RECHECK_DATED: 4,
  BLOCKED: 5, OWNER_RULING: 6, LOCAL_READY: 7, DEAD_OR_SKIP: 8,
};

function stepsFor(
  action: AcquisitionAction, provider: string, envNames: string[],
  row: ProperConnectionRow | undefined,
): string[] {
  const env = envNames[0] ?? proposedEnvName(provider);
  switch (action) {
    case 'RECHECK_DATED':
      return ['Run one dated read/catalog recheck in Deploy Preview.',
        'Promote only on a measured ok that day; 429 hard-stops this provider, next provider answers.'];
    case 'LOCAL_READY':
      return ['On-device only; verify on the Galaxy, never label it a provider connection.'];
    case 'DATED_PROBE':
      return [`Key/wiring present by NAME (${env}); value never shown.`,
        'Run one dated read/catalog probe (no inference, sessions or credits).',
        'Measured ok = CONNECTION_TESTED that date; failure falls to the next provider.'];
    case 'WIRE_KEYLESS':
      return ['Verify licence, quota, coverage and attribution from the official source.',
        'Wire the keyless read leg through the gateway with guard + fallback.',
        'One dated measured test before any connected claim.'];
    case 'FREE_SIGNUP':
      return ['Evaluate licence/quota/cost/auth/coverage; free tier first.',
        'Email-only signup under Daniel account; card, phone or ID hard = skip to the next provider.',
        `Store the key in ONE home: Netlify secret ${env} (never chat/GitHub/both).`,
        'Wire read/catalog leg only, then one dated measured test.'];
    case 'BLOCKED':
      return [row?.blocker ?? 'Blocker named in the registry note.',
        'Fallback behind it carries the function until unblocked; blocked is a gate, not a failure.'];
    case 'OWNER_RULING':
      return ['Daniel specific yes for this named provider and its exact terms first.',
        'No card, paid step or lapsed-key replacement without that yes.'];
    case 'DEAD_OR_SKIP':
      return ['Never sign up or wire this leg; the fallback behind it carries.'];
  }
}

function entryForLeg(
  domain: MasterDomain, leg: MasterChainLeg, index: number,
  domainHasAnswer: boolean,
): AcquisitionEntry {
  const censusId = leg.censusId ?? MASTER_CENSUS_COVERAGE.find(
    (c) => c.domain === domain.id && c.provider === leg.provider)?.censusId
    ?? null;
  const row = censusId ? censusById.get(censusId) : undefined;
  const action = actionFor(leg, row);
  const keyEnvNames = row?.keyEnvNames.length
    ? [...row.keyEnvNames]
    : action === 'FREE_SIGNUP' || action === 'DATED_PROBE'
      ? [proposedEnvName(leg.provider)] : [];
  return {
    id: `${domain.id}:${leg.provider}`,
    domain: domain.id, domainLabel: domain.label,
    screens: [...domain.screens], provider: leg.provider,
    state: leg.state, censusId,
    chainPosition: index + 1,
    nextProvider: domain.chain[index + 1]?.provider ?? null,
    action,
    priority: (domainHasAnswer ? 1000 : 0)
      + ACTION_RANK[action] * 100 + index,
    keyEnvNames,
    keyHome: row?.keyHome
      ?? (action === 'FREE_SIGNUP' || action === 'DATED_PROBE'
        ? 'NETLIFY_ENV_NAMES' : 'KEYLESS_OR_INTERNAL'),
    gatewayActions: row ? [...row.gatewayActions] : [],
    probeIds: row ? [...row.probeIds] : [],
    blocker: row?.blocker ?? leg.note,
    steps: stepsFor(action, leg.provider, keyEnvNames, row),
    execution: 'DISABLED',
  };
}

/** Census rows not named as a chain leg still get a queue entry,
 *  so every function/provider row is accounted for exactly once
 *  per domain placement. */
function censusOnlyEntries(covered: Set<string>): AcquisitionEntry[] {
  const out: AcquisitionEntry[] = [];
  for (const cov of MASTER_CENSUS_COVERAGE) {
    if (covered.has(cov.censusId)) continue;
    /* Same provider already a chain leg in this domain (e.g.
     * NewsAPI/Dune special legs): one entry, not a duplicate. */
    const domain0 = MASTER_API_DOMAINS.find((d) => d.id === cov.domain);
    if (domain0?.chain.some((l) => l.provider === cov.provider
        && ['DEAD_DO_NOT_GET', 'SKIP_DELIBERATE', 'GATED_OWNER_RULING']
          .includes(l.state))) {
      covered.add(cov.censusId);
      continue;
    }
    const row = censusById.get(cov.censusId);
    const domain = MASTER_API_DOMAINS.find((d) => d.id === cov.domain);
    if (!row || !domain) continue;
    const leg: MasterChainLeg = {
      provider: row.provider, state: row.status,
      censusId: row.id, note: row.statusBasis,
    };
    const entry = entryForLeg(domain, leg, domain.chain.length, false);
    entry.id = `${domain.id}:census:${row.id}`;
    entry.chainPosition = 0;
    entry.nextProvider = null;
    entry.priority += 50;
    out.push(entry);
  }
  return out;
}

export function buildAcquisitionQueue(): AcquisitionEntry[] {
  const entries: AcquisitionEntry[] = [];
  const coveredCensus = new Set<string>();
  for (const domain of MASTER_API_DOMAINS) {
    const hasAnswer = domain.chain.some(
      (l) => l.state === 'RECORDED_LIVE' || l.state === 'LOCAL_ONLY');
    domain.chain.forEach((leg, i) => {
      const entry = entryForLeg(domain, leg, i, hasAnswer);
      if (entry.censusId) coveredCensus.add(entry.censusId);
      entries.push(entry);
    });
  }
  entries.push(...censusOnlyEntries(coveredCensus));
  return entries.sort((a, b) =>
    a.priority - b.priority || a.domain.localeCompare(b.domain)
    || a.provider.localeCompare(b.provider));
}

export const ACQUISITION_QUEUE: AcquisitionEntry[] = buildAcquisitionQueue();

export function acquisitionCounts(
  queue: AcquisitionEntry[] = ACQUISITION_QUEUE,
) {
  const byAction = {} as Record<AcquisitionAction, number>;
  const byState = {} as Record<MasterProviderState, number>;
  for (const e of queue) {
    byAction[e.action] = (byAction[e.action] ?? 0) + 1;
    byState[e.state] = (byState[e.state] ?? 0) + 1;
  }
  const domains = new Set(queue.map((e) => e.domain));
  const domainsNoAnswer = MASTER_API_DOMAINS.filter((d) =>
    !d.chain.some((l) => l.state === 'RECORDED_LIVE' || l.state === 'LOCAL_ONLY'));
  return {
    total: queue.length,
    byAction, byState,
    domains: domains.size,
    domainsWithAnswer: MASTER_API_DOMAINS.length - domainsNoAnswer.length,
    domainsNoAnswer: domainsNoAnswer.map((d) => d.id),
    censusRows: PROPER_CONNECTION_CENSUS.length,
    actionable: queue.filter((e) =>
      ['DATED_PROBE', 'WIRE_KEYLESS', 'FREE_SIGNUP', 'RECHECK_DATED']
        .includes(e.action)).length,
  };
}

/** Next N providers to get, in order — the rolling work queue.
 *  Blocked/gated/dead never head the queue. */
export function nextAcquisitions(n = 20): AcquisitionEntry[] {
  return ACQUISITION_QUEUE.filter((e) =>
    ['DATED_PROBE', 'WIRE_KEYLESS', 'FREE_SIGNUP'].includes(e.action)
  ).slice(0, n);
}

export function acquisitionProblems(
  queue: AcquisitionEntry[] = ACQUISITION_QUEUE,
): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const e of queue) {
    if (ids.has(e.id)) problems.push(`duplicate entry ${e.id}`);
    ids.add(e.id);
    if (!e.provider.trim() || !e.domainLabel.trim())
      problems.push(`${e.id}: missing provider/domain`);
    if (!e.steps.length || e.steps.some((s) => !s.trim()))
      problems.push(`${e.id}: missing steps`);
    if (e.execution !== 'DISABLED') problems.push(`${e.id}: execution`);
    if (e.state === 'KEY_STORED' && e.action !== 'DATED_PROBE')
      problems.push(`${e.id}: KEY_STORED must queue a dated probe`);
    if ((e.state === 'DEAD_DO_NOT_GET' || e.state === 'SKIP_DELIBERATE')
        && e.action !== 'DEAD_OR_SKIP')
      problems.push(`${e.id}: dead/skip must never queue signup`);
    if (e.state === 'GATED_OWNER_RULING' && e.action !== 'OWNER_RULING')
      problems.push(`${e.id}: gated must queue owner ruling`);
    if (e.state === 'CANDIDATE_NOT_CONNECTED'
        && !['FREE_SIGNUP', 'WIRE_KEYLESS'].includes(e.action))
      problems.push(`${e.id}: candidate action ${e.action}`);
    for (const n of e.keyEnvNames)
      if (!/^[A-Z][A-Z0-9_]*$/.test(n))
        problems.push(`${e.id}: env entry is not a bare NAME`);
    const blob = JSON.stringify(e);
    if (/deepseek/i.test(blob)) problems.push(`${e.id}: excluded provider`);
    if (/(sk-[A-Za-z0-9]|ghp_[A-Za-z0-9]|AKIA[A-Z0-9]|-----BEGIN)/.test(blob))
      problems.push(`${e.id}: secret-shaped value present`);
  }
  for (const d of MASTER_API_DOMAINS)
    if (!queue.some((e) => e.domain === d.id))
      problems.push(`domain missing from queue: ${d.id}`);
  const censusInQueue = new Set(queue.map((e) => e.censusId).filter(Boolean));
  for (const r of PROPER_CONNECTION_CENSUS)
    if (!censusInQueue.has(r.id))
      problems.push(`census row missing from queue: ${r.id}`);
  const counts = acquisitionCounts(queue);
  if (Object.values(counts.byAction).reduce((a, b) => a + b, 0) !== counts.total)
    problems.push('byAction does not sum to total');
  if (Object.values(counts.byState).reduce((a, b) => a + b, 0) !== counts.total)
    problems.push('byState does not sum to total');
  const sorted = [...queue].sort((a, b) => a.priority - b.priority);
  if (queue.some((e, i) => e.priority !== sorted[i].priority))
    problems.push('queue is not priority-sorted');
  return problems;
}

export function acquisitionCanExecute(): false {
  return false;
}

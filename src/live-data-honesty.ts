/* Live-data honesty prep (lane data-live, base 3009c27).
 *
 * Pure classification + go-live gate. NO network, NO keys, NO
 * values: this module only decides what label a figure may carry
 * given evidence handed to it. It never fetches, never reads env,
 * and can never promote a surface to LIVE by itself.
 *
 * Locked truth model (never conflated):
 *   LIVE          fetched just now, inside TTL, provenance complete
 *   CACHED        inside TTL, served from governor cache
 *   STALE         last-known value past TTL / refetch failed
 *   NO_DATA       a fetch was attempted and nothing was obtained
 *   NOT_CONNECTED no governed source is wired/configured at all
 *   NOT_CONFIGURED gateway answered: key not placed (a value, not
 *                 NO_DATA — see live-data-keyed-seams.ts)
 *   UNMEASURED    the check did not run (≠ 0, ≠ NO_DATA)
 *   UNKNOWN       freshness cannot be determined (no attestation
 *                 time, no/invalid TTL window, clock skew)
 * NO_DATA ≠ 0, UNMEASURED ≠ 0, UNKNOWN ≠ 0. A measured 0 is a real
 * value and renders as 0; an absent value renders as its state
 * label, never $0.00 / 0% / 0.
 */

export type FreshnessState =
  | 'LIVE' | 'CACHED' | 'STALE' | 'NO_DATA'
  | 'NOT_CONNECTED' | 'NOT_CONFIGURED' | 'UNMEASURED' | 'UNKNOWN';

export interface FreshnessInput {
  /** Observation status from live-data-core, if a fetch ran. */
  obsStatus?: 'LIVE' | 'CACHED' | 'STALE' | 'NO_DATA' | null;
  /** Epoch ms of successful fetch; null = never fetched. */
  fetchedAt?: number | null;
  /** Freshness window ms; null/invalid = no window → UNKNOWN. */
  ttlMs?: number | null;
  /** Evaluation instant (injected for testability). */
  now: number;
  /** false = no governed source wired/configured. Default true. */
  connected?: boolean;
  /** Gateway answered NOT_CONFIGURED (key not placed). */
  notConfigured?: boolean;
  /** false = the check/fetch was never run. Default true. */
  measured?: boolean;
  /** Whether a value is actually present. */
  hasValue?: boolean;
}

export interface FreshnessVerdict {
  state: FreshnessState;
  /** Display label — the state itself; never a number. */
  label: FreshnessState;
  ageMs: number | null;
  /** Only LIVE may carry a "live" claim; CACHED is current-but-cached. */
  mayClaimLive: boolean;
  reason: string;
}

function verdict(state: FreshnessState, ageMs: number | null, reason: string): FreshnessVerdict {
  return { state, label: state, ageMs, mayClaimLive: state === 'LIVE', reason };
}

/** Classify freshness. Precedence is honesty-first: connection and
 *  measurement gaps outrank any value, expiry outranks a stale
 *  LIVE stamp, and missing attestation is UNKNOWN, never LIVE. */
export function classifyFreshness(input: FreshnessInput): FreshnessVerdict {
  if (input.connected === false) {
    return verdict('NOT_CONNECTED', null,
      'No governed source is wired/configured; any catalogue value is not live data.');
  }
  if (input.notConfigured) {
    return verdict('NOT_CONFIGURED', null,
      'Gateway answered NOT_CONFIGURED — key not placed yet. Distinct from NO_DATA.');
  }
  if (input.measured === false) {
    return verdict('UNMEASURED', null,
      'The check did not run. UNMEASURED is not zero and not NO_DATA.');
  }
  if (input.obsStatus === 'NO_DATA' || input.hasValue === false) {
    return verdict('NO_DATA', null,
      'Fetch attempted, nothing obtained. NO_DATA is never rendered as 0.');
  }
  const fetchedAt = input.fetchedAt ?? null;
  if (fetchedAt === null || !Number.isFinite(fetchedAt)) {
    return input.obsStatus
      ? verdict('UNKNOWN', null, 'No attestation/fetch time — freshness UNKNOWN, never assumed current.')
      : verdict('UNMEASURED', null, 'No fetch recorded and no status — UNMEASURED, not zero.');
  }
  const ageMs = input.now - fetchedAt;
  if (!Number.isFinite(input.now) || ageMs < 0) {
    return verdict('UNKNOWN', null, 'Clock skew / invalid evaluation time — freshness UNKNOWN.');
  }
  const ttl = input.ttlMs ?? null;
  if (ttl === null || !Number.isFinite(ttl) || ttl <= 0) {
    return verdict('UNKNOWN', ageMs, 'No valid TTL window — freshness UNKNOWN even with a fetch time.');
  }
  if (ageMs >= ttl) {
    return verdict('STALE', ageMs,
      'Past its TTL window — last-known value, labelled STALE, never relabelled current.');
  }
  if (input.obsStatus === 'STALE') {
    return verdict('STALE', ageMs, 'Refetch failed; governor marked STALE inside the window.');
  }
  if (input.obsStatus === 'CACHED') {
    return verdict('CACHED', ageMs, 'Served from governor cache inside its TTL.');
  }
  if (input.obsStatus === 'LIVE') {
    return verdict('LIVE', ageMs, 'Fetched just now, inside TTL, provenance required.');
  }
  return verdict('UNKNOWN', ageMs, 'Fetch time inside TTL but no observation status — UNKNOWN.');
}

/** Honest numeric rendering: absent/non-finite → state label,
 *  measured zero → "0" (distinct from NO_DATA). */
export function formatHonestNumber(
  value: number | null | undefined,
  absentLabel: FreshnessState = 'NO_DATA',
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return absentLabel;
  return String(value);
}

export function formatHonestUsd(
  value: number | null | undefined,
  absentLabel: FreshnessState = 'NO_DATA',
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return absentLabel;
  return `$${value.toFixed(2)}`;
}

/* ---------------- provenance completeness ---------------- */

export interface ProvenanceLike {
  value: unknown;
  status: string;
  source: string | null;
  fetchedAt: number | null;
  chain: string[];
  note: string;
}

/** Structural provenance audit. Returns problems; [] is clean.
 *  A LIVE/CACHED/STALE figure without source+time+chain+note is
 *  not displayable as live; NO_DATA must carry no value/source/time
 *  (a surviving source string would fake provenance). */
export function provenanceProblems(obs: ProvenanceLike): string[] {
  const problems: string[] = [];
  if (obs.status === 'NO_DATA') {
    if (obs.value !== null && obs.value !== undefined) problems.push('NO_DATA carries a value');
    if (obs.source !== null) problems.push('NO_DATA carries a source');
    if (obs.fetchedAt !== null) problems.push('NO_DATA carries a fetch time');
  } else if (['LIVE', 'CACHED', 'STALE'].includes(obs.status)) {
    if (obs.value === null || obs.value === undefined) problems.push(`${obs.status} without a value`);
    if (!obs.source) problems.push(`${obs.status} without a source`);
    if (obs.fetchedAt === null || !Number.isFinite(obs.fetchedAt)) {
      problems.push(`${obs.status} without a fetch time (freshness UNKNOWN)`);
    }
  } else {
    problems.push(`unknown observation status: ${obs.status}`);
  }
  if (!Array.isArray(obs.chain) || obs.chain.length === 0) problems.push('empty fallback chain');
  if (!obs.note) problems.push('missing provenance note');
  return problems;
}

/* ---------------- stale census (three states, never merged) ---------------- */

export interface StaleCensus {
  state: 'MEASURED' | 'UNMEASURED';
  /** null when UNMEASURED — never 0. 0 only when the check ran. */
  staleCount: number | null;
  unknownFreshnessCount: number | null;
  total: number | null;
  label: string;
}

export function staleCensus(
  verdicts: FreshnessVerdict[] | null,
  checkRan: boolean,
): StaleCensus {
  if (!checkRan || verdicts === null) {
    return {
      state: 'UNMEASURED', staleCount: null, unknownFreshnessCount: null, total: null,
      label: 'UNMEASURED — stale check did not run (not "0 stale")',
    };
  }
  const stale = verdicts.filter((v) => v.state === 'STALE').length;
  const unknown = verdicts.filter((v) => v.state === 'UNKNOWN').length;
  return {
    state: 'MEASURED', staleCount: stale, unknownFreshnessCount: unknown,
    total: verdicts.length,
    label: `${stale} stale, ${unknown} unknown-freshness, of ${verdicts.length} measured`,
  };
}

/* ---------------- surface registry (audit map, not wiring) ---------------- */

export interface LiveSurface {
  id: string;
  family: 'price' | 'dex' | 'api';
  label: string;
  /** Fallback chain as wired in code (observation only). */
  chain: string[];
  ttlMs: number | null;
  /** Env var NAME to place (never a value); null = keyless leg. */
  keyEnvName: string | null;
  /** Honest label before go-live evidence completes. */
  preGoLiveLabel: 'NOT_CONNECTED' | 'NOT_CONFIGURED' | 'NO_DATA' | 'UNMEASURED';
  execution: 'DISABLED';
}

/* TTLs mirror the governed() call sites at base 3009c27:
 * price/CoinGecko 5m (COINGECKO_TTL.prices), CMC 120s, DEX pair
 * intel 120s, swap quote 30s. Key names mirror the proxy read
 * sites (api-key-seam-inventory.ts) — verify the exact name in
 * Netlify before placing; a near-miss name reads NOT_CONFIGURED. */
export const LIVE_SURFACES: LiveSurface[] = [
  { id: 'price.coingecko', family: 'price', label: 'CoinGecko price (keyed proxy)',
    chain: ['CoinGecko (keyed proxy)'], ttlMs: 5 * 60_000,
    keyEnvName: 'MTI6_COINGECKO_API_KEY', preGoLiveLabel: 'NOT_CONFIGURED', execution: 'DISABLED' },
  { id: 'price.chain', family: 'price', label: 'Price fallback chain',
    chain: ['CoinGecko', 'DefiLlama Coins', 'Coinbase', 'CoinPaprika', 'Kraken'],
    ttlMs: 5 * 60_000, keyEnvName: null, preGoLiveLabel: 'NO_DATA', execution: 'DISABLED' },
  { id: 'price.cmc', family: 'price', label: 'CoinMarketCap quotes (gateway)',
    chain: ['MTI6 gateway cmc.quotesLatest'], ttlMs: 120_000,
    keyEnvName: 'MTI6_CMC_API_KEY', preGoLiveLabel: 'NOT_CONFIGURED', execution: 'DISABLED' },
  { id: 'dex.swap-quote', family: 'dex', label: 'DEX swap quote (quote-only)',
    chain: ['Paraswap', 'KyberSwap Aggregator', 'CoW Swap', 'Velora', 'OpenOcean'],
    ttlMs: 30_000, keyEnvName: null, preGoLiveLabel: 'NO_DATA', execution: 'DISABLED' },
  { id: 'dex.pair-intel', family: 'dex', label: 'DEX pair intel',
    chain: ['DexScreener', 'GeckoTerminal'], ttlMs: 120_000,
    keyEnvName: null, preGoLiveLabel: 'NO_DATA', execution: 'DISABLED' },
  { id: 'dex.earnings-apy', family: 'dex', label: 'Crypto earning rates / APY',
    chain: [], ttlMs: null, keyEnvName: null,
    preGoLiveLabel: 'NOT_CONNECTED', execution: 'DISABLED' },
  { id: 'api.locationiq', family: 'api', label: 'LocationIQ geocode (gateway)',
    chain: ['MTI6 gateway geo.geocode'], ttlMs: null,
    keyEnvName: 'MTI6_LOCATIONIQ_KEY', preGoLiveLabel: 'NOT_CONFIGURED', execution: 'DISABLED' },
  { id: 'api.nasa-firms', family: 'api', label: 'NASA FIRMS active fire (gateway)',
    chain: ['MTI6 gateway nasa.firmsArea'], ttlMs: null,
    keyEnvName: 'MTI6_NASA_FIRMS_MAP_KEY', preGoLiveLabel: 'NOT_CONFIGURED', execution: 'DISABLED' },
  { id: 'api.lifi-relay', family: 'api', label: 'LI.FI / Relay route pricing (quote-only)',
    chain: ['MTI6 gateway lifi.quote', 'MTI6 gateway relay.quote'], ttlMs: null,
    keyEnvName: 'MTI6_LIFI_API_KEY', preGoLiveLabel: 'NOT_CONFIGURED', execution: 'DISABLED' },
];

/* ---------------- go-live checklist sequence ----------------
 * keys → proxy test → preview verify → live label.
 * Evidence is ordered: a later step checked without its
 * predecessors promotes nothing. KEY_STORED is not CONNECTED:
 * KEY_STORED → BACKEND CONFIGURED → CONNECTION TESTED →
 * PROVIDER AVAILABLE → (owner) LIVE LABEL. This module records
 * evidence booleans only — it holds no key and makes no call. */

export type GoLiveStepId =
  | 'key-placed' | 'proxy-test' | 'preview-verify' | 'live-label';

export interface GoLiveStep {
  id: GoLiveStepId;
  order: number;
  title: string;
  owner: 'Daniel' | 'Muse+Daniel';
  action: string;
  evidence: string;
  stopCondition: string;
  /** Label the surface must keep until this step's evidence lands. */
  labelUntilDone: FreshnessState;
}

export const GO_LIVE_CHECKLIST: GoLiveStep[] = [
  { id: 'key-placed', order: 1, title: 'Place key (exact env name)',
    owner: 'Daniel',
    action: 'Copy the key dashboard-to-Netlify under the exact env var NAME the proxy reads (Builds + Functions scope), then redeploy. Never paste a key in chat, GitHub, or source.',
    evidence: 'Netlify env list shows the exact name present (name only, never the value).',
    stopCondition: 'Name mismatch or wrong scope: stop — gateway will keep answering NOT_CONFIGURED/AUTH_REQUIRED; label stays NOT_CONFIGURED.',
    labelUntilDone: 'NOT_CONFIGURED' },
  { id: 'proxy-test', order: 2, title: 'Proxy test (one governed call)',
    owner: 'Muse+Daniel',
    action: 'One read-only gateway call through /api/mti6 for that provider; check status code, provenance source, and fetchedAt. No execution, no signing, quota-aware.',
    evidence: 'Gateway returns ok with named source + fetch time; AUTH_REQUIRED / NOT_CONFIGURED / AUTH_REJECTED recorded verbatim if returned.',
    stopCondition: 'Any auth/quota failure: stop, keep NOT_CONFIGURED/NO_DATA label, fix key/scope before retrying. Do not add a keyless fallback.',
    labelUntilDone: 'NO_DATA' },
  { id: 'preview-verify', order: 3, title: 'Verify in Deploy Preview',
    owner: 'Daniel',
    action: 'Open Deploy Preview (not production) on the Galaxy; confirm the figure renders with provenance chip (source · status · time), STALE/NO_DATA still render honestly, and 360px layout holds.',
    evidence: 'Daniel confirms preview figure + provenance chip on device; screenshot/note recorded.',
    stopCondition: 'Figure without provenance, $0.00 for absent data, or LIVE past TTL: stop — fix labelling before any live claim.',
    labelUntilDone: 'UNMEASURED' },
  { id: 'live-label', order: 4, title: 'Apply LIVE label (owner call)',
    owner: 'Daniel',
    action: 'Only with steps 1–3 evidenced in order may the surface label move to LIVE/CACHED per classifyFreshness. Downgrade immediately to STALE/NO_DATA/NOT_CONFIGURED on any later failure.',
    evidence: 'Daniel explicit go-live call naming the surface; steps 1–3 evidence on record.',
    stopCondition: 'Missing/out-of-order evidence or Daniel has not called it: label stays at its pre-go-live state.',
    labelUntilDone: 'NOT_CONNECTED' },
];

export interface GoLiveEvidence {
  keyPlaced?: boolean;
  proxyTestPassed?: boolean;
  previewVerified?: boolean;
  ownerLiveCall?: boolean;
}

export interface GoLiveVerdict {
  /** Highest consecutive step evidenced (0 = none). */
  completedSteps: number;
  nextStep: GoLiveStepId | null;
  mayLabelLive: boolean;
  label: FreshnessState;
  reason: string;
}

export function evaluateGoLive(evidence: GoLiveEvidence): GoLiveVerdict {
  const flags = [
    evidence.keyPlaced === true,
    evidence.proxyTestPassed === true,
    evidence.previewVerified === true,
    evidence.ownerLiveCall === true,
  ];
  let completed = 0;
  while (completed < flags.length && flags[completed]) completed++;
  const outOfOrder = flags.slice(completed).some(Boolean);
  if (completed === flags.length) {
    return { completedSteps: 4, nextStep: null, mayLabelLive: true, label: 'LIVE',
      reason: 'Keys → proxy test → preview verify → owner live call, all evidenced in order.' };
  }
  const next = GO_LIVE_CHECKLIST[completed];
  return {
    completedSteps: completed,
    nextStep: next.id,
    mayLabelLive: false,
    label: next.labelUntilDone,
    reason: outOfOrder
      ? `Out-of-order evidence ignored: step "${next.id}" is not evidenced yet; later steps promote nothing. KEY_STORED is not CONNECTED.`
      : `Next: ${next.title}. Label stays ${next.labelUntilDone} until evidenced.`,
  };
}

/** Structural validation of the registry + checklist. [] is clean. */
export function liveDataHonestyProblems(
  surfaces: LiveSurface[] = LIVE_SURFACES,
  steps: GoLiveStep[] = GO_LIVE_CHECKLIST,
): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const s of surfaces) {
    if (ids.has(s.id)) problems.push(`duplicate surface: ${s.id}`);
    ids.add(s.id);
    if (s.execution !== 'DISABLED') problems.push(`execution must stay DISABLED: ${s.id}`);
    if (s.keyEnvName !== null && !/^[A-Z][A-Z0-9_]*$/.test(s.keyEnvName)) {
      problems.push(`malformed env name: ${s.id}`);
    }
    if (/deepseek/i.test(s.id) || /deepseek/i.test(s.label)) {
      problems.push(`excluded provider present: ${s.id}`);
    }
    // A surface with no chain/TTL can never claim freshness.
    if (s.chain.length === 0 && s.preGoLiveLabel !== 'NOT_CONNECTED') {
      problems.push(`chainless surface must read NOT_CONNECTED: ${s.id}`);
    }
  }
  const expected: GoLiveStepId[] = ['key-placed', 'proxy-test', 'preview-verify', 'live-label'];
  if (steps.map((s) => s.id).join(',') !== expected.join(',')) {
    problems.push('go-live sequence must be keys -> proxy test -> preview verify -> live label');
  }
  steps.forEach((s, i) => {
    if (s.order !== i + 1) problems.push(`go-live order broken at ${s.id}`);
  });
  return problems;
}

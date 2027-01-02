/* Jan2 2027 cycle8 Lane D: dated probe ledger for owed
 * legs (base 745e020). NO upstream calls this cycle:
 * preview gateway probes are blocked by the 401 deploy
 * wall (recorded, never bypassed, no credentials used),
 * GDELT FAIL and CMC 429 are carried (CMC hard stop,
 * 0 calls, never re-probed), and who/unesco/wikivoyage/
 * copernicus were CONNECTION_TESTED_DIRECT earlier today
 * (cycle4) so a same-day recheck is not due. Direct
 * evidence only — never LIVE, execution DISABLED, no
 * keys/signup. No shared registry edits: integrator folds. */
export const CYCLE8_DATE = '2027-01-02' as const;
export const CYCLE8_EXECUTION = 'DISABLED' as const;
export const CYCLE8_PREVIEW_GATEWAY =
  'BLOCKED_401_DEPLOY_WALL_NOT_ATTEMPTED' as const;

/* Every entry: gateway census state stays
 * CONFIGURED_UNTESTED until a dated gateway probe lands
 * through an authorized Deploy Preview session. */
export const PROBE_LEDGER_CYCLE8_20270102 = [
  { action: 'bart.gtfsRt', verdict: 'CONFIGURED_UNTESTED_GATEWAY_401_BLOCKED',
    handlerStatus: null, handlerCount: null, elapsedMs: null, upstreamCalls: 0,
    gatewayState: 'CONFIGURED_UNTESTED', gatewayProbeOwed: true,
    evidence: 'Direct CONNECTION_TESTED 2027-01-02 (cycle2, predicted-only, canPaintObserved false permanently); gateway leg wired Jan2 in census, preview probe not attempted: 401 deploy wall, not bypassed',
    nextStep: 'Dated gateway probe through authorized Deploy Preview session; predicted arrivals only, never LIVE' },
  { action: 'mbta.gtfsRt', verdict: 'CONFIGURED_UNTESTED_GATEWAY_401_BLOCKED',
    handlerStatus: null, handlerCount: null, elapsedMs: null, upstreamCalls: 0,
    gatewayState: 'CONFIGURED_UNTESTED', gatewayProbeOwed: true,
    evidence: 'Direct CONNECTION_TESTED 2027-01-02 (cycle2, observed-candidate, paint blocked on protobuf decode + static GTFS join); gateway leg wired Jan2 in census, preview probe not attempted: 401 deploy wall, not bypassed',
    nextStep: 'Decode+join first, then dated gateway probe through authorized Deploy Preview session; never LIVE' },
  { action: 'gdelt.articles', verdict: 'FAIL_CARRIED_3RD_DATED',
    handlerStatus: 502, handlerCount: null, elapsedMs: 10011, upstreamCalls: 0,
    gatewayState: 'CONFIGURED_UNTESTED', gatewayProbeOwed: true,
    evidence: '3rd dated FAIL stands from cycle5 (query=Bronx limit=5, 502 UPSTREAM_ERROR NO_DATA inside 10s timeout; Jan1 + cycle4 502/10001ms before it); not re-probed cycle8, 0 calls, no retry',
    nextStep: 'Stays FAIL/CONFIGURED_UNTESTED; per-leg timeout review (shared) before any single later dated recheck; pacing 1/5s, cache 15m' },
  { action: 'coinmarketcap.keyless', verdict: 'FAIL_CARRIED_429_NO_RETRY',
    handlerStatus: null, handlerCount: null, elapsedMs: null, upstreamCalls: 0,
    gatewayState: 'CONFIGURED_UNTESTED', gatewayProbeOwed: true,
    evidence: 'Carried Jan1 FAIL 429 hard stop through cycle4+5+6+8; NOT re-probed cycle8, 0 calls; licence UNKNOWN, never sole provider',
    nextStep: 'Later dated recheck only on owner/integrator say-so, never a retry loop' },
  { action: 'who.indicator', verdict: 'CONNECTION_TESTED_DIRECT_CARRIED_NOT_DUE',
    handlerStatus: 200, handlerCount: null, elapsedMs: 2163, upstreamCalls: 0,
    gatewayState: 'CONFIGURED_UNTESTED', gatewayProbeOwed: true,
    evidence: 'CONNECTION_TESTED_DIRECT 2027-01-02 cycle4 (WHOSIS_000001/USA via SpatialDim, handler 200, count UNKNOWN not captured); same-day recheck not due, 0 calls cycle8',
    nextStep: 'Integrator folds + dated gateway probe via authorized preview; estimates, never LIVE/medical advice' },
  { action: 'unesco.indicator', verdict: 'CONNECTION_TESTED_DIRECT_CARRIED_NOT_DUE',
    handlerStatus: 200, handlerCount: null, elapsedMs: 1017, upstreamCalls: 0,
    gatewayState: 'CONFIGURED_UNTESTED', gatewayProbeOwed: true,
    evidence: 'CONNECTION_TESTED_DIRECT 2027-01-02 cycle4 (CR.1/USA, handler 200, records[] extractor, count UNKNOWN not captured); same-day recheck not due, 0 calls cycle8',
    nextStep: 'Integrator folds + dated gateway probe via authorized preview; periodic stats, never LIVE' },
  { action: 'wikivoyage.search', verdict: 'CONNECTION_TESTED_DIRECT_CARRIED_NOT_DUE',
    handlerStatus: 200, handlerCount: null, elapsedMs: 1059, upstreamCalls: 0,
    gatewayState: 'CONFIGURED_UNTESTED', gatewayProbeOwed: true,
    evidence: 'CONNECTION_TESTED_DIRECT 2027-01-02 cycle4 (search Bronx limit5, handler 200, query.search[] extractor, count UNKNOWN not captured); same-day recheck not due, 0 calls cycle8',
    nextStep: 'Integrator folds + dated gateway probe via authorized preview; CC BY-SA, community guide may be stale' },
  { action: 'copernicus.stac', verdict: 'CONNECTION_TESTED_DIRECT_CARRIED_NOT_DUE',
    handlerStatus: 200, handlerCount: null, elapsedMs: 5850, upstreamCalls: 0,
    gatewayState: 'CONFIGURED_UNTESTED', gatewayProbeOwed: true,
    evidence: 'CONNECTION_TESTED_DIRECT 2027-01-02 cycle4 (POST sentinel-2-l2a limit=3, handler 200 inside timeout, count UNKNOWN not captured); same-day recheck not due, 0 calls cycle8',
    nextStep: 'Integrator folds + dated gateway probe via authorized preview; scene metadata only, never LIVE view' },
] as const;

export function cycle8Counts() {
  const by = (v: string) =>
    PROBE_LEDGER_CYCLE8_20270102.filter((e) => e.verdict === v).length;
  return {
    probes: { total: PROBE_LEDGER_CYCLE8_20270102.length,
      gateway401Blocked: by('CONFIGURED_UNTESTED_GATEWAY_401_BLOCKED'),
      failCarried3rdDated: by('FAIL_CARRIED_3RD_DATED'),
      failCarried429: by('FAIL_CARRIED_429_NO_RETRY'),
      testedDirectCarriedNotDue: by('CONNECTION_TESTED_DIRECT_CARRIED_NOT_DUE'),
      upstreamCalls: PROBE_LEDGER_CYCLE8_20270102.reduce((n, e) => n + e.upstreamCalls, 0),
      gatewayProbeOwed: PROBE_LEDGER_CYCLE8_20270102.filter((e) => e.gatewayProbeOwed).length,
      configuredUntestedGateway: PROBE_LEDGER_CYCLE8_20270102
        .filter((e) => e.gatewayState === 'CONFIGURED_UNTESTED').length },
    previewGateway: CYCLE8_PREVIEW_GATEWAY,
    connected: 0, live: 0, execution: CYCLE8_EXECUTION,
  };
}

export function cycle8Problems(): string[] {
  const p: string[] = [];
  const c = cycle8Counts();
  const parts = c.probes.gateway401Blocked + c.probes.failCarried3rdDated
    + c.probes.failCarried429 + c.probes.testedDirectCarriedNotDue;
  if (parts !== c.probes.total) p.push('probe verdicts do not sum');
  if (c.probes.upstreamCalls !== 0) p.push('cycle8 must make 0 upstream calls');
  const actions = PROBE_LEDGER_CYCLE8_20270102.map((e) => e.action);
  if (new Set(actions).size !== actions.length) p.push('duplicate probe action');
  for (const e of PROBE_LEDGER_CYCLE8_20270102) {
    if (e.upstreamCalls !== 0) p.push(`${e.action}: cycle8 calls must be 0`);
    if (!e.gatewayProbeOwed) p.push(`${e.action}: gateway probe must stay owed`);
    if (e.gatewayState !== 'CONFIGURED_UNTESTED')
      p.push(`${e.action}: gateway state must stay CONFIGURED_UNTESTED`);
    const testedWithout200: boolean =
      e.verdict === 'CONNECTION_TESTED_DIRECT_CARRIED_NOT_DUE'
      && (e.handlerStatus as number | null) !== 200;
    if (testedWithout200) p.push(`${e.action}: tested-direct carried without handler 200`);
    if (!(e.evidence as string) || !(e.nextStep as string))
      p.push(`${e.action}: missing evidence/nextStep`);
  }
  const cmc = PROBE_LEDGER_CYCLE8_20270102
    .find((e) => (e.action as string) === 'coinmarketcap.keyless');
  if (!cmc || cmc.upstreamCalls !== 0 || cmc.verdict !== 'FAIL_CARRIED_429_NO_RETRY')
    p.push('CMC must stay 429 carried, 0 calls');
  return p;
}

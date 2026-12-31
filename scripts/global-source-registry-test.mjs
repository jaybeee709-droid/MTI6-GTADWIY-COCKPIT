/* Lane E Global Source Registry (2026-12-30): plain node, no
 * network, no bundler — Node type-stripping imports the pure
 * .ts directly (Lane C pattern). Cross-checks the real census /
 * matrix / discovery registries so the audit counts and the
 * state mappings cannot drift silently. Fixtures prove shape
 * only; nothing here proves a live source. */
import * as g from '../src/global-source-registry.ts';
import { GATEWAY_CENSUS_COUNTS, gatewayActionCensusProblems }
  from '../src/gateway-action-census.ts';
import { API_FULL_HOOKUP_MATRIX, apiHookupCounts,
  validateApiFullHookupMatrix } from '../src/api-full-hookup-matrix.ts';
import { DISCOVERY_CATALOGS, discoveryStacCounts }
  from '../src/discovery-stac-registry.ts';
import { REGISTERED_SOURCES } from '../src/source-registry-data.ts';
import { GEO_ENTITY_KINDS } from '../src/world-geo-entity.ts';

let pass = 0, fail = 0;
const check = (n, ok, d = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`);
  ok ? pass++ : fail++;
};
const NOW = 1_800_000_000_000;

/* --- repo-first audit: counts measured, not restated --- */
check('census still 207 actions / 140 families / 6 orphans, clean',
  GATEWAY_CENSUS_COUNTS.actions === 207
  && GATEWAY_CENSUS_COUNTS.families === 140
  && GATEWAY_CENSUS_COUNTS.orphans === 6
  && gatewayActionCensusProblems().length === 0);
check('matrix still 179 rows, validator clean',
  apiHookupCounts().total === 179
  && validateApiFullHookupMatrix().length === 0,
  validateApiFullHookupMatrix().join('; '));
check('discovery catalogs 20 + STAC 22 = 42; registered sources 21',
  discoveryStacCounts().total === 42
  && REGISTERED_SOURCES.length === 21);
check('audit table cites file:line + dated measurement per registry',
  g.EXISTING_REGISTRIES_AUDIT.length >= 10
  && g.EXISTING_REGISTRIES_AUDIT.every((a) =>
    /:\d+/.test(a.citation) && a.measured20261230 && a.gap));
check('audit records provider seed 999/2100 snapshot',
  g.EXISTING_REGISTRIES_AUDIT.some((a) =>
    a.file.includes('provider-registry-2100')
    && /999 unique \/ 2,100/.test(a.measured20261230)));

/* --- hierarchy aligned to Lane C, additions named --- */
check('hierarchy order continent>...>building>data',
  g.GLOBAL_HIERARCHY_LEVELS.join('>') ===
  'continent>country>state>city>neighborhood>street>building>data');
check('country/state/city/neighborhood map to Lane C kinds',
  ['country', 'state', 'city', 'neighborhood'].every((k) =>
    g.GLOBAL_HIERARCHY.find((h) => h.level === k).geoKind === k
    && GEO_ENTITY_KINDS.includes(k)));
check('continent/street/building/data are named additions (geoKind null)',
  ['continent', 'street', 'building', 'data'].every((k) => {
    const h = g.GLOBAL_HIERARCHY.find((x) => x.level === k);
    return h.geoKind === null && h.additionBeyondLaneC === true;
  }));
check('non-hierarchy Lane C kinds named, none promoted',
  g.GEO_KINDS_OUTSIDE_HIERARCHY.join(',') ===
  'region,place,landmark,business,exchange,camera,sensor,hazard');
check('path: descending with skips ok; inversion/data-mid/empty refused',
  g.hierarchyPathProblems([
    { level: 'continent', id: 'continent:north-america' },
    { level: 'country', id: 'country:us' },
    { level: 'city', id: 'city:us-ny-new-york-city' },
    { level: 'building', id: 'building:example' },
    { level: 'data', id: 'data:example' },
  ]).length === 0
  && g.hierarchyPathProblems([
    { level: 'city', id: 'city:x' }, { level: 'country', id: 'country:us' },
  ]).some((p) => p.includes('not-descending'))
  && g.hierarchyPathProblems([
    { level: 'data', id: 'data:x' }, { level: 'city', id: 'city:x' },
  ]).some((p) => p.includes('data-not-terminal'))
  && g.hierarchyPathProblems([]).length === 1);

/* --- state mapping: no parallel language, LIVE only measured --- */
check('no hookup status maps to LIVE; dated = REFERENCE',
  !Object.values(g.HOOKUP_TO_SOURCE_STATE).includes('LIVE')
  && g.HOOKUP_TO_SOURCE_STATE.RECORDED_LIVE === 'REFERENCE'
  && g.HOOKUP_TO_SOURCE_STATE.CONNECTION_TESTED === 'REFERENCE'
  && g.HOOKUP_TO_SOURCE_STATE.KEY_STORED === 'NOT_CONNECTED'
  && g.HOOKUP_TO_SOURCE_STATE.WIRED_KEYLESS_UNTESTED === 'UNVERIFIED');
check('every real matrix row maps to a valid source state',
  API_FULL_HOOKUP_MATRIX.every((r) =>
    g.GLOBAL_SOURCE_STATES.includes(g.HOOKUP_TO_SOURCE_STATE[r.status])
    && g.API_AVAILABILITIES.includes(
      g.HOOKUP_TO_API_AVAILABILITY[r.status])));
check('freshness: only LIVE->LIVE; CACHED=REFERENCE; NO_DATA=UNVERIFIED',
  g.FRESHNESS_TO_SOURCE_STATE.LIVE === 'LIVE'
  && g.FRESHNESS_TO_SOURCE_STATE.CACHED === 'REFERENCE'
  && g.FRESHNESS_TO_SOURCE_STATE.NO_DATA === 'UNVERIFIED'
  && g.FRESHNESS_TO_SOURCE_STATE.NOT_CONFIGURED === 'NOT_CONNECTED');
check('geo freshness: FRESH is REFERENCE never LIVE; SIMULATED verbatim',
  g.GEO_FRESHNESS_TO_SOURCE_STATE.FRESH === 'REFERENCE'
  && g.GEO_FRESHNESS_TO_SOURCE_STATE.SIMULATED === 'SIMULATED'
  && g.GEO_FRESHNESS_TO_SOURCE_STATE.OFFLINE === 'OFFLINE');
const derive = (patch) => g.deriveGlobalSourceState({
  nowMs: NOW, verified: true, connected: true,
  measuredAtMs: NOW, ttlMs: 60_000, hasValue: true, ...patch,
});
check('derive: measured in TTL + verified = LIVE, mayClaimLive',
  derive({}).state === 'LIVE' && derive({}).mayClaimLive === true);
check('derive: past TTL = STALE; unverified/simulated/offline/not-connected win',
  derive({ measuredAtMs: NOW - 120_000 }).state === 'STALE'
  && derive({ verified: false }).state === 'UNVERIFIED'
  && derive({ simulated: true }).state === 'SIMULATED'
  && derive({ upstreamOffline: true }).state === 'OFFLINE'
  && derive({ connected: false }).state === 'NOT_CONNECTED'
  && derive({ measuredAtMs: null, referenceOnly: true }).state
    === 'REFERENCE'
  && derive({ ttlMs: null }).state !== 'LIVE');

/* --- adapters reference existing rows, unknowns explicit --- */
const geoRow = API_FULL_HOOKUP_MATRIX.find((r) => r.id === 'gateway.geo')
  ?? API_FULL_HOOKUP_MATRIX[0];
const hookupRec = g.recordFromHookupRow(geoRow,
  { homepage: 'https://example.org', recordedAtMs: NOW });
check('hookup adapter: namespaced id, refs, UNKNOWN coverage/licence',
  hookupRec.id === `hookup:${geoRow.id}`
  && hookupRec.existingRefs.hookupRowId === geoRow.id
  && hookupRec.coverage.countryCodes.join() === 'UNKNOWN'
  && hookupRec.licence.name === 'UNKNOWN'
  && hookupRec.state !== 'LIVE'
  && !('homepage' in hookupRec));
check('hookup adapter record validates clean',
  g.globalSourceRecordProblems(hookupRec, NOW).length === 0,
  g.globalSourceRecordProblems(hookupRec, NOW).join('; '));
const provRec = g.recordFromProvider2100(
  { id: 'example-provider', name: 'Example Provider',
    freeAccess: 'UNKNOWN_TRIAGE', fallbackGroup: 'example',
    source: 'fixture' },
  { homepage: 'https://example.org', recordedAtMs: NOW });
check('provider adapter: UNKNOWN_TRIAGE -> UNVERIFIED access/state',
  provRec.access === 'UNVERIFIED' && provRec.state === 'UNVERIFIED'
  && provRec.existingRefs.provider2100Id === 'example-provider'
  && g.globalSourceRecordProblems(provRec, NOW).length === 0);
check('access mappings: freemium is PAID-controlled, dead is RESTRICTED',
  g.COST_CLASS_TO_ACCESS.FREEMIUM === 'PAID'
  && g.COST_CLASS_TO_ACCESS.FREE_KEYLESS === 'KEYLESS'
  && g.FREE_ACCESS_TO_ACCESS.DEAD_OR_SKIP === 'RESTRICTED'
  && g.FREE_ACCESS_TO_ACCESS.KEYLESS_VERIFIED === 'KEYLESS');
const catRec = g.recordFromDiscoveryCatalog(DISCOVERY_CATALOGS[0],
  { recordedAtMs: NOW });
check('discovery adapter: catalog is aggregator, not connected/live',
  catRec.provider.sourceKind === 'AGGREGATOR_SUPPLEMENTARY'
  && catRec.state !== 'LIVE'
  && catRec.existingRefs.discoveryCatalogId === DISCOVERY_CATALOGS[0].id);

/* --- validator honesty gates --- */
const clean = () => JSON.parse(JSON.stringify(hookupRec));
check('validator: GLOBAL without evidence / mixed codes refused',
  g.globalSourceRecordProblems(
    { ...clean(), coverage: { levels: ['country'], countryCodes: ['GLOBAL'] } },
    NOW).some((p) => p.includes('GLOBAL-without-evidence'))
  && g.globalSourceRecordProblems(
    { ...clean(), coverage: { levels: [], countryCodes: ['US', 'UNKNOWN'] } },
    NOW).some((p) => p.includes('UNKNOWN-mixed')));
check('validator: LIVE without verified/ttl/tested-leg refused',
  g.globalSourceRecordProblems(
    { ...clean(), state: 'LIVE', stateBasis: 'measured fixture' }, NOW)
    .filter((p) => p.includes('LIVE-')).length >= 2);
check('validator: VERIFIED by aggregator / unknown licence refused',
  g.globalSourceRecordProblems({ ...clean(),
    provider: { name: 'X', owner: 'Y',
      sourceKind: 'AGGREGATOR_SUPPLEMENTARY' },
    verification: { state: 'VERIFIED', verifiedAtMs: NOW,
      evidence: ['fixture'] } }, NOW)
    .some((p) => p.includes('VERIFIED-by-non-primary')));
check('validator: no existing ref + not candidate = parallel-registry risk',
  g.globalSourceRecordProblems(
    { ...clean(), existingRefs: {} }, NOW)
    .some((p) => p.includes('parallel-registry-risk'))
  && !g.globalSourceRecordProblems(
    { ...clean(), existingRefs: {}, discoveryCandidate: true }, NOW)
    .some((p) => p.includes('parallel-registry-risk')));
check('validator: secret-shaped URL, record carrying observation refused',
  g.globalSourceRecordProblems({ ...clean(),
    url: { homepage: 'https://example.org/?api_key=abc',
      docs: null, apiBase: null } }, NOW)
    .some((p) => p.includes('secret'))
  && g.globalSourceRecordProblems(
    { ...clean(), observedValue: 1 }, NOW)
    .some((p) => p.includes('record-carries-observation')));
check('registry validator: duplicate id / hookup ref twice refused',
  g.globalSourceRegistryProblems([hookupRec, hookupRec], NOW)
    .some((p) => p.startsWith('duplicate-id'))
  && g.globalSourceRegistryProblems([hookupRec,
    { ...clean(), id: 'hookup:other' }], NOW)
    .some((p) => p.includes('hookup-row-referenced-twice')));
check('counts derived by state/tier, liveClaims counted separately',
  (() => { const c = g.globalSourceCounts([hookupRec, provRec]);
    return c.total === 2 && c.liveClaims === 0
      && Object.values(c.byState).reduce((a, b) => a + b, 0) === 2; })());

/* --- architecture vs observations --- */
const obs = { sourceId: hookupRec.id, entityId: 'country:us',
  level: 'country', observedAtMs: NOW, fetchedAtMs: NOW,
  state: 'REFERENCE', valueRef: 'store:fixture-1' };
check('observation clean; architecture keys / live-unmeasured refused',
  g.observationProblems(obs, new Set([hookupRec.id])).length === 0
  && g.observationProblems({ ...obs, licence: 'CC0' })
    .some((p) => p.includes('carries-architecture'))
  && g.observationProblems({ ...obs, state: 'LIVE', valueRef: null })
    .some((p) => p.includes('live-without-measurement'))
  && g.observationProblems({ ...obs, sourceId: 'hookup:nope' },
    new Set([hookupRec.id]))
    .some((p) => p.includes('unknown-source')));

/* --- discovery pipeline + approval controls --- */
check('pipeline is the spec 10 steps in order, 1-9 prepare-only',
  g.DISCOVERY_STEPS.join(',') ===
  'discover,identify-owner,read-docs,check-licence,check-auth,'
  + 'check-cost,check-coverage,check-freshness,propose,owner-approval'
  && g.DISCOVERY_PIPELINE.slice(0, 9)
    .every((s) => s.prepareOnly && !s.ownerApprovalRequired)
  && g.DISCOVERY_PIPELINE[9].ownerApprovalRequired === true
  && g.POST_APPROVAL_STAGES.join(',') === 'integrate,test,monitor');
const cand = (patch = {}) => ({
  id: 'discovery:example', providerName: 'Example',
  completedSteps: [...g.DISCOVERY_STEPS.slice(0, 9)],
  access: 'KEYLESS', licenceName: 'CC0', costKnown: true,
  needsSignup: false, needsKey: false, paid: false,
  requiresId: false, requiresCaptchaWall: false, approval: null,
  autoSignup: false, autoKey: false, autoPay: false, ...patch,
});
check('discovery: incomplete steps -> IN_PIPELINE with next step owed',
  (() => { const v = g.evaluateDiscoveryCandidate(
    cand({ completedSteps: ['discover'] }));
    return v.state === 'IN_PIPELINE'
      && v.nextStep === 'identify-owner'; })());
check('discovery: complete research, no approval -> READY_FOR_OWNER_TAP',
  g.evaluateDiscoveryCandidate(cand()).state === 'READY_FOR_OWNER_TAP');
check('discovery: signup/key/paid each named as owner step',
  g.evaluateDiscoveryCandidate(cand({ needsSignup: true,
    needsKey: true, paid: true, paidTerms: '$1/mo exact fixture' }))
    .ownerStepRequired.join(',') ===
    'owner-tap-signup,owner-tap-key-paste-secure-box,owner-tap-paid-exact-terms');
check('discovery: unknown licence / paid-unknown-cost / ID / captcha block',
  g.evaluateDiscoveryCandidate(cand({ licenceName: 'UNKNOWN' }))
    .state === 'BLOCKED_NAMED_GAP'
  && g.evaluateDiscoveryCandidate(cand({ paid: true,
    costKnown: false, paidTerms: 'x' })).blockers
    .some((b) => b.includes('UNKNOWN-cost'))
  && g.evaluateDiscoveryCandidate(cand({ requiresId: true }))
    .blockers.some((b) => b.includes('id-required'))
  && g.evaluateDiscoveryCandidate(cand({ requiresCaptchaWall: true }))
    .blockers.some((b) => b.includes('captcha')));
check('discovery: auto flags not literal-false -> REJECTED_SHAPE',
  g.evaluateDiscoveryCandidate(cand({ autoSignup: true }))
    .state === 'REJECTED_SHAPE');
check('discovery: owner approval recorded -> APPROVED_TO_INTEGRATE',
  (() => { const v = g.evaluateDiscoveryCandidate(cand({
    approval: { approvedBy: 'OWNER', approvedAtMs: NOW,
      scope: 'keyless integrate + dated test' } }));
    return v.state === 'APPROVED_TO_INTEGRATE'
      && v.nextStep === 'integrate'; })());
check('post-approval gates: test is CONNECTION_TESTED never LIVE',
  /CONNECTION_TESTED/.test(g.POST_APPROVAL_GATES.test)
  && /never LIVE/.test(g.POST_APPROVAL_GATES.test)
  && /429/.test(g.POST_APPROVAL_GATES.test));

check('self-check clean; execution disabled',
  g.globalSourceHonestyViolations().length === 0
  && g.globalSourceCanExecute() === false
  && g.GLOBAL_SOURCE_CAN_EXECUTE === false,
  g.globalSourceHonestyViolations().join('; '));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

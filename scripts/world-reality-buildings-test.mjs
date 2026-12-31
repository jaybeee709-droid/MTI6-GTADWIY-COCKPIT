/* Lane B — world reality buildings/modes/streaming/Angel tests
 * (Dec 30, 2026, base c4fbd33). Plain node, no install, no
 * network: fetch tripwire; workforce-test-helpers loadBundled.
 * Counts parts=sum; NO_DATA/UNKNOWN never folded to 0. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

let fetches = 0;
globalThis.fetch = () => { fetches++; throw new Error('TRIPWIRE'); };
const { check, report } = makeChecks('world-reality-buildings');
const worktree = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const m = await loadBundled('src/world-reality-buildings.ts', 'world-reality-buildings');
const src = readFileSync(path.join(worktree, 'src/world-reality-buildings.ts'), 'utf8');

/* truth + census + naming */
check('validator clean', m.worldRealityProblems().length === 0,
  m.worldRealityProblems().join(';'));
check('canExecute false, renderer + Angel NOT_CONNECTED/RQ5, no parallel claim',
  m.WORLD_REALITY_CAN_EXECUTE === false
  && m.WORLD_REALITY_TRUTH.rendererWiring === 'NOT_CONNECTED'
  && m.WORLD_REALITY_TRUTH.angelActivation === 'NOT_CONNECTED_RQ5_GATED'
  && m.WORLD_REALITY_TRUTH.parallelInteriorClaim === false
  && m.WORLD_REALITY_TRUTH.simulatedPresentedAsReal === false);
const c = m.worldRealityCensus();
check('census 5 subsystems / 3 engines / 12 fields / 3 classes / 3 pipeline states / 4 modes',
  c.subsystems === 5 && c.engines === 3 && c.buildingFields === 12
  && c.interiorClasses === 3 && c.pipelineStates === 3 && c.modes === 4,
  JSON.stringify(c));
check('census 6 truth tags / 5 quality tiers / 5 distance bands / 7 angels x2 assignments',
  c.truthTags === 6 && c.qualityTiers === 5 && c.distanceBands === 5
  && c.angels === 7 && c.angelAssignments === 14 && c.verticalBands === 4
  && c.qaKinds === 5 && c.streamZones === 4, JSON.stringify(c));
check('subsystem + engine names exact, engines ride subsystems',
  m.WORLD_REALITY_SUBSYSTEMS.map((s) => s.name).join('|')
    === 'Building Entity Registry|Interior Truth Pipeline|Mode Separation & Truth Tagging|Predictive Area Streaming|Angel Security & QA Oversight'
  && m.WORLD_REALITY_ENGINES.map((e) => e.name).join('|')
    === 'Reality Classification Engine|Predictive Streaming Engine|Pre-Render Validation Engine'
  && m.WORLD_REALITY_ENGINES.every((e) =>
    m.WORLD_REALITY_SUBSYSTEMS.some((s) => s.id === e.subsystemId))
  && m.WORLD_REALITY_SUBSYSTEMS.every((s) => s.status === 'NOT_CONNECTED' && s.cites));

/* building entity: 12 fields, NO_DATA honest */
check('12 field names exact + unique',
  m.BUILDING_FIELD_NAMES.join(',')
    === 'id,name,category,address,coordinates,footprint,levels,heightM,yearBuilt,operator,openingHours,accessibility'
  && new Set(m.BUILDING_FIELD_NAMES).size === 12);
const empty = m.emptyBuilding('b-1', '2026-12-30');
const comp = m.buildingCompleteness(empty);
check('empty building 1 known + 11 NO_DATA = 12, parts=sum',
  comp.total === 12 && comp.known === 1 && comp.noData === 11
  && comp.known + comp.noData === comp.total
  && comp.noDataFields.length === 11);
check('NO_DATA fields are null/null/null, never 0 or ""',
  m.BUILDING_FIELD_NAMES.filter((f) => f !== 'id').every((f) =>
    empty[f].state === 'NO_DATA' && empty[f].value === null
    && empty[f].source === null && empty[f].observedAt === null));
check('NO_DATA label said out loud with not-zero wording',
  m.buildingFieldLabel(empty, 'heightM').includes('NO_DATA')
  && m.buildingFieldLabel(empty, 'heightM').includes('not zero'));
const full = {
  ...empty,
  name: m.knownField('Central Library', 'osm', '2026-12-30'),
  category: m.knownField('civic', 'osm', '2026-12-30'),
  coordinates: m.knownField({ lat: 40.75, lon: -73.98 }, 'osm', '2026-12-30'),
  levels: m.knownField(4, 'overture', '2026-12-30'),
};
check('known fields need value+source+date; completeness updates',
  m.buildingFieldProblems(full).length === 0
  && m.buildingCompleteness(full).known === 5
  && m.buildingFieldLabel(full, 'name').includes('Central Library (osm, 2026-12-30)'));
check('invented known 0 / "" / sourceless / bad coords flagged',
  m.buildingFieldProblems({ ...empty, heightM: m.knownField(0, 'guess', '2026-12-30') })
    .some((p) => p.includes('known-empty-or-zero'))
  && m.buildingFieldProblems({ ...empty, name: m.knownField('', 'guess', '2026-12-30') })
    .some((p) => p.includes('known-empty-or-zero'))
  && m.buildingFieldProblems({ ...empty, name: { value: 'X', state: 'KNOWN', source: null, observedAt: null } })
    .length === 2
  && m.buildingFieldProblems({ ...empty, coordinates: m.knownField({ lat: 999, lon: 0 }, 'osm', '2026-12-30') })
    .some((p) => p.includes('out-of-range'))
  && m.buildingFieldProblems({ ...empty, name: { value: 'X', state: 'NO_DATA', source: null, observedAt: null } })
    .some((p) => p.includes('no-data-carrying-value')));

/* interior classes mapped, no parallel claim, refusals */
check('class mapping VERIFIED->REAL_PUBLIC, RECONSTRUCTED/FICTIONAL->BOT_BUILT',
  m.INTERIOR_CLASS_PIPELINE.VERIFIED === 'REAL_PUBLIC'
  && m.INTERIOR_CLASS_PIPELINE.RECONSTRUCTED === 'BOT_BUILT'
  && m.INTERIOR_CLASS_PIPELINE.FICTIONAL === 'BOT_BUILT');
const verified = m.classifyInterior({
  requestedClass: 'VERIFIED', sensitivity: 'PUBLIC', hasVerifiedSource: true,
});
check('verified public + evidence = REAL_PUBLIC showAsReal, pipeline label verbatim',
  verified.pipelineState === 'REAL_PUBLIC' && verified.showAsReal === true
  && verified.label.includes('REAL public interior'));
check('verified without evidence refused NO_DATA, never downgraded silently',
  m.classifyInterior({ requestedClass: 'VERIFIED', sensitivity: 'PUBLIC' }).refused === true
  && m.classifyInterior({ requestedClass: 'VERIFIED', sensitivity: 'PUBLIC' }).pipelineState === 'NO_DATA'
  && m.classifyInterior({ requestedClass: 'VERIFIED', sensitivity: 'PUBLIC' }).showAsReal === false);
check('reconstructed needs footprint; with footprint = BOT_BUILT simulated',
  m.classifyInterior({ requestedClass: 'RECONSTRUCTED', sensitivity: 'PUBLIC' }).pipelineState === 'NO_DATA'
  && m.classifyInterior({ requestedClass: 'RECONSTRUCTED', sensitivity: 'PUBLIC', hasFootprint: true }).pipelineState === 'BOT_BUILT'
  && m.classifyInterior({ requestedClass: 'RECONSTRUCTED', sensitivity: 'PUBLIC', hasFootprint: true }).showAsReal === false);
check('fictional place + fictional-on-real-public = BOT_BUILT labelled, never real',
  m.classifyInterior({ requestedClass: 'FICTIONAL', sensitivity: 'PUBLIC', fictionalPlace: true }).pipelineState === 'BOT_BUILT'
  && m.classifyInterior({ requestedClass: 'FICTIONAL', sensitivity: 'PUBLIC' }).reason.includes('never presented as its real inside'));
check('private residence: verified fetched refused; fictional w/o footprint NO_DATA; generic w/ footprint BOT_BUILT not-this-home',
  m.classifyInterior({ requestedClass: 'VERIFIED', sensitivity: 'PRIVATE_RESIDENCE', hasVerifiedSource: true }).refused === true
  && m.classifyInterior({ requestedClass: 'FICTIONAL', sensitivity: 'PRIVATE_RESIDENCE' }).pipelineState === 'NO_DATA'
  && m.classifyInterior({ requestedClass: 'RECONSTRUCTED', sensitivity: 'PRIVATE_RESIDENCE', hasFootprint: true }).reason.includes('NOT this home'));
check('private owner-provided exception labelled owner-provided, not fetched',
  m.classifyInterior({
    requestedClass: 'VERIFIED', sensitivity: 'PRIVATE_RESIDENCE',
    hasVerifiedSource: true, ownerProvided: true,
  }).label.includes('OWNER-PROVIDED'));
check('restricted invented-as-fact refused every class; fictional place exempt',
  ['VERIFIED', 'RECONSTRUCTED', 'FICTIONAL'].every((requestedClass) =>
    m.classifyInterior({
      requestedClass, sensitivity: 'RESTRICTED',
      hasVerifiedSource: true, hasFootprint: true,
    }).pipelineState === 'NO_DATA')
  && m.classifyInterior({
    requestedClass: 'FICTIONAL', sensitivity: 'RESTRICTED', fictionalPlace: true,
  }).pipelineState === 'BOT_BUILT');
const fp = { widthM: 20, depthM: 15, levels: 3, source: 'osm', attribution: 'OSM contributors' };
check('pipeline delegation agrees: footprint BOT_BUILT, none NO_DATA',
  m.pipelineDecisionFor('building', fp) === 'BOT_BUILT'
  && m.pipelineDecisionFor('building', null) === 'NO_DATA');

/* mode separation + truth tagging */
check('4 modes labelled, only LIVE_EARTH allows live claims, DRONE is viewpoint',
  m.WORLD_MODES.map((x) => x.mode).join(',') === 'LIVE_EARTH,FREE_ROAM,STORY,DRONE'
  && m.WORLD_MODES.filter((x) => x.liveClaimsAllowed).map((x) => x.mode).join() === 'LIVE_EARTH'
  && m.worldModeDef('DRONE').purpose.includes('never upgrades a tag')
  && m.WORLD_MODES.every((x) => x.label.length > 10 && x.bands.length >= 2));
check('simulated/fictional/NO_DATA/UNKNOWN as REAL or LIVE refused in ALL modes',
  m.WORLD_MODES.every(({ mode }) =>
    ['SIMULATED', 'FICTIONAL', 'NO_DATA', 'UNKNOWN'].every((truthTag) =>
      !m.presentationGuard({ mode, truthTag, claim: 'REAL' }).allowed
      && !m.presentationGuard({ mode, truthTag, claim: 'LIVE' }).allowed)));
check('LIVE only LIVE_EARTH + REAL_VERIFIED; record is dated not live; STORY no real claims',
  m.presentationGuard({ mode: 'LIVE_EARTH', truthTag: 'REAL_VERIFIED', claim: 'LIVE' }).allowed === true
  && m.presentationGuard({ mode: 'FREE_ROAM', truthTag: 'REAL_VERIFIED', claim: 'LIVE' }).allowed === false
  && m.presentationGuard({ mode: 'DRONE', truthTag: 'REAL_VERIFIED', claim: 'LIVE' }).allowed === false
  && m.presentationGuard({ mode: 'LIVE_EARTH', truthTag: 'REAL_PUBLIC_RECORD', claim: 'LIVE' }).allowed === false
  && m.presentationGuard({ mode: 'STORY', truthTag: 'REAL_PUBLIC_RECORD', claim: 'REAL' }).allowed === false
  && m.presentationGuard({ mode: 'FREE_ROAM', truthTag: 'SIMULATED', claim: 'SIMULATED' }).allowed === true);
check('required label carries mode + truth tag together',
  m.presentationGuard({ mode: 'FREE_ROAM', truthTag: 'SIMULATED', claim: 'SIMULATED' })
    .requiredLabel.includes('FREE ROAM')
  && m.presentationGuard({ mode: 'FREE_ROAM', truthTag: 'SIMULATED', claim: 'SIMULATED' })
    .requiredLabel.includes('SIMULATED'));
check('interior decision -> truth tag one vocabulary',
  m.truthTagForInterior(verified) === 'REAL_VERIFIED'
  && m.truthTagForInterior(m.classifyInterior({ requestedClass: 'FICTIONAL', sensitivity: 'PUBLIC', fictionalPlace: true })) === 'FICTIONAL'
  && m.truthTagForInterior(m.classifyInterior({ requestedClass: 'RECONSTRUCTED', sensitivity: 'PUBLIC', hasFootprint: true })) === 'SIMULATED'
  && m.truthTagForInterior(m.classifyInterior({ requestedClass: 'VERIFIED', sensitivity: 'PUBLIC' })) === 'NO_DATA');

/* streaming: predictive heading */
const east = m.predictHeading([
  { x: 0, y: 0, atMs: 0 }, { x: 150, y: 0, atMs: 10000 }, { x: 300, y: 0, atMs: 20000 },
]);
check('predictive heading east 15m/s, predicted cell ahead, high confidence',
  east.known === true && east.heading.dx === 1 && east.speedMps === 15
  && east.predictedCellOffset.dx > 0 && east.predictedCellOffset.dy === 0
  && east.confidence >= 0.9, JSON.stringify(east));
const turn = m.predictHeading([
  { x: 0, y: 0, atMs: 0 }, { x: 50, y: 0, atMs: 10000 }, { x: 50, y: 50, atMs: 20000 },
]);
check('turn lowers confidence vs straight; unknown heading never guessed',
  turn.confidence < east.confidence
  && m.predictHeading([]).known === false
  && m.predictHeading([{ x: 0, y: 0, atMs: 0 }]).heading === null
  && m.predictHeading([{ x: 0, y: 0, atMs: 0 }, { x: 0, y: 0, atMs: 10000 }]).known === false);
check('heading priority: ahead > side > behind; unknown = all equal 0',
  m.headingPriorityWeight(east, 1, 0) > m.headingPriorityWeight(east, 0, 1)
  && m.headingPriorityWeight(east, 0, 1) > m.headingPriorityWeight(east, -1, 0)
  && m.headingPriorityWeight(m.predictHeading([]), 1, 0) === 0);

/* streaming: speed-aware radius */
check('radius base 250m still, grows with speed, capped, monotone',
  m.speedAwareRadius(0).fullRadiusM === 250
  && m.speedAwareRadius(1.4).fullRadiusM === 292
  && m.speedAwareRadius(10).fullRadiusM === 550
  && m.speedAwareRadius(100).fullRadiusM === m.STREAM_MAX_FULL_RADIUS_M
  && m.speedAwareRadius(10).prefetchRadiusM > m.speedAwareRadius(10).fullRadiusM
  && m.speedAwareRadius(10).summaryRadiusM > m.speedAwareRadius(10).prefetchRadiusM);
check('unknown speed = named base assumption never 0/max; save-data halves reach',
  m.speedAwareRadius(null).fullRadiusM === 250
  && m.speedAwareRadius(null).assumedBase === true
  && m.speedAwareRadius(null).speedMps === null
  && m.speedAwareRadius(10, true).prefetchRadiusM
    === m.speedAwareRadius(10).prefetchRadiusM / 2);

/* streaming: interior-on-demand */
const botBuilt = m.classifyInterior({
  requestedClass: 'RECONSTRUCTED', sensitivity: 'PUBLIC', hasFootprint: true,
});
const noData = m.classifyInterior({ requestedClass: 'VERIFIED', sensitivity: 'PUBLIC' });
check('interior on demand: selected/inside LOAD_NOW, near PREFETCH_SHELL, far HOLD, left EVICT',
  m.interiorOnDemand({ decision: botBuilt, distanceM: 5000, selected: true }).action === 'LOAD_NOW'
  && m.interiorOnDemand({ decision: botBuilt, distanceM: 0, inside: true }).action === 'LOAD_NOW'
  && m.interiorOnDemand({ decision: botBuilt, distanceM: 30 }).action === 'PREFETCH_SHELL'
  && m.interiorOnDemand({ decision: botBuilt, distanceM: 200 }).action === 'HOLD'
  && m.interiorOnDemand({ decision: botBuilt, distanceM: 900, loaded: true }).action === 'EVICT');
check('interior NO_DATA refused load even selected; unknown distance holds',
  m.interiorOnDemand({ decision: noData, distanceM: 0, selected: true }).action === 'REFUSED_NO_DATA'
  && m.interiorOnDemand({ decision: botBuilt, distanceM: null }).action === 'HOLD');

/* streaming: quality tiers + distance table */
check('distance table monotone Q_FULL..Q_LABEL_ONLY riding existing zones',
  m.DISTANCE_TABLE.map((b) => b.quality).join(',')
    === 'Q_FULL,Q_HIGH,Q_MEDIUM,Q_SUMMARY,Q_LABEL_ONLY'
  && m.DISTANCE_TABLE.map((b) => b.zone).join(',')
    === 'CURRENT,NEIGHBOR,NEIGHBOR,FAR,UNLOADED'
  && m.DISTANCE_TABLE[0].maxDistanceM === 250
  && m.DISTANCE_TABLE[2].maxDistanceM === 3000);
check('qualityForDistance boundaries + unknown = label only',
  m.qualityForDistance(0).quality === 'Q_FULL'
  && m.qualityForDistance(250).quality === 'Q_FULL'
  && m.qualityForDistance(251).quality === 'Q_HIGH'
  && m.qualityForDistance(3000).quality === 'Q_MEDIUM'
  && m.qualityForDistance(20000).quality === 'Q_LABEL_ONLY'
  && m.qualityForDistance(null).quality === 'Q_LABEL_ONLY'
  && m.STREAM_QUALITY_TIERS.every((q) => q.label && q.geometry && q.interior));

/* Angel security+QA: PRE-RENDER then monitor, RQ5, never invent */
const assignments = m.planAngelAssignments();
check('14 assignments = 7 angels x PRE_RENDER+MONITOR, all NOT_CONNECTED/RQ5/no-execute',
  assignments.length === 14
  && assignments.filter((a) => a.phase === 'PRE_RENDER').length === 7
  && assignments.filter((a) => a.phase === 'MONITOR').length === 7
  && assignments.every((a) => a.state === 'NOT_CONNECTED'
    && a.activationGate === 'OWNER_RULING_RQ5' && a.canExecute === false));
check('every Angel has security duty + QA kinds from existing vocabulary',
  assignments.every((a) => a.securityDuty.length > 20 && a.qaKinds.length > 0)
  && new Set(assignments.map((a) => a.angelName)).size === 7
  && assignments.find((a) => a.angelId === 'angel-raphael')
    .securityDuty.includes('Privacy holds')
  && assignments.find((a) => a.angelId === 'angel-sariel')
    .securityDuty.includes('never invents'));
check('never-invent law covers fields/interiors/passes/connections/upgrades/activation',
  m.ANGEL_NEVER_INVENT.length === 6
  && m.ANGEL_NEVER_INVENT.every((s) => s.startsWith('never')));
const blocked = m.preRenderValidate({
  entityId: 'b-1', mode: 'FREE_ROAM', truthTag: 'SIMULATED', claim: 'REAL',
  interior: botBuilt, building: full, selectable: true,
});
const allowed = m.preRenderValidate({
  entityId: 'b-1', mode: 'FREE_ROAM', truthTag: 'SIMULATED', claim: 'SIMULATED',
  interior: botBuilt, building: full, selectable: true,
});
check('PRE-RENDER blocks simulated-as-real (monitor denied), allows labelled simulated',
  blocked.verdict === 'BLOCK_RENDER' && blocked.monitorAllowed === false
  && blocked.blockers.length >= 1
  && allowed.verdict === 'ALLOW_RENDER' && allowed.monitorAllowed === true
  && allowed.state === 'NOT_CONNECTED');
check('PRE-RENDER blocks refused interior claimed, dishonest fields, missing selectable',
  m.preRenderValidate({
    entityId: 'x', mode: 'LIVE_EARTH', truthTag: 'NO_DATA', claim: 'REAL', interior: noData,
  }).verdict === 'BLOCK_RENDER'
  && m.preRenderValidate({
    entityId: 'x', mode: 'FREE_ROAM', truthTag: 'SIMULATED', claim: 'SIMULATED',
    building: { ...empty, heightM: m.knownField(0, 'guess', '2026-12-30') },
  }).blockers.some((b) => b.includes('heightM'))
  && m.preRenderValidate({
    entityId: 'x', mode: 'FREE_ROAM', truthTag: 'SIMULATED', claim: 'SIMULATED',
    selectable: false,
  }).blockers.some((b) => b.includes('selectable')));

/* every-entity selectable contract + connections */
const sel = m.selectableForBuilding(full, 'FREE_ROAM', botBuilt);
check('selectable building: 12 summary lines, truth tag, ENTER in roam, a11y + tap target',
  sel.kind === 'BUILDING' && sel.summary.length === 12
  && sel.truthTag === 'SIMULATED' && sel.actions.includes('ENTER')
  && sel.actions.includes('CONNECTIONS') && sel.inertReason === null
  && sel.accessibilityLabel.includes('SIMULATED')
  && sel.minTapTargetPx >= 48 && sel.band === 'ground');
const selLive = m.selectableForBuilding(full, 'LIVE_EARTH', botBuilt);
const selNoData = m.selectableForBuilding(empty, 'FREE_ROAM', noData);
check('selectable inert explained: LIVE_EARTH inspect-only, NO_DATA nothing to enter',
  !selLive.actions.includes('ENTER') && selLive.inertReason.includes('inspect')
  && !selNoData.actions.includes('ENTER')
  && selNoData.inertReason.includes('NO_DATA')
  && selNoData.label.includes('name NO_DATA')
  && selNoData.summary.filter((s) => s.includes('NO_DATA')).length === 11);
const cov = m.selectableCoverage(['b-1', 'b-2', 'b-3'], [sel, sel, selNoData]);
check('selectable coverage names missing + duplicates, parts counted',
  cov.total === 3 && cov.covered === 1
  && cov.missing.join() === 'b-2,b-3' && cov.duplicates.join() === 'b-1'
  && m.selectableCoverage(['b-1'], [sel]).missing.length === 0);
const conns = m.buildingConnections(full, botBuilt);
check('connections list: layer/modes/interior asserted, operator/street candidate NO_DATA',
  conns.length === 6
  && conns.filter((x) => x.state === 'ASSERTED').length === 4
  && conns.filter((x) => x.state === 'CANDIDATE_NO_DATA').length === 2
  && conns.find((x) => x.kind === 'HAS_INTERIOR').truthTag === 'SIMULATED'
  && conns.find((x) => x.kind === 'RIDES_LAYER').toId === 'ground-buildings'
  && conns.every((x) => x.state === 'ASSERTED' ? !!x.evidence : x.evidence === null));
const withOperator = {
  ...full,
  operator: m.knownField('City Library System', 'osm', '2026-12-30'),
  address: m.knownField('5th Ave', 'osm', '2026-12-30'),
};
check('recorded operator/address connections assert with evidence; none invented',
  m.buildingConnections(withOperator, botBuilt)
    .filter((x) => x.state === 'ASSERTED').length === 6
  && m.connection('a', 'b', 'LOCATED_IN', 'UNKNOWN', null).state === 'CANDIDATE_NO_DATA'
  && m.connection('a', 'b', 'LOCATED_IN', 'REAL_PUBLIC_RECORD', 'osm 2026-12-30').state === 'ASSERTED');

/* source contracts: cites + reuses existing, no parallel systems */
check('source cites + imports interiors/angel-qa/vertical, delegates decideInterior',
  src.includes("from './interiors-realism-pipeline.ts'")
  && src.includes("from './angel-qa-streaming.ts'")
  && src.includes("from './vertical-world-layers.ts'")
  && src.includes('decideInterior(')
  && src.includes('ANGEL_QA_BEATS')
  && src.includes('angel-security.ts'));
check('no fetch/storage/random/secrets in source; no network used',
  !src.includes('fetch(') && !src.includes('localStorage')
  && !src.includes('indexedDB') && !src.includes('Math.random')
  && fetches === 0);

finish(report());

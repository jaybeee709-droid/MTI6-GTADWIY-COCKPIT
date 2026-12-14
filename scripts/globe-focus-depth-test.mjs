// Globe recorded-focus + Meaning Stars relationship depth
// (Lane W2-5, 2026-12-14): focus recording with provenance,
// UNMEASURED evidence reads NO_DATA never zero, stale evidence
// labelled, bounded history, recorded constellation overlaps /
// memberships / relationship lines, freshness-history display.
// Honest states only: no invented place/pin/route/feed, red
// CONFIRMED+ACTIVE only, green sourced recorded only.
// Run from repo root: node scripts/globe-focus-depth-test.mjs
import { readFileSync } from 'node:fs';
import { makeChecks, loadBundled, finish } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Globe focus + Meaning Stars relationships');
const f = await loadBundled(
  'packages/knowledge-data/src/globe-focus.ts', 'globe-focus');
const d = await loadBundled(
  'packages/knowledge-data/src/meaning-stars-depth.ts', 'ms-relationships');
const ms = await loadBundled(
  'packages/knowledge-data/src/meaning-stars.ts', 'ms-relationships-base');
const now = new Date('2026-12-14T12:00:00Z');
const iso = (h) => new Date(now.getTime() - h * 3_600_000).toISOString();

check('contract integrity clean', f.globeFocusContractViolations().length === 0);
check('relationship integrity clean',
  d.meaningStarsRelationshipViolations().length === 0);

const unmeasured = f.recordGlobeFocus({
  id: 'p1', label: 'Fordham', lat: 40.862, lon: -73.897,
  sourceKind: 'OWNER_SET', provenance: 'owner recorded on mobile',
  recordedAt: iso(0),
}).record;
check('valid owner-set focus records', unmeasured !== null);
const exUn = f.exploreFromRecordedFocus(unmeasured, now);
check('unmeasured traffic/business read NO_DATA with UNMEASURED basis',
  exUn.modes.find((m) => m.id === 'traffic').state === 'NO_DATA'
  && exUn.modes.find((m) => m.id === 'traffic').basis.includes('UNMEASURED')
  && exUn.modes.find((m) => m.id === 'business').state === 'NO_DATA');
check('unmeasured transit route NOT_CONNECTED, no stops claimed',
  exUn.routes.find((r) => r.id === 'transit').state === 'NOT_CONNECTED');
check('pics stays NOT_CONNECTED, live-cam unmeasured NOT_CONNECTED',
  exUn.modes.find((m) => m.id === 'pics').state === 'NOT_CONNECTED'
  && exUn.modes.find((m) => m.id === 'live-cam').state === 'NOT_CONNECTED');
check('focus line carries provenance + coordinates',
  exUn.focusLine.includes('owner recorded on mobile')
  && exUn.focusLine.includes('40.86200'));

const measured = f.recordGlobeFocus({
  id: 'p2', label: 'Fordham', lat: 40.862, lon: -73.897, level: 'City', zoom: 13,
  sourceKind: 'MARKER_PICK', provenance: 'marker pick on Globe',
  recordedAt: iso(0),
  evidence: {
    nearbyStopCount: 4, nearbyPoiCount: 0, cameraCount: 2, measuredAt: iso(0),
  },
}).record;
const exMe = f.exploreFromRecordedFocus(measured, now);
check('measured evidence reads RECORDED / measured-zero NO_DATA',
  exMe.modes.find((m) => m.id === 'traffic').state === 'RECORDED'
  && exMe.modes.find((m) => m.id === 'business').state === 'NO_DATA'
  && exMe.modes.find((m) => m.id === 'live-cam').state === 'RECORDED'
  && exMe.routes.find((r) => r.id === 'transit').state === 'RECORDED_STOPS_ONLY');

const stale = f.recordGlobeFocus({
  id: 'p3', label: 'Old Focus', lat: 40.8, lon: -73.9, level: 'City', zoom: 12,
  sourceKind: 'MAP_TAP', provenance: 'map tap',
  recordedAt: iso(72),
  evidence: {
    nearbyStopCount: 3, nearbyPoiCount: 5, cameraCount: null,
    measuredAt: iso(72),
  },
}).record;
const exStale = f.exploreFromRecordedFocus(stale, now);
check('stale evidence labelled STALE in basis + freshness',
  exStale.freshness === 'STALE'
  && exStale.modes.find((m) => m.id === 'traffic').basis.includes('STALE'));

check('null island + half coordinates + blank provenance refused',
  f.recordGlobeFocus({
    id: 'x', label: 'Nowhere', lat: 0, lon: 0, sourceKind: 'OWNER_SET',
    provenance: 'test', recordedAt: iso(0),
  }).record === null
  && f.recordGlobeFocus({
    id: 'x', label: 'Half', lat: 40, sourceKind: 'OWNER_SET',
    provenance: 'test', recordedAt: iso(0),
  }).record === null
  && f.recordGlobeFocus({
    id: 'x', label: 'NoProv', sourceKind: 'OWNER_SET',
    provenance: ' ', recordedAt: iso(0),
  }).record === null);
check('counts without measuredAt refused',
  f.recordGlobeFocus({
    id: 'x', label: 'Counts', sourceKind: 'OWNER_SET', provenance: 'test',
    recordedAt: iso(0), evidence: { nearbyStopCount: 2 },
  }).record === null);
check('no focus = NO_FOCUS_RECORDED everywhere',
  f.exploreFromRecordedFocus(null, now).modes
    .every((m) => m.state === 'NO_FOCUS_RECORDED'));

let history = [];
for (let i = 0; i < 15; i += 1) {
  history = f.appendFocusHistory(history, f.recordGlobeFocus({
    id: `h${i}`, label: `Place ${i}`, sourceKind: 'OWNER_SET',
    provenance: 'owner recorded', recordedAt: iso(i),
  }).record);
}
check('history bounded at cap, newest first, deduped',
  history.length === f.FOCUS_HISTORY_CAP && history[0].id === 'h14'
  && f.appendFocusHistory(history, history[0])[0].id === 'h14'
  && f.appendFocusHistory(history, history[0]).length === f.FOCUS_HISTORY_CAP);
check('history summary honest empty + recorded lines',
  f.focusHistorySummary([], now).note.includes('NO_DATA')
  && f.focusHistorySummary(history, now).recordedCount === f.FOCUS_HISTORY_CAP);
check('future timestamp freshness UNKNOWN, never fresh',
  f.focusFreshness('2999-01-01T00:00:00Z', now).freshness === 'UNKNOWN');

/* ---- Meaning Stars relationships ---- */
const group = (id, hub, members) => ({
  id, label: id, relation: 'recorded-relation',
  provenance: 'recorded store grouping', starIds: [hub, ...members],
});
const { constellations, rejected } = d.recordedConstellationsFromGroups([
  group('c1', 'ethereum', ['aave', 'uniswap']),
  group('c2', 'aave', ['lido', 'curve']),
  { id: 'bad', label: 'bad', relation: 'r', provenance: '', starIds: ['x', 'y', 'z'] },
]);
check('recorded constellations built, unprovenanced rejected',
  constellations.length === 2 && rejected.length === 1);
const overlaps = d.constellationOverlaps(constellations);
check('shared recorded member is an overlap, no colour inferred',
  overlaps.length === 1 && overlaps[0].sharedStarIds.includes('aave')
  && overlaps[0].line.includes('no combined meaning'));
const memberships = d.starMemberships(constellations);
check('memberships counted from recorded groups only',
  memberships.find((m) => m.starId === 'aave').constellationIds.length === 2
  && memberships.find((m) => m.starId === 'aave').asHub.includes('c2'));
const ev = (patch) => ({
  id: 'e1', starId: 'ethereum', meaning: 'intelligence', twinkle: 'double',
  priority: 'NOTED', category: 'research', status: 'recorded',
  source: 'recorded store', timestamp: '2026-12-14T10:00:00Z',
  foundBy: 'JUDAH', ...patch,
});
const states = [ms.resolveMeaningStar('ethereum', [ev({})], 'research')];
const rel = d.starRelationshipLines('ethereum', constellations, states);
check('relationship lines name relation, provenance, UNKNOWN members',
  rel.state === 'RECORDED' && rel.lines[0].includes('recorded-relation')
  && rel.lines[0].includes('recorded store grouping')
  && rel.lines[0].includes('UNKNOWN — no recorded state'));
check('no membership reads NO_DATA, example shape contributes nothing',
  d.starRelationshipLines('nope', constellations, states).state === 'NO_DATA'
  && d.starRelationshipLines('ethereum',
    [ms.MEANING_STAR_CONSTELLATION_EXAMPLE], states).state === 'NO_DATA');
const display = d.starHistoryDisplayLine(states[0], [ev({}),
  ev({ id: 'bad', meaning: 'alert' })], now);
check('history display: freshness + rejected named, never merged',
  display.freshness === 'RECORDED_TODAY'
  && display.line.includes('1 valid recorded event')
  && display.line.includes('rejected'));
check('empty history display UNKNOWN, never zero',
  d.starHistoryDisplayLine(
    ms.resolveMeaningStar('ghost', [], 'research'), [], now,
  ).line.includes('UNKNOWN'));

/* ---- wiring pins ---- */
const core = readFileSync('src/worlds/WorldGlobe-core.tsx', 'utf8');
const panel = readFileSync('src/worlds/GlobeLivingDepth.tsx', 'utf8');
const store = readFileSync('src/globe-focus-store.ts', 'utf8');
const mobileGlobe = readFileSync('mobile/src/components/WorldGlobeXPanel.tsx', 'utf8');
const mobileStars = readFileSync('mobile/src/components/MeaningStarsPanel.tsx', 'utf8');
check('web records focus + Explore answers from record + history persists',
  core.includes('recordGlobeFocus') && core.includes('exploreFromRecordedFocus')
  && core.includes('saveFocusRecord') && store.includes('mti6-globe-focus-v1')
  && panel.includes('recordedFocusLines'));
check('mobile focus seam + relationship chain fed recorded label',
  mobileGlobe.includes('exploreFromRecordedFocus')
  && mobileGlobe.includes('recordGlobeFocus')
  && mobileGlobe.includes('relationshipChain(focusRecord'));
check('mobile Meaning Stars compound query + relationship depth',
  mobileStars.includes('parseStarQuery')
  && mobileStars.includes('constellationOverlaps')
  && mobileStars.includes('summarizeStarUniverse'));

finish(report);

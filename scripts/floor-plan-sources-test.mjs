// Floor-plan sources: real public first, bots labelled, privacy lawful.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('floor-plan-sources');
const m = await loadBundled('src/floor-plan-sources.ts', 'floor-plan-sources');
const panel = readFileSync(path.join(WORKTREE, 'src/worlds/EnterableBuildingPanel.tsx'), 'utf8');

check('registry lawful: no private embed, listings refused, bot simulated, reconciled',
  m.floorPlanSourceViolations().length === 0
  && m.FLOOR_PLAN_CAN_EXECUTE === false
  && m.FLOOR_PLAN_SOURCES.length >= 9
  && m.FLOOR_PLAN_SOURCES.every(s => s.attribution && s.licence));
check('privacy by type: house/trailer private, venue/business semi, building public',
  m.privacyForType('house') === 'PRIVATE_HOME'
  && m.privacyForType('trailer') === 'PRIVATE_HOME'
  && m.privacyForType('venue') === 'SEMI_PUBLIC_VENUE'
  && m.privacyForType('building') === 'PUBLIC_PLACE');

const osmPlan = {
  sourceId: 'osm-indoor', fetchedAt: '2026-12-26',
  attribution: '© OpenStreetMap contributors (ODbL)', roomCount: 12,
};
check('verified public plan (OSM indoor) resolves REAL_PUBLIC with credit+date',
  (() => {
    const d = m.resolveFloorPlan({ type: 'building', plan: osmPlan });
    return d.resolution === 'REAL_PUBLIC' && d.showAsReal
      && d.label.includes('REAL public floor plan')
      && d.label.includes('OpenStreetMap') && d.label.includes('2026-12-26');
  })());
check('no plan on record -> bots generate, labelled SIMULATED, never real',
  (() => {
    const d = m.resolveFloorPlan({ type: 'building' });
    return d.resolution === 'BOT_GENERATED' && !d.showAsReal
      && d.label.includes('SIMULATED') && d.label.includes('BOT-GENERATED');
  })());
check('PRIVACY: private home never REAL_PUBLIC, even with a plan offered',
  (() => {
    const d = m.resolveFloorPlan({ type: 'house', plan: osmPlan });
    const t = m.resolveFloorPlan({ type: 'trailer', plan: osmPlan });
    return d.resolution === 'BOT_GENERATED' && !d.showAsReal
      && d.reason.includes('privacy') && t.resolution === 'BOT_GENERATED';
  })());
check('owner-provided own plan is the only private-home real path',
  (() => {
    const d = m.resolveFloorPlan({
      type: 'house',
      plan: { sourceId: 'private-home', fetchedAt: '2026-12-26', attribution: 'Daniel', roomCount: 5, ownerProvided: true },
    });
    return d.resolution === 'OWNER_PROVIDED' && d.showAsReal;
  })());
check('listing plan refused; venue link-only; unknown/incomplete not shown real',
  m.resolveFloorPlan({ type: 'business', plan: { ...osmPlan, sourceId: 'listing-plans' } }).resolution === 'BOT_GENERATED'
  && m.resolveFloorPlan({ type: 'venue', plan: { ...osmPlan, sourceId: 'venue-official' } }).reason.includes('link-only')
  && m.resolveFloorPlan({ type: 'building', plan: { ...osmPlan, sourceId: 'nope' } }).resolution === 'BOT_GENERATED'
  && m.resolveFloorPlan({ type: 'building', plan: { ...osmPlan, attribution: '' } }).resolution === 'BOT_GENERATED'
  && m.resolveFloorPlan({ type: 'building', plan: { ...osmPlan, roomCount: 0 } }).resolution === 'BOT_GENERATED'
  && m.resolveFloorPlan({ type: 'building', plan: { ...osmPlan, fetchedAt: 'soon' } }).resolution === 'BOT_GENERATED');

check('OSM indoor planner builds a bounded Overpass query, sends nothing',
  m.overpassIndoorQuery(40.7, -74, 250).includes('"indoor"')
  && m.overpassIndoorQuery(40.7, -74, 99999).includes('around:1000'));
check('OSM parser: public rooms kept, private/residential dropped hard',
  (() => {
    const rooms = m.parseOsmIndoor({ elements: [
      { type: 'way', id: 1, center: { lat: 40.7, lon: -74 }, tags: { indoor: 'room', name: 'Hall A', level: '1', building: 'public' } },
      { type: 'way', id: 2, center: { lat: 40.7, lon: -74 }, tags: { indoor: 'room', name: 'Secret', access: 'private' } },
      { type: 'way', id: 3, center: { lat: 40.7, lon: -74 }, tags: { indoor: 'room', name: 'Flat', building: 'apartments' } },
      { type: 'node', id: 4, lat: 40.7, lon: -74, tags: { indoor: 'corridor', level: '0' } },
      { type: 'way', id: 5, tags: { name: 'No geometry' } },
    ] });
    return rooms.length === 2 && rooms[0].name === 'Hall A' && rooms[0].level === 1
      && rooms.every(r => r.attribution.includes('ODbL'));
  })());
check('empty OSM result = no public plan record (bots generate)',
  m.osmPlanRecord([], '2026-12-26') === null
  && m.osmPlanRecord(m.parseOsmIndoor({ elements: [
    { type: 'node', id: 9, lat: 1, lon: 2, tags: { indoor: 'room', name: 'Lobby' } },
  ] }), '2026-12-26').roomCount === 1);
check('panel shows source decision + privacy rules + official links',
  panel.includes('resolveFloorPlan') && panel.includes('FLOOR_PLAN_SOURCES')
  && panel.includes('Private homes are never fetched')
  && panel.includes('bots generate'));
finish(report);

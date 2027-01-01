// BOT_BUILT reconstruction: best knowledge from footprint/beds/baths/
// sqft/type, labelled, confidence + inputs shown, UNKNOWN never fact.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('botbuilt-floorplan');
const m = await loadBundled('src/botbuilt-floorplan.ts', 'botbuilt-floorplan');

const fp = { widthM: 11, depthM: 9, levels: 2, source: 'osm', attribution: '© OpenStreetMap contributors' };
const full = m.buildBotBuiltFloorplan({
  type: 'house', footprint: fp, sqft: 2100, beds: 4, baths: 2.5,
  inputsProvenance: 'aggregate-stats',
});
check('full inputs: built BOT_BUILT, never real, labelled reconstruction',
  full.built && full.plan.status === 'BOT_BUILT' && full.plan.showAsReal === false
  && full.plan.reconstruction === true
  && full.plan.label.includes('BOT_BUILT') && full.plan.label.includes('NOT the real floor plan')
  && m.BOTBUILT_CAN_EXECUTE === false);
check('beds/baths drive room counts: 4 bedrooms, 2 full + 1 half bath',
  full.plan.roomCounts.bedroom === 4 && full.plan.roomCounts.bathroom === 2
  && full.plan.roomCounts['half-bath'] === 1
  && full.plan.rooms.filter(r => r.kind === 'bedroom').every(r => r.basis === 'KNOWN_COUNT'));
check('plate from real footprint; rooms tile each level (parts=sum, in bounds)',
  full.plan.plate.source === 'footprint' && full.plan.plate.widthM === 11
  && full.plan.plate.levels === 2
  && m.botBuiltViolations(full.plan).length === 0);
check('confidence capped at ceiling, breakdown sums to score, meaning honest',
  full.plan.confidence.score === m.RECONSTRUCTION_CEILING
  && full.plan.confidence.band === 'HIGH'
  && full.plan.confidence.breakdown.reduce((a, p) => a + p.points, 0) === full.plan.confidence.score
  && full.plan.confidence.meaning.includes('NOT a claim'));
check('inputs shown with provenance: all KNOWN, summary line carries values',
  full.plan.inputs.every(i => i.status === 'KNOWN')
  && full.plan.inputsShown.includes('Bedrooms: 4')
  && full.plan.inputsShown.includes('Floor area: 2100 sqft')
  && full.plan.assumptions.length === 0);

const bare = m.buildBotBuiltFloorplan({ type: 'house' });
check('nothing known but type: still builds, defaults flagged assumed everywhere',
  bare.built && bare.plan.plate.source === 'assumed-default'
  && bare.plan.inputs.filter(i => i.status === 'ASSUMED_DEFAULT').length >= 4
  && bare.plan.inputs.every(i => i.status !== 'ASSUMED_DEFAULT'
    || (i.knownValue === null && i.usedValue.includes('assumed')))
  && bare.plan.assumptions.length >= 4
  && bare.plan.inputsShown.includes('Bedrooms: UNKNOWN')
  && bare.plan.inputsShown.includes('drawing assumes 3')
  && bare.plan.rooms.filter(r => r.kind === 'bedroom')
    .every(r => r.basis === 'ASSUMED_COUNT'));
check('bare inputs: LOW confidence, far below full-input score',
  bare.plan.confidence.band === 'LOW'
  && bare.plan.confidence.score < full.plan.confidence.score
  && m.botBuiltViolations(bare.plan).length === 0);

const sqftOnly = m.buildBotBuiltFloorplan({ type: 'trailer', sqft: 900, beds: 2, baths: 1 });
check('sqft-only: plate derived from sqft, shape assumption named, mid confidence',
  sqftOnly.built && sqftOnly.plan.plate.source === 'sqft-derived'
  && Math.abs(sqftOnly.plan.plate.totalSqft - 900) < 30
  && sqftOnly.plan.assumptions.some(a => a.includes('Plate shape assumed'))
  && sqftOnly.plan.confidence.score > bare.plan.confidence.score
  && sqftOnly.plan.confidence.score < m.RECONSTRUCTION_CEILING
  && m.botBuiltViolations(sqftOnly.plan).length === 0);

const studio = m.buildBotBuiltFloorplan({ type: 'house', sqft: 600, beds: 0, baths: 1, levels: 1 });
check('studio (beds=0 known): no bedroom invented, living/sleeping combined',
  studio.built && !studio.plan.roomCounts.bedroom
  && studio.plan.rooms.some(r => r.label.includes('studio'))
  && studio.plan.inputs.find(i => i.field === 'beds').knownValue === '0');

const mismatch = m.buildBotBuiltFloorplan({
  type: 'house', footprint: fp, sqft: 600, beds: 3, baths: 2,
});
check('sqft vs footprint mismatch: warned, footprint wins, confidence docked',
  mismatch.built && mismatch.plan.plate.source === 'footprint'
  && mismatch.plan.warnings.some(w => w.includes('disagrees with footprint'))
  && mismatch.plan.confidence.breakdown.some(p => p.points < 0)
  && mismatch.plan.confidence.score < full.plan.confidence.score);

const invalid = m.buildBotBuiltFloorplan({
  type: 'house', sqft: -5, beds: Number.NaN, baths: 99,
  footprint: { widthM: 10, depthM: 8, levels: 1, source: 'unknown', attribution: '' },
});
check('invalid/unattributed inputs treated UNKNOWN, never used as facts',
  invalid.built && invalid.plan.warnings.length >= 3
  && invalid.plan.inputs.find(i => i.field === 'footprint').status === 'UNKNOWN'
  && invalid.plan.inputs.find(i => i.field === 'beds').knownValue === null
  && m.botBuiltViolations(invalid.plan).length === 0);

const biz = m.buildBotBuiltFloorplan({ type: 'business', footprint: { ...fp, levels: 1 } });
check('non-residential: type program reused, beds/baths NOT_APPLICABLE not invented',
  biz.built && biz.plan.roomCounts.sales === 1 && biz.plan.roomCounts.stock === 1
  && biz.plan.inputs.find(i => i.field === 'beds').status === 'NOT_APPLICABLE'
  && biz.plan.inputsShown.includes('Bedrooms: n/a')
  && m.botBuiltViolations(biz.plan).length === 0);

const realPlan = {
  sourceId: 'osm-indoor', fetchedAt: '2026-12-30',
  attribution: '© OpenStreetMap contributors (ODbL)', roomCount: 9,
};
check('lawful real plan on record: reconstruction refused, real wins',
  m.buildBotBuiltFloorplan({ type: 'building', plan: realPlan }).built === false
  && m.buildBotBuiltFloorplan({ type: 'building', plan: realPlan })
    .reason.includes('show the real plan'));
check('owner-provided own plan: reconstruction refused too',
  m.buildBotBuiltFloorplan({
    type: 'house',
    plan: { sourceId: 'private-home', fetchedAt: '2026-12-30', attribution: 'owner', roomCount: 6, ownerProvided: true },
  }).built === false);
check('privacy: private-home inputs from listing/photo-inference refused',
  m.buildBotBuiltFloorplan({ type: 'house', beds: 3, inputsProvenance: 'listing' }).built === false
  && m.buildBotBuiltFloorplan({ type: 'trailer', beds: 2, inputsProvenance: 'photo-inference' }).built === false
  && m.buildBotBuiltFloorplan({ type: 'house', beds: 3, inputsProvenance: 'aggregate-stats' }).built === true);

const again = m.buildBotBuiltFloorplan({
  type: 'house', footprint: fp, sqft: 2100, beds: 4, baths: 2.5,
  inputsProvenance: 'aggregate-stats',
});
check('deterministic: same inputs, identical reconstruction',
  JSON.stringify(again.plan) === JSON.stringify(full.plan));
check('multi-level: bedrooms upstairs, living/kitchen on ground',
  full.plan.rooms.filter(r => r.kind === 'bedroom').every(r => r.level === 1)
  && full.plan.rooms.filter(r => ['living', 'kitchen'].includes(r.kind))
    .every(r => r.level === 0));
check('unknown type: assumed building, flagged, no type points',
  (() => {
    const r = m.buildBotBuiltFloorplan({});
    return r.built && r.plan.type === 'building'
      && r.plan.inputs.find(i => i.field === 'type').status === 'ASSUMED_DEFAULT'
      && r.plan.confidence.breakdown.find(p => p.factor === 'place type').points === 0
      && m.botBuiltViolations(r.plan).length === 0;
  })());
finish(report);

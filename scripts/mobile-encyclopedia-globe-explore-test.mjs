// Lane 5 (2026-12-14): mobile encyclopedia depth parity +
// Globe Explore selector single-home move.
// - Mobile EncyclopediaScreen must consume the shared explorer
//   (search/facets/ancestry/provenance/related/checklist/citation),
//   keep the Knowledge Layer gate, and label UNVERIFIED.
// - Explore selector model lives in packages/knowledge-data;
//   src/globe-living-depth.ts re-exports it; mobile panel consumes
//   it with honest NO_FOCUS_RECORDED / NOT_CONNECTED states.
// Run from the worktree root: node scripts/mobile-encyclopedia-globe-explore-test.mjs
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Mobile encyclopedia + Globe Explore parity');
const read = (p) => readFileSync(p, 'utf8');

/* Shared explore selector behaviour (moved verbatim, honesty intact) */
const gx = await loadBundled(
  'packages/knowledge-data/src/globe-explore-selector.ts',
  'globe-explore-selector',
);
const noFocus = gx.exploreSelector({
  focusLabel: null, level: 'UNKNOWN', zoom: 0,
  nearbyStopCount: 0, nearbyPoiCount: 0, cameraCount: null,
});
check('explore: 6 modes, all NO_FOCUS_RECORDED without a focus',
  noFocus.modes.length === 6 &&
  noFocus.modes.every((m) => m.state === 'NO_FOCUS_RECORDED') &&
  noFocus.focusRecorded === false);
check('explore: 7 routes, all NOT_CONNECTED without recorded stops',
  noFocus.routes.length === 7 &&
  noFocus.routes.every((r) => r.state === 'NOT_CONNECTED'));
const focused = gx.exploreSelector({
  focusLabel: 'Recorded Place', level: 'City', zoom: 12,
  nearbyStopCount: 3, nearbyPoiCount: 0, cameraCount: null,
});
const byId = Object.fromEntries(focused.modes.map((m) => [m.id, m]));
check('explore: traffic RECORDED from stops, flow still NOT_CONNECTED in basis',
  byId.traffic.state === 'RECORDED' && /NOT_CONNECTED/.test(byId.traffic.basis));
check('explore: business NO_DATA with zero recorded places (absence places no pins)',
  byId.business.state === 'NO_DATA');
check('explore: live-cam NOT_CONNECTED unmeasured, pics NOT_CONNECTED',
  byId['live-cam'].state === 'NOT_CONNECTED' && byId.pics.state === 'NOT_CONNECTED');
check('explore: transit route RECORDED_STOPS_ONLY, lines NOT_CONNECTED',
  focused.routes.find((r) => r.id === 'transit').state === 'RECORDED_STOPS_ONLY');

/* Single home: web re-exports, no duplicate model left in src */
const living = read('src/globe-living-depth.ts');
check('src/globe-living-depth re-exports shared explore selector',
  living.includes("export * from '../packages/knowledge-data/src/globe-explore-selector'"));
check('no duplicate exploreSelector definition left in src',
  !/export function exploreSelector/.test(living));

/* Mobile encyclopedia depth parity (source contract) */
const mobile = read('mobile/src/screens/EncyclopediaScreen.tsx');
for (const fn of [
  'searchEncyclopedia', 'searchFacets', 'ancestryOf', 'provenanceOf',
  'descendantCensus', 'encyclopediaChildrenOf', 'relatedOf',
  'verificationChecklist', 'citationOf',
]) {
  check(`mobile encyclopedia uses shared ${fn}`, mobile.includes(fn));
}
check('mobile encyclopedia keeps Knowledge Layer gate',
  mobile.includes('checkAccess') && mobile.includes('denialNote'));
check('mobile encyclopedia labels UNVERIFIED + counts incl. sub-actions',
  mobile.includes('UNVERIFIED') && mobile.includes('subActions'));
check('mobile encyclopedia shows unresolved parent honestly',
  mobile.includes('unresolved — never guessed'));
check('mobile encyclopedia no longer title-only substring search',
  !mobile.includes('title.toLowerCase().includes'));

/* Mobile Globe Explore selector (source contract) */
const panel = read('mobile/src/components/WorldGlobeXPanel.tsx');
check('mobile globe panel consumes shared recorded-focus Explore',
  panel.includes('globe-focus') && panel.includes('exploreFromRecordedFocus(')
  && panel.includes('recordGlobeFocus('));
check('mobile globe explore honest NO_FOCUS_RECORDED until owner records',
  panel.includes("'NO_FOCUS_RECORDED'") && panel.includes('OWNER_SET'));
check('mobile globe explore invents no pin (focus only from owner record)',
  !panel.includes('focusLabel: null')
  && panel.includes('exploreFromRecordedFocus(focusRecord'));

finish(report());

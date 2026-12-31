// Interior depth Dec31 2026. Plain node, imports TS directly.
import { readFileSync } from 'node:fs';
import * as D from '../src/interior-depth-20261231.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };

ok(D.interiorDepthProblems().length === 0, `validator clean ${D.interiorDepthProblems().join(';')}`);
const counts = D.interiorDepthCounts();
console.log(JSON.stringify(counts));
ok(counts.categories === 21
  && new Set(D.INTERIOR_DEPTH_ROWS.map((r) => r.categoryId)).size === 21
  && ENTERABLE_PLACE_CATEGORIES.every((c) => D.interiorDepthRow(c.id)),
  '21 enterable categories exactly once');
ok(counts.rooms >= 100 && counts.fixtures >= 200, `room sets deep (${counts.rooms} rooms, ${counts.fixtures} fixtures)`);
ok(counts.reconstruction === 21 && counts.verifiedToday === 0,
  'all RECONSTRUCTION today, VERIFIED honestly 0');
ok(counts.privateNoData === 21, 'private variant NO_DATA 21/21');
ok(D.INTERIOR_DEPTH_ROWS.every((r) =>
  D.interiorDepthLabel({ categoryId: r.categoryId, sensitivity: 'RESTRICTED' }) === 'NO_DATA'),
  'restricted variant NO_DATA 21/21');
ok(D.INTERIOR_DEPTH_ROWS.every((r) =>
  D.INTERIOR_DEPTH_LAWFUL_SOURCES.includes(r.verifiedSource) && r.verifiedSourceNote.length > 10),
  'VERIFIED only with lawful floor-plan source named per category');
ok(!D.INTERIOR_DEPTH_LAWFUL_SOURCES.includes('listing-plans'),
  'listing plans never a verified source (REFUSED in floor-plan-sources)');
ok(counts.refusedRooms === 21
  && D.INTERIOR_DEPTH_ROWS.every((r) => r.rooms
    .filter((x) => x.access === 'REFUSED_NO_DATA')
    .every((x) => x.fixtures.length === 0 && x.floorMaterial === 'NO_DATA')),
  'refused rooms carry no invented detail');
ok(D.INTERIOR_DEPTH_ROWS.every((r) => r.rooms
  .filter((x) => x.access !== 'REFUSED_NO_DATA')
  .every((x) => x.fixtures.length >= 2 && x.floorMaterial && x.wallMaterial)),
  'generic rooms carry fixtures + materials');
ok(counts.realPlaceCount === 'UNKNOWN'
  && D.INTERIOR_DEPTH_ROWS.every((r) => r.realPlaceCount === 'UNKNOWN'),
  'real place counts UNKNOWN, never zero-for-absence');
ok(D.INTERIOR_DEPTH_ROWS.every((r) =>
  r.fallbacks[r.fallbacks.length - 1] === 'NO_DATA' && r.canExecute === false),
  'fallback ends NO_DATA, canExecute false');
ok(D.INTERIOR_DEPTH_INFO.includes('RECONSTRUCTION')
  && D.INTERIOR_DEPTH_INFO.includes('not the exact real inside'),
  'info label says RECONSTRUCTION, not exact');
ok(counts.connected === 0 && counts.live === 0 && counts.execution === 'DISABLED',
  'connected/live 0, execution DISABLED');
const src = readFileSync(new URL('../src/interior-depth-20261231.ts', import.meta.url), 'utf8');
ok(!/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src), 'no network, no secrets');
ok(src.includes('enterable-places.ts') && src.includes('interiors-realism-pipeline')
  && src.includes('floor-plan-sources'), 'audit joins existing modules, no duplicate engine');
console.log(`\ninterior-depth-20261231: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

// Every building enterable Dec31 2026. Plain node, imports staged TS only.
import * as B from '../src/every-building-enterable-20261231.ts';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };

ok(B.everyBuildingProblems().length === 0, `validator clean ${B.everyBuildingProblems().join(';')}`);
const counts = B.everyBuildingCounts();
console.log(JSON.stringify(counts));
ok(counts.buildingTypes >= 35
  && new Set(B.EVERY_BUILDING_TYPES.map((r) => r.buildingType)).size === counts.buildingTypes,
  `${counts.buildingTypes} building types exactly once (home/business/school/hospital/whatever)`);
for (const id of ['detached-home', 'apartment-block', 'retail-shop', 'office', 'school',
  'hospital', 'place-of-worship', 'warehouse', 'hotel', 'transit-station', 'farm-barn', 'mixed-use'])
  ok(!!B.everyBuildingType(id), `type present: ${id}`);
ok(counts.genericRooms >= 120 && counts.genericFixtures >= 120,
  `generic interior deep (${counts.genericRooms} rooms, ${counts.genericFixtures} fixtures)`);
ok(B.EVERY_BUILDING_TYPES.every((r) => r.exterior.length >= 2 && r.materials.length >= 3),
  'every type carries exterior spec + materials');
ok(B.buildingTypeForOsmValue('house').buildingType === 'detached-home'
  && B.buildingTypeForOsmValue('hospital').buildingType === 'hospital'
  && B.buildingTypeForOsmValue('').buildingType === 'unknown-building'
  && B.buildingTypeForOsmValue('some_future_value').buildingType === 'unknown-building',
  'OSM value maps to type; untagged/unknown still enterable as generic, never dropped');

const home = B.enterableRecordForFootprint(
  { footprintId: 'way/1', footprintSource: 'osm-building-footprint', osmBuildingValue: 'house' });
ok(home.enterable === true && home.interiorLabel === 'RECONSTRUCTION' && home.rooms.length >= 4
  && home.refusedZones.includes('real interior') && home.refusedZones.includes('occupants'),
  'private home: generic RECONSTRUCTION only, real interior/occupants REFUSED');
const shop = B.enterableRecordForFootprint(
  { footprintId: 'way/2', footprintSource: 'official-municipal-footprint', osmBuildingValue: 'retail' });
ok(shop.enterable && shop.buildingType === 'retail-shop' && shop.interiorLabel === 'RECONSTRUCTION',
  'business footprint becomes enterable reconstruction record');
const verified = B.enterableRecordForFootprint(
  { footprintId: 'way/3', footprintSource: 'osm-building-footprint', osmBuildingValue: 'museum', verifiedPlanSource: 'venue-official' });
ok(verified.interiorLabel === 'VERIFIED' && verified.infoLabel.includes('venue-official'),
  'VERIFIED only with named lawful floor-plan source');
const fakeVerified = B.enterableRecordForFootprint(
  { footprintId: 'way/4', footprintSource: 'osm-building-footprint', osmBuildingValue: 'museum', verifiedPlanSource: 'listing-photos' });
ok(fakeVerified.interiorLabel === 'RECONSTRUCTION', 'listing photos never verify an interior');
for (const v of ['military', 'prison', 'data_center']) {
  const r = B.enterableRecordForFootprint(
    { footprintId: 'way/5', footprintSource: 'osm-building-footprint', osmBuildingValue: v, verifiedPlanSource: 'venue-official' });
  ok(r.enterable && r.interiorLabel === 'NO_DATA' && r.rooms.length === 0,
    `restricted ${v}: record exists, interior NO_DATA, zero invented rooms`);
}
const unprovenanced = B.enterableRecordForFootprint(
  { footprintId: 'way/6', footprintSource: 'scraped-listing-site', osmBuildingValue: 'house' });
ok(unprovenanced.interiorLabel === 'NO_DATA' && unprovenanced.rooms.length === 0,
  'unlawful/unprovenanced footprint source ends NO_DATA interior');
ok(counts.verifiedToday === 0 && counts.realBuildingCount === 'UNKNOWN'
  && B.EVERY_BUILDING_TYPES.every((r) => r.realBuildingCount === 'UNKNOWN'),
  'VERIFIED honestly 0 today; building counts UNKNOWN until footprint source measured, never zero');
ok(B.EVERY_BUILDING_TYPES.every((r) =>
  r.fallbacks[r.fallbacks.length - 1] === 'NO_DATA' && r.canExecute === false)
  && B.EVERY_BUILDING_CAN_EXECUTE === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0,
  'fallback ends NO_DATA, canExecute false, execution DISABLED, connected/live 0');
ok(!B.EVERY_BUILDING_VERIFIED_SOURCES.some((s) => s.includes('listing')),
  'no listing source in verified list');

console.log(`every-building-enterable: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

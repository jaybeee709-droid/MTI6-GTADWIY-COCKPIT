// Landmarks enterable Dec31 2026. Plain node, imports staged TS only.
import * as L from '../src/landmarks-enterable-20261231.ts';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };

ok(L.landmarksProblems().length === 0, `validator clean ${L.landmarksProblems().join(';')}`);
const counts = L.landmarksCounts();
console.log(JSON.stringify(counts));
ok(counts.types >= 20 && new Set(L.LANDMARK_TYPES.map((r) => r.type)).size === counts.types,
  `${counts.types} landmark/venue types exactly once`);
for (const t of ['pyramid', 'tower', 'statue', 'castle', 'museum', 'theme-park', 'stadium', 'arena', 'zoo', 'aquarium', 'monument'])
  ok(L.LANDMARK_TYPES.some((r) => r.type === t), `type present: ${t}`);
ok(counts.namedLandmarks >= 60 && counts.countries >= 20,
  `${counts.namedLandmarks} named majors across ${counts.countries} countries`);
for (const id of ['giza-pyramids', 'eiffel-tower', 'statue-of-liberty', 'disneyland-california', 'wembley-stadium', 'bronx-zoo'])
  ok(!!L.landmarkById(id), `named landmark present: ${id}`);
ok(counts.genericRooms >= 100 && counts.genericFixtures >= 60,
  `generic interior deep (${counts.genericRooms} rooms, ${counts.genericFixtures} fixtures)`);
ok(L.LANDMARK_TYPES.every((r) => r.exterior.length >= 2 && r.materials.length >= 3 && r.restrictedZones.length >= 1),
  'every type exterior + materials + restricted zones');

const pyramid = L.landmarkById('giza-pyramids');
ok(pyramid.enterable && pyramid.mode === 'SIMULATION' && pyramid.interiorLabel === 'RECONSTRUCTION'
  && pyramid.rooms.length >= 3 && pyramid.country === 'Egypt',
  'Pyramids enterable in SIMULATION, RECONSTRUCTION interior');
const eiffel = L.landmarkById('eiffel-tower');
ok(eiffel.afterHoursEntry === 'SIMULATION_ONLY' && eiffel.openClosedState === 'UNKNOWN'
  && eiffel.openingHours === 'UNKNOWN' && eiffel.afterHoursNote.includes('simulation only'),
  'Eiffel after-hours SIMULATION only, hours UNKNOWN not invented');
const liberty = L.landmarkById('statue-of-liberty');
ok(liberty.restrictedInterior === 'NO_DATA' && liberty.restrictedZones.length >= 1,
  'Statue of Liberty restricted real areas NO_DATA');
ok(L.NAMED_LANDMARKS.every((r) => {
  const rec = L.landmarkRecord(r);
  return rec.enterable && rec.mode === 'SIMULATION' && rec.afterHoursEntry === 'SIMULATION_ONLY'
    && rec.fallbacks[rec.fallbacks.length - 1] === 'NO_DATA' && rec.canExecute === false;
}), 'every named landmark enterable sim-only, fallback NO_DATA, canExecute false');

const verified = L.landmarkRecord(
  L.NAMED_LANDMARKS.find((r) => r.id === 'louvre'), 'venue-official');
ok(verified.interiorLabel === 'VERIFIED' && verified.infoLabel.includes('venue-official'),
  'VERIFIED only with named lawful plan source');
const fake = L.landmarkRecord(
  L.NAMED_LANDMARKS.find((r) => r.id === 'louvre'), 'listing-photos');
ok(fake.interiorLabel === 'RECONSTRUCTION', 'listing photos never verify');
ok(counts.verifiedToday === 0 && counts.realCount === 'UNKNOWN'
  && counts.execution === 'DISABLED' && counts.connected === 0 && counts.live === 0
  && L.LANDMARKS_CAN_EXECUTE === false,
  'VERIFIED honestly 0, counts UNKNOWN, execution DISABLED, connected/live 0');
ok(L.landmarkById('no-such-place') === null, 'unknown landmark ends null/NO_DATA path');
const banned = ['lockpick', 'pick the lock', 'bypass the alarm', 'climb the fence', 'trespass guide'];
const corpus = JSON.stringify(L.NAMED_LANDMARKS) + JSON.stringify(L.LANDMARK_TYPES)
  + L.NAMED_LANDMARKS.map((r) => L.landmarkRecord(r).afterHoursNote).join(' ');
ok(!banned.some((b) => corpus.toLowerCase().includes(b)),
  'no real break-in instructions anywhere in records');

console.log(`landmarks-enterable: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

/* Standalone test: node source-hunt-restworld-20270102-test.mjs
 * (Node >=22 type-stripping imports the .ts directly;
 * integrator may re-home under scripts/ with the
 * workforce harness instead.) */
import * as m from '../src/source-hunt-restworld-20270102.ts';

let pass = 0, fail = 0;
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
  ok ? pass++ : fail++;
};
const c = m.restworldCounts();
console.log(JSON.stringify(c));
check('validator clean', m.restworldProblems().length === 0,
  m.restworldProblems().join('; '));
check('regional 12 = wired0 + catalog6 + faded5 + gap0 + noFind1',
  c.regional.total === 12 && c.regional.wired === 0
  && c.regional.catalog === 6 && c.regional.faded === 5
  && c.regional.gap === 0 && c.regional.noFind === 1);
check('regions Asia2 Africa4 Oceania2 ME4',
  c.regional.byRegion.Asia === 2 && c.regional.byRegion.Africa === 4
  && c.regional.byRegion.Oceania === 2
  && c.regional.byRegion['Middle East'] === 4);
check('camera gap48 stays 48, catalog0, faded5, noFind5, hunted10',
  c.camera.gapBefore === 48 && c.camera.gapAfter === 48
  && c.camera.catalogNew === 0 && c.camera.fadedCandidates === 5
  && c.camera.noFind === 5 && c.camera.hunted === 10
  && m.CAMERA_HUNT_RESTWORLD.map((r) => r.country).join(',')
    === 'Benin,Chad,Central African Rep.,Togo,Guinea-Bissau'
  && m.CAMERA_NO_FIND_RESTWORLD.map((r) => r.country).join(',')
    === 'Djibouti,Libya,Mali,Niger,Guinea');
check('property faded1(Guinea-Bissau) + gap2(Kiribati,North Korea)',
  c.property.total === 3 && c.property.faded === 1 && c.property.gap === 2
  && m.PROPERTY_GAP_RESTWORLD.map((r) => r.country).join(',')
    === 'Kiribati,North Korea');
check('torrent7 + tor5 lawful categories, laws present',
  c.torrentCategories === 7 && c.torCategories === 5
  && m.TORRENT_LAW_RESTWORLD.includes('UNKNOWN')
  && m.TOR_LAW_RESTWORLD.includes('NEVER_FETCH'));
check('all urls https, evidence-labelled, connected/live0 DISABLED',
  [...m.REGIONAL_SOURCE_ROWS, ...m.CAMERA_HUNT_RESTWORLD,
   ...m.PROPERTY_ROWS_RESTWORLD]
    .every((r) => r.url.startsWith('https://') && r.evidence && r.note)
  && c.connected === 0 && c.live === 0 && c.execution === 'DISABLED'
  && m.restworldCanExecute() === false);
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

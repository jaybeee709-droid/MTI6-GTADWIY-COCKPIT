// Town build method + Union Square worked example (Jan 2, 2027). Plain node.
import { readFileSync } from 'node:fs';
import * as M from '../src/town-build-method-20270102.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', M.townBuildMethodProblems().length === 0);
const counts = M.townBuildMethodCounts();

check('pipeline 12 steps fetch-first..clean-and-next',
  counts.pipelineSteps === 12
  && M.TOWN_PIPELINE[0].id === 'fetch-first'
  && M.TOWN_PIPELINE[11].id === 'clean-and-next'
  && M.TOWN_PIPELINE.every((s, i) => s.n === i + 1 && s.step && s.detail && s.gate));
check('pipeline names duplicates, variants, 20-at-a-time, smoke 92/92, development only',
  ['check-repo-duplicates', 'substitute-variants', 'twenty-at-a-time', 'lane-build',
   'lane-test', 'integrate-fetch-first', 'build', 'smoke', 'push-development-only',
   'verify-remote'].every((id) => M.TOWN_PIPELINE.some((s) => s.id === id))
  && /92\/92/.test(M.TOWN_PIPELINE.find((s) => s.id === 'smoke').detail)
  && /verified 0/.test(M.TOWN_PIPELINE.find((s) => s.id === 'substitute-variants').step));

check('categories imported actual 21 enterable + 12 exterior, ids match registries',
  counts.enterableCategories === 21 && counts.exteriorCategories === 12
  && JSON.stringify(M.TOWN_ENTERABLE_CATEGORIES.map((c) => c.id))
     === JSON.stringify(ENTERABLE_PLACE_CATEGORIES.map((c) => c.id))
  && JSON.stringify(M.TOWN_EXTERIOR_CATEGORIES.map((c) => c.id))
     === JSON.stringify(EXTERIOR_HUNT_CATEGORIES.map((c) => c.id))
  && M.TOWN_ENTERABLE_CATEGORIES[0].id === 'homes-public'
  && M.TOWN_ENTERABLE_CATEGORIES[20].id === 'underground'
  && M.TOWN_EXTERIOR_CATEGORIES[0].id === 'houses'
  && M.TOWN_EXTERIOR_CATEGORIES[11].id === 'historic');

check('counts per town 21+12+3=36, UNKNOWN 33',
  counts.perTown.enterable === 21 && counts.perTown.exterior === 12
  && counts.perTown.platforms === 3 && counts.perTown.totalRows === 36
  && counts.perTown.countsUnknown === 33);
check('counts per batch 420/240/60, UNKNOWN 660, VERIFIED 0',
  counts.perBatch.towns === 20 && counts.perBatch.enterableRows === 420
  && counts.perBatch.exteriorRows === 240 && counts.perBatch.platformRows === 60
  && counts.perBatch.townCountsUnknown === 660 && counts.perBatch.verified === 0
  && counts.perBatch.connected === 0 && counts.perBatch.live === 0);

check('labels RECONSTRUCTION/VERIFIED/NO_DATA/FICTIONAL/LIVE/SCHEDULED/SIMULATION',
  counts.labels === 7
  && ['RECONSTRUCTION', 'VERIFIED', 'NO_DATA', 'FICTIONAL', 'LIVE', 'SCHEDULED', 'SIMULATION']
     .every((l) => M.TOWN_LABELS.some((x) => x.label === l && x.meaning && x.when))
  && /dated probe/.test(M.TOWN_LABELS.find((l) => l.label === 'LIVE').when)
  && /timetable/.test(M.TOWN_LABELS.find((l) => l.label === 'SCHEDULED').meaning)
  && /break-in/.test(M.TOWN_LABELS.find((l) => l.label === 'SIMULATION').when));

const t = M.UNION_SQUARE_EXAMPLE;
check('Union Square example honest not landed, 0-hits repo state recorded',
  t.town === 'Union Square' && t.landedTown === false && t.workedExample === true
  && /0 hits/.test(t.repoState) && /NOT in the platform/.test(t.repoState)
  && JSON.stringify(t.pickerPath)
     === JSON.stringify(['United States of America', 'New York', 'Union Square']));
check('example 21 enterable + 12 exterior exactly once, 3 platforms',
  counts.example.enterableRows === 21 && counts.example.exteriorRows === 12
  && counts.example.platformRows === 3
  && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
  && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))
  && t.platforms.map((p) => p.id).join() === 'zillow,redfin,realtor');
check('example labels RECONSTRUCTION 21, VERIFIED 0, private refused 21, UNKNOWN 33',
  counts.example.labelSplit.RECONSTRUCTION === 21
  && counts.example.labelSplit.VERIFIED === 0 && counts.example.verifiedToday === 0
  && counts.example.privateRefused === 21 && counts.example.countsUnknown === 33
  && t.enterable.every((r) => r.townCount === 'UNKNOWN')
  && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN'));
check('example platforms official-link limits UNKNOWN',
  t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
    && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN'));
check('example cameras USA -> New York -> Union Square, counts UNKNOWN, exclusions',
  JSON.stringify(t.cameras.path)
    === JSON.stringify(['United States of America', 'New York', 'Union Square'])
  && t.cameras.townState === 'GAP_HUNT_OWED'
  && /511NY/.test(t.cameras.hunts.join(' '))
  && /private CCTV/.test(t.cameras.exclusions) && /enforcement/.test(t.cameras.exclusions)
  && M.unionSquareCameraCounts(null).wired === 'UNKNOWN'
  && M.unionSquareCameraCounts(null).gap === 'UNKNOWN');
check('fallback ends NO_DATA everywhere in example',
  [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
  && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA');
check('canExecute false, execution DISABLED, connected/live 0',
  M.townBuildMethodCanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0 && t.canExecute === false);

const doc = read('docs/TOWN-BUILD-METHOD-2027-01-02.md');
check('doc carries pipeline, categories, counts, labels, Union Square example',
  /## 1\. Pipeline/.test(doc) && /## 2\. Categories/.test(doc)
  && /## 3\. Counts per town/.test(doc) && /## 4\. Labels/.test(doc)
  && /## 6\. Worked example — Union Square/.test(doc)
  && /420/.test(doc) && /660/.test(doc) && /ghetto to suburbs/.test(doc)
  && ENTERABLE_PLACE_CATEGORIES.every((c) => doc.includes(`\`${c.id}\``))
  && EXTERIOR_HUNT_CATEGORIES.every((c) => doc.includes(`\`${c.id}\``)));
const src = read('src/town-build-method-20270102.ts');
check('no price/photo/listing fields, no network/secrets, imports registries',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src)
  && src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-build-method-20270102: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);

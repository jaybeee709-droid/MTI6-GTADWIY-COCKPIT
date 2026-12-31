/* Lane N miss-nothing checklist tests (2026-12-30, base 5c00fee).
 * Plain node, no install, no network: fetch tripwire + evidence
 * paths must exist on disk + cross-checks against Lane A-J counts
 * recorded in their docs/modules. */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

let fetches = 0;
globalThis.fetch = () => { fetches++; throw new Error('TRIPWIRE'); };
const { check, report } = makeChecks('miss-nothing-checklist');
const worktree = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let m;
if (existsSync(path.join(worktree, 'node_modules', '.bin', 'esbuild'))) {
  m = await loadBundled('src/miss-nothing-checklist.ts', 'miss-nothing-checklist');
} else {
  m = await import(pathToFileURL(
    path.join(worktree, 'src/miss-nothing-checklist.ts')).href);
}

const c = m.missNothingCensus();
const sec = (id) => c.bySection[id];
check('validator clean', m.missNothingProblems().length === 0,
  m.missNothingProblems().join(';'));
check('canExecute false', m.MISS_NOTHING_CAN_EXECUTE === false);
check('disposition counts sum to total',
  c.dispositionSum === c.total && c.sectionSum === c.total,
  `${c.dispositionSum}/${c.sectionSum}/${c.total}`);
check('total 589 rows / 38 sections',
  c.total === 589 && c.sections === 38, `${c.total}/${c.sections}`);
check('by disposition 78/278/110/28/95',
  c.byDisposition.WIRED === 78 && c.byDisposition.CATALOG === 278
  && c.byDisposition.TAP_QUEUE === 110 && c.byDisposition.AVOID === 28
  && c.byDisposition.OWED === 95, JSON.stringify(c.byDisposition));

/* Lane A-J enumeration cross-checks (counts from their docs) */
check('Lane A modes 13+ui, 9 wired', sec('world-engine-modes').total === 14
  && sec('world-engine-modes').WIRED === 9);
check('Lane A render/engines/assignments/currency 4/3/10/6',
  sec('world-engine-render').total === 4 && sec('world-engine-engines').total === 3
  && sec('world-engine-assignments').total === 10
  && sec('world-engine-currency').total === 6);
check('Lane C geo kinds 12, pipeline 9',
  sec('geo-entity-kinds').total === 12 && sec('geo-pipeline').total === 9);
check('Lane B camera categories 12+4 engine rows',
  sec('camera-categories').total === 16);
check('Lane G continents 7, media 8+2, refused 5 avoid',
  sec('camera-region-discovery').total === 7
  && sec('media-library-kinds').total === 10
  && sec('camera-refused').AVOID === 5);
check('Lane D areas 35+2, 25 catalog / 11 owed',
  sec('dex-cex-areas').total === 37 && sec('dex-cex-areas').CATALOG === 26
  && sec('dex-cex-areas').OWED === 11);
check('Lane H entity types 20+2, news subjects 16',
  sec('dexdb-entity-types').total === 22
  && sec('global-news-subjects').total === 16);
check('Lane F categories 22, providers 86, priorities 15, capabilities 5',
  sec('global-db-categories').total === 22
  && sec('global-db-providers').total === 86
  && sec('global-db-priorities').total === 15
  && sec('permanent-capabilities').total === 5);
check('Lane F provider split wired28 catalog13 avoid2 tap25 owed18',
  sec('global-db-providers').WIRED === 28
  && sec('global-db-providers').CATALOG === 13
  && sec('global-db-providers').AVOID === 2
  && sec('global-db-providers').TAP_QUEUE === 25
  && sec('global-db-providers').OWED === 18);
check('Lane E hierarchy 9+2, states 7, discovery 10+3',
  sec('source-hierarchy').total === 11 && sec('source-states').total === 7
  && sec('discovery-pipeline').total === 13);
check('Lane I families 6+4, auth 7, categories 20, profiles 14',
  sec('connector-families').total === 10
  && sec('connector-auth-classes').total === 7
  && sec('connector-provider-categories').total === 20
  && sec('connector-seed-profiles').total === 14);
check('Lane J methods 29+4 tiers, wired2 owed7, routers 3+1',
  sec('methods').total === 33 && sec('methods').WIRED === 2
  && sec('methods').OWED === 7 && sec('routers').total === 4);
check('traps: NewsAPI + AISStream avoid, never tap-queued',
  m.MISS_NOTHING_CHECKLIST.some((i) => i.label.includes('NewsAPI')
    && i.disposition === 'AVOID')
  && !m.OWNER_TAP_QUEUE.some((t) => /newsapi|aisstream/i.test(t.id)));

/* evidence pointers resolve at base */
const missing = [...new Set(m.MISS_NOTHING_CHECKLIST.map((i) => i.evidence))]
  .filter((e) => !existsSync(path.join(worktree, e)));
check('every evidence path exists', missing.length === 0, missing.join(','));

/* tap queue law */
check('tap queue 63, sequence contiguous',
  m.OWNER_TAP_QUEUE.length === 63
  && m.OWNER_TAP_QUEUE.every((t, i) => t.sequence === i + 1));
check('tap queue head guardian/nasa/nyt/youtube/mapricot',
  m.OWNER_TAP_QUEUE.slice(0, 5).map((t) => t.id).join()
    === 'guardian,nasa,nyt,youtube,mapricot');
check('no signup by Muse, secure destination named, faded',
  m.OWNER_TAP_QUEUE.every((t) => t.signupByClaude === false && t.faded
    && t.secureDestination.includes('Netlify')
    && t.secureDestination.includes('secure box')));
check('paid rows need ruling naming ceiling',
  m.OWNER_TAP_QUEUE.filter((t) => t.authKind === 'PAID_RULING')
    .every((t) => /ruling/.test(t.ownerAction)));
check('key-stored rows say no second paste / probe',
  m.OWNER_TAP_QUEUE.filter((t) => t.authKind === 'KEY_STORED_PROBE')
    .every((t) => /probe|re-measure|re-probe/i.test(t.ownerAction)));

/* wallet + device seams only */
const wallet = m.MISS_NOTHING_CHECKLIST.filter((i) => i.section === 'wallet-seam');
check('wallet seam only, nothing wired/executable',
  wallet.length === 8 && wallet.every((i) => i.disposition !== 'WIRED'
    && i.canExecute === false));
const device = m.MISS_NOTHING_CHECKLIST.filter((i) => i.section === 'device-seams');
check('device seams 21, owner-device only',
  device.length === 21 && device.every((i) =>
    /NOT_CONNECTED|authorized owner/.test(i.note)));
check('no fetches', fetches === 0);
finish(report);

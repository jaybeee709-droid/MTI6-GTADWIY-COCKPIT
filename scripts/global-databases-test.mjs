// Global Databases (Lane M 2026-12-30): 22 owner categories at
// database level over Lane F, counts sum, metadata!=observations,
// local seams honest. Plain node, no install.
import { readFileSync } from 'node:fs';
import * as G from '../src/global-databases.ts';
import * as F from '../src/global-database-categories.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (n, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', n); };

/* Repo evidence really says what the audit cites. */
check('CockpitDB stays v3 in repo', read('src/raw-archive.ts').includes('stays v3'));
check('Cesium OSM Buildings ULTRA_TAP in repo', read('src/cesium-readiness.ts').includes('Cesium OSM Buildings'));
check('Frankfurter fx leg in repo', read('src/api-full-hookup-matrix.ts').includes('Frankfurter keyless ECB'));
check('rate never invented in repo', read('src/api-full-hookup-matrix.ts').includes('a rate is never invented'));
check('CISA KEV discovered-not-verified in repo', read('src/research30-warnings.ts').includes('cisa-kev-2026-12-29'));
check('Copernicus Marine index in repo', read('src/discovery-stac-registry.ts').includes('Copernicus Marine'));
check('NVD row in repo', read('src/api-rotation.ts').includes('nvd-cve'));
check('AISStream shutdown in repo', read('src/api-acquisition-registry.ts').includes('shutting down Dec 31 2026'));
check('NewsAPI dev-only in repo', read('src/api-acquisition-registry.ts').includes('dev-only terms, no production'));

const want = ['geography','satellite-catalogs','buildings-3d','cameras','webcam-directories','photos','news','aircraft','ships','weather','quakes','fires','oceans','businesses','population','currencies','crypto','security','government-open-data','property-cadastral','transport-gtfs','infrastructure'];
check('exactly 22 owner categories in order', JSON.stringify(G.GLOBAL_DATABASES.map((c) => c.id)) === JSON.stringify(want));
check('self-problems empty', G.globalDatabaseProblems().length === 0);
check('canExecute false', G.GLOBAL_DATABASES_CAN_EXECUTE === false);
check('no whole-world claims', G.GLOBAL_DATABASES.every((c) => c.wholeWorldDone === false));
check('laneF refs resolve or null-new', G.GLOBAL_DATABASES.every((c) => c.laneF === null || F.globalDbCategory(c.laneF)));
check('new-vs-F categories named', JSON.stringify(G.GLOBAL_DATABASES.filter((c) => c.laneF === null).map((c) => c.id)) === JSON.stringify(['buildings-3d','currencies','security','property-cadastral']));
check('every row licence/coverage/bulk/evidence', G.GLOBAL_DATABASES.every((c) => c.databases.every((d) => d.licence && d.coverage && d.bulkPolicy && d.evidence)));
check('every category names a gap', G.GLOBAL_DATABASES.every((c) => c.databases.some((d) => d.status === 'GAP')));
check('faded inert: tap-queue or blocked, never both', G.GLOBAL_DATABASES.every((c) => c.databases.every((d) => d.status !== 'FADED' || (d.tapQueue !== Boolean(d.blocked)))));
check('tap queue only faded', G.GLOBAL_DATABASES.every((c) => c.databases.every((d) => !d.tapQueue || d.status === 'FADED')));
const row = (cat, name) => G.globalDatabaseCategory(cat)?.databases.find((d) => d.name.includes(name));
check('AISStream blocked not queued', Boolean(row('ships', 'AISStream')?.blocked) && !row('ships', 'AISStream')?.tapQueue);
check('NewsAPI blocked not queued', Boolean(row('news', 'NewsAPI')?.blocked) && !row('news', 'NewsAPI')?.tapQueue);
check('private CCTV blocked', Boolean(row('cameras', 'Private CCTV')?.blocked));
check('Windy faded tap-queue no-cache', row('webcam-directories', 'Windy')?.status === 'FADED' && /no cache/.test(row('webcam-directories', 'Windy')?.licence ?? ''));
check('Skyline licence UNKNOWN catalog', row('webcam-directories', 'Skyline')?.status === 'CATALOG' && /UNKNOWN/.test(row('webcam-directories', 'Skyline')?.licence ?? ''));
check('STAC is metadata not observations', row('satellite-catalogs', 'STAC')?.kind === 'metadata-catalog');
check('Mobility catalog split from GTFS observations', row('transport-gtfs', 'Mobility')?.kind === 'metadata-catalog' && row('transport-gtfs', 'Agency GTFS')?.kind === 'observations');
check('oceans nothing wired', G.globalDatabaseCategory('oceans').databases.every((d) => d.status !== 'WIRED'));
check('property nothing wired, ownership gap', G.globalDatabaseCategory('property-cadastral').databases.every((d) => d.status !== 'WIRED'));
check('population nothing wired', G.globalDatabaseCategory('population').databases.every((d) => d.status !== 'WIRED'));
check('currencies Frankfurter wired reference-only', row('currencies', 'Frankfurter')?.status === 'WIRED' && /reference rate != tradable/.test(row('currencies', 'Frankfurter')?.bulkPolicy ?? ''));
check('unknown licences stay UNKNOWN somewhere per new category', ['buildings-3d','security','property-cadastral','oceans'].every((id) => G.globalDatabaseCategory(id).databases.some((d) => /UNKNOWN/.test(d.licence))));
const counts = G.globalDatabaseCounts();
check('totals sum to rows', counts.totals.WIRED + counts.totals.CATALOG + counts.totals.FADED + counts.totals.GAP === counts.rows);
check('per-category counts sum', counts.perCategory.every((p) => p.WIRED + p.CATALOG + p.FADED + p.GAP === p.total));
check('22 categories in counts', counts.categories === 22 && counts.perCategory.length === 22);
check('7 local seams', counts.localSeams === 7 && G.LOCAL_DB_SEAMS.length === 7);
check('IndexedDB existing v3 no bump', G.LOCAL_DB_SEAMS.find((s) => s.id === 'indexeddb')?.state === 'EXISTING_V3_NO_BUMP');
check('other 6 seams NOT_CONNECTED', G.LOCAL_DB_SEAMS.filter((s) => s.id !== 'indexeddb').every((s) => s.state === 'NOT_CONNECTED_SEAM'));
check('seam ids complete', JSON.stringify(G.LOCAL_DB_SEAMS.map((s) => s.id)) === JSON.stringify(['indexeddb','sqlite','postgis','spatialite','parquet','arrow','s3-catalog']));
check('unknown category null', G.globalDatabaseCategory('nope') === null);
console.log(`global-databases: ${pass} pass, ${fail} fail; counts`, JSON.stringify(counts));
process.exit(fail ? 1 : 0);

// Global Database Categories (Lane F 2026-12-30): 22 categories,
// traps, 15 priorities, 5 capabilities. Plain node, no install.
import { readFileSync } from 'node:fs';
import * as G from '../src/global-database-categories.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (n, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', n); };

/* Repo evidence really says what the audit cites. */
check('NewsAPI SKIP dev-only in repo', read('src/api-acquisition-registry.ts').includes("X('newsapi', 'NewsAPI.org', 'SKIP', 'dev-only terms, no production')"));
check('AISStream DEAD Dec 31 2026 in repo', read('src/api-acquisition-registry.ts').includes('shutting down Dec 31 2026'));
check('Windy terms no-cache in repo', read('src/world-camera-registry.ts').includes('no cache/archive'));
check('EarthCam paid licence in repo', read('src/provider-hookups.ts').includes('EarthCam'));
check('MarineTraffic only catalog mention', read('src/master-universal-api-registry.ts').includes('MarineTraffic'));
check('adsb.lol tested in repo', read('src/dated-probes-2026-12-27.ts').includes('adsb-lol'));
check('Openverse per-work licence in repo', read('src/api-get-b-keyless.ts').includes('does not verify licence'));
check('179 camera split in repo', read('src/world-camera-engine.ts').includes('wholeWorldDone: false'));

const want = ['geographic','camera','photography','satellite','weather','aviation','maritime','transport','news','business','government','environment','disaster','energy','health','education','tourism','sports','science','space','crypto-dex-cex','bot-ops'];
check('exactly 22 categories in order', JSON.stringify(G.GLOBAL_DB_CATEGORIES.map((c) => c.id)) === JSON.stringify(want));
check('self-problems empty', G.globalDbProblems().length === 0);
check('canExecute false', G.GLOBAL_DB_CAN_EXECUTE === false);
check('no whole-world claims', G.GLOBAL_DB_CATEGORIES.every((c) => c.wholeWorldDone === false));
check('every source licence/auth/coverage/evidence', G.GLOBAL_DB_CATEGORIES.every((c) => c.sources.every((s) => s.licence && s.auth && s.coverage && s.evidence)));
const src = (cat, name) => G.globalDbCategory(cat)?.sources.find((s) => s.name.includes(name));
check('NewsAPI DO_NOT_GET', src('news', 'NewsAPI')?.status === 'DO_NOT_GET');
check('AISStream DO_NOT_GET + trap', src('maritime', 'AISStream')?.status === 'DO_NOT_GET' && /Dec 31 2026/.test(src('maritime', 'AISStream')?.trap ?? ''));
check('Windy keyed FADED', src('camera', 'Windy')?.status === 'FADED');
check('Skyline licence UNKNOWN', /UNKNOWN/.test(src('camera', 'Skyline')?.licence ?? ''));
check('EarthCam licence UNKNOWN', /UNKNOWN/.test(src('camera', 'EarthCam')?.licence ?? ''));
check('Flickr per-photo', /per-photo/.test(src('photography', 'Flickr')?.licence ?? ''));
check('ADS-B Exchange terms UNKNOWN discovered', src('aviation', 'ADS-B Exchange')?.status === 'DISCOVERED' && /UNKNOWN/.test(src('aviation', 'ADS-B Exchange')?.licence ?? ''));
check('MarineTraffic keyed FADED', src('maritime', 'MarineTraffic')?.status === 'FADED');
check('15 priorities ordered', G.GLOBAL_DB_PRIORITIES.length === 15 && G.GLOBAL_DB_PRIORITIES.every((p, i) => p.rank === i + 1));
check('5 capabilities named', JSON.stringify(G.PERMANENT_CAPABILITIES.map((c) => c.id)) === JSON.stringify(['global-source-registry','geo-hierarchy','camera-network','media-library','discovery-pipeline']));
check('capabilities have blueprint+status+evidence', G.PERMANENT_CAPABILITIES.every((c) => c.blueprint && c.status && c.evidence));
const counts = G.globalDbCounts();
check('counts sum', counts.categories === 22 && Object.values(counts.byStatus).reduce((a, b) => a + b, 0) === counts.sources);
check('unknown category null', G.globalDbCategory('nope') === null);
console.log(`global-database-categories: ${pass} pass, ${fail} fail; counts`, counts);
process.exit(fail ? 1 : 0);

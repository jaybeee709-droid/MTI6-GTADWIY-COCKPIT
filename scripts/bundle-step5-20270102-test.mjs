/* Lane G scaleup: bundle step5 plan guard. Reads the plan module
 * + cycle8 integrate docs/config read-only; no build, no edits.
 * Run: node bundle-step5-20270102-test.mjs [cycle8-integrate-dir] */
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { CEILINGS, LADDER, judgeLadder, RECOMMENDED_SEQUENCE, FORBIDDEN_RUNGS, MEASURE_GATES, RISKS }
  from '../src/bundle-step5-20270102.ts';

let checks = 0, failures = 0;
const check = (name, ok, detail = '') => {
  checks++; if (!ok) failures++;
  console.log(`  ${ok ? 'ok' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};

/* Ceilings: current, no raise proposed (worldChunks 96 = owner ruling). */
check('ceilings entry/precache/worldChunks/largestWorld/total/css',
  CEILINGS.entryGzipKb === 665 && CEILINGS.precacheGzipKb === 680 &&
  CEILINGS.worldChunks === 96 && CEILINGS.largestWorldGzipKb === 160 &&
  CEILINGS.totalJsGzipKb === 1680 && CEILINGS.totalCssGzipKb === 16);

/* Ladder shape + measured doc values. */
check('ladder rungs 320000/120000/60000/0 in order',
  JSON.stringify(LADDER.map(r => r.minChunkSize)) === '[320000,120000,60000,0]');
check('measured chunks 86/88/94/218',
  JSON.stringify(LADDER.map(r => r.worldChunks)) === '[86,88,94,218]');
check('measured entry 642.9/643.0/614.9/565.5',
  JSON.stringify(LADDER.map(r => r.entryGzipKb)) === '[642.9,643,614.9,565.5]');
check('measured boot 781.7/781.8/753.8/704.3',
  JSON.stringify(LADDER.map(r => r.bootGzipKb)) === '[781.7,781.8,753.8,704.3]');
check('SCCs 0 every rung', LADDER.every(r => r.sccs === 0));
check('totalJs rises every rung (pre-existing OVER)',
  LADDER.every((r, i) => r.totalJsGzipKb > CEILINGS.totalJsGzipKb &&
    (i === 0 || r.totalJsGzipKb > LADDER[i - 1].totalJsGzipKb)));
check('per-rung precache/largestWorld/css UNKNOWN except 320000',
  LADDER[0].precacheGzipKb === 660.9 && LADDER[0].largestWorldGzipKb === 159.5 &&
  LADDER.slice(1).every(r => r.precacheGzipKb === null &&
    r.largestWorldGzipKb === null && r.totalCssGzipKb === null));

/* Judgements against ceiling 96. */
const j = judgeLadder();
check('verdicts CURRENT/NO_GAIN/CANDIDATE/FORBIDDEN',
  JSON.stringify(j.map(x => x.verdict)) ===
  '["CURRENT","NO_GAIN","CANDIDATE","FORBIDDEN"]', j.map(x => x.verdict).join('/'));
check('headrooms: entry 22.1 -> 50.1 at 60000; chunks 10 -> 2',
  j[0].entryHeadroomKb === 22.1 && j[2].entryHeadroomKb === 50.1 &&
  j[0].worldChunkHeadroom === 10 && j[2].worldChunkHeadroom === 2);
check('60000 boot delta -27.9, totalJs delta +8.2',
  j[2].bootDeltaVsCurrentKb === -27.9 && j[2].totalJsDeltaVsCurrentKb === 8.2);
check('0 rung chunk headroom -122 (forbidden without raise)',
  j[3].worldChunkHeadroom === -122);
check('sequence ends at 60000, 0 forbidden',
  JSON.stringify(RECOMMENDED_SEQUENCE) === '[320000,120000,60000]' &&
  JSON.stringify(FORBIDDEN_RUNGS) === '[0]');
check('gates + risks present', MEASURE_GATES.length >= 6 && RISKS.length >= 6);

/* Cross-check doc numbers against cycle8 integrate tree (read-only). */
const root = process.argv[2] ??
  path.resolve(path.dirname(new URL(import.meta.url).pathname),
    '..');
if (existsSync(path.join(root, 'vite.config.ts'))) {
  const vite = readFileSync(path.join(root, 'vite.config.ts'), 'utf8');
  const budget = readFileSync(path.join(root, 'scripts/bundle-budget.mjs'), 'utf8');
  check('cycle8 vite still experimentalMinChunkSize 320000 (plan not applied)',
    /experimentalMinChunkSize:\s*320000/.test(vite));
  check('cycle8 budget worldChunks ceiling 96, entry 665, precache 680',
    /MTI6_BUDGET_WORLD_CHUNK_COUNT',\s*96\)/.test(budget) &&
    /MTI6_BUDGET_ENTRY_GZIP_KB',\s*665\)/.test(budget) &&
    /MTI6_BUDGET_PRECACHE_JS_CSS_GZIP_KB',\s*680\)/.test(budget));
  check('vite comment carries measured ladder (642.9/86, 614.9/94, 218)',
    vite.includes('642.9') && vite.includes('614.9') && vite.includes('218'));
} else {
  console.log(`  skip cycle8 cross-check — not found at ${root} (UNMEASURED, not pass)`);
}

console.log(`bundle-step5-20270102-test: ${checks - failures}/${checks} PASS`);
process.exit(failures ? 1 : 0);

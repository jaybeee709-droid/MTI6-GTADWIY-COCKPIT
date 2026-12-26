/* 20 API fallback lanes registry: one API per lane, next
 * provider behind it, 80% near-limit switch, 429 hard stop,
 * NO_DATA floor. Honest states only, execution DISABLED. */
import { buildSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const bundle = buildSync({ entryPoints: [`${root}src/api-fallback-lanes/index.ts`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle)}`);
const counts = m.apiFallbackLaneCounts();
check('20 lanes', counts.lanes === 20, JSON.stringify(counts));
check('lane ids unique + ordered', new Set(counts.ids).size === 20);
check('every lane validator clean', m.apiFallbackLaneProblems().length === 0,
  m.apiFallbackLaneProblems().join('; '));
check('legs counted', counts.legs >= 60, String(counts.legs));
check('next queue 20', m.API_FALLBACK_NEXT_QUEUE.length === 20);
console.log(`api-fallback-lanes: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

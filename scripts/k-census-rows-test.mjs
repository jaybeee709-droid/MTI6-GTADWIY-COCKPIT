/* K census rows (Bot17): derived from Bot16 K handlers.
 * NO live fetch — local fixtures only; the module itself must
 * contain no fetch/env/key access. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORKTREE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0; let failed = 0;
const check = (name, ok) => {
  if (ok) { passed += 1; console.log(`PASS ${name}`); }
  else { failed += 1; console.log(`FAIL ${name}`); }
};

async function loadModule() {
  const entry = path.join(WORKTREE, 'src/k-census-rows.ts');
  const esbuild = path.join(WORKTREE, 'node_modules/.bin/esbuild');
  if (!existsSync(esbuild)) return import(pathToFileURL(entry).href);
  const out = path.join(
    mkdtempSync(path.join(tmpdir(), 'k-census-')), 'rows.mjs');
  execFileSync(esbuild, [entry, '--bundle', '--format=esm',
    '--platform=node', `--outfile=${out}`]);
  return import(pathToFileURL(out).href);
}

const M = await loadModule();
const R = M.K_CENSUS_ROWS;
const C = M.K_CENSUS_COUNTS;
const byAction = Object.fromEntries(R.map((r) => [r.action, r]));

check('15 legs / 14 providers / 11 families',
  R.length === 15 && M.K_CENSUS_ROW_COUNT === 15
  && C.total === 15 && C.providers === 14
  && C.providerLabels === 15 && C.families === 11);
check('exact leg set, handler order kept (RSS = feed + parse)',
  R.map((r) => r.action).join(',')
  === ['worldbank.indicator', 'unesco.indicator', 'who.indicator',
    'cdc.dataset', 'gdelt.articles', 'panoramax.search',
    'overture.catalog', 'copernicus.stac', 'digitraffic.trains',
    'wikivoyage.search', 'celestrak.group', 'dexscreener.search',
    'geckoterminal.trending', 'rss.feed', 'rss.parse'].join(',')
  && R.every((r) => r.id === `k:${r.action}`));
check('RSS two legs, one provider group',
  byAction['rss.feed'].providerGroup === 'RSS'
  && byAction['rss.parse'].providerGroup === 'RSS'
  && byAction['rss.feed'].provider !== byAction['rss.parse'].provider);
check('access counts: 13 READ_ONLY / 2 QUOTE_ONLY (DEX only)',
  C.readOnly === 13 && C.quoteOnly === 2
  && C.byAccessMode.READ_ONLY === 13
  && C.byAccessMode.QUOTE_ONLY === 2
  && R.filter((r) => r.accessMode === 'QUOTE_ONLY')
    .every((r) => r.family === 'dex-observation'));
check('method/kind counts: 13 GET, 1 POST, 1 NONE/local',
  C.byMethod.GET === 13 && C.byMethod.POST === 1
  && C.byMethod.NONE === 1 && C.network === 14
  && C.localPure === 1
  && byAction['copernicus.stac'].kind === 'NETWORK_POST'
  && byAction['rss.parse'].kind === 'LOCAL_PURE');
check('family counts sum to 15 (news 3, health 2, dex 2, rest 1)',
  Object.values(C.byFamily).reduce((s, v) => s + v, 0) === 15
  && C.byFamily['news-signals'] === 3
  && C.byFamily['health-stats'] === 2
  && C.byFamily['dex-observation'] === 2
  && ['global-indicators', 'education-stats', 'street-imagery',
    'map-data', 'earth-observation', 'transport',
    'travel-knowledge', 'orbital']
    .every((f) => C.byFamily[f] === 1));
check('honesty counts: 15 keyless/untested/probe-owed, 0 live',
  C.keyless === 15 && C.configuredUntested === 15
  && C.byState.CONFIGURED_UNTESTED === 15
  && C.probeOwed === 15 && C.fallbackEndsNoData === 15
  && C.liveClaims === 0 && C.connectionTested === 0
  && C.starRoutingAuthorized === 0
  && C.executionDisabled === 15 && C.execution === 'DISABLED'
  && M.K_CENSUS_CAN_EXECUTE === false
  && R.every((r) => r.liveClaim === false
    && r.connectionTested === false
    && r.starRoutingAuthorized === false));
check('allowlist-gated legs are exactly cdc + rss.feed',
  C.allowlistGated === 2
  && R.filter((r) => r.allowlistGated).map((r) => r.action)
    .join(',') === 'cdc.dataset,rss.feed');
check('param/maxRows totals derived (26 params, 1020 maxRows)',
  C.totalParams === 26 && C.totalMaxRows === 1020
  && R.every((r) => r.paramCount === r.params.length
    && r.attribution && r.licence && r.truth && r.upstreamHost));
check('lookup by action; unknown = undefined, never fabricated',
  M.kCensusRowByAction('who.indicator')?.provider === 'WHO GHO'
  && M.kCensusRowByAction('nope.nope') === undefined);
check('counts recount from handed-in rows (subset = 2)',
  (() => {
    const sub = M.kCensusCounts(R.slice(0, 2));
    return sub.total === 2 && sub.providers === 2
      && sub.readOnly === 2 && sub.quoteOnly === 0;
  })());
check('summary honest: 15/14/11, 0 live, DISABLED, probe 15/15',
  /15 K legs \/ 14 providers \/ 11 families/
    .test(M.kCensusSummary())
  && /0 live/.test(M.kCensusSummary())
  && /DISABLED/.test(M.kCensusSummary())
  && /15\/15/.test(M.kCensusSummary()));
check('validator clean; catches dup/promotion/orphan/drift',
  (() => {
    const dup = R.map((r) => ({ ...r, params: [...r.params] }));
    dup[1].action = dup[0].action;
    const promoted = R.map((r) => ({ ...r }));
    promoted[0].state = 'LIVE_VERIFIED';
    promoted[0].liveClaim = true;
    const short = R.slice(0, 14);
    const drift = R.map((r) => ({ ...r }));
    drift[11].accessMode = 'READ_ONLY';
    return M.kCensusProblems().length === 0
      && M.kCensusProblems(dup).length >= 1
      && M.kCensusProblems(promoted).length >= 2
      && M.kCensusProblems(short).length >= 2
      && M.kCensusProblems(drift).length >= 2;
  })());
check('builder is pure: rebuilt rows equal, params copied',
  (() => {
    const again = M.buildKCensusRows();
    again[0].params.push('mutated');
    return again.length === 15
      && again[0].action === R[0].action
      && !R[0].params.includes('mutated');
  })());

const src = readFileSync(
  path.join(WORKTREE, 'src/k-census-rows.ts'), 'utf8');
check('no fetch/env/key/execution surface in module',
  !/fetch\(|XMLHttpRequest|process\.env|import\.meta\.env/.test(src)
  && !/(api[_-]?key|authorization)\s*[:=]/i.test(src)
  && !R.some((r) => /deepseek/i.test(r.action + r.provider)));

console.log(`\nK census rows: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

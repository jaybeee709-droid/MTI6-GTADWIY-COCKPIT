/* API fallback lane 8 (NYT): shape, leg picking, honest labels.
 * Design record only — no fetch, no signup, no key, execution DISABLED.
 * Bundles with esbuild into TMPDIR (set TMPDIR to a scratch dir). */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

let pass = 0, fail = 0;
const check = (n, ok, d = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`);
  ok ? pass++ : fail++;
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const esbuild = [
  process.env.ESBUILD_BIN,
  path.join(root, 'node_modules', '.bin', 'esbuild'),
  path.join(root, '..', 'all-lane-b', 'node_modules', '.bin', 'esbuild'),
].find((p) => p && existsSync(p));
if (!esbuild) {
  console.log('FAIL esbuild binary not found (set ESBUILD_BIN)');
  process.exit(1);
}
const outDir = process.env.TMPDIR || tmpdir();
mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'api-fallback-lane-08-nyt.bundle.mjs');
execFileSync(esbuild, [
  path.join(root, 'src/api-fallback-lanes/lane-08-nyt.ts'),
  '--bundle', '--format=esm', '--platform=node', `--outfile=${outFile}`,
], { stdio: 'inherit' });
const m = await import(pathToFileURL(outFile).href);
const lane = m.API_FALLBACK_LANE;
const pick = m.pickNextLeg;
const ALL = [0, 1, 2, 3];

check('validator clean', m.laneProblems().length === 0,
  m.laneProblems().join('; '));
check('lane 8 nyt, primary NYT NOT_CONNECTED via nyt.topStories',
  lane.lane === 8 && lane.id === 'nyt'
  && lane.primary.provider === 'NYT'
  && lane.primary.status === 'NOT_CONNECTED'
  && lane.primary.gatewayActions.join(',') === 'nyt.topStories');
check('legs ordered NYT -> Guardian -> GNews -> stale cache -> NO_DATA',
  lane.legs.map((l) => l.provider).join(' -> ')
    === 'NYT -> Guardian -> GNews -> labelled stale cache -> NO_DATA',
  lane.legs.map((l) => l.provider).join(' -> '));
check('leg kinds: existing-not-chained, existing-not-chained, candidate-not-connected, cache, NO_DATA',
  lane.legs.map((l) => l.kind).join(',')
    === 'EXISTING_LEG_NOT_CHAINED,EXISTING_LEG_NOT_CHAINED,CANDIDATE_NOT_CONNECTED,CACHE,NO_DATA');
check('leg statuses honest: NOT_CONNECTED, KEY_STORED, NOT_CONNECTED, stale-only, NO_DATA',
  lane.legs.map((l) => l.status).join(',')
    === 'NOT_CONNECTED,KEY_STORED,NOT_CONNECTED,STALE_LABELLED_ONLY,NO_DATA');
check('gateway actions named per leg, terminal null',
  lane.legs.map((l) => l.gatewayAction).join(',')
    === 'nyt.topStories,guardian.search,gnews.topHeadlines,,'
  && lane.legs.at(-1).gatewayAction === null);
check('no duplicate provider; ends NO_DATA',
  new Set(lane.legs.map((l) => l.provider.toLowerCase())).size === lane.legs.length
  && lane.legs.at(-1).kind === 'NO_DATA');
check('near-limit 80% switch-before-limit and 429 hard-stop rule present',
  lane.nearLimit80 === 80
  && lane.nearLimit.thresholdPct === 80
  && lane.nearLimit.thresholdRatio === 0.8
  && lane.nearLimit.action === 'switch to next leg before limit'
  && lane.on429 === 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE');
check('execution DISABLED, no live claim',
  lane.execution === 'DISABLED' && lane.liveClaim === false);
check('honest labels: KEY_STORED not connected; fallback never proves NYT key; cache stale never live',
  /KEY_STORED is not connected/.test(lane.legs[1].honestState)
  && lane.legs.slice(1, 3).every((l) => /never proves the NYT key/.test(l.honestState))
  && /stale/.test(lane.legs[3].honestState)
  && /never labelled live/.test(lane.legs[3].honestState));
check('module self-contained: no imports, no fetch',
  !/^\s*import\s/m.test(readFileSync(
    path.join(root, 'src/api-fallback-lanes/lane-08-nyt.ts'), 'utf8'))
  && !/\bfetch\s*\(/.test(readFileSync(
    path.join(root, 'src/api-fallback-lanes/lane-08-nyt.ts'), 'utf8')));

check('pick: nothing measured connected = -1 NO_DATA (honest today)',
  pick({}) === -1
  && pick({ failedLegIndexes: [], usagePct: 10, rateLimited: false }) === -1);
check('pick: measured NYT picks primary leg 0; unknown usage does not skip it',
  pick({ availableLegIndexes: ALL, usagePct: 10 }) === 0
  && pick({ availableLegIndexes: ALL, usagePct: null }) === 0);
check('pick: usage 79% still primary; 80% near-limit switches to Guardian leg 1',
  pick({ availableLegIndexes: ALL, usagePct: 79 }) === 0
  && pick({ availableLegIndexes: ALL, usagePct: 80 }) === 1);
check('pick: NYT 429 hard-stops primary, switches to distinct Guardian leg 1',
  pick({ availableLegIndexes: ALL, usagePct: 10, rateLimited: true }) === 1);
check('pick: Guardian not measured skips KEY_STORED leg to measured GNews',
  pick({ availableLegIndexes: [2, 3], usagePct: null }) === 2);
check('pick: failed legs never retried, walks NYT -> Guardian -> GNews -> cache',
  pick({ availableLegIndexes: ALL, failedLegIndexes: [0] }) === 1
  && pick({ availableLegIndexes: ALL, failedLegIndexes: [0, 1] }) === 2
  && pick({ availableLegIndexes: ALL, failedLegIndexes: [0, 1, 2] }) === 3);
check('pick: 429 on Guardian hard-stops that leg too, lands on GNews',
  pick({ availableLegIndexes: ALL, failedLegIndexes: [0],
    rateLimitedLegIndexes: [1] }) === 2);
check('pick: exhausted (incl. cache) returns -1 NO_DATA, never the NO_DATA index',
  pick({ availableLegIndexes: ALL, failedLegIndexes: [0, 1, 2, 3] }) === -1
  && pick({ availableLegIndexes: [...ALL, 4], failedLegIndexes: [0, 1, 2, 3],
    usagePct: 100, rateLimited: true }) === -1);
check('pick: near-limit + fallback failures still lands on stale cache, then NO_DATA',
  pick({ availableLegIndexes: ALL, failedLegIndexes: [1, 2], usagePct: 95 }) === 3
  && pick({ availableLegIndexes: ALL, failedLegIndexes: [1, 2, 3], usagePct: 95 }) === -1);

console.log(`\napi-fallback-lane-08: ${pass}/${pass + fail} passed`);
if (fail) process.exit(1);

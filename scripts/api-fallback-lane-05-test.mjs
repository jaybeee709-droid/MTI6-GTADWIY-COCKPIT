/**
 * Lane 5/20 (OpenWeather) fallback descriptor test.
 * Bundles the TS lane file with esbuild into TMPDIR, then asserts the
 * chain, the 429 / near-limit routing, and that laneProblems() rejects
 * any card / pay-per-call tier leg. No network, no keys.
 *
 * Run: TMPDIR=~/workspace/mti6/tmp-api-fallback-lane05 \
 *   node scripts/api-fallback-lane-05-test.mjs
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const entry = join(repoRoot, 'src/api-fallback-lanes/lane-05-openweather.ts');
const outDir = join(process.env.TMPDIR || tmpdir(), 'api-fallback-lane-05-test');
mkdirSync(outDir, { recursive: true });
const outfile = join(outDir, 'lane-05-openweather.mjs');

function findEsbuild() {
  const candidates = [
    process.env.ESBUILD_BIN,
    join(repoRoot, 'node_modules/.bin/esbuild'),
  ].filter(Boolean);
  // Sibling worktrees share installs; use one only if this checkout has none.
  try {
    for (const name of readdirSync(resolve(repoRoot, '..'))) {
      candidates.push(join(resolve(repoRoot, '..'), name, 'node_modules/.bin/esbuild'));
    }
  } catch { /* no siblings: fall through to the error below */ }
  return candidates.find((c) => existsSync(c));
}

const esbuild = findEsbuild();
if (!esbuild) {
  console.error('FAIL: esbuild not found (set ESBUILD_BIN or install dev deps)');
  process.exit(1);
}
execFileSync(esbuild, [entry, '--bundle', '--format=esm', '--platform=node', `--outfile=${outfile}`], {
  stdio: 'inherit',
  env: { ...process.env, TMPDIR: process.env.TMPDIR || tmpdir() },
});

const { API_FALLBACK_LANE: lane, pickNextLeg, laneProblems, LANE_05_CACHE_MAX_AGE_MS } =
  await import(pathToFileURL(outfile).href);

let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) { passed += 1; console.log(`ok - ${name}`); }
  else { failed += 1; console.error(`FAIL - ${name}`); }
}
const clone = () => JSON.parse(JSON.stringify(lane));

// --- descriptor shape ---
check('lane is 5 / openweather', lane.lane === 5 && lane.id === 'openweather');
check('primary is openweather.current RECORDED_LIVE dated',
  lane.primary.action === 'openweather.current'
  && lane.primary.state === 'RECORDED_LIVE'
  && lane.primary.recordedAt === '2026-12-18'
  && lane.primary.tier === 'FREE_CURRENT_ONLY'
  && lane.primary.neverOneCall === true);
check('legs ordered primary -> candidate -> cache -> NO_DATA',
  lane.legs.map((l) => l.kind).join(',')
  === 'EXISTING_RUNTIME,CANDIDATE_NOT_CONNECTED,CACHE,NO_DATA');
check('fallback candidate is keyless Open-Meteo, not connected',
  lane.legs[1].provider === 'open-meteo'
  && lane.legs[1].keyless === true
  && lane.legs[1].state === 'CANDIDATE_NOT_CONNECTED');
check('nearLimit is 80%', lane.nearLimit === 0.8 && lane.nearLimitPercent === 80);
check('on429 hard-stops, never retries, switches distinct provider once',
  lane.on429 === 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE');
check('execution DISABLED and no live claim anywhere',
  lane.execution === 'DISABLED' && lane.liveClaim === false
  && lane.legs.every((l) => l.liveClaim === false));
check('weather never invented, terminal NO_DATA',
  lane.weatherNeverInvented === true && lane.legs.at(-1).kind === 'NO_DATA');
check('own laneProblems() is clean', laneProblems().length === 0);

// --- routing ---
check('default picks primary', pickNextLeg().id === 'openweather-current');
check('usage 79% still picks primary',
  pickNextLeg({ usageFractionByLegId: { 'openweather-current': 0.79 } }).id === 'openweather-current');
check('usage 80% switches off primary (candidate unconnected, no cache -> NO_DATA)',
  pickNextLeg({ usageFractionByLegId: { 'openweather-current': 0.8 } }).kind === 'NO_DATA');
check('429 on primary, candidate unconnected, no cache -> NO_DATA (never retry)',
  pickNextLeg({ rateLimitedLegIds: ['openweather-current'] }).kind === 'NO_DATA');
check('429 on primary switches ONCE to distinct provider when candidate connected',
  pickNextLeg({
    rateLimitedLegIds: ['openweather-current'],
    connectedLegIds: ['open-meteo-current'],
  }).id === 'open-meteo-current');
check('failed primary + fresh cache -> CACHE leg',
  pickNextLeg({ failedLegIds: ['openweather-current'], cacheAvailable: true, cacheAgeMs: 60_000 }).kind === 'CACHE');
check('429 primary + fresh cache -> CACHE (no new provider call)',
  pickNextLeg({ rateLimitedLegIds: ['openweather-current'], cacheAvailable: true, cacheAgeMs: 60_000 }).kind === 'CACHE');
check('expired cache -> NO_DATA, never stale-as-fresh',
  pickNextLeg({
    failedLegIds: ['openweather-current'],
    cacheAvailable: true,
    cacheAgeMs: LANE_05_CACHE_MAX_AGE_MS + 1,
  }).kind === 'NO_DATA');
check('candidate connected but also 429 -> NO_DATA',
  pickNextLeg({
    rateLimitedLegIds: ['openweather-current', 'open-meteo-current'],
    connectedLegIds: ['open-meteo-current'],
  }).kind === 'NO_DATA');

// --- laneProblems rejects bad descriptors ---
const withForbidden = clone();
withForbidden.legs.splice(1, 0, {
  id: 'openweather-onecall', provider: 'openweather', kind: 'EXISTING_LEG_NOT_CHAINED',
  action: 'openweather.onecall', state: 'CANDIDATE_NOT_CONNECTED',
  keyless: false, liveClaim: false, note: 'card tier',
});
check('laneProblems rejects a One Call leg',
  laneProblems(withForbidden).some((p) => p.includes('forbidden')));

const withForbiddenSpelled = clone();
withForbiddenSpelled.legs[1] = {
  ...withForbiddenSpelled.legs[1], id: 'one-call', action: 'openweather.one_call',
};
check('laneProblems rejects one_call spelling variants',
  laneProblems(withForbiddenSpelled).some((p) => p.includes('forbidden')));

const liveClaimed = clone();
liveClaimed.liveClaim = true;
check('laneProblems rejects an unmeasured live claim', laneProblems(liveClaimed).length > 0);

const noTerminal = clone();
noTerminal.legs = noTerminal.legs.slice(0, -1);
check('laneProblems rejects a chain not ending in NO_DATA', laneProblems(noTerminal).length > 0);

const sameProvider = clone();
sameProvider.legs[1] = { ...sameProvider.legs[1], provider: 'openweather' };
check('laneProblems rejects same-provider fallback', laneProblems(sameProvider).length > 0);

const execOn = clone();
execOn.execution = 'ENABLED';
check('laneProblems rejects execution not DISABLED', laneProblems(execOn).length > 0);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);

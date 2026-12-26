// Lane 4/20 API fallback — Alpha Vantage -> Finnhub -> NO_DATA.
// Esbuild pattern: bundle the TS lane module into TMPDIR (writes
// nothing into the repo), import it, assert the declared order,
// honest states, near-limit / 429 picker rules, and that
// execution stays DISABLED with no live claim.
// Run: TMPDIR=~/workspace/mti6/tmp-api-fallback-lane04 \
//   node scripts/api-fallback-lane-04-test.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORKTREE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Resolve esbuild: env override, this worktree, then any sibling
// worktree that has node_modules installed (worktrees share the
// repo but not node_modules).
function findEsbuild() {
  const candidates = [
    process.env.ESBUILD_BIN,
    path.join(WORKTREE, 'node_modules', '.bin', 'esbuild'),
  ].filter(Boolean);
  const parent = path.dirname(WORKTREE);
  try {
    for (const name of readdirSync(parent)) {
      candidates.push(path.join(parent, name, 'node_modules', '.bin', 'esbuild'));
    }
  } catch { /* sibling scan is best-effort */ }
  return candidates.find((c) => existsSync(c)) ?? null;
}

const esbuild = findEsbuild();
if (!esbuild) {
  console.error('FAIL api-fallback-lane-04: esbuild binary not found (set ESBUILD_BIN)');
  process.exit(1);
}

const out = path.join(
  mkdtempSync(path.join(tmpdir(), 'api-fallback-lane04-')),
  'lane-04-alphavantage.mjs',
);
execFileSync(esbuild, [
  path.join(WORKTREE, 'src/api-fallback-lanes/lane-04-alphavantage.ts'),
  '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`,
], { stdio: 'pipe' });
const m = await import(pathToFileURL(out).href);

let pass = 0, fail = 0;
const check = (name, cond, detail = '') => {
  if (cond) { pass++; console.log(`ok - ${name}`); }
  else { fail++; console.log(`FAIL - ${name}${detail ? ` :: ${detail}` : ''}`); }
};

const lane = m.API_FALLBACK_LANE;
check('lane identity 4/alphavantage/Alpha Vantage',
  lane.lane === 4 && lane.id === 'alphavantage' && lane.primary === 'Alpha Vantage');
check('execution DISABLED, no live claim',
  lane.execution === 'DISABLED' && lane.liveClaim === false);
check('near-limit 80% switch early, quota tiny (25/day)',
  lane.nearLimit.thresholdPct === 80
  && lane.nearLimit.action === 'switch early, quota tiny'
  && lane.quotaPerDay === 25);
check('on429 hard stop, distinct provider once',
  lane.on429 === 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE');

check('legs ordered Alpha -> Finnhub -> NO_DATA',
  lane.legs.length === 3
  && lane.legs[0].provider === 'Alpha Vantage'
  && lane.legs[1].provider === 'Finnhub'
  && lane.legs[2].provider === 'NO_DATA');
check('primary EXISTING_RUNTIME alphavantage.quote RECORDED_LIVE dated',
  lane.legs[0].kind === 'EXISTING_RUNTIME'
  && lane.legs[0].gatewayAction === 'alphavantage.quote'
  && lane.legs[0].honestState === 'RECORDED_LIVE'
  && /2026-12-26/.test(lane.legs[0].trigger)
  && /25\/day/.test(lane.legs[0].trigger));
check('Finnhub EXISTING_LEG_NOT_CHAINED finnhub.quote RECORDED_LIVE dated',
  lane.legs[1].kind === 'EXISTING_LEG_NOT_CHAINED'
  && lane.legs[1].gatewayAction === 'finnhub.quote'
  && lane.legs[1].honestState === 'RECORDED_LIVE'
  && /not yet chained/.test(lane.legs[1].trigger));
check('terminal NO_DATA leg has no gateway action',
  lane.legs[2].kind === 'NO_DATA'
  && lane.legs[2].gatewayAction === null
  && lane.legs[2].honestState === 'NO_DATA');
check('every leg carries provider/kind/gatewayAction/honestState/trigger',
  lane.legs.every((l) => 'provider' in l && 'kind' in l && 'gatewayAction' in l
    && 'honestState' in l && 'trigger' in l));
check('kinds all from the allowed set',
  lane.legs.every((l) => ['EXISTING_RUNTIME', 'EXISTING_LEG_NOT_CHAINED',
    'CANDIDATE_NOT_CONNECTED', 'CACHE', 'NO_DATA'].includes(l.kind)));

const pick = (input) => m.pickNextLeg(input);
check('fresh pick is primary Alpha Vantage (index 0)',
  pick({})?.index === 0 && pick({})?.provider === 'Alpha Vantage'
  && pick()?.index === 0);
check('unknown usage (null/NaN) does not force a switch: UNKNOWN is not 0 and not near-limit',
  pick({ usagePct: null })?.index === 0 && pick({ usagePct: NaN })?.index === 0);
check('usage 79% still primary; 80% switches early to Finnhub',
  pick({ usagePct: 79 })?.index === 0 && pick({ usagePct: 80 })?.index === 1
  && pick({ usagePct: 100 })?.provider === 'Finnhub');
check('429 hard-stops primary even if not marked failed',
  pick({ rateLimited: true })?.index === 1 && pick({ rateLimited: true })?.provider === 'Finnhub');
check('primary failed -> Finnhub; both failed -> NO_DATA terminal',
  pick({ failedLegIndexes: [0] })?.index === 1
  && pick({ failedLegIndexes: [0, 1] })?.index === 2
  && pick({ failedLegIndexes: [0, 1] })?.kind === 'NO_DATA');
check('429 + Finnhub failed -> NO_DATA, never retry Alpha',
  pick({ failedLegIndexes: [1], rateLimited: true })?.kind === 'NO_DATA');
check('near-limit + Finnhub failed -> NO_DATA, quota preserved',
  pick({ failedLegIndexes: [1], usagePct: 95 })?.kind === 'NO_DATA');
check('all legs failed incl. NO_DATA -> null (no loop)',
  pick({ failedLegIndexes: [0, 1, 2] }) === null);
check('garbage failed indexes ignored, no crash',
  pick({ failedLegIndexes: [-1, 99, 1.5, 'x'] })?.index === 0
  && pick({ failedLegIndexes: null })?.index === 0);
check('picked leg is a copy with index, lane legs unmutated',
  (() => { const p = pick({}); p.provider = 'mutated'; return lane.legs[0].provider === 'Alpha Vantage'; })());

check('laneProblems() is empty', Array.isArray(m.laneProblems()) && m.laneProblems().length === 0,
  JSON.stringify(m.laneProblems()));

console.log(`api-fallback-lane-04: ${pass} pass, ${fail} fail`);
process.exit(fail === 0 ? 0 : 1);

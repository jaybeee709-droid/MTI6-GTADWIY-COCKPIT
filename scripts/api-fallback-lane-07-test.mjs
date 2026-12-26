/* Lane 7/20 API fallback — GNews. Pure logic via esbuild bundle.
 * Pins: GNews NOT_CONNECTED ~100/day primary, Guardian KEY_STORED
 * -> NYT NOT_CONNECTED -> NO_DATA, near-limit-80 step-down, 429
 * hard-stop / never-retry / switch-distinct-once, execution
 * DISABLED, no live claim. No fetch, no keys. */
import assert from 'node:assert';
import { buildSync } from 'esbuild';

const out = buildSync({
  entryPoints: [
    new URL('../src/api-fallback-lanes/lane-07-gnews.ts', import.meta.url).pathname,
  ],
  bundle: true, format: 'esm', write: false, logLevel: 'silent',
}).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(out)}`);

let n = 0;
const ok = (c, label) => { assert(c, label); n++; };
const lane = m.API_FALLBACK_LANE;

// Shape + honest statuses
ok(lane.lane === 7 && lane.id === 'gnews', 'lane 7 / gnews');
ok(lane.primary.provider === 'gnews' && lane.primary.action === 'gnews.topHeadlines',
  'primary gnews.topHeadlines');
ok(lane.primary.status === 'NOT_CONNECTED', 'primary NOT_CONNECTED');
ok(lane.primary.freeQuotaPerDayApprox === 100, 'primary free ~100/day');
ok(lane.legs.map((l) => `${l.provider}:${l.status}`).join('>') ===
  'gnews:NOT_CONNECTED>guardian:KEY_STORED>nyt:NOT_CONNECTED>null:NO_DATA',
  'chain Guardian KEY_STORED -> NYT NOT_CONNECTED -> NO_DATA');
ok(lane.legs[1].action === 'guardian.search' && lane.legs[2].action === 'nyt.topStories',
  'fallback actions recorded');
ok(lane.execution === 'DISABLED' && lane.liveClaim === false, 'execution DISABLED, no live claim');
ok(lane.legs.every((l) => l.execution === 'DISABLED' && l.liveClaim === false),
  'every leg DISABLED / not live');
ok(new Set(lane.legs.map((l) => l.provider).filter(Boolean)).size === 3,
  'providers distinct');
assert.deepEqual(m.laneProblems(), []); n++;

// Near-limit 80
ok(lane.nearLimit80.thresholdPercent === 80 && lane.nearLimit80.thresholdRatio === 0.8 &&
  lane.nearLimit80.triggerAtCallsApprox === 80, 'nearLimit80 = 80% of ~100');
ok(m.isNearLimit80(79) === false && m.isNearLimit80(80) === true &&
  m.isNearLimit80(100) === true, 'near-limit boundary 79/80/100');
ok(m.isNearLimit80(null) === false && m.isNearLimit80(undefined) === false &&
  m.isNearLimit80(90, null) === false, 'unknown usage/quota is not near-limit');
ok(m.pickNextLeg({ primaryUsedToday: 79 }).provider === 'gnews', '79/day stays primary');
ok(m.pickNextLeg({ primaryUsedToday: 80 }).provider === 'guardian',
  '80/day steps down to Guardian before exhaustion');

// pickNextLeg chain
ok(m.pickNextLeg().provider === 'gnews', 'initial pick is primary');
ok(m.pickNextLeg({ currentProvider: 'gnews' }).provider === 'guardian', 'next after GNews');
ok(m.pickNextLeg({ currentProvider: 'guardian', triedProviders: ['gnews'] }).provider === 'nyt',
  'next after Guardian is NYT');
ok(m.pickNextLeg({ triedProviders: ['gnews', 'guardian', 'nyt'] }).status === 'NO_DATA',
  'exhausted chain ends NO_DATA');
ok(m.pickNextLeg({ failedProviders: ['gnews', 'guardian'] }).provider === 'nyt',
  'failures skip to next distinct leg');
ok(m.pickNextLeg({ triedProviders: ['nyt', 'guardian'] }).provider === 'gnews',
  'untried primary still pickable (order preserved)');

// 429: hard stop, never retry, switch distinct once
ok(lane.on429 === 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE',
  'on429 policy exact');
ok(m.pickNextLeg({ currentProvider: 'gnews', rateLimitedProviders: ['gnews'] }).provider ===
  'guardian', '429 on GNews switches to distinct Guardian');
ok(m.pickNextLeg({ rateLimitedProviders: ['gnews', 'guardian'] }).provider === 'nyt',
  'rate-limited providers never re-picked');
ok(m.pickNextLeg({
  currentProvider: 'guardian', rateLimitedProviders: ['gnews', 'guardian'],
  switchedOn429: true,
}).status === 'NO_DATA', 'second 429 after a 429 switch ends NO_DATA (switch once)');
ok(m.pickNextLeg({ rateLimitedProviders: ['gnews', 'guardian', 'nyt'] }).status === 'NO_DATA',
  'all rate-limited ends NO_DATA, no retry loop');

// laneProblems actually bites on mutated copies
const clone = () => JSON.parse(JSON.stringify(lane));
const bad1 = clone(); bad1.liveClaim = true;
ok(m.laneProblems(bad1).some((p) => p.includes('liveClaim')), 'problems: live claim caught');
const bad2 = clone(); bad2.legs[1].status = 'NOT_CONNECTED';
ok(m.laneProblems(bad2).some((p) => p.includes('KEY_STORED')), 'problems: Guardian status pinned');
const bad3 = clone(); bad3.legs[2].provider = 'guardian';
ok(m.laneProblems(bad3).length >= 2, 'problems: duplicate provider caught');
const bad4 = clone(); bad4.on429 = 'RETRY';
ok(m.laneProblems(bad4).some((p) => p.includes('on429')), 'problems: retry-on-429 caught');
const bad5 = clone(); bad5.legs.pop();
ok(m.laneProblems(bad5).some((p) => p.includes('NO_DATA') || p.includes('exactly')),
  'problems: missing NO_DATA terminal caught');

console.log(`api-fallback-lane-07-gnews ${n}/${n} checks passed`);

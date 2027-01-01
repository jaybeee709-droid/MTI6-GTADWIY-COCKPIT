/* Server bot runtime tests — mock fetch + in-memory store.
 * No network, no Netlify Blobs, no keys. */
import {
  runServerBotTick, readServerBotStatus,
  handleBotsTick, handleBotsServerStatus, handleBotsServerRuns,
  TRIBE_PRINCIPALS, MIN_TICK_INTERVAL_MS, API_DISCOVERY_CATALOG,
  TICK_LOCK_KEY, TICK_LOCK_TTL_MS, TICK_FAILURE_KEY, TICK_BUDGET_LABEL, TICK_UPSTREAM_CALL_CAP,
  TICK_DEADLINE_MS, TICK_ATTEMPT_KEY, TICK_TOTAL_BUDGET_MS,
  practiceEvidenceSummary, summarizePracticeHistory,
} from '../netlify/functions/mti6-bot-runtime-core.mjs';

let passed = 0, failed = 0;
function check(name, cond) {
  if (cond) { passed++; } else { failed++; console.log('FAIL:', name); }
}

function memStore() {
  const m = new Map();
  const etags = new Map();
  let seq = 0;
  const put = (k, v) => { m.set(k, structuredClone(v)); etags.set(k, 'etag-' + (++seq)); };
  return {
    async getJSON(k) { return m.has(k) ? structuredClone(m.get(k)) : null; },
    async setJSON(k, v) { put(k, v); },
    // Conditional-write primitives mirroring the Blobs adapter.
    async getJSONWithEtag(k) {
      return m.has(k) ? { value: structuredClone(m.get(k)), etag: etags.get(k) } : null;
    },
    async setJSONIfAbsent(k, v) { if (m.has(k)) return false; put(k, v); return true; },
    async setJSONIfMatch(k, v, etag) {
      if (!m.has(k) || etags.get(k) !== etag) return false; put(k, v); return true;
    },
    async delete(k) { m.delete(k); etags.delete(k); },
    _map: m,
  };
}

let quoteOut = '57838594';
let upstreamFetchCount = 0;
const fetchImpl = async (url) => {
  upstreamFetchCount += 1;
  const u = String(url);
  if (u.includes('api.jup.ag')) {
    return Response.json({ outAmount: quoteOut, inAmount: '1000000000', otherAmountThreshold: '57549401', slippageBps: 50, router: 'metis', mode: 'ultra', routePlan: [{}] });
  }
  if (u.includes('dexscreener')) {
    return Response.json({ pairs: [
      { chainId: 'solana', dexId: 'raydium', liquidity: { usd: 5000000 }, volume: { h24: 900000 } },
      { chainId: 'base', dexId: 'aerodrome', liquidity: { usd: 72000000 }, volume: { h24: 1 } },
    ] });
  }
  if (u.includes('coingecko')) {
    return Response.json({ bitcoin: { usd: 97000 }, ethereum: { usd: 3400 }, solana: { usd: 57.8 } });
  }
  if (u.includes('geckoterminal')) return Response.json({ data: [{ attributes: { name: 'WETH/USDC', reserve_in_usd: '1000000' } }] });
  if (u.includes('llama.fi')) return Response.json([{ name: 'Ethereum', tvl: 100000000000 }]);
  if (u.includes('solana.com') || u.includes('publicnode')) return Response.json({ jsonrpc: '2.0', id: 1, result: 12345 });
  if (u.includes('mempool.space')) return new Response('900000');
  if (u.includes('curve.finance')) return Response.json({ data: { poolData: [{ name: '3pool', usdTotal: 160000000 }] } });
  if (u.includes('dydx.trade')) return Response.json({ markets: { 'BTC-USD': { ticker: 'BTC-USD', oraclePrice: '97000' } } });
  return Response.json({ ok: true }); // API discovery keyless probes
};
const deps = (now) => ({ fetchImpl, coingeckoKey: 'test-key-not-real', now, sleep: async () => {} });

const store = memStore();
const t0 = Date.parse('2026-12-12T08:35:00Z');

/* status before any tick: honest NOT_YET_RUN */
let status = await readServerBotStatus({ store, now: t0 });
check('pre-tick NOT_YET_RUN', status.state === 'NOT_YET_RUN' && status.tickCount === 0 && status.latest === null);
check('schedule honesty note', /published production/.test(status.scheduleNote));
check('execution disabled', status.execution === 'DISABLED');

/* first tick */
const r1 = await runServerBotTick({ store, trigger: 'muse-cron', deployContext: 'deploy-preview', deps: deps(t0) });
check('tick1 ran', r1.ran === true && r1.run.tickIndex === 1);
check('tick1 supervisor STAR', r1.run.supervisor === 'STAR');
check('tick1 ALL 12 principals + 12 workers', r1.run.tasks.length === 12 && new Set(r1.run.tasks.map(t=>t.principal)).size === 12 && r1.run.workers.length === 12 && r1.run.enabledBots.totalEnabled === 25);
check('principals canonical', r1.run.tasks.every((t) => TRIBE_PRINCIPALS.includes(t.principal)));
check('quote observed', r1.run.tasks.find(t=>t.kind==='DEX_PRACTICE_QUOTE').state === 'OBSERVED' && Math.abs(r1.run.tasks.find(t=>t.kind==='DEX_PRACTICE_QUOTE').quoteUsdc - 57.838594) < 1e-9);
check('first quote WOULD_SKIP', r1.run.tasks.find(t=>t.kind==='DEX_PRACTICE_QUOTE').practiceSignal === 'WOULD_SKIP');
check('dex research solana only', /1 Solana pairs/.test(r1.run.tasks.find(t=>t.kind==='DEX_PAIR_RESEARCH').evidence));
check('market observed', /BTC \$97,000/.test(r1.run.tasks.find(t=>t.kind==='MARKET_RESEARCH').evidence));
check('api discovery catalog 36 all domains', API_DISCOVERY_CATALOG.length === 36 && ['CRYPTO','EARNINGS','WORLD'].every(d => API_DISCOVERY_CATALOG.some(c => c.domain === d)));
check('api discovery assigned all 12 STAR supervised', r1.run.tasks.every(t => t.apiDiscovery && t.apiDiscovery.supervisor === 'STAR') && r1.run.apiDiscoverySummary.assigned === 12 && r1.run.apiDiscoverySummary.catalogSize === 36);
check('api discovery keyless observed + free-key queued honest', r1.run.apiDiscoverySummary.keylessObserved > 0 && r1.run.tasks.filter(t=>t.apiDiscovery.acquisitionState==='EXISTING_ACCOUNT_CHECK').every(t=>/existing accounts/.test(t.apiDiscovery.evidence) && /No auth bypass/.test(t.apiDiscovery.evidence)));
check('no execution anywhere', JSON.stringify(r1.run).includes('"execution":"DISABLED"') && !/EXECUTED|signedTransaction|privateKey/.test(JSON.stringify(r1.run)));

/* rate limit */
const rSoon = await runServerBotTick({ store, trigger: 'app', deployContext: 'deploy-preview', deps: deps(t0 + 60_000) });
check('too soon refused', rSoon.ran === false && rSoon.reason === 'TOO_SOON');

/* second tick after interval, quote moved >0.5% -> WOULD_WATCH */
quoteOut = '58500000';
const r2 = await runServerBotTick({ store, trigger: 'muse-cron', deployContext: 'deploy-preview', deps: deps(t0 + MIN_TICK_INTERVAL_MS + 1000) });
check('tick2 ran', r2.ran === true && r2.run.tickIndex === 2);
check('moved quote WOULD_WATCH', r2.run.tasks.find(t=>t.kind==='DEX_PRACTICE_QUOTE').practiceSignal === 'WOULD_WATCH');
check('kind rotation changes principal', r2.run.tasks.find(t=>t.kind==='DEX_PRACTICE_QUOTE').principal !== r1.run.tasks.find(t=>t.kind==='DEX_PRACTICE_QUOTE').principal);

/* status after ticks */
status = await readServerBotStatus({ store, now: t0 + MIN_TICK_INTERVAL_MS + 2000 });
check('status RUNNING_VIA_DRIVER (muse-cron, not Netlify schedule)', status.state === 'RUNNING_VIA_DRIVER' && status.tickCount === 2);
check('single runtime record persisted', !!store._map.get('runtime') && !store._map.has('state') && !store._map.has('latest'));
status = await readServerBotStatus({ store, now: t0 + 3 * 60 * 60 * 1000 });
check('status STALE when old', status.state === 'STALE');

/* gateway handlers */
const storeFactory = () => store;
let res = await handleBotsTick({ trigger: 'bogus' }, { storeFactory, deployContext: 'deploy-preview', deps: deps(t0 + 2 * MIN_TICK_INTERVAL_MS) });
check('bad trigger 400', res.status === 400);
res = await handleBotsTick({ seedPhrase: 'x' }, { storeFactory, deployContext: 'deploy-preview', deps: deps(t0) });
let body = await res.json();
check('seed refused READ_ONLY', res.status === 400 && body.error.code === 'READ_ONLY');
res = await handleBotsServerStatus({}, { storeFactory });
body = await res.json();
check('status handler ok', body.ok && body.data.tickCount === 2);
res = await handleBotsServerRuns({ limit: 1 }, { storeFactory });
body = await res.json();
check('runs handler limit', body.ok && body.data.runs.length === 1 && body.data.runs[0].tickIndex === 2);
res = await handleBotsServerRuns({ limit: 999 }, { storeFactory });
check('runs bad limit 400', res.status === 400);

/* store unavailable honesty */
res = await handleBotsServerStatus({}, { storeFactory: () => { throw new Error('no blobs'); } });
body = await res.json();
check('store unavailable honest', body.ok && body.data.state === 'STORE_UNAVAILABLE' && body.data.tickCount === null);
res = await handleBotsTick({ trigger: 'app' }, { storeFactory: () => { throw new Error('no blobs'); }, deployContext: 'x', deps: deps(t0) });
check('tick store unavailable 503', res.status === 503);

/* upstream failure invents nothing */
const deadStore = memStore();
const dead = await runServerBotTick({
  store: deadStore, trigger: 'manual', deployContext: 'deploy-preview',
  deps: { fetchImpl: async () => { throw new Error('down'); }, coingeckoKey: null, now: t0, sleep: async () => {} },
});
check('dead upstream honest all 12', dead.run.tasks.length === 12 && dead.run.tasks.every(t=>['NO_DATA','NOT_CONFIGURED','OBSERVED'].includes(t.state)) && dead.run.tasks.find(t=>t.kind==='MARKET_RESEARCH').state === 'NOT_CONFIGURED');

/* practice evidence depth */
check('tick1 evidence summary counts + quote delta UNKNOWN null',
  r1.run.practiceEvidenceSummary.tasksRecorded === 12
  && r1.run.practiceEvidenceSummary.quoteDeltaPct === null
  && r1.run.practiceEvidenceSummary.wouldSkip === 1
  && r1.run.practiceEvidenceSummary.execution === 'DISABLED');
check('tick2 evidence quote delta measured arithmetic only',
  typeof r2.run.practiceEvidenceSummary.quoteDeltaPct === 'number'
  && Math.abs(r2.run.practiceEvidenceSummary.quoteDeltaPct - ((58.5 - 57.838594) / 57.838594) * 100) < 1e-9
  && r2.run.practiceEvidenceSummary.wouldWatch === 1);
check('no score/winrate/pnl in evidence summary',
  !/score|winrate|pnl|profit/i.test(JSON.stringify(r2.run.practiceEvidenceSummary).replace(/no score, winrate[^"]*/i, '')));
check('dead upstream lesson candidates recorded, deduped by kind+state',
  dead.run.practiceEvidenceSummary.lessonCandidates.length > 0
  && dead.run.practiceEvidenceSummary.lessonCandidates.every((c) => c.execution === 'DISABLED')
  && new Set(dead.run.practiceEvidenceSummary.lessonCandidates.map((c) => c.kind + c.state)).size
     === dead.run.practiceEvidenceSummary.lessonCandidates.length);
const hist = summarizePracticeHistory([r2.run, r1.run]);
check('history evidence aggregates recorded ticks only',
  hist.ticksRecorded === 2 && hist.tasksRecorded === 24
  && hist.quoteObservations === 2 && Math.abs(hist.lastQuoteUsdc - 58.5) < 1e-9
  && hist.wouldWatch === 1 && hist.wouldSkip === 1);
check('empty history quote UNKNOWN null, never zero',
  summarizePracticeHistory([]).lastQuoteUsdc === null
  && summarizePracticeHistory([]).ticksRecorded === 0);
check('status carries practice evidence history',
  status.practiceEvidence === undefined || typeof status.practiceEvidence.ticksRecorded === 'number');
const status2 = await readServerBotStatus({ store, now: t0 + MIN_TICK_INTERVAL_MS + 3000 });
check('status practiceEvidence from recorded history',
  status2.practiceEvidence.ticksRecorded === 2 && status2.practiceEvidence.tasksRecorded === 24);
check('pure summary unmeasured quote stays null',
  practiceEvidenceSummary([{ principal: 'JUDAH', kind: 'DEX_PRACTICE_QUOTE', state: 'NO_DATA', quoteUsdc: null }], 57).quoteDeltaPct === null);

/* per-principal + lesson-candidate + kind-coverage evidence */
check('history byPrincipal: 12 canonical order, tasks sum, never ranked fields',
  hist.byPrincipal.length === 12
  && hist.byPrincipal[0].principal === 'JUDAH'
  && hist.byPrincipal[11].principal === 'BENJAMIN'
  && hist.byPrincipal.reduce((a, x) => a + x.tasks, 0) === 24
  && hist.byPrincipal.every((x) => x.tasks === 2 && x.lastTickIndex === 2
    && !('score' in x) && !('winrate' in x) && !('rank' in x) && x.execution === 'DISABLED'));
check('history byKind + kindCoverage measured from records',
  Object.values(hist.byKind).reduce((a, b) => a + b, 0) === 24
  && hist.kindCoverage.totalKinds === 12
  && hist.kindCoverage.recorded.length + hist.kindCoverage.notYetRecorded.length === 12
  && hist.kindCoverage.recorded.includes('DEX_PRACTICE_QUOTE'));
const deadHist = summarizePracticeHistory([dead.run]);
check('lesson candidate summary aggregates kind+state with principals + tick',
  deadHist.lessonCandidateSummary.length === dead.run.practiceEvidenceSummary.lessonCandidates.length
  && deadHist.lessonCandidateSummary.every((c) => c.count >= 1 && c.principals.length >= 1
    && c.lastTickIndex === 1 && c.execution === 'DISABLED')
  && deadHist.byPrincipal.reduce((a, x) => a + x.lessonCandidates, 0)
     === dead.run.practiceEvidenceSummary.lessonCandidates.length);
const legacyRun = { tickIndex: 7, tasks: [
  { principal: 'JUDAH', kind: 'MARKET_RESEARCH', state: 'NOT_CONFIGURED' },
  { principal: 'GAD', kind: 'MARKET_RESEARCH', state: 'NOT_CONFIGURED' },
  { principal: 'LEVI', kind: 'DEX_PRACTICE_QUOTE', state: 'OBSERVED', quoteUsdc: 50 },
] };
const legacyHist = summarizePracticeHistory([legacyRun]);
check('legacy run without summary derives deduped candidates, quote measured',
  legacyHist.lessonCandidateSummary.length === 1
  && legacyHist.lessonCandidateSummary[0].kind === 'MARKET_RESEARCH'
  && legacyHist.lessonCandidateSummary[0].count === 1
  && legacyHist.lessonCandidateSummary[0].lastTickIndex === 7
  && legacyHist.lastQuoteUsdc === 50
  && legacyHist.kindCoverage.notYetRecorded.length === 10);
check('empty history per-principal zeros are measured counts, quote UNKNOWN',
  summarizePracticeHistory([]).byPrincipal.every((x) => x.tasks === 0 && x.lastTickIndex === null)
  && summarizePracticeHistory([]).lessonCandidateSummary.length === 0
  && summarizePracticeHistory([]).kindCoverage.recorded.length === 0);


/* tick lock + cooldown + upstream budget label */
check('budget label is gateway botsTick label', TICK_BUDGET_LABEL === 'botsTick' && TICK_UPSTREAM_CALL_CAP === 24);
check('tick1 upstream calls counted against budget label, by host, within cap',
  r1.run.upstreamBudget.label === 'botsTick'
  && r1.run.upstreamBudget.upstreamCalls > 0
  && r1.run.upstreamBudget.upstreamCalls <= TICK_UPSTREAM_CALL_CAP
  && Object.values(r1.run.upstreamBudget.byHost).reduce((a, b) => a + b, 0) === r1.run.upstreamBudget.upstreamCalls
  && r1.upstreamCalls === r1.run.upstreamBudget.upstreamCalls);
check('durable cumulative budget total = tick1 + tick2 counted calls',
  store._map.get('runtime').state.budget.label === 'botsTick'
  && store._map.get('runtime').state.budget.upstreamCallsTotal
     === r1.run.upstreamBudget.upstreamCalls + r2.run.upstreamBudget.upstreamCalls
  && store._map.get('runtime').state.budget.lastTickUpstreamCalls === r2.run.upstreamBudget.upstreamCalls);
check('status exposes counted budget total',
  status2.upstreamBudget.label === 'botsTick'
  && status2.upstreamBudget.upstreamCallsTotal === store._map.get('runtime').state.budget.upstreamCallsTotal);
check('lock released after clean tick', !store._map.has(TICK_LOCK_KEY));
check('too-soon tick burned zero upstream calls',
  rSoon.upstreamCalls === 0 && rSoon.budgetLabel === 'botsTick');

{
  // Concurrent ticks: exactly one runs, the other is LOCKED and
  // burns nothing; total upstream = one tick's counted calls.
  const concStore = memStore();
  const before = upstreamFetchCount;
  const [a, b] = await Promise.all([
    runServerBotTick({ store: concStore, trigger: 'app', deployContext: 'test', deps: deps(t0) }),
    runServerBotTick({ store: concStore, trigger: 'manual', deployContext: 'test', deps: deps(t0) }),
  ]);
  const ran = [a, b].filter((r) => r.ran);
  const refused = [a, b].filter((r) => !r.ran);
  check('concurrent ticks: exactly one ran, other LOCKED, zero burn',
    ran.length === 1 && refused.length === 1
    && refused[0].reason === 'LOCKED' && refused[0].upstreamCalls === 0
    && upstreamFetchCount - before === ran[0].run.upstreamBudget.upstreamCalls
    && concStore._map.get('runtime').state.tickCount === 1);
}
{
  // Unexpired durable lock held by another instance: LOCKED.
  const heldStore = memStore();
  await heldStore.setJSON(TICK_LOCK_KEY, { ownerId: 'other-instance', trigger: 'app', acquiredAt: t0, expiresAt: t0 + MIN_TICK_INTERVAL_MS, budgetLabel: 'botsTick' });
  const before = upstreamFetchCount;
  const held = await runServerBotTick({ store: heldStore, trigger: 'app', deployContext: 'test', deps: deps(t0 + 1000) });
  check('unexpired lock held elsewhere: LOCKED, zero upstream, lock untouched',
    held.ran === false && held.reason === 'LOCKED' && held.upstreamCalls === 0
    && held.lockHolderTrigger === 'app'
    && held.lockAcquiredAt === new Date(t0).toISOString()
    && held.lockExpiresAt === new Date(t0 + MIN_TICK_INTERVAL_MS).toISOString()
    && upstreamFetchCount === before
    && heldStore._map.get(TICK_LOCK_KEY).ownerId === 'other-instance');
  // Expired lock: atomic CAS takeover, tick runs.
  const took = await runServerBotTick({ store: heldStore, trigger: 'app', deployContext: 'test', deps: deps(t0 + MIN_TICK_INTERVAL_MS + 1000) });
  check('expired lock taken over, tick ran and released lock',
    took.ran === true && took.run.tickIndex === 1 && !heldStore._map.has(TICK_LOCK_KEY));
}
{
  // Plain getJSON/setJSON store (no conditional primitives):
  // claim-then-verify fallback still ticks and frees the lock.
  const m = new Map();
  const plain = {
    async getJSON(k) { return m.has(k) ? structuredClone(m.get(k)) : null; },
    async setJSON(k, v) { m.set(k, structuredClone(v)); },
  };
  const r = await runServerBotTick({ store: plain, trigger: 'manual', deployContext: 'test', deps: deps(t0) });
  check('plain-store fallback tick runs, lock tombstoned expired',
    r.ran === true && m.get(TICK_LOCK_KEY).expiresAt === 0);
}

{ 
  check('lock TTL 90s, shorter than cooldown', TICK_LOCK_TTL_MS === 90_000 && TICK_LOCK_TTL_MS < MIN_TICK_INTERVAL_MS);
  // Failure before/without persisting runtime: marker persisted,
  // lock RELEASED, cooldown from lastAttemptAt, sanitized error.
  const failStore = memStore();
  let failRuntime = true;
  const origSet = failStore.setJSON.bind(failStore);
  failStore.setJSON = async (k, v) => {
    if (k === 'runtime' && failRuntime) throw new Error('persist boom ' + 'x'.repeat(48));
    return origSet(k, v);
  };
  let resF = await handleBotsTick({ trigger: 'muse-cron' }, { storeFactory: () => failStore, deployContext: 'test', deps: deps(t0) });
  const bodyF = await resF.json();
  check('failed tick: TICK_FAILED carries sanitized error, no token leak',
    resF.status === 502 && bodyF.error.code === 'TICK_FAILED'
    && /persist boom/.test(bodyF.error.message) && !/x{32}/.test(bodyF.error.message));
  check('failed tick: lock released, failure marker persisted',
    !failStore._map.has(TICK_LOCK_KEY)
    && failStore._map.get(TICK_FAILURE_KEY)?.lastAttemptAt === t0
    && /persist boom/.test(failStore._map.get(TICK_FAILURE_KEY)?.error?.message ?? ''));
  const beforeF = upstreamFetchCount;
  const soonF = await runServerBotTick({ store: failStore, trigger: 'muse-cron', deployContext: 'test', deps: deps(t0 + 60_000) });
  check('failure cooldown: TOO_SOON from lastAttemptAt, zero burn',
    soonF.ran === false && soonF.reason === 'TOO_SOON' && soonF.upstreamCalls === 0
    && soonF.lastAttemptAt === new Date(t0).toISOString()
    && soonF.nextAllowedAt === new Date(t0 + MIN_TICK_INTERVAL_MS).toISOString()
    && upstreamFetchCount === beforeF);
  failRuntime = false;
  const afterF = await runServerBotTick({ store: failStore, trigger: 'muse-cron', deployContext: 'test', deps: deps(t0 + MIN_TICK_INTERVAL_MS + 1000) });
  check('after failure cooldown tick runs and releases lock',
    afterF.ran === true && afterF.run.tickIndex === 1 && !failStore._map.has(TICK_LOCK_KEY));
  const stF = await readServerBotStatus({ store: failStore, now: t0 + MIN_TICK_INTERVAL_MS + 2000 });
  check('status exposes lastFailure honestly', stF.lastFailure?.trigger === 'muse-cron' && /persist boom/.test(stF.lastFailure?.error?.message ?? ''));
}
/* deadline budget + attempt marker + LOCKED visibility (Dec 31) */
check('deadline 5s hunt2, inside lock TTL and cooldown', TICK_DEADLINE_MS === 5_000 && TICK_DEADLINE_MS < TICK_LOCK_TTL_MS);
{
  // Slow upstream: tick must persist a PARTIAL run at the
  // deadline instead of being killed with nothing recorded.
  const slowStore = memStore();
  const slowFetch = async (url) => {
    await new Promise((r) => setTimeout(r, 300));
    return fetchImpl(url);
  };
  const started = Date.now();
  const slow = await runServerBotTick({
    store: slowStore, trigger: 'muse-cron', deployContext: 'test',
    deps: { fetchImpl: slowFetch, coingeckoKey: 'test-key-not-real', now: t0, tickDeadlineMs: 50 },
  });
  const elapsed = Date.now() - started;
  check('deadline-partial: ran, partial, persisted before slow upstream finished',
    slow.ran === true && slow.partial === true && slow.run.partial === true
    && slow.run.tickIndex === 1 && elapsed < 300
    && slowStore._map.get('runtime').state.tickCount === 1);
  check('deadline-partial: unfinished tasks honest NO_DATA, counts add up',
    slow.run.tasks.length === 12
    && slow.run.deadlineExceededTasks > 0
    && slow.run.completedTasks + slow.run.deadlineExceededTasks === 12
    && slow.run.tasks.filter((t) => t.deadlineExceeded)
      .every((t) => t.state === 'NO_DATA' && t.apiDiscovery.acquisitionState === 'DEADLINE_EXCEEDED'
        && /NO_DATA/.test(t.evidence) && t.execution === 'DISABLED')
    && /PARTIAL tick/.test(slow.run.note));
  check('hunt3 no attempt-marker write; checkpoint overwritten by partial run',
    !slowStore._map.has(TICK_ATTEMPT_KEY)
    && slowStore._map.get('runtime').latest.state === undefined
    && slowStore._map.get('runtime').latest.partial === true
    && slowStore._map.get('runtime').history.length === 1
    && !slowStore._map.has(TICK_LOCK_KEY));
  const stSlow = await readServerBotStatus({ store: slowStore, now: t0 + 1000 });
  check('status latest is the partial run (marker evidence dropped)',
    stSlow.latest?.partial === true && stSlow.lastAttempt === null);
  // Let background tasks settle; budget was closed at deadline,
  // so no discovery fetches may start after the persist.
  const callsAtPersist = slow.run.upstreamBudget.upstreamCalls;
  await new Promise((r) => setTimeout(r, 700));
  check('budget closed at deadline: background tasks burned nothing after persist',
    slowStore._map.get('runtime').state.budget.lastTickUpstreamCalls === callsAtPersist);
}
{
  // Normal tick: attempt marker COMPLETED.
  const okStore = memStore();
  const ok = await runServerBotTick({ store: okStore, trigger: 'app', deployContext: 'test', deps: deps(t0) });
  check('hunt3 clean tick: partial false, no attempt-marker write, diagnostics present',
    ok.ran === true && ok.partial === false && ok.run.deadlineExceededTasks === 0
    && !okStore._map.has(TICK_ATTEMPT_KEY) && ok.markerError === null
    && ok.budgetMs === TICK_TOTAL_BUDGET_MS && ok.deadlineMs > 0
    && ok.phaseMs.reads !== null && ok.phaseMs.claim !== null
    && ok.phaseMs.checkpoint !== null && ok.phaseMs.tasks !== null
    && ok.phaseMs.persist !== null);
}
{
  // LOCKED response carries owner id + sanitized lastFailure +
  // lastAttempt for the cron-scoped caller.
  const lockStore = memStore();
  await lockStore.setJSON(TICK_LOCK_KEY, { ownerId: 'winner-instance-1', trigger: 'muse-cron', acquiredAt: t0, expiresAt: t0 + TICK_LOCK_TTL_MS, budgetLabel: 'botsTick' });
  await lockStore.setJSON(TICK_FAILURE_KEY, { lastAttemptAt: t0 - 10 * 60_000, trigger: 'muse-cron', error: { name: 'Error', message: 'boom [redacted]' }, execution: 'DISABLED' });
  await lockStore.setJSON(TICK_ATTEMPT_KEY, { lastAttemptAt: t0, trigger: 'muse-cron', ownerId: 'winner-instance-1', tickIndex: 1649, state: 'RUNNING', execution: 'DISABLED' });
  // Attempt marker at t0 anchors cooldown, so probe just after
  // the cooldown window but while... lock would be expired then;
  // instead probe inside cooldown first for TOO_SOON visibility,
  // then a fresh lock for LOCKED fields.
  const soonA = await runServerBotTick({ store: lockStore, trigger: 'muse-cron', deployContext: 'test', deps: deps(t0 + 60_000) });
  check('killed-winner attempt marker anchors cooldown: TOO_SOON, zero burn, marker visible',
    soonA.ran === false && soonA.reason === 'TOO_SOON' && soonA.upstreamCalls === 0
    && soonA.lastAttempt?.state === 'RUNNING' && soonA.lastAttempt?.tickIndex === 1649
    && soonA.lastFailure?.error?.message === 'boom [redacted]');
  await lockStore.setJSON(TICK_ATTEMPT_KEY, { lastAttemptAt: t0 - 10 * 60_000, trigger: 'muse-cron', ownerId: 'old', tickIndex: 1648, state: 'COMPLETED', execution: 'DISABLED' });
  const locked = await runServerBotTick({ store: lockStore, trigger: 'muse-cron', deployContext: 'test', deps: deps(t0 + 1000) });
  check('LOCKED carries lockOwnerId + lastFailure + lastAttempt',
    locked.ran === false && locked.reason === 'LOCKED'
    && locked.lockOwnerId === 'winner-instance-1'
    && locked.lockHolderTrigger === 'muse-cron'
    && locked.lastFailure?.trigger === 'muse-cron'
    && locked.lastAttempt?.state === 'COMPLETED'
    && locked.upstreamCalls === 0);
}

{
  // Hunt 2: marker plain-write THROWS every time (lock conditional
  // write lands, marker never does — the live evidence shape).
  // Tick must still run, markerError surfaced, and a concurrent
  // loser's LOCKED must show the lock-embedded attempt.
  const base = memStore();
  const store2 = { ...base,
    async setJSON(k, v) { if (k === TICK_ATTEMPT_KEY) throw new Error('marker write refused'); return base.setJSON(k, v); },
    _map: base._map };
  const winner = runServerBotTick({ store: store2, trigger: 'muse-cron', deployContext: 'test',
    deps: { ...deps(t0), lockOwnerId: 'winner-hunt2' } });
  // Loser in a separate "instance": tickInFlight is module-level,
  // so probe LOCKED via a pre-seeded lock instead below.
  const w = await winner;
  check('hunt3 marker-throws store: tick ran, marker never written, no marker key',
    w.ran === true && w.markerError === null
    && !base._map.has(TICK_ATTEMPT_KEY) && base._map.get('runtime').state.tickCount === 1);
  const lockOnly = memStore();
  await lockOnly.setJSON(TICK_LOCK_KEY, { ownerId: 'winner-hunt2', trigger: 'muse-cron',
    acquiredAt: t0, expiresAt: t0 + TICK_LOCK_TTL_MS, budgetLabel: 'botsTick',
    attempt: { lastAttemptAt: t0, trigger: 'muse-cron', ownerId: 'winner-hunt2', tickIndex: 1649, state: 'RUNNING', execution: 'DISABLED' } });
  const locked2 = await runServerBotTick({ store: lockOnly, trigger: 'muse-cron', deployContext: 'test', deps: deps(t0 + 1000) });
  check('hunt2 LOCKED lastAttempt from lock-embedded attempt when marker absent',
    locked2.reason === 'LOCKED' && locked2.lastAttempt?.state === 'RUNNING'
    && locked2.lastAttempt?.tickIndex === 1649 && locked2.lockOwnerId === 'winner-hunt2');
}
{
  // Hunt 2: marker write HANGS forever — timeout race must let
  // the tick finish and persist instead of dying silently.
  const base = memStore();
  const store3 = { ...base,
    async setJSON(k, v) { if (k === TICK_ATTEMPT_KEY) return new Promise(() => {}); return base.setJSON(k, v); },
    _map: base._map };
  const started = Date.now();
  const r = await runServerBotTick({ store: store3, trigger: 'muse-cron', deployContext: 'test',
    deps: { ...deps(t0), markerTimeoutMs: 30 } });
  check('hunt3 marker-hangs store: tick persisted fast, marker never written',
    r.ran === true && r.markerError === null && !base._map.has(TICK_ATTEMPT_KEY)
    && base._map.get('runtime').state.tickCount === 1 && Date.now() - started < 2000);
}
{
  // Hunt 2: expired lock with recent embedded attempt (killed
  // winner, marker never landed) anchors cooldown: TOO_SOON,
  // no takeover burn inside the window.
  const store4 = memStore();
  await store4.setJSON(TICK_LOCK_KEY, { ownerId: 'killed-winner', trigger: 'muse-cron',
    acquiredAt: t0, expiresAt: t0 + TICK_LOCK_TTL_MS, budgetLabel: 'botsTick',
    attempt: { lastAttemptAt: t0, trigger: 'muse-cron', ownerId: 'killed-winner', tickIndex: 1649, state: 'RUNNING', execution: 'DISABLED' } });
  const soon = await runServerBotTick({ store: store4, trigger: 'muse-cron', deployContext: 'test', deps: deps(t0 + 2 * 60_000) });
  check('hunt2 expired-lock attempt anchors cooldown TOO_SOON zero burn',
    soon.ran === false && soon.reason === 'TOO_SOON' && soon.upstreamCalls === 0
    && soon.lastAttempt?.tickIndex === 1649);
  const after = await runServerBotTick({ store: store4, trigger: 'muse-cron', deployContext: 'test', deps: deps(t0 + 6 * 60_000) });
  check('hunt2 after cooldown, takeover tick runs and advances count',
    after.ran === true && after.run.tickIndex === 1);
}
{
  // Hunt 2: runtime persist HANGS — must surface as failure
  // marker + released lock + thrown error, not silent kill.
  const base = memStore();
  const store5 = { ...base,
    async setJSON(k, v) { if (k === 'runtime') return new Promise(() => {}); return base.setJSON(k, v); },
    _map: base._map };
  let threw = null;
  try {
    await runServerBotTick({ store: store5, trigger: 'muse-cron', deployContext: 'test',
      deps: { ...deps(t0), persistTimeoutMs: 30 } });
  } catch (e) { threw = e; }
  check('hunt2 persist-hangs: throws, failure marker written, lock released',
    /runtime persist failed/.test(threw?.message ?? '')
    && base._map.get(TICK_FAILURE_KEY)?.lastAttemptAt === t0
    && !base._map.has(TICK_LOCK_KEY));
}
/* hunt 3: end-to-end budget + checkpoint + stale recovery */
check('hunt3 total budget 8s, deadline cap inside it',
  TICK_TOTAL_BUDGET_MS === 8000 && TICK_DEADLINE_MS < TICK_TOTAL_BUDGET_MS);
{
  // Hanging getJSON on runtime pre-read: throws within budget,
  // no lock taken, no upstream burned.
  const base = memStore();
  const hangStore = { ...base,
    async getJSON(k) { if (k === 'runtime') return new Promise(() => {}); return base.getJSON(k); },
    _map: base._map };
  const before = upstreamFetchCount;
  const started = Date.now();
  let threw = null;
  try {
    await runServerBotTick({ store: hangStore, trigger: 'muse-cron', deployContext: 'test',
      deps: { ...deps(t0), tickBudgetMs: 200 } });
  } catch (e) { threw = e; }
  check('hunt3 hanging runtime pre-read: throws in budget, no lock, zero upstream',
    /store read runtime timed out/.test(threw?.message ?? '')
    && Date.now() - started < 2000
    && !base._map.has(TICK_LOCK_KEY) && upstreamFetchCount === before);
  const resH = await handleBotsTick({ trigger: 'muse-cron' },
    { storeFactory: () => hangStore, deployContext: 'test', deps: { ...deps(t0), tickBudgetMs: 200 } });
  const bodyH = await resH.json();
  check('hunt3 hanging pre-read surfaces TICK_FAILED sanitized',
    resH.status === 502 && bodyH.error.code === 'TICK_FAILED'
    && /timed out/.test(bodyH.error.message));
}
{
  // Hanging task fetch: checkpoint persisted BEFORE tasks (count
  // already moved when first fetch starts), final partial
  // persist, deadlineExceededTasks > 0, elapsed <= budget.
  const cpStore = memStore();
  let countAtFirstFetch = null;
  const hangFetch = async () => {
    if (countAtFirstFetch === null) {
      countAtFirstFetch = cpStore._map.get('runtime')?.state?.tickCount ?? null;
    }
    return new Promise(() => {});
  };
  const started = Date.now();
  const r = await runServerBotTick({ store: cpStore, trigger: 'muse-cron', deployContext: 'test',
    deps: { fetchImpl: hangFetch, coingeckoKey: null, now: t0, tickBudgetMs: 3000 } });
  const elapsed = Date.now() - started;
  check('hunt3 checkpoint before tasks: count moved at first fetch',
    countAtFirstFetch === 1);
  check('hunt3 hanging tasks: partial persisted, deadline tasks NO_DATA, in budget',
    r.ran === true && r.partial === true && r.run.deadlineExceededTasks === 12
    && r.run.completedTasks === 0
    && r.run.tasks.every((t) => t.state === 'NO_DATA' && t.deadlineExceeded)
    && cpStore._map.get('runtime').state.tickCount === 1
    && cpStore._map.get('runtime').history.length === 1
    && elapsed <= 3000 && r.budgetMs === 3000 && r.deadlineMs >= 500);
}
{
  // Winner killed after checkpoint: pre-seeded RUNNING_CHECKPOINT
  // tick 5, attempt RUNNING tick 5 aged > TTL, expired lock,
  // state tickCount 5. Next tick past cooldown runs tick 6,
  // tick 5 finalized PARTIAL_STALE, recovery recorded.
  const staleStore = memStore();
  const checkpoint5 = {
    id: 'server-tick-5', tickIndex: 5, trigger: 'muse-cron', supervisor: 'STAR',
    state: 'RUNNING_CHECKPOINT', partial: true,
    startedAt: new Date(t0).toISOString(), finishedAt: null,
    tasks: TRIBE_PRINCIPALS.map((principal) => ({
      principal, workerId: `${principal}-W5`, kind: 'DEX_PRACTICE_QUOTE',
      label: 'checkpoint', state: 'NO_DATA', evidence: 'checkpoint', execution: 'DISABLED',
    })),
    execution: 'DISABLED',
  };
  await staleStore.setJSON('runtime', {
    state: { tickCount: 5, lastRunAt: t0, lastAttemptAt: t0, lastTrigger: 'muse-cron', lastQuoteUsdc: null },
    latest: checkpoint5, history: [checkpoint5],
  });
  await staleStore.setJSON(TICK_LOCK_KEY, { ownerId: 'killed-winner', trigger: 'muse-cron',
    acquiredAt: t0, expiresAt: t0 + TICK_LOCK_TTL_MS, budgetLabel: 'botsTick',
    attempt: { lastAttemptAt: t0, trigger: 'muse-cron', ownerId: 'killed-winner', tickIndex: 5, state: 'RUNNING', execution: 'DISABLED' } });
  // Within cooldown: TOO_SOON + staleAttempt diagnostic, no burn.
  const beforeS = upstreamFetchCount;
  const soonS = await runServerBotTick({ store: staleStore, trigger: 'muse-cron', deployContext: 'test', deps: deps(t0 + 2 * 60_000) });
  check('hunt3 stale attempt within cooldown: TOO_SOON + staleAttempt, zero burn',
    soonS.ran === false && soonS.reason === 'TOO_SOON' && soonS.upstreamCalls === 0
    && soonS.staleAttempt?.tickIndex === 5 && soonS.staleAttempt?.ageMs === 2 * 60_000
    && soonS.lockAgeMs === 2 * 60_000 && upstreamFetchCount === beforeS);
  const rec = await runServerBotTick({ store: staleStore, trigger: 'muse-cron', deployContext: 'test', deps: deps(t0 + 6 * 60_000) });
  const histS = staleStore._map.get('runtime').history;
  check('hunt3 stale recovery: tick 6 ran, tick 5 PARTIAL_STALE, recovery recorded',
    rec.ran === true && rec.run.tickIndex === 6
    && rec.recoveredStaleAttempt?.tickIndex === 5
    && rec.recoveredStaleAttempt?.ageMs === 6 * 60_000
    && rec.run.recoveredStaleAttempt?.tickIndex === 5
    && histS.length === 2 && histS[0].tickIndex === 6
    && histS[1].tickIndex === 5 && histS[1].state === 'PARTIAL_STALE'
    && histS[1].tasks.every((t) => t.state === 'NO_DATA')
    && staleStore._map.get('runtime').state.tickCount === 6
    && !staleStore._map.has(TICK_LOCK_KEY));
}
{
  // Duplicate caller: LOCKED carries lockAgeMs + attempt view,
  // upstream 0. Winner path writes no tick-attempt key at all.
  const dupStore = memStore();
  await dupStore.setJSON(TICK_LOCK_KEY, { ownerId: 'winner-dup', trigger: 'muse-cron',
    acquiredAt: t0, expiresAt: t0 + TICK_LOCK_TTL_MS, budgetLabel: 'botsTick',
    attempt: { lastAttemptAt: t0, trigger: 'muse-cron', ownerId: 'winner-dup', tickIndex: 1649, state: 'RUNNING', execution: 'DISABLED' } });
  const beforeD = upstreamFetchCount;
  const dup = await runServerBotTick({ store: dupStore, trigger: 'muse-cron', deployContext: 'test', deps: deps(t0 + 10_000) });
  check('hunt3 duplicate caller LOCKED: lockAgeMs + attempt, zero upstream',
    dup.ran === false && dup.reason === 'LOCKED' && dup.upstreamCalls === 0
    && dup.lockAgeMs === 10_000 && dup.lastAttempt?.tickIndex === 1649
    && dup.budgetMs === TICK_TOTAL_BUDGET_MS && upstreamFetchCount === beforeD);
  const writeKeys = [];
  const base = memStore();
  const counting = { ...base,
    async setJSON(k, v) { writeKeys.push(k); return base.setJSON(k, v); },
    _map: base._map };
  const w = await runServerBotTick({ store: counting, trigger: 'app', deployContext: 'test', deps: deps(t0) });
  check('hunt3 winner path: zero tick-attempt writes, checkpoint+final runtime writes',
    w.ran === true && !writeKeys.includes(TICK_ATTEMPT_KEY)
    && writeKeys.filter((k) => k === 'runtime').length === 2);
}
console.log(`server-bot-runtime: ${passed}/${passed + failed} checks passed`);
if (failed > 0) process.exit(1);

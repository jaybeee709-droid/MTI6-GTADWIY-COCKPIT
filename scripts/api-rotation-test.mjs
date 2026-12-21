// API rotation: every function >=3 providers, month/day/night
// budget math, chooser, cooldown, honest UNKNOWN caps.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('api-rotation');
const m = await loadBundled('src/api-rotation.ts', 'api-rotation');

const allP = m.ROTATION_FUNCTIONS.flatMap(f => f.providers);
const counts = { functions: m.ROTATION_FUNCTIONS.length, providers: allP.length, minProvidersPerFunction: Math.min(...m.ROTATION_FUNCTIONS.map(f => f.providers.length)), keylessLive: allP.filter(p => p.status === 'KEYLESS_LIVE').length, signupQueue: allP.filter(p => p.status === 'SIGNUP_QUEUE').length };
check('every function has at least 3 APIs', counts.minProvidersPerFunction >= 3 && counts.functions >= 12);
check('providers split keyless-live vs signup queue', counts.keylessLive > 0 && counts.signupQueue > 0);
check('unknown caps stay UNKNOWN (null), never invented',
  m.ROTATION_FUNCTIONS.flatMap(f => f.providers).some(p => p.perMonth === null && p.perDay === null));

const day = new Date(2026, 11, 20, 10, 0); // Dec 20 10:00 local = DAY
const night = new Date(2026, 11, 20, 22, 0);
check('period day/night split', m.periodAt(day) === 'DAY' && m.periodAt(night) === 'NIGHT'
  && m.periodAt(new Date(2026, 11, 20, 3, 0)) === 'NIGHT');

// Month math: CoinGecko demo 10,000/month, 20% reserve -> 8,000 spendable, Dec 20 -> 12 days left,
// fresh: today allowance 10000/12, day period 70% of that.
const cg = m.ROTATION_FUNCTIONS.find(f => f.id === 'crypto-spot').providers.find(p => p.id === 'coingecko-demo');
const b = m.providerBudget(cg, undefined, day);
check('month -> days-left -> today -> day-period allowance',
  b.daysLeftInMonth === 12 && Math.abs(b.todayAllowance - 8000 / 12) < 0.01
  && Math.abs(b.periodAllowance - (8000 / 12) * 0.7) < 0.01);
const bn = m.providerBudget(cg, undefined, night);
check('night allowance is the 30% share', Math.abs(bn.periodAllowance - (8000 / 12) * 0.3) < 0.01);
check('signup-queue provider never chosen before owner connects', b.eligible === false);

// Day cap math: Alpha Vantage 25/day.
const av = m.ROTATION_FUNCTIONS.find(f => f.id === 'stocks').providers.find(p => p.id === 'alpha-vantage');
check('day cap drives allowance when no month cap',
  Math.abs(m.providerBudget(av, undefined, day).periodAllowance - 25 * 0.7) < 0.01);

// Chooser rotates: use chosen repeatedly, next choice moves on.
const spot = m.ROTATION_FUNCTIONS.find(f => f.id === 'crypto-spot');
let state = {};
const first = m.chooseProvider(spot, state, day).chosen.provider.id;
for (let i = 0; i < 5; i++) state = m.recordUse(state, first, day);
const second = m.chooseProvider(spot, state, day).chosen.provider.id;
check('rotation moves to next API after use', first !== second);

// 429 cooldown skips provider; all cooling = honest null choice.
state = {};
for (const p of spot.providers.filter(p => p.status === 'KEYLESS_LIVE')) {
  state = m.recordLimitHit(state, p.id, day);
}
check('all cooling/exhausted = chosen null (NO_DATA, never hammer)',
  m.chooseProvider(spot, state, day).chosen === null);
check('cooldown expires next hour', m.chooseProvider(spot, state, new Date(2026, 11, 20, 11, 1)).chosen !== null);

// Per-minute cap: Nominatim 60/min (1/sec app-wide guard).
const geo = m.ROTATION_FUNCTIONS.find(f => f.id === 'geodata');
state = {};
for (let i = 0; i < 60; i++) state = m.recordUse(state, 'nominatim', day);
const nom = geo.providers.find(p => p.id === 'nominatim');
check('per-minute cap blocks until next minute',
  m.providerBudget(nom, state.nominatim, day).eligible === false
  && m.providerBudget(nom, state.nominatim, new Date(2026, 11, 20, 10, 1)).eligible === true);
check('cooldown never shortens, retry-after capped',
  m.recordLimitHit(m.recordLimitHit({}, 'coinbase', day, 3600000), 'coinbase', day, 1000).coinbase.cooldownUntil
    === day.getTime() + 3600000);
localStorage.setItem(m.ROTATION_KEY, JSON.stringify({ coinbase: { usedMonth: 'x', usedDay: -5 } }));
check('corrupt counters sanitized, never NaN headroom',
  m.loadRotation().coinbase.usedMonth === 0 && m.loadRotation().coinbase.usedDay === 0);

// Window roll: yesterday usage does not eat today; month persists.
state = m.recordUse({}, 'coinbase', new Date(2026, 11, 19, 10, 0));
const rolled = m.rollUsage(state.coinbase, day);
check('day counters reset, month counter keeps', rolled.usedDay === 0 && rolled.usedMonth === 1);
const jan = m.rollUsage(state.coinbase, new Date(2027, 0, 1, 10, 0));
check('month counter resets in new month', jan.usedMonth === 0);

// Persistence round-trip + corrupt data safe.
m.saveRotation(state);
check('persist round-trip', m.loadRotation().coinbase.usedMonth === 1);
localStorage.setItem(m.ROTATION_KEY, '{broken');
check('corrupt saved state = empty, never crash', Object.keys(m.loadRotation()).length === 0);

// Governor thresholds + registry.
check('governor thresholds 70/85/95', m.GOVERNOR_THRESHOLDS.watch === 0.7
  && m.GOVERNOR_THRESHOLDS.rotate === 0.85 && m.GOVERNOR_THRESHOLDS.critical === 0.95);
const lvl = (headroomRatio, eligible = true) => m.governorLevel({ headroomRatio, eligible });
check('governor levels by used ratio', lvl(0.5) === 'NORMAL' && lvl(0.25) === 'WATCH'
  && lvl(0.1) === 'ROTATE' && lvl(0.02) === 'CRITICAL' && lvl(null) === 'UNKNOWN'
  && lvl(0.5, false) === 'EXHAUSTED' && m.governorLevel(null) === 'EXHAUSTED');
const reg = m.governorRegistry({}, day);
check('registry covers every function, levels sum to functions',
  reg.rows.length === counts.functions
  && reg.normal + reg.watch + reg.rotate + reg.critical + reg.exhausted + reg.unknown === counts.functions
  && reg.rows.every(r => r.providers >= 3));
check('fresh registry: keyless functions have a chosen provider',
  reg.rows.filter(r => r.chosen).length >= 10);
const dec = m.governorDecision(spot, {}, day);
check('governor decision action + next reset', ['USE','USE_WATCH','FAILOVER_EARLY','SLOW_QUEUE'].includes(dec.action)
  && dec.eligibleCount >= 3 && dec.nextReset > day.toISOString());
let cool = {};
for (const p of spot.providers.filter(p => p.status === 'KEYLESS_LIVE')) cool = m.recordLimitHit(cool, p.id, day);
check('governor no-provider is honest NO_PROVIDER/EXHAUSTED',
  m.governorDecision(spot, cool, day).action === 'NO_PROVIDER'
  && m.governorDecision(spot, cool, day).level === 'EXHAUSTED');

check('64 free APIs merged: 50 keyless wired, 14 owner-tap',m.FREE_API_CATALOG.length===64&&m.FREE_API_CATALOG.filter(a=>a.keyless).length===50&&m.FREE_API_CATALOG.filter(a=>a.ownerTap).length===14&&new Set(m.FREE_API_CATALOG.map(a=>a.id)).size===64);
check('batch30: 30 APIs 6 categories, 18 keyless probes, 12 owner-tap',m.FREE_API_BATCH30.length===30&&m.FREE_API_BATCH30.every(Boolean)&&m.BATCH30_PROBES.length===18&&m.FREE_API_BATCH30.filter(a=>a.ownerTap).length===12&&['sports','media','space','monitor','qr-sec'].every(c=>m.FREE_API_BATCH30.some(a=>a.fn===c)));
check('ankr/quicknode/helius owner-tap never keyless-chosen',m.FREE_API_BATCH30.filter(a=>['ankr','quicknode','helius'].includes(a.id)).every(a=>a.ownerTap));
check('25 keyless probes rotation backoff',m.KEYLESS_PROBES.length===25&&m.backoffMs(0)===1000&&m.backoffMs(10)===60000&&m.nextProbe(m.KEYLESS_PROBES[24].id).id===m.KEYLESS_PROBES[0].id);
check('JSON registry all APIs structured, server keys flagged',m.API_REGISTRY_JSON.length===88&&m.API_REGISTRY_JSON.every(a=>a.category&&a.baseUrl.startsWith('https://')&&a.authType&&a.fallbackOrder>=1)&&m.API_REGISTRY_JSON.filter(a=>a.authType==='api-key-owner-tap-server').length===8&&m.API_REGISTRY_JSON.every(a=>!/[!@#$%^&*~+]$/.test(a.baseUrl))&&m.FREE_API_CATALOG.find(a=>a.id==='tvmaze').host==='api.tvmaze.com');
check('new rotation functions 5x5 providers, monitoring honest no-provider',m.ROTATION_FUNCTIONS.length===21&&m.ROTATION_FUNCTIONS.slice(16).every(f=>f.providers.length===5)&&m.governorDecision(m.ROTATION_FUNCTIONS.find(f=>f.id==='monitoring'),{},day).action==='NO_PROVIDER');
check('24 social/camera/traffic/wireless, no tracking',m.LIVE_TOWN_APIS.length===24&&m.LIVE_TOWN_APIS.every(a=>a.privacy==='NO_TRACKING')&&m.API_REGISTRY_JSON.slice(64).every(a=>a.baseUrl.startsWith('https://')));
check('Road511 trial reference, keys owner-tap',m.LIVE_TOWN_APIS.find(a=>a.id==='road511').status==='REFERENCE'&&['youtube','511ny','openaq'].every(id=>m.LIVE_TOWN_APIS.find(a=>a.id===id).status==='SIGNUP_QUEUE'));
finish(report);

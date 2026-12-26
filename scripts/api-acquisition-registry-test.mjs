import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('api-acquisition-registry');
const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');
const m = await loadBundled('src/api-acquisition-registry.ts', 'api-acquisition-registry');
const keys = await loadBundled('src/api-keys.ts', 'api-keys');
const news = await loadBundled('src/local-news.ts', 'local-news');
const res = await loadBundled('src/resource-registry-az.ts', 'resource-registry-az');
const c = m.acquisitionCounts();
check('functions 18+ each 3+ usable legs', c.functions >= 18 &&
  c.functionsWith3Plus === c.functions && m.validateAcquisition().length === 0);
check('statuses only four + counts derived', c.legs ===
  c.liveKeyless + c.ownerTap + c.dead + c.skip && c.dead >= 5 && c.skip >= 5);
check('signup order Guardian NASA NYT YouTube first',
  m.SIGNUP_ORDER.slice(0, 4).join() === 'guardian,nasa,nyt,youtube');
check('every signup id has paste box + gate', m.SIGNUP_ORDER.every((id) => {
  const p = keys.API_PROVIDERS.find((x) => x.id === id);
  return p && p.signup.startsWith('https://') && p.gate.length > 10 &&
    /free|no card|email-only|stored in Netlify|already in Netlify|Netlify home/.test(p.note);
}));
check('key boxes 25+ incl gnews/mediastack/mapricot/sparcero',
  keys.API_PROVIDERS.length >= 25 &&
  ['gnews', 'mediastack', 'mapricot', 'sparcero', 'geonames']
    .every((id) => keys.API_PROVIDERS.some((p) => p.id === id)));
check('email-only gate encoded', m.SIGNUP_GATE.includes('EMAIL-ONLY OR STOP'));
check('dead/skip honest: rest-countries, newsapi, pawns not queued',
  JSON.stringify(m.API_FUNCTIONS).includes('REST Countries') &&
  !m.SIGNUP_ORDER.includes('newsapi') &&
  !JSON.stringify(m.SIGNUP_ORDER).includes('pawns'));
const panel = read('src/ApiAcquisitionPanel.tsx');
const feeds = read('src/LiveFeedsPanel.tsx');
check('panel mounted in Live Feeds, tap-only, 56px',
  feeds.includes('<ApiAcquisitionPanel />') &&
  panel.includes('TEST CHAIN') && panel.includes('minHeight: 56') &&
  !panel.includes('useEffect'));
check('chain runner quota step-down + 429 cooldown wired',
  read('src/api-acquisition-registry.ts').includes('STEP_DOWN_RATIO') &&
  read('src/api-acquisition-registry.ts').includes('recordLimitHit'));
check('local news chain per place + NO_DATA honest', (() => {
  const chain = news.localNewsChain({ name: 'Bronx', admin1: 'New York', country: 'United States' });
  return chain[0].id === 'gdelt-place' &&
    chain.some((l) => l.id === 'patch') &&
    chain.some((l) => l.status === 'SKIP' && l.id === 'newsapi') &&
    chain.filter((l) => l.status === 'LIVE_KEYLESS').length >= 3;
})());
check('rss parser headline+link only', (() => {
  const h = news.parseRssHeadlines(
    '<item><title><![CDATA[Hello]]></title><link>https://example.com/a</link></item>', 'X');
  return h.length === 1 && h[0].title === 'Hello';
})());
check('town dashboard wires local news',
  read('src/worlds/LivingTownPanel.tsx').includes('localNewsChain'));
check('no keys in source', !/api[_-]?key\s*[:=]\s*['"][A-Za-z0-9]/.test(
  read('src/api-acquisition-registry.ts') + panel + read('src/local-news.ts')));
check('resources A-Z 30+ categories valid', res.resourceCounts().categories >= 30 &&
  res.validateResources().length === 0 && res.resourceCounts().gaps.length >= 4);
check('local news A-Z states+countries coverage', news.US_STATES.length === 51 &&
  news.NEWS_COUNTRIES.length >= 55 && news.NEWS_GAPS.length >= 3);
// 429 HARD STOP (Lane A 2026-12-26): first keyless leg 429 -> chain
// stops, second leg never fetched, state RATE_LIMITED not NO_DATA.
{
  const calls = [];
  const r = await m.runFallbackChain('news', async (url) => {
    calls.push(url);
    return { ok: false, status: 429, json: async () => ({}) };
  });
  check('fallback chain 429 hard stop, no rotation',
    r.state === 'RATE_LIMITED' && r.hardStop === true
    && r.servedBy === null && calls.length === 1);
}
finish(report);

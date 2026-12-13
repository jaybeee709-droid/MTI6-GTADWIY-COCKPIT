/* Compliant crawler test (2026-12-13, lawful only): policy,
 * cache layers, refresh tiers/decision, gateway parity. */
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import {
  handleAcquisitionPolicy, handleAcquisitionCache, handleAcquisitionRefresh,
} from '../netlify/functions/mti6-proxy-acquisition.mjs';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const bodyOf = async (res) => JSON.parse(await res.text());
const shared = readFileSync('packages/knowledge-data/src/data-acquisition.ts', 'utf8');
const proxy = readFileSync('netlify/functions/mti6-proxy.mjs', 'utf8');
const strip = readFileSync('src/screens/WorkspaceLivePanels.tsx', 'utf8');

for (const a of ['acquisition.policy', 'acquisition.cache', 'acquisition.refresh'])
  ok(proxy.includes(`case "${a}"`), `gateway ${a}`);
for (const needle of ['SOURCE_ORDER', 'BANNED_METHODS', 'CACHE_LAYERS', 'REFRESH_TIERS',
  'refreshDecision', 'provenanceValid', 'compliantCrawlerViolations', 'COLLECTOR_TRIBES'])
  ok(shared.includes(needle), `shared ${needle}`);
ok(strip.includes('compliantCrawlerStarLine'), 'UI mounted');
ok(!/confidenceScore|refreshScore/.test(shared), 'no numeric score');

let res = await handleAcquisitionPolicy({}); let body = await bodyOf(res);
ok(body.data.sourceOrder[0] === 'OFFICIAL_API', 'official API first');
ok(body.data.sourceOrder.at(-1) === 'PERMITTED_PUBLIC_PAGE', 'public page last');
for (const needle of ['paywall', 'CAPTCHA', 'terms-of-service evasion', 'private-information', 'scraping people'])
  ok(body.data.banned.some((b) => b.toLowerCase().includes(needle.toLowerCase())), `banned ${needle}`);
ok(body.data.provenanceRequired.length === 7, 'provenance fields');
ok(/NO DATA AVAILABLE/.test(body.data.truthfulness), 'truthfulness');
ok(body.data.collectorTribes.length === 6, 'collector tribes');
res = await handleAcquisitionPolicy({ url: 'x' }); ok(res.status === 400, 'policy unknown param');

res = await handleAcquisitionCache({}); body = await bodyOf(res);
ok(body.data.layers.length === 4 && body.data.layers[3].id === 'L4_OWNER', 'cache L1-L4');
ok(/never deleted without/.test(body.data.layers[3].ttl), 'L4 owner law');
ok(body.data.checkOrder[0] === 'knowledge archive', 'archive first');

const refresh = async (p) => bodyOf(await handleAcquisitionRefresh(p));
body = await refresh({ tier: 'ULTRA_LIVE', ageSeconds: 10, usage: 'LOW', changeLikelihood: 'LOW', sourceCost: 'FREE', recentFailures: 'NONE' });
ok(body.data.decision === 'USE_CACHE', 'ultra-live cache');
body = await refresh({ tier: 'ULTRA_LIVE', ageSeconds: 100, usage: 'HIGH' });
ok(body.data.decision === 'REFRESH', 'ultra-live stale refresh');
body = await refresh({ tier: 'SLOW', ageSeconds: 99999999, recentFailures: 'REPEATED' });
ok(body.data.decision === 'REFRESH_BACKOFF', 'repeated failure backoff');
body = await refresh({ tier: 'MANUAL', ageSeconds: 99999999 });
ok(body.data.decision === 'MANUAL_ONLY', 'manual tier');
body = await refresh({ tier: 'LIVE' });
ok(body.data.decision === 'REFRESH' && /UNKNOWN/.test(body.data.reason), 'unknown age refresh honest');
ok(body.data.tiers.length === 6, 'six refresh tiers');
res = await handleAcquisitionRefresh({ tier: 'P9' }); ok(res.status === 400, 'bad tier');
res = await handleAcquisitionRefresh({ tier: 'LIVE', ageSeconds: -1 }); ok(res.status === 400, 'bad age');
res = await handleAcquisitionRefresh({ tier: 'LIVE', url: 'x' }); ok(res.status === 400, 'refresh unknown param');

console.log(`compliant-crawler ${n}/${n} checks passed`);

/* Data Acquisition Federation test (2026-12-13): priority queue,
 * vault registry (names only), lawful harvesters, archive policy,
 * gateway parity. No network. */
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import {
  handleAcquisitionPriority, handleAcquisitionVault,
  handleAcquisitionHarvesters, handleAcquisitionArchive,
} from '../netlify/functions/mti6-proxy-acquisition.mjs';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const bodyOf = async (res) => JSON.parse(await res.text());

const shared = readFileSync('packages/knowledge-data/src/data-acquisition.ts', 'utf8');
const catalog = readFileSync('packages/knowledge-data/src/federated-data.ts', 'utf8');
const gw = readFileSync('netlify/functions/mti6-proxy-acquisition.mjs', 'utf8');
const proxy = readFileSync('netlify/functions/mti6-proxy.mjs', 'utf8');
const strip = readFileSync('src/screens/WorkspaceLivePanels.tsx', 'utf8');

const catIds = [...catalog.matchAll(/\{ id: '([a-z0-9-]+)', title:/g)].map((m) => m[1]);
ok(catIds.length === 48, `domains ${catIds.length}`);
for (const id of catIds) ok(gw.includes(`"id": "${id}"`), `gateway parity ${id}`);
for (const action of ['acquisition.priority', 'acquisition.vault', 'acquisition.harvesters', 'acquisition.archive']) {
  ok(proxy.includes(`case "${action}"`), `gateway action ${action}`);
}
ok(shared.includes('acquisitionViolations') && shared.includes('HARVEST_BANNED'), 'shared guards');
ok(shared.includes('scraping people'), 'no scraping people law');
ok(!/healthScore|priorityScore/.test(shared + gw), 'no numeric score');
ok(strip.includes('AcquisitionSection') && strip.includes('fetchAcquisition'), 'UI mounted');

/* priority */
let res = await handleAcquisitionPriority({});
let body = await bodyOf(res);
ok(body.data.queue.length === 48 && body.data.domains === 48, 'queue covers all domains');
ok(body.data.queue[0].priority === 'P0_WIRED', 'P0 first');
const prices = body.data.queue.find((q) => q.categoryId === 'crypto-prices');
ok(prices.priority === 'P0_WIRED', 'prices P0');
res = await handleAcquisitionPriority({ priority: 'P1_FREE_KEY' });
body = await bodyOf(res);
ok(body.data.queue.every((q) => q.priority === 'P1_FREE_KEY'), 'P1 filter');
ok(body.data.queue.some((q) => q.categoryId === 'air-quality'), 'OpenAQ domain in P1 queue');
res = await handleAcquisitionPriority({ priority: 'P9' });
ok(res.status === 400, 'bad priority rejected');
res = await handleAcquisitionPriority({ url: 'x' });
ok(res.status === 400, 'unknown param rejected');

/* vault */
res = await handleAcquisitionVault({});
body = await bodyOf(res);
const cmc = body.data.entries.find((e) => e.keyName === 'MTI6_CMC_API_KEY');
ok(cmc && cmc.status === 'CONFIGURED', 'CMC vault CONFIGURED live-verified');
const helius = body.data.entries.find((e) => e.keyName === 'MTI6_HELIUS_API_KEY');
ok(helius && helius.status === 'REJECTED', 'Helius vault REJECTED honest');
const lifi = body.data.entries.find((e) => e.keyName === 'MTI6_LIFI_API_KEY');
ok(lifi && lifi.status === 'PLANNED', 'LI.FI vault PLANNED');
ok(body.data.entries.every((e) => /^[A-Z][A-Z0-9_]+$/.test(e.keyName)), 'vault names only shape');
ok(!JSON.stringify(body).match(/[A-Za-z0-9]{40,}/), 'no secret-looking value in vault response');
ok(body.data.counts.configured >= 10, 'configured count measured from registry');

/* harvesters */
res = await handleAcquisitionHarvesters({});
body = await bodyOf(res);
ok(body.data.harvesters.length >= 10, 'harvester principals');
const allDomains = body.data.harvesters.flatMap((h) => h.domains);
ok(allDomains.length === 48 && new Set(allDomains).size === 48, 'every domain has exactly one harvester owner');
ok(body.data.harvesters.every((h) => h.banned.some((b) => b.includes('scraping people'))), 'ban on every harvester');
ok(body.data.harvesters.some((h) => h.principal === 'STAR'), 'STAR supervises');

/* archive */
res = await handleAcquisitionArchive({});
body = await bodyOf(res);
ok(/never trashed on rotation/.test(body.data.policy.retention), 'retention law');
ok(/PAUSED until Daniel/.test(body.data.policy.backupPause), 'backup pause honoured');
ok(/never contains key values/.test(body.data.policy.secretRule), 'archive secret rule');

console.log(`data-acquisition ${n}/${n} checks passed`);

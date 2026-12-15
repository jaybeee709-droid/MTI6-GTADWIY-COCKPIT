/* Mining Sources registry test. Run: node scripts/mining-sources-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/mining-sources.ts', 'mining-sources');
const { check, report } = makeChecks('Mining Sources Registry');
const panel = readFileSync('src/worlds/MiningSourcesPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/MiningSourcesPanel.tsx', 'utf8');
const s = M.miningSourcesSummary();
check('registry total = sum kinds = sum states', s.total === M.MINING_SOURCES.length
  && Object.values(s.byKind).reduce((a,b)=>a+b,0) === s.total
  && Object.values(s.byState).reduce((a,b)=>a+b,0) === s.total);
check('ids unique', new Set(M.MINING_SOURCES.map(x=>x.id)).size === s.total);
check('all 7 kinds present', ['NETWORK_API','POOL_PUBLIC_API','POOL_ACCOUNT_API','PUBLIC_RPC','MINING_APP','PROFITABILITY_INPUT','AGGREGATOR'].every(k=>s.byKind[k]>0));
check('LIVE_PROBED only keyless with endpoint+probe', M.MINING_SOURCES.filter(x=>x.state==='LIVE_PROBED').every(x=>x.auth==='NONE'&&x.endpoint&&/200/.test(x.probe)));
check('KEY_REQUIRED hold no endpoint secret', M.MINING_SOURCES.filter(x=>x.state==='KEY_REQUIRED').every(x=>x.auth==='API_KEY'));
check('cloud mining zero catalogued', s.cloudCatalogued===0 && /never catalogued/.test(M.MINING_CLOUD_WARNING.rule));
check('official urls https', M.MINING_SOURCES.every(x=>x.officialUrl.startsWith('https://')));
check('no guaranteed returns claimed', !M.MINING_SOURCES.some(x=>/guaranteed (return|profit|income)/i.test(x.data)));
check('unMineable US flag kept', M.MINING_SOURCES.find(x=>x.id==='unmineable-app').risk.includes('exclude US'));
check('panel mounted web+mobile', earnings.includes('<MiningSourcesPanel />') && mobile.includes('MINING_SOURCES'));
check('panel colour law no green/red fills', !panel.includes('#32D74B') && !panel.includes('bg-red'));
report();

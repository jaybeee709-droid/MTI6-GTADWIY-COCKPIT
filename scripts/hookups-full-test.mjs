import { readFileSync } from 'node:fs';
const r = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const h = r('src/hookups-full.ts'), w = r('src/wireless-live.ts'),
  p = r('src/WirelessLivePanel.tsx'), g = r('netlify/functions/mti6-proxy-github.mjs'),
  gi = r('src/github-intelligence.ts');
let pass = 0, fail = 0;
const c = (n, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}`); ok ? pass++ : fail++; };
c('mqtt 5 verified wss feeds', (h.match(/url:'wss:\/\//g) || []).length === 5);
c('mqtt subscribe-only no publish packet', !h.includes('0x30,') && h.includes('mqttSubscribePacket'));
c('connectors catalog 40+', (h.match(/\n  C\('/g) || []).length >= 40);
c('connectors honest statuses', h.includes("status: 'NOT_CONNECTED'|'KEYLESS_LIVE'") && h.includes('FAILS_EMAIL_ONLY_KYC'));
c('wallet watch refuses secrets', h.includes('seed phrase') && h.includes('WATCH_ONLY') || h.includes('watch-only'));
c('ci exact-head verdict', h.includes('NO_RUN_FOR_HEAD') && h.includes("workflow = 'workforce-ci'"));
c('rpc dead legs removed', !w.includes("'https://polygon-rpc.com'") && !w.includes("'https://api.mainnet-beta.solana.com'"));
c('rpc 14 chains', ['Ethereum','Base','Arbitrum','Optimism','Polygon','BNB','Avalanche','Solana','Linea','Celo','zkSync','Mantle','Gnosis','Scroll'].every(x => w.includes(x + ':')));
c('rpc 1rpc legs added', (w.match(/1rpc\.io/g) || []).length >= 5);
c('wikimedia dynamic date', w.includes("featured/{date}"));
c('signup gate encoded', w.includes('EMAIL-ONLY OR STOP') && w.includes('gate:'));
c('github gateway branches+actions', g.includes('/branches?per_page=100') && g.includes('/actions/runs?branch='));
c('github stale-on-rate-limit', g.includes('stale: true') && g.includes('rateLimit'));
c('github types ci/branches', gi.includes('ciRuns') && gi.includes('branches?'));
c('panel sections', p.includes('MQTT adapters') && p.includes('Connectors catalog') && p.includes('Wallet watch-only') && p.includes('GitHub hookup'));
c('no keys', !/api[_-]?key\s*[:=]\s*['"][A-Za-z0-9]/.test(h + p));
console.log(`\n${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);

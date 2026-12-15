/* Mining apps in Crypto + Earnings test (Lane AC, Dec 14 2026).
 * Run: node scripts/mining-apps-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const M = await loadBundled('packages/knowledge-data/src/mining-apps.ts', 'mining-apps');
const { check, report } = makeChecks('Mining Apps Crypto+Earnings');
const panel = readFileSync('src/worlds/MiningAppsPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const crypto = readFileSync('src/worlds/CryptoWorld-core.tsx', 'utf8');
const mobilePanel = readFileSync('mobile/src/components/MiningAppsPanel.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const mobileCrypto = readFileSync('mobile/src/screens/CryptoWorldScreen.tsx', 'utf8');
const doc = readFileSync('docs/MINING-APPS.md', 'utf8');
const seam = readFileSync('packages/knowledge-data/src/mining-apps.ts', 'utf8');

const s = M.miningAppsSummary([]);
check('16 catalogued, 14 joinable, 1 eligibility-flagged, 1 closed, 0 verified',
  s.catalogued === 16 && s.joinable === 14 && s.eligibilityFlagged === 1
  && s.closedWarnings === 1 && s.verified === 0, JSON.stringify(s));
check('card ids exact chain set',
  M.MINING_APP_CARDS.map((x) => x.id).join() ===
  'nicehash,kryptex,unmineable,salad,honeygain,pi-network,brave-rewards,rollercoin,cointiply,faucetpay,freecash,swagbucks,mistplay,kashkick,fetch,freebitcoin-closed');
check('all DISCOVERED, none VERIFIED, cloud-mining zero catalogued',
  M.MINING_APP_CARDS.every((x) => x.payoutEvidence === 'DISCOVERED')
  && M.MINING_APP_CARDS.every((x) => x.type !== 'CLOUD_MINING_CLAIM'));
check('closed entry DO_NOT_JOIN with no join link',
  M.MINING_APP_CARDS.filter((x) => x.joinState === 'DO_NOT_JOIN')
    .every((x) => x.officialUrl === null && x.currencies.length === 0));
check('joinable entries carry official https links out',
  M.MINING_APP_CARDS.filter((x) => x.joinState !== 'DO_NOT_JOIN')
    .every((x) => /^https:\/\//.test(x.officialUrl)));
check('unMineable eligibility structured REPORTED_EXCLUDED_US',
  M.MINING_APP_CARDS.find((x) => x.id === 'unmineable').ownerEligibility === 'REPORTED_EXCLUDED_US');
check('quest ladder Discover→Review→Owner joins→Record→STAR summary',
  M.MINING_QUEST_LADDER.map((x) => x.stage).join() ===
  'DISCOVER,REVIEW,OWNER_JOINS_HIMSELF,RECORD_EVIDENCE,STAR_SUMMARY'
  && M.MINING_QUEST_LADDER[2].actor === 'OWNER');
check('empty record summary reads UNKNOWN never $0',
  s.recordedCount === 0 && s.display.includes('UNKNOWN') && !s.display.includes('$0'));
check('validate rejects closed app, unknown app, non-positive, secret note',
  !M.validateMiningEarning({ appId: 'freebitcoin-closed', kind: 'EARNING', amount: 1, unit: 'BTC' }).ok
  && !M.validateMiningEarning({ appId: 'nope', kind: 'EARNING', amount: 1, unit: 'BTC' }).ok
  && !M.validateMiningEarning({ appId: 'nicehash', kind: 'EARNING', amount: 0, unit: 'BTC' }).ok
  && !M.validateMiningEarning({ appId: 'nicehash', kind: 'EARNING', amount: 1, unit: 'BTC', note: 'seed phrase x' }).ok);
const mem = new Map();
const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
const rec = M.recordMiningEarning(
  { appId: 'kryptex', kind: 'GIFT', amount: 5, unit: 'USD gift card', note: 'first cashout' },
  storage, new Date('2026-12-14T20:00:00Z'));
check('owner evidence records + reloads + totals by unit',
  rec.ok && M.loadMiningEarnings(storage).length === 1
  && M.miningAppsSummary(rec.records).recordedByUnit[0].total === 5);
check('mounted in BOTH worlds web + mobile',
  earnings.includes('<MiningAppsPanel surface="earnings" />')
  && crypto.includes('<MiningAppsPanel surface="crypto" />')
  && mobileEarnings.includes('<MiningAppsPanel surface="earnings" />')
  && mobileCrypto.includes('<MiningAppsPanel surface="crypto" />'));
check('mobile imports shared packages contract, 44px touch',
  mobilePanel.includes("packages/knowledge-data/src/mining-apps")
  && mobilePanel.includes('touch.min'));
check('panel colour law: no green hex, 44px targets, owner-action copy',
  !panel.includes('#32D74B') && panel.includes('min-h-[44px]')
  && panel.includes('OWNER ACTION — OPEN OFFICIAL SITE, JOIN YOURSELF')
  && panel.includes('DO NOT JOIN')
  && panel.includes('MINING STORE') && mobilePanel.includes('MINING STORE'));
check('hard lines in seam + doc: bots never sign up/install/mine/connect',
  seam.includes('Bots never sign up, install, mine, or connect wallets')
  && doc.includes('DO_NOT_JOIN') && doc.includes('integrator'));
check('no execution/signing/wallet-connect code in seam',
  !/wagmi|viem|eth_send|signTransaction|CAN_EXECUTE\s*=\s*true/.test(seam));
finish(report());

// DEX mining live depth (2026-12-14, owner: "turn on the mining
// part of the dex"). Parsers on probe-shaped payloads, probe
// registry discipline, prepare-only pipeline, mount wiring.
// Network rewards are never owner income; costs UNKNOWN.
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('DEX mining live');
const M = await loadBundled('packages/knowledge-data/src/mining-live.ts', 'mining-live');
const { workspaceLiveMountFor } = await loadBundled('src/workspace-live-panels.ts', 'workspace-live-panels');

// --- parsers (probe-shaped payloads, 2026-12-14) ---
let rows = M.parseMiningPools(
  { blockCount: 988, pools: [
    { name: 'Foundry USA', blockCount: 250 }, { name: 'AntPool', blockCount: 217 },
    { name: 'Broken' }, { name: 'F2Pool', blockCount: 133 }] }, 'BTC');
check('pools sorted, share of source total, broken dropped',
  rows.length === 3 && rows[0].label === 'Foundry USA'
  && rows[0].value === '25.3% of blocks'
  && /not a pool recommendation/.test(rows[0].detail));
check('pools unusable -> no rows', M.parseMiningPools(null, 'BTC').length === 0
  && M.parseMiningPools({}, 'BTC').length === 0);

rows = M.parseRewardStats({ startBlock: 980048, endBlock: 980191, totalReward: '45253011958', totalFee: '253011958' });
check('reward stats BTC total + fee share, never owner income',
  rows.length === 2 && rows[0].value === '452.5301 BTC'
  && /NOT owner income/.test(rows[0].detail) && /0\.56%/.test(rows[1].detail));
check('reward stats zero/missing -> no rows (UNKNOWN never zero)',
  M.parseRewardStats({ totalReward: '0' }).length === 0
  && M.parseRewardStats(null).length === 0);

rows = M.parseRecentBlocks([
  { height: 980191, tx_count: 2988, extras: { reward: 315960987, pool: { name: 'ViaBTC' } } },
  { height: 980190, tx_count: 100, extras: {} },
  { tx_count: 5 },
]);
check('recent blocks pool attribution, UNKNOWN pool honest',
  rows.length === 2 && /ViaBTC/.test(rows[0].label)
  && rows[0].value === '3.1596 BTC reward' && /UNKNOWN pool/.test(rows[1].label));

rows = M.parseFeeMarket({ fastestFee: 2, halfHourFee: 1, economyFee: 1 });
check('fee market sat/vB, cost input not return',
  rows.length === 1 && /2 sat\/vB/.test(rows[0].value)
  && /not a mining return/.test(rows[0].detail));
check('fee market empty -> no rows', M.parseFeeMarket({}).length === 0);

rows = M.parseLitecoinMining({ currentHashrate: 2.321408375304947e15, currentDifficulty: 78885953.15 });
check('litecoin PH/s + difficulty', rows.length === 2
  && rows[0].value === '2.32 PH/s' && /merged-mined/.test(rows[0].detail));

rows = M.parseDogecoinStats({ data: { hashrate_24h: '2418913718816572', difficulty: 35481426.8, best_block_height: 6498692 } });
check('dogecoin 24h hashrate + difficulty/height', rows.length === 2
  && rows[0].value === '2.42 PH/s' && /6,498,692/.test(rows[1].value));

rows = M.parseKaspaBlockdag({ difficulty: 1.1922458236435268e16, virtualDaaScore: '618650319' });
check('kaspa difficulty + DAA, never cross-chain compared',
  rows.length === 1 && /618,650,319/.test(rows[0].value)
  && /never compared across chains/.test(rows[0].detail));

rows = M.parseMoneroNetwork({ data: { hash_rate: 6105986343, difficulty: '732718361212', height: 3828036 } });
check('monero GH/s + height, no miner runs',
  rows.length === 1 && /6\.11 GH\/s/.test(rows[0].value)
  && /runs no miner/.test(rows[0].detail));

// --- probe registry discipline ---
check('probe records: 9 mounted CORS *, 2 not mounted with reasons',
  M.MINING_PROBE_RECORDS.filter((p) => p.verdict === 'MOUNTED').length === 9
  && M.MINING_PROBE_RECORDS.filter((p) => p.verdict === 'MOUNTED').every((p) => p.cors === '*' && p.httpStatus === 200)
  && M.MINING_PROBE_RECORDS.filter((p) => p.verdict === 'NOT_MOUNTED').length === 2);
check('whattomine rejected: no CORS + borrowed assumptions',
  M.MINING_PROBE_RECORDS.some((p) => p.id === 'whattomine-coins'
    && p.verdict === 'NOT_MOUNTED' && p.cors === 'ABSENT'));
check('blockchain.info rejected on inconsistent evidence',
  M.MINING_PROBE_RECORDS.some((p) => p.id === 'blockchain-info-stats'
    && p.verdict === 'NOT_MOUNTED' && /inconsistent/.test(p.note)));
check('limits UNKNOWN everywhere (no headers sourced)',
  M.MINING_PROBE_RECORDS.every((p) => p.limits === 'UNKNOWN'));

// --- prepare pipeline + cost truth ---
check('CAN_EXECUTE false, pipeline caps before owner acts',
  M.MINING_CAN_EXECUTE === false
  && M.MINING_PREPARE_PIPELINE[0].state === 'LIVE'
  && M.MINING_PREPARE_PIPELINE.at(-1).state === 'NOT_CONNECTED'
  && M.MINING_PREPARE_PIPELINE.every((s) => !/download|sign up|connect a wallet/i.test(s.label)));
check('cost truth names UNKNOWN, no profitability figure',
  /Costs UNKNOWN/.test(M.MINING_COST_TRUTH)
  && /never silently zero/.test(M.MINING_COST_TRUTH));
check('honesty violations clean', M.miningLiveHonestyViolations().length === 0,
  M.miningLiveHonestyViolations().join(','));

// --- mount wiring: mining was already live, counts unchanged ---
const mining = workspaceLiveMountFor('mining');
check('mining mounts tip + depth2 + mining-live',
  ['bitcoin-tip', 'depth2', 'mining-live'].every((k) =>
    mining.panels.some((p) => p.kind === k)));
check('owner revenue + profitability legs NOT_CONNECTED with reasons',
  ['miner-revenue', 'mining-profitability'].every((id) =>
    mining.notConnectedLegs.some((l) => l.id === id && l.state === 'NOT_CONNECTED')));

const panel = readFileSync('src/screens/WorkspaceLivePanels.tsx', 'utf8');
check('panel gamified colour law + quest ladder + 360px-safe wraps',
  panel.includes('MINING QUEST') && panel.includes('#FFD60A')
  && panel.includes('MINING_PREPARE_PIPELINE') && panel.includes('flex-wrap'));
const fetcher = readFileSync('src/live-data-mining.ts', 'utf8');
check('fetcher governed, allSettled, keyless legs only',
  fetcher.includes('governed') && fetcher.includes('allSettled')
  && !/api[_-]?key|Authorization/i.test(fetcher));

// --- worker edge audit guards: impossible values never render ---
check('fee market negative/zero fees -> UNKNOWN, never zero',
  M.parseFeeMarket({ fastestFee: -5, halfHourFee: 0, economyFee: 1 })[0].value
    === 'UNKNOWN · UNKNOWN · 1 sat/vB');
check('pool share over 100% refused, count still shown',
  M.parseMiningPools({ blockCount: 10, pools: [{ name: 'X', blockCount: 250 }] }, 'BTC')[0].value === '250 blocks');
check('negative pool total never leaks into detail',
  !/-988/.test(M.parseMiningPools({ blockCount: -988, pools: [{ name: 'X', blockCount: 250 }] }, 'BTC')[0].detail));
check('fee above reward total: fee row refused',
  M.parseRewardStats({ totalReward: '100000000', totalFee: '200000000' }).length === 1);
check('tiny reward renders floor, never 0.0000 BTC',
  M.parseRewardStats({ totalReward: 1 })[0].value === '<0.0001 BTC');
check('negative height/tx blocks dropped, valid later block kept',
  M.parseRecentBlocks([{ height: -1, tx_count: -5 }, {}, {}, {}, {}, {},
    { height: 980191, tx_count: 3, extras: { reward: 1e8, pool: { name: '  ' } } }])
    .length === 1);
check('blank pool name -> UNKNOWN pool',
  /UNKNOWN pool/.test(M.parseRecentBlocks([{ height: 1, extras: { pool: { name: '' } } }])[0].label));
check('fractional height refused',
  M.parseRecentBlocks([{ height: 980191.6 }]).length === 0);

report();

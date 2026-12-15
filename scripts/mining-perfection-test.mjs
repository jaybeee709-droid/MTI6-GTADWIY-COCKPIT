/* Mining Store Perfection Pass test. Run: node scripts/mining-perfection-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/mining-perfection.ts', 'mining-perfection');
const { check, report } = makeChecks('Mining Perfection');
const panel = readFileSync('src/worlds/MiningPerfectionPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/MiningPerfectionPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');

const s = M.miningPerfectionSummary();
check('Family 61: 3 tiers, 20 nodes', s.family === 61 && s.tiers === 3 && s.tierNodes === 20);
check('mobile mining marked low-return, cloud 0 verified',
  M.FAMILY_61_MINING[0].nodes.find((n) => n.id === 'mobile').label.includes('LOW RETURN')
  && M.FAMILY_61_MINING[1].nodes.find((n) => n.id === 'cloud').label.includes('0 VERIFIED'));
check('command center 8 categories incl bots/apps/api/rpc/automation/web',
  s.commandCategories === 8 && M.COMMAND_CENTER.map((c) => c.id).join()
    === 'sources,infrastructure,mining-bots,mining-apps,api-layer,rpc-layer,automation,web-earning');
check('5 mining bots MANUAL prepare-only governed',
  s.miningBots === 5 && M.COMMAND_CENTER[2].nodes.every((n) => n.note.includes('MANUAL, prepare-only')));
check('7 dedicated mining apps', s.miningApps === 7
  && M.COMMAND_CENTER[3].nodes.map((n) => n.label).join() === 'Kryptex,NiceHash,Minerstat,Awesome Miner,HiveOS,Foreman,Braiins');
check('automation prepare-only, execution NOT_CONNECTED',
  M.COMMAND_CENTER[6].nodes[1].state === 'NOT_CONNECTED'
  && M.COMMAND_CENTER[6].nodes[1].note.includes('CAN_EXECUTE=false'));

const q = M.sourceQuality({ id: 'x', name: 'X', kind: 'NETWORK_API', state: 'LIVE_PROBED', auth: 'NONE', probe: '200 CORS', risk: null });
check('quality: probed != verified, components not score',
  q.verified === false && q.freshness === 'LIVE' && q.requiresKey === false && q.cost === 'FREE'
  && q.reliabilityComponents.length === 4 && !('score' in q) && !('reliabilityScore' in q));
const qk = M.sourceQuality({ id: 'y', name: 'Y', kind: 'POOL_ACCOUNT_API', state: 'KEY_REQUIRED', auth: 'API_KEY', probe: 'doc', risk: 'write scope' });
check('quality: key required, cost UNKNOWN, risk warning component',
  qk.requiresKey === true && qk.cost === 'UNKNOWN' && qk.freshness === 'UNKNOWN'
  && qk.reliabilityComponents.some((c) => c.state === 'WARNING'));

check('cloud: 0 rankable, UNKNOWN/AVOID/CLOSED never ranked', s.cloudVerified === 0 && M.rankableCloud().length === 0);
const r1 = M.projectReality({ dailyGrossUsd: 10, electricityDailyUsd: 3, hardwareWearDailyUsd: 1, internetDailyUsd: 0.5, poolFeesDailyUsd: 0.5 });
check('reality: ESTIMATE net daily 5 weekly 35 monthly 150 annual 1825',
  r1.label === 'ESTIMATE' && r1.periods.map((p) => p.netUsd).join() === '5,35,150,1825');
const r2 = M.projectReality({ dailyGrossUsd: 10, electricityDailyUsd: null, hardwareWearDailyUsd: 1, internetDailyUsd: 0, poolFeesDailyUsd: 0 });
check('reality: UNKNOWN electricity -> net null never zero, named',
  r2.periods.every((p) => p.netUsd === null) && r2.unknownCosts.join() === 'electricity'
  && r2.verdict.includes('never treated as $0'));
const r3 = M.projectReality({ dailyGrossUsd: null, electricityDailyUsd: 1, hardwareWearDailyUsd: 1, internetDailyUsd: 1, poolFeesDailyUsd: 1 });
check('reality: UNKNOWN gross -> no projection', r3.periods.every((p) => p.grossUsd === null && p.netUsd === null));

const f = M.MOBILE_MINING_FACTS[0];
check('mobile facts: Kryptex experimental not safe-green, RAM/range honest',
  f.safety === 'EXPERIMENTAL' && f.ramRequirement.includes('6 GB') && f.estimatedMonthlyRange.includes('$0.50'));
check('earn-vs-mine recommends NOT mining first',
  M.earnVsMineRecommendation().includes('do NOT start with mining') && s.earnVsMineRows === 6);
check('quests recorded only: empty none done, one record one done',
  M.questProgress([]).every((x) => !x.done)
  && M.questProgress(['pool-analyst']).filter((x) => x.done).length === 1 && s.quests === 6);

const rank = M.starMiningRank([
  { id: 'a', label: 'A', profitability: null, reliability: 9, risk: 1, hardwareImpact: 1 },
  { id: 'b', label: 'B', profitability: 5, reliability: 5, risk: 5, hardwareImpact: 5 },
  { id: 'c', label: 'C cloud', cloudStatus: 'UNKNOWN', profitability: 99, reliability: 9, risk: 0, hardwareImpact: 0 },
  { id: 'd', label: 'D cloud', cloudStatus: 'UNVERIFIED', profitability: 98, reliability: 9, risk: 0, hardwareImpact: 0 },
]);
check('advisor: UNKNOWN profitability last, non-verified cloud excluded',
  rank.ranked.map((c) => c.id).join() === 'b,a' && rank.excluded.length === 2
  && rank.basis.includes('never treated as zero'));
check('rpc latency only measured', M.rpcLatencyLabel({ latencyMs: null }) === 'NOT_MEASURED'
  && M.rpcLatencyLabel({ latencyMs: 42 }).includes('measured'));
check('panel colour law: violet STAR, no green/red hex, 44px',
  panel.includes('#8B5CFF') && !panel.includes('#32D74B') && panel.includes('minHeight: 44'));
check('mounted web + mobile earnings, no new section',
  earnings.includes('<MiningPerfectionPanel />') && mobileEarnings.includes('<MiningPerfectionPanel />')
  && mobile.includes('mining-perfection'));
report();

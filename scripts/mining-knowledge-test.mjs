/* STAR Mining Knowledge + Top Strategy test. Run: node scripts/mining-knowledge-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/mining-knowledge.ts', 'mining-knowledge');
const { check, report } = makeChecks('Mining Knowledge + Top Strategy');
const panel = readFileSync('src/worlds/MiningStrategyPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/MiningStrategyPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');

const s = M.miningKnowledgeSummary();
check('32 knowledge entries, 8 categories, all checked 2026-12-14',
  s.entries === 32 && s.categories === 8
  && M.MINING_KNOWLEDGE.every((k) => k.checkedAt === '2026-12-14' && k.body.length > 40 && k.keywords.length > 0));
check('unique ids, every category non-empty',
  new Set(M.MINING_KNOWLEDGE.map((k) => k.id)).size === 32
  && s.byCategory.every((c) => c.count >= 2));
check('3 CRITICAL scam entries, vendor claims labelled',
  s.criticalRisk === 3 && s.vendorClaim === 2
  && M.MINING_KNOWLEDGE.filter((k) => k.category === 'risk-scam').every((k) => k.risk === 'CRITICAL'));
check('no guaranteed returns anywhere in registry',
  M.OWNER_SITUATION.note.includes('not guaranteed')
  && M.TOP_STRATEGY.every((p) => p.payoutState === 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT'));
check('knowledge search finds pool + scam entries',
  M.searchMiningKnowledge('pplns pool luck').some((k) => k.id === 'pool-pplns')
  && M.searchMiningKnowledge('seed phrase scam').some((k) => k.id === 'scam-impersonation-seed')
  && M.searchMiningKnowledge('').length === 0);
check('domain proposal PROPOSED_NOT_WIRED, gate named',
  s.domainStatus === 'PROPOSED_NOT_WIRED'
  && M.MINING_KNOWLEDGE_DOMAIN_PROPOSAL.gate.includes('knowledgeAccess[miningKnowledge]'));

check('top strategy 6 playbooks ranked 1-6, Honeygain first, Kryptex experiment last',
  s.playbooks === 6 && M.TOP_STRATEGY.map((p) => p.rank).join() === '1,2,3,4,5,6'
  && M.TOP_STRATEGY[0].id === 'honeygain-bandwidth'
  && M.TOP_STRATEGY[5].id === 'kryptex-mobile-experiment'
  && M.TOP_STRATEGY[5].title.includes('EXPERIMENT LAST'));
check('gift apps rank 2 best active, Brave 3, excluded list holds cloud/pay-to-withdraw',
  M.TOP_STRATEGY[1].id === 'gift-offerwall' && M.TOP_STRATEGY[2].id === 'brave-rewards'
  && M.TOP_STRATEGY_EXCLUDED.some((x) => x.includes('Cloud mining'))
  && M.TOP_STRATEGY_EXCLUDED.some((x) => x.includes('Pay-to-join')));
check('decision rules profitability->reliability->risk->hardware',
  M.STRATEGY_DECISION_RULES.map((r) => r.rule).join('|')
    === 'Profitability first|Reliability second|Risk third|Hardware last');
check('playbook knowledge refs all resolve',
  M.TOP_STRATEGY.every((p) => p.knowledgeRefs.every((r) => M.MINING_KNOWLEDGE.some((k) => k.id === r))));

const w1 = M.miningWhatIf({ dailyGrossUsd: 1, watts: 100, electricityRatePerKwh: 0.15, poolFeePct: 2, dailyWearUsd: 0.1, dailyDataUsd: 0 });
check('what-if ESTIMATE math: elec 0.36, net 0.52/day',
  w1.label === 'ESTIMATE' && Math.abs(w1.dailyElectricityUsd - 0.36) < 1e-9
  && Math.abs(w1.dailyNetUsd - 0.52) < 1e-9 && Math.abs(w1.monthlyNetUsd - 15.6) < 1e-9);
const w2 = M.miningWhatIf({ dailyGrossUsd: null, watts: null, electricityRatePerKwh: null, poolFeePct: null, dailyWearUsd: null, dailyDataUsd: null });
check('what-if UNKNOWN inputs => net null never zero, verdict names missing',
  w2.dailyNetUsd === null && w2.monthlyNetUsd === null && w2.unknownInputs.length === 6
  && w2.verdict.includes('UNKNOWN') && w2.verdict.includes('never $0'));
const w3 = M.miningWhatIf({ dailyGrossUsd: 0.02, watts: 5, electricityRatePerKwh: 0.3, poolFeePct: 2, dailyWearUsd: 0.05, dailyDataUsd: 0.01 });
check('what-if negative net says do not mine for income',
  w3.dailyNetUsd < 0 && w3.verdict.includes('do not mine'));

check('advisor: honeygain vs kryptex recorded answer',
  M.miningAdvisorAnswer('Is Honeygain better than Kryptex on my phone?').intent === 'honeygain-vs-kryptex');
check('advisor: best pool refuses fabricated claim',
  M.miningAdvisorAnswer('best pool for BTC?').answer.includes('fabricated'));
check('advisor: cloud mining 0 verified',
  M.miningAdvisorAnswer('cloud mining guaranteed returns?').answer.includes('verified: 0'));
check('advisor: unknown question answered UNKNOWN honestly',
  M.miningAdvisorAnswer('zzqq xxyy').truth === 'UNKNOWN'
  && M.miningAdvisorAnswer('zzqq xxyy').answer.includes('UNKNOWN'));

check('web panel mounted in EarningsWorld, colour law, 44px, no green/red',
  earnings.includes('<MiningStrategyPanel />') && panel.includes('minHeight: 44')
  && panel.includes('#8B5CFF') && panel.includes('#D9A441') && panel.includes('#FFB020')
  && !panel.includes('#32D74B') && !panel.includes('#FF3B30'));
check('mobile parity mounted, touch.min, same registry, no new section',
  mobileEarnings.includes('<MiningStrategyPanel />') && mobile.includes('touch.min')
  && mobile.includes("packages/knowledge-data/src/mining-knowledge")
  && mobile.includes('colors.purpleAi') && !mobile.includes('#32D74B'));

report();

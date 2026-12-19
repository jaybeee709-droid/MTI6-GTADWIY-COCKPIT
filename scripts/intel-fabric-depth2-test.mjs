/* Intelligence Fabric depth 2 test. Run: node scripts/intel-fabric-depth2-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/intel-fabric-depth2.ts', 'intel-fabric-depth2');
const F = await loadBundled('src/intel-fabric.ts', 'intel-fabric');
const { check, report } = makeChecks('Intelligence Fabric Depth 2');
const registry = readFileSync('packages/knowledge-data/src/intel-fabric-depth2.ts', 'utf8');
const panel = readFileSync('src/worlds/IntelFabricDepth2Panel.tsx', 'utf8');
const crypto = readFileSync('src/worlds/CryptoWorld-core.tsx', 'utf8');
const earningsPanel = readFileSync('src/worlds/IntelFabricPanel.tsx', 'utf8');
const botIntel = readFileSync('src/worlds/BotIntelligencePanel.tsx', 'utf8');

const opps = F.intelOpportunities();
const ranked = F.rankIntel(opps);
const s = M.intelDepth2Summary(opps);

check('derived over full fabric, CAN_EXECUTE=false', s.total === opps.length && s.canExecute === false && M.INTEL_DEPTH2_CAN_EXECUTE === false);
check('five distributions, counts sum to total, no single score field',
  s.distributions.length === 5
  && s.distributions.every((d) => Object.values(d.counts).reduce((a, b) => a + b, 0) === d.total && d.total === opps.length)
  && !/\bscore\s*:/.test(registry));
check('UNKNOWN profitability is a gap, never zero',
  (() => { const d = s.distributions.find((x) => x.component === 'profitability');
    return d.counts.UNKNOWN > 100 && d.unknownIsGap === true; })());
check('evidence-gap queue: 5 components, sorted, closes-with named',
  (() => { const g = M.evidenceGapQueue(opps);
    return g.length === 5 && g.every((x, i) => i === 0 || g[i - 1].unknownCount >= x.unknownCount)
      && g.every((x) => x.closesWith.length > 20); })());
check('explainRank agrees with rankIntel order (top pair + reversed args)',
  (() => { const e1 = M.explainRank(ranked[0], ranked[1]);
    const e2 = M.explainRank(ranked[1], ranked[0]);
    return e1.aboveId === ranked[0].id && e2.aboveId === ranked[0].id
      && e1.decidedBy === e2.decidedBy && /no single score|tie-break/.test(e1.detail); })());
check('explainRank: blocked never above non-blocked',
  (() => { const blocked = opps.find((o) => o.components.profitability.state === 'BLOCKED');
    return !blocked || M.explainRank(blocked, ranked[0]).aboveId === ranked[0].id; })());
check('category concentration sums to total, unknown beside count',
  (() => { const c = M.categoryConcentration(opps);
    return c.reduce((a, x) => a + x.count, 0) === opps.length
      && c.every((x) => x.unknownProfitability <= x.count && x.blocked <= x.count); })());
check('risk-lock coverage: 6 locks, every opportunity locked, downside+never-losing universal',
  s.lockCoverage.locks.length === 6 && s.lockCoverage.everyOpportunityLocked === true
  && s.lockCoverage.locks.find((l) => l.id === 'downside-named').biting === opps.length
  && s.lockCoverage.locks.find((l) => l.id === 'never-never-losing').biting === opps.length);
check('stop-rules bite on every BLOCKED row; verified-only on every UNKNOWN-profitability row',
  opps.filter((o) => o.components.profitability.state === 'BLOCKED')
    .every((o) => M.locksForOpportunity(o).bitingLocks.includes('stop-rules'))
  && opps.filter((o) => o.components.profitability.state === 'UNKNOWN')
    .every((o) => M.locksForOpportunity(o).bitingLocks.includes('verified-only-scaling')));
check('play readiness: 4 plays, rows partition, downside+scale gate named, no guarantee',
  (() => { const plays = M.playReadiness(opps);
    return plays.length === 4
      && plays.every((p) => p.prepareRows + p.unknownProfitabilityRows + p.blockedRows === p.rows)
      && plays.every((p) => p.downside.length > 20 && p.scaleGate.length > 20 && p.nextEvidence.length > 20)
      && plays.every((p) => !/never lose|guaranteed profit|risk.free/i.test(p.nextEvidence)); })());
check('DEX play readiness honest: profitability UNKNOWN dominates DEX lane',
  (() => { const dex = M.playReadiness(opps).find((p) => p.playId === 'dex-intel');
    return dex.rows === 58 && dex.unknownProfitabilityRows === 58 && dex.state === 'EVIDENCE_GAP'; })());
check('no execution/sign-up/wallet methods in depth2 registry',
  !/function (execute|sign|swap|stake|claim|connectWallet|join)/.test(registry));
check('new surfaces wired: Crypto DEX lane + Bot Intelligence + Earnings panel',
  crypto.includes('<IntelFabricDepth2Panel lane="DEX" />')
  && botIntel.includes('<IntelFabricDepth2Panel />')
  && earningsPanel.includes('<IntelFabricDepth2Panel />'));
check('panel colour law: no green/red hex, CAN_EXECUTE=false shown',
  !/#32D74B|#FF3B30/i.test(panel) && panel.includes('CAN_EXECUTE=false') && panel.includes('no single score'));
report();

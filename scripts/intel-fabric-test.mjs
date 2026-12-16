/* Intelligence Fabric test. Run: node scripts/intel-fabric-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/intel-fabric.ts', 'intel-fabric');
const { check, report } = makeChecks('Intelligence Fabric');
const panel = readFileSync('src/worlds/IntelFabricPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/IntelFabricPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/intel-fabric.ts', 'utf8');

const s = M.intelSummary();
const opps = M.intelOpportunities();
const ranked = M.rankIntel(opps);
check('159 opportunities: 101 earning (kashkick row, wave5 EARNING-8) + 58 DEX, CAN_EXECUTE=false',
  s.total === 159 && s.earning === 101 && s.dex === 58 && s.canExecute === false
  && M.INTEL_CAN_EXECUTE === false);
check('five shown components on every opportunity, evidence named',
  opps.every((o) => ['profitability','reliability','risk','effort','hardware']
    .every((k) => o.components[k].state && o.components[k].evidence.length > 10)));
check('no single score field anywhere',
  !/\bscore\s*:/.test(registry) && opps.every((o) => !('score' in o)));
check('UNKNOWN profitability never zero, majority honest',
  s.unknownProfitability > 100
  && opps.filter((o) => o.components.profitability.state === 'UNKNOWN')
    .every((o) => /UNKNOWN/.test(o.components.profitability.evidence)));
check('closed sources BLOCKED and ranked last',
  s.blocked >= 5
  && ranked.slice(-s.blocked).every((o) => o.components.profitability.state === 'BLOCKED'));
check('Honeygain outranks Kryptex (playbook order preserved)',
  ranked.findIndex((o) => o.id === 'earn:honeygain')
    < ranked.findIndex((o) => o.id === 'earn:kryptex'));
check('rank reason explains components, live seam NOT_CONNECTED',
  opps.every((o) => o.rankReason.includes('no single score')
    && o.seams.recorded === 'RECORDED' && o.seams.live === 'NOT_CONNECTED'));
check('assignment proposals PROPOSED_NOT_ASSIGNED with denied execution',
  opps.every((o) => o.assignmentProposal.state === 'PROPOSED_NOT_ASSIGNED'
    && o.assignmentProposal.denied.includes('execute')
    && o.assignmentProposal.denied.includes('sign-up')));
check('MANASSEH canonical in proposals, no DAN tribe',
  opps.some((o) => o.assignmentProposal.tribe === 'MANASSEH')
  && opps.every((o) => o.assignmentProposal.tribe !== 'DAN'));
check('capital ladder 4 stages seed->scale, evidence-gated, no guarantee',
  M.CAPITAL_LADDER.length === 4
  && M.CAPITAL_LADDER[0].id === 'seed' && M.CAPITAL_LADDER[3].id === 'scale'
  && M.CAPITAL_LADDER.every((st) => st.entryEvidence && st.guardrail
    && !/guaranteed (return|profit|income)/i.test(st.honestRange)));
check('alert diff: truth/component/new/removed, NOTICE never red severity',
  (() => {
    const a = M.intelSnapshot(opps.slice(0, 3));
    const b = a.map((e) => ({ ...e }));
    b[0] = { ...b[0], truth: 'VERIFIED', risk: 'STRONG' };
    b.push({ id: 'earn:new', truth: 'DISCOVERED', profitability: 'UNKNOWN', reliability: 'UNKNOWN', risk: 'UNKNOWN' });
    const alerts = M.diffIntelSnapshots(a, b.slice(0, 3).concat(b[3]));
    const removed = M.diffIntelSnapshots(a, a.slice(0, 2));
    return alerts.some((x) => x.kind === 'TRUTH_CHANGED')
      && alerts.some((x) => x.kind === 'COMPONENT_CHANGED')
      && alerts.some((x) => x.kind === 'NEW_OPPORTUNITY')
      && removed.some((x) => x.kind === 'REMOVED_OPPORTUNITY')
      && alerts.every((x) => x.severity === 'NOTICE');
  })());
check('no execution/sign-up/wallet methods in registry',
  !/function (execute|sign|swap|stake|claim|connectWallet|join)/.test(registry));
check('web+mobile panels mounted, colour law no green/red hex',
  earnings.includes('<IntelFabricPanel />') && mobileEarnings.includes('<IntelFabricPanel />')
  && !/#32D74B|#FF3B30/i.test(panel) && panel.includes('CAN_EXECUTE=false')
  && mobile.includes('touch.min'));
check('risk locks: caps/stops/diversification/verified-only/downside/never-never-losing',
  M.RISK_LOCKS.length === 6
  && ['cap-per-source','stop-rules','diversification','verified-only-scaling','downside-named','never-never-losing']
    .every((id) => M.RISK_LOCKS.some((r) => r.id === id && r.downside.length > 20)));
check('every strategy play locked, downside+scale gate named, no never-losing guarantee',
  M.intelRiskSummary().everyPlayLocked === true
  && M.intelRiskSummary().neverLosingGuaranteed === false
  && M.STRATEGY_PLAYS.every((p) => !/never lose|guaranteed profit|risk.free/i.test(p.play)));
check('panels render risk lock section',
  panel.includes('tight lock') && mobile.includes('tight lock'));
report();

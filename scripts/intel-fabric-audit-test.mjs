/* Intelligence Fabric evidence/coverage audit test (Lane 06b
 * depth-2, extended wave2-F depth-3). Run: node scripts/intel-fabric-audit-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const A = await loadBundled('src/intel-fabric-audit.ts', 'intel-fabric-audit');
const M = await loadBundled('src/intel-fabric.ts', 'intel-fabric-for-audit');
const { check, report } = makeChecks('Intelligence Fabric Audit');
const pure = readFileSync('packages/knowledge-data/src/intel-fabric-audit.ts', 'utf8');
const wrapper = readFileSync('src/intel-fabric-audit.ts', 'utf8');

const opps = M.intelOpportunities();
const audit = A.intelEvidenceAudit();
const KEYS = ['profitability', 'reliability', 'risk', 'effort', 'hardware'];
const count = (list, lane, key, state) => list.filter(
  (o) => (lane === null || o.lane === lane) && o.components[key].state === state).length;

check('census measured only: 159 total, 101 EARNING (kashkick row, wave5 EARNING-8) + 58 DEX, INTACT, no violations',
  audit.total === 159 && audit.integrity === 'INTACT' && audit.violations.length === 0
  && audit.lanes.map((l) => `${l.lane}:${l.opportunities}`).join(',') === 'EARNING:101,DEX:58');
check('workers 0, canExecute false, checkedAt carried from fabric',
  audit.workers === 0 && audit.canExecute === false && audit.checkedAt === M.INTEL_CHECKED_AT);
check('per-component census exact vs recorded fabric (all lanes + per lane)',
  KEYS.every((k) => {
    const c = audit.components[k];
    return c.measured === 159
      && c.strong === count(opps, null, k, 'STRONG')
      && c.moderate === count(opps, null, k, 'MODERATE')
      && c.weak === count(opps, null, k, 'WEAK')
      && c.unknown === count(opps, null, k, 'UNKNOWN')
      && c.blocked === count(opps, null, k, 'BLOCKED')
      && c.strong + c.moderate + c.weak + c.unknown + c.blocked === c.measured
      && audit.lanes.every((l) => l.components[k].measured === l.opportunities
        && l.components[k].unknown === count(opps, l.lane, k, 'UNKNOWN')
        && l.components[k].blocked === count(opps, l.lane, k, 'BLOCKED'));
  }));
check('UNKNOWN counted as UNKNOWN, never $0: DEX profitability all UNKNOWN, majority overall',
  audit.lanes[1].components.profitability.unknown === 58
  && audit.components.profitability.unknown > 100
  && !/\$0/.test(JSON.stringify(audit.components)));
check('BLOCKED census matches closed sources, earning lane only',
  audit.components.profitability.blocked >= 5
  && audit.lanes[0].components.profitability.blocked === audit.components.profitability.blocked
  && audit.lanes[1].components.profitability.blocked === 0);
check('evidence coverage counts: 795 measured, all named, none missing',
  audit.evidenceCoverage.measured === 795
  && audit.evidenceCoverage.named === 795
  && audit.evidenceCoverage.missing === 0);
check('proposal integrity: all PROPOSED_NOT_ASSIGNED, canonical tribe, denied complete',
  audit.proposals.total === 159
  && audit.proposals.proposedNotAssigned === 159
  && audit.proposals.canonicalTribe === 159
  && audit.proposals.deniedComplete === 159
  && audit.proposals.missionNamed === 159
  && audit.proposals.roleNamed === 159
  && opps.some((o) => o.assignmentProposal.tribe === 'MANASSEH')
  && opps.every((o) => o.assignmentProposal.tribe !== 'DAN'));
check('seam truth: recorded 159, live NOT_CONNECTED 159, live claimed 0',
  audit.seams.recorded === 159 && audit.seams.liveNotConnected === 159
  && audit.seams.liveClaimedConnected === 0);
check('ranking integrity: lexicographic, UNKNOWN after measured, BLOCKED last, no score',
  audit.ranking.lexicographic === true
  && audit.ranking.unknownNeverAheadOfMeasured === true
  && audit.ranking.blockedLast === true
  && audit.ranking.scoreFieldPresent === false
  && !('score' in audit) && !/\bscore\s*:/.test(pure));
check('truth census sums to lane totals, carried unchanged',
  audit.lanes.every((l) => Object.values(l.truth).reduce((a, b) => a + b, 0) === l.opportunities));
check('deterministic and input not mutated',
  JSON.stringify(A.intelEvidenceAudit()) === JSON.stringify(audit)
  && (() => {
    const before = opps.map((o) => o.id).join(',');
    A.intelEvidenceAudit(opps);
    return opps.map((o) => o.id).join(',') === before;
  })());
check('empty input is a measured zero-record census, still workers 0 / canExecute false',
  (() => {
    const e = A.intelEvidenceAudit([]);
    return e.total === 0 && e.evidenceCoverage.measured === 0
      && e.workers === 0 && e.canExecute === false && e.integrity === 'INTACT';
  })());

/* Tamper detection: each defect must actually be caught. */
const tamper = (mutate) => {
  const list = structuredClone(opps.slice(0, 4));
  mutate(list);
  return A.intelEvidenceAudit(list);
};
check('tamper: claimed live seam is a violation, never a connection finding',
  (() => {
    const t = tamper((l) => { l[0].seams.live = 'CONNECTED'; });
    return t.integrity === 'VIOLATIONS_FOUND' && t.seams.liveClaimedConnected === 1
      && t.violations.some((v) => v.startsWith('seam-live-claimed:'));
  })());
check('tamper: assigned proposal / non-canonical tribe / incomplete denied caught',
  tamper((l) => { l[0].assignmentProposal.state = 'ASSIGNED'; })
    .violations.some((v) => v.startsWith('proposal-not-proposed-not-assigned:'))
  && tamper((l) => { l[0].assignmentProposal.tribe = 'DAN'; })
    .violations.some((v) => v.startsWith('proposal-non-canonical-tribe:'))
  && tamper((l) => { l[0].assignmentProposal.denied = ['sign']; })
    .violations.some((v) => v.startsWith('proposal-denied-incomplete:')));
check('tamper: missing evidence / unlabelled UNKNOWN profitability / score / duplicate caught',
  tamper((l) => { l[0].components.risk.evidence = '  '; })
    .violations.some((v) => v.startsWith('evidence-missing:'))
  && tamper((l) => {
    l[0].components.profitability = { state: 'UNKNOWN', evidence: 'amount pending' };
  }).violations.some((v) => v.startsWith('unknown-profitability-unlabelled:'))
  && tamper((l) => { l[0].score = 9; })
    .violations.some((v) => v.startsWith('single-score-field:'))
  && tamper((l) => { l[1].id = l[0].id; }).duplicateIds.length === 1);

/* Gate verdicts through the governed path only. */
const rep = A.intelFabricAuditReport();
const byProbe = (name, via) => rep.gate.find((g) => g.probe === name && g.via === via);
check('gate: STAR encyclopedia counts ALLOWED via checkAccess, OK via knowledgeReadSync',
  byProbe('star-encyclopedia-counts', 'checkAccess')?.outcome === 'ALLOWED'
  && byProbe('star-encyclopedia-counts', 'knowledgeReadSync')?.outcome === 'OK');
check('gate: financialExecution DENIED (knowledgeAccess/PROHIBITED), never NO_DATA',
  byProbe('star-financial-execution', 'checkAccess')?.outcome === 'DENIED'
  && byProbe('star-financial-execution', 'checkAccess')?.axis === 'knowledgeAccess'
  && /PROHIBITED/.test(byProbe('star-financial-execution', 'checkAccess')?.reason ?? '')
  && byProbe('star-financial-execution', 'knowledgeReadSync')?.outcome === 'DENIED');
check('gate: resourceEngine NOT_CONNECTED / NO_DATA — permitted actor, absent source',
  byProbe('star-resource-engine', 'checkAccess')?.outcome === 'NOT_CONNECTED'
  && byProbe('star-resource-engine', 'knowledgeReadSync')?.outcome === 'NO_DATA');
check('gate: unknown principal DENIED on actor axis',
  byProbe('unknown-principal-encyclopedia', 'checkAccess')?.outcome === 'DENIED'
  && byProbe('unknown-principal-encyclopedia', 'checkAccess')?.axis === 'actor');
check('report: F2-OPEN-1 named OPEN (not closed), workers 0, canExecute false',
  rep.f2Open1 === 'OPEN_NOT_CLOSED_BY_THIS_AUDIT'
  && rep.workers === 0 && rep.canExecute === false && rep.audit.integrity === 'INTACT');
check('wrapper uses governed path only — no direct adapter calls',
  wrapper.includes('checkAccess') && wrapper.includes('knowledgeReadSync')
  && !/encyclopediaChildren|encyclopediaSearchTitle|encyclopediaCounts\(|searchRecall|searchNavigation|searchWeb|lendingStablecoins|lendingProtocols|lendingBorrow/.test(
    wrapper.replace(/\/\*[\s\S]*?\*\//g, '')));
check('pure audit: no fetch/storage/clock/random, no execution methods',
  !/fetch\(|localStorage|Date\.now|Math\.random/.test(pure)
  && !/function (execute|sign|swap|stake|claim|connectWallet|join)/.test(pure + wrapper));

/* Depth-3 (wave2-F): category/Tribe censuses, gap profile,
 * owner steps, strategy audit, rank head — all measured. */
check('depth3 categories: sums to 159, per-lane sums exact, unknown/blocked exact',
  audit.categories.reduce((a, c) => a + c.opportunities, 0) === 159
  && audit.categories.filter((c) => c.lane === 'EARNING').reduce((a, c) => a + c.opportunities, 0) === 101
  && audit.categories.filter((c) => c.lane === 'DEX').reduce((a, c) => a + c.opportunities, 0) === 58
  && audit.categories.every((c) => {
    const rows = opps.filter((o) => o.lane === c.lane && o.category === c.category);
    return c.opportunities === rows.length
      && c.unknownProfitability === rows.filter((o) => o.components.profitability.state === 'UNKNOWN').length
      && c.blockedProfitability === rows.filter((o) => o.components.profitability.state === 'BLOCKED').length;
  }));
check('depth3 tribes: all 12 canonical seats measured, proposals sum to 159, no DAN seat',
  audit.tribes.length === 12
  && audit.tribes.reduce((a, x) => a + x.proposals, 0) === 159
  && audit.tribes.every((x) => x.proposals
      === opps.filter((o) => o.assignmentProposal.tribe === x.tribe).length)
  && !audit.tribes.some((x) => x.tribe === 'DAN')
  && audit.tribes.some((x) => x.tribe === 'MANASSEH' && x.proposals > 0));
check('depth3 gap profile: histogram sums to 159 and matches UNKNOWN census',
  audit.gapProfile.unknownComponentHistogram.length === 6
  && audit.gapProfile.unknownComponentHistogram.reduce((a, n) => a + n, 0) === 159
  && audit.gapProfile.unknownComponentHistogram.reduce((a, n, i) => a + n * i, 0)
      === KEYS.reduce((a, k) => a + audit.components[k].unknown, 0)
  && audit.gapProfile.anyUnknown === 159 - audit.gapProfile.unknownComponentHistogram[0]
  && audit.gapProfile.fullyMeasured <= audit.gapProfile.unknownComponentHistogram[0]);
check('depth3 owner steps: do-not-join equals BLOCKED census, sums to 159',
  audit.ownerSteps.doNotJoin === audit.components.profitability.blocked
  && audit.ownerSteps.doNotJoin + audit.ownerSteps.ownerReviews + audit.ownerSteps.other === 159
  && audit.ownerSteps.other === 0);
check('depth3 strategy audit: ladder sequential, locks/plays complete, no guarantee claim',
  audit.strategy.ladderStages === 4 && audit.strategy.ladderSequential === true
  && audit.strategy.ladderEvidenceNamed === 4 && audit.strategy.ladderGuardrailNamed === 4
  && audit.strategy.riskLocks === 6 && audit.strategy.riskLockDownsideNamed === 6
  && audit.strategy.plays === 4 && audit.strategy.playsLocked === 4
  && audit.strategy.playsDownsideNamed === 4 && audit.strategy.playsScaleGateNamed === 4
  && audit.strategy.guaranteeClaims === 0
  && audit.strategy.selfDiffAlerts === 0 && audit.strategy.alertSeverity === 'NOTICE');
check('depth3 rank head: 8 ids match rankIntel head, profitability states carried',
  audit.rankHead.length === 8
  && audit.rankHead.every((h, i) => h.id === M.rankIntel(opps)[i].id
      && h.profitability === M.rankIntel(opps)[i].components.profitability.state));
check('depth3 package export + panels render measured audit line (web+mobile)',
  JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'))
    .exports['./intel-fabric-audit'] === './src/intel-fabric-audit.ts'
  && readFileSync('src/worlds/IntelFabricPanel.tsx', 'utf8').includes('Audit (depth-3, measured)')
  && readFileSync('mobile/src/components/IntelFabricPanel.tsx', 'utf8').includes('Audit (depth-3, measured)'));
report();

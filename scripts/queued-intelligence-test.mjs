// Queued intelligence packages (2026-12-12): dependency /
// failure-cascade, tokenomics / treasury / MEV surfaces,
// simulator path comparison, per-token surface, Globe
// coverage fix. Honesty: UNKNOWN/UNMEASURED/NOT_CONNECTED/
// NO_DATA only, no score/probability/return, no ranking by
// outcome, CONTRACT UNKNOWN never guessed, coverage measured
// against the registry (no stray/overlap inflation).
import { loadBundled, makeChecks, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const {
  DEPENDENCY_NODES, CASCADE_PATHS, TOKENOMICS_ROWS, TREASURY_ROWS, MEV_ROWS,
  cascadeReach, dependencyForWorkspace, compareSimulationPaths,
  perTokenSurface, perTokenSymbols, queuedIntelligenceViolations,
} = await loadBundled('src/queued-intelligence.ts', 'queued-intelligence');
const { workspacePanelCoverage, structuredPanelViolations } =
  await loadBundled('src/workspace-structured-panels.ts', 'workspace-structured-panels-q');
const { globeRegistryCounts, structuredDepthViolations } =
  await loadBundled('src/structured-depth.ts', 'structured-depth-q');
const { simulate } = await loadBundled('src/simulator.ts', 'simulator-q');

const { check, report } = makeChecks('Queued intelligence');

// dependency / cascade
check('dependency nodes recorded, all UNMEASURED',
  DEPENDENCY_NODES.length >= 8 && DEPENDENCY_NODES.every((n) => n.state === 'UNMEASURED'));
check('every dependsOn resolves, no cycles',
  DEPENDENCY_NODES.every((n) =>
    n.dependsOn.every((d) => DEPENDENCY_NODES.some((x) => x.id === d)) &&
    !cascadeReach(n.id).includes(n.id)));
check('oracle cascade reach includes contract/liquidity chain',
  cascadeReach('oracle').includes('contract') && cascadeReach('network').length >= 5,
  cascadeReach('network').join(','));
check('cascade paths qualitative, >=6, ordered steps, owner check',
  CASCADE_PATHS.length >= 6 &&
  CASCADE_PATHS.every((c) => c.state === 'UNMEASURED' && c.steps.length >= 2 && c.ownerCheck.trim()));
check('risk workspace watches cascades', dependencyForWorkspace('risk').cascades.length >= 3);
check('no probability/score fields on cascades',
  CASCADE_PATHS.every((c) => !('probability' in c) && !('score' in c) && !('likelihood' in c)));

// tokenomics / treasury / MEV
for (const [name, rows] of [['tokenomics', TOKENOMICS_ROWS], ['treasury', TREASURY_ROWS], ['mev', MEV_ROWS]]) {
  check(`${name} rows honest states + evidence needed`,
    rows.length >= 5 &&
    rows.every((r) => ['UNKNOWN', 'NOT_CONNECTED', 'NO_DATA'].includes(r.state) && r.evidenceNeeded.trim()),
    JSON.stringify(rows.map((r) => r.state)));
}

// simulator path comparison
const opp = (id, networkId, strategyId) => ({
  id, title: `Opp ${id}`, assetRef: { assetClassId: 'a', chain: networkId },
  networkRef: { networkId }, majorActivityId: 'm1', typeId: 't1', strategyId,
});
const empty = compareSimulationPaths([]);
check('empty comparison = NO_DATA note, not rankable',
  empty.rows.length === 0 && empty.verdict === 'NOT_RANKABLE_BY_OUTCOME' && /NO_DATA/.test(empty.note));
const cmp = compareSimulationPaths([
  simulate(opp('1', 'base', 's1'), '50', 'USD'),
  simulate(opp('2', 'ethereum', 's2'), '50', 'USD'),
]);
check('comparison rows SIMULATION_ONLY, outcome UNKNOWN, unknowns measured',
  cmp.rows.length === 2 &&
  cmp.rows.every((r) => r.accountingScope === 'SIMULATION_ONLY' &&
    r.expectedOutcome === 'UNKNOWN' && r.unknownCount > 0 && r.unknownCosts.length > 0));
check('shared/divergent from recorded inputs only',
  cmp.shared.includes('amount') && cmp.shared.includes('currency') &&
  cmp.divergent.includes('network') && cmp.divergent.includes('strategy'),
  JSON.stringify({ shared: cmp.shared, divergent: cmp.divergent }));
check('no return/rank/score fields in comparison rows',
  cmp.rows.every((r) => !/return|apy|yield|profit|rank|score/i.test(Object.keys(r).join(','))));

// per-token
const symbols = perTokenSymbols();
check('per-token universe recorded', symbols.length >= 40, String(symbols.length));
const first = perTokenSurface(symbols[0]);
check('per-token surface UNVERIFIED, price NO_DATA, checklists attached',
  !!first && first.truthState === 'UNVERIFIED' && first.priceState === 'NO_DATA' &&
  first.tokenomics.length === TOKENOMICS_ROWS.length &&
  first.treasury.length === TREASURY_ROWS.length &&
  first.mev.length === MEV_ROWS.length && first.dependencies.length > 0);
check('unknown symbol = null, never fabricated', perTokenSurface('NOT-A-REAL-SYMBOL-XYZ') === null);
const unknownContract = symbols.map(perTokenSurface).find((s) => s && !s.contract);
check('contract-unknown token reads CONTRACT UNKNOWN',
  !unknownContract || unknownContract.contractState === 'CONTRACT UNKNOWN');
const stable = perTokenSurface('USDC');
check('stablecoin per-token carries depeg cascade',
  !!stable && stable.cascades.some((c) => c.id === 'depeg-cascade'));

// Globe coverage fix
const cov = workspacePanelCoverage();
check('globe coverage 53 live-leg + 2 structured = 58, measured vs registry',
  cov.total === 58 && cov.live === 53 && cov.structured === 2 &&
  cov.uncovered.length === 0 && cov.overlap.length === 0 && cov.stray.length === 0,
  JSON.stringify(cov));
const globe = globeRegistryCounts();
/* globeRegistryCounts() no longer carries gatedNoFeedPanels/
 * noLiveLegPanels; the partition lives on workspacePanelCoverage(). */
check('globe counts carry uncovered/overlap/stray, D6 sphere-only',
  globe.livePanels === 53 && globe.structuredPanels === 2 &&
  cov.gatedOrNoFeed === 3 && cov.noLiveLeg === 0 &&
  globe.livePanels + globe.structuredPanels + cov.gatedOrNoFeed + cov.noLiveLeg - globe.overlap.length === globe.total &&
  globe.uncovered.length === 0 && globe.overlap.length === 0 && globe.stray.length === 0 &&
  globe.verifiedCryptoLocations === 'NONE_RECORDED');

check('queued honesty guard clean', queuedIntelligenceViolations().length === 0,
  queuedIntelligenceViolations().join(','));
check('structured guard clean after coverage fix', structuredPanelViolations().length === 0,
  structuredPanelViolations().join(','));
check('structured-depth guard clean after coverage fix', structuredDepthViolations().length === 0,
  structuredDepthViolations().join(','));
report();

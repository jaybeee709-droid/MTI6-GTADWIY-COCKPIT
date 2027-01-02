// Crypto World workspace depth (Wave7 lane B, 2026-12-15).
// Verifies: all 58 briefs observation-only (execution DISABLED,
// canExecute false, no EXECUTE ladder), taxonomy Crypto=Crypto
// World / non-crypto money=Earnings, honest data states
// (gated OWNER_GATED, CEX NOT_CONNECTED, globe/encyclopedia
// RECORDED_ONLY), related joins valid/deterministic, compare
// depth, measured census sums, deterministic search, and that
// the UI wiring (detail panel, compare rows, index search) is
// present in source.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const {
  CRYPTO_TAXONOMY, taxonomyWorldFor, workspaceObservationBrief,
  relatedWorkspaces, compareWorkspaceDepth, workspaceDepthCensus,
  searchCryptoWorkspaces, cryptoWorkspaceDepthViolations,
} = await loadBundled('src/crypto-workspace-depth.ts', 'crypto-workspace-depth');
const { CRYPTO_WORKSPACES } = await loadBundled('src/crypto-workspaces-data.ts', 'crypto-workspaces-data-depth');

const { check, report } = makeChecks('Crypto workspace depth');

check('taxonomy: crypto = Crypto World', taxonomyWorldFor('crypto') === 'DEX and CEX World');
check('taxonomy: non-crypto money = Earnings', taxonomyWorldFor('non-crypto-money') === 'Earnings');
check('taxonomy law names both sides', /DEX and CEX World/.test(CRYPTO_TAXONOMY.law) && /Earnings/.test(CRYPTO_TAXONOMY.law));

const briefs = CRYPTO_WORKSPACES.map((w) => workspaceObservationBrief(w.id));
check('58 workspaces, 58 briefs', CRYPTO_WORKSPACES.length === 58 && briefs.every(Boolean));
check('every brief execution DISABLED + canExecute false',
  briefs.every((b) => b.execution === 'DISABLED' && b.canExecute === false));
check('no ladder top is EXECUTE', briefs.every((b) => b.ladderTop !== 'EXECUTE'));
check('every brief in Crypto World with a category',
  briefs.every((b) => b.taxonomyWorld === 'DEX and CEX World' && b.categoryId && b.categoryLabel));
check('every brief has 6 checklist rows incl. ladder + taxonomy',
  briefs.every((b) => b.checks.length === 6
    && b.checks.some((c) => c.id === 'ladder' && /DISABLED/.test(c.detail))
    && b.checks.some((c) => c.id === 'taxonomy' && /Earnings/.test(c.detail))));
check('unknown workspace brief is null', workspaceObservationBrief('nope') === null);

check('gated seats OWNER_GATED (ai-compute, modular)',
  ['ai-compute', 'modular'].every((id) => workspaceObservationBrief(id).dataState === 'OWNER_GATED'));
check('cex-intelligence NOT_CONNECTED (no canonical feed)',
  workspaceObservationBrief('cex-intelligence').dataState === 'NOT_CONNECTED');
check('globe + encyclopedia RECORDED_ONLY',
  ['globe', 'encyclopedia'].every((id) => workspaceObservationBrief(id).dataState === 'RECORDED_ONLY'));
check('staking PANEL_OWNED (brief derives no live figure)',
  workspaceObservationBrief('staking').dataState === 'PANEL_OWNED'
  && workspaceObservationBrief('staking').checks
    .find((c) => c.id === 'freshness-source').state === 'NOT_DERIVED_HERE');
check('no forbidden claim in any brief (no %, guarantee, score, direction)',
  !/\d+(\.\d+)?\s*%|guaranteed|win ?rate|confidence score|risk score|risk grade|\bbullish\b|\bbearish\b/i
    .test(JSON.stringify(briefs)));

const census = workspaceDepthCensus();
check('census total 58, groups sum 58, categories sum 58',
  census.total === 58
  && census.byGroup.reduce((n, g) => n + g.count, 0) === 58
  && census.byCategory.reduce((n, c) => n + c.count, 0) === 58
  && census.byCategory.length === 8, JSON.stringify(census.byCategory));
check('census data states sum 58 and stay distinct',
  Object.values(census.byDataState).reduce((n, v) => n + v, 0) === 58
  && census.byDataState.OWNER_GATED === 2
  && census.byDataState.NOT_CONNECTED === 1
  && census.byDataState.RECORDED_ONLY === 2
  && census.byDataState.PANEL_OWNED === 53, JSON.stringify(census.byDataState));
check('census gated 2, no-feed 1, execution disabled 58/58',
  census.gated === 2 && census.noCanonicalFeed === 1 && census.executionDisabled === 58);
check('census majors measured (with + without = 58)',
  census.withRecordedMajors + census.withoutRecordedMajors.length === 58,
  JSON.stringify(census.withoutRecordedMajors));

for (const id of ['staking', 'ai-compute', 'cex-intelligence', 'home']) {
  const rel = relatedWorkspaces(id);
  check(`related(${id}) non-empty, no self, no dup, reasons present`,
    rel.length > 0
    && rel.every((r) => r.workspaceId !== id && r.reasons.length > 0)
    && new Set(rel.map((r) => r.workspaceId)).size === rel.length,
    JSON.stringify(rel.map((r) => r.workspaceId)));
}
check('related is deterministic',
  JSON.stringify(relatedWorkspaces('staking')) === JSON.stringify(relatedWorkspaces('staking')));
check('related limit clamps to 1..12',
  relatedWorkspaces('staking', 1).length === 1 && relatedWorkspaces('staking', 99).length <= 12);
check('related(unknown) empty', relatedWorkspaces('nope').length === 0);
check('ALL rollup never counts as shared family',
  CRYPTO_WORKSPACES.every((w) => relatedWorkspaces(w.id, 12)
    .every((r) => !r.sharedFamilies.includes('ALL'))));

const cmp = compareWorkspaceDepth('staking', 'liquid-staking');
check('compare staking vs liquid-staking: same category, execution disabled',
  cmp && cmp.sameCategory === true && cmp.execution === 'DISABLED' && cmp.canExecute === false,
  JSON.stringify(cmp));
check('compare shared/only majors partition both sides',
  cmp.sharedMajors.length + cmp.onlyAMajors.length
    === workspaceObservationBrief('staking').majors.length
      + workspaceObservationBrief('staking').secondaryMajors.length);
check('compare unknown side is null', compareWorkspaceDepth('staking', 'nope') === null);
check('compare same workspace flagged', compareWorkspaceDepth('risk', 'risk').sameWorkspace === true);

check('empty search = all 58 in registry order',
  JSON.stringify(searchCryptoWorkspaces('')) === JSON.stringify(CRYPTO_WORKSPACES.map((w) => w.id)));
check('search staking finds staking first',
  searchCryptoWorkspaces('staking')[0] === 'staking', searchCryptoWorkspaces('staking').join(','));
check('search is token-AND (liquid staking narrows)',
  searchCryptoWorkspaces('liquid staking').includes('liquid-staking')
  && searchCryptoWorkspaces('liquid staking').length <= searchCryptoWorkspaces('staking').length);
check('search no-match = honest empty', searchCryptoWorkspaces('zzzz-no-match').length === 0);
check('search deterministic',
  JSON.stringify(searchCryptoWorkspaces('oracle')) === JSON.stringify(searchCryptoWorkspaces('oracle')));

check('honesty guard clean', cryptoWorkspaceDepthViolations().length === 0,
  cryptoWorkspaceDepthViolations().join(','));

// UI wiring present in source (detail panel on all 58, compare
// depth rows, index search + census).
const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');
check('detail renders CryptoWorkspaceDepthPanel',
  /CryptoWorkspaceDepthPanel/.test(read('src/screens/CryptoWorkspaces-detail.tsx')));
check('panel renders brief checks + related, execution disabled',
  /workspaceObservationBrief/.test(read('src/screens/CryptoWorkspaceDepthPanel.tsx'))
  && /relatedWorkspaces/.test(read('src/screens/CryptoWorkspaceDepthPanel.tsx'))
  && /EXECUTION DISABLED/.test(read('src/screens/CryptoWorkspaceDepthPanel.tsx')));
check('compare renders depth rows',
  /compareWorkspaceDepth/.test(read('src/screens/CryptoWorkspaces-compare.tsx')));
check('index wires search + census',
  /searchCryptoWorkspaces/.test(read('src/screens/CryptoWorkspaces-index.tsx'))
  && /workspaceDepthCensus/.test(read('src/screens/CryptoWorkspaces-index.tsx')));

report();

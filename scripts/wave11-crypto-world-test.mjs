// Wave11 lane A — Crypto World coverage-gap depth (2026-12-15).
// Gap census over the 58: NOT_RECORDED never zero/safe, partitions
// sum exactly, execution DISABLED everywhere, malformed search
// returns [] (never padded with all 58).
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const G = await loadBundled('src/crypto-world-gaps.ts', 'w11-crypto-gaps');
const D = await loadBundled('src/crypto-workspace-depth.ts', 'w11-crypto-depth');
const { check, report } = makeChecks('wave11-crypto-world');

const g = G.cryptoGapCensus();
console.log('gap census:', JSON.stringify({ total: g.total, byAxis: g.byAxis,
  withGaps: g.withGaps.length, complete: g.complete.length }));
check('total 58', g.total === 58);
for (const axis of ['identity', 'cost', 'risk'])
  check(`${axis}: recorded+missing=58`, g.byAxis[axis].recorded + g.byAxis[axis].missing === 58);
check('withGaps+complete=58', g.withGaps.length + g.complete.length === 58);
check('category totals sum 58', g.byCategory.reduce((n, c) => n + c.total, 0) === 58);
check('category gaps sum = withGaps',
  g.byCategory.reduce((n, c) => n + c.withGaps, 0) === g.withGaps.length);
check('execution DISABLED 58/58', g.executionDisabled === 58);
check('every gap row canExecute=false, missing non-empty',
  g.withGaps.every((r) => r.canExecute === false && r.execution === 'DISABLED' && r.missing.length > 0));
check('no workspace in both partitions',
  g.withGaps.every((r) => !g.complete.includes(r.workspaceId)));
check('gap rows unique', new Set(g.withGaps.map((r) => r.workspaceId)).size === g.withGaps.length);
check('note keeps UNKNOWN-never-zero', /UNKNOWN \(never zero\)/.test(g.note));
check('violations empty', G.cryptoGapViolations().length === 0, G.cryptoGapViolations().join(','));
check('depth violations still empty', D.cryptoWorkspaceDepthViolations().length === 0,
  D.cryptoWorkspaceDepthViolations().join(','));
check('unknown workspace gaps null', G.workspaceGaps('nope') === null);
check('malformed id gaps null', G.workspaceGaps(null) === null && G.workspaceGaps(42) === null
  && G.workspaceGaps({}) === null);
const known = g.withGaps[0] ?? null;
check('gap row round-trips via workspaceGaps',
  known === null || JSON.stringify(G.workspaceGaps(known.workspaceId)) === JSON.stringify(known));
check('complete workspace has no missing axes',
  g.complete.length === 0 || G.workspaceGaps(g.complete[0]).missing.length === 0);
check('malformed search returns [] not all 58',
  D.searchCryptoWorkspaces(null).length === 0 && D.searchCryptoWorkspaces(42).length === 0
  && D.searchCryptoWorkspaces(undefined).length === 0);
check('empty search still all 58', D.searchCryptoWorkspaces('').length === 58);
check('taxonomy law intact', D.taxonomyWorldFor('crypto') === 'Crypto World'
  && D.taxonomyWorldFor('non-crypto-money') === 'Earnings');
check('census deterministic', JSON.stringify(G.cryptoGapCensus()) === JSON.stringify(g));
check('no forbidden claims in census',
  !/%|guaranteed|risk score|\bbullish\b/i.test(JSON.stringify(g)));

finish(report());

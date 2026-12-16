// Wave15 lane A — Crypto World gap-pattern depth. Partitions sum
// to 58, patterns rebuild axis totals, execution DISABLED 58/58.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/crypto-world-depth15.ts', 'w15-crypto');
const G = await loadBundled('src/crypto-world-gaps.ts', 'w15-crypto-gaps');
const { check, report } = makeChecks('wave15-crypto-world');
const c = M.cryptoGapPatternCensus();
console.log('pattern census:', JSON.stringify(c));
check('total 58', c.total === 58);
check('missing-count partition 58', Object.values(c.byMissingCount).reduce((n,x)=>n+x,0)===58);
check('pattern partition 58', Object.values(c.byPattern).reduce((n,x)=>n+x,0)===58);
check('complete pattern = gap census complete', c.byPattern.complete === G.cryptoGapCensus().complete.length);
check('category classes partition categories', Object.values(c.categoriesByClass).reduce((n,x)=>n+x,0)===c.categoryClasses.length);
check('execution DISABLED 58/58', c.executionDisabled===58 && c.execution==='DISABLED');
check('violations empty', M.cryptoGapPatternViolations().length===0, M.cryptoGapPatternViolations().join(','));
check('wave11 gap violations still empty', G.cryptoGapViolations().length===0);
check('deterministic', JSON.stringify(M.cryptoGapPatternCensus())===JSON.stringify(c));
check('no forbidden claims', !/%|guaranteed|risk score|\bbullish\b/i.test(JSON.stringify(c)));
finish(report());

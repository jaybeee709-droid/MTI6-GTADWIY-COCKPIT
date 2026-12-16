// Wave15 lane C — Encyclopedia tree-shape integrity, 2784 census.
// Truth UNVERIFIED; fabricated corrupt rows prove detectors fire.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/encyclopedia-integrity-depth15.ts', 'w15-encyclopedia');
const DATA = await loadBundled('packages/knowledge-data/src/encyclopedia-data.ts', 'w15-enc-data');
const X = await loadBundled('packages/knowledge-data/src/encyclopedia-explorer.ts', 'w15-enc-explorer');
const { check, report } = makeChecks('wave15-encyclopedia');
const rows = DATA.ENCYCLOPEDIA_INDEX, levels = X.ENCYCLOPEDIA_LEVELS;
const t = M.encyclopediaTreeCensus(rows, levels);
console.log('tree census:', JSON.stringify({total:t.total,roots:t.roots,leaves:t.leaves,internal:t.internal,maxChildren:t.maxChildren,buckets:t.definitionBuckets,collisions:t.siblingTitleCollisions.length}));
check('total 2784 declared 2784', t.total===2784 && DATA.ENCYCLOPEDIA_COUNTS.total===2784);
check('roots 28, subtree sum 2784', t.roots===28 && Object.values(t.rootSubtreeSizes).reduce((n,x)=>n+x,0)===2784);
check('leaves+internal 2784', t.leaves+t.internal===2784);
check('definition buckets 2784', t.definitionBuckets.missing+t.definitionBuckets.short+t.definitionBuckets.standard===2784);
check('no sibling title collisions', t.siblingTitleCollisions.length===0);
check('truth UNVERIFIED', t.truthState==='UNVERIFIED');
check('violations empty', M.encyclopediaTreeViolations(rows,2784,levels).length===0, M.encyclopediaTreeViolations(rows,2784,levels).join(','));
// Fabricated: duplicate sibling title + missing definition detected.
const fake = [
  {id:'r',title:'Root',level:levels[0],parent:'',definition:'x'.repeat(50)},
  {id:'a',title:'Same',level:levels[1],parent:'r',definition:''},
  {id:'b',title:' same ',level:levels[1],parent:'r',definition:'short'},
];
const f = M.encyclopediaTreeCensus(fake, levels);
check('fabricated collision detected', f.siblingTitleCollisions.length===1 && f.siblingTitleCollisions[0]==='b');
check('fabricated buckets partition', f.definitionBuckets.missing===1 && f.definitionBuckets.short===1 && f.definitionBuckets.standard===1);
check('fabricated total flagged vs 2784', M.encyclopediaTreeViolations(fake,3,levels).some(v=>v.includes('2784')));
finish(report());

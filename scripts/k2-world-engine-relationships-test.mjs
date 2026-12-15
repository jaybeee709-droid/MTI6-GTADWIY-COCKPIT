// K2 (2026-12-15): World Engine relationship integrity over the
// frozen graph (895 nodes / 960 edges). No phantom endpoints, no
// self-loops, no duplicate triples, adjacency mirrors edges.
import { loadBundled, installLocalStorageShim, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const b = await loadBundled('src/world-engine-bridge.ts', 'k2-bridge');
const { check, report } = makeChecks('K2 world engine relationships');
const a = b.worldEngineRelationshipAudit();
console.log('relationship audit:', JSON.stringify(a));

check('frozen counts 895 nodes / 960 edges / 0 unresolved',
  a.nodeCount === 895 && a.edgeCount === 960 && a.unresolvedCount === 0);
check('no dangling endpoints (no phantom relationships)',
  a.danglingFrom === 0 && a.danglingTo === 0);
check('no self-loops, no duplicate triples', a.selfLoops === 0 && a.duplicateTriples === 0);
check('adjacency mirrors edges both directions (1920 = 2x960)',
  a.missingAdjacency === 0 && a.adjacencyEntries === 1920);
check('byKind / byEdgeType tallies sum to node/edge counts',
  a.byKindSum === 895 && a.byEdgeTypeSum === 960);
check('isolated nodes counted by kind: 58 crypto + 12 principals + 7 angels = 77',
  a.isolatedByKind.CRYPTO_RECORD === 58 && a.isolatedByKind.PRINCIPAL === 12 &&
  a.isolatedByKind.ANGEL === 7 && a.isolatedTotal === 77);
check('audit intact verdict', a.intact === true);
// Cross-check K1: the 8 dead-end families are among isolated crypto nodes.
const g = b.loadFrozenGraph();
const touched = new Set();
g.edges.forEach((e) => { touched.add(e.from); touched.add(e.to); });
const isolatedFamilies = Object.keys(g.nodes)
  .filter((id) => !touched.has(id) && id.startsWith('crypto:family-'));
check('8 isolated family nodes match K1 dead-end families', isolatedFamilies.length === 8,
  isolatedFamilies.join(','));
check('unknown node still NO_DATA (null, never phantom)',
  b.worldEngineNode('no-such-node-zzz') === null);
finish(report());

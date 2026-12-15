// Meaning Stars relationship graph depth + governed evidence fetch
// (Lane 24, 2026-12-15). Recorded edges only; EXAMPLE_STRUCTURE
// contributes nothing; evidence panel reads through the governed
// fetchProtocolIndex, never a raw double-fetch.
// Run from repo root: node scripts/meaning-stars-relationships-test.mjs
import { readFileSync } from 'node:fs';
import { makeChecks, loadBundled, finish } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Meaning Stars relationships');
const depth = await loadBundled(
  'packages/knowledge-data/src/meaning-stars-depth.ts', 'meaning-stars-depth');

const recorded = [{
  id: 'rec-alerts', label: 'Recorded security alerts', hubStarId: 'alert-a',
  memberStarIds: ['alert-b', 'alert-c'],
  relation: 'recorded-alerts-sharing-domain',
  provenance: 'recorded alert store on this device; grouping by recorded domain only',
  state: 'RECORDED',
}, {
  id: 'rec-role', label: 'Recorded assignment role: Sentinel', hubStarId: 'alert-b',
  memberStarIds: ['principal-judah', 'principal-gad'],
  relation: 'recorded-assignments-sharing-role',
  provenance: 'recorded assignments on this device; role is an assignment only',
  state: 'RECORDED',
}];
const example = [{
  id: 'ex', label: 'Example', hubStarId: 'a', memberStarIds: ['b', 'c'],
  relation: 'r', provenance: 'EXAMPLE_STRUCTURE — shape only',
  state: 'EXAMPLE_STRUCTURE',
}];
const states = [
  { starId: 'alert-a', meaning: 'attention' },
  { starId: 'alert-b', meaning: 'alert' },
  { starId: 'lonely', meaning: 'watching' },
];

check('graph integrity violations empty',
  depth.meaningStarsGraphViolations().length === 0,
  depth.meaningStarsGraphViolations().join(','));
const edges = depth.recordedRelationshipEdges(recorded, states);
check('recorded edges = hub-member pairs only (4)', edges.length === 4,
  String(edges.length));
check('edge carries recorded relation + provenance verbatim',
  edges.every((e) => e.relation.startsWith('recorded-')
    && e.provenance.includes('recorded')));
check('endpoint meanings from recorded states, UNKNOWN unrecorded',
  edges.find((e) => e.memberStarId === 'alert-b')?.memberMeaning === 'alert'
  && edges.find((e) => e.memberStarId === 'alert-c')?.memberMeaning === 'UNKNOWN');
check('example structure yields no edges',
  depth.recordedRelationshipEdges(example).length === 0);
const nb = depth.starNeighbours('alert-b', recorded);
check('neighbours are direct recorded edges (hub + members)',
  nb.state === 'RECORDED'
  && nb.neighbours.map((n) => n.starId).join(',')
    === 'alert-a,principal-gad,principal-judah',
  nb.neighbours.map((n) => n.starId).join(','));
check('neighbour lines name via-constellation, no strength claim',
  nb.neighbours.every((n) => n.line.includes('recorded neighbour')
    && n.line.includes('no strength')));
check('isolated star neighbours NO_DATA, never suggested',
  depth.starNeighbours('lonely', recorded).state === 'NO_DATA');
const graph = depth.starRelationshipGraph(recorded, states);
check('graph connected/isolated measured from recorded only',
  graph.state === 'RECORDED'
  && graph.isolatedStarIds.join(',') === 'lonely'
  && graph.connectedStarIds.includes('alert-a'));
check('degree is measured recorded-edge count, no score field',
  graph.recordedDegree.find((d) => d.starId === 'alert-b')?.edges === 3
  && !JSON.stringify(graph).includes('"score"'));
check('empty graph NO_DATA, invents no grouping',
  depth.starRelationshipGraph([], []).state === 'NO_DATA'
  && depth.starRelationshipGraph([], []).line.includes('NO_DATA'));

const layer = readFileSync('src/worlds/MeaningStarsLayer.tsx', 'utf8');
check('web layer wires graph + neighbours from shared contract',
  layer.includes('starRelationshipGraph') && layer.includes('starNeighbours'));
check('web 360px toggle fix: chips wrap, dialog bounded to viewport',
  layer.includes('max-w-full break-words')
  && layer.includes('fixed left-2 right-2 top-14')
  && layer.includes('overflow-x-hidden'));
const mobile = readFileSync('mobile/src/components/MeaningStarsPanel.tsx', 'utf8');
check('daily victory green border only on verified VICTORY',
  layer.includes("victory.state === 'VICTORY' ? 'border-[#32D74B]/60'"));
check('mobile wires graph edges quest tile (UNKNOWN unconnected)',
  mobile.includes('starRelationshipGraph')
  && mobile.includes("'Recorded relationship edges'"));
check('mobile 360px toggle-row fix: header rows wrap, titles shrink',
  mobile.includes('flexWrap: \'wrap\'') && mobile.includes('flexShrink: 1'));

const panel = readFileSync('src/screens/EncyclopediaEvidencePanel.tsx', 'utf8');
check('evidence panel governed fetchProtocolIndex, no raw fetch',
  panel.includes("import { fetchProtocolIndex } from '../live-data'")
  && panel.includes('await fetchProtocolIndex()')
  && !panel.includes('fetch(EVIDENCE_SOURCE.endpoint)')
  && !/await fetch\(/.test(panel));
check('evidence panel no private cache / double-fetch state',
  !panel.includes('let cache') && panel.includes('NO_DATA')
  && panel.includes('never auto-retried'));
check('evidence honesty kept: UNVERIFIED, owner ruling, UNKNOWN',
  panel.includes('UNVERIFIED') && panel.includes('owner ruling')
  && panel.includes('UNKNOWN'));
const pkg = readFileSync('packages/knowledge-data/package.json', 'utf8');
check('encyclopedia-evidence package export declared',
  pkg.includes('"./encyclopedia-evidence": "./src/encyclopedia-evidence.ts"'));

finish(report());

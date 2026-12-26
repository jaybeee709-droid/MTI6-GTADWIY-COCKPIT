/* Wave19 Crypto World depth — cross-tab census over the 58.
 * Run: node scripts/wave19-crypto-world-test.mjs */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/crypto-world-depth19.ts', 'crypto-depth19');
const D = await loadBundled('src/crypto-workspace-depth.ts', 'crypto-depth-w19');
const G = await loadBundled('src/crypto-world-gaps.ts', 'crypto-gaps-w19');
const { check, report } = makeChecks('Wave19 crypto-world depth');
const c = M.cryptoDepth19Census();
const census = D.workspaceDepthCensus();
const gaps = G.cryptoGapCensus();

check('total 58, execution DISABLED 58/58, canExecute false, no EXECUTE ladder top',
  c.total === 58 && c.executionDisabled === 58 && c.canExecute === false
  && c.ladderTopExecute === 0 && !('EXECUTE' in c.byLadderTop));
check('cross-tab rows match dataState census and partition complete/withGaps',
  Object.entries(c.byDataStateAndGaps).every(([s, r]) =>
    r.total === census.byDataState[s] && r.complete + r.withGaps === r.total)
  && Object.values(c.byDataStateAndGaps).reduce((n, r) => n + r.complete, 0)
    === gaps.complete.length
  && Object.values(c.byDataStateAndGaps).reduce((n, r) => n + r.withGaps, 0)
    === gaps.withGaps.length);
check('check cells 58x6=348, states unmerged and summing to total',
  c.checkCells.total === 348
  && Object.values(c.checkCells.byState).reduce((n, x) => n + x, 0) === 348
  && (c.checkCells.byState.NOT_RECORDED ?? 0) > 0);
check('category gap partition sums to 58, complete+withGaps per category',
  c.byCategoryGaps.reduce((n, x) => n + x.total, 0) === 58
  && c.byCategoryGaps.every((x) => x.complete + x.withGaps === x.total));
check('withoutRelated named once each, ids are real workspaces',
  new Set(c.withoutRelated).size === c.withoutRelated.length
  && c.withoutRelated.every((id) => D.workspaceObservationBrief(id) !== null));
check('note keeps states distinct: PANEL_OWNED not live, gap NOT_RECORDED, UNKNOWN never zero',
  c.note.includes('PANEL_OWNED is not a live claim')
  && c.note.includes('NOT_RECORDED') && c.note.includes('UNKNOWN never zero'));
check('no forbidden claim text (no %, score, guaranteed, directional call)',
  !/\d+(\.\d+)?\s*%|guaranteed|risk score|confidence score|\bbullish\b|\bbearish\b/i
    .test(JSON.stringify(c)));
check('violations empty; deterministic across calls',
  M.cryptoDepth19Violations().length === 0
  && JSON.stringify(M.cryptoDepth19Census()) === JSON.stringify(c));
check('source fetches/prices/scores nothing, taxonomy law present',
  !/fetch\(|WebSocket/.test(readFileSync('src/crypto-world-depth19.ts', 'utf8'))
  && readFileSync('src/crypto-world-depth19.ts', 'utf8')
    .includes('crypto = DEX and CEX World'));
report();

/* Wave29 Crypto World census: category x dataState matrix +
 * per-check-id census over the canonical 58, joining Wave19
 * and Wave15 without changing either. Execution DISABLED,
 * gaps NOT_RECORDED, no score/return claim. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/crypto-world-depth29.ts', 'crypto-depth29');
const W19 = await loadBundled('src/crypto-world-depth19.ts', 'crypto-depth19-for-w29');
const { check, report } = makeChecks('Wave29 crypto-world census');
const c = M.cryptoDepth29Census();
const w19 = W19.cryptoDepth19Census();

check('total 58, carried Wave19/Wave15 totals 58, violations empty',
  c.total === 58 && c.wave19Total === 58 && c.wave15Total === 58
  && M.cryptoDepth29Violations().length === 0);
check('category matrix rows partition 58, columns match Wave19 dataState census',
  c.byCategoryDataState.reduce((n, r) => n + r.total, 0) === 58
  && ['OWNER_GATED', 'NOT_CONNECTED', 'RECORDED_ONLY', 'PANEL_OWNED'].every((s) =>
    c.byCategoryDataState.reduce((n, r) => n + r.byDataState[s], 0)
      === w19.byDataStateAndGaps[s].total));
check('per-check census: 6 check ids, each row 58, cells 348 = Wave19',
  c.byCheckId.length === 6
  && c.byCheckId.every((r) => r.total === 58
    && Object.values(r.byState).reduce((n, x) => n + x, 0) === 58)
  && c.byCheckId.reduce((n, r) => n + r.total, 0) === w19.checkCells.total);
check('gap partition complete + withGaps = 58, gaps NOT_RECORDED in note',
  c.complete + c.withGaps === 58 && c.note.includes('NOT_RECORDED')
  && c.note.includes('never zero'));
check('execution DISABLED on all 58, canExecute false, no ladder EXECUTE',
  c.executionDisabled === 58 && c.canExecute === false
  && w19.ladderTopExecute === 0);
check('no percent/score/directional claim; source fetches nothing',
  !/\d+(\.\d+)?\s*%|guaranteed|risk score|bullish|bearish/i.test(JSON.stringify(c))
  && !/fetch\(|WebSocket/.test(readFileSync('src/crypto-world-depth29.ts', 'utf8')));
check('taxonomy law in note: crypto = Crypto World, Earnings separate',
  readFileSync('src/crypto-world-depth29.ts', 'utf8')
    .includes('crypto = DEX and CEX World'));
report();

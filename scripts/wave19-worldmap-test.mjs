// Wave19 — World Map/Globe honesty depth (2026-12-16).
// Coordinate/truncation/mixed-source labels: UNKNOWN never
// 0,0 or clamped, swap flagged only, truncated subset never
// the total, static vs snapshot buckets never folded or LIVE.
// No new tiles/provider/fetch. Run: node scripts/wave19-worldmap-test.mjs
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';
const G = await loadBundled('src/globe-data-honesty.ts', 'w19-globe-honesty');
const { check, report } = makeChecks('wave19-worldmap');

check('violations19 empty (includes Wave11 invariants)',
  G.globeHonestyViolations19().length === 0,
  G.globeHonestyViolations19().join(','));
check('NaN/null/string coords UNKNOWN, never plotted as 0,0',
  G.globeCoordinateState(NaN, 0).state === 'UNKNOWN'
  && G.globeCoordinateState(null, null).state === 'UNKNOWN'
  && G.globeCoordinateState('40', -73).state === 'UNKNOWN'
  && G.globeCoordinateState(Infinity, 0).label.includes('NEVER 0,0'));
check('real 0,0 is plottable; ordinary point plottable',
  G.globeCoordinateState(0, 0).state === 'PLOTTABLE'
  && G.globeCoordinateState(40.7, -74).state === 'PLOTTABLE'
  && G.globeCoordinateState(-90, 180).state === 'PLOTTABLE');
check('swap-suspect flagged only, out-of-range never clamped',
  G.globeCoordinateState(120, 40).state === 'SWAP_SUSPECT'
  && G.globeCoordinateState(120, 40).label.includes('NOT SWAPPED')
  && G.globeCoordinateState(40, 200).state === 'OUT_OF_RANGE'
  && G.globeCoordinateState(200, 200).state === 'OUT_OF_RANGE');
check('truncation: subset, complete, unknown total, contradiction, NaN shown',
  G.globeTruncationLabel(5, 50).includes('5 OF 50 SHOWN — TRUNCATED SUBSET')
  && G.globeTruncationLabel(50, 50).includes('COMPLETE AS RECORDED')
  && G.globeTruncationLabel(5, null).includes('TOTAL UNKNOWN')
  && G.globeTruncationLabel(60, 50).includes('CONTRADICTION FLAGGED')
  && G.globeTruncationLabel(NaN, 50).includes('UNKNOWN')
  && G.globeTruncationLabel(-1, 50).includes('UNKNOWN'));
check('mixed source buckets separate, unknown own bucket, never LIVE',
  (() => { const m = G.globeMixedSourceLabel(
      { staticRows: 3, snapshotRows: 2, unknownRows: 1 });
    return m.includes('3 STATIC') && m.includes('2 ONE-SHOT SNAPSHOT')
      && m.includes('1 UNKNOWN-SOURCE') && !/\bLIVE\b/.test(m); })());
check('mixed source NaN count UNKNOWN never zero; zero unknown omitted',
  G.globeMixedSourceLabel({ staticRows: NaN, snapshotRows: 2 })
    .includes('STATIC COUNT UNKNOWN')
  && !G.globeMixedSourceLabel({ staticRows: 1, snapshotRows: 1 })
    .includes('UNKNOWN-SOURCE'));
check('no NaN/Infinity text leaks in any Wave19 label',
  [G.globeCoordinateState(NaN, Infinity).label,
   G.globeTruncationLabel(Infinity, NaN),
   G.globeMixedSourceLabel({ staticRows: Infinity, snapshotRows: NaN }),
  ].every((l) => !/NaN|Infinity/.test(l)));
report();

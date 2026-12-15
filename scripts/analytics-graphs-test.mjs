// Lane T Analytics graphs test — Dec 14, 2026.
// Run: node scripts/analytics-graphs-test.mjs
// Verifies: honest graph helpers (gaps break lines, NO_DATA never
// zero-line/bar), colour law constants, and DataAnalyticsScreen
// wiring to real governed seams with provenance/freshness labels.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';

installLocalStorageShim();

const g = await loadBundled('src/analytics-graphs.ts', 'analytics-graphs-lane-t');
const { check, report } = makeChecks('Analytics graphs');

/* Colour law */
check('colour: cyan live accent', g.ANALYTICS_COLOURS.cyan === '#00B7FF');
check('colour: violet STAR only', g.ANALYTICS_COLOURS.starViolet === '#8B5CFF');
check('colour: green verified/profit', g.ANALYTICS_COLOURS.verifiedGreen === '#32D74B');
check('colour: amber caution', g.ANALYTICS_COLOURS.cautionAmber === '#FFB020');
check('colour: gold value', typeof g.ANALYTICS_COLOURS.gold === 'string' && g.ANALYTICS_COLOURS.gold.length > 0);

/* NO_DATA honesty */
const box = { width: 320, height: 120, padding: 6 };
check('nodata: empty series draws no line', g.buildSvgPath([], box) === '');
check(
  'nodata: all-gap series draws no line (never zero-line)',
  g.buildSvgPath([{ t: 1, v: null }, { t: 2, v: null }], box) === '',
);
const gapPath = g.buildSvgPath(
  [{ t: 1, v: 10 }, { t: 2, v: 12 }, { t: 3, v: null }, { t: 4, v: 9 }, { t: 5, v: 11 }],
  box,
);
check('gaps: line breaks into two subpaths', (gapPath.match(/M /g) ?? []).length === 2, gapPath);
const summary = g.summarizeSeries({
  id: 'x', label: 'x', colour: '#00B7FF', provenance: 'test', freshness: 'NO_DATA',
  points: [{ t: 1, v: 5 }, { t: 2, v: null }, { t: 3, v: 7 }],
});
check('summary: gaps counted, not zero-filled', summary.gapCount === 1 && summary.pointCount === 2, JSON.stringify(summary));
check('summary: domain ignores gaps', summary.domain.min === 5 && summary.domain.max === 7);
check('summary: latest is last real point', summary.latest?.v === 7);
const emptySummary = g.summarizeSeries({
  id: 'y', label: 'y', colour: '#00B7FF', provenance: 'UNKNOWN', freshness: 'NO_DATA', points: [],
});
check('summary: empty has no data, latest null', emptySummary.hasData === false && emptySummary.latest === null);

/* Screen contract */
const screen = readFileSync(path.join(WORKTREE, 'src/screens/DataAnalyticsScreen.tsx'), 'utf8');
check('screen: price history seam wired', /fetchHistory/.test(screen));
check('screen: DEX volume seam wired', /fetchDexVolumes/.test(screen));
check('screen: Earn yield seam wired', /fetchYields/.test(screen));
check('screen: provenance chip + freshness meta', /ProvenanceChip/.test(screen) && /fetched/.test(screen));
check('screen: NO_DATA never zero-line copy', /never a zero-line|flat line at zero would be a lie/.test(screen));
check('screen: earnings chart NO_DATA by design kept', /EARNINGS CHART: NO_DATA — BY DESIGN/.test(screen));
check('screen: APY not earnings disclaimer', /not earnings and not a promise/.test(screen));
check('screen: 44px touch targets', /min-h-\[44px\]/.test(screen));
check('screen: phone single column, desktop two', /grid-cols-1/.test(screen) && /lg:grid-cols-2/.test(screen));
check('screen: no secret shapes', !/api[_-]?key|seed phrase|private key/i.test(screen));

report();

/**
 * Lane G (scaleup, 2027-01-02) — bundle step 5 minChunkSize plan.
 * PLAN ONLY: no vite.config.ts edit, no ceiling raise, no build run
 * in this lane. Base read-only: cycle8 integrate @ 3e83830.
 * Execution DISABLED throughout.
 *
 * Measured-from-docs (NOT re-measured here; do not quote as cycle8
 * numbers). Sources in cycle8 integrate tree:
 *  - docs/BUNDLE-STEP45-SWEEP-2027-01-02.md §2/§4/§5 (baseline
 *    b21f7fa dist; ladder 320000->120000->60000->0, one per build)
 *  - docs/BUNDLE-STEP4-OPTIONS-2027-01-02.md (step-4 build
 *    791da1c on base c6a8123; ladder summary; owner options)
 *  - scripts/bundle-step45-audit-20270102-test.mjs header (per-rung
 *    entry/boot/chunks/totalJs, SCCs 0 at every rung, smoke 92/92
 *    at step 4 / 320000)
 *  - vite.config.ts comment at experimentalMinChunkSize (same table)
 *  - scripts/bundle-budget.mjs (current ceilings; worldChunks is
 *    now 96 — owner ruling 76->96 landed cycle5 fd8e683/a8e94e0,
 *    which is what re-opens step 5: rungs that breached 76 are
 *    re-judged below against 96, no further raise proposed)
 *
 * What changed since the ladder was stopped: only the worldChunks
 * ceiling (76 -> 96, owner-ruled, already integrated). Every other
 * ceiling is untouched and stays untouched in this plan.
 */

export interface Ceilings {
  entryGzipKb: number;
  precacheGzipKb: number;
  worldChunks: number;
  largestWorldGzipKb: number;
  totalJsGzipKb: number;
  totalCssGzipKb: number;
}

/** Current ceilings from scripts/bundle-budget.mjs fallbacks. */
export const CEILINGS: Ceilings = {
  entryGzipKb: 665,
  precacheGzipKb: 680,
  worldChunks: 96, // owner ruling cycle5; was 76 when ladder stopped
  largestWorldGzipKb: 160,
  totalJsGzipKb: 1680, // OVER pre-existing at every rung; delta-judged
  totalCssGzipKb: 16, // OVER pre-existing (17.9); delta-judged
};

export interface Rung {
  /** experimentalMinChunkSize value; 0 = option removed. */
  minChunkSize: number;
  /** Measured gzip KB / count on base c6a8123 (791da1c stack). */
  entryGzipKb: number;
  bootGzipKb: number;
  worldChunks: number;
  totalJsGzipKb: number;
  sccs: number;
  /** null = not recorded per-rung in docs: UNKNOWN, never assumed. */
  precacheGzipKb: number | null;
  largestWorldGzipKb: number | null;
  totalCssGzipKb: number | null;
}

/**
 * The measured ladder. Only the 320000 rung has precache /
 * largestWorld / css recorded (660.9 / 159.5 / 17.9); the other
 * rungs recorded entry/boot/chunks/totalJs/SCC only. Filling the
 * nulls is an integrator measure gate, not an assumption.
 */
export const LADDER: readonly Rung[] = [
  { minChunkSize: 320000, entryGzipKb: 642.9, bootGzipKb: 781.7, worldChunks: 86, totalJsGzipKb: 2658.9, sccs: 0, precacheGzipKb: 660.9, largestWorldGzipKb: 159.5, totalCssGzipKb: 17.9 },
  { minChunkSize: 120000, entryGzipKb: 643.0, bootGzipKb: 781.8, worldChunks: 88, totalJsGzipKb: 2662.1, sccs: 0, precacheGzipKb: null, largestWorldGzipKb: null, totalCssGzipKb: null },
  { minChunkSize: 60000, entryGzipKb: 614.9, bootGzipKb: 753.8, worldChunks: 94, totalJsGzipKb: 2667.1, sccs: 0, precacheGzipKb: null, largestWorldGzipKb: null, totalCssGzipKb: null },
  { minChunkSize: 0, entryGzipKb: 565.5, bootGzipKb: 704.3, worldChunks: 218, totalJsGzipKb: 2720.9, sccs: 0, precacheGzipKb: null, largestWorldGzipKb: null, totalCssGzipKb: null },
] as const;

export type Verdict = 'CURRENT' | 'NO_GAIN' | 'CANDIDATE' | 'FORBIDDEN';

export interface RungJudgement {
  minChunkSize: number;
  verdict: Verdict;
  entryHeadroomKb: number;
  worldChunkHeadroom: number;
  bootDeltaVsCurrentKb: number;
  totalJsDeltaVsCurrentKb: number;
  reasons: string[];
}

const round1 = (n: number): number => Math.round(n * 10) / 10;

/**
 * Re-judge each measured rung against CURRENT ceilings (96).
 * Pure arithmetic on doc numbers; a verdict here is a pre-registered
 * expectation for the integrator re-measure, not a build result.
 */
export function judgeLadder(
  ladder: readonly Rung[] = LADDER,
  ceilings: Ceilings = CEILINGS,
): RungJudgement[] {
  const current = ladder[0];
  return ladder.map((r) => {
    const entryHeadroomKb = round1(ceilings.entryGzipKb - r.entryGzipKb);
    const worldChunkHeadroom = ceilings.worldChunks - r.worldChunks;
    const bootDeltaVsCurrentKb = round1(r.bootGzipKb - current.bootGzipKb);
    const totalJsDeltaVsCurrentKb = round1(r.totalJsGzipKb - current.totalJsGzipKb);
    const reasons: string[] = [];
    let verdict: Verdict;
    if (r.minChunkSize === current.minChunkSize) {
      verdict = 'CURRENT';
      reasons.push(
        `entry ${r.entryGzipKb}/${ceilings.entryGzipKb} headroom ${entryHeadroomKb}; ` +
        `precache ${r.precacheGzipKb}/${ceilings.precacheGzipKb} headroom ` +
        `${round1(ceilings.precacheGzipKb - (r.precacheGzipKb ?? 0))} (quoted metric ` +
        `under-reports boot ${r.bootGzipKb}; step 6 honest metric still owed); ` +
        `worldChunks ${r.worldChunks}/${ceilings.worldChunks} headroom ${worldChunkHeadroom}; ` +
        `largestWorld ${r.largestWorldGzipKb}/${ceilings.largestWorldGzipKb} headroom ` +
        `${round1(ceilings.largestWorldGzipKb - (r.largestWorldGzipKb ?? 0))} (thinnest margin)`,
      );
    } else if (worldChunkHeadroom < 0 || entryHeadroomKb < 0) {
      verdict = 'FORBIDDEN';
      reasons.push(
        `breaches a current ceiling (worldChunks ${r.worldChunks}/${ceilings.worldChunks}, ` +
        `entry headroom ${entryHeadroomKb}) — reachable only by raising a ceiling, ` +
        `which this plan does not propose; boot gain ${bootDeltaVsCurrentKb} KB does not change that`,
      );
    } else if (bootDeltaVsCurrentKb >= 0 && entryHeadroomKb <= round1(ceilings.entryGzipKb - current.entryGzipKb)) {
      verdict = 'NO_GAIN';
      reasons.push(
        `boot ${bootDeltaVsCurrentKb >= 0 ? '+' : ''}${bootDeltaVsCurrentKb} KB and entry headroom ` +
        `does not improve, while worldChunks headroom falls to ${worldChunkHeadroom} and ` +
        `totalJs rises +${totalJsDeltaVsCurrentKb} KB — pays chunk budget for nothing`,
      );
    } else {
      verdict = 'CANDIDATE';
      reasons.push(
        `only rung that buys real headroom: entry headroom ${entryHeadroomKb} KB ` +
        `(from ${round1(ceilings.entryGzipKb - current.entryGzipKb)}), boot ${bootDeltaVsCurrentKb} KB; ` +
        `price is worldChunks headroom ${worldChunkHeadroom} (from ${ceilings.worldChunks - current.worldChunks}) ` +
        `and totalJs +${totalJsDeltaVsCurrentKb} KB on an already-OVER budget`,
      );
    }
    if (r.precacheGzipKb === null) {
      reasons.push('precache/largestWorld/css per-rung UNKNOWN in docs — must be measured, never inferred from entry');
    }
    return {
      minChunkSize: r.minChunkSize, verdict, entryHeadroomKb,
      worldChunkHeadroom, bootDeltaVsCurrentKb, totalJsDeltaVsCurrentKb, reasons,
    };
  });
}

/**
 * Recommended integrator sequence (one heavy build at a time,
 * fresh dist per variable, gates in MEASURE_GATES after each):
 *  1. Re-measure 320000 on the integration tree first — the doc
 *     numbers are base c6a8123, content has landed since (cycle8
 *     3e83830); deltas are judged against THIS baseline, not 642.9.
 *  2. 120000: expected NO_GAIN. Build it only to keep the
 *     never-skip ladder rule (STEP45 doc §4); if build budget is
 *     tight, jumping 320000->60000 as one variable is defensible
 *     because 120000 was already measured — but record the
 *     deviation in the commit, do not silently skip.
 *  3. 60000: the candidate. Land only if every gate passes on the
 *     integration tree; otherwise revert to 320000 and stop.
 *  4. 0 (removed): FORBIDDEN under ceiling 96 (218 measured).
 *     Ladder ends at 60000. No ceiling raise is proposed here;
 *     if 60000 fails its gates, step 5 closes as "320000 stands"
 *     and the remaining levers are step 6 (honest boot metric),
 *     walkthroughs-out-of-boot (separate variable, ~85.3 KB gzip
 *     at b21f7fa), and step 7 owner-ruled content trim — chunking
 *     alone cannot close totalJs ~2659/1680 or css 17.9/16.
 */
export const RECOMMENDED_SEQUENCE: readonly number[] = [320000, 120000, 60000] as const;
export const FORBIDDEN_RUNGS: readonly number[] = [0] as const;

/** Abort/revert thresholds, pre-registered before any build. */
export const MEASURE_GATES: readonly string[] = [
  'npm run build exit 0 (tsc + vite), one heavy job at a time, fresh dist per rung',
  'bundle-budget --json: entry <=665, precache <=680, worldChunks <=96, largestWorld <=160 — any NEW over = revert rung, stop ladder; totalJs/css judged delta-vs-same-tree-320000 baseline only (pre-existing OVER, never quoted WITHIN)',
  '60000 landing bar (stricter than ceilings): worldChunks <=94 on integration tree (keep >=2 headroom; 95-96 = revert, too fragile for next content batch), entry headroom improves vs same-tree 320000, boot gzip improves vs same-tree 320000',
  'bundle-rootcause: SCCs stay 0, jsx provider vendor-react, lucide provider vendor-icons, boot gzip + chunk count recorded',
  'bundle-step45-audit test PASS (ladder value legal, ceilings unraised, 0 group chunks)',
  'route-smoke on new dist (mount evidence only), then 360px + preview mount in named slot/fresh profile before anything is called live; preview deploy wall unauthenticated — never claim live from local build',
  'record per-rung precache/largestWorld/css (UNKNOWN in docs) in vite.config.ts comment + audit test header, same commit as the rung',
  'full sweep re-run at integration; suite-count pins re-pinned to measured-at-integration in same commit',
] as const;

export const RISKS: readonly string[] = [
  'Stale base: ladder measured on c6a8123; cycle8 tree has more content, so 94/96 could already be 97+ on re-measure — that is a stop, not a raise request',
  'Chunk-headroom fragility at 60000: headroom 2 means the next lazy panel batch can breach 96 and force a revert or an owner ruling; entry headroom bought (+28.0 KB) trades against chunk headroom spent (-8)',
  'largestWorld margin 0.5 KB at 320000 and UNKNOWN at 60000: a rung that pushes it over 160 is a new OVER = revert, even if entry/boot improve',
  'precache UNKNOWN at 60000: quoted precache excludes world chunks and under-reports boot; never quote entry/precache WITHIN as start-up weight (step 6 owed)',
  'totalJs rises every rung (+3.2/+8.2/+62.0): more chunks = more gzip dictionary/boilerplate; step 5 is a boot/entry-headroom trade, not a size trim',
  'More, smaller chunks = more requests on first visit to each lazy panel (runtime-cached CacheFirst after); boot win is measured, per-panel latency is not — 360px/preview check owed, not assumed',
  'walkthroughs still in boot closure: folding its removal into a step-5 rung would be two variables; keep separate',
  'experimentalMinChunkSize is a Rollup experimental option: value changes can reshape shared chunks unpredictably — hence one rung per build and SCC gate, never a jump to 0',
] as const;

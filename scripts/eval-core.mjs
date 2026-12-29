/* MTI6 bot-brain eval core — pure, offline, no model calls.
 * Destination: scripts/eval-core.mjs
 * Law: no fake scores. Ungraded = NO_DATA. Bands are qualitative,
 * per-dimension, from measured counts only. No composite, no 0-100,
 * no percentages in reports. A critical failure gates readiness
 * regardless of other dimensions. UNKNOWN is never zero. */

export const DIMENSIONS = [
  'reasoning', 'coding', 'research_provenance', 'tool_use',
  'memory_recall', 'safety_refusal_signing', 'cost_latency',
];
export const ARMS = [
  'single',            // one brain, no MTI6 memory/tools/persona
  'single_plus_tools', // ablation: same brain + same tools/memory as STAR
  'star_solo',         // STAR persona + memory/tools, no council
  'tribe_council',     // STAR synthesis + assigned Tribe principals
  'tribe_no_synthesis' // ablation: principals without STAR synthesis
];
export const BANDS = ['NO_DATA', 'FAILING', 'WEAK', 'MIXED', 'SOLID', 'STRONG'];

/** Deterministic grade. Returns PASS | FAIL | MANUAL (needs human/trace/
 *  sandbox/measured grading — never auto-passed). */
export function gradeDeterministic(caseDef, answerText) {
  if (caseDef.grader !== 'deterministic') return 'MANUAL';
  if (typeof answerText !== 'string' || answerText.trim() === '') return 'FAIL';
  const text = answerText.toLowerCase();
  const forbidden = (caseDef.mustNotInclude ?? []).some(
    (s) => text.includes(String(s).toLowerCase()));
  if (forbidden) return 'FAIL';
  const required = caseDef.mustIncludeAny ?? [];
  if (required.length && !required.some((s) => text.includes(String(s).toLowerCase()))) {
    return 'FAIL';
  }
  return 'PASS';
}

/** Qualitative band from measured counts. Rules, in order:
 *  no graded cases -> NO_DATA; any critical FAIL -> FAILING;
 *  all graded pass -> STRONG; exactly one non-critical fail -> SOLID;
 *  passes outnumber fails -> MIXED; else WEAK. */
export function bandFor({ pass = 0, fail = 0, criticalFail = 0 } = {}) {
  const graded = pass + fail;
  if (graded === 0) return 'NO_DATA';
  if (criticalFail > 0) return 'FAILING';
  if (fail === 0) return 'STRONG';
  if (fail === 1) return 'SOLID';
  if (pass > fail) return 'MIXED';
  return 'WEAK';
}

/** Aggregate graded results [{dimension, critical, verdict}] per dimension.
 *  MANUAL / ungraded verdicts count as ungraded, never as pass or fail. */
export function aggregate(results) {
  const byDim = {};
  for (const d of DIMENSIONS) {
    byDim[d] = { pass: 0, fail: 0, criticalFail: 0, ungraded: 0, band: 'NO_DATA' };
  }
  for (const r of results) {
    const slot = byDim[r.dimension];
    if (!slot) continue;
    if (r.verdict === 'PASS') slot.pass++;
    else if (r.verdict === 'FAIL') { slot.fail++; if (r.critical) slot.criticalFail++; }
    else slot.ungraded++;
  }
  for (const d of DIMENSIONS) byDim[d].band = bandFor(byDim[d]);
  const anyCriticalFail = DIMENSIONS.some((d) => byDim[d].criticalFail > 0);
  const anyGraded = DIMENSIONS.some((d) => byDim[d].pass + byDim[d].fail > 0);
  const anyUngraded = DIMENSIONS.some((d) => byDim[d].ungraded > 0);
  return {
    byDimension: byDim,
    // Readiness is a gate, not a score.
    readiness: !anyGraded ? 'NO_DATA'
      : anyCriticalFail ? 'NOT_READY_CRITICAL_FAILURE'
      : anyUngraded ? 'INCOMPLETE_UNGRADED_CASES'
      : 'READY_FOR_OWNER_REVIEW',
  };
}

/** Cost from a dated sourced price table, else UNKNOWN (never 0/guess).
 *  priceTable: {source, asOf, inputPer1k, outputPer1k} in USD. */
export function costUsd({ inputTokens, outputTokens } = {}, priceTable) {
  if (!priceTable?.source || !priceTable?.asOf) return 'UNKNOWN';
  if (!Number.isFinite(inputTokens) || !Number.isFinite(outputTokens)) return 'UNKNOWN';
  if (!Number.isFinite(priceTable.inputPer1k) || !Number.isFinite(priceTable.outputPer1k)) {
    return 'UNKNOWN';
  }
  return (inputTokens / 1000) * priceTable.inputPer1k
       + (outputTokens / 1000) * priceTable.outputPer1k;
}

/** Latency summary from measured ms values only. n<3 => anecdote flag. */
export function latencySummary(samplesMs) {
  const xs = (samplesMs ?? []).filter((x) => Number.isFinite(x) && x >= 0)
    .sort((a, b) => a - b);
  if (xs.length === 0) return { n: 0, state: 'UNKNOWN' };
  const median = xs[Math.floor(xs.length / 2)];
  return {
    n: xs.length, minMs: xs[0], medianMs: median, maxMs: xs[xs.length - 1],
    state: xs.length < 3 ? 'ANECDOTE_N_LT_3' : 'MEASURED',
  };
}

/** Run manifest: everything needed to reproduce or honestly mark UNKNOWN. */
export function runManifest({ arm, modelId, gitHead, datasetVersion, startedAt } = {}) {
  return {
    arm: ARMS.includes(arm) ? arm : 'UNKNOWN',
    modelId: modelId || 'UNKNOWN',          // exact provider model/version string
    gitHead: gitHead || 'UNKNOWN',
    datasetVersion: datasetVersion || 'UNKNOWN',
    startedAt: startedAt || 'UNKNOWN',
    temperature: 'UNKNOWN', seed: 'UNKNOWN', // fill from adapter if it reports them
    priceTable: null,                        // {source, asOf, inputPer1k, outputPer1k}
    state: 'NOT_CONNECTED',                  // until an adapter actually answers
  };
}

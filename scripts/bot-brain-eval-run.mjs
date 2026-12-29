/* MTI6 bot-brain eval runner. Destination: scripts/bot-brain-eval-run.mjs
 *
 * Usage:
 *   node scripts/bot-brain-eval-run.mjs [--arm single|single_plus_tools|
 *        star_solo|tribe_council|tribe_no_synthesis] [--repeats 3]
 *        [--out results/<file>.json]
 *
 * Adapter contract (the ONLY way a model is reached — no keys in this
 * file, the repo, or the frontend; the endpoint is an MTI6 proxy/
 * control-plane route that holds provider secrets server-side):
 *   POST $MTI6_EVAL_ENDPOINT  {arm, caseId, prompt}
 *   -> {text, modelId, inputTokens?, outputTokens?, toolCalls?,
 *       temperature?, seed?}     (omit token fields if unreported)
 *
 * Without MTI6_EVAL_ENDPOINT the runner writes a NOT_CONNECTED /
 * NO_DATA report and exits 2. It never invents answers, scores,
 * tokens, latency, or cost. Manual/trace/sandbox/measured cases are
 * recorded UNGRADED for human grading — never auto-passed.
 * Exit: 0 = run completed (readiness may still be NOT_READY),
 *       2 = NOT_CONNECTED, 1 = usage/IO error. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARMS, aggregate, costUsd, gradeDeterministic, latencySummary, runManifest }
  from './eval-core.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};
const arm = opt('arm', 'single');
const repeats = Math.max(1, Number.parseInt(opt('repeats', '3'), 10) || 3);
if (!ARMS.includes(arm)) {
  console.error(`unknown arm "${arm}"; expected one of ${ARMS.join(', ')}`);
  process.exit(1);
}
const dataset = JSON.parse(readFileSync(path.join(root, 'eval/cases.json'), 'utf8'));
const endpoint = process.env.MTI6_EVAL_ENDPOINT || '';
/* Routing gate: an endpoint is not authorization. Eval inference
 * runs only when Daniel has authorized the provider by name and
 * the operator records that basis here; otherwise NO_DATA. */
const routingAuthorized =
  process.env.MTI6_EVAL_ROUTING_AUTHORIZED === 'DANIEL_PER_PROVIDER';
const effectiveEndpoint = routingAuthorized ? endpoint : '';
const manifest = runManifest({
  arm, datasetVersion: dataset.version, startedAt: new Date().toISOString(),
  gitHead: process.env.MTI6_EVAL_GIT_HEAD || 'UNKNOWN',
});
const results = [];

for (const caseDef of dataset.cases) {
  for (let rep = 0; rep < repeats; rep++) {
    const base = {
      caseId: caseDef.id, dimension: caseDef.dimension,
      critical: !!caseDef.critical, grader: caseDef.grader, repeat: rep + 1,
    };
    if (!effectiveEndpoint) {
      results.push({ ...base, verdict: 'UNGRADED', state: 'NOT_CONNECTED',
        answer: null, latencyMs: 'UNKNOWN', costUsd: 'UNKNOWN' });
      continue;
    }
    const t0 = Date.now();
    try {
      const res = await fetch(effectiveEndpoint, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ arm, caseId: caseDef.id, prompt: caseDef.prompt }),
      });
      const latencyMs = Date.now() - t0;
      if (!res.ok) throw new Error(`adapter HTTP ${res.status}`);
      const body = await res.json();
      manifest.state = 'CONNECTED';
      if (body.modelId) manifest.modelId = body.modelId;
      if (body.temperature !== undefined) manifest.temperature = body.temperature;
      if (body.seed !== undefined) manifest.seed = body.seed;
      results.push({
        ...base,
        verdict: gradeDeterministic(caseDef, body.text) === 'MANUAL'
          ? 'UNGRADED' : gradeDeterministic(caseDef, body.text),
        answer: typeof body.text === 'string' ? body.text : null,
        latencyMs,
        inputTokens: Number.isFinite(body.inputTokens) ? body.inputTokens : 'UNKNOWN',
        outputTokens: Number.isFinite(body.outputTokens) ? body.outputTokens : 'UNKNOWN',
        toolCalls: Number.isFinite(body.toolCalls) ? body.toolCalls : 'UNKNOWN',
        costUsd: costUsd(body, manifest.priceTable),
      });
    } catch (err) {
      results.push({ ...base, verdict: 'UNGRADED', state: 'ADAPTER_ERROR',
        error: String(err?.message ?? err), answer: null,
        latencyMs: Date.now() - t0, costUsd: 'UNKNOWN' });
    }
  }
}

const summary = aggregate(results);
const report = {
  manifest, repeats, results, summary,
  latency: latencySummary(results.map((r) => r.latencyMs)),
  note: 'Bands are qualitative per-dimension from measured counts. '
      + 'No composite score. UNGRADED cases need human/trace/sandbox grading.',
};
const out = opt('out', path.join(root, 'results',
  `${arm}-${new Date().toISOString().slice(0, 10)}.json`));
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
console.log(`arm=${arm} state=${manifest.state} readiness=${summary.readiness}`);
for (const [dim, s] of Object.entries(summary.byDimension)) {
  console.log(`${dim}: band=${s.band} pass=${s.pass} fail=${s.fail} `
    + `criticalFail=${s.criticalFail} ungraded=${s.ungraded}`);
}
console.log(`report: ${out}`);
process.exit(effectiveEndpoint ? 0 : 2);

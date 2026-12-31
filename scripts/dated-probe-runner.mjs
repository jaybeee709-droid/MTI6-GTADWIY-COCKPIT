#!/usr/bin/env node
/* MTI6 dated probe runner (Dec 31 2026) — PREP, dry-run default.
 * Zero network unless ALL of: --live --confirm-dated-probe-run
 * and env MTI6_PROBE_EDGE_USER / MTI6_PROBE_EDGE_PASSWORD set
 * (values used for Basic auth header only, never printed).
 * Cron secret must NEVER be reused (bots.tick scope only).
 * One call per family, sequential, 429/402 hard stop.
 * Results dated, CONNECTION_TESTED eligible, never LIVE.
 * Gated 5 excluded; key-presence 38 separate phase flag. */
import { build } from 'esbuild';

const args = new Set(process.argv.slice(2));
const live = args.has('--live') && args.has('--confirm-dated-probe-run');
const includeKeyPresence = args.has('--include-key-presence');

const out = await build({
  entryPoints: ['src/dated-probe-run-plan-20261231.ts'],
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
});
const m = await import('data:text/javascript;base64,' +
  Buffer.from(out.outputFiles[0].text).toString('base64'));
const plan = m.DATED_PROBE_RUN_PLAN;
const queue = [...m.DATED_PROBE_READY_FAMILIES,
  ...(includeKeyPresence ? m.DATED_PROBE_KEY_PRESENCE_FAMILIES : [])];

if (!live) {
  console.log(JSON.stringify({
    mode: 'DRY_RUN_ZERO_NETWORK', state: plan.state,
    familiesTotal: plan.familiesTotal, familiesCovered: plan.familiesCovered,
    readyForDatedProbe: plan.readyForDatedProbe,
    keyPresenceFirst: plan.keyPresenceFirst, gatedExcluded: plan.gatedExcluded,
    queuedThisRun: queue.length, includeKeyPresence,
    gatedFamilies: m.DATED_PROBE_GATED_FAMILIES,
    hardStop: plan.runner.hardStop, liveRequires: plan.runner.liveRequires,
    promotionRules: plan.promotionRules, execution: 'DISABLED',
  }, null, 2));
  process.exit(0);
}

const user = process.env.MTI6_PROBE_EDGE_USER;
const password = process.env.MTI6_PROBE_EDGE_PASSWORD;
if (!user || !password) {
  console.error('STOP: MTI6_PROBE_EDGE_USER / MTI6_PROBE_EDGE_PASSWORD not set (names only; values never printed). Authenticated preview access owed.');
  process.exit(2);
}
const auth = 'Basic ' + Buffer.from(`${user}:${password}`).toString('base64');
const endpoint = 'https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app/api/mti6';
const measuredAt = new Date().toISOString().slice(0, 10);
const results = [];
for (const row of queue) {
  let status = 0, body = null;
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: auth },
      body: JSON.stringify({ action: row.action, payload: {} }),
    });
    status = res.status;
    body = await res.json().catch(() => null);
  } catch { status = 0; }
  const code = body?.code ?? body?.error?.code ?? null;
  const ok = body?.ok === true;
  let classification = 'NOT_CONNECTED';
  if (status === 429 || status === 402) classification = 'RATE_LIMITED_HARD_STOP';
  else if (status === 503 || code === 'NOT_CONFIGURED') classification = 'NOT_CONFIGURED';
  else if (ok && status === 200) classification = 'CONNECTION_TESTED_ELIGIBLE_REVIEW_SHAPE_SOURCE';
  results.push({ family: row.family, action: row.action, measuredAt,
    status, ok, code, classification, live: false });
  console.log(JSON.stringify(results[results.length - 1]));
  if (status === 429 || status === 402) {
    console.error('HARD STOP 429/402: batch stops, no retry, no rotation.');
    break;
  }
}
console.log(JSON.stringify({ mode: 'DATED_PROBE_RUN', measuredAt,
  attempted: results.length, queued: queue.length,
  note: 'CONNECTION_TESTED only after shape/source review; never LIVE; execution DISABLED' }));

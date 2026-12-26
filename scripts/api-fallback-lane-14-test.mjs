// API fallback lane 14/20 — Relay quote chain (observation only).
// Self-contained: bundles src/api-fallback-lanes/lane-14-relay.ts
// with esbuild into TMPDIR (os.tmpdir()), writes nothing into the
// repo. Run from the worktree root:
//   TMPDIR=~/workspace/mti6/tmp-api-fallback-lane14 \
//     node scripts/api-fallback-lane-14-test.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORKTREE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function findEsbuild() {
  const candidates = [
    process.env.ESBUILD_BIN,
    path.join(WORKTREE, 'node_modules', '.bin', 'esbuild'),
  ].filter(Boolean);
  // Sibling worktrees share the same install; use one if this
  // worktree has no node_modules of its own.
  try {
    for (const name of readdirSync(path.dirname(WORKTREE))) {
      candidates.push(
        path.join(path.dirname(WORKTREE), name, 'node_modules', '.bin', 'esbuild'),
      );
    }
  } catch { /* sibling scan is best-effort */ }
  return candidates.find((c) => existsSync(c)) ?? null;
}

const esbuild = findEsbuild();
if (!esbuild) {
  console.error('FAIL api-fallback-lane-14: esbuild not found (set ESBUILD_BIN)');
  process.exit(1);
}

const tmp = mkdtempSync(path.join(tmpdir(), 'api-fallback-lane14-'));
const out = path.join(tmp, 'lane-14-relay.mjs');
execFileSync(esbuild, [
  path.join(WORKTREE, 'src/api-fallback-lanes/lane-14-relay.ts'),
  '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`,
], { stdio: 'pipe' });
const m = await import(pathToFileURL(out).href);

const results = [];
const check = (name, cond, detail = '') =>
  results.push({ name, pass: !!cond, detail: cond ? '' : detail });

const lane = m.API_FALLBACK_LANE;

// Identity / gates.
check('lane 14, id relay', lane.lane === 14 && lane.id === 'relay');
check('execution DISABLED, liveClaim false, observation only',
  lane.execution === 'DISABLED' && lane.liveClaim === false
  && lane.observationOnly === true);
check('terminal is NO_DATA', lane.terminal === 'NO_DATA');
check('nearLimit80 threshold is 80',
  lane.nearLimit80.thresholdPercent === 80
  && lane.nearLimit80.action === 'PREFER_NEXT_LEG_BEFORE_LIMIT'
  && lane.nearLimit80.unknownQuota === 'UNKNOWN');
check('on429 is HARD_STOP, never retry same provider this run',
  lane.on429.action === 'HARD_STOP'
  && lane.on429.retry === 'NEVER_SAME_PROVIDER_THIS_RUN'
  && lane.on429.fallthrough === 'NEXT_LEG_OR_NO_DATA');

// Chain order and honest states.
check('legs are relay -> lifi -> socket -> no-data',
  lane.legs.map((l) => l.id).join(',') === 'relay,lifi,socket,no-data');
check('primary is Relay relay.quote NOT_CONNECTED, human checkbox blocker',
  lane.primary === lane.legs[0] && lane.primary.action === 'relay.quote'
  && lane.primary.status === 'NOT_CONNECTED'
  && /human checkbox/i.test(lane.primary.blocker));
check('LI.FI fallback is KEY_STORED, not connected, not usable',
  lane.legs[1].action === 'lifi.quote'
  && lane.legs[1].status === 'KEY_STORED'
  && lane.legs[1].usableNow === false);
check('Socket is candidate only, no action, not usable',
  lane.legs[2].status === 'CANDIDATE' && lane.legs[2].role === 'CANDIDATE'
  && lane.legs[2].action === null && lane.legs[2].usableNow === false);
check('last leg is terminal NO_DATA',
  lane.legs[3].status === 'NO_DATA' && lane.legs[3].role === 'TERMINAL');
check('no leg usable today, all observationOnly',
  lane.legs.every((l) => l.usableNow === false && l.observationOnly === true));
check('key env NAMES only, well-formed',
  lane.legs.flatMap((l) => l.keyEnvNames)
    .every((n) => /^MTI6_[A-Z0-9_]+$/.test(n))
  && lane.primary.keyEnvNames.includes('MTI6_RELAY_API_KEY')
  && lane.legs[1].keyEnvNames.includes('MTI6_LIFI_API_KEY'));
check('DeepSeek absent', !/deepseek/i.test(JSON.stringify(lane)));

// Validator clean on the real record, catches tampering.
check('laneProblems() is [] on the real lane',
  m.laneProblems().length === 0, m.laneProblems().join('; '));
const tampered = structuredClone(lane);
tampered.legs[1].usableNow = true; // KEY_STORED must never be usable
tampered.primary = tampered.legs[1];
check('laneProblems() flags KEY_STORED usable + wrong primary',
  m.laneProblems(tampered).length >= 2, m.laneProblems(tampered).join('; '));

// Chooser: today honestly NO_DATA.
const today = m.pickNextLeg();
check('pickNextLeg today = NO_DATA / NO_USABLE_LEG',
  today.leg === null && today.state === 'NO_DATA'
  && today.reason === 'NO_USABLE_LEG');
check('429/exhausted state cannot resurrect an unconnected leg',
  m.pickNextLeg({ hardStoppedLegIds: ['lifi'], exhaustedLegIds: ['relay'] })
    .state === 'NO_DATA');

// Chooser mechanics on synthetic future measured legs (injected,
// does not change today's record).
const future = lane.legs.map((l) =>
  l.role === 'TERMINAL' ? l : { ...l, status: 'RECORDED_LIVE', usableNow: true });
check('first usable below near-limit wins in chain order',
  m.pickNextLeg({}, future).leg.id === 'relay');
check('near-limit 80: primary at 85% -> prefer LI.FI',
  m.pickNextLeg({ usedPercentByLegId: { relay: 85 } }, future).leg.id === 'lifi');
check('exactly 80% counts as near-limit',
  m.pickNextLeg({ usedPercentByLegId: { relay: 80 } }, future).leg.id === 'lifi');
check('UNKNOWN quota (null) is not treated as near-limit',
  m.pickNextLeg({ usedPercentByLegId: { relay: null } }, future).leg.id === 'relay');
check('all usable near-limit -> least-used, named reason',
  (() => {
    const r = m.pickNextLeg(
      { usedPercentByLegId: { relay: 95, lifi: 82, socket: 99 } }, future);
    return r.leg.id === 'lifi' && r.reason === 'ALL_USABLE_NEAR_LIMIT_LEAST_USED';
  })());
check('429 HARD_STOP skips that provider for the run',
  m.pickNextLeg({ hardStoppedLegIds: ['relay'] }, future).leg.id === 'lifi');
check('exhausted legs skipped; all stopped/exhausted -> NO_DATA',
  m.pickNextLeg(
    { hardStoppedLegIds: ['relay', 'lifi'], exhaustedLegIds: ['socket'] },
    future).state === 'NO_DATA');

const failed = results.filter((r) => !r.pass);
for (const r of results) {
  console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
}
console.log(
  `api-fallback-lane-14: ${results.length - failed.length}/${results.length} passed`,
);
process.exit(failed.length ? 1 : 0);

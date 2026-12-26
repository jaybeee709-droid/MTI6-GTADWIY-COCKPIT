/* API fallback lane 12/20 (DexPaprika) test.
 * No network, no secrets, no signup, execution DISABLED.
 * Bundles the TS lane with esbuild into TMPDIR when available;
 * falls back to a direct TS import only if esbuild is absent. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORKTREE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(WORKTREE, 'src/api-fallback-lanes/lane-12-dexpaprika.ts');
let passed = 0; let failed = 0;
const check = (name, ok) => {
  if (ok) { passed += 1; console.log(`PASS ${name}`); }
  else { failed += 1; console.log(`FAIL ${name}`); }
};

async function loadLane() {
  const candidates = [
    process.env.ESBUILD_BIN,
    path.join(WORKTREE, 'node_modules/.bin/esbuild'),
  ].filter(Boolean);
  const bin = candidates.find((c) => existsSync(c));
  if (bin) {
    const tmp = process.env.TMPDIR || os.tmpdir();
    mkdirSync(tmp, { recursive: true });
    const out = path.join(tmp, 'api-fallback-lane-12-dexpaprika.mjs');
    execFileSync(bin, [SRC, '--bundle', '--platform=node', '--format=esm',
      `--outfile=${out}`], { stdio: 'pipe', env: { ...process.env, TMPDIR: tmp } });
    console.log(`esbuild: bundled via ${bin} -> ${out}`);
    return import(pathToFileURL(out).href);
  }
  console.log('esbuild: not found in worktree; direct TS import fallback');
  return import(pathToFileURL(SRC).href);
}

const M = await loadLane();
const lane = M.API_FALLBACK_LANE;
const legs = lane.legs;
const byId = Object.fromEntries(legs.map((l) => [l.id, l]));

check('lane identity 12/20 dexpaprika', lane.lane === 12 && lane.of === 20
  && lane.id === 'dexpaprika');
check('primary dexpaprika.token KEY_STORED, not live',
  lane.primary === 'dexpaprika.token' && lane.primaryState === 'KEY_STORED'
  && byId.dexpaprika.action === 'dexpaprika.token'
  && byId.dexpaprika.state === 'KEY_STORED'
  && byId.dexpaprika.liveClaim === false);
check('fallback order geckoterminal -> sovereign -> NO_DATA',
  legs.map((l) => l.id).join(',')
    === 'dexpaprika,geckoterminal,sovereign-price-chain,no-data'
  && legs.map((l) => l.order).join(',') === '0,1,2,3');
check('geckoterminal keyless CANDIDATE_NOT_CONNECTED',
  byId.geckoterminal.keyMode === 'KEYLESS'
  && byId.geckoterminal.state === 'CANDIDATE_NOT_CONNECTED'
  && byId.geckoterminal.action === null
  && byId.geckoterminal.envName === null);
check('sovereign price chain CANDIDATE_NOT_CONNECTED',
  byId['sovereign-price-chain'].state === 'CANDIDATE_NOT_CONNECTED'
  && byId['sovereign-price-chain'].action === null);
check('terminal NO_DATA, never zero/live',
  byId['no-data'].state === 'NO_DATA' && byId['no-data'].terminal === true
  && legs.filter((l) => l.terminal).length === 1);
check('observation only, execution DISABLED, no live claim anywhere',
  lane.observationOnly === true && lane.execution === 'DISABLED'
  && lane.liveClaim === false
  && legs.every((l) => l.observationOnly === true
    && l.execution === 'DISABLED' && l.liveClaim === false)
  && M.canExecuteApiFallbackLane12() === false);
check('nearLimit80 threshold/action',
  lane.nearLimit80.threshold === 0.8
  && lane.nearLimit80.thresholdPercent === 80
  && lane.nearLimit80.action === 'SWITCH_TO_NEXT_LEG'
  && M.shouldSwitchNearLimit(0.79) === false
  && M.shouldSwitchNearLimit(0.8) === true
  && M.shouldSwitchNearLimit(1) === true
  && M.shouldSwitchNearLimit(Number.NaN) === false);
check('on429 HARD_STOP no retry no bypass',
  lane.on429.action === 'HARD_STOP' && lane.on429.retry === false
  && lane.on429.fallbackBypass === false
  && lane.on429.terminalState === 'NO_DATA');
check('laneProblems clean', M.laneProblems().length === 0);
check('laneProblems catches broken execution/live/order',
  M.laneProblems({ ...lane, execution: 'ENABLED' }).length > 0
  && M.laneProblems({ ...lane, liveClaim: true }).length > 0
  && M.laneProblems({ ...lane, legs: [...legs].reverse() }).length > 0
  && M.laneProblems({ ...lane, on429: { ...lane.on429, retry: true } }).length > 0);

check('pickNextLeg start -> primary', M.pickNextLeg()?.id === 'dexpaprika'
  && M.pickNextLeg(null)?.id === 'dexpaprika');
check('pickNextLeg walks the chain by id and index',
  M.pickNextLeg('dexpaprika')?.id === 'geckoterminal'
  && M.pickNextLeg('geckoterminal')?.id === 'sovereign-price-chain'
  && M.pickNextLeg('sovereign-price-chain')?.id === 'no-data'
  && M.pickNextLeg(0)?.id === 'geckoterminal'
  && M.pickNextLeg(2)?.state === 'NO_DATA');
check('pickNextLeg past terminal / unknown -> null',
  M.pickNextLeg('no-data') === null && M.pickNextLeg('nope') === null
  && M.pickNextLeg(99) === null);
check('pickNextLeg skips failed legs to NO_DATA',
  M.pickNextLeg('dexpaprika', { failedIds: ['geckoterminal'] })?.id
    === 'sovereign-price-chain'
  && M.pickNextLeg('dexpaprika',
    { failedIds: ['geckoterminal', 'sovereign-price-chain'] })?.state === 'NO_DATA');
check('pickNextLeg 429 hard stop -> null, no bypass',
  M.pickNextLeg('dexpaprika', { status: 429 }) === null
  && M.pickNextLeg('dexpaprika', { reason: 'RATE_LIMITED' }) === null
  && M.pickNextLeg(null, { status: 429 }) === null);
check('pickNextLeg non-429 failure still falls back',
  M.pickNextLeg('dexpaprika', { status: 503 })?.id === 'geckoterminal');

const src = readFileSync(SRC, 'utf8');
check('source self-contained: no imports/network/env value/URL',
  !/^\s*import\s/m.test(src)
  && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|process\.env|import\.meta\.env/.test(src)
  && !/https?:\/\//.test(src));
check('source carries no secret-shaped material',
  !/(sk-|api[_-]?key\s*[:=]\s*['"][^'"]+|Bearer\s+\S+)/i.test(src));

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

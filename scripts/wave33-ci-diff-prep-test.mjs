// Wave 33 CI diff prep ONLY + CI-green claim evidence. Pins:
// proposal applied:false, owner yes, development-only, no
// deploy/main/secrets exclusions, .github/workflows carries no
// Wave 33 change; green needs run evidence for the exact head
// (no run = UNVERIFIED, head mismatch = STALE_HEAD, non-success
// conclusion = MEASURED_NOT_GREEN).
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave33-ci-diff-prep');
const m = await loadBundled('src/wave33-test-ci-a11y-pwa-gates.ts', 'w33-gates');

const proposal = m.proposeCiDiff33();
check('CI diff PREP_ONLY_NOT_APPLIED, owner yes, dev-only target',
  proposal.applied === false && proposal.status === 'PREP_ONLY_NOT_APPLIED'
  && proposal.requiresOwnerYes === true && /development/.test(proposal.target));
check('diff lines carry sharded require-dist sweep, no deploy/main/secrets',
  proposal.diffLines.some((l) => l.includes('--require-dist') && l.includes('--shard'))
  && !proposal.diffLines.some((l) => /deploy|branches: \[main\]|secrets\./i.test(l))
  && proposal.exclusions.some((s) => /no deploy/.test(s))
  && proposal.exclusions.some((s) => /no secrets/.test(s)));
const wfDir = path.join(WORKTREE, '.github/workflows');
const workflows = readdirSync(wfDir).map((f) => readFileSync(path.join(wfDir, f), 'utf8')).join('\n');
check('.github/workflows carries no Wave 33 change (diff not applied)',
  !/wave33|full-sweep/.test(workflows));

check('green with matching run evidence -> MEASURED_GREEN',
  m.classifyCiGreenClaim33({ claimedGreen: true, runId: '123', runHeadSha: 'abc1234', claimedHeadSha: 'abc1234', conclusion: 'success' }).state === 'MEASURED_GREEN');
check('green without run evidence -> UNVERIFIED',
  m.classifyCiGreenClaim33({ claimedGreen: true }).state === 'UNVERIFIED'
  && m.classifyCiGreenClaim33({ claimedGreen: true, runHeadSha: 'abc1234', claimedHeadSha: 'abc1234' }).state === 'UNVERIFIED');
check('green for a different head -> STALE_HEAD',
  m.classifyCiGreenClaim33({ claimedGreen: true, runId: '123', runHeadSha: 'old0000', claimedHeadSha: 'new1111', conclusion: 'success' }).state === 'STALE_HEAD');
check('non-success conclusion -> MEASURED_NOT_GREEN; no claim -> NO_CLAIM',
  m.classifyCiGreenClaim33({ claimedGreen: true, runId: '123', runHeadSha: 'abc1234', claimedHeadSha: 'abc1234', conclusion: 'failure' }).state === 'MEASURED_NOT_GREEN'
  && m.classifyCiGreenClaim33({}).state === 'NO_CLAIM');
check('execution DISABLED constant', m.WAVE33_EXECUTION === 'DISABLED');
check('no fetch during suite', fetchCalls === 0);
finish(report());

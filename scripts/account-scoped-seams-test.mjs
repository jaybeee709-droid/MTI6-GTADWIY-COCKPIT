/* Account-scoped seams: different emails = different accounts.
 * Catalog only, no network/keys/money. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const M = await loadBundled('src/account-scoped-seams.ts', 'account-scoped-seams');
const { check, report } = makeChecks('Account-scoped seams');
const seams = M.ACCOUNT_SCOPED_SEAMS;
const byId = Object.fromEntries(seams.map((s) => [s.id, s]));

check('25 account-scoped seams derived', seams.length === 25 && M.ACCOUNT_SCOPED_COUNT === 25);
check('all NOT_CONNECTED/UNMEASURED/UNVERIFIED/DISABLED',
  seams.every((s) => s.status === 'NOT_CONNECTED' && s.healthState === 'UNMEASURED'
    && s.verificationState === 'UNVERIFIED' && s.execution === 'DISABLED'));
check('validator clean', M.accountScopedProblems().length === 0);
check('validator catches env collision', (() => {
  const bad = seams.map((s) => ({ ...s }));
  bad[4].proposedKeyEnvName = bad[2].proposedKeyEnvName;
  return M.accountScopedProblems(bad).length > 0;
})());
const dup = M.duplicatePlatforms();
check('MetaMask x2 distinct scopes', dup.MetaMask.join(',') === 'rich169,jaysonb0777');
check('Coinbase x3, only rich169 is ACCOUNT evidence',
  dup.Coinbase.length === 3
  && byId['acct.coinbase.rich169'].evidenceLevel === 'ACCOUNT'
  && byId['acct.coinbase.jonesside21'].evidenceLevel === 'MARKETING_ONLY'
  && byId['acct.coinbase.jaysonb0777'].evidenceLevel === 'MARKETING_ONLY');
check('NVIDIA x2 with distinct env names',
  dup.NVIDIA.length === 2
  && byId['acct.nvidia.rich169'].proposedKeyEnvName !== byId['acct.nvidia.jaysonb0777'].proposedKeyEnvName);
check('GitHub x3 scopes', dup.GitHub.join(',') === 'jaybeee709,rich169,jaysonb0777');
check('Gemini + Google Wallet x2 each', dup.Gemini.length === 2 && dup['Google Wallet'].length === 2);
check('all five email scopes represented',
  ['jaybeee709', 'rich169', 'jonesside21', 'jaysonb0777', 'jonesside21dr']
    .every((sc) => seams.some((s) => s.accountScope === sc)));
check('jonesside21.dr empty scope honest NO_EVIDENCE',
  byId['acct.none.jonesside21dr'].evidenceLevel === 'NO_EVIDENCE');
check('new jonesside21 platforms present',
  ['acct.openapi.jonesside21', 'acct.oracle.jonesside21', 'acct.tmobile.jonesside21']
    .every((id) => byId[id] && byId[id].status === 'NOT_CONNECTED'));
check('new jaysonb0777 platforms present',
  ['acct.uphold.jaysonb0777', 'acct.replit.jaysonb0777', 'acct.dataforseo.jaysonb0777',
   'acct.firecrawl.jaysonb0777', 'acct.searchapi.jaysonb0777']
    .every((id) => byId[id] && byId[id].status === 'NOT_CONNECTED'));
check('wallet/exchange seams read/watch only, no key for watch',
  seams.filter((s) => /MetaMask|Coinbase|Uphold|Robinhood|BYDFi/.test(s.platform))
    .every((s) => s.accessMode !== 'SEAM_CANDIDATE')
  && seams.filter((s) => s.accessMode === 'WATCH_ONLY_CANDIDATE')
    .every((s) => s.proposedKeyEnvName === null));
check('DeepSeek absent', !seams.some((s) => /deepseek/i.test(s.id + s.platform)));
const src = readFileSync(path.join(WORKTREE, 'src/account-scoped-seams.ts'), 'utf8');
check('no network/env/key value in module',
  !/fetch\(|XMLHttpRequest|process\.env|import\.meta\.env/.test(src)
  && !/(\bsk-[A-Za-z0-9]{8,})/.test(src));

finish(report);

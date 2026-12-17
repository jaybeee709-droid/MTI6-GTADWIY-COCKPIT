import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/wallet-api-key-seams.ts', 'wallet-api-key-seams');
const { check, report } = makeChecks('Wallet API key seams');
const S = M.WALLET_API_KEY_SEAMS;
check('16 seams reconciled', S.length === 16);
check('MetaMask x2 separate watch-only no key name',
  S.filter(s => s.wallet === 'MetaMask').length === 2 &&
  S.filter(s => s.wallet === 'MetaMask').every(s => s.keyClass === 'NO_API_KEY_WATCH_ONLY' && s.envName === null && s.status === 'NOT_CONNECTED'));
check('Coinbase x3 one account two marketing-only',
  S.filter(s => s.wallet === 'Coinbase').length === 3 &&
  S.filter(s => s.wallet === 'Coinbase' && s.evidence === 'ACCOUNT').length === 1 &&
  S.filter(s => s.wallet === 'Coinbase' && s.evidence === 'MARKETING_ONLY').length === 2);
check('account-scoped env names distinct for duplicates',
  new Set(S.filter(s => s.envName).map(s => s.envName)).size === S.filter(s => s.envName).length);
check('Uphold read-only candidate named', (() => {
  const u = S.find(s => s.wallet === 'Uphold');
  return u.envName === 'MTI6_UPHOLD_API_KEY_JAYSONB0777' && u.status === 'NOT_CONNECTED';
})());
check('Reown public ID configured-untested not connected', (() => {
  const r = S.find(s => s.wallet.startsWith('Reown'));
  return r.keyClass === 'PUBLIC_PROJECT_ID' && r.status === 'CONFIGURED_UNTESTED' &&
    r.storedState === 'NAME_VERIFIED_IN_NETLIFY' && r.claimCeiling === 'KEY_STORED';
})());
check('Phantom planned not created', (() => {
  const p = S.find(s => s.wallet === 'Phantom');
  return p.evidence === 'NOT_CREATED' && p.status === 'NOT_CONNECTED' && p.envName === null;
})());
check('hardware purchase-gated holds no key',
  S.filter(s => s.keyClass === 'HARDWARE_NO_KEY').length === 2 &&
  S.filter(s => s.keyClass === 'HARDWARE_NO_KEY').every(s => s.evidence === 'PURCHASE_GATED' && s.envName === null));
check('seed/private never accepted, execution disabled everywhere',
  S.every(s => s.seedOrPrivateKeyAccepted === false && s.execution === 'DISABLED') &&
  M.walletKeyExecutionAllowed() === false);
check('summary derived honest', (() => {
  const c = M.walletKeySeamSummary();
  return c.total === 16 && c.notConnected === 15 && c.configuredUntested === 1 &&
    c.readOnlyKeyCandidates === 4 && c.connectedClaimed === 0 &&
    c.seedOrPrivateKeysAccepted === 0;
})());
check('validator clean', M.validateWalletApiKeySeams().length === 0);
const src = readFileSync('src/wallet-api-key-seams.ts', 'utf8');
check('names only, no value-shaped secrets, excluded provider absent',
  !/deepseek/i.test(src) && !/(sk-|ghp_|AKIA)[A-Za-z0-9]/.test(src) &&
  src.includes('seedOrPrivateKeyAccepted'));
finish(report);

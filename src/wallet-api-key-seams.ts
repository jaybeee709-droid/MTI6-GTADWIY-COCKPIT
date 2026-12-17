/* Wallet API-key seams — NAMES ONLY (Daniel plain go-ahead
 * 2026-12-16 21:52 EST: finish wallet keys lane; wallet API keys
 * yes, seed/private keys NEVER).
 *
 * Reconciles what already exists instead of duplicating it:
 * account-scoped-seams.ts (MetaMask x2, Coinbase x3, Uphold),
 * api-key-seam-inventory.ts (Reown public project ID name),
 * master-wallet-stack.ts + wallet-master-plan.ts (10 wallet apps).
 *
 * Truth rules: every seam NOT_CONNECTED except Reown, whose public
 * project ID NAME was verified in Netlify 2026-12-16 and is
 * CONFIGURED_UNTESTED — KEY STORED is not CONNECTED, and a public
 * project ID is not a secret. No key values, no addresses, no
 * balances (NO_DATA, never $0.00). Seed phrases and private keys
 * are never requested, stored, or accepted by MTI6, in any form.
 * Execution DISABLED; a seam record connects nothing, signs
 * nothing, and moves no money. */

export type WalletKeyClass =
  | 'NO_API_KEY_WATCH_ONLY'      // injected/extension wallet; public address only
  | 'PUBLIC_PROJECT_ID'          // client-public ID, not a secret
  | 'READ_ONLY_API_KEY_CANDIDATE'// view-scope API key if Daniel rules
  | 'HARDWARE_NO_KEY';           // device signs; MTI6 holds nothing

export type WalletSeamStatus = 'NOT_CONNECTED' | 'CONFIGURED_UNTESTED';

export interface WalletApiKeySeam {
  id: string;
  wallet: string;
  /** Account scope where duplicates exist; null = not account-scoped. */
  accountScope: string | null;
  evidence: 'ACCOUNT' | 'MARKETING_ONLY' | 'NAME_VERIFIED' | 'NOT_CREATED' | 'PURCHASE_GATED';
  keyClass: WalletKeyClass;
  /** Proposed/existing env NAME only; null = no key exists to store. */
  envName: string | null;
  status: WalletSeamStatus;
  storedState: 'UNKNOWN' | 'NAME_VERIFIED_IN_NETLIFY';
  claimCeiling: 'KEY_STORED' | 'WATCH_ONLY';
  healthState: 'UNMEASURED';
  verificationState: 'UNVERIFIED';
  seedOrPrivateKeyAccepted: false;
  execution: 'DISABLED';
  activationStep: string;
  boundary: string;
}

const WATCH = 'WATCH-ONLY: Daniel supplies public address; never seed/private key, never signing/sending.';
const READONLY = 'READ-ONLY ONLY if Daniel rules: view scope, no trade/transfer/withdraw, key dashboard-to-Netlify under exact name, never chat.';
const HARDWARE = 'Hardware device signs on-device; MTI6 stores no key material; purchase needs Daniel specific yes.';

type Row = [string, string, string | null, WalletApiKeySeam['evidence'],
  WalletKeyClass, string | null, WalletSeamStatus,
  WalletApiKeySeam['storedState'], string, string];
const R = (r: Row): WalletApiKeySeam => ({
  id: r[0], wallet: r[1], accountScope: r[2], evidence: r[3],
  keyClass: r[4], envName: r[5], status: r[6], storedState: r[7],
  claimCeiling: r[4] === 'READ_ONLY_API_KEY_CANDIDATE' || r[4] === 'PUBLIC_PROJECT_ID'
    ? 'KEY_STORED' : 'WATCH_ONLY',
  healthState: 'UNMEASURED', verificationState: 'UNVERIFIED',
  seedOrPrivateKeyAccepted: false, execution: 'DISABLED',
  activationStep: r[8], boundary: r[9],
});

export const WALLET_API_KEY_SEAMS: WalletApiKeySeam[] = [
  // MetaMask: extension wallet, no API key exists; two separate accounts.
  R(['wkey.metamask.rich169', 'MetaMask', 'rich169', 'ACCOUNT',
    'NO_API_KEY_WATCH_ONLY', null, 'NOT_CONNECTED', 'UNKNOWN',
    'Daniel supplies public address for this account; read balances via RPC federation.', WATCH]),
  R(['wkey.metamask.jaysonb0777', 'MetaMask', 'jaysonb0777', 'ACCOUNT',
    'NO_API_KEY_WATCH_ONLY', null, 'NOT_CONNECTED', 'UNKNOWN',
    'Separate account from rich169; Daniel supplies its public address separately.', WATCH]),
  // Coinbase: one account-evidence scope, two marketing-only scopes.
  R(['wkey.coinbase.rich169', 'Coinbase', 'rich169', 'ACCOUNT',
    'READ_ONLY_API_KEY_CANDIDATE', 'MTI6_COINBASE_API_KEY_RICH169', 'NOT_CONNECTED', 'UNKNOWN',
    'Existing-account check, then view-scope key dashboard-to-Netlify, dated read-only test.', READONLY]),
  R(['wkey.coinbase.jonesside21', 'Coinbase', 'jonesside21', 'MARKETING_ONLY',
    'READ_ONLY_API_KEY_CANDIDATE', 'MTI6_COINBASE_API_KEY_JONESSIDE21', 'NOT_CONNECTED', 'UNKNOWN',
    'Newsletter only, NOT account evidence; no key step unless Daniel confirms an account.', READONLY]),
  R(['wkey.coinbase.jaysonb0777', 'Coinbase', 'jaysonb0777', 'MARKETING_ONLY',
    'READ_ONLY_API_KEY_CANDIDATE', 'MTI6_COINBASE_API_KEY_JAYSONB0777', 'NOT_CONNECTED', 'UNKNOWN',
    'Marketing mail only, NOT account evidence; no key step unless Daniel confirms an account.', READONLY]),
  R(['wkey.uphold.jaysonb0777', 'Uphold', 'jaysonb0777', 'ACCOUNT',
    'READ_ONLY_API_KEY_CANDIDATE', 'MTI6_UPHOLD_API_KEY_JAYSONB0777', 'NOT_CONNECTED', 'UNKNOWN',
    'Verify API entitlement, view-scope key dashboard-to-Netlify, dated read-only test.', READONLY]),
  // Reown: public project ID name verified in Netlify 2026-12-16.
  R(['wkey.reown.project', 'Reown / WalletConnect', null, 'NAME_VERIFIED',
    'PUBLIC_PROJECT_ID', 'VITE_MTI6_REOWN_PROJECT_ID', 'CONFIGURED_UNTESTED',
    'NAME_VERIFIED_IN_NETLIFY',
    'Wallet-connection live test in preview with Daniel approving in his wallet app; until then untested.',
    'Public ID, not a secret and not a connection; signing stays in Daniel wallet app, MTI6 never holds keys.']),
  // Planned wallets from master plan: not created, watch-only class.
  R(['wkey.phantom.planned', 'Phantom', null, 'NOT_CREATED',
    'NO_API_KEY_WATCH_ONLY', null, 'NOT_CONNECTED', 'UNKNOWN',
    'Daniel creates wallet himself if he chooses; then public Solana address for watch-only reads.', WATCH]),
  R(['wkey.rabby.planned', 'Rabby', null, 'NOT_CREATED',
    'NO_API_KEY_WATCH_ONLY', null, 'NOT_CONNECTED', 'UNKNOWN',
    'Optional EVM interface; public address only if Daniel adopts it.', WATCH]),
  R(['wkey.xverse.planned', 'Xverse', null, 'NOT_CREATED',
    'NO_API_KEY_WATCH_ONLY', null, 'NOT_CONNECTED', 'UNKNOWN',
    'Bitcoin-native watch-only via public address if Daniel adopts it.', WATCH]),
  R(['wkey.keplr.planned', 'Keplr', null, 'NOT_CREATED',
    'NO_API_KEY_WATCH_ONLY', null, 'NOT_CONNECTED', 'UNKNOWN',
    'Cosmos watch-only via public address if Daniel adopts it.', WATCH]),
  R(['wkey.slush.planned', 'Sui Wallet (Slush)', null, 'NOT_CREATED',
    'NO_API_KEY_WATCH_ONLY', null, 'NOT_CONNECTED', 'UNKNOWN',
    'Sui watch-only via public address if Daniel adopts it.', WATCH]),
  R(['wkey.trust.planned', 'Trust Wallet', null, 'NOT_CREATED',
    'NO_API_KEY_WATCH_ONLY', null, 'NOT_CONNECTED', 'UNKNOWN',
    'Extra multichain coverage only if a capability gap appears; public address only.', WATCH]),
  R(['wkey.safe.planned', 'Safe', null, 'NOT_CREATED',
    'NO_API_KEY_WATCH_ONLY', null, 'NOT_CONNECTED', 'UNKNOWN',
    'Smart-account treasury design only; deployment is a financial action needing Daniel ruling.', WATCH]),
  // Hardware: purchase-gated, device holds keys, MTI6 holds nothing.
  R(['wkey.ledger.hardware', 'Ledger', null, 'PURCHASE_GATED',
    'HARDWARE_NO_KEY', null, 'NOT_CONNECTED', 'UNKNOWN',
    'Only when balances justify it and Daniel approves purchase; public addresses for watch-only.', HARDWARE]),
  R(['wkey.trezor.hardware', 'Trezor', null, 'PURCHASE_GATED',
    'HARDWARE_NO_KEY', null, 'NOT_CONNECTED', 'UNKNOWN',
    'Only when balances justify it and Daniel approves purchase; public addresses for watch-only.', HARDWARE]),
];

/** Derived summary — counts computed, never asserted. */
export function walletKeySeamSummary() {
  const by = (f: (s: WalletApiKeySeam) => boolean) =>
    WALLET_API_KEY_SEAMS.filter(f).length;
  return {
    total: WALLET_API_KEY_SEAMS.length,
    notConnected: by((s) => s.status === 'NOT_CONNECTED'),
    configuredUntested: by((s) => s.status === 'CONFIGURED_UNTESTED'),
    readOnlyKeyCandidates: by((s) => s.keyClass === 'READ_ONLY_API_KEY_CANDIDATE'),
    watchOnlyNoKey: by((s) => s.keyClass === 'NO_API_KEY_WATCH_ONLY'),
    hardwareNoKey: by((s) => s.keyClass === 'HARDWARE_NO_KEY'),
    marketingOnlyNotAccount: by((s) => s.evidence === 'MARKETING_ONLY'),
    envNamesRecorded: by((s) => s.envName !== null),
    seedOrPrivateKeysAccepted: 0,
    connectedClaimed: 0,
  };
}

export function walletKeyExecutionAllowed(): false {
  return false;
}

export function validateWalletApiKeySeams(): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  const envs = new Set<string>();
  for (const s of WALLET_API_KEY_SEAMS) {
    if (ids.has(s.id)) bad.push(`duplicate-id:${s.id}`);
    ids.add(s.id);
    if (s.envName !== null) {
      if (!/^(MTI6|VITE_MTI6)_[A-Z0-9_]+$/.test(s.envName)) bad.push(`env-name-shape:${s.id}`);
      if (envs.has(s.envName)) bad.push(`duplicate-env:${s.envName}`);
      envs.add(s.envName);
    }
    if (s.keyClass === 'NO_API_KEY_WATCH_ONLY' && s.envName !== null) {
      bad.push(`watch-only-has-key-name:${s.id}`);
    }
    if (s.keyClass === 'HARDWARE_NO_KEY' && s.envName !== null) {
      bad.push(`hardware-has-key-name:${s.id}`);
    }
    if (s.evidence === 'MARKETING_ONLY' && s.status !== 'NOT_CONNECTED') {
      bad.push(`marketing-promoted:${s.id}`);
    }
    if (s.status === 'CONFIGURED_UNTESTED' && s.storedState !== 'NAME_VERIFIED_IN_NETLIFY') {
      bad.push(`configured-without-name-evidence:${s.id}`);
    }
    if (s.seedOrPrivateKeyAccepted !== false) bad.push(`seed-accepted:${s.id}`);
    if (s.execution !== 'DISABLED') bad.push(`execution-not-disabled:${s.id}`);
    if (!s.activationStep || !s.boundary) bad.push(`missing-step-or-boundary:${s.id}`);
  }
  // Duplicate accounts stay separate: MetaMask and Coinbase scopes distinct.
  for (const wallet of ['MetaMask', 'Coinbase']) {
    const scopes = WALLET_API_KEY_SEAMS.filter((s) => s.wallet === wallet)
      .map((s) => s.accountScope);
    if (new Set(scopes).size !== scopes.length) bad.push(`merged-duplicates:${wallet}`);
  }
  return bad;
}

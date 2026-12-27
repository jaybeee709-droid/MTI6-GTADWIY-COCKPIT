/* MTI6 wallet watch-only plan (lane 18, 2026-12-27).
 *
 * Watch-only ONLY: a PUBLIC address from Daniel is the missing
 * input (NO_DATA today; never invented). Seed phrases and
 * private keys are never requested, accepted, stored or used —
 * the validator below refuses seed-shaped and private-key-shaped
 * input outright. Reown/WalletConnect is read-only address
 * capture (eth_accounts/eth_chainId, disconnect immediately);
 * the dated test plan is a PLAN, not a run. Coinbase/Uphold
 * account existence is UNVERIFIED: do not create, do not trade,
 * do not sign. No balance is claimed; balances stay NO_DATA
 * until a public address exists and a dated read answers.
 * Execution DISABLED; canExecuteTransaction stays false. */

export type WatchOnlyState =
  | 'NO_DATA_AWAITING_PUBLIC_ADDRESS'
  | 'PUBLIC_ADDRESS_RECORDED_UNTESTED'
  | 'CONNECTION_TESTED_DATED'
  | 'UNVERIFIED_EXISTENCE'
  | 'NOT_CONNECTED';

export interface WalletWatchRow {
  id: string;
  name: string;
  state: WatchOnlyState;
  /** What Daniel would need to supply; never a secret. */
  needsFromDaniel: string;
  allowed: string[];
  forbidden: string[];
  execution: 'DISABLED';
}

export const WALLET_WATCH_ONLY_ROWS: WalletWatchRow[] = [
  { id: 'public-address', name: 'Watch-only public address',
    state: 'NO_DATA_AWAITING_PUBLIC_ADDRESS',
    needsFromDaniel: 'One public wallet address (starts 0x… for EVM) — public only, never seed/private key',
    allowed: ['balance/token read by public address', 'transaction history read'],
    forbidden: ['seed phrase', 'private key', 'signing', 'sending', 'approvals'],
    execution: 'DISABLED' },
  { id: 'reown-walletconnect', name: 'Reown / WalletConnect read-only',
    state: 'NOT_CONNECTED',
    needsFromDaniel: 'Be present for one preview tap; approve address-only session in his wallet app',
    allowed: ['eth_accounts', 'eth_chainId', 'immediate disconnect'],
    forbidden: ['eth_sign', 'personal_sign', 'eth_sendTransaction', 'wallet_sendCalls', 'seed/private key'],
    execution: 'DISABLED' },
  { id: 'coinbase', name: 'Coinbase',
    state: 'UNVERIFIED_EXISTENCE',
    needsFromDaniel: 'Confirm whether a Coinbase account is his before anything is checked',
    allowed: ['existence check with Daniel present'],
    forbidden: ['create account', 'trade', 'deposit', 'withdraw', 'API key with trade permission'],
    execution: 'DISABLED' },
  { id: 'uphold', name: 'Uphold',
    state: 'UNVERIFIED_EXISTENCE',
    needsFromDaniel: 'Confirm whether an Uphold account is his before anything is checked',
    allowed: ['existence check with Daniel present'],
    forbidden: ['create account', 'trade', 'deposit', 'withdraw'],
    execution: 'DISABLED' },
];

/** Dated Reown read-only test plan. Planned 2026-12-27; NOT run.
 *  Each step records pass/fail that day; a pass is
 *  CONNECTION_TESTED_DATED for address capture only, never
 *  trading, signing or STAR routing. */
export const REOWN_DATED_TEST_PLAN = {
  plannedDate: '2026-12-27',
  status: 'PLANNED_NOT_RUN',
  preconditions: [
    'Deploy Preview context with VITE_MTI6_REOWN_PROJECT_ID present by name (value never in chat/code)',
    'Daniel present with his wallet app; no seed/private key anywhere in the flow',
    'Reown dashboard domain allowlist includes the preview origin (owner check; breach notice 2026-12-24: go direct, never via emailed links)',
  ],
  steps: [
    'Open watch-wallet panel; confirm NOT_CONFIGURED or READY state matches env presence',
    'Tap connect; wallet prompt must request address/chain only — abort if any sign/send/approval is requested',
    'Capture public address + chainId; session disconnects immediately (verify disconnected state)',
    'Record dated result: ADDRESS_CAPTURED or REJECTED/ERROR verbatim; address stored watch-only',
    'One public-address balance read; balance is that dated read or NO_DATA, never $0.00 invented',
  ],
  abortIf: [
    'Any signing, approval, send or seed/private-key prompt appears',
    'Project ID missing/malformed (stay NOT_CONFIGURED, do not guess a fallback ID)',
    '429/rate limit from any provider (hard stop that provider this run)',
  ],
  execution: 'DISABLED',
} as const;

/** Shape-check a PUBLIC address; refuse secrets by shape.
 *  Returns a verdict only — never echoes the input back. */
export function classifyWalletInput(input: string):
  | 'PUBLIC_EVM_ADDRESS' | 'PUBLIC_BTC_ADDRESS' | 'PUBLIC_SOL_ADDRESS'
  | 'REFUSED_SEED_SHAPED' | 'REFUSED_PRIVATE_KEY_SHAPED' | 'UNRECOGNIZED' {
  const t = input.trim();
  const words = t.split(/\s+/).filter(Boolean);
  if (words.length >= 12 && words.every((w) => /^[a-z]+$/.test(w)))
    return 'REFUSED_SEED_SHAPED';
  if (/^(0x)?[0-9a-fA-F]{64}$/.test(t)) return 'REFUSED_PRIVATE_KEY_SHAPED';
  if (/^0x[0-9a-fA-F]{40}$/.test(t)) return 'PUBLIC_EVM_ADDRESS';
  if (/^(bc1[a-z0-9]{25,60}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/.test(t))
    return 'PUBLIC_BTC_ADDRESS';
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(t)) return 'PUBLIC_SOL_ADDRESS';
  return 'UNRECOGNIZED';
}

export function walletWatchOnlyCounts() {
  const byState: Record<string, number> = {};
  for (const r of WALLET_WATCH_ONLY_ROWS)
    byState[r.state] = (byState[r.state] ?? 0) + 1;
  return {
    rows: WALLET_WATCH_ONLY_ROWS.length,
    byState,
    publicAddressRecorded: 0, // NO_DATA until Daniel supplies one
    balances: 'NO_DATA' as const,
    testPlanStatus: REOWN_DATED_TEST_PLAN.status,
  };
}

export function walletWatchOnlyProblems(): string[] {
  const out: string[] = [];
  for (const r of WALLET_WATCH_ONLY_ROWS) {
    if (r.execution !== 'DISABLED') out.push(`execution not disabled: ${r.id}`);
    if (!r.forbidden.some((f) => /seed|private|sign|trade|create/.test(f)))
      out.push(`forbidden list too weak: ${r.id}`);
  }
  if (classifyWalletInput('word '.repeat(12).trim()) !== 'REFUSED_SEED_SHAPED')
    out.push('seed-shaped input not refused');
  if (classifyWalletInput('a'.repeat(64)) !== 'REFUSED_PRIVATE_KEY_SHAPED')
    out.push('private-key-shaped input not refused');
  return out;
}

export function walletWatchOnlyCanExecute(): false { return false; }

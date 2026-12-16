/* Account-scoped platform seams (Daniel ruling 2026-12-16: different
 * emails = different API/wallet accounts, add both).
 *
 * Evidence: OTHER-EMAILS-API-WALLET-AUDIT-2026-12-16 (names/states
 * only, no key values read/moved) across jaybeee709@gmail.com,
 * Danieljrich169@gmail.com, jonesside21@gmail.com,
 * jaysonb0777@gmail.com, jonesside21.dr@gmail.com (searched, zero
 * API/wallet evidence — recorded as an empty scope, not omitted).
 *
 * Same platform under two emails = TWO seams with distinct ids and
 * distinct proposed env names; quotas/keys/addresses never merge.
 * Marketing-only mail is NOT account evidence and is labelled so.
 * Every seam NOT_CONNECTED / UNMEASURED / UNVERIFIED, execution
 * DISABLED. KEY STORED != CONNECTED; nothing here connects, fetches,
 * signs, or moves money. DeepSeek revoked/excluded, absent. */

export type AccountScope =
  | 'jaybeee709' | 'rich169' | 'jonesside21' | 'jaysonb0777' | 'jonesside21dr';
export type EvidenceLevel =
  | 'ACCOUNT'        // account/mail presence in that inbox audit
  | 'UNCONFIRMED'    // account exists, confirmation/verification pending
  | 'MARKETING_ONLY' // newsletter/marketing mail; NOT account evidence
  | 'NO_EVIDENCE';   // inbox searched, nothing found (empty scope)
export type AccountAccessMode =
  | 'SEAM_CANDIDATE' | 'READ_ONLY_CANDIDATE' | 'WATCH_ONLY_CANDIDATE';

export interface AccountScopedSeam {
  id: string;
  platform: string;
  accountScope: AccountScope;
  accountEmail: string;
  evidenceLevel: EvidenceLevel;
  accessMode: AccountAccessMode;
  status: 'NOT_CONNECTED';
  healthState: 'UNMEASURED';
  verificationState: 'UNVERIFIED';
  /** Proposed env NAME only, account-suffixed so duplicates never
   *  collide; null = watch-only/keyless. Never a value. */
  proposedKeyEnvName: string | null;
  execution: 'DISABLED';
  accountEvidence: string;
  boundary: string;
}

const EMAILS: Record<AccountScope, string> = {
  jaybeee709: 'jaybeee709@gmail.com',
  rich169: 'Danieljrich169@gmail.com',
  jonesside21: 'jonesside21@gmail.com',
  jaysonb0777: 'jaysonb0777@gmail.com',
  jonesside21dr: 'jonesside21.dr@gmail.com',
};
const READONLY = 'READ-ONLY ONLY if Daniel rules: view scope, no trade/transfer/withdraw, no signing, absent amount is NO_DATA never $0.00.';
const WATCH = 'WATCH-ONLY: Daniel supplies public address per account; never seed/private key, never signing/sending, EXECUTE disabled.';
const SEAM = 'Future owner-authorized wave: verify docs/limits, key dashboard-to-Netlify under exact account-scoped name (never chat), read-only proxy test, preview verify. Until then NOT_CONNECTED.';

type Row = [string, string, AccountScope, EvidenceLevel, AccountAccessMode, string | null, string, string];
const R = (r: Row): AccountScopedSeam => ({
  id: r[0], platform: r[1], accountScope: r[2], accountEmail: EMAILS[r[2]],
  evidenceLevel: r[3], accessMode: r[4], status: 'NOT_CONNECTED',
  healthState: 'UNMEASURED', verificationState: 'UNVERIFIED',
  proposedKeyEnvName: r[5], execution: 'DISABLED',
  accountEvidence: r[6], boundary: r[7],
});

export const ACCOUNT_SCOPED_SEAMS: AccountScopedSeam[] = [
  /* --- Duplicates: same platform, different email = different account --- */
  R(['acct.metamask.rich169', 'MetaMask', 'rich169', 'ACCOUNT', 'WATCH_ONLY_CANDIDATE', null,
    'MetaMask mail/rewards/card interest in Danieljrich169 audit; no address recorded.', WATCH]),
  R(['acct.metamask.jaysonb0777', 'MetaMask', 'jaysonb0777', 'ACCOUNT', 'WATCH_ONLY_CANDIDATE', null,
    'Sign in with Google to MetaMask 2026-07-27 in jaysonb0777 audit; separate account from rich169, no address recorded.', WATCH]),
  R(['acct.coinbase.rich169', 'Coinbase', 'rich169', 'ACCOUNT', 'READ_ONLY_CANDIDATE', 'MTI6_COINBASE_API_KEY_RICH169',
    'Coinbase account mail/price alerts in Danieljrich169 audit; existing-account check open.', READONLY]),
  R(['acct.coinbase.jonesside21', 'Coinbase', 'jonesside21', 'MARKETING_ONLY', 'READ_ONLY_CANDIDATE', 'MTI6_COINBASE_API_KEY_JONESSIDE21',
    'Coinbase Bytes newsletter only in jonesside21 audit; NOT account evidence, kept distinct so it is never merged with rich169 account.', READONLY]),
  R(['acct.coinbase.jaysonb0777', 'Coinbase', 'jaysonb0777', 'MARKETING_ONLY', 'READ_ONLY_CANDIDATE', 'MTI6_COINBASE_API_KEY_JAYSONB0777',
    'Coinbase marketing mail only in jaysonb0777 audit; NOT account evidence.', READONLY]),
  R(['acct.nvidia.rich169', 'NVIDIA', 'rich169', 'ACCOUNT', 'SEAM_CANDIDATE', 'MTI6_NVIDIA_API_KEY_RICH169',
    'NVIDIA account created 2024, GeForce NOW mail in Danieljrich169 audit; API entitlement UNVERIFIED.', SEAM]),
  R(['acct.nvidia.jaysonb0777', 'NVIDIA', 'jaysonb0777', 'ACCOUNT', 'SEAM_CANDIDATE', 'MTI6_NVIDIA_API_KEY_JAYSONB0777',
    'NVIDIA GeForce NOW connected to Microsoft account Feb 2026 in jaysonb0777 audit; separate account, API entitlement UNVERIFIED.', SEAM]),
  R(['acct.github.jaybeee709', 'GitHub (jaybeee709-droid)', 'jaybeee709', 'ACCOUNT', 'SEAM_CANDIDATE', null,
    'Primary GitHub login jaybeee709-droid; repo source of truth. No token seam proposed here.', SEAM]),
  R(['acct.github.rich169', 'GitHub', 'rich169', 'ACCOUNT', 'SEAM_CANDIDATE', null,
    'GitHub mail in Danieljrich169 audit; distinct account scope, username UNVERIFIED.', SEAM]),
  R(['acct.github.jaysonb0777', 'GitHub (Daniel57930)', 'jaysonb0777', 'ACCOUNT', 'SEAM_CANDIDATE', null,
    'GitHub Daniel57930 in jaysonb0777 audit; Models token expired Jan 2026, OAuth apps authorized Dec 2025.', SEAM]),
  R(['acct.gemini.jaybeee709', 'Gemini', 'jaybeee709', 'ACCOUNT', 'SEAM_CANDIDATE', 'MTI6_GEMINI_API_KEY_JAYBEEE709',
    'Gemini key recorded in Netlify by name (GEMINI_API_KEY); account scope jaybeee709. KEY STORED != CONNECTED.', SEAM]),
  R(['acct.gemini.rich169', 'Gemini', 'rich169', 'ACCOUNT', 'SEAM_CANDIDATE', 'MTI6_GEMINI_API_KEY_RICH169',
    'Gemini mail in Danieljrich169 audit; separate account scope, no key placed for this scope.', SEAM]),
  R(['acct.googlewallet.rich169', 'Google Wallet', 'rich169', 'ACCOUNT', 'READ_ONLY_CANDIDATE', null,
    'Google Wallet mail in Danieljrich169 audit.', READONLY]),
  R(['acct.googlewallet.jonesside21', 'Google Wallet / Plaid', 'jonesside21', 'ACCOUNT', 'READ_ONLY_CANDIDATE', null,
    'Bank connected to Google Wallet via Plaid 2026-11-20 in jonesside21 audit; separate scope, no credentials touched.', READONLY]),
  /* --- New platforms from jonesside21 / jaysonb0777 --- */
  R(['acct.openapi.jonesside21', 'Openapi.com', 'jonesside21', 'UNCONFIRMED', 'SEAM_CANDIDATE', 'MTI6_OPENAPI_API_KEY_JONESSIDE21',
    'Account exists, confirmation required (latest 2025-12-15) in jonesside21 audit; UNCONFIRMED.', SEAM]),
  R(['acct.oracle.jonesside21', 'Oracle Cloud', 'jonesside21', 'UNCONFIRMED', 'SEAM_CANDIDATE', null,
    'Verify-email notices 2026-11-27 in jonesside21 audit; existing Oracle account, never create a new one.', SEAM]),
  R(['acct.robinhood.jonesside21', 'Robinhood', 'jonesside21', 'MARKETING_ONLY', 'READ_ONLY_CANDIDATE', null,
    'Robinhood Snacks newsletter only; account state UNVERIFIED, NOT account evidence.', READONLY]),
  R(['acct.bydfi.jonesside21', 'BYDFi', 'jonesside21', 'MARKETING_ONLY', 'READ_ONLY_CANDIDATE', null,
    'BYDFi newsletter/marketing only; account state UNVERIFIED.', READONLY]),
  R(['acct.tmobile.jonesside21', 'T-Mobile', 'jonesside21', 'ACCOUNT', 'SEAM_CANDIDATE', null,
    'T-Mobile welcome/order 2026-12-07; carrier/wireless account scope.', SEAM]),
  R(['acct.uphold.jaysonb0777', 'Uphold', 'jaysonb0777', 'ACCOUNT', 'READ_ONLY_CANDIDATE', 'MTI6_UPHOLD_API_KEY_JAYSONB0777',
    'Uphold account/marketing mail ongoing in jaysonb0777 audit; no API key evidence.', READONLY]),
  R(['acct.replit.jaysonb0777', 'Replit', 'jaysonb0777', 'ACCOUNT', 'SEAM_CANDIDATE', 'MTI6_REPLIT_API_KEY_JAYSONB0777',
    'Replit account exists, retention notices Oct 2026 in jaysonb0777 audit.', SEAM]),
  R(['acct.dataforseo.jaysonb0777', 'DataForSEO', 'jaysonb0777', 'ACCOUNT', 'SEAM_CANDIDATE', 'MTI6_DATAFORSEO_API_KEY_JAYSONB0777',
    'OAuth app authorized Dec 2025 under GitHub Daniel57930; no key in mail.', SEAM]),
  R(['acct.firecrawl.jaysonb0777', 'FireCrawl', 'jaysonb0777', 'ACCOUNT', 'SEAM_CANDIDATE', 'MTI6_FIRECRAWL_API_KEY_JAYSONB0777',
    'OAuth app authorized Dec 2025 under GitHub Daniel57930; governed browser rules apply, no ungoverned scraping.', SEAM]),
  R(['acct.searchapi.jaysonb0777', 'SearchAPI', 'jaysonb0777', 'ACCOUNT', 'SEAM_CANDIDATE', 'MTI6_SEARCHAPI_API_KEY_JAYSONB0777',
    'OAuth app authorized Dec 2025 under GitHub Daniel57930; no key in mail.', SEAM]),
  /* --- Empty scope recorded honestly --- */
  R(['acct.none.jonesside21dr', '(none found)', 'jonesside21dr', 'NO_EVIDENCE', 'SEAM_CANDIDATE', null,
    'jonesside21.dr inbox searched 2026-12-16: zero API/wallet signup evidence. Empty scope, not a platform.', SEAM]),
];

export const ACCOUNT_SCOPED_COUNT = ACCOUNT_SCOPED_SEAMS.length;

/** Platforms appearing under more than one email scope. */
export function duplicatePlatforms(
  seams: AccountScopedSeam[] = ACCOUNT_SCOPED_SEAMS,
): Record<string, AccountScope[]> {
  const byPlatform = new Map<string, AccountScope[]>();
  for (const s of seams) {
    if (s.evidenceLevel === 'NO_EVIDENCE') continue;
    const base = s.platform.replace(/ \(.*\)$/, '').replace(/ \/ Plaid$/, '');
    byPlatform.set(base, [...(byPlatform.get(base) ?? []), s.accountScope]);
  }
  return Object.fromEntries([...byPlatform].filter(([, v]) => v.length > 1));
}

export function accountScopedProblems(
  seams: AccountScopedSeam[] = ACCOUNT_SCOPED_SEAMS,
): string[] {
  const problems: string[] = [];
  const ids = new Set<string>(); const envs = new Set<string>();
  for (const s of seams) {
    if (ids.has(s.id)) problems.push(`duplicate id: ${s.id}`);
    ids.add(s.id);
    if (s.accountEmail !== EMAILS[s.accountScope]) problems.push(`email/scope mismatch: ${s.id}`);
    if (s.status !== 'NOT_CONNECTED' || s.healthState !== 'UNMEASURED'
      || s.verificationState !== 'UNVERIFIED' || s.execution !== 'DISABLED') {
      problems.push(`seam must stay NOT_CONNECTED/UNMEASURED/UNVERIFIED/DISABLED: ${s.id}`);
    }
    if (/deepseek/i.test(s.id) || /deepseek/i.test(s.platform)) problems.push(`excluded: ${s.id}`);
    if (s.proposedKeyEnvName !== null) {
      if (!/^MTI6_[A-Z0-9_]+$/.test(s.proposedKeyEnvName)) problems.push(`env name form: ${s.id}`);
      if (envs.has(s.proposedKeyEnvName)) problems.push(`env name collision (duplicates must differ): ${s.proposedKeyEnvName}`);
      envs.add(s.proposedKeyEnvName);
    }
    if (s.accessMode === 'WATCH_ONLY_CANDIDATE' && s.proposedKeyEnvName !== null) {
      problems.push(`watch-only must have no key seam: ${s.id}`);
    }
    if (!s.accountEvidence || !s.boundary) problems.push(`missing evidence/boundary: ${s.id}`);
  }
  const dup = duplicatePlatforms(seams);
  for (const p of ['MetaMask', 'Coinbase', 'NVIDIA', 'GitHub', 'Gemini', 'Google Wallet']) {
    if (!dup[p] || dup[p].length < 2) problems.push(`duplicate platform missing scopes: ${p}`);
  }
  return problems;
}

/* Research Dec 28-29 lane C (2026-12-29): keyless security
 * feeds + dated warnings catalog. Registry only — fetches
 * nothing. CONFIGURED_UNTESTED until a dated Deploy Preview
 * probe; wired is not connected, never LIVE, never STAR
 * routing. ALERT-ONLY: no list hit is sole block authority.
 * Execution DISABLED, CAN_EXECUTE=false.
 * Handler: netlify/functions/mti6-proxy-research2928-security.mjs
 * Detail: docs/RESEARCH2928-SECURITY-2026-12-29.md
 * Skipped: HIBP email/account search (paid key), ShadowWhisperer
 * categories other than Scam/Malware (break legitimate services),
 * Ransomware.live (non-commercial, attacker claims, catalog-only). */

export const RESEARCH2928_SECURITY_STATE = 'CONFIGURED_UNTESTED' as const;
export const RESEARCH2928_SECURITY_CAN_EXECUTE = false as const;
export const RESEARCH2928_SECURITY_AUTHORITY = 'ALERT_ONLY_NEVER_SOLE_BLOCK' as const;

export interface Research2928SecurityLeg {
  action: string; provider: string; upstream: string;
  auth: 'KEYLESS'; attribution: string; licence: string;
  fallback: string; state: typeof RESEARCH2928_SECURITY_STATE;
  probeOwed: string; truth: string;
}
const L = (l: Omit<Research2928SecurityLeg, 'auth' | 'state'>): Research2928SecurityLeg =>
  ({ ...l, auth: 'KEYLESS', state: RESEARCH2928_SECURITY_STATE });

export const RESEARCH2928_SECURITY_LEGS: Research2928SecurityLeg[] = [
  L({ action: 'carpathian.threats', provider: 'Carpathian Threat Feeds',
    upstream: 'https://api.carpathian.ai/public/threat-intel/{blocklist.txt|paths.csv}',
    attribution: 'Carpathian (https://carpathian.ai/threat-intelligence)',
    licence: 'CC BY 4.0; credit Carpathian with a link to the threat-intelligence page',
    fallback: 'NO_DATA threat rows; no substitute list invented',
    probeOwed: 'Dated Deploy Preview probe (kind ip, limit 1; then kind path, limit 1)',
    truth: 'Hourly rebuilt IP + probed-path lists, worst first, bounded sample returned. Single-provider sensor, IPs reassigned — alert-only, never sole block authority' }),
  L({ action: 'scamblocklist.check', provider: 'Scam Blocklist (DurableNapkin)',
    upstream: 'https://raw.githubusercontent.com/durablenapkin/scamblocklist/master/hosts.txt',
    attribution: 'Scam Blocklist by DurableNapkin (github.com/durablenapkin/scamblocklist)',
    licence: 'MIT',
    fallback: 'NO_DATA verdict; absence from this list is never shown as safe',
    probeOwed: 'Dated Deploy Preview probe (one known-listed + one unlisted domain)',
    truth: 'Nightly HOSTS list read server-side under a size cap; only the one-domain verdict returns. Single maintainer, warn-tier only' }),
  L({ action: 'shadowwhisperer.check', provider: 'ShadowWhisperer BlockLists',
    upstream: 'https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/{Scam|Malware}',
    attribution: 'ShadowWhisperer BlockLists (github.com/ShadowWhisperer/BlockLists)',
    licence: 'Unlicense (Scam and Malware lists only)',
    fallback: 'NO_DATA verdict; absence from this list is never shown as safe',
    probeOwed: 'Dated Deploy Preview probe (scam + malware, one domain each)',
    truth: 'ONLY Scam/Malware categories wired; Ads/Tracking/Risk/Junk etc. deliberately not offered because they break legitimate services. Warn-tier only' }),
  L({ action: 'epss.score', provider: 'FIRST EPSS',
    upstream: 'https://api.first.org/data/v1/epss?cve={CVE,…}',
    attribution: 'FIRST EPSS (first.org/epss); scores by Empirical Security',
    licence: 'Public EPSS data via FIRST API; verify display terms before republishing scores',
    fallback: 'NO_DATA score; pair with CISA KEV catalog, never invent a probability',
    probeOwed: 'Dated Deploy Preview probe (CVE-2021-44228)',
    truth: 'Daily 30-day exploitation PROBABILITY + percentile, max 10 CVEs/call. Probability is not proof of exploitation; unscored CVE absent, never 0' }),
  L({ action: 'osv.query', provider: 'OSV.dev',
    upstream: 'https://api.osv.dev/v1/query (POST name/ecosystem/version)',
    attribution: 'OSV.dev (Google / OpenSSF OSV schema); advisories keep source licences',
    licence: 'Aggregated source licences; fair-use API, no key, no documented rate limit',
    fallback: 'NO_DATA advisories; never shown as proof a package is safe',
    probeOwed: 'Dated Deploy Preview probe (one known-vulnerable npm version)',
    truth: 'Bounded advisory rows with fixed versions; details/range dump dropped. Clean package returns no vulns key upstream = NO_DATA here' }),
  L({ action: 'hibp.breaches', provider: 'Have I Been Pwned (breach catalogue)',
    upstream: 'https://haveibeenpwned.com/api/v3/breaches[?domain=…]',
    attribution: 'Have I Been Pwned (haveibeenpwned.com)',
    licence: 'Catalogue keyless; verify display terms before republishing',
    fallback: 'NO_DATA breach rows; never shown as proof a domain was never breached',
    probeOwed: 'Dated Deploy Preview probe (domain filter, limit 1)',
    truth: 'Catalogue metadata only, bounded slice. Email/account search is paid-keyed and NOT wired; no email is ever sent' }),
  L({ action: 'hibp.range', provider: 'Have I Been Pwned (Pwned Passwords)',
    upstream: 'https://api.pwnedpasswords.com/range/{5-char SHA-1 prefix}',
    attribution: 'Have I Been Pwned Pwned Passwords (haveibeenpwned.com)',
    licence: 'Free k-anonymity range API, no key; verify display terms before republishing',
    fallback: 'NO_DATA suffixes; password reuse decision stays with the owner',
    probeOwed: 'Dated Deploy Preview probe (one prefix; confirm padding rows count 0)',
    truth: 'k-anonymity: ONLY a 5-char SHA-1 prefix is accepted; full password/hash rejected before upstream. Suffix match is local; Add-Padding fixed on' }),
];

export const RESEARCH2928_SECURITY_SKIPPED = [
  { provider: 'HIBP email/account search', reason: 'Paid API key service; catalogue + password range are the keyless parts. No email is ever sent.' },
  { provider: 'ShadowWhisperer other categories', reason: 'Ads/Tracking/Risk/Junk/Free/Marketing etc. break legitimate services; only Scam + Malware wired.' },
  { provider: 'Ransomware.live API v2', reason: 'Non-commercial attribution, no raw republication, entries are attacker claims often unconfirmed — internal/catalog only, not wired.' },
  { provider: 'kraloveckey threat-intelligence-feeds index', reason: 'Meta-index of 300+ feeds; discovery only, each source vetted individually before any lane.' },
] as const;

/* ---- Dated warnings catalog, source window Dec 27-29 2026 ----
 * Research-queue findings, DISCOVERED not independently
 * re-verified here. status UNKNOWN stays UNKNOWN — never
 * marked resolved on a conflicting claim. Action text is
 * owner-facing; nothing here executes, blocks, or trades. */
export type Research2928WarningSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type Research2928WarningStatus =
  'ACTIVE' | 'SCHEDULED' | 'ENDED' | 'UNKNOWN' | 'AVOID' | 'DUE';
export interface Research2928Warning {
  id: string; title: string; category: string;
  severity: Research2928WarningSeverity;
  status: Research2928WarningStatus;
  dated: string; sourceWindow: string;
  deadline: string | null; detail: string; action: string;
}
const W = (w: Research2928Warning): Research2928Warning => w;

export const RESEARCH2928_WARNINGS: Research2928Warning[] = [
  W({ id: 'cashtab-compromise', title: 'Cashtab (eCash) web wallet compromised',
    category: 'wallet-compromise', severity: 'CRITICAL', status: 'ACTIVE',
    dated: '2026-12-27', sourceWindow: '2026-12-27..2026-12-28', deadline: null,
    detail: 'Malicious cashtab.com served Dec 27 ~15:35-20:15 UTC; seed phrases of anyone who opened it then may be exposed. Site offline, XECX redemptions paused, app/extension preliminarily unaffected.',
    action: 'Only if opened then: treat seed as stolen, move funds via app/extension to a brand-new wallet, never reuse. Avoid cashtab.com and recovery DMs until a clean build is verified.' }),
  W({ id: 'turbos-wind-down', title: 'Turbos Finance (Sui) wind-down',
    category: 'wind-down', severity: 'HIGH', status: 'SCHEDULED',
    dated: '2026-12-28', sourceWindow: '2026-12-27..2026-12-28', deadline: '2027-02-26',
    detail: 'Deposits/swaps/issuance disabled; withdrawal interface only until Feb 26 2027.',
    action: 'Withdraw anything held there well before Feb 26 2027; do not deposit.' }),
  W({ id: 'hpp-sunset', title: 'HPP Mainnet sunset, moves to Base',
    category: 'wind-down', severity: 'HIGH', status: 'SCHEDULED',
    dated: '2026-12-28', sourceWindow: '2026-12-27..2026-12-28', deadline: '2027-02-28',
    detail: 'Sunset Feb 28 2027 14:59 UTC; bridge deposits stop Feb 1, withdrawals should start by Feb 19.',
    action: 'Start any HPP withdrawal by Feb 19 2027; do not bridge in after Feb 1.' }),
  W({ id: 'rise-status-unknown', title: 'RISE/RISEx withdrawals and bridges paused — status UNKNOWN',
    category: 'status-unknown', severity: 'HIGH', status: 'UNKNOWN',
    dated: '2026-12-27', sourceWindow: '2026-12-27..2026-12-28', deadline: null,
    detail: 'Paused Dec 26-27, cause unconfirmed; a Dec 28 "normal" claim conflicts with the pause reports.',
    action: 'Do not deposit or bridge until an official all-clear is verified; status stays UNKNOWN, not resolved.' }),
  W({ id: 'bitmart-liquidation', title: 'BitMart liquidation notice, withdrawals suspended',
    category: 'exchange-risk', severity: 'HIGH', status: 'ACTIVE',
    dated: '2026-12-27', sourceWindow: '2026-12-27..2026-12-28', deadline: null,
    detail: 'Unauthorized-transfer wallets identified, founder accused of withholding keys, no claims process yet; report Jan 6, hearing Jan 20 2027.',
    action: 'Do not deposit. Keep records of any balance; use only official channels for any future claims process.' }),
  W({ id: 'mining-trojan-fake-nvidia', title: 'Mining Trojan with fake Nvidia certificate',
    category: 'malware', severity: 'CRITICAL', status: 'ACTIVE',
    dated: '2026-12-28', sourceWindow: '2026-12-27..2026-12-28', deadline: null,
    detail: 'China CVERC warning: Windows Trojan runs 7 miners for 30+ coins, steals Claude Code/Cursor/Telegram/Discord and 18-browser credentials, throttles on GPU temperature to hide.',
    action: 'Official downloads only. No wallet or exchange logins in a browser on any mining machine.' }),
  W({ id: 'rotterdam-cams-end', title: 'Port of Rotterdam public webcams end Dec 31 2026',
    category: 'service-end', severity: 'LOW', status: 'SCHEDULED',
    dated: '2026-12-28', sourceWindow: '2026-12-27..2026-12-28', deadline: '2026-12-31',
    detail: 'Public webcams end Dec 31 2026 on espionage advice; 26 Dutch traffic cameras also offline.',
    action: 'Do not build on Dutch public livestreams; expect those feeds to go dark.' }),
  W({ id: 'inception-mercury-ended', title: 'Inception Labs Mercury API ended Dec 28 2026',
    category: 'service-end', severity: 'MEDIUM', status: 'ENDED',
    dated: '2026-12-28', sourceWindow: '2026-12-27..2026-12-28', deadline: '2026-12-28',
    detail: 'Mercury API ended Dec 28; data inaccessible after the cutoff.',
    action: 'Remove any Mercury dependency; do not plan new work on it.' }),
  W({ id: 'deep-hbit-liquidated', title: 'DEEP + HBIT ETFs liquidated Dec 28 2026',
    category: 'liquidation', severity: 'MEDIUM', status: 'ENDED',
    dated: '2026-12-28', sourceWindow: '2026-12-27..2026-12-29', deadline: '2026-12-28',
    detail: 'Both ETFs liquidated Dec 28 (announced earlier); holdings convert to cash proceeds per fund terms.',
    action: 'Expect cash proceeds, not shares; do not try to buy either ticker.' }),
  W({ id: 'ftc-charity-impersonation', title: 'FTC alert: charity impersonation on crowdfunding sites',
    category: 'fraud-alert', severity: 'HIGH', status: 'ACTIVE',
    dated: '2026-12-28', sourceWindow: '2026-12-27..2026-12-28', deadline: null,
    detail: 'FTC Dec 28 alert on fake charity pages impersonating real charities on crowdfunding sites.',
    action: 'Verify via the charity own site before giving; never pay by crypto, gift card, or wire on request.' }),
  W({ id: 'gate-nft-discontinued', title: 'Gate NFT discontinued Dec 28 2026',
    category: 'nft-closure', severity: 'MEDIUM', status: 'ENDED',
    dated: '2026-12-28', sourceWindow: '2026-12-28..2026-12-29', deadline: null,
    detail: 'Issuance/marketplace/fractional/mint/deposit disabled; held NFTs viewable and withdrawable via My Assets.',
    action: 'Withdraw held NFTs via My Assets; ignore Gate NFT recovery impersonators.' }),
  W({ id: 'kabila-shutdown', title: 'Kabila (Hedera NFT) indefinite shutdown',
    category: 'nft-closure', severity: 'HIGH', status: 'SCHEDULED',
    dated: '2026-12-24', sourceWindow: '2026-12-28..2026-12-29', deadline: '2027-01-10',
    detail: 'Announced Dec 24 after a Dec 15 incident; migrate assets and revoke allowances before Jan 10 2027.',
    action: 'Migrate anything held and revoke allowances before Jan 10 2027; ignore recovery impersonators.' }),
  W({ id: 'brasil-bitcoin-hack', title: 'Brasil Bitcoin suspected hot-wallet hack — no deposits',
    category: 'exchange-risk', severity: 'CRITICAL', status: 'ACTIVE',
    dated: '2026-12-29', sourceWindow: '2026-12-28..2026-12-29', deadline: null,
    detail: 'Suspected hack Dec 29, ~$5.2M counted, unconfirmed by the exchange at check; deposits reportedly swept.',
    action: 'AVOID deposits until an official all-clear is verified.' }),
  W({ id: 'save-solend-exploit', title: 'Save (ex-Solend) exploit Dec 28 2026',
    category: 'exploit', severity: 'HIGH', status: 'ACTIVE',
    dated: '2026-12-28', sourceWindow: '2026-12-28..2026-12-29', deadline: null,
    detail: 'Exploit ~$10k; deposits and borrowing paused.',
    action: 'Do not deposit or borrow there until the pause is officially lifted and explained.' }),
  W({ id: 'swerve-swusd-exploit', title: 'Swerve swUSD attacked Dec 29 2026',
    category: 'exploit', severity: 'HIGH', status: 'ACTIVE',
    dated: '2026-12-29', sourceWindow: '2026-12-28..2026-12-29', deadline: null,
    detail: 'Attack ~$301k, pool near-unbacked, protocol cannot pause.',
    action: 'Do not add liquidity or hold swUSD expecting full backing.' }),
  W({ id: 'fake-bitget-pypi', title: 'Fake Bitget Wallet PyPI packages steal keys',
    category: 'malware', severity: 'CRITICAL', status: 'ACTIVE',
    dated: '2026-12-28', sourceWindow: '2026-12-28..2026-12-29', deadline: null,
    detail: 'bitget-wallet-skill/cli/mcp/skill-cli packages exfiltrate keys; quarantined after the Dec 28 warning.',
    action: 'Never install Bitget tools from PyPI; treat any installed copy as a key compromise.' }),
  W({ id: 'google-docs-fake-update', title: 'Google Docs fake-update phishing steals wallets and keys',
    category: 'phishing', severity: 'CRITICAL', status: 'ACTIVE',
    dated: '2026-12-29', sourceWindow: '2026-12-28..2026-12-29', deadline: null,
    detail: 'GoPlus Dec 29: genuine Docs links carry fake fix prompts that run malware stealing wallet/passwords/cookies/API keys.',
    action: 'Never run commands or install fixes prompted by a document, even a real Google Docs link.' }),
  W({ id: 'cisa-kev-2026-12-28', title: 'CISA KEV v2026.12.28 — three entries due Dec 31',
    category: 'vuln-due', severity: 'HIGH', status: 'DUE',
    dated: '2026-12-28', sourceWindow: '2026-12-28..2026-12-29', deadline: '2026-12-31',
    detail: 'KEV v2026.12.28 (1,870 entries) adds SonicWall SMA1000 CVE-2026-152654, Movable Type CVE-2026-139968, Rocket TE Web CVE-2026-155261, all due Dec 31.',
    action: 'Act only if you use SonicWall SMA1000, Movable Type, or Rocket TE Web: patch by Dec 31. Pair EPSS probability with KEV known-exploited status.' }),
  W({ id: 'citrix-breach', title: 'Citrix Endpoint Management cloud breach disclosed Dec 28',
    category: 'breach', severity: 'HIGH', status: 'ACTIVE',
    dated: '2026-12-28', sourceWindow: '2026-12-28..2026-12-29', deadline: null,
    detail: 'Credentials/tokens/certificates/keys may have been copied from the Citrix cloud service.',
    action: 'Only if a phone is Citrix-managed: expect re-enrollment via official channels, never via emailed links.' }),
  W({ id: 'perceptron-avoid', title: 'Perceptron.cloud / $PCT — AVOID, seed-phrase import prompt',
    category: 'avoid', severity: 'CRITICAL', status: 'AVOID',
    dated: '2026-12-29', sourceWindow: '2026-12-28..2026-12-29', deadline: null,
    detail: 'Prompts importing a seed phrase — absolute blocker; levels 1-2 earn 0%.',
    action: 'Never enter a seed phrase there or anywhere; do not join or pay.' }),
  W({ id: 'strikebit-unlicensed', title: 'StrikeBit unlicensed prop firm — no payment',
    category: 'avoid', severity: 'HIGH', status: 'AVOID',
    dated: '2026-12-28', sourceWindow: '2026-12-28..2026-12-29', deadline: null,
    detail: 'Launched Dec 28, simulated $5k-200k prop accounts, explicitly unlicensed (BVI), evaluation-fee model.',
    action: 'AVOID any payment; simulated balances are not earnings.' }),
];

/* Counts derived in code; categories/severities/statuses are
 * separate tallies, never summed into one blended number. */
export function research2928WarningCounts(
  warnings: Research2928Warning[] = RESEARCH2928_WARNINGS,
): { total: number; byCategory: Record<string, number>;
     bySeverity: Record<string, number>; byStatus: Record<string, number> } {
  const tally = (key: 'category' | 'severity' | 'status') => {
    const out: Record<string, number> = {};
    for (const w of warnings) out[w[key]] = (out[w[key]] ?? 0) + 1;
    return out;
  };
  return { total: warnings.length, byCategory: tally('category'),
    bySeverity: tally('severity'), byStatus: tally('status') };
}

export function research2928SecurityProblems(
  legs: Research2928SecurityLeg[] = RESEARCH2928_SECURITY_LEGS,
  warnings: Research2928Warning[] = RESEARCH2928_WARNINGS,
): string[] {
  const problems: string[] = []; const seen = new Set<string>();
  for (const l of legs) {
    if (seen.has(l.action)) problems.push(`duplicate ${l.action}`);
    seen.add(l.action);
    if (l.state !== 'CONFIGURED_UNTESTED') problems.push(`${l.action} state promoted`);
    if (!l.probeOwed || !l.licence || !l.attribution || !l.fallback)
      problems.push(`${l.action} missing probe/licence/attribution/fallback`);
    if (/deepseek/i.test(l.action + l.provider)) problems.push('deepseek excluded');
  }
  if (legs.length !== 7) problems.push(`expected 7 legs, got ${legs.length}`);
  const ids = new Set<string>();
  for (const w of warnings) {
    if (ids.has(w.id)) problems.push(`duplicate warning ${w.id}`);
    ids.add(w.id);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(w.dated)) problems.push(`${w.id} undated`);
    if (!w.sourceWindow || !w.action || !w.detail) problems.push(`${w.id} missing window/action/detail`);
    if (w.deadline !== null && !/^\d{4}-\d{2}-\d{2}$/.test(w.deadline))
      problems.push(`${w.id} bad deadline`);
  }
  if (!warnings.some((w) => w.status === 'UNKNOWN')) problems.push('no UNKNOWN-status warning kept honest');
  if (RESEARCH2928_SECURITY_CAN_EXECUTE !== false) problems.push('CAN_EXECUTE promoted');
  return problems;
}

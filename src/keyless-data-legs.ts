/* Easy keyless data legs (owner Dec 25 21:26 EST + research queue
 * Dec 25). Tap-to-fetch only, source+date labelled, NO_DATA honest.
 * Treasury Fiscal Data (official, EOD), Frankfurter/ECB forex
 * (daily reference), CISA KEV (official exploited-vuln catalog),
 * MetaMask eth-phishing-detect (public blocklist, ~5MB tap-only).
 * LanovaCrypto token safety: endpoint terms unverified in-app yet —
 * catalogued seam, NO_DATA until probed, never sole gate. */
export interface LegResult { title: string; lines: string[]; source: string }
const j = async (url: string): Promise<unknown> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
};
export async function fetchTreasuryRates(): Promise<LegResult> {
  const d = await j('https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates?sort=-record_date&page[size]=8') as
    { data?: { record_date: string; security_desc: string; avg_interest_rate_amt: string }[] };
  const lines = (d.data ?? []).map((r) => `${r.security_desc}: ${r.avg_interest_rate_amt}% avg (${r.record_date})`);
  return { title: '🏛️ US Treasury average interest rates', lines: lines.length ? lines : ['NO_DATA'],
    source: 'Treasury Fiscal Data keyless official · monthly EOD, not live quotes' };
}
export async function fetchForex(): Promise<LegResult> {
  const d = await j('https://api.frankfurter.dev/v1/latest?base=USD') as
    { date?: string; rates?: Record<string, number> };
  const pick = ['EUR','GBP','JPY','CAD','AUD','CHF','CNY','MXN'];
  const lines = pick.filter((k) => d.rates?.[k]).map((k) => `USD→${k} ${d.rates![k]}`);
  return { title: '💱 Forex reference rates', lines: lines.length ? lines : ['NO_DATA'],
    source: `Frankfurter/ECB keyless daily reference ${d.date ?? ''} · not tradable quotes` };
}
export async function fetchCisaKev(): Promise<LegResult> {
  const d = await j('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json') as
    { count?: number; dateReleased?: string; vulnerabilities?: { cveID: string; vendorProject: string; product: string; dateAdded: string }[] };
  const latest = [...(d.vulnerabilities ?? [])].sort((a, b) => b.dateAdded.localeCompare(a.dateAdded)).slice(0, 5)
    .map((v) => `${v.cveID} · ${v.vendorProject} ${v.product} · added ${v.dateAdded}`);
  return { title: `🛡️ CISA Known Exploited Vulnerabilities (${d.count ?? 'NO_DATA'})`,
    lines: latest.length ? latest : ['NO_DATA'],
    source: `CISA KEV keyless official · released ${d.dateReleased ?? 'UNKNOWN'}` };
}
export async function checkPhishingDomain(domain: string): Promise<LegResult> {
  const d = domain.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
  if (!d) return { title: '🎣 Phishing check', lines: ['Enter a domain first'], source: 'MetaMask eth-phishing-detect' };
  const cfg = await j('https://raw.githubusercontent.com/MetaMask/eth-phishing-detect/master/src/config.json') as
    { blacklist?: string[]; whitelist?: string[] };
  const hit = (cfg.blacklist ?? []).includes(d);
  const white = (cfg.whitelist ?? []).includes(d);
  return { title: '🎣 Phishing check',
    lines: [hit ? `🚨 ${d} IS on the MetaMask phishing blocklist — do not connect a wallet`
      : white ? `✅ ${d} is whitelisted by MetaMask` : `⚠️ ${d} not on blocklist — reactive list, absence is not proof of safety`],
    source: 'MetaMask eth-phishing-detect keyless public list · one signal, never sole gate' };
}
export const KEYLESS_LEG_NOTES = [
  'LanovaCrypto token safety: DISCOVERED seam, endpoint terms unverified — NO_DATA until probed, one signal among 3+, attribution required.',
  'ScamSniffer database: DISCOVERED, GPL, 7-day delay — catalogued, not wired until licence-checked.',
  'ECB SDMX EXR: authoritative cross-check, CORS unconfirmed — Frankfurter daily wired instead.',
];

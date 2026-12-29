/* MTI6 research Dec 28-29 lane C (2026-12-29): keyless security
 * feeds — Carpathian threat IP/path lists, Scam Blocklist,
 * ShadowWhisperer Scam/Malware, FIRST EPSS, OSV.dev, HIBP
 * breaches + Pwned Passwords range.
 *
 * ALERT-ONLY: a list hit is a warning signal for the owner,
 * never sole block authority and never an automatic block,
 * trade, or account action. Execution DISABLED. No key,
 * account, signup, email search, or password is ever sent:
 * hibp.range accepts ONLY a 5-char SHA-1 prefix (k-anonymity)
 * and rejects full passwords/hashes before any upstream call.
 * One upstream call per action, fixed HTTPS hosts, allowlisted
 * parameters. 429/402 hard stop, no retry, no fallback hop.
 * Absent = null never 0; reported 0 stays 0. Bounded samples:
 * whole small list files are read server-side (capped) and
 * only a bounded slice / single-domain verdict is returned.
 * CONFIGURED_UNTESTED until dated Deploy Preview probe. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const RESEARCH2928_SECURITY_ACTIONS = [
  "carpathian.threats", "scamblocklist.check", "shadowwhisperer.check",
  "epss.score", "osv.query", "hibp.breaches", "hibp.range",
];
const UA = "MTI6-GTADWIY-COCKPIT/1.0 (owner gateway; contact via app)";
const MAX_TEXT_BYTES = 3_000_000;
const str = (v, max = 300) => typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
const num = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") { const n = Number(v); return Number.isFinite(n) ? n : null; }
  return null;
};
const bool = (v) => typeof v === "boolean" ? v : null;
const limitOf = (v, d, max) => v === undefined ? d : Number.isInteger(v) && v >= 1 && v <= max ? v : null;
const strList = (v, max = 12) => Array.isArray(v)
  ? v.filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim().slice(0, 200)).slice(0, max) : [];
const done = (source, provider, fields) => envelope(true, source,
  { provider, connection: "CONFIGURED_UNTESTED", execution: "DISABLED",
    authority: "ALERT_ONLY_NEVER_SOLE_BLOCK", ...fields }, null, 200);
const bad = (s, m) => fail("INVALID_REQUEST", m, 400, s);
const shape = (s) => fail("UPSTREAM_ERROR", `${s} shape mismatch; NO_DATA.`, 502, s);
const DOMAIN_RE = /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const domainOf = (v) => {
  const d = typeof v === "string" ? v.trim().toLowerCase().replace(/\.$/, "") : null;
  return d && DOMAIN_RE.test(d) ? d : null;
};

async function call(source, url, fetchImpl, { method = "GET", body = null, text = false, headers = {} } = {}) {
  const f = fetchImpl || fetch; let res;
  try {
    res = await f(url, { method,
      headers: { "User-Agent": UA, Accept: text ? "text/plain" : "application/json", ...headers },
      ...(body === null ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  } catch { return { error: fail("UPSTREAM_ERROR", `${source} unreachable/timeout; NO_DATA, never invented, no retry.`, 502, source) }; }
  if (res.status === 429) return { error: fail("RATE_LIMITED", `${source} rate limited (HTTP 429); hard stop, no retry, no fallback hop.`, 429, source) };
  if (res.status === 402) return { error: fail("QUOTA", `${source} quota/payment required; hard stop, no retry.`, 402, source) };
  if (res.status === 404) return { error: fail("NOT_FOUND", `${source} found nothing for that request; NO_DATA.`, 404, source) };
  if (!res.ok) return { error: fail("UPSTREAM_ERROR", `${source} answered HTTP ${res.status}; NO_DATA.`, 502, source) };
  try {
    if (text) {
      const t = await res.text();
      if (typeof t !== "string" || t.length > MAX_TEXT_BYTES)
        return { error: fail("UPSTREAM_ERROR", `${source} list exceeded bounded size cap; NO_DATA, list not partially trusted.`, 502, source) };
      return { text: t };
    }
    return { data: await res.json() };
  } catch { return { error: fail("UPSTREAM_ERROR", `${source} returned an unreadable body; NO_DATA.`, 502, source) }; }
}

/* Carpathian (carpathian.ai/threat-intelligence, verified
 * 2026-12-29): hourly IP blocklist + probed-path list at fixed
 * URLs under api.carpathian.ai/public/threat-intel/, CC BY 4.0
 * with credit + link, no key/account. Single-provider sensor
 * (traffic aimed at Carpathian only); IPs get reassigned, so
 * alert-only. kind=ip reads blocklist.txt (plain IPs, header
 * comments skipped); kind=path reads paths.csv (first CSV
 * column, header/non-path rows skipped defensively). */
async function carpathian(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["kind", "limit"]))) return bad("carpathian", "kind/limit only.");
  const kind = payload.kind === undefined ? "ip" : str(payload.kind, 10);
  const limit = limitOf(payload.limit, 20, 50);
  if (!["ip", "path"].includes(kind) || limit === null)
    return bad("carpathian", "kind ip|path, limit 1-50.");
  const file = kind === "ip" ? "blocklist.txt" : "paths.csv";
  const r = await call("carpathian", `https://api.carpathian.ai/public/threat-intel/${file}`, fetchImpl, { text: true });
  if (r.error) return r.error;
  const rows = [];
  for (const line of r.text.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    if (kind === "ip") {
      const ip = t.split(/[\s,]/)[0];
      if (/^(\d{1,3}\.){3}\d{1,3}$/.test(ip) || /^[0-9a-fA-F:]{3,45}$/.test(ip) && ip.includes(":")) rows.push(ip);
    } else {
      const p = t.split(",")[0].replace(/^"|"$/g, "").trim();
      if (p.startsWith("/") && p.length <= 300 && !/[\0-\x1f]/.test(p)) rows.push(p);
    }
  }
  if (!rows.length) return shape("Carpathian threat feed");
  return done("carpathian", "Carpathian Threat Feeds", {
    state: "RESULTS", kind, reportedTotal: rows.length,
    count: Math.min(limit, rows.length), rows: rows.slice(0, limit),
    cadence: "HOURLY_REBUILT_FIXED_URL",
    attribution: "Carpathian (https://carpathian.ai/threat-intelligence)",
    licence: "CC BY 4.0; credit Carpathian with a link to the threat-intelligence page",
    note: "Worst offenders first per provider. Single-provider sensor: only traffic aimed at Carpathian infrastructure, IPs can be reassigned — alert-only, never sole block authority, keep an allow rule for known-good services." });
}

/* Domain-list check shared by the two GitHub lists. The whole
 * list file is read server-side under the size cap; only the
 * verdict for the one queried domain is returned, never the
 * list. Exact host match, plus the registrable parent of a
 * subdomain is reported separately so www./store. variants
 * in a list do not silently widen or narrow the verdict. */
function listVerdict(text, domain, parseLine) {
  const listed = new Set();
  for (const line of text.split(/\r?\n/)) {
    const d = parseLine(line);
    if (d) listed.add(d);
  }
  const parts = domain.split(".");
  const parent = parts.length > 2 ? parts.slice(1).join(".") : null;
  return { listedTotal: listed.size,
    exactListed: listed.has(domain),
    parentListed: parent ? listed.has(parent) : null,
    wwwListed: listed.has(`www.${domain}`) };
}

/* Scam Blocklist by DurableNapkin (github.com/durablenapkin/
 * scamblocklist, verified 2026-12-29): MIT, nightly HOSTS file
 * at raw.githubusercontent.com/.../master/hosts.txt
 * (0.0.0.0 domain lines; www./store. variants included).
 * Single maintainer — warn-tier, never hard-block alone. */
async function scamBlocklist(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["domain"]))) return bad("scamblocklist", "domain only.");
  const domain = domainOf(payload.domain);
  if (!domain) return bad("scamblocklist", "domain like example.com (no scheme, path, or port).");
  const r = await call("scamblocklist",
    "https://raw.githubusercontent.com/durablenapkin/scamblocklist/master/hosts.txt", fetchImpl, { text: true });
  if (r.error) return r.error;
  const v = listVerdict(r.text, domain, (line) => {
    const m = line.trim().match(/^0\.0\.0\.0\s+([a-z0-9.-]+)$/i);
    return m ? domainOf(m[1]) : null;
  });
  if (!v.listedTotal) return shape("Scam Blocklist");
  return done("scamblocklist", "Scam Blocklist (DurableNapkin)", {
    state: "RESULTS", domain, ...v,
    verdict: v.exactListed || v.wwwListed ? "LISTED_WARN" : v.parentListed ? "PARENT_LISTED_WARN" : "NOT_LISTED",
    attribution: "Scam Blocklist by DurableNapkin (github.com/durablenapkin/scamblocklist)",
    licence: "MIT",
    note: "Nightly single-maintainer list; NOT_LISTED means absent from this list only, never proof a site is safe. Warn-tier only, never sole block authority." });
}

/* ShadowWhisperer BlockLists (github.com/ShadowWhisperer/
 * BlockLists, verified 2026-12-29): Unlicense. ONLY the Scam
 * and Malware categories are wired — the repo's other lists
 * (Ads/Tracking/Risk/Junk/etc.) break legitimate services and
 * are deliberately not offered. Lists/Scam + Lists/Malware
 * are plain-domain files with # header/comment lines. */
async function shadowWhisperer(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["domain", "category"]))) return bad("shadowwhisperer", "domain/category only.");
  const domain = domainOf(payload.domain);
  const category = payload.category === undefined ? "scam" : str(payload.category, 10);
  if (!domain || !["scam", "malware"].includes(category))
    return bad("shadowwhisperer", "domain like example.com, category scam|malware only (other categories not wired).");
  const file = category === "scam" ? "Scam" : "Malware";
  const r = await call("shadowwhisperer",
    `https://raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/${file}`, fetchImpl, { text: true });
  if (r.error) return r.error;
  const v = listVerdict(r.text, domain, (line) => {
    const t = line.split("#")[0].trim().toLowerCase();
    return t ? domainOf(t.split(/\s+/)[0]) : null;
  });
  if (!v.listedTotal) return shape("ShadowWhisperer BlockLists");
  return done("shadowwhisperer", "ShadowWhisperer BlockLists", {
    state: "RESULTS", domain, category, ...v,
    verdict: v.exactListed || v.wwwListed ? "LISTED_WARN" : v.parentListed ? "PARENT_LISTED_WARN" : "NOT_LISTED",
    attribution: "ShadowWhisperer BlockLists (github.com/ShadowWhisperer/BlockLists)",
    licence: "Unlicense (Scam and Malware lists only; no other category wired)",
    note: "Community-maintained list; NOT_LISTED means absent from this category list only, never proof a site is safe. Warn-tier only, never sole block authority." });
}

/* FIRST EPSS (api.first.org/data/v1/epss, verified 2026-12-29):
 * daily 0-1 probability a CVE is exploited in the wild within
 * 30 days + percentile; values arrive as strings. Probability
 * is NOT proof of exploitation — pair with CISA KEV. Bounded
 * to 10 CVEs per call; unscored CVE = absent row, never 0. */
async function epss(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["cve", "cves", "date"]))) return bad("epss", "cve/cves/date only.");
  const raw = payload.cves !== undefined ? payload.cves
    : payload.cve !== undefined ? [payload.cve] : null;
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 10)
    return bad("epss", "cve or cves[1-10].");
  const cves = raw.map((c) => typeof c === "string" ? c.trim().toUpperCase() : null);
  if (cves.some((c) => !c || !/^CVE-\d{4}-\d{4,}$/.test(c)))
    return bad("epss", "CVE ids like CVE-2021-44228.");
  const date = payload.date === undefined ? null : str(payload.date, 10);
  if (payload.date !== undefined && (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)))
    return bad("epss", "date YYYY-MM-DD.");
  const p = new URLSearchParams({ cve: cves.join(",") });
  if (date) p.set("date", date);
  const r = await call("epss", `https://api.first.org/data/v1/epss?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.data)) return shape("FIRST EPSS");
  const rows = r.data.data.filter(isPlainObject).slice(0, 10).map((x) => ({
    cve: str(x.cve, 40), epss: num(x.epss), percentile: num(x.percentile),
    date: str(x.date, 20) }));
  const scored = new Set(rows.map((x) => x.cve));
  return done("epss", "FIRST EPSS", {
    state: rows.length ? "RESULTS" : "NO_DATA", requested: cves,
    unscored: cves.filter((c) => !scored.has(c)),
    count: rows.length, rows,
    attribution: "FIRST EPSS (first.org/epss); scores by Empirical Security",
    licence: "Public EPSS data via FIRST API; verify display terms before republishing scores",
    note: "EPSS is a 30-day exploitation PROBABILITY, not proof a CVE is exploited and not a severity score. Pair with CISA KEV (known exploited) before acting. Unscored CVE is absent, never 0." });
}

/* OSV.dev (api.osv.dev/v1/query, verified 2026-12-29): POST
 * {version, package:{name, ecosystem}}; clean package returns
 * {} with no vulns key. Bounded rows; details text and the
 * full affected-range dump are dropped, fixed versions kept.
 * No documented rate limit — guard far below fair use anyway. */
const OSV_ECOSYSTEMS = ["npm", "PyPI", "crates.io", "Go", "Maven", "NuGet",
  "Packagist", "RubyGems", "Hex", "Pub", "Conan", "CRAN"];
async function osv(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["name", "ecosystem", "version", "limit"])))
    return bad("osv", "name/ecosystem/version/limit only.");
  const name = str(payload.name, 200), version = str(payload.version, 100);
  const ecosystem = str(payload.ecosystem, 30), limit = limitOf(payload.limit, 20, 50);
  if (!name || !/^[@A-Za-z0-9][@A-Za-z0-9._/-]*$/.test(name) || !version
      || /[\0-\x1f]/.test(version) || !OSV_ECOSYSTEMS.includes(ecosystem) || limit === null)
    return bad("osv", `name, version, ecosystem one of ${OSV_ECOSYSTEMS.join("|")}, limit 1-50.`);
  const r = await call("osv", "https://api.osv.dev/v1/query", fetchImpl,
    { method: "POST", body: { version, package: { name, ecosystem } },
      headers: { "Content-Type": "application/json" } });
  if (r.error) return r.error;
  if (!isPlainObject(r.data)) return shape("OSV.dev");
  const vulns = Array.isArray(r.data.vulns) ? r.data.vulns.filter(isPlainObject) : [];
  const rows = vulns.slice(0, limit).map((v) => {
    const fixed = [];
    for (const a of Array.isArray(v.affected) ? v.affected : []) {
      for (const range of isPlainObject(a) && Array.isArray(a.ranges) ? a.ranges : []) {
        for (const e of isPlainObject(range) && Array.isArray(range.events) ? range.events : []) {
          if (isPlainObject(e) && str(e.fixed, 100) && fixed.length < 5) fixed.push(str(e.fixed, 100));
        }
      }
    }
    const refs = (Array.isArray(v.references) ? v.references : [])
      .filter(isPlainObject).map((x) => str(x.url, 500))
      .filter((u) => u && u.startsWith("https://")).slice(0, 3);
    return { id: str(v.id, 80), summary: str(v.summary, 400),
      aliases: strList(v.aliases, 8),
      severity: str(isPlainObject(v.database_specific) ? v.database_specific.severity : null, 40),
      published: str(v.published, 40), modified: str(v.modified, 40),
      fixedVersions: fixed, references: refs };
  });
  return done("osv", "OSV.dev", {
    state: rows.length ? "RESULTS" : "NO_DATA", name, ecosystem, version,
    reportedTotal: vulns.length, count: rows.length, rows,
    nextPageToken: str(r.data.next_page_token, 500),
    attribution: "OSV.dev (Google / OpenSSF OSV schema); advisories keep their source licences",
    licence: "OSV data aggregated from source databases under their licences; fair-use API, no key",
    note: "NO_DATA means OSV returned no advisory for this exact name/ecosystem/version — not proof the package is safe. Version matching is upstream fuzzy; absent severity/fixed version = null, never invented." });
}

/* HIBP breaches (haveibeenpwned.com/api/v3/breaches, verified
 * 2026-12-29): breach catalogue needs no key (email/account
 * search is paid and NOT wired); descriptive User-Agent
 * required. Optional domain filter is upstream ?domain=.
 * Description HTML dropped; bounded slice of the catalogue. */
async function hibpBreaches(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["domain", "limit"]))) return bad("hibp-breaches", "domain/limit only.");
  const limit = limitOf(payload.limit, 20, 50);
  const domain = payload.domain === undefined ? null : domainOf(payload.domain);
  if (limit === null || (payload.domain !== undefined && !domain))
    return bad("hibp-breaches", "domain like example.com, limit 1-50. Email search is not wired.");
  const url = "https://haveibeenpwned.com/api/v3/breaches"
    + (domain ? `?domain=${encodeURIComponent(domain)}` : "");
  const r = await call("hibp-breaches", url, fetchImpl);
  if (r.error) return r.error;
  if (!Array.isArray(r.data)) return shape("HIBP breaches");
  const rows = r.data.filter(isPlainObject).slice(0, limit).map((x) => ({
    name: str(x.Name, 120), title: str(x.Title, 200), domain: str(x.Domain, 200),
    breachDate: str(x.BreachDate, 20), addedDate: str(x.AddedDate, 40),
    pwnCount: num(x.PwnCount), dataClasses: strList(x.DataClasses, 20),
    isVerified: bool(x.IsVerified), isSpamList: bool(x.IsSpamList),
    isSensitive: bool(x.IsSensitive) }));
  return done("hibp-breaches", "Have I Been Pwned (breach catalogue)", {
    state: rows.length ? "RESULTS" : "NO_DATA", domain,
    reportedTotal: r.data.length, count: rows.length, rows,
    attribution: "Have I Been Pwned (haveibeenpwned.com)",
    licence: "Breach catalogue keyless; verify display terms before republishing; account/email search is a paid keyed service, not wired",
    note: "Catalogue metadata only — no email address is ever sent or checked here. Absent pwnCount/flags = null, never 0/false. NO_DATA for a domain means no catalogued breach for it, not proof it was never breached." });
}

/* HIBP Pwned Passwords range (api.pwnedpasswords.com/range/,
 * verified 2026-12-29): k-anonymity. ONLY the first 5 hex
 * chars of a SHA-1 hash may arrive; a full password, full
 * hash, or any other field is rejected BEFORE upstream. The
 * suffix list returns to the caller for local comparison;
 * Add-Padding fixed on so response size leaks less. */
async function hibpRange(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["prefix"])))
    return bad("hibp-range", "prefix only — never send a password or full hash.");
  const prefix = typeof payload.prefix === "string" ? payload.prefix.trim().toUpperCase() : null;
  if (!prefix || !/^[0-9A-F]{5}$/.test(prefix))
    return bad("hibp-range", "prefix must be exactly the first 5 hex chars of a SHA-1 hash; full passwords/hashes are rejected.");
  const r = await call("hibp-range", `https://api.pwnedpasswords.com/range/${prefix}`,
    fetchImpl, { text: true, headers: { "Add-Padding": "true" } });
  if (r.error) return r.error;
  const rows = [];
  for (const line of r.text.split(/\r?\n/)) {
    const m = line.trim().match(/^([0-9A-Fa-f]{35}):(\d+)$/);
    if (m && rows.length < 2000) rows.push({ suffix: m[1].toUpperCase(), count: Number(m[2]) });
  }
  if (!rows.length) return shape("HIBP Pwned Passwords range");
  return done("hibp-range", "Have I Been Pwned (Pwned Passwords)", {
    state: "RESULTS", prefix, count: rows.length, rows,
    attribution: "Have I Been Pwned Pwned Passwords (haveibeenpwned.com)",
    licence: "Free k-anonymity range API, no key; verify display terms before republishing",
    note: "Compare your remaining 35 hash chars LOCALLY against these suffixes; a match with count>0 means that password appeared in breaches — never reuse it. Count 0 rows are Add-Padding decoys. The full password/hash never leaves the caller; only this 5-char prefix was sent." });
}

export async function handleResearch2928SecurityLeg(action, payload, fetchImpl) {
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "carpathian.threats": return carpathian(p, fetchImpl);
    case "scamblocklist.check": return scamBlocklist(p, fetchImpl);
    case "shadowwhisperer.check": return shadowWhisperer(p, fetchImpl);
    case "epss.score": return epss(p, fetchImpl);
    case "osv.query": return osv(p, fetchImpl);
    case "hibp.breaches": return hibpBreaches(p, fetchImpl);
    case "hibp.range": return hibpRange(p, fetchImpl);
    default: return null;
  }
}
export function research2928SecurityCanExecute() { return false; }

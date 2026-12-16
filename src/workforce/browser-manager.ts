/**
 * Browser Manager — Stage 0 ONLY (MAP-BROWSER-MANAGER.md §5).
 * Governed read-only `browser.fetch`. Browser automation is
 * currently MISSING. Do NOT build Stage 1 (supervised
 * navigation) or Stage 2 (form filling, sign-in, submissions) —
 * each needs its own separate authorization, never inherited
 * from Stage 0. No provider is picked. No vault is built
 * (credential vault is MISSING and is a prerequisite for Stage 2
 * — do not build one in this workstream).
 *
 * Stage 0 is ONE new gateway action — `browser.fetch` — that
 * server-side fetches a single owner-approved URL and returns a
 * capped excerpt, exactly on the web-harvest honesty model: raw,
 * unverified, never canonical, never a price or a fact. It never
 * clicks, never fills forms, never signs in, never posts, never
 * purchases, never changes state anywhere. No session, no cookie
 * jar, no login, no DOM driving, no JS execution in the fetched
 * page.
 *
 * Closed allowlist, seeded with just the MTI6 GitHub repo
 * (2 entries): (1) github.com — this repo only, development
 * branch context only (main refused); (2)
 * raw.githubusercontent.com — same repo, same branch rule.
 * Everything else refused. Allowlist is versioned data with
 * change history; every fetch records the allowlist version it
 * was checked against. Additions are governance decisions by
 * Daniel only.
 *
 * SSRF guard (binding, server-side in the gateway): validate
 * against allowlist before resolving; refuse anything resolving
 * to a private/internal address (incl. DNS rebinding); refuse
 * redirects leaving the allowlist (refusal, not follow); refuse
 * non-HTTP(S) schemes.
 *
 * 7-step governed read gate, frozen order, binding (not
 * advisory): (1) Actor, (2) Permission (READ for Browser
 * Automation), (3) Mission binding, (4) Allowlist + SSRF guard,
 * (5) Scope, (6) Rate/quota, (7) Provenance and return.
 * Refusal codes: REFUSED_NO_ACTOR, REFUSED_NO_PERMISSION,
 * REFUSED_NO_MISSION, REFUSED_OFF_ALLOWLIST /
 * REFUSED_SSRF_GUARD, REFUSED_OUT_OF_SCOPE, REFUSED_QUOTA /
 * DEFERRED_QUOTA, REFUSED_SECRET_SHAPED, REFUSED_NOT_STAGE_0.
 * A refusal is a first-class recorded outcome — never a silent
 * skip, never "no data".
 *
 * Tool Router: `browser-fetch` class READ_ONLY/NAVIGATIONAL,
 * registered disabled-first and now enabled in SHADOW / OBSERVE
 * only by Daniel's ruling (2026-12-08 08:34 EST), following the
 * F2 Matrix revision permitting Stage 0 governed read-only
 * browser.fetch under this gate, seed allowlist only.
 * NAVIGATE/CLICK/TYPE, sign-in, forms, and submissions remain
 * refused outright. Shadow means the gate evaluates fully and
 * records WOULD_ALLOW / WOULD_DENY verdicts, but execution is
 * withheld: no fetch plan is issued and no live fetch runs.
 * Leaving shadow for live fetch needs a separate Daniel ruling.
 *
 * Ledger + Audit: every fetch (allowed, denied, deferred,
 * failed) is a Work Ledger entry (browser subtask IS a Work
 * Item, kind SUBTASK under its mission) AND a hash-chained
 * Audit Trail entry with the call envelope + BROWSER_FETCH audit
 * action. Successful reads must be logged — Stage 0 requires
 * the F3 archive tier or runs shadow/observe only until it
 * lands. Daniel enabled shadow/observe 2026-12-08: the gate
 * records every WOULD_ALLOW / WOULD_DENY verdict and no live
 * fetch runs.
 */
import { SECRET_PATTERN } from '../secret-pattern';
import type {
  AuditPort,
  CallEnvelope,
  PermissionPort,
  Provenance,
  WorkLedgerPort,
} from './ports';

export const BROWSER_FETCH_REPO = 'jaybeee709-droid/MTI6-GTADWIY-COCKPIT';
export const BROWSER_FETCH_ALLOWED_BRANCH = 'development';

/** The closed allowlist, seed version 1 — the whole seed list.
 *  Two entries. Everything else is refused at Stage 0 until
 *  Daniel approves an addition. */
export interface AllowlistEntry {
  id: number;
  host: string;
  pathRule: string;
  why: string;
}

export interface AllowlistVersion {
  version: number;
  entries: AllowlistEntry[];
  changeHistory: { version: number; at: number; change: string; approvedBy: string }[];
}

export const BROWSER_FETCH_ALLOWLIST_SEED: AllowlistVersion = {
  version: 1,
  entries: [
    {
      id: 1,
      host: 'github.com',
      pathRule: `/${BROWSER_FETCH_REPO} only, development branch context only (main refused)`,
      why: 'The existing bot-browser allowlist already permits exactly this (src/bot-browser.ts); main is refused there and is refused here. This is the repo the workforce builds.',
    },
    {
      id: 2,
      host: 'raw.githubusercontent.com',
      pathRule: `/${BROWSER_FETCH_REPO}/development/ only (same repo, same branch rule)`,
      why: 'The fetchable form of entry 1. Same restriction: this repo, development only.',
    },
  ],
  changeHistory: [
    {
      version: 1,
      at: 0,
      change: 'Seed allowlist — 2 GitHub entries only.',
      approvedBy: 'seed (Stage 0 build; additions are governance decisions by Daniel only)',
    },
  ],
};

/** Never on the allowlist, at any stage, without a separate
 *  Daniel ruling: internal/private URLs, localhost/loopback,
 *  link-local/RFC-1918, cloud metadata endpoints, URLs carrying
 *  credentials, webhook/callback endpoints, hosts whose terms
 *  forbid automated fetching. */
export const ALLOWLIST_NEVER_WITHOUT_RULING = [
  'internal/private URLs',
  'localhost / loopback',
  'link-local and RFC-1918 addresses',
  'cloud metadata endpoints',
  'URLs carrying credentials in the URL itself',
  'webhook / callback endpoints',
  'hosts whose terms forbid automated fetching',
] as const;

/** Response cap — web-harvest shape (1,500 chars/record). The
 *  exact cap value is a build detail Daniel confirms at review. */
export const BROWSER_FETCH_RESPONSE_CAP_CHARS = 1500;

/** Rate limits — RULED by Daniel, 2026-12-08, accepting the
 *  proposed numbers from the Browser Manager activation review
 *  §5. Counters are caller-supplied ESTIMATES until Resource
 *  State measures them server-side: governance shape, not
 *  enforcement proof, and never presented as measured. */
export const BROWSER_FETCH_RATE_LIMITS = {
  status: 'RULED — Daniel, 2026-12-08 (activation review §5 numbers accepted)',
  perMissionPerHour: 20,
  perActorPerDay: 100,
  perHostPerHour: 60,
  responseCapChars: BROWSER_FETCH_RESPONSE_CAP_CHARS,
  perFetchRecordCap: 200,
  retry: 'No silent retry. A failed fetch is recorded as failed with its reason. A retry is a new fetch request through the gate.',
  counterBasis: 'ESTIMATE — caller-supplied counters, not measured (Resource State dormant)',
} as const;

/** The only two class states Stage 0 can be in. There is no
 *  LIVE state in this module: shadow/observe records verdicts
 *  and withholds execution, and leaving shadow needs a separate
 *  Daniel ruling plus its own build. */
export type BrowserFetchClassMode = 'DISABLED' | 'SHADOW_OBSERVE';

export interface BrowserFetchGrant {
  approvedBy: 'owner';
  scope: string;
  reason: string;
  channel: string;
  approvedAt: number;
}

/** Daniel's Stage 0 shadow/observe grant (2026-12-08 08:34 EST,
 *  his own chat turn, tapping "Enable Stage 0 shadow/observe").
 *  Scope is shadow only: governed read-only browser.fetch shape,
 *  seed allowlist, verdicts recorded, execution withheld. */
export const BROWSER_FETCH_SHADOW_GRANT: BrowserFetchGrant = {
  approvedBy: 'owner',
  scope: 'Stage 0 shadow/observe only — governed read-only browser.fetch, seed allowlist, WOULD_ALLOW/WOULD_DENY verdicts recorded, no live fetch execution',
  reason: 'Activation-review sequence step 4: gateway hardened, F2 Matrix revised, rate limits ruled, then Stage 0 shadow/observe enabled.',
  channel: 'chat',
  approvedAt: Date.UTC(2026, 11, 8, 13, 34),
};

/** Tool Router registration — `browser-fetch`, class
 *  READ_ONLY/NAVIGATIONAL. Registered disabled-first; now
 *  SHADOW / OBSERVE under Daniel's grant above. Shadow is not
 *  availability for live fetch: execution stays withheld. */
export const BROWSER_FETCH_TOOL_CLASS = {
  className: 'browser-fetch',
  permissionClass: 'READ_ONLY / NAVIGATIONAL',
  status: 'SHADOW / OBSERVE',
  grant: BROWSER_FETCH_SHADOW_GRANT,
  note: 'Enabled in shadow/observe only by Daniel (2026-12-08 08:34 EST). The gate evaluates the Stage 0 read shape and records WOULD_ALLOW / WOULD_DENY; no fetch plan is issued and no live fetch runs. NAVIGATE/CLICK/TYPE, sign-in, forms, and submissions remain refused outright.',
} as const;

/** Runtime class state. Starts in SHADOW_OBSERVE under the
 *  recorded grant; disableBrowserFetchClass() is the rollback
 *  to DISABLED. In-memory only — the ruling itself is the
 *  grant record above / Ledger approval; this state is the
 *  runtime's reading of it for this session, never the ruling. */
let browserFetchMode: BrowserFetchClassMode = 'SHADOW_OBSERVE';
let browserFetchGrant: BrowserFetchGrant | null = { ...BROWSER_FETCH_SHADOW_GRANT };

export function getBrowserFetchClassState(): {
  mode: BrowserFetchClassMode;
  status: 'DISABLED / UNAVAILABLE' | 'SHADOW / OBSERVE';
  grant: BrowserFetchGrant | null;
  execution: 'WITHHELD_SHADOW' | 'REFUSED_DISABLED';
} {
  return browserFetchMode === 'SHADOW_OBSERVE'
    ? { mode: browserFetchMode, status: 'SHADOW / OBSERVE', grant: browserFetchGrant ? { ...browserFetchGrant } : null, execution: 'WITHHELD_SHADOW' }
    : { mode: browserFetchMode, status: 'DISABLED / UNAVAILABLE', grant: null, execution: 'REFUSED_DISABLED' };
}

export function isBrowserFetchShadowEnabled(): boolean {
  return browserFetchMode === 'SHADOW_OBSERVE';
}

/** Stage 1/2 vocabulary does not exist in this module. There is
 *  no NAVIGATE, CLICK, TYPE, session, cookie jar, or vault here.
 *  This list is asserted by the test suite. */
export const STAGE_1_2_ABSENT = ['NAVIGATE', 'CLICK', 'TYPE', 'SESSION', 'COOKIE_JAR', 'VAULT', 'SIGN_IN', 'SUBMIT_FORM'] as const;

export type BrowserFetchRefusalCode =
  | 'REFUSED_NO_ACTOR'
  | 'REFUSED_NO_PERMISSION'
  | 'REFUSED_NO_MISSION'
  | 'REFUSED_OFF_ALLOWLIST'
  | 'REFUSED_SSRF_GUARD'
  | 'REFUSED_OUT_OF_SCOPE'
  | 'REFUSED_QUOTA'
  | 'DEFERRED_QUOTA'
  | 'REFUSED_SECRET_SHAPED'
  | 'REFUSED_NOT_STAGE_0';

/* ------------------------------------------------------------------ */
/* Allowlist + SSRF guard (client-side shape; the binding guard is   */
/* server-side in the gateway — netlify/functions/mti6-proxy-        */
/* browser.mjs — a caller-side check is not a guard).                */
/* ------------------------------------------------------------------ */

export interface UrlCheck {
  ok: boolean;
  code: BrowserFetchRefusalCode | null;
  reason: string;
  /** Path only — query strings are never recorded (they could
   *  carry a token). */
  page: string;
  allowlistVersion: number;
}

/** Literal private/loopback/link-local detection for the
 *  client-side shape. The gateway re-checks after DNS
 *  resolution (DNS rebinding protection) — this function cannot
 *  resolve DNS, so it refuses literal private addresses and
 *  leaves resolved-private refusal to the gateway. */
export function isPrivateLiteralHost(hostname: string): boolean {
  if (typeof hostname !== 'string' || hostname.length === 0) return true;
  // Trailing-dot FQDNs resolve identically; strip before matching
  // so "metadata.google.internal." cannot slip the literal guard.
  // An IPv6 zone id (fe80::1%25eth0) names a local interface:
  // strip it before matching so the link-local check still fires.
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/%.*$/, '').replace(/\.$/, '');
  if (h === 'localhost' || h.endsWith('.localhost')) return true;
  if (h === 'metadata.google.internal') return true;
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64/10
    if (a === 0) return true;
  }
  if (h === '::1' || h === '::') return true;
  if (/^fe[89ab][0-9a-f]:/.test(h)) return true; // link-local fe80::/10
  if (/^f[cd][0-9a-f]{2}:/.test(h)) return true; // unique-local fc00::/7 (fd12:: etc.)
  // IPv4-mapped IPv6, dotted or hex form (::ffff:127.0.0.1,
  // ::ffff:7f00:1): judge by the embedded IPv4 address.
  const mappedDotted = /^::ffff:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/.exec(h);
  if (mappedDotted) return isPrivateLiteralHost(mappedDotted[1]);
  const mappedHex = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(h);
  if (mappedHex) {
    const hi = parseInt(mappedHex[1], 16);
    const lo = parseInt(mappedHex[2], 16);
    return isPrivateLiteralHost(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
  }
  // NAT64 well-known prefix 64:ff9b::/96 embeds an IPv4 address;
  // judge by the embedded address (64:ff9b::a9fe:a9fe is the cloud
  // metadata address in NAT64 clothing).
  const nat64 = /^64:ff9b::([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(h);
  if (nat64) {
    const hi = parseInt(nat64[1], 16);
    const lo = parseInt(nat64[2], 16);
    return isPrivateLiteralHost(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
  }
  if (h.startsWith('64:ff9b:')) return true; // other NAT64 forms: not trusted literally
  return false;
}


/** Wave6: secret-shape test that also sees through percent-
 *  encoding. `ghp%5fAAAA…` is the same credential as `ghp_AAAA…`
 *  once any downstream decoder runs, but the raw SECRET_PATTERN
 *  misses it, so it was recorded verbatim (proposal, page,
 *  objective, excerpt) and passed the allowlist. Decode bounded
 *  (3 passes, malformed sequences left as-is) for the TEST only;
 *  the decoded form is never recorded or returned. */
export function containsSecretShape(value: string): boolean {
  let current = value;
  for (let pass = 0; pass < 3; pass += 1) {
    if (SECRET_PATTERN.test(current)) return true;
    let decoded: string;
    try {
      decoded = decodeURIComponent(current);
    } catch {
      decoded = current.replace(/%([0-9a-f]{2})/gi, (m, hex) =>
        String.fromCharCode(parseInt(hex, 16)));
    }
    if (decoded === current) return false;
    current = decoded;
  }
  return SECRET_PATTERN.test(current);
}

/** Record-safe form of a free-text field that lands verbatim in
 *  Ledger/audit/decision records: secret-shaped (incl. encoded)
 *  content records as a fixed marker, never the value. */
// NOTE (Wave6+9 union): this local recordSafeText is the encoded-
// aware form and intentionally shadows the raw-only helper of the
// same name in ../secret-pattern — every record site in this module
// (incl. Wave9's) resolves to this stricter test.
export function recordSafeText(value: string): string {
  return containsSecretShape(value) ? '(unrecorded)' : value;
}

/** The only form of a proposed URL that may be recorded
 *  (proposal, Ledger title, audit target/envelope, decision
 *  record). Query strings and fragments are dropped — they can
 *  carry tokens — and any userinfo is replaced by a fixed
 *  marker so the credential refusal still triggers on re-check
 *  without the credential itself ever being stored. Unparseable
 *  input records as '(unrecorded)', never echoed raw. The gate
 *  still checks the original input; this governs records only. */
export function sanitizeBrowserFetchUrlForRecord(rawUrl: string): string {
  if (typeof rawUrl !== 'string' || rawUrl.length > 2048) return '(unrecorded)';
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return '(unrecorded)';
  }
  if (url.username || url.password) {
    url.username = 'credentials-refused';
    url.password = '';
  }
  url.search = '';
  url.hash = '';
  // Wave5: a secret-shaped host or path segment (token pasted
  // into the path, credential-shaped subdomain) is never
  // recorded either — query/fragment stripping alone left the
  // path as a recording channel. '(unrecorded)' still refuses
  // on re-check, so the verdict is preserved without the value.
  if (containsSecretShape(url.hostname) || containsSecretShape(url.pathname)) {
    return '(unrecorded)';
  }
  return url.href;
}

/** Wave8: the only form of caller-supplied free text (question,
 *  instruction, actor/mission id, permission reason, grant scope)
 *  that may land in a Ledger/Audit/decision record. Secret-shaped
 *  text records as a fixed marker, never verbatim — Wave5 closed
 *  the URL/question channels; this closes the remaining record
 *  fields a forged or careless caller controls. */
export function recordSafeBrowserText(value: string | null | undefined): string {
  if (value === null || value === undefined) return '(unrecorded)';
  // Wave6 union: encoded secrets (ghp%5f…) mask too, not just raw.
  return containsSecretShape(value) ? '(unrecorded)' : value;
}

/** Check a URL against the closed allowlist (seed version).
 *  Existence-neutral: a refusal does not reveal whether the URL
 *  exists, what it contains, or whether a different URL would
 *  pass. */
export function checkBrowserFetchUrl(
  rawUrl: string,
  allowlist: AllowlistVersion = BROWSER_FETCH_ALLOWLIST_SEED,
): UrlCheck {
  const version =
    allowlist && typeof allowlist.version === 'number' && Number.isFinite(allowlist.version)
      ? allowlist.version
      : BROWSER_FETCH_ALLOWLIST_SEED.version;
  const refuse = (code: BrowserFetchRefusalCode, reason: string): UrlCheck => ({
    ok: false,
    code,
    reason,
    // Never echo raw input: an unparseable "URL" could carry a
    // query token or credentials, and page lands in audit/Ledger
    // records. Parsed URLs override this with pathname only.
    page: '(unrecorded)',
    allowlistVersion: version,
  });
  if (typeof rawUrl !== 'string' || rawUrl.trim().length === 0 || rawUrl.length > 2048) {
    return refuse('REFUSED_OFF_ALLOWLIST', 'Not a valid URL.');
  }
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return refuse('REFUSED_OFF_ALLOWLIST', 'Not a valid URL.');
  }
  // Wave6: a secret-shaped (incl. percent-encoded) host/path is
  // never recorded — credential/http/port/private refusals
  // previously recorded the pathname verbatim in `page`, so a
  // secret-shaped path leaked into the preview/audit record on
  // exactly the URLs refused for carrying credentials. Those
  // refusals keep their codes; only the recorded page is masked.
  // An otherwise-clean-shaped secret URL refuses below as
  // REFUSED_SECRET_SHAPED.
  const secretShaped = containsSecretShape(url.hostname) || containsSecretShape(url.pathname);
  const page = secretShaped ? '(unrecorded)' : url.pathname.slice(0, 200) || '/';
  if (url.protocol !== 'https:') {
    return { ...refuse('REFUSED_SSRF_GUARD', 'Non-HTTP(S) schemes are refused.'), page };
  }
  // URLs carrying credentials are refused, never fetched.
  if (url.username || url.password) {
    return { ...refuse('REFUSED_SSRF_GUARD', 'URLs carrying credentials are refused.'), page };
  }
  // Non-default port: hostname alone would let github.com:8443
  // pass the allowlist while addressing a different origin.
  // (URL normalises an explicit :443 away, so url.port is ''
  // for the real HTTPS origin.)
  if (url.port !== '') {
    return { ...refuse('REFUSED_SSRF_GUARD', 'Non-default ports are refused.'), page };
  }
  if (isPrivateLiteralHost(url.hostname)) {
    return { ...refuse('REFUSED_SSRF_GUARD', 'Private/internal addresses are refused (SSRF guard).'), page };
  }
  if (secretShaped) {
    return refuse('REFUSED_SECRET_SHAPED', 'Secret-shaped URL content is refused and never recorded.');
  }
  // Wave5: encoded path separators (%2f, %5c, and double-encoded
  // %252f/%255c/%252e) are path confusion: the prefix check sees
  // one segment, a decoding fetcher sees traversal out of the
  // development scope (raw .../development/..%2fmain passed the
  // prefix before this). Refused, never decoded-and-trusted.
  if (/%(?:2f|5c|252f|255c|252e)/i.test(url.pathname)) {
    return { ...refuse('REFUSED_SSRF_GUARD', 'Encoded path separators are refused (path-confusion guard).'), page };
  }
  // Wave8: dot segments carrying ;-parameters (..;/, .;/) survive
  // URL normalisation but some servers strip the parameter and
  // traverse. Refused, never trusted to stay literal.
  if (url.pathname.split('/').some((seg) => ['.', '..'].includes(seg.split(';')[0]))) {
    return { ...refuse('REFUSED_SSRF_GUARD', 'Dot-segment path parameters are refused (path-confusion guard).'), page };
  }
  // Wave12: ;-parameters on ANY segment (not only dot segments)
  // are path confusion — some servers strip them before routing,
  // so the checked path may not be the served path. Refused.
  if (url.pathname.includes(';')) {
    return { ...refuse('REFUSED_SSRF_GUARD', 'Path parameters are refused (path-confusion guard).'), page };
  }
  // Wave12: a range/compare segment naming any ref other than
  // development (development...main, main..development) names
  // main just as directly as /tree/main. Refused whole.
  if (url.pathname.split('/').some((seg) =>
    seg.includes('...') || seg.includes('..'))) {
    return { ...refuse('REFUSED_OFF_ALLOWLIST', 'Ref ranges are outside the scope — development only. No main, no production.'), page };
  }
  if (url.hostname === 'github.com') {
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const repoPath = `/${BROWSER_FETCH_REPO}`;
    if (path !== repoPath && !path.startsWith(`${repoPath}/`)) {
      return { ...refuse('REFUSED_OFF_ALLOWLIST', 'github.com — this repo only.'), page };
    }
    // Branch guard: any /tree/<branch>, /blob/<branch>,
    // /commits/<branch>, /raw/<branch>, /blame/<branch> segment
    // that is not "development"
    // refuses the page — main included.
    const segments = path.split('/').filter(Boolean);
    // Wave9: every GitHub path shape that names a branch in the
    // segment after the verb — tree/blob/commits were covered;
    // raw/blame/edit/find/new/upload/delete/compare and
    // archive/refs/heads/<branch> named main just as directly.
    const branchIdx = segments.findIndex((s) =>
      ['tree', 'blob', 'commits', 'raw', 'blame', 'edit', 'find', 'new', 'upload', 'delete', 'compare'].includes(s));
    const archiveIdx = segments.findIndex(
      (s, i) => s === 'archive' && segments[i + 1] === 'refs' && segments[i + 2] === 'heads',
    );
    // Wave12: archive/refs/tags/<tag> is a release snapshot, not
    // the development branch — outside Stage 0 scope.
    const tagIdx = segments.findIndex(
      (seg, i) => seg === 'archive' && segments[i + 1] === 'refs' && segments[i + 2] === 'tags',
    );
    if (tagIdx >= 0) {
      return { ...refuse('REFUSED_OFF_ALLOWLIST', 'Tag archives are outside the scope — development only.'), page };
    }
    /* Wave31: archive/<ref>.zip (no refs/heads) names main/a tag
     * just as directly and previously passed; the ONLY archive
     * shape in scope is archive/refs/heads/development.(zip|tar.gz).
     * commit/<sha> and releases/<tag> name no branch at all — a
     * main commit / release snapshot is not development context. */
    const archiveAnyIdx = segments.findIndex((seg) => seg === 'archive');
    if (archiveAnyIdx >= 0) {
      const shapeOk = archiveIdx === archiveAnyIdx &&
        (segments[archiveAnyIdx + 3] === `${BROWSER_FETCH_ALLOWED_BRANCH}.zip` ||
         segments[archiveAnyIdx + 3] === `${BROWSER_FETCH_ALLOWED_BRANCH}.tar.gz`) &&
        segments.length === archiveAnyIdx + 4;
      if (!shapeOk) {
        return { ...refuse('REFUSED_OFF_ALLOWLIST', 'Archive shape is outside the scope — development only. No main, no production.'), page };
      }
    }
    if (segments.some((seg) => seg === 'commit' || seg === 'releases')) {
      return { ...refuse('REFUSED_OFF_ALLOWLIST', 'Commit/release shapes name no branch — outside the scope, development only.'), page };
    }
    if (branchIdx >= 0) {
      const branch = segments[branchIdx + 1] ?? '';
      if (branch !== BROWSER_FETCH_ALLOWED_BRANCH) {
        // Wave5: never echo the branch segment — reasons are
        // recorded verbatim in audit/Ledger, and a branch-shaped
        // segment can carry arbitrary (credential-shaped) text.
        return { ...refuse('REFUSED_OFF_ALLOWLIST', 'Branch is outside the scope — development only. No main, no production.'), page };
      }
    }
    return { ok: true, code: null, reason: 'In allowlist (github.com, this repo, development context).', page, allowlistVersion: version };
  }
  if (url.hostname === 'raw.githubusercontent.com') {
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const prefix = `/${BROWSER_FETCH_REPO}/development/`;
    if (!path.startsWith(prefix) && path !== prefix.replace(/\/$/, '')) {
      return { ...refuse('REFUSED_OFF_ALLOWLIST', 'raw.githubusercontent.com — same repo, development branch only.'), page };
    }
    return { ok: true, code: null, reason: 'In allowlist (raw.githubusercontent.com, this repo, development).', page, allowlistVersion: version };
  }
  // Wave5: never echo the host — a subdomain can carry a token,
  // and reasons are recorded verbatim (see branch note above).
  return { ...refuse('REFUSED_OFF_ALLOWLIST', 'Host is not on the closed Stage 0 allowlist.'), page };
}

/* ------------------------------------------------------------------ */
/* 7-step governed read gate, frozen order, binding.                   */
/* ------------------------------------------------------------------ */

export interface BrowserFetchGateInput {
  /** Step 1 — Actor. Bound to the F1 token/session that
   *  authorised the request once F1 sessions exist; until then
   *  the honest self-asserted state, flagged as such. */
  actor: { kind: string; id: string; verifiedIdentity: boolean };
  /** Step 3 — Mission binding: approved mission + Ledger workId
   *  naming the fetch. */
  missionWorkId: string | null;
  missionApproved: boolean;
  missionNamesThisFetch: boolean;
  url: string;
  /** Step 5 — five-part scope. */
  scope: {
    actor: string;
    toolSet: string[];
    accessKinds: string[];
    missionBinding: string | null;
    notBefore: number | null;
    notAfter: number | null;
    revoked: boolean;
  } | null;
  /** Step 6 — rate/quota counters (recorded estimates until
   *  Resource State measures them). */
  counters: { missionFetchesThisHour: number; actorFetchesToday: number; hostFetchesThisHour: number };
  /** Step 7 — the question the fetch must answer. */
  question: string;
}

export interface BrowserFetchGateResult {
  /** Execution permission. Always false in shadow/observe and
   *  while disabled — a WOULD_ALLOW verdict never authorizes a
   *  caller to fetch. */
  allowed: boolean;
  /** Shadow verdict: what the gate WOULD do if live fetch were
   *  separately authorized. Recorded either way. */
  verdict: 'WOULD_ALLOW' | 'WOULD_DENY';
  /** True only when every gate step passed (verdict
   *  WOULD_ALLOW). Still not execution permission. */
  gatePassed: boolean;
  mode: BrowserFetchClassMode;
  execution: 'WITHHELD_SHADOW' | 'REFUSED_DISABLED' | 'REFUSED';
  refusalCode: BrowserFetchRefusalCode | null;
  stepFailed: number | null;
  reason: string;
  /** The allowlist version the decision was checked against. */
  allowlistVersion: number;
  /** Every decision is recorded — the caller writes the Ledger
   *  + Audit entries from this result. */
  decisionRecord: {
    step: number;
    stepName: string;
    inputs: Record<string, unknown>;
    allowlistVersion: number;
  };
}

const GATE_STEP_NAMES = [
  'Actor',
  'Permission',
  'Mission binding',
  'Allowlist + SSRF guard',
  'Scope',
  'Rate/quota',
  'Provenance and return',
] as const;

/** Run the 7-step gate in frozen order. Binding, not advisory:
 *  a DENIED blocks the fetch. Every decision is recorded by the
 *  caller (Ledger + Audit). Until F1 sessions exist, step 1
 *  records the honest self-asserted state — never treated as
 *  verified identity. */
export function runBrowserFetchGate(
  input: BrowserFetchGateInput,
  permission: PermissionPort,
): BrowserFetchGateResult {
  const allowlistVersion = BROWSER_FETCH_ALLOWLIST_SEED.version;
  // Wave9 malformed-input fail-closed: a gate that throws on a
  // malformed shape, or reads NaN counters / NaN scope bounds as
  // "under quota / not expired", records a WOULD_ALLOW it never
  // earned. Normalize defensively; every malformed part refuses
  // at its own step below.
  const safeInput: BrowserFetchGateInput =
    input && typeof input === 'object'
      ? input
      : {
          actor: { kind: '', id: '', verifiedIdentity: false },
          missionWorkId: null,
          missionApproved: false,
          missionNamesThisFetch: false,
          url: '',
          scope: null,
          counters: { missionFetchesThisHour: NaN, actorFetchesToday: NaN, hostFetchesThisHour: NaN },
          question: '',
        };
  input = safeInput;
  const actorId = typeof input.actor?.id === 'string' ? input.actor.id : '';
  // Wave5: decision records never carry a secret-shaped actor id.
  // Wave9: nor a secret-shaped mission id, and counters are
  // snapshotted as plain finite numbers (or null) for the record.
  const recordActor = recordSafeText(actorId);
  const recordMission =
    typeof input.missionWorkId === 'string' ? recordSafeText(input.missionWorkId) : null;
  const recordCounters = {
    missionFetchesThisHour: Number.isFinite(input.counters?.missionFetchesThisHour) ? input.counters.missionFetchesThisHour : null,
    actorFetchesToday: Number.isFinite(input.counters?.actorFetchesToday) ? input.counters.actorFetchesToday : null,
    hostFetchesThisHour: Number.isFinite(input.counters?.hostFetchesThisHour) ? input.counters.hostFetchesThisHour : null,
  };
  const refuse = (
    step: number,
    code: BrowserFetchRefusalCode,
    reason: string,
  ): BrowserFetchGateResult => ({
    allowed: false,
    verdict: 'WOULD_DENY',
    gatePassed: false,
    mode: browserFetchMode,
    execution: browserFetchMode === 'SHADOW_OBSERVE' ? 'REFUSED' : 'REFUSED_DISABLED',
    refusalCode: code,
    stepFailed: step,
    reason,
    allowlistVersion,
    decisionRecord: {
      step,
      stepName: GATE_STEP_NAMES[step - 1],
      inputs: { actor: recordActor, url: sanitizeBrowserFetchUrlForRecord(input.url), missionWorkId: recordMission, counters: recordCounters, counterBasis: BROWSER_FETCH_RATE_LIMITS.counterBasis },
      allowlistVersion,
    },
  });

  // Step 1 — Actor.
  if (
    !input.actor ||
    typeof input.actor.kind !== 'string' ||
    input.actor.kind.trim().length === 0 ||
    typeof input.actor.verifiedIdentity !== 'boolean' ||
    !actorId.trim()
  ) {
    return refuse(1, 'REFUSED_NO_ACTOR', 'No actor — a fetch with no actor is not a fetch; it is an ungoverned read.');
  }
  // Wave8: actor kind is exact — only owner/star are Stage 0 gate
  // actors. An unknown kind must not be coerced and waved through
  // by a permissive permission port.
  if (input.actor.kind !== 'owner' && input.actor.kind !== 'star') {
    return refuse(1, 'REFUSED_NO_ACTOR', 'Actor kind is not a Stage 0 gate actor (owner/star) — refused.');
  }
  // Wave9: a secret-shaped actor id refuses outright (Wave6
  // union: percent-encoded shapes count too).
  if (containsSecretShape(actorId)) {
    return refuse(1, 'REFUSED_SECRET_SHAPED', 'Secret-shaped actor id is refused and never recorded.');
  }
  if (!input.actor.verifiedIdentity) {
    // Until F1 sessions exist, the gate records the honest state
    // (self-asserted actor, flagged as such) and does not treat
    // it as verified identity. The fetch may proceed only under
    // the governed path — and Stage 0 is not enabled (step 2).
  }

  // Step 2 — Permission (READ for Browser Automation). The
  // class runs SHADOW / OBSERVE under Daniel's grant: the gate
  // evaluates fully and records the verdict, execution withheld.
  // Rolled back to DISABLED, it refuses here. The class check
  // is binding: even a permission ALLOW does not lift DISABLED,
  // and a shadow WOULD_ALLOW does not authorize execution.
  if (!isBrowserFetchShadowEnabled()) {
    return refuse(
      2,
      'REFUSED_NO_PERMISSION',
      'No permission — the browser-fetch class is DISABLED / UNAVAILABLE (rolled back from shadow/observe). Re-enabling shadow requires Daniel\'s owner approval.',
    );
  }
  let decision: { verdict?: unknown; reason?: unknown } | null = null;
  try {
    decision = permission.decide({
      actor: { kind: input.actor.kind === 'owner' ? 'owner' : input.actor.kind === 'star' ? 'star' : 'unknown', id: actorId },
      verb: 'READ',
      domain: 'Browser Automation',
      scopeRef: typeof input.missionWorkId === 'string' ? input.missionWorkId : null,
      levelRequired: 'READ',
    });
  } catch {
    decision = null;
  }
  if (!decision || decision.verdict !== 'ALLOW') {
    // The permission reason is recorded verbatim: a secret-shaped
    // or non-string reason is replaced, never echoed.
    const detail =
      typeof decision?.reason === 'string' && !containsSecretShape(decision.reason)
        ? decision.reason
        : 'permission check did not allow this read.';
    return refuse(2, 'REFUSED_NO_PERMISSION', `No permission — ${detail}`);
  }

  // Step 3 — Mission binding. Strict booleans: a truthy string
  // claim of approval is not approval.
  if (
    typeof input.missionWorkId !== 'string' ||
    input.missionWorkId.trim().length === 0 ||
    input.missionApproved !== true ||
    input.missionNamesThisFetch !== true
  ) {
    return refuse(
      3,
      'REFUSED_NO_MISSION',
      'No mission — a fetch with no approved mission naming it is not a fetch; it is an ungoverned read.',
    );
  }
  if (containsSecretShape(input.missionWorkId as string)) {
    return refuse(3, 'REFUSED_SECRET_SHAPED', 'Secret-shaped mission id is refused and never recorded.');
  }

  // Step 4 — Allowlist + SSRF guard.
  const urlCheck = checkBrowserFetchUrl(input.url);
  if (!urlCheck.ok) {
    return refuse(
      4,
      urlCheck.code ?? 'REFUSED_OFF_ALLOWLIST',
      `Allowlist/SSRF — ${urlCheck.reason}`,
    );
  }

  // Step 5 — Scope (five-part, live, not expired/revoked).
  if (!input.scope) {
    return refuse(5, 'REFUSED_OUT_OF_SCOPE', 'No scope — a fetch outside a granted scope is refused.');
  }
  const s = input.scope;
  // Wave9 shape: toolSet/accessKinds must be string arrays (a bare
  // string's .includes is a substring test — 'browser-fetch-evil'
  // would pass), revoked a boolean, and time bounds null or
  // finite (NaN bounds previously read as live forever).
  if (
    typeof s !== 'object' ||
    typeof s.revoked !== 'boolean' ||
    !Array.isArray(s.toolSet) ||
    !s.toolSet.every((t) => typeof t === 'string') ||
    !Array.isArray(s.accessKinds) ||
    !s.accessKinds.every((t) => typeof t === 'string') ||
    (s.notBefore !== null && !Number.isFinite(s.notBefore)) ||
    (s.notAfter !== null && !Number.isFinite(s.notAfter)) ||
    (s.notBefore !== null && s.notAfter !== null && s.notAfter < s.notBefore)
  ) {
    return refuse(5, 'REFUSED_OUT_OF_SCOPE', 'Malformed scope — a scope whose shape cannot be checked does not authorize a fetch.');
  }
  if (s.revoked) return refuse(5, 'REFUSED_OUT_OF_SCOPE', 'Scope revoked — a revoked scope ends the fetch; it does not extend itself.');
  if (s.actor !== actorId) return refuse(5, 'REFUSED_OUT_OF_SCOPE', 'Scope mismatch — a scope does not transfer between actors.');
  // Wave8: scope is exact, not a superset — a scope also naming
  // WRITE/sign-in tools or access kinds is wider than Stage 0 and
  // is refused, never silently narrowed.
  // Wave12: a scope naming Stage 1/2 capability (navigate,
  // click, type, session, sign-in, submit, write…) is not a
  // wider Stage 0 scope — it is not Stage 0 at all.
  const stage12 = [...s.toolSet, ...s.accessKinds].some((t) =>
    /^(navigate|click|type|session|cookie|vault|sign[-_ ]?in|submit|write|execute|browser-(navigate|click|type|session))$/i.test(t.trim()));
  if (stage12) return refuse(5, 'REFUSED_NOT_STAGE_0', 'Scope names a Stage 1/2 capability — REFUSED_NOT_STAGE_0. Stage 0 is shadow/observe read only; no live fetch, navigation, sign-in, or submission exists here.');
  if (s.toolSet.length !== 1 || s.toolSet[0] !== 'browser-fetch') return refuse(5, 'REFUSED_OUT_OF_SCOPE', 'Scope tool set is not exactly browser-fetch — wider scopes are refused.');
  if (s.accessKinds.length !== 1 || s.accessKinds[0] !== 'READ') return refuse(5, 'REFUSED_OUT_OF_SCOPE', 'Scope access kinds are not exactly READ — wider scopes are refused.');
  if (s.missionBinding !== input.missionWorkId) return refuse(5, 'REFUSED_OUT_OF_SCOPE', 'Scope mission binding does not name this mission.');
  // Wave8: a NaN/Infinity window bound compares false against
  // every clock and would never expire — non-finite is refused.
  if ((s.notBefore !== null && !Number.isFinite(s.notBefore)) || (s.notAfter !== null && !Number.isFinite(s.notAfter))) return refuse(5, 'REFUSED_OUT_OF_SCOPE', 'Scope window bound is not finite — refused.');
  if (s.notBefore !== null && s.notAfter !== null && s.notBefore > s.notAfter) return refuse(5, 'REFUSED_OUT_OF_SCOPE', 'Scope window is inverted — refused.');
  if (s.notAfter !== null && Date.now() > s.notAfter) return refuse(5, 'REFUSED_OUT_OF_SCOPE', 'Scope expired — a scope that expired mid-mission ends the fetch.');
  if (s.notBefore !== null && Date.now() < s.notBefore) return refuse(5, 'REFUSED_OUT_OF_SCOPE', 'Scope not yet live.');

  // Step 6 — Rate/quota (ruled values; counters are estimates).
  // Wave9: NaN/negative/non-finite counters refuse — every NaN
  // comparison is false, so NaN previously read as under quota.
  const counters = input.counters;
  if (
    !counters ||
    typeof counters !== 'object' ||
    ![counters.missionFetchesThisHour, counters.actorFetchesToday, counters.hostFetchesThisHour].every(
      (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0,
    )
  ) {
    return refuse(6, 'REFUSED_QUOTA', 'Quota — counters are malformed (not finite, non-negative estimates); a fetch whose quota cannot be checked is refused. No silent retry, never auto-upgrade.');
  }
  if (input.counters.missionFetchesThisHour >= BROWSER_FETCH_RATE_LIMITS.perMissionPerHour) {
    return refuse(6, 'REFUSED_QUOTA', `Quota — mission cap reached (${BROWSER_FETCH_RATE_LIMITS.perMissionPerHour}/mission/hour, ruled 2026-12-08; counter is an estimate, not measured). No silent retry, never auto-upgrade.`);
  }
  if (input.counters.actorFetchesToday >= BROWSER_FETCH_RATE_LIMITS.perActorPerDay) {
    return refuse(6, 'REFUSED_QUOTA', `Quota — actor cap reached (${BROWSER_FETCH_RATE_LIMITS.perActorPerDay}/actor/day, ruled 2026-12-08; counter is an estimate, not measured).`);
  }
  if (input.counters.hostFetchesThisHour >= BROWSER_FETCH_RATE_LIMITS.perHostPerHour) {
    return refuse(6, 'REFUSED_QUOTA', `Quota — host cap reached (${BROWSER_FETCH_RATE_LIMITS.perHostPerHour}/host/hour, ruled 2026-12-08; counter is an estimate, not measured).`);
  }

  // Step 7 (Wave5 pre-check) — a secret-shaped question would be
  // recorded verbatim in the decision record / mission objective.
  // Refused before any WOULD_ALLOW; the question is not echoed.
  if (typeof input.question !== 'string' || input.question.trim().length === 0) {
    return refuse(7, 'REFUSED_OUT_OF_SCOPE', 'No question — a fetch that answers nothing has no provenance to record.');
  }
  if (containsSecretShape(input.question)) {
    return refuse(
      7,
      'REFUSED_SECRET_SHAPED',
      'Secret-shaped question content is refused and never recorded.',
    );
  }

  // Step 7 — Provenance and return. In shadow/observe the gate
  // records WOULD_ALLOW and stops: no fetch runs, no excerpt
  // exists, nothing is presented as fetched. A live return
  // would be capped, labelled raw/UNVERIFIED, and carry
  // provenance, with secret-shaped content refused recursively
  // at return time (see capFetchReturn).
  return {
    allowed: false,
    verdict: 'WOULD_ALLOW',
    gatePassed: true,
    mode: browserFetchMode,
    execution: 'WITHHELD_SHADOW',
    refusalCode: null,
    stepFailed: null,
    reason: 'Shadow/observe — gate passed, verdict WOULD_ALLOW recorded; execution withheld, no live fetch ran. Live fetch needs a separate Daniel ruling.',
    allowlistVersion,
    decisionRecord: {
      step: 7,
      stepName: 'Provenance and return',
      inputs: { actor: recordActor, url: sanitizeBrowserFetchUrlForRecord(input.url), missionWorkId: recordMission, question: input.question, counters: recordCounters, counterBasis: BROWSER_FETCH_RATE_LIMITS.counterBasis, verdict: 'WOULD_ALLOW', mode: browserFetchMode, execution: 'WITHHELD_SHADOW' },
      allowlistVersion,
    },
  };
}

/** Cap a fetch return and refuse secret-shaped content
 *  recursively. The return is raw/UNVERIFIED, never canonical,
 *  never a price or a fact. */
export function capFetchReturn(
  rawText: string,
  sourceUrl: string,
  missionWorkId: string,
  question: string,
  fetchedAt: number,
): {
  excerpt: string;
  provenance: Provenance;
  secretRefused: string | null;
} {
  const excerpt = (typeof rawText === 'string' ? rawText : '').slice(0, BROWSER_FETCH_RESPONSE_CAP_CHARS);
  // Wave5: provenance is a record — source URL sanitized (no
  // query token / credentials), secret-shaped question not echoed.
  // Wave9: same for a secret-shaped mission id, and a non-finite
  // fetchedAt records as 0 (unknown), never NaN-as-fresh.
  const recordSource = sanitizeBrowserFetchUrlForRecord(sourceUrl);
  const recordQuestion =
    typeof question === 'string' ? recordSafeText(question) : '(unrecorded)';
  // Secret-shaped content in the fetched text is refused
  // recursively — the excerpt is a string, so the value pattern
  // (not the record-key scanner) decides.
  const secretKey = containsSecretShape(excerpt) ? 'SECRET_SHAPED' : null;
  const provenance: Provenance = {
    source: recordSource,
    sourceRef: typeof missionWorkId === 'string' ? recordSafeText(missionWorkId) : '(unrecorded)',
    fetchedAt: Number.isFinite(fetchedAt) && fetchedAt > 0 && fetchedAt <= Date.now() ? fetchedAt : 0,
    // Wave12: an invalid/future fetch time is UNKNOWN freshness,
    // never LIVE — LIVE is a measurement, not a default.
    freshness: Number.isFinite(fetchedAt) && fetchedAt > 0 && fetchedAt <= Date.now() ? 'LIVE' : 'UNKNOWN',
    truth: 'UNVERIFIED',
    note: `Stage 0 fetch — asked: ${recordQuestion}. Raw excerpt, UNVERIFIED, never canonical, never a price or a fact.`,
  };
  if (secretKey) {
    // Wave5: the matched text itself is the secret — returning
    // or noting it verbatim would record the credential the
    // refusal exists to keep out. Fixed marker only.
    return {
      excerpt: '',
      provenance: { ...provenance, note: `${provenance.note} Secret-shaped content refused recursively (value never recorded).` },
      secretRefused: 'SECRET_SHAPED',
    };
  }
  return { excerpt, provenance, secretRefused: null };
}

/* ------------------------------------------------------------------ */
/* Request a Stage 0 fetch — gate + Ledger + Audit.                    */
/*                                                                     */
/* Every fetch (allowed, denied, deferred, failed) is a Work Ledger  */
/* entry (browser subtask IS a Work Item, kind SUBTASK under its      */
/* mission) AND a hash-chained Audit Trail entry. This function runs  */
/* the gate and records the decision; the actual network fetch goes   */
/* through the gateway action browser.fetch — it does not run here.   */
/* Stage 0 runs shadow/observe until the F3 archive tier lands: the  */
/* gate records every would-fetch before any live fetch.              */
/* ------------------------------------------------------------------ */

export interface BrowserFetchRequest {
  actor: BrowserFetchGateInput['actor'];
  missionWorkId: string | null;
  missionApproved: boolean;
  missionNamesThisFetch: boolean;
  url: string;
  scope: BrowserFetchGateInput['scope'];
  counters: BrowserFetchGateInput['counters'];
  question: string;
  originatingInstruction: string;
  instructionSource: 'DANIEL_DIRECT' | 'FIRST_AUTOMATIC_RULE' | 'STAR_PROPOSAL' | 'TRIBE_PROPOSAL' | 'PARENT_MISSION' | 'FIRST_MISSION_PACKAGE';
}

export interface BrowserFetchRequestResult {
  /** Execution permission. Always false in shadow/observe —
   *  the request never proceeds to the gateway from here. */
  allowed: boolean;
  verdict: 'WOULD_ALLOW' | 'WOULD_DENY';
  mode: BrowserFetchClassMode;
  execution: BrowserFetchGateResult['execution'];
  refusalCode: BrowserFetchRefusalCode | null;
  reason: string;
  /** The Ledger subtask Work Item for this fetch (allowed,
   *  denied, deferred, or failed — every fetch is recorded). */
  subtaskWorkId: string | null;
  /** Fetch plan for a gateway call. Always null in
   *  shadow/observe (and when refused): issuing a plan would be
   *  an execution path, and shadow has none. */
  fetchPlan: {
    url: string;
    allowlistVersion: number;
    capChars: number;
    missionWorkId: string;
    subtaskWorkId: string;
  } | null;
}

export function requestBrowserFetch(
  ledger: WorkLedgerPort,
  audit: AuditPort,
  permission: PermissionPort,
  input: BrowserFetchRequest,
): BrowserFetchRequestResult {
  const gate = runBrowserFetchGate(
    {
      actor: input.actor,
      missionWorkId: input.missionWorkId,
      missionApproved: input.missionApproved,
      missionNamesThisFetch: input.missionNamesThisFetch,
      url: input.url,
      scope: input.scope,
      counters: input.counters,
      question: input.question,
    },
    permission,
  );

  // Every fetch — allowed, denied, deferred, failed — is a Work
  // Ledger entry (SUBTASK under its mission) AND an Audit entry.
  // Wave9 record hygiene: the gate refuses a secret-shaped
  // question, but this function then wrote that same question
  // verbatim into the Ledger objective (and the originating
  // instruction, actor id, and mission id into the objective /
  // audit envelope). Records carry fixed markers instead; the
  // refusal verdict is preserved without the value.
  const recordQuestion =
    typeof input.question === 'string' ? recordSafeText(input.question) : '(unrecorded)';
  const recordInstruction =
    typeof input.originatingInstruction === 'string'
      ? recordSafeText(input.originatingInstruction)
      : '(unrecorded)';
  const recordActorId =
    typeof input.actor?.id === 'string' ? recordSafeText(input.actor.id) : '(unrecorded)';
  const recordMissionId =
    typeof input.missionWorkId === 'string' ? recordSafeText(input.missionWorkId) : null;
  const subtask = ledger.createWorkItem({
    kind: 'SUBTASK',
    title: `browser.fetch — ${sanitizeBrowserFetchUrlForRecord(input.url).slice(0, 80)}`,
    objective: `Answer by governed read-only fetch: ${recordQuestion}`,
    originatingInstruction: recordInstruction,
    instructionSource: input.instructionSource,
    parentWorkId: recordMissionId === null || recordMissionId === '(unrecorded)' ? null : input.missionWorkId,
    missionId: recordMissionId === null || recordMissionId === '(unrecorded)' ? null : input.missionWorkId,
    capabilitiesRequired: ['browser-fetch'],
    permissionLevel: 'READ',
    permissionDomain: 'Browser Automation',
  });
  const envelope: CallEnvelope = {
    who: recordActorId,
    whichBot: null,
    whatTask: subtask.workId,
    whichCapability: 'browser-fetch',
    whichData: sanitizeBrowserFetchUrlForRecord(input.url),
    whatAuthority: recordMissionId ? `mission ${recordMissionId}` : 'no authority claimed',
    whatItCost: 'UNMEASURED — no measured spend',
    whatResult: gate.gatePassed
      ? 'WOULD_ALLOW at gate step 7 (shadow/observe) — verdict recorded, execution withheld, no live fetch ran.'
      : `WOULD_DENY — ${gate.refusalCode} at gate step ${gate.stepFailed} (${gate.decisionRecord.stepName}) — ${gate.reason}`,
  };
  audit.emit({
    envelope,
    action: 'BROWSER_FETCH',
    target: { kind: 'browserFetch', url: sanitizeBrowserFetchUrlForRecord(input.url), allowlistVersion: String(gate.allowlistVersion) },
    result: gate.gatePassed ? 'SUCCESS' : 'DENIED',
    reason: gate.reason,
    approval: null,
    gateType: 'Confirmation',
  });

  // Shadow/observe: verdict recorded above, execution withheld.
  // No fetch plan is issued on either verdict — a plan would be
  // an execution path, and shadow deliberately has none. Live
  // fetch needs a separate Daniel ruling and its own build.
  return {
    allowed: false,
    verdict: gate.verdict,
    mode: gate.mode,
    execution: gate.execution,
    refusalCode: gate.refusalCode,
    reason: gate.reason,
    subtaskWorkId: subtask.workId,
    fetchPlan: null,
  };
}

/** Enable the browser-fetch class in SHADOW / OBSERVE — Daniel
 *  only, by his own ruling, with an AuditApproval. This can
 *  never select a live mode; none exists in this module. */
export function enableBrowserFetchClass(
  approval: BrowserFetchGrant | null,
): { enabled: boolean; mode: BrowserFetchClassMode; reason: string } {
  if (
    !approval ||
    approval.approvedBy !== 'owner' ||
    typeof approval.scope !== 'string' ||
    approval.scope.trim().length === 0 ||
    typeof approval.reason !== 'string' ||
    approval.reason.trim().length === 0 ||
    typeof approval.channel !== 'string' ||
    approval.channel.trim().length === 0 ||
    !Number.isFinite(approval.approvedAt) ||
    approval.approvedAt <= 0 ||
    containsSecretShape(approval.scope) ||
    containsSecretShape(approval.reason) ||
    containsSecretShape(approval.channel)
  ) {
    return {
      enabled: false,
      mode: browserFetchMode,
      reason: 'browser-fetch shadow/observe unchanged — enabling requires Daniel\'s owner approval (AuditApproval, owner, in his own chat turn).',
    };
  }
  // Owner approval can only ever select shadow/observe here.
  // There is no live mode to select: leaving shadow needs a
  // separate Daniel ruling and its own build.
  browserFetchMode = 'SHADOW_OBSERVE';
  browserFetchGrant = { ...approval, scope: recordSafeBrowserText(approval.scope), reason: recordSafeBrowserText(approval.reason), channel: recordSafeBrowserText(approval.channel) };
  return {
    enabled: true,
    mode: browserFetchMode,
    reason: `browser-fetch enabled in SHADOW / OBSERVE by Daniel's ruling (scope: ${recordSafeBrowserText(approval.scope)}). Verdicts recorded, execution withheld. Stage 1/2 still need their own separate authorizations.`,
  };
}

/** Rollback / test helper — return the class to DISABLED and
 *  clear the runtime grant reading. History is never deleted:
 *  recorded verdicts and the grant record remain. */
export function disableBrowserFetchClass(): void {
  browserFetchMode = 'DISABLED';
  browserFetchGrant = null;
}

/* ---------------- Wave12 shadow-record audit ----------------
 * Stored/relayed shadow verdict records are re-validated at
 * read time: a record claiming allowed=true, carrying a fetch
 * plan, a live execution state, or a verdict/refusal pairing
 * the gate cannot produce is a fabrication and is named, never
 * presented as a Stage 0 verdict. REFUSED_NOT_STAGE_0 stays a
 * first-class refusal code in the vocabulary. */
export interface BrowserShadowRecordAudit {
  checked: number;
  violations: string[];
  mode: BrowserFetchClassMode;
  liveFetch: false;
  execution: 'WITHHELD_SHADOW' | 'REFUSED_DISABLED';
}
const REFUSAL_CODES: readonly string[] = [
  'REFUSED_NO_ACTOR', 'REFUSED_NO_PERMISSION', 'REFUSED_NO_MISSION',
  'REFUSED_OFF_ALLOWLIST', 'REFUSED_SSRF_GUARD', 'REFUSED_OUT_OF_SCOPE',
  'REFUSED_QUOTA', 'DEFERRED_QUOTA', 'REFUSED_SECRET_SHAPED',
  'REFUSED_NOT_STAGE_0',
];
export function auditBrowserShadowRecords(
  records: readonly unknown[],
): BrowserShadowRecordAudit {
  const violations: string[] = [];
  records.forEach((raw, i) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      violations.push(`record-${i}:not-a-record`);
      return;
    }
    const r = raw as Record<string, unknown>;
    if (r.allowed !== false) violations.push(`record-${i}:allowed-not-false`);
    if (r.fetchPlan !== null && r.fetchPlan !== undefined)
      violations.push(`record-${i}:fetch-plan-present`);
    if (r.verdict !== 'WOULD_ALLOW' && r.verdict !== 'WOULD_DENY')
      violations.push(`record-${i}:verdict-vocab`);
    if (r.mode !== 'SHADOW_OBSERVE' && r.mode !== 'DISABLED')
      violations.push(`record-${i}:mode-vocab`);
    if (!['WITHHELD_SHADOW', 'REFUSED_DISABLED', 'REFUSED'].includes(String(r.execution)))
      violations.push(`record-${i}:execution-not-withheld`);
    if (r.verdict === 'WOULD_ALLOW' && r.refusalCode !== null)
      violations.push(`record-${i}:would-allow-with-refusal-code`);
    if (r.verdict === 'WOULD_DENY' &&
        (typeof r.refusalCode !== 'string' || !REFUSAL_CODES.includes(r.refusalCode)))
      violations.push(`record-${i}:would-deny-without-valid-refusal-code`);
    if (typeof r.reason === 'string' && containsSecretShape(r.reason))
      violations.push(`record-${i}:secret-shaped-reason`);
  });
  const state = getBrowserFetchClassState();
  return {
    checked: records.length, violations,
    mode: state.mode, liveFetch: false, execution: state.execution,
  };
}

/* ---------------- Wave16 credential-free record audit ----------------
 * Wave12 audited shadow verdict shape. Records must also be
 * credential-free wherever they nest: cookie/authorization/
 * password/token/session/api-key fields, secret-shaped strings
 * (incl. percent-encoded), and recorded URLs that are not the
 * sanitized record form (query/fragment/userinfo still attached)
 * are named — labels only, values never echoed. REFUSED_NOT_STAGE_0
 * stays a first-class refusal; this audit fetches nothing and
 * enables no Stage 1/2 capability. */
export interface BrowserShadowCredentialAudit {
  checked: number;
  violations: string[];
  credentialFree: boolean;
  liveFetch: false;
  stage: 'STAGE_0_SHADOW';
  refusedNotStage0Intact: boolean;
}

const CREDENTIAL_RECORD_KEYS: readonly string[] = [
  'cookie', 'cookies', 'authorization', 'password', 'passwd',
  'token', 'accesstoken', 'refreshtoken', 'sessiontoken',
  'sessionid', 'apikey', 'apisecret', 'secret', 'credential',
  'credentials', 'privatekey', 'seedphrase', 'mnemonic',
];

function credentialRecordViolations(value: unknown, path: string, out: string[], seen: Set<object>): void {
  if (typeof value === 'string') {
    if (containsSecretShape(value)) out.push(`secret-shaped-string:${path || '(root)'}`);
    return;
  }
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) {
    value.forEach((v, i) => credentialRecordViolations(v, `${path}[${i}]`, out, seen));
    return;
  }
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    const norm = k.toLowerCase().replace(/[^a-z0-9]/g, '');
    const here = path ? `${path}.${k}` : k;
    if (CREDENTIAL_RECORD_KEYS.includes(norm) && v !== null && v !== undefined && v !== '')
      out.push(`credential-field:${here}`);
    if ((k === 'url' || k === 'recordedUrl' || k === 'targetUrl') && typeof v === 'string' &&
        v !== '(unrecorded)' && sanitizeBrowserFetchUrlForRecord(v) !== v)
      out.push(`recorded-url-not-sanitized:${here}`);
    credentialRecordViolations(v, here, out, seen);
  }
}

export function auditBrowserShadowCredentialFree(
  records: readonly unknown[],
): BrowserShadowCredentialAudit {
  const shape = auditBrowserShadowRecords(records);
  const violations: string[] = [...shape.violations];
  records.forEach((raw, i) => {
    const found: string[] = [];
    credentialRecordViolations(raw, '', found, new Set());
    for (const f of found) violations.push(`record-${i}:${f}`);
  });
  return {
    checked: records.length,
    violations,
    credentialFree: !violations.some((v) =>
      v.includes('credential-field') || v.includes('secret-shaped') || v.includes('recorded-url')),
    liveFetch: false,
    stage: 'STAGE_0_SHADOW',
    refusedNotStage0Intact: REFUSAL_CODES.includes('REFUSED_NOT_STAGE_0'),
  };
}

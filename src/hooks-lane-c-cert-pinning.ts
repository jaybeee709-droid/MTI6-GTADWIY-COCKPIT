/* MTI6 Hooks Lane C — certificate pinning: honest record.
 * Audit row https.cert-pinning is MISSING / NOT_CONNECTED. This
 * module does NOT change that: it records why, what would be
 * required, and refuses to let a stored pin be mistaken for an
 * enforced pin.
 *
 * Facts (browser PWA):
 *  - fetch()/WebSocket expose no peer-certificate API. Page JS
 *    cannot read the cert, cannot pin SPKI hashes, and cannot
 *    present a client certificate (mTLS) on demand. TLS chain
 *    validation is the browser platform's, full stop.
 *  - HTTP Public Key Pinning (HPKP) was removed from browsers
 *    (Chrome 72, 2019) and Expect-CT is deprecated; neither is
 *    a hook we can build on.
 *  - What CAN be done from here: HTTPS-only fetch (see
 *    hooks-lane-c-https-fetch.ts), HSTS served by the host (a
 *    server header, not claimed here), Subresource Integrity for
 *    static assets (hashes content, not certificates), and
 *    Certificate Transparency monitoring (detection, not pinning).
 *  - Real pinning needs a native shell (e.g. Capacitor/React
 *    Native with a pinning plugin) or server-side egress pinning
 *    in the gateway. Both are owner-ruling territory, not built.
 *  - No signing, sending, or money movement. Execution DISABLED.
 * Erasable TS only. */

export const CERT_PINNING_EXECUTION = 'DISABLED' as const;
export function canExecuteTransaction(): false { return false; }

export const CERT_PINNING_RECORD = {
  id: 'https.cert-pinning',
  hook: 'MISSING',
  connection: 'NOT_CONNECTED',
  enforcement: 'NOT_ENFORCED',
  platformTls: 'BROWSER_PLATFORM_ONLY',
  mtlsClientCert: 'NOT_AVAILABLE_IN_BROWSER',
  reason:
    'Browser fetch/WebSocket expose no peer-certificate API; page JS '
    + 'cannot pin SPKI hashes or present client certificates. HPKP '
    + 'was removed from browsers; Expect-CT is deprecated.',
  mitigationsInPlace: [
    'HTTPS-only shared fetch (http rejected except loopback opt-in)',
    'Keys stay server-side in Netlify gateway functions',
  ],
  mitigationsNotClaimed: [
    'HSTS (host header; not verified by this record)',
    'Subresource Integrity (content hash, not a certificate pin)',
    'Certificate Transparency monitoring (detection, not pinning)',
  ],
  whatRealPinningNeeds: [
    'Native shell with a pinning plugin, OR server-side egress pinning in the gateway',
    'Primary + backup SPKI pins with rotation plan and expiry',
    'Owner ruling before any native-shell or gateway-egress change',
  ],
  execution: 'DISABLED',
} as const;

export type PinningCapability =
  | 'NOT_AVAILABLE_IN_BROWSER'
  | 'UNKNOWN_ENVIRONMENT';

/** Assess an environment description. There is deliberately no
 *  return value meaning "pinning enforced": nothing in this repo
 *  can enforce it, so the type itself refuses the claim. */
export function assessPinningCapability(env: {
  isBrowserPage?: boolean;
  hasNativeBridge?: boolean;
}): { capability: PinningCapability; enforced: false; note: string } {
  if (env.isBrowserPage && !env.hasNativeBridge) {
    return {
      capability: 'NOT_AVAILABLE_IN_BROWSER', enforced: false,
      note: 'PWA page JS has no certificate API; platform TLS only.',
    };
  }
  return {
    capability: 'UNKNOWN_ENVIRONMENT', enforced: false,
    note: 'No pinning implementation exists in this repo; a native '
      + 'bridge alone proves nothing without a measured build.',
  };
}

/* A pin RECORD (for a future native/server build) is bookkeeping,
 * never enforcement. Validation exists so a future ruling starts
 * from well-formed data: SPKI SHA-256 base64, backup pin required
 * (a single pin with no backup bricks the app on cert rotation),
 * expiry required so stale pins cannot linger silently. */

export interface CertPinRecord {
  host: string;
  /** base64 SHA-256 of SubjectPublicKeyInfo, 44 chars ending '='. */
  spkiSha256Base64: string;
  isBackup: boolean;
  expiresAtIso: string;
  enforcement: 'RECORD_ONLY_NOT_ENFORCED';
}

export function certPinRecord(
  host: string, spkiSha256Base64: string, isBackup: boolean,
  expiresAtIso: string,
): CertPinRecord {
  return { host, spkiSha256Base64, isBackup, expiresAtIso,
    enforcement: 'RECORD_ONLY_NOT_ENFORCED' };
}

/** Problems list; [] = well-formed RECORD (still not enforced). */
export function certPinRecordProblems(
  pins: CertPinRecord[], nowMs: number = Date.now(),
): string[] {
  const problems: string[] = [];
  const byHost = new Map<string, CertPinRecord[]>();
  for (const p of pins) {
    if (p.enforcement !== 'RECORD_ONLY_NOT_ENFORCED') {
      problems.push(`${p.host}: enforcement must stay RECORD_ONLY_NOT_ENFORCED`);
    }
    if (!/^[a-z0-9.-]+$/i.test(p.host) || !p.host.includes('.')) {
      problems.push(`${p.host}: host must be a bare hostname`);
    }
    if (!/^[A-Za-z0-9+/]{43}=$/.test(p.spkiSha256Base64)) {
      problems.push(`${p.host}: pin must be base64 SHA-256 SPKI (44 chars)`);
    }
    const exp = Date.parse(p.expiresAtIso);
    if (!Number.isFinite(exp)) problems.push(`${p.host}: bad expiry`);
    else if (exp <= nowMs) problems.push(`${p.host}: pin record expired`);
    byHost.set(p.host, [...(byHost.get(p.host) ?? []), p]);
  }
  for (const [host, rows] of byHost) {
    if (!rows.some((r) => !r.isBackup)) problems.push(`${host}: no primary pin`);
    if (!rows.some((r) => r.isBackup)) {
      problems.push(`${host}: no backup pin (rotation would brick clients)`);
    }
    const values = new Set(rows.map((r) => r.spkiSha256Base64));
    if (values.size !== rows.length) problems.push(`${host}: duplicate pin value`);
  }
  return problems;
}

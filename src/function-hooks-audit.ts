/* MTI6 Function Hooks Audit — Lane A (2026-12-23).
 * One registry row per MAIN function hook across API / RPC /
 * HTTPS / SOCKET / WIRELESS / AUTH / STORAGE, audited against
 * the code in this repo (evidence = real file paths, checked
 * by scripts/function-hooks-audit-test.mjs).
 *
 * Truth discipline:
 *  - hook PRESENT/PARTIAL/MISSING describes CODE in this repo,
 *    never a live connection. A present hook is NOT connected.
 *  - connection is NOT_CONNECTED unless a dated measured probe
 *    is on record in gateway-live-tests.ts /
 *    connection-control-center.ts; even then it is labelled
 *    RECORDED_LIVE_NOT_REMEASURED — this audit ran NO probe,
 *    made NO network call, and re-verified nothing live.
 *  - LOCAL_ONLY = on-device mechanism, no remote leg claimed.
 *  - Execution DISABLED everywhere. canExecuteTransaction()
 *    stays false; no signing, sending, or money movement.
 *  - No credentials, env values, or URLs with keys here.
 *    Env NAMES only where a hook depends on one.
 * Erasable TS only (Node type-stripping imports it in tests). */

export const HOOK_CATEGORIES = [
  'API', 'RPC', 'HTTPS', 'SOCKET', 'WIRELESS', 'AUTH', 'STORAGE',
] as const;
export type HookCategory = (typeof HOOK_CATEGORIES)[number];

export type HookPresence = 'PRESENT' | 'PARTIAL' | 'MISSING';
export type HookConnection =
  | 'NOT_CONNECTED'                 // default; unproven or absent
  | 'RECORDED_LIVE_NOT_REMEASURED'  // dated probe on record, not re-run
  | 'LOCAL_ONLY';                   // on-device only, no remote claim

export interface FunctionHookRow {
  id: string;
  category: HookCategory;
  fn: string;              // the main function this hook serves
  hook: HookPresence;      // code present in this repo?
  connection: HookConnection;
  evidence: string[];      // repo-relative files proving the label
  missing: string | null;  // what is absent / next honest step
  execution: 'DISABLED';
}

type In = Omit<FunctionHookRow, 'execution' | 'missing' | 'connection'>
  & Partial<Pick<FunctionHookRow, 'missing' | 'connection'>>;
const R = (i: In): FunctionHookRow => ({
  missing: null, connection: 'NOT_CONNECTED', ...i, execution: 'DISABLED',
});
const REC = 'RECORDED_LIVE_NOT_REMEASURED' as const;
const LOC = 'LOCAL_ONLY' as const;

export const FUNCTION_HOOKS_AUDIT: FunctionHookRow[] = [
  /* ---- API ---- */
  R({ id: 'api.gateway-proxy-rest', category: 'API', hook: 'PRESENT', connection: REC,
    fn: 'Keyed provider REST via Netlify gateway proxy (allowlist + switch)',
    evidence: ['netlify/functions/mti6-proxy.mjs', 'src/gateway-live-tests.ts'],
    missing: 'Per-provider state varies (see gateway-live-tests); gateway auth not enforced — see auth.gateway-enforcement' }),
  R({ id: 'api.keyless-public-rest', category: 'API', hook: 'PRESENT', connection: REC,
    fn: 'Keyless public REST reads (DEX search/trending/yields, feeds)',
    evidence: ['src/live-connections.ts', 'src/connection-control-center.ts'],
    missing: 'Browser CORS failure surfaces as ERROR; no retry queue proven' }),
  R({ id: 'api.provider-registry-catalog', category: 'API', hook: 'PRESENT',
    fn: 'API/provider catalog + seam inventory (labels, tiers, key state)',
    evidence: ['src/api-registry.ts', 'src/api-key-seam-inventory.ts'],
    missing: 'Catalog presence is not a connection; KEY STORED is not connected' }),
  R({ id: 'api.graphql-client', category: 'API', hook: 'PRESENT',
    fn: 'GraphQL query client',
    evidence: ['src/hooks-lane-a-graphql.ts'],
    missing: 'Client present, mutations refused, NOT_CONNECTED until endpoint measured' }),
  R({ id: 'api.webhook-inbound', category: 'API', hook: 'PRESENT',
    fn: 'Inbound webhook receiver (verified signature, replay guard)',
    evidence: ['src/hooks-lane-c-webhook-guard.ts', 'src/hooks-complete-a.ts'],
    missing: 'Receiver seam present; no route mounted/server secret placed, NOT_CONNECTED' }),
  R({ id: 'api.sse-client', category: 'API', hook: 'PRESENT',
    fn: 'Server-Sent Events client (EventSource)',
    evidence: ['src/hooks-lane-a-sse.ts'],
    missing: 'Owner-tap client present, NOT_CONNECTED until stream measured' }),

  /* ---- RPC ---- */
  R({ id: 'rpc.evm-jsonrpc-read', category: 'RPC', hook: 'PRESENT', connection: REC,
    fn: 'EVM JSON-RPC read-only calls via gateway RPC proxy',
    evidence: ['netlify/functions/mti6-proxy-rpc.mjs', 'src/wallet-rpc-expansion.ts'],
    missing: 'Read-only observation; send/sign methods banned, execution DISABLED' }),
  R({ id: 'rpc.solana-read', category: 'RPC', hook: 'PRESENT', connection: REC,
    fn: 'Solana RPC read (public fallback recorded live 2026-12-18)',
    evidence: ['netlify/functions/mti6-proxy-helius.mjs', 'src/gateway-live-tests.ts'],
    missing: 'Keyed Helius leg UNMEASURED — keyless fallback answered, not the keyed leg' }),
  R({ id: 'rpc.federation-failover', category: 'RPC', hook: 'PRESENT',
    fn: 'RPC federation / endpoint failover with health scoring',
    evidence: ['src/hooks-lane-c-rpc-federation.ts'],
    missing: 'Read-only failover present, endpoints NOT_CONNECTED until measured' }),
  R({ id: 'rpc.arrowrpc-candidate', category: 'RPC', hook: 'MISSING',
    fn: 'ArrowRPC (Robinhood Chain 4663) socket RPC',
    evidence: ['src/connection-control-center.ts'],
    missing: 'Candidate only, measured unreachable; NOT_CONNECTED, no key taken' }),
  R({ id: 'rpc.sign-send', category: 'RPC', hook: 'MISSING',
    fn: 'Transaction sign/send (eth_sendRawTransaction and kin)',
    evidence: ['src/master-wallet-stack.ts'],
    missing: 'Absent by design: walletExecutionAllowed() returns false; owner ruling required, never add silently' }),

  /* ---- HTTPS ---- */
  R({ id: 'https.fetch-client', category: 'HTTPS', hook: 'PRESENT',
    fn: 'Browser fetch client with timeout/abort (AbortController)',
    evidence: ['src/hooks-lane-c-https-fetch.ts'],
    missing: 'Shared retry/timeout client present; callers migrate gradually' }),
  R({ id: 'https.server-proxy-fetch', category: 'HTTPS', hook: 'PRESENT', connection: REC,
    fn: 'Server-side HTTPS fetch in Netlify functions (keys stay server-side)',
    evidence: ['netlify/functions/mti6-proxy-cameras.mjs', 'netlify/functions/mti6-proxy-star.mjs'],
    missing: 'Many proxy modules delegate fetch to shared helpers; per-leg state in gateway registry' }),
  R({ id: 'https.doh-dns', category: 'HTTPS', hook: 'PRESENT', connection: REC,
    fn: 'DNS-over-HTTPS lookup (Cloudflare DoH recorded live)',
    evidence: ['netlify/functions/mti6-proxy-dns.mjs', 'src/gateway-live-tests.ts'],
    missing: 'Not re-measured in this audit' }),
  R({ id: 'https.cert-pinning', category: 'HTTPS', hook: 'MISSING',
    fn: 'TLS certificate pinning / mTLS client certificates',
    evidence: ['src/hooks-lane-c-cert-pinning.ts'],
    missing: 'Honest record only; pinning MISSING in PWA, NOT_CONNECTED' }),

  /* ---- SOCKET ---- */
  R({ id: 'socket.public-ws', category: 'SOCKET', hook: 'PRESENT',
    fn: 'Public market WebSockets (Kraken/Coinbase/Binance US/Bitstamp/mempool/Hyperliquid), owner-tap connect',
    evidence: ['src/live-connections.ts', 'src/hooks-lane-a-backoff.ts'],
    missing: 'Backoff logic present; LIVE only after real timestamped message' }),
  R({ id: 'socket.ws-relay', category: 'SOCKET', hook: 'PRESENT',
    fn: 'Server WebSocket relay for keyed/authenticated streams',
    evidence: ['netlify/functions/mti6-proxy-wsrelay.mjs', 'src/hooks-complete-a.ts'],
    missing: 'Relay client seam present; relay not deployed/measured, NOT_CONNECTED' }),
  R({ id: 'socket.socketio', category: 'SOCKET', hook: 'PRESENT',
    fn: 'Socket.IO / MQTT / gRPC-web client',
    evidence: ['src/hooks-lane-a-socket-seams.ts', 'src/hooks-complete-a.ts'],
    missing: 'Injected-transport client present; no library/broker configured, NOT_CONNECTED' }),

  /* ---- WIRELESS ---- */
  R({ id: 'wireless.geolocation', category: 'WIRELESS', hook: 'PRESENT', connection: LOC,
    fn: 'Device geolocation one-shot read (owner tap, no tracking)',
    evidence: ['src/worlds/RegionalPeoplePanel.tsx', 'src/gps/types.ts'],
    missing: 'No watchPosition/background location by design; permission is per-device' }),
  R({ id: 'wireless.online-state', category: 'WIRELESS', hook: 'PRESENT', connection: LOC,
    fn: 'Online/offline state (navigator.onLine)',
    evidence: ['src/hooks-lane-b-wireless.ts'],
    missing: 'NetworkInformation present where browser exposes it, LOCAL_ONLY' }),
  R({ id: 'wireless.tailscale', category: 'WIRELESS', hook: 'PRESENT',
    fn: 'Tailscale private-network reach to owner devices',
    evidence: ['src/wireless-tailscale-adoption.ts', 'src/wireless-encyclopedia.ts', 'src/hooks-complete-b.ts'],
    missing: 'Owner-explicit status seam present; no join/tailnet measured, NOT_CONNECTED' }),
  R({ id: 'wireless.bluetooth-nfc-usb', category: 'WIRELESS', hook: 'PRESENT',
    fn: 'Web Bluetooth / NFC (NDEFReader) / WebUSB / WebSerial',
    evidence: ['src/hooks-lane-b-wireless.ts', 'src/hooks-complete-b.ts'],
    missing: 'Chooser + session state present; SELECTED_NOT_CONNECTED, connect/open/write refused' }),
  R({ id: 'wireless.wifi-scan', category: 'WIRELESS', hook: 'MISSING',
    fn: 'Wi-Fi network scan / house-router status from the app',
    evidence: ['src/wireless-free-expansion.ts'],
    missing: 'Browsers expose no Wi-Fi scan API; router check is an account task, not an app hook' }),

  /* ---- AUTH ---- */
  R({ id: 'auth.owner-lock', category: 'AUTH', hook: 'PRESENT', connection: LOC,
    fn: 'Owner lock: verified Google identity + fresh app password, fails closed',
    evidence: ['src/owner-lock.ts', 'src/identity/verify-google-jwt.ts'],
    missing: 'Server hash check via gateway; unlock state is per-session, not a provider connection' }),
  R({ id: 'auth.google-jwt-verify', category: 'AUTH', hook: 'PRESENT', connection: LOC,
    fn: 'Google ID-token RS256 verification against JWKS (iss/aud/exp/owner)',
    evidence: ['src/identity/verify-google-jwt.ts'],
    missing: 'JWKS fetch leg unmeasured in this audit' }),
  R({ id: 'auth.session-token', category: 'AUTH', hook: 'PRESENT', connection: LOC,
    fn: 'Control Plane session token (30 min, memory only)',
    evidence: ['src/identity/session-token.ts', 'src/identity/session.ts', 'src/hooks-complete-b.ts'],
    missing: 'Memory-only binding/expiry present; binds only when Control Plane configured' }),
  R({ id: 'auth.gateway-enforcement', category: 'AUTH', hook: 'MISSING',
    fn: 'Gateway auth enforcement (reject unauthenticated proxy calls)',
    evidence: ['netlify/functions/mti6-proxy-full.mjs', 'src/connection-control-center.ts'],
    missing: 'ALARM on record: authEnforced:false, observe-only; NOT claimed protected until auth+cap land' }),
  R({ id: 'auth.passkey-webauthn', category: 'AUTH', hook: 'PRESENT',
    fn: 'Passkey / WebAuthn sign-in (navigator.credentials)',
    evidence: ['src/hooks-lane-b-auth.ts', 'src/hooks-complete-b.ts'],
    missing: 'Ceremony options builder present; ceremony inert, server NOT_CONNECTED' }),
  R({ id: 'auth.oauth-providers', category: 'AUTH', hook: 'PRESENT',
    fn: 'OAuth sign-in to third-party providers (beyond Google owner check)',
    evidence: ['src/api-keys.ts', 'src/free-signup-queue.ts', 'src/hooks-complete-b.ts'],
    missing: 'PKCE/state builder present; provider accounts NOT_CONNECTED until measured' }),
  R({ id: 'auth.walletconnect', category: 'AUTH', hook: 'PRESENT',
    fn: 'WalletConnect / Reown session (watch-only intent)',
    evidence: ['src/reown-walletconnect.ts', 'src/walletconnect-entry.ts', 'src/injected-wallets.ts', 'src/hooks-complete-b.ts'],
    missing: 'Watch-only session record present; no address recorded, execution DISABLED' }),

  /* ---- STORAGE ---- */
  R({ id: 'storage.localstorage', category: 'STORAGE', hook: 'PRESENT', connection: LOC,
    fn: 'localStorage persistence (settings, panels, queues)',
    evidence: ['src/SettingsBoxes.tsx', 'src/a11y-depth.ts'],
    missing: 'No secrets/tokens in localStorage by discipline; quota/eviction unmeasured per device' }),
  R({ id: 'storage.sessionstorage', category: 'STORAGE', hook: 'PRESENT', connection: LOC,
    fn: 'sessionStorage markers (legacy unlock flag, routing state)',
    evidence: ['src/owner-lock.ts', 'src/crypto-routing.ts'],
    missing: 'Session token itself is memory-only, never sessionStorage' }),
  R({ id: 'storage.indexeddb', category: 'STORAGE', hook: 'PRESENT', connection: LOC,
    fn: 'IndexedDB cockpit DB probe (v3; v4 designed, not approved)',
    evidence: ['src/hooks/useCockpitDb.ts', 'src/hooks-complete-c.ts'],
    missing: 'Read-only repository present, no migration; migration reserved gate' }),
  R({ id: 'storage.netlify-blobs', category: 'STORAGE', hook: 'PRESENT',
    fn: 'Netlify Blobs server store (bot runtime, cloud memory, meters)',
    evidence: ['netlify/functions/mti6-bot-runtime-store.mjs', 'netlify/functions/mti6-cloud-memory.mjs', 'src/hooks-complete-c.ts'],
    missing: 'Gateway read client seam present; live round-trip unmeasured, NOT_CONNECTED' }),
  R({ id: 'storage.cloud-memory', category: 'STORAGE', hook: 'PRESENT',
    fn: 'Encrypted cloud-memory sync client (crypto.subtle)',
    evidence: ['src/cloud-memory.ts', 'src/security/crypto-layer.ts', 'src/hooks-complete-c.ts'],
    missing: 'Sync queue/conflict logic present; sync leg unmeasured, NOT_CONNECTED' }),
  R({ id: 'storage.service-worker-cache', category: 'STORAGE', hook: 'PRESENT', connection: LOC,
    fn: 'Service worker / Cache Storage offline shell',
    evidence: ['src/pwa-offline-truth.ts', 'sw.js', 'src/hooks-complete-c.ts'],
    missing: 'Cache inventory reader present; freshness per device UNMEASURED' }),
  R({ id: 'storage.opfs-secure-enclave', category: 'STORAGE', hook: 'PRESENT', connection: LOC,
    fn: 'OPFS file storage / hardware-backed key storage',
    evidence: ['src/hooks-lane-b-storage.ts', 'src/hooks-complete-c.ts'],
    missing: 'OPFS + non-extractable key seam LOCAL_ONLY; no secure enclave in PWA' }),
];

export const AUDIT_DATE = '2026-12-23';
export const AUDIT_EXECUTION = 'DISABLED' as const;

/** Execution stays disabled by design; this audit changes nothing. */
export function canExecuteTransaction(): false { return false; }

export interface HookAuditSummary {
  total: number;
  byCategory: Record<HookCategory, number>;
  present: number; partial: number; missing: number;
  notConnected: number; recordedLiveNotRemeasured: number; localOnly: number;
}

export function functionHooksSummary(
  rows: FunctionHookRow[] = FUNCTION_HOOKS_AUDIT,
): HookAuditSummary {
  const byCategory = Object.fromEntries(
    HOOK_CATEGORIES.map((c) => [c, 0]),
  ) as Record<HookCategory, number>;
  const s: HookAuditSummary = {
    total: rows.length, byCategory, present: 0, partial: 0, missing: 0,
    notConnected: 0, recordedLiveNotRemeasured: 0, localOnly: 0,
  };
  for (const r of rows) {
    byCategory[r.category] += 1;
    if (r.hook === 'PRESENT') s.present += 1;
    else if (r.hook === 'PARTIAL') s.partial += 1;
    else s.missing += 1;
    if (r.connection === 'NOT_CONNECTED') s.notConnected += 1;
    else if (r.connection === 'RECORDED_LIVE_NOT_REMEASURED') s.recordedLiveNotRemeasured += 1;
    else s.localOnly += 1;
  }
  return s;
}

/** Honesty validator: returns problems, [] = clean. */
export function functionHooksProblems(
  rows: FunctionHookRow[] = FUNCTION_HOOKS_AUDIT,
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    if (seen.has(r.id)) problems.push(`duplicate id ${r.id}`);
    seen.add(r.id);
    if (!HOOK_CATEGORIES.includes(r.category)) problems.push(`${r.id}: bad category`);
    if (r.execution !== 'DISABLED') problems.push(`${r.id}: execution must be DISABLED`);
    if (!r.evidence.length) problems.push(`${r.id}: no evidence file`);
    if (r.hook === 'MISSING' && r.connection !== 'NOT_CONNECTED') {
      problems.push(`${r.id}: MISSING hook cannot claim a connection`);
    }
    if (r.hook !== 'PRESENT' && !r.missing) {
      problems.push(`${r.id}: PARTIAL/MISSING must name what is missing`);
    }
    if (r.connection === 'RECORDED_LIVE_NOT_REMEASURED' && r.hook !== 'PRESENT') {
      problems.push(`${r.id}: recorded-live requires a PRESENT hook`);
    }
    const blob = JSON.stringify(r);
    if (/sk-[A-Za-z0-9]|Bearer\s+[A-Za-z0-9._-]{12,}|api[_-]?key\s*[:=]\s*\S+/i.test(blob)) {
      problems.push(`${r.id}: credential-shaped value in registry`);
    }
  }
  for (const c of HOOK_CATEGORIES) {
    if (!rows.some((r) => r.category === c)) problems.push(`category ${c} empty`);
  }
  if (canExecuteTransaction() !== false) problems.push('canExecuteTransaction must return false');
  return problems;
}

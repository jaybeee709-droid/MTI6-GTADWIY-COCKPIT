/* MTI6-GTADWIY-COCKPIT — Cryptographic Bill of Materials (CBOM)
 * (PQC Phase 1, 2026-12-03)
 *
 * "You cannot upgrade what you cannot locate." (PQC intake §2)
 *
 * This registry is an INVENTORY of the crypto material the app
 * ACTUALLY uses today, read from the code. Every entry cites its
 * source file. Nothing is invented: where the app holds no keys, no
 * certificates, or no PQC, the registry says so honestly.
 *
 * SECRET NAMES ONLY, NEVER VALUES. No entry carries a key, a secret,
 * a hash value, a password, or a seed phrase — only the NAME of the
 * environment variable / store key / reference, and where it lives.
 *
 * Sources read for this registry (2026-12-03):
 *   - netlify/functions/mti6-proxy.mjs — server-side SHA-256 owner-lock
 *     verification (node:crypto createHash + timingSafeEqual).
 *   - src/security-posture-data.ts (generated from the proxy) —
 *     PROXY_ENV_NAMES: the 14 server env-var NAMES the proxy reads.
 *   - src/owner-lock.ts — Google ID token email-claim decode, the
 *     sessionStorage unlocked flag, VITE_MTI6_GOOGLE_CLIENT_ID.
 *   - src/injected-wallets.ts — wallet detection only; no signing,
 *     no keys, no requests without the owner.
 *   - js/backup.js — legacy vanilla-line encrypted backup (WebCrypto
 *     PBKDF2 210,000 iterations + AES-GCM-256). NOT deployed in the
 *     React build: not imported by src/, not referenced by index.html,
 *     publish directory is dist/ (Vite output) per netlify.toml — so
 *     it is recorded as NOT_DEPLOYED, not as live.
 *   - package.json — no crypto dependency (no noble, no tweetnacl,
 *     no ethers, no viem/wagmi). Web Crypto is browser-native.
 *   - src/ — a repo-wide search for crypto.subtle / createHash /
 *     createCipher / createSign / secp256k1 / Ed25519 found no other
 *     in-app crypto. The React line performs no in-app encryption
 *     and no in-app signing.
 *
 * Maintenance rule: when a new secret, key, certificate, or
 * algorithm is added anywhere in the app, add its NAME here in the
 * same change. When one is removed, remove it here too.
 */

import type { CryptoStatus } from './crypto-layer';

export type CbomCategory =
  | 'ALGORITHM'
  | 'HASH'
  | 'SECRET_NAME'
  | 'CERTIFICATE'
  | 'SIGNING_KEY'
  | 'SESSION_FLAG'
  | 'TRANSPORT';

/** One inventoried item. `secretName` is a NAME only, never a value. */
export interface CbomEntry {
  id: string;
  category: CbomCategory;
  /** Display name — for secrets, the env-var / key NAME. */
  name: string;
  algorithm: string | null;
  /** Where it lives / runs. */
  location: string;
  status: CryptoStatus;
  /** Who holds it: 'SERVER' | 'BROWSER' | 'GOOGLE' | 'EXTERNAL_WALLET' | 'NONE'. */
  custody: string;
  /** Source file this entry was read from. */
  source: string;
  note: string;
}

export const CBOM_ENTRIES: CbomEntry[] = [
  {
    id: 'cbom-sha256-owner-lock',
    category: 'HASH',
    name: 'MTI6_APP_LOCK_HASH',
    algorithm: 'SHA-256',
    location: 'Netlify environment (server-side); verified in netlify/functions/mti6-proxy.mjs',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'netlify/functions/mti6-proxy.mjs + src/security-posture-data.ts',
    note: 'SHA-256 hex of the app password. The proxy hashes the submitted password server-side (node:crypto createHash) and compares with timingSafeEqual. The hash VALUE never appears in the repo or the frontend; only the env-var name is recorded here.',
  },
  {
    id: 'cbom-app-lock-password-secret',
    category: 'SECRET_NAME',
    name: 'MTI6_APP_LOCK_PASSWORD',
    algorithm: 'SHA-256',
    location: 'Netlify environment (server-side fallback form of the lock secret)',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'netlify/functions/mti6-proxy.mjs + src/security-posture-data.ts',
    note: 'Alternate form of the lock secret: the proxy accepts the stored password and hashes it server-side for comparison. Name only — the value lives only in the Netlify environment.',
  },
  {
    id: 'cbom-star-api-key',
    category: 'SECRET_NAME',
    name: 'MTI6_STAR_API_KEY',
    algorithm: null,
    location: 'Netlify environment (server-side); used only by the proxy for star.chat',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'src/security-posture-data.ts + src/api-registry-catalog-1.ts',
    note: "STAR's live-model key. The frontend never holds it: the gateway reports presence only (gateway.status). STAR answers through the proxy; the key never reaches the browser, STAR's client code, or any bot module.",
  },
  {
    id: 'cbom-anthropic-api-key',
    category: 'SECRET_NAME',
    name: 'ANTHROPIC_API_KEY',
    algorithm: null,
    location: 'Netlify environment (server-side); STAR fallback provider',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'src/security-posture-data.ts + src/api-registry-catalog-1.ts',
    note: 'Claude fallback for STAR, wired but UNPROVEN (no live answer recorded). Key name only; value server-side only.',
  },
  {
    id: 'cbom-gemini-api-key',
    category: 'SECRET_NAME',
    name: 'GEMINI_API_KEY',
    algorithm: null,
    location: 'Netlify environment (server-side); STAR fallback provider',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'src/security-posture-data.ts + src/api-registry-catalog-1.ts',
    note: 'Gemini fallback for STAR, wired but UNPROVEN (no live answer recorded). Key name only; value server-side only. Not the Gemini EXCHANGE public ticker, which is keyless.',
  },
  {
    id: 'cbom-coingecko-api-key',
    category: 'SECRET_NAME',
    name: 'MTI6_COINGECKO_API_KEY',
    algorithm: null,
    location: 'Netlify environment (server-side); keyed price pipeline',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'src/security-posture-data.ts + src/api-registry-catalog-1.ts',
    note: 'Name mismatch recorded in the catalog: the proxy reads MTI6_COINGECKO_API_KEY but Netlify holds COINGECKO_API_KEY (existing Demo key). The gateway reports coingecko false; keyless public prices still flow. Name only.',
  },
  {
    id: 'cbom-geoapify-key',
    category: 'SECRET_NAME',
    name: 'MTI6_GEOAPIFY_KEY',
    algorithm: null,
    location: 'Netlify environment (server-side); geocoding primary',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'src/security-posture-data.ts',
    note: 'Placed in Netlify. Name only; value server-side only.',
  },
  {
    id: 'cbom-locationiq-key',
    category: 'SECRET_NAME',
    name: 'MTI6_LOCATIONIQ_KEY',
    algorithm: null,
    location: 'Netlify environment (server-side); geocoding fallback',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'src/security-posture-data.ts',
    note: 'Copy into Netlify still needs the owner approval (Dec 3 record). Name only; value server-side only.',
  },
  {
    id: 'cbom-transitland-api-key',
    category: 'SECRET_NAME',
    name: 'TRANSITLAND_API_KEY',
    algorithm: null,
    location: 'Netlify environment (server-side); transit data',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'src/security-posture-data.ts',
    note: 'Name only; value server-side only.',
  },
  {
    id: 'cbom-twitch-client',
    category: 'SECRET_NAME',
    name: 'MTI6_TWITCH_CLIENT_ID',
    algorithm: null,
    location: 'Netlify environment (server-side); Twitch streams',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'src/security-posture-data.ts',
    note: 'Client ID (not a secret by itself, but recorded with its secret). Name only.',
  },
  {
    id: 'cbom-twitch-client-secret',
    category: 'SECRET_NAME',
    name: 'MTI6_TWITCH_CLIENT_SECRET',
    algorithm: null,
    location: 'Netlify environment (server-side); Twitch streams',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'src/security-posture-data.ts',
    note: 'Name only; value server-side only.',
  },
  {
    id: 'cbom-windy-api-key',
    category: 'SECRET_NAME',
    name: 'MTI6_WINDY_API_KEY',
    algorithm: null,
    location: 'Netlify environment (server-side); weather/camera data',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'src/security-posture-data.ts',
    note: 'Placed in Netlify. Name only; value server-side only.',
  },
  {
    id: 'cbom-google-client-id',
    category: 'SECRET_NAME',
    name: 'VITE_MTI6_GOOGLE_CLIENT_ID',
    algorithm: null,
    location: 'Baked into the frontend build at build time (public client ID, not a secret)',
    status: 'ACTIVE',
    custody: 'BROWSER',
    source: 'src/owner-lock.ts',
    note: 'Google OAuth client ID for the owner-lock Google step. A client ID is public by design; it is not a secret and grants nothing on its own. Null when never set — the Google step then reports "not set up yet".',
  },
  {
    id: 'cbom-google-id-token',
    category: 'ALGORITHM',
    name: 'Google ID token (JWT, RS256)',
    algorithm: 'RS256',
    location: 'Google Identity Services; decoded in-browser for the email claim only',
    status: 'ACTIVE',
    custody: 'GOOGLE',
    source: 'src/owner-lock.ts',
    note: 'Owner-lock step 1: the app base64-decodes the token payload for its email claim and drops the token. The signature is verified by Google, never in-app; the token is never stored. No key material is held.',
  },
  {
    id: 'cbom-session-flag',
    category: 'SESSION_FLAG',
    name: 'mti6_owner_lock_unlocked',
    algorithm: null,
    location: 'sessionStorage (per-tab; cleared on tab close)',
    status: 'ACTIVE',
    custody: 'BROWSER',
    source: 'src/owner-lock.ts',
    note: 'A "1" flag meaning this tab passed BOTH lock steps this session. Not a secret, not a credential, not a token: it grants nothing without the session that earned it, and the password, its hash, and the Google token are never stored on the client.',
  },
  {
    id: 'cbom-tls-transport',
    category: 'TRANSPORT',
    name: 'HTTPS / TLS (Netlify hosting + /api/mti6 gateway)',
    algorithm: 'TLS-1.2+',
    location: 'Transport layer; no in-app TLS configuration exists',
    status: 'ACTIVE',
    custody: 'SERVER',
    source: 'netlify.toml',
    note: 'All gateway calls are same-origin POST /api/mti6 over HTTPS. Certificates are the host platform\'s; the app holds no certificates and pins none.',
  },
  {
    id: 'cbom-legacy-backup-pbkdf2-aesgcm',
    category: 'ALGORITHM',
    name: 'Legacy encrypted backup (PBKDF2 + AES-GCM-256)',
    algorithm: 'PBKDF2 (210,000 iters, SHA-256) + AES-GCM-256',
    location: 'js/backup.js — legacy vanilla line ONLY',
    status: 'NOT_DEPLOYED',
    custody: 'NONE',
    source: 'js/backup.js (unreferenced by src/, index.html, netlify.toml)',
    note: 'On-device encrypted backup export from the old vanilla line. NOT live in the React build: nothing imports it, index.html loads only /src/main.tsx, and Netlify publishes dist/ (Vite output). Recorded so the capability is not lost or mistaken for live — it must be deliberately ported, never silently assumed present.',
  },
  {
    id: 'cbom-wallet-signing-keys',
    category: 'SIGNING_KEY',
    name: 'Wallet signing keys (seed phrases / private keys)',
    algorithm: null,
    location: 'NONE IN APP — held only inside the user\'s external wallet',
    status: 'NONE_IN_APP',
    custody: 'EXTERNAL_WALLET',
    source: 'src/injected-wallets.ts + Master Wallet spec',
    note: 'The app holds NO seed phrases, private keys, or signing secrets — not in the frontend, GitHub, IndexedDB, localStorage, logs, or memory. Wallet detection only (EIP-1193); signing happens inside the user\'s wallet, never in the app, never by STAR, never by a bot. Connecting a wallet NEVER implies signing authority. CAN_EXECUTE = false.',
  },
  {
    id: 'cbom-certificates',
    category: 'CERTIFICATE',
    name: 'Client / pinned certificates',
    algorithm: null,
    location: 'NONE IN APP',
    status: 'NONE_IN_APP',
    custody: 'NONE',
    source: 'Repo-wide search (2026-12-03): no certificate material in src/ or netlify/functions/',
    note: 'No client certificates, no pinned certificates, no certificate inventory beyond the host platform\'s TLS certificates. If certificate pinning or mTLS is ever adopted, its entries belong here.',
  },
  {
    id: 'cbom-pqc-algorithms',
    category: 'ALGORITHM',
    name: 'Post-quantum algorithms (ML-KEM / ML-DSA / SLH-DSA)',
    algorithm: 'ML-KEM-768/1024, ML-DSA-65/87, SLH-DSA-SHA2-128s/256s',
    location: 'NONE IN APP — typed future slots only (src/security/crypto-layer.ts)',
    status: 'NOT_IMPLEMENTED',
    custody: 'NONE',
    source: 'src/security/crypto-layer.ts (PQC_ALGORITHM_SLOTS)',
    note: 'Not implemented yet. No PQC library is in package.json and Phase 1 adds none. A PQC entry becomes ACTIVE only when an implementation lands and is verified.',
  },
];

/** Honest counts for the Cryptography Center UI. */
export function cbomCounts(): Record<CryptoStatus, number> {
  const counts: Record<CryptoStatus, number> = {
    ACTIVE: 0,
    NOT_IMPLEMENTED: 0,
    NOT_DEPLOYED: 0,
    NONE_IN_APP: 0,
  };
  for (const e of CBOM_ENTRIES) counts[e.status] += 1;
  return counts;
}

/** PQC readiness, stated plainly. */
export const PQC_READINESS = {
  layer: 'DEFINED — interface + current-algorithm implementation + typed PQC slots (src/security/crypto-layer.ts)',
  algorithms: 'NOT_IMPLEMENTED — no PQC algorithm runs anywhere in the app',
  hybrid: 'NOT_IMPLEMENTED — hybrid classical + PQC mode is a typed descriptor only',
  migration: 'NOT_STARTED — no key, secret, or record has been re-encrypted or moved',
  inventory: 'COMPLETE FOR TODAY — this CBOM lists everything the code actually uses',
  dependency: 'NONE ADDED — no PQC library in package.json; Web Crypto (browser-native) only',
} as const;

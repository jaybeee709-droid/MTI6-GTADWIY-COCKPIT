/* MTI6-GTADWIY-COCKPIT — Crypto Layer (PQC Phase 1, 2026-12-03)
 *
 * Cryptographic agility, Phase 1: the INTERFACE only, plus the one
 * operation the app actually performs today (SHA-256 hashing).
 *
 * Design (from the PQC intake, 2026-12-03): every component that needs
 * cryptography asks this layer instead of calling a specific algorithm
 * directly, so the algorithm can be swapped later (v1 classical ->
 * v2 hybrid classical + PQC -> v3 full PQC) without a platform rewrite.
 *
 * What is REAL here (read from the code, not invented):
 *   - hash() is implemented with the browser Web Crypto API, SHA-256 —
 *     the same algorithm the Netlify proxy uses server-side
 *     (node:crypto createHash('sha256') + timingSafeEqual) to verify the
 *     owner-lock password in netlify/functions/mti6-proxy.mjs.
 *   - Everything else (encrypt / decrypt / sign / verify / deriveKey)
 *     is a typed slot that refuses: the React app performs NO in-app
 *     encryption, NO in-app signing, and holds NO keys. Wallet signing
 *     happens only inside the user's external wallet (EIP-1193); the
 *     app only detects wallets (src/injected-wallets.ts).
 *
 * What is NOT here:
 *   - No PQC algorithm is implemented, wired, or claimed live. The PQC
 *     slots are types + descriptors with status NOT_IMPLEMENTED.
 *   - No new dependency: Web Crypto is browser-native; package.json
 *     has no crypto library and Phase 1 adds none.
 *   - This layer is NOT wired into any call path. Nothing in src/
 *     imports it except the Security screen, which reads the
 *     descriptors for display only. Wiring is a coordinator decision
 *     for a later phase (see MTI6-PQC-Phase1-Build-2026-12-03.md).
 *
 * AI ISOLATION — READ THIS BEFORE CALLING sign():
 *   STAR and Tribe bot modules NEVER receive signing-key material.
 *   By construction, this module has no key-material type at all:
 *   there is no `KeyBytes`, no `PrivateKey`, no `SeedPhrase` type to
 *   import, and no function here accepts raw key bytes. sign() takes
 *   only a key REFERENCE (a keyId string naming a key held outside
 *   the frontend, e.g. in the user's wallet) and, in this phase,
 *   refuses outright — the signing boundary lives in the wallet, not
 *   in the app, not in STAR, not in any bot. A compromise of STAR, a
 *   bot, the UI, or the World Engine can therefore never expose a
 *   signing key through this layer, because there is no signing key
 *   here to expose. AI = advisor; the control plane / wallet =
 *   authority. (Intake §4, §7; Master Wallet spec: connecting a
 *   wallet NEVER implies signing authority; CAN_EXECUTE = false.)
 *
 * HARD RULES (locked, unchanged by this file):
 *   - No seed phrases, private keys, wallet passwords, signing
 *     secrets, or provider secrets in frontend / GitHub / IndexedDB /
 *     localStorage / logs / memory. Secret NAMES only, never values.
 *   - No financial execution. No IndexedDB version change (stays v3).
 *   - Anything not implemented is labelled "Not Implemented Yet".
 */

/** Implementation status of a crypto capability. */
export type CryptoStatus =
  | 'ACTIVE'
  | 'NOT_IMPLEMENTED'
  | 'NOT_DEPLOYED'
  | 'NONE_IN_APP';

/** Classical algorithms the app actually uses today. */
export type ClassicalAlgorithmId = 'SHA-256' | 'TLS-1.2+' | 'RS256-GOOGLE-ID-TOKEN';

/** NIST PQC standards (FIPS 203 / 204 / 205), reserved as typed
 *  future slots. No implementation exists; naming them here only
 *  fixes the vocabulary so a later phase cannot invent a second one. */
export type PqcAlgorithmId =
  | 'ML-KEM-768'
  | 'ML-KEM-1024'
  | 'ML-DSA-65'
  | 'ML-DSA-87'
  | 'SLH-DSA-SHA2-128s'
  | 'SLH-DSA-SHA2-256s';

export type AlgorithmId = ClassicalAlgorithmId | PqcAlgorithmId;

/** One algorithm slot in the layer: what it is, whether it runs. */
export interface AlgorithmSlot {
  id: AlgorithmId;
  family: 'CLASSICAL' | 'PQC';
  /** NIST standard the PQC slot would implement, when it exists. */
  standard: string | null;
  status: CryptoStatus;
  /** Where the algorithm actually runs today, or null when nowhere. */
  runsAt: string | null;
  note: string;
}

/** The current (v1, classical) algorithm set, read from the code. */
export const CURRENT_ALGORITHMS: AlgorithmSlot[] = [
  {
    id: 'SHA-256',
    family: 'CLASSICAL',
    standard: 'FIPS 180-4',
    status: 'ACTIVE',
    runsAt: 'netlify/functions/mti6-proxy.mjs (server-side, node:crypto)',
    note: 'Owner-lock password verification: SHA-256 + timingSafeEqual against MTI6_APP_LOCK_HASH. Also the hash() operation of this layer, via Web Crypto.',
  },
  {
    id: 'TLS-1.2+',
    family: 'CLASSICAL',
    standard: null,
    status: 'ACTIVE',
    runsAt: 'Netlify hosting + gateway transport (no in-app TLS config)',
    note: 'All gateway traffic is same-origin POST /api/mti6 over HTTPS. The app configures no TLS itself; transport security is provided by the host.',
  },
  {
    id: 'RS256-GOOGLE-ID-TOKEN',
    family: 'CLASSICAL',
    standard: 'RFC 7519 (JWT) / RS256',
    status: 'ACTIVE',
    runsAt: 'Google Identity Services (signature verified by Google, not by this app)',
    note: 'Owner-lock step 1: the app base64-decodes the ID token for its email claim only (src/owner-lock.ts). The token is never stored and its signature is never verified in-app.',
  },
];

/** PQC future slots. All NOT_IMPLEMENTED — vocabulary only. */
export const PQC_ALGORITHM_SLOTS: AlgorithmSlot[] = [
  {
    id: 'ML-KEM-768',
    family: 'PQC',
    standard: 'FIPS 203 (key encapsulation)',
    status: 'NOT_IMPLEMENTED',
    runsAt: null,
    note: 'Candidate for the v2 hybrid key-exchange slot. Not implemented yet.',
  },
  {
    id: 'ML-KEM-1024',
    family: 'PQC',
    standard: 'FIPS 203 (key encapsulation)',
    status: 'NOT_IMPLEMENTED',
    runsAt: null,
    note: 'Candidate for the v2 hybrid key-exchange slot (higher security category). Not implemented yet.',
  },
  {
    id: 'ML-DSA-65',
    family: 'PQC',
    standard: 'FIPS 204 (digital signatures)',
    status: 'NOT_IMPLEMENTED',
    runsAt: null,
    note: 'Candidate for the v2 hybrid signing slot. Not implemented yet.',
  },
  {
    id: 'ML-DSA-87',
    family: 'PQC',
    standard: 'FIPS 204 (digital signatures)',
    status: 'NOT_IMPLEMENTED',
    runsAt: null,
    note: 'Candidate for the v2 hybrid signing slot (higher security category). Not implemented yet.',
  },
  {
    id: 'SLH-DSA-SHA2-128s',
    family: 'PQC',
    standard: 'FIPS 205 (stateless hash-based signatures)',
    status: 'NOT_IMPLEMENTED',
    runsAt: null,
    note: 'Candidate fallback signing slot (hash-based, conservative). Not implemented yet.',
  },
  {
    id: 'SLH-DSA-SHA2-256s',
    family: 'PQC',
    standard: 'FIPS 205 (stateless hash-based signatures)',
    status: 'NOT_IMPLEMENTED',
    runsAt: null,
    note: 'Candidate fallback signing slot (higher security category). Not implemented yet.',
  },
];

/** Hybrid mode (v2): classical + PQC together. Not implemented yet. */
export interface HybridMode {
  classical: ClassicalAlgorithmId;
  pqc: PqcAlgorithmId;
  /** 'NOT_IMPLEMENTED' until a hybrid implementation lands. */
  status: CryptoStatus;
}

export const HYBRID_MODE: HybridMode = {
  classical: 'SHA-256',
  pqc: 'ML-KEM-768',
  status: 'NOT_IMPLEMENTED',
};

/** Migration stages from the intake: v1 classical, v2 hybrid, v3 PQC. */
export type MigrationStage = 'v1-classical' | 'v2-hybrid' | 'v3-full-pqc';

export interface MigrationProgress {
  stage: MigrationStage;
  /** 'NOT_STARTED' — Phase 1 is architecture only; no data migrates. */
  state: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETE';
  note: string;
}

export const MIGRATION_PROGRESS: MigrationProgress = {
  stage: 'v1-classical',
  state: 'NOT_STARTED',
  note: 'Migration not started. Phase 1 records the current algorithms and reserves the PQC slots; no key, secret, or record is re-encrypted or moved. A migration plan is a Phase 2+ decision.',
};

/** Error thrown by every Crypto Layer operation that has no live
 *  implementation in this phase. Refusing is the honest behaviour:
 *  the app must never pretend to encrypt or sign. */
export class CryptoNotImplementedError extends Error {
  constructor(operation: string) {
    super(
      `Crypto Layer: ${operation} is Not Implemented Yet — the app performs no in-app ${operation} today.`,
    );
    this.name = 'CryptoNotImplementedError';
  }
}

/**
 * The Crypto Layer interface. Every component that needs cryptography
 * asks this layer instead of calling an algorithm directly.
 *
 * - hash: implemented (Web Crypto SHA-256) — the one operation the
 *   app genuinely performs.
 * - encrypt / decrypt / deriveKey: typed slots, refuse in this phase.
 *   The legacy vanilla backup (js/backup.js, PBKDF2 + AES-GCM-256)
 *   is NOT deployed in the React build, so it is not resurrected here.
 * - sign / verify: typed slots, refuse in this phase. Signing lives
 *   behind the wallet boundary only. The keyId argument is a
 *   REFERENCE (a name), never key material — see the AI-isolation
 *   note at the top of this file. No function in this module accepts
 *   or returns raw key bytes, by design.
 */
export interface CryptoLayer {
  /** SHA-256 digest of `data`, via the browser Web Crypto API. */
  hash(data: Uint8Array): Promise<ArrayBuffer>;
  /** Not implemented yet — refuses. */
  encrypt(_data: Uint8Array): Promise<ArrayBuffer>;
  /** Not implemented yet — refuses. */
  decrypt(_data: Uint8Array): Promise<ArrayBuffer>;
  /**
   * Not implemented yet — refuses. `keyId` names a key held outside
   * the frontend; it is never key material and is never passed to
   * STAR or any bot.
   */
  sign(_keyId: string, _data: Uint8Array): Promise<ArrayBuffer>;
  /** Not implemented yet — refuses. */
  verify(_keyId: string, _data: Uint8Array, _signature: ArrayBuffer): Promise<boolean>;
  /** Not implemented yet — refuses. */
  deriveKey(_passphrase: string, _salt: Uint8Array): Promise<CryptoKey>;
}

/** The v1 (classical) implementation of the Crypto Layer. */
export function createCurrentCryptoLayer(): CryptoLayer {
  return {
    async hash(data: Uint8Array): Promise<ArrayBuffer> {
      if (typeof crypto === 'undefined' || !crypto.subtle) {
        throw new Error('Crypto Layer: Web Crypto (crypto.subtle) is unavailable in this environment.');
      }
      return crypto.subtle.digest('SHA-256', data as BufferSource);
    },
    async encrypt(): Promise<ArrayBuffer> {
      throw new CryptoNotImplementedError('encrypt');
    },
    async decrypt(): Promise<ArrayBuffer> {
      throw new CryptoNotImplementedError('decrypt');
    },
    async sign(): Promise<ArrayBuffer> {
      throw new CryptoNotImplementedError('sign');
    },
    async verify(): Promise<boolean> {
      throw new CryptoNotImplementedError('verify');
    },
    async deriveKey(): Promise<CryptoKey> {
      throw new CryptoNotImplementedError('deriveKey');
    },
  };
}

/** Descriptor of the layer itself, for the Cryptography Center UI. */
export const CRYPTO_LAYER_DESCRIPTOR = {
  version: 'v1-classical',
  hashAlgorithm: 'SHA-256' as const,
  hybrid: HYBRID_MODE,
  migration: MIGRATION_PROGRESS,
  wired: false,
  wiredNote:
    'Not wired into any call path. The Security screen reads these descriptors for display only; no component encrypts, signs, or verifies through this layer yet.',
} as const;

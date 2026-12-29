// MTI6 Owner Personal Session — model only. No values, ever, in code/logs/bots.
// Sealed owner vault: identity, ID documents, media, voice, presence.

export type CompartmentId = 'identity' | 'idDocuments' | 'media' | 'voice' | 'presence';

export interface Compartment {
  id: CompartmentId;
  label: string;
  /** Bots may see existence only; raw contents never leave the vault. */
  botVisible: 'existence-only';
  /** Derived profile may be shared with bots only if Daniel toggles it on. */
  derivedShareable: boolean;
}

export const COMPARTMENTS: Compartment[] = [
  { id: 'identity', label: 'Personal information', botVisible: 'existence-only', derivedShareable: true },
  { id: 'idDocuments', label: 'ID documents', botVisible: 'existence-only', derivedShareable: false },
  { id: 'media', label: 'Photos & videos of me', botVisible: 'existence-only', derivedShareable: false },
  { id: 'voice', label: 'Voice recorder', botVisible: 'existence-only', derivedShareable: true },
  { id: 'presence', label: 'Camera — how I look & act', botVisible: 'existence-only', derivedShareable: true },
];

/** Field labels only. Deliberately no SSN/card/password/seed/private-key. */
export const IDENTITY_FIELDS = [
  'fullName', 'preferredName', 'birthday', 'emails', 'phone',
  'mailingAddress', 'cityStateZip', 'country', 'timezone',
  'emergencyContactName', 'emergencyContactPhone',
] as const;

export const FORBIDDEN_FIELDS = [
  'ssn', 'socialSecurityNumber', 'cardNumber', 'cvv', 'password',
  'seedPhrase', 'privateKey', 'pin',
] as const;

export interface PersonalSessionState {
  ownerLockActive: boolean;
  unlocked: boolean;
  saved: Record<CompartmentId, boolean>;
  /** Daniel toggles: derived voice/presence/identity profile for bots. */
  shareDerived: Record<CompartmentId, boolean>;
  /** Sites Daniel allowlisted for tap-gated sign-in assist. */
  signInAllowlist: string[];
  /** Surfaces where bot presentation in Daniel's style is enabled. */
  mimicSurfaces: string[];
}

export const SEALED_STATE: PersonalSessionState = {
  ownerLockActive: false,
  unlocked: false,
  saved: { identity: false, idDocuments: false, media: false, voice: false, presence: false },
  shareDerived: { identity: false, idDocuments: false, media: false, voice: false, presence: false },
  signInAllowlist: [],
  mimicSurfaces: [],
};

/** What bots/STAR/workers may see. Existence + approved-derived flags only. */
export function botProjection(s: PersonalSessionState) {
  return COMPARTMENTS.map((c) => ({
    compartment: c.id,
    status: s.saved[c.id] ? 'SAVED' : 'NOT_SAVED',
    derivedProfileAvailable: Boolean(
      c.derivedShareable && s.saved[c.id] && s.shareDerived[c.id],
    ),
  }));
}

/** Fill/record UI unlocks only with active owner lock + unlocked session. */
export function canAccessVault(s: PersonalSessionState): boolean {
  return s.ownerLockActive && s.unlocked;
}

/**
 * Sign-in assist: prepare-only, allowlisted site, Daniel taps approve.
 * Secrets come from Secure Vault / protected code flow, never this vault.
 * Financial signing is never assistable.
 */
export function signInAssistDecision(
  s: PersonalSessionState,
  site: string,
  kind: 'sign-in' | 'account-create' | 'financial-sign',
  danielTappedApprove: boolean,
): 'PREPARE_ONLY' | 'REFUSED' {
  if (kind === 'financial-sign') return 'REFUSED';
  if (!s.signInAllowlist.includes(site)) return 'REFUSED';
  if (!danielTappedApprove) return 'REFUSED';
  return 'PREPARE_ONLY';
}

/**
 * Mimicry: Daniel's own bots, in his style, on surfaces he enabled,
 * always labelled as his bot. Never impersonate Daniel to third parties,
 * never impersonate anyone else, never covert.
 */
export function mimicDecision(
  s: PersonalSessionState,
  surface: string,
  target: 'own-bot-presentation' | 'impersonate-daniel' | 'impersonate-other',
): 'ALLOWED_LABELLED' | 'REFUSED' {
  if (target !== 'own-bot-presentation') return 'REFUSED';
  if (!s.mimicSurfaces.includes(surface)) return 'REFUSED';
  if (!s.shareDerived.voice && !s.shareDerived.presence) return 'REFUSED';
  return 'ALLOWED_LABELLED';
}

/** Recording: explicit press only, indicator on, Daniel himself only. */
export function recordingDecision(opts: {
  danielPressedRecord: boolean;
  indicatorVisible: boolean;
  subject: 'daniel' | 'other-person';
}): 'RECORD' | 'REFUSED' {
  if (!opts.danielPressedRecord || !opts.indicatorVisible) return 'REFUSED';
  if (opts.subject !== 'daniel') return 'REFUSED';
  return 'RECORD';
}

/** Display labels for IDENTITY_FIELDS (labels only, never values). */
export const IDENTITY_FIELD_LABELS: Record<(typeof IDENTITY_FIELDS)[number], string> = {
  fullName: 'Full name',
  preferredName: 'Preferred name',
  birthday: 'Birthday',
  emails: 'Emails',
  phone: 'Phone',
  mailingAddress: 'Mailing address',
  cityStateZip: 'City / state / ZIP',
  country: 'Country',
  timezone: 'Timezone',
  emergencyContactName: 'Emergency contact name',
  emergencyContactPhone: 'Emergency contact phone',
};

export type PersonalSessionSeal =
  | 'SEALED_OWNER_LOCK_NOT_SET_UP'
  | 'SEALED_LOCKED'
  | 'SEALED_UNKNOWN'
  | 'SEALED_STORE_NOT_CONNECTED';

/**
 * Seal derivation from the real owner-lock status (src/owner-lock.ts).
 * Fail-closed: checking / unreachable / unknown configured-ness is
 * SEALED_UNKNOWN, never open. Even an unlocked session stays sealed
 * in this package: the encrypted blob store (IndexedDB v3, no
 * migration) is a later step, so no fill/record UI is enabled and
 * nothing is stored in plaintext anywhere.
 */
export function personalSessionSeal(lock: {
  state: 'checking' | 'not-set-up' | 'locked' | 'unlocked';
  configured: boolean | null;
  unreachable: boolean;
}): { seal: PersonalSessionSeal; canFillOrRecord: false; line: string } {
  if (lock.state === 'checking' || lock.unreachable || lock.configured === null) {
    return {
      seal: 'SEALED_UNKNOWN',
      canFillOrRecord: false,
      line: 'Sealed — owner-lock state could not be checked; the vault stays closed, never open by default.',
    };
  }
  if (!lock.configured || lock.state === 'not-set-up') {
    return {
      seal: 'SEALED_OWNER_LOCK_NOT_SET_UP',
      canFillOrRecord: false,
      line: 'Sealed — activate the owner lock first (Daniel step, deferred until building is finished). Nothing can be entered or recorded yet.',
    };
  }
  if (lock.state === 'locked') {
    return {
      seal: 'SEALED_LOCKED',
      canFillOrRecord: false,
      line: 'Sealed — unlock the owner lock to reach the vault. Bots see existence only, never values.',
    };
  }
  return {
    seal: 'SEALED_STORE_NOT_CONNECTED',
    canFillOrRecord: false,
    line: 'Owner lock unlocked — encrypted vault store is not connected yet, so entry/recording stays disabled rather than storing anything in plaintext.',
  };
}

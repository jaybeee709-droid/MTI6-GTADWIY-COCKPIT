/* Wallet Depth 3 — watch-only preparation layer (Lane 8, 2026-12-15).
 *
 * Address book prepare, portfolio history from recorded snapshots
 * only, allowance risk education, and unsigned intent drafts.
 * Ships NOT_CONNECTED. CAN_EXECUTE = false: no wallet connection,
 * no signing, no sending/swapping/approving/revoking, no keys or
 * seeds anywhere. Public addresses are owner-entered and format-
 * checked only — ownership is never verified here. UNKNOWN never
 * renders as 0 or $0.00; gaps in history stay gaps.
 * Single home: web shim src/wallet-depth3.ts, mobile imports this
 * file directly. One registry, never two. */

export const WALLET_DEPTH3_DATE = '2026-12-15';
export const WALLET_DEPTH3_CAN_EXECUTE = false as const;
export const WALLET_DEPTH3_STATE = 'NOT_CONNECTED' as const;
export const WALLET_DEPTH3_LADDER =
  'MONITOR → ANALYZE → RECOMMEND → PREPARE → OWNER APPROVAL · EXECUTE: DISABLED (CAN_EXECUTE = false)';

/* ---------------- secret wall ---------------- */

/** Secret-shaped input is refused outright, before any format check.
 *  Rejected values are never stored, echoed, or logged by callers. */
export function looksLikeSecret3(input: string): boolean {
  const s = input.trim();
  if (!s) return false;
  const words = s.split(/\s+/);
  if (words.length >= 12 && words.every((w) => /^[a-z]+$/i.test(w))) return true; // mnemonic shape
  if (/^(0x)?[0-9a-fA-F]{64}$/.test(s)) return true; // raw private-key shape
  if (/^(xprv|seed|mnemonic|private[-\s]?key)/i.test(s)) return true;
  return false;
}

export const SECRET_REFUSAL =
  'REFUSED: that looks like a seed phrase or private key. MTI6 never accepts, stores, or displays secrets — public addresses only. It was not saved.';

/* ---------------- A. Address book prepare ---------------- */

export type ChainFamily = 'EVM' | 'SOLANA' | 'BITCOIN' | 'OTHER';
export type FormatStatus = 'FORMAT_VALID' | 'FORMAT_UNVERIFIED' | 'CHECKSUM_INVALID';

export interface AddressBookEntry {
  id: string;
  label: string;
  chainFamily: ChainFamily;
  /** Owner-entered chain name (e.g. "Base") — unverified. */
  chainLabel: string | null;
  /** Public address only. Never a key, seed, or recovery phrase. */
  publicAddress: string;
  formatStatus: FormatStatus;
  ownershipStatus: 'NOT_VERIFIED';
  connectionStatus: 'NOT_CONNECTED';
  tags: string[];
  note: string | null;
  source: 'OWNER_ENTERED';
  createdAt: number;
  updatedAt: number;
  archivedAt: number | null;
}

export const ADDRESS_TAGS = ['Savings', 'Trading', 'Watch', 'Do Not Touch'] as const;

const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const SOLANA_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const BTC_BECH32 = /^bc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{11,71}$/i;
const BTC_LEGACY = /^[13][1-9A-HJ-NP-Za-km-z]{25,34}$/;

export type AddressFormatCheck =
  | { ok: true; chainFamily: ChainFamily; formatStatus: FormatStatus }
  | { ok: false; reason: string; secret?: true };

/** Format only — never ownership, balance, or safety. */
export function checkAddressFormat(input: string): AddressFormatCheck {
  const s = input.trim();
  if (!s) return { ok: false, reason: 'Enter a public address.' };
  if (looksLikeSecret3(s)) return { ok: false, reason: SECRET_REFUSAL, secret: true };
  if (EVM_ADDRESS.test(s)) {
    const hex = s.slice(2);
    const mixed = /[a-f]/.test(hex) && /[A-F]/.test(hex);
    // Mixed case claims an EIP-55 checksum we do not verify here;
    // label it unverified rather than asserting validity.
    return { ok: true, chainFamily: 'EVM', formatStatus: mixed ? 'FORMAT_UNVERIFIED' : 'FORMAT_VALID' };
  }
  if (BTC_BECH32.test(s)) {
    return { ok: true, chainFamily: 'BITCOIN', formatStatus: 'FORMAT_VALID' };
  }
  // Base58 shapes overlap: legacy BTC (26–35) vs Solana (32–44).
  // Short legacy shapes are BTC; 32+ base58 reads Solana (the
  // platform's existing registry kind) — format label only either way.
  if (BTC_LEGACY.test(s) && s.length < 32) {
    return { ok: true, chainFamily: 'BITCOIN', formatStatus: 'FORMAT_VALID' };
  }
  if (SOLANA_ADDRESS.test(s)) {
    return { ok: true, chainFamily: 'SOLANA', formatStatus: 'FORMAT_VALID' };
  }
  return { ok: false, reason: 'Not a recognisable EVM (0x…), Solana, or Bitcoin public address format.' };
}

export function makeAddressBookEntry(input: {
  label: string;
  publicAddress: string;
  chainLabel?: string;
  tags?: string[];
  note?: string;
}, now = Date.now()): { entry: AddressBookEntry } | { error: string; secret?: true } {
  const check = checkAddressFormat(input.publicAddress);
  if (!check.ok) return { error: check.reason, secret: check.secret };
  const note = (input.note ?? '').trim();
  if (note && looksLikeSecret3(note)) return { error: SECRET_REFUSAL, secret: true };
  const addr = input.publicAddress.trim();
  return {
    entry: {
      id: `addr-${now.toString(36)}-${addr.slice(-6).toLowerCase()}`,
      label: input.label.trim() || `${check.chainFamily} address`,
      chainFamily: check.chainFamily,
      chainLabel: (input.chainLabel ?? '').trim() || null,
      publicAddress: addr,
      formatStatus: check.formatStatus,
      ownershipStatus: 'NOT_VERIFIED',
      connectionStatus: 'NOT_CONNECTED',
      tags: (input.tags ?? []).filter((t) => (ADDRESS_TAGS as readonly string[]).includes(t)),
      note: note || null,
      source: 'OWNER_ENTERED',
      createdAt: now,
      updatedAt: now,
      archivedAt: null,
    },
  };
}

export function findDuplicateAddress(
  entries: AddressBookEntry[], publicAddress: string,
): AddressBookEntry | null {
  const s = publicAddress.trim().toLowerCase();
  return entries.find((e) => !e.archivedAt && e.publicAddress.toLowerCase() === s) ?? null;
}

export function truncateAddress(addr: string): string {
  return addr.length > 14 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr;
}

/* ---------------- B. Portfolio history — recorded only ---------------- */

export interface SnapshotAsset {
  symbol: string;
  /** null = UNKNOWN, never 0 for missing. */
  amount: number | null;
  valueUsd: number | null;
}

export interface PortfolioSnapshot {
  id: string;
  recordedAt: number;
  source: string;
  completeness: 'COMPLETE' | 'PARTIAL' | 'UNKNOWN';
  /** null = UNKNOWN. A missing total is never charted as $0. */
  totalValueUsd: number | null;
  addressEntryIds: string[];
  assets: SnapshotAsset[];
  note: string | null;
}

/** Owner-recorded snapshot: total is derived only when every asset
 *  value is present; otherwise PARTIAL with total UNKNOWN. */
export function makeSnapshot(input: {
  assets: SnapshotAsset[];
  addressEntryIds?: string[];
  note?: string;
  source?: string;
}, now = Date.now()): { snapshot: PortfolioSnapshot } | { error: string } {
  if (!input.assets.length) return { error: 'Record at least one asset, or history stays UNKNOWN.' };
  for (const a of input.assets) {
    if (!a.symbol.trim()) return { error: 'Every recorded asset needs a symbol.' };
    if (a.amount !== null && (!Number.isFinite(a.amount) || a.amount < 0)) {
      return { error: `Amount for ${a.symbol} must be a non-negative number or UNKNOWN.` };
    }
    if (a.valueUsd !== null && (!Number.isFinite(a.valueUsd) || a.valueUsd < 0)) {
      return { error: `Value for ${a.symbol} must be a non-negative number or UNKNOWN.` };
    }
  }
  const complete = input.assets.every((a) => a.valueUsd !== null);
  return {
    snapshot: {
      id: `snap-${now.toString(36)}`,
      recordedAt: now,
      source: input.source ?? 'OWNER_RECORDED',
      completeness: complete ? 'COMPLETE' : 'PARTIAL',
      totalValueUsd: complete
        ? input.assets.reduce((sum, a) => sum + (a.valueUsd as number), 0)
        : null,
      addressEntryIds: input.addressEntryIds ?? [],
      assets: input.assets.map((a) => ({ ...a, symbol: a.symbol.trim().toUpperCase() })),
      note: (input.note ?? '').trim() || null,
    },
  };
}

export interface ChartPoint { recordedAt: number; totalValueUsd: number; snapshotId: string }
export interface HistorySeries {
  /** Chartable points: COMPLETE snapshots with a recorded total only. */
  points: ChartPoint[];
  /** Gaps between consecutive chartable points, preserved not filled. */
  gaps: { from: number; to: number }[];
  partialCount: number;
  unknownCount: number;
  verdict: 'NO_RECORDED_SNAPSHOTS' | 'ONE_POINT_NOT_A_TREND' | 'RECORDED_SERIES';
}

const GAP_MS = 36 * 60 * 60 * 1000; // >36h between points is a named gap

export function historySeries(snapshots: PortfolioSnapshot[]): HistorySeries {
  const sorted = [...snapshots].sort((a, b) => a.recordedAt - b.recordedAt);
  const points: ChartPoint[] = sorted
    .filter((s) => s.completeness === 'COMPLETE' && s.totalValueUsd !== null)
    .map((s) => ({ recordedAt: s.recordedAt, totalValueUsd: s.totalValueUsd as number, snapshotId: s.id }));
  const gaps: { from: number; to: number }[] = [];
  for (let i = 1; i < points.length; i++) {
    if (points[i].recordedAt - points[i - 1].recordedAt > GAP_MS) {
      gaps.push({ from: points[i - 1].recordedAt, to: points[i].recordedAt });
    }
  }
  return {
    points,
    gaps,
    partialCount: sorted.filter((s) => s.completeness === 'PARTIAL').length,
    unknownCount: sorted.filter((s) => s.completeness === 'UNKNOWN' || s.totalValueUsd === null).length,
    verdict: points.length === 0
      ? 'NO_RECORDED_SNAPSHOTS'
      : points.length === 1 ? 'ONE_POINT_NOT_A_TREND' : 'RECORDED_SERIES',
  };
}

/** Change only between two comparable COMPLETE recorded snapshots. */
export function recordedChange(snapshots: PortfolioSnapshot[]):
  | { state: 'UNKNOWN'; reason: string }
  | { state: 'RECORDED'; fromAt: number; toAt: number; deltaUsd: number } {
  const { points } = historySeries(snapshots);
  if (points.length < 2) {
    return { state: 'UNKNOWN', reason: 'Change: UNKNOWN — fewer than two comparable complete recorded snapshots.' };
  }
  const first = points[0];
  const last = points[points.length - 1];
  return {
    state: 'RECORDED', fromAt: first.recordedAt, toAt: last.recordedAt,
    deltaUsd: last.totalValueUsd - first.totalValueUsd,
  };
}

/* ---------------- C. Allowance risk education ---------------- */

export interface AllowanceModule {
  id: string;
  title: string;
  lines: string[];
}

export const ALLOWANCE_MODULES: AllowanceModule[] = [
  {
    id: 'what-is-approval',
    title: 'What is an approval?',
    lines: [
      'An approval lets a contract (the spender) move a token from your wallet, up to an amount you allowed.',
      'Approving is not the same as sending. The risk stays until the allowance is used up or revoked.',
      'MTI6 explains and links out — it never approves or revokes anything.',
    ],
  },
  {
    id: 'risk-patterns',
    title: 'Risk patterns',
    lines: [
      'Unlimited approval: “unlimited” means the spender can move any amount of that token, now and later.',
      'Unknown spender: if you do not recognise the contract, treat the approval as high caution.',
      'Old approvals: approvals from apps you no longer use can still be active.',
      'Savings wallet: keep savings wallets away from everyday app approvals.',
      'Fake revoke sites: scammers copy revoke tools. Only use links you trust and check the address carefully.',
      'A signature can also authorise moves. Read what you sign, outside MTI6.',
    ],
  },
  {
    id: 'how-revoking-works',
    title: 'How revoking works (education only)',
    lines: [
      'Check allowances in a trusted external tool.',
      'Identify the spender, token, and amount.',
      'Revoke or reduce in your own wallet — you sign, you control it.',
      'Confirm on-chain in an explorer.',
      'MTI6 cannot revoke for you and will never ask for your seed phrase.',
    ],
  },
];

/** Links out only. MTI6 embeds no revoke/approve control. */
export const ALLOWANCE_LINKS_OUT = [
  { label: 'Revoke.cash — check allowances externally ↗', url: 'https://revoke.cash' },
  { label: 'Etherscan token approvals checker ↗', url: 'https://etherscan.io/tokenapprovalchecker' },
] as const;

export interface AllowanceEducationState {
  modulesCompleted: string[];
  connectionStatus: 'NOT_CONNECTED';
  executionStatus: 'DISABLED';
}

export function allowanceEducationState(completed: string[]): AllowanceEducationState {
  const known = new Set(ALLOWANCE_MODULES.map((m) => m.id));
  return {
    modulesCompleted: [...new Set(completed.filter((id) => known.has(id)))],
    connectionStatus: 'NOT_CONNECTED',
    executionStatus: 'DISABLED',
  };
}

/* ---------------- D. Unsigned intent drafts ---------------- */

export type IntentType = 'SEND' | 'SWAP' | 'STAKE' | 'BRIDGE' | 'OTHER';
export type DraftStatus =
  | 'DRAFT' | 'IN_REVIEW' | 'OWNER_REVIEWED' | 'READY_FOR_EXTERNAL_DECISION'
  | 'ARCHIVED' | 'EXPIRED' | 'REJECTED_BY_OWNER';

export interface DraftChecklist {
  destinationChecked: boolean;
  amountChecked: boolean;
  networkChecked: boolean;
  notSavingsByMistake: boolean;
  understandsNoExecution: boolean;
}

export const EMPTY_CHECKLIST: DraftChecklist = {
  destinationChecked: false, amountChecked: false, networkChecked: false,
  notSavingsByMistake: false, understandsNoExecution: false,
};

export interface UnsignedIntentDraft {
  id: string;
  intentType: IntentType;
  fromAddressEntryId: string | null;
  toLabel: string | null;
  toPublicAddress: string | null;
  toFormatStatus: FormatStatus | null;
  assetSymbol: string | null;
  /** null = UNKNOWN, never 0-filled. */
  amount: number | null;
  chainLabel: string | null;
  reason: string | null;
  checklist: DraftChecklist;
  status: DraftStatus;
  signed: false;
  executed: false;
  canExecute: false;
  createdAt: number;
  updatedAt: number;
  expiresAt: number;
}

export const INTENT_DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function makeIntentDraft(input: {
  intentType: IntentType;
  fromAddressEntryId?: string | null;
  toLabel?: string;
  toPublicAddress?: string;
  assetSymbol?: string;
  amount?: number | null;
  chainLabel?: string;
  reason?: string;
}, now = Date.now()): { draft: UnsignedIntentDraft } | { error: string; secret?: true } {
  let toFormatStatus: FormatStatus | null = null;
  const toAddr = (input.toPublicAddress ?? '').trim();
  if (toAddr) {
    const check = checkAddressFormat(toAddr);
    if (!check.ok) return { error: check.reason, secret: check.secret };
    toFormatStatus = check.formatStatus;
  }
  const reason = (input.reason ?? '').trim();
  if (reason && looksLikeSecret3(reason)) return { error: SECRET_REFUSAL, secret: true };
  if (input.amount != null && (!Number.isFinite(input.amount) || input.amount <= 0)) {
    return { error: 'Amount must be a positive number or UNKNOWN (leave blank).' };
  }
  return {
    draft: {
      id: `intent-${now.toString(36)}`,
      intentType: input.intentType,
      fromAddressEntryId: input.fromAddressEntryId ?? null,
      toLabel: (input.toLabel ?? '').trim() || null,
      toPublicAddress: toAddr || null,
      toFormatStatus,
      assetSymbol: (input.assetSymbol ?? '').trim().toUpperCase() || null,
      amount: input.amount ?? null,
      chainLabel: (input.chainLabel ?? '').trim() || null,
      reason: reason || null,
      checklist: { ...EMPTY_CHECKLIST },
      status: 'DRAFT',
      signed: false,
      executed: false,
      canExecute: false,
      createdAt: now,
      updatedAt: now,
      expiresAt: now + INTENT_DRAFT_TTL_MS,
    },
  };
}

export function checklistComplete(c: DraftChecklist): boolean {
  return Object.values(c).every(Boolean);
}

/** Ladder moves through preparation states only. There is no
 *  execute/sign/send transition; terminal side-states stay terminal. */
export function advanceDraft(
  draft: UnsignedIntentDraft, next: DraftStatus, now = Date.now(),
): { draft: UnsignedIntentDraft } | { error: string } {
  const terminal: DraftStatus[] = ['ARCHIVED', 'EXPIRED', 'REJECTED_BY_OWNER'];
  if (terminal.includes(draft.status)) return { error: `${draft.status} drafts do not move.` };
  if (next === 'OWNER_REVIEWED' || next === 'READY_FOR_EXTERNAL_DECISION') {
    if (!checklistComplete(draft.checklist)) {
      return { error: 'Complete the review checklist first — destination, amount, network, savings check, no-execution understanding.' };
    }
  }
  const order: DraftStatus[] = ['DRAFT', 'IN_REVIEW', 'OWNER_REVIEWED', 'READY_FOR_EXTERNAL_DECISION'];
  if (order.includes(next) && order.indexOf(next) < order.indexOf(draft.status)) {
    return { error: 'Drafts move forward through review, or to archived/rejected — never silently backward.' };
  }
  return { draft: { ...draft, status: next, updatedAt: now } };
}

export function draftStateAt(draft: UnsignedIntentDraft, now = Date.now()): DraftStatus {
  const terminal: DraftStatus[] = ['ARCHIVED', 'REJECTED_BY_OWNER'];
  if (!terminal.includes(draft.status) && now > draft.expiresAt) return 'EXPIRED';
  return draft.status;
}

/** STAR review strip: summarises recorded fields and missing ones. */
export function starDraftReview(draft: UnsignedIntentDraft): string {
  const parts: string[] = [];
  parts.push(draft.toPublicAddress
    ? `Destination format ${draft.toFormatStatus === 'FORMAT_VALID' ? 'valid' : 'unverified'} (ownership not verified).`
    : 'Destination UNKNOWN.');
  parts.push(draft.amount !== null
    ? `Amount set: ${draft.amount} ${draft.assetSymbol ?? '(asset UNKNOWN)'}.`
    : 'Amount UNKNOWN.');
  parts.push(draft.chainLabel
    ? `Network “${draft.chainLabel}” owner-entered, not verified.`
    : 'Network UNKNOWN.');
  parts.push(checklistComplete(draft.checklist)
    ? 'Checklist complete.'
    : 'Checklist incomplete.');
  parts.push('Unsigned, not sent. This draft cannot execute in MTI6 — owner decides in their own wallet.');
  return parts.join(' ');
}

/* ---------------- persistence (owner-entered public data only) ---------------- */

const ADDRESS_BOOK_KEY = 'mti6_wallet_address_book_v1';
const SNAPSHOTS_KEY = 'mti6_wallet_snapshots_v1';
const DRAFTS_KEY = 'mti6_wallet_intent_drafts_v1';
const EDUCATION_KEY = 'mti6_wallet_allowance_education_v1';
export const WALLET_DEPTH3_CAPS = { addresses: 100, snapshots: 500, drafts: 100 } as const;

function storageGet(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch { return null; }
}
function storageSet(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch { /* storage unavailable — stays in-session */ }
}

export function loadAddressBook(): AddressBookEntry[] {
  try {
    const parsed = JSON.parse(storageGet(ADDRESS_BOOK_KEY) ?? '[]') as AddressBookEntry[];
    return Array.isArray(parsed)
      ? parsed.filter((e) => e && checkAddressFormat(e.publicAddress).ok).slice(0, WALLET_DEPTH3_CAPS.addresses)
      : [];
  } catch { return []; }
}
export function saveAddressBook(entries: AddressBookEntry[]): AddressBookEntry[] {
  const kept = entries.filter((e) => checkAddressFormat(e.publicAddress).ok).slice(0, WALLET_DEPTH3_CAPS.addresses);
  storageSet(ADDRESS_BOOK_KEY, JSON.stringify(kept));
  return kept;
}
export function loadSnapshots(): PortfolioSnapshot[] {
  try {
    const parsed = JSON.parse(storageGet(SNAPSHOTS_KEY) ?? '[]') as PortfolioSnapshot[];
    return Array.isArray(parsed) ? parsed.filter((s) => s && Number.isFinite(s.recordedAt)).slice(-WALLET_DEPTH3_CAPS.snapshots) : [];
  } catch { return []; }
}
export function saveSnapshots(snaps: PortfolioSnapshot[]): PortfolioSnapshot[] {
  const kept = snaps.slice(-WALLET_DEPTH3_CAPS.snapshots);
  storageSet(SNAPSHOTS_KEY, JSON.stringify(kept));
  return kept;
}
export function loadIntentDrafts(): UnsignedIntentDraft[] {
  try {
    const parsed = JSON.parse(storageGet(DRAFTS_KEY) ?? '[]') as UnsignedIntentDraft[];
    return Array.isArray(parsed)
      ? parsed.filter((d) => d && d.signed === false && d.executed === false && d.canExecute === false)
        .slice(0, WALLET_DEPTH3_CAPS.drafts)
      : [];
  } catch { return []; }
}
export function saveIntentDrafts(drafts: UnsignedIntentDraft[]): UnsignedIntentDraft[] {
  const kept = drafts.slice(0, WALLET_DEPTH3_CAPS.drafts);
  storageSet(DRAFTS_KEY, JSON.stringify(kept));
  return kept;
}
export function loadEducation(): AllowanceEducationState {
  try {
    const parsed = JSON.parse(storageGet(EDUCATION_KEY) ?? '[]') as string[];
    return allowanceEducationState(Array.isArray(parsed) ? parsed : []);
  } catch { return allowanceEducationState([]); }
}
export function saveEducation(state: AllowanceEducationState): AllowanceEducationState {
  storageSet(EDUCATION_KEY, JSON.stringify(state.modulesCompleted));
  return state;
}

/* ---------------- summary + self-check ---------------- */

export function walletDepth3Summary(input?: {
  addresses?: AddressBookEntry[];
  snapshots?: PortfolioSnapshot[];
  drafts?: UnsignedIntentDraft[];
  education?: AllowanceEducationState;
}) {
  const addresses = (input?.addresses ?? []).filter((e) => !e.archivedAt);
  const snapshots = input?.snapshots ?? [];
  const drafts = input?.drafts ?? [];
  const series = historySeries(snapshots);
  return {
    state: WALLET_DEPTH3_STATE,
    canExecute: WALLET_DEPTH3_CAN_EXECUTE,
    ladder: WALLET_DEPTH3_LADDER,
    addressesPrepared: addresses.length,
    snapshotsRecorded: snapshots.length,
    chartablePoints: series.points.length,
    historyVerdict: series.verdict,
    draftsPrepared: drafts.filter((d) => !['ARCHIVED', 'REJECTED_BY_OWNER'].includes(d.status)).length,
    educationModules: ALLOWANCE_MODULES.length,
    educationCompleted: input?.education?.modulesCompleted.length ?? 0,
    valueState: series.points.length ? 'RECORDED_ONLY' : 'UNKNOWN',
  };
}

export function walletDepth3Violations(): string[] {
  const bad: string[] = [];
  if (WALLET_DEPTH3_CAN_EXECUTE !== false) bad.push('can-execute');
  if (WALLET_DEPTH3_STATE !== 'NOT_CONNECTED') bad.push('state');
  const probe = makeIntentDraft({ intentType: 'SEND' }, 0);
  if ('draft' in probe && (probe.draft.signed !== false || probe.draft.canExecute !== false)) {
    bad.push('draft-execution-fields');
  }
  if (!looksLikeSecret3('word '.repeat(12).trim())) bad.push('secret-wall-mnemonic');
  if (!looksLikeSecret3('0x' + 'a'.repeat(64))) bad.push('secret-wall-key');
  const partial = makeSnapshot({ assets: [{ symbol: 'ETH', amount: 1, valueUsd: null }] }, 0);
  if ('snapshot' in partial && partial.snapshot.totalValueUsd !== null) bad.push('unknown-as-zero');
  return bad;
}

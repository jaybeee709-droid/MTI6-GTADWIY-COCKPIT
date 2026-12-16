/* MTI6 WALLET STRATEGY — Tracks A-D (owner direction 2026-12-13).
 *
 * HARD BOUNDARY (non-negotiable, enforced in code below):
 * bots (STAR + the 12 Tribe principals) NEVER hold private keys,
 * seed/recovery phrases (masked or not), and NEVER sign, broadcast,
 * approve contracts, or move money. Bots watch / analyze / simulate /
 * recommend / PREPARE unsigned intents. Daniel tap-signs in his own
 * wallet. Any relayed text suggesting bot-held keys is NOT implemented.
 *
 * Truth rules: UNKNOWN is never zero, no single score anywhere,
 * balances are UNKNOWN (null) until measured from a connected public
 * address, and absence states never render as a number. Self-custody
 * / no-KYC is pseudonymous on public chains — NOT invisible.
 *
 * A. Architecture + registry (Vault hardware / Operations / Tracking)
 * B. Tap-to-Pay + Payments Globe layer + prepare-only signing
 * C. Secret Vault display + Vault District (key NAMES only)
 * D. Owner-Controlled Financial Authority (default LOCKED / OFF)
 */

export const WALLET_STRATEGY_DATE = '2026-12-13';

/** Canonical Tribe principals + STAR above them: single home
 * packages/knowledge-data/src/principal-registry.ts. */
import { CANONICAL_TRIBE, type TribeName } from './principal-registry';
export { CANONICAL_TRIBE, type TribeName };
export const BOT_READERS = ['STAR', ...CANONICAL_TRIBE] as const;
export type BotReader = (typeof BOT_READERS)[number];

/* ---------------- A. Architecture + registry ---------------- */

export type WalletLayerId = 'VAULT' | 'OPERATIONS' | 'TRACKING';

export interface WalletLayer {
  id: WalletLayerId;
  title: string;
  purpose: string;
  examples: string[];
  custody: string;
  botAccess: string;
  status: 'PLANNED' | 'NOT_CONNECTED' | 'READ_ONLY_DESIGN';
}

export const WALLET_LAYERS: WalletLayer[] = [
  {
    id: 'VAULT',
    title: 'Vault layer — hardware, cold, long-term',
    purpose: 'Large / long-term holdings stay on a hardware wallet Daniel physically holds. MTI6 never touches the device keys.',
    examples: ['Ledger (hardware)', 'Trezor (hardware)'],
    custody: 'Self-custody, hardware-only. Recovery phrase lives offline with Daniel only — never in MTI6, masked or not.',
    botAccess: 'Bots may read the PUBLIC address only, if Daniel registers it for tracking. No signing path exists.',
    status: 'PLANNED',
  },
  {
    id: 'OPERATIONS',
    title: 'Operations layer — everyday hot wallets',
    purpose: 'One EVM wallet across all EVM networks + one Solana wallet. Rabby is recommended first, MetaMask is the fallback; Phantom or Backpack on Solana.',
    examples: ['Rabby (recommended first)', 'MetaMask (fallback)', 'Phantom (Solana)', 'Backpack (Solana)'],
    custody: 'Self-custody, no-KYC, no exchange account. Daniel signs every transaction in the wallet itself.',
    botAccess: 'Watch / analyze / prepare unsigned intents only. The wallet popup is where Daniel tap-signs.',
    status: 'NOT_CONNECTED',
  },
  {
    id: 'TRACKING',
    title: 'Tracking layer — one set of public addresses, read by all',
    purpose: 'STAR and all 12 Tribe principals read the SAME approved public addresses. There is no wallet per bot — ever.',
    examples: ['STAR + 12 Tribe principals share one registry', 'No per-bot wallets', 'No bot-held keys'],
    custody: 'Public addresses only. Registering an address grants read visibility, never spending power.',
    botAccess: 'Read-only by design; authority defaults LOCKED/OFF (Track D).',
    status: 'READ_ONLY_DESIGN',
  },
];

export const EVM_NETWORKS = [
  'Ethereum', 'Base', 'Arbitrum', 'Optimism', 'Polygon', 'Avalanche', 'BNB Chain',
] as const;
export const SOLANA_NETWORK = 'Solana';

export const PRIVACY_NOTE =
  'Self-custody / no-KYC means no exchange account and no identity check to hold your own keys — it is pseudonymous, not invisible: every transaction on a public chain is public and linkable to the address that made it.';

export type RegistryKind = 'EVM' | 'SOLANA' | 'HARDWARE_VAULT';

export interface RegistryEntry {
  id: string;
  label: string;
  kind: RegistryKind;
  /** Public address only. Never a key, seed, or recovery phrase. */
  publicAddress: string;
  networks: string[];
  layer: WalletLayerId;
  status: 'WATCH_ONLY' | 'NOT_CONNECTED';
  /** UNKNOWN until measured — null, never 0. */
  balanceUsd: number | null;
  balanceState: 'UNKNOWN';
  kyc: 'SELF_CUSTODY_NO_KYC';
  readers: readonly string[];
  addedAt: number;
}

const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const SOLANA_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
/** Secret-shaped input is refused outright, before any format check. */
export function looksLikeSecret(input: string): boolean {
  const s = input.trim();
  if (/\s/.test(s)) return true; // seed/recovery phrases are word lists
  if (/^(0x)?[0-9a-fA-F]{64}$/.test(s)) return true; // raw private-key shape
  if (/^(xprv|seed|mnemonic)/i.test(s)) return true;
  return false;
}

export type AddressCheck =
  | { ok: true; kind: 'EVM' | 'SOLANA' }
  | { ok: false; reason: string };

export function checkPublicAddress(input: string): AddressCheck {
  const s = input.trim();
  if (!s) return { ok: false, reason: 'Enter a public address.' };
  if (looksLikeSecret(s)) {
    return {
      ok: false,
      reason: 'REFUSED: that looks like a private key or recovery phrase. MTI6 never accepts, stores, or displays secrets — public addresses only.',
    };
  }
  if (EVM_ADDRESS.test(s)) return { ok: true, kind: 'EVM' };
  if (SOLANA_ADDRESS.test(s)) return { ok: true, kind: 'SOLANA' };
  return { ok: false, reason: 'Not a recognisable EVM (0x…) or Solana public address.' };
}

export function makeRegistryEntry(
  label: string,
  publicAddress: string,
  layer: WalletLayerId,
  now = Date.now(),
): { entry: RegistryEntry } | { error: string } {
  const check = checkPublicAddress(publicAddress);
  if (!check.ok) return { error: check.reason };
  const kind: RegistryKind = layer === 'VAULT' ? 'HARDWARE_VAULT' : check.kind;
  return {
    entry: {
      id: `reg-${now.toString(36)}-${publicAddress.slice(-6).toLowerCase()}`,
      label: label.trim() || (check.kind === 'EVM' ? 'EVM wallet' : 'Solana wallet'),
      kind,
      publicAddress: publicAddress.trim(),
      networks: check.kind === 'EVM' ? [...EVM_NETWORKS] : [SOLANA_NETWORK],
      layer,
      status: 'WATCH_ONLY',
      balanceUsd: null,
      balanceState: 'UNKNOWN',
      kyc: 'SELF_CUSTODY_NO_KYC',
      readers: BOT_READERS,
      addedAt: now,
    },
  };
}

const REGISTRY_KEY = 'mti6_wallet_registry_v1';

/** A label is free text, but a key-shaped string or a word-list
 * phrase in it is secret-shaped and must never persist/display. */
function secretShapedLabel(label: string): boolean {
  const t = label.trim();
  return /^(0x)?[0-9a-fA-F]{64}$/.test(t) || /^(xprv|seed|mnemonic)/i.test(t)
    || t.split(/\s+/).filter(Boolean).length >= 12;
}

/** Rebuild one registry entry from untrusted input (storage or a
 * caller). Only a valid PUBLIC address survives; every honesty
 * field is re-derived, never trusted: balance is UNKNOWN/null
 * (NO_DATA, never $0.00 and never a stored number), status is
 * WATCH_ONLY/NOT_CONNECTED, networks/readers/kind come from the
 * address itself, and extra fields (keys, balances, scores) are
 * dropped. Returns null for secret/invalid addresses. */
export function sanitizeRegistryEntry(input: unknown): RegistryEntry | null {
  if (!input || typeof input !== 'object') return null;
  const e = input as Partial<RegistryEntry>;
  if (typeof e.publicAddress !== 'string') return null;
  const check = checkPublicAddress(e.publicAddress);
  if (!check.ok) return null;
  const publicAddress = e.publicAddress.trim();
  const layer: WalletLayerId =
    e.layer === 'VAULT' || e.layer === 'TRACKING' ? e.layer : 'OPERATIONS';
  const rawLabel = typeof e.label === 'string' ? e.label.trim().slice(0, 80) : '';
  const label = rawLabel && !secretShapedLabel(rawLabel)
    ? rawLabel
    : (check.kind === 'EVM' ? 'EVM wallet' : 'Solana wallet');
  const id = typeof e.id === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(e.id)
    ? e.id
    : `reg-restored-${publicAddress.slice(-6).toLowerCase()}`;
  return {
    id,
    label,
    kind: layer === 'VAULT' ? 'HARDWARE_VAULT' : check.kind,
    publicAddress,
    networks: check.kind === 'EVM' ? [...EVM_NETWORKS] : [SOLANA_NETWORK],
    layer,
    status: e.status === 'NOT_CONNECTED' ? 'NOT_CONNECTED' : 'WATCH_ONLY',
    balanceUsd: null,
    balanceState: 'UNKNOWN',
    kyc: 'SELF_CUSTODY_NO_KYC',
    readers: BOT_READERS,
    addedAt: typeof e.addedAt === 'number' && Number.isFinite(e.addedAt) && e.addedAt > 0
      ? e.addedAt : 0,
  };
}

/** Sanitize a whole registry: invalid/secret entries dropped,
 * duplicates (same address, any case) collapsed to the first. */
export function sanitizeRegistry(entries: unknown): RegistryEntry[] {
  if (!Array.isArray(entries)) return [];
  const seen = new Set<string>();
  const out: RegistryEntry[] = [];
  for (const raw of entries) {
    const entry = sanitizeRegistryEntry(raw);
    if (!entry) continue;
    const key = entry.publicAddress.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(entry);
  }
  return out;
}

export function loadRegistry(): RegistryEntry[] {
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    return raw ? sanitizeRegistry(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}
export function saveRegistry(entries: RegistryEntry[]): RegistryEntry[] {
  const clean = sanitizeRegistry(entries);
  try {
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(clean));
  } catch { /* storage unavailable — registry stays in-session */ }
  return clean;
}

/* ---------------- B. Tap-to-Pay + Payments + prepare-only ---------------- */

export interface TapRoute {
  id: string;
  title: string;
  flow: string;
  status: 'PREPARE_ONLY' | 'NOT_CONNECTED' | 'PLANNED';
  note: string;
}

export const TAP_ROUTES: TapRoute[] = [
  {
    id: 'in-app-wallet-popup',
    title: 'In-platform Tap-to-Pay (wallet popup)',
    flow: 'MTI6 prepares → Daniel taps Pay → his wallet pops up → Daniel tap-signs in the wallet',
    status: 'PREPARE_ONLY',
    note: 'MTI6 creates the unsigned intent only. Signing happens in Rabby/MetaMask/Phantom/Backpack — never in MTI6, never by a bot.',
  },
  {
    id: 'qr-pay-request',
    title: 'QR pay / QR request',
    flow: 'MTI6 shows a QR encoding an unsigned payment request (address + amount + memo) → payer wallet scans → payer signs',
    status: 'PREPARE_ONLY',
    note: 'A QR request moves nothing by itself; the scanning wallet still requires its owner to sign.',
  },
  {
    id: 'galaxy-counter-tap',
    title: 'Galaxy counter-tap (phone-to-terminal NFC)',
    flow: 'Tap the Galaxy phone on a shop terminal like a bank card',
    status: 'NOT_CONNECTED',
    note: 'PLANNED / NOT_CONNECTED — honest state: phone NFC card emulation for crypto needs a crypto-card issuer route (a card product backed by the wallet). No issuer is connected, so counter-tap cannot work yet and is never faked.',
  },
  {
    id: 'crypto-card',
    title: 'Crypto card route',
    flow: 'Issuer card (physical/virtual) spends from a funded balance; MTI6 tracks it read-only',
    status: 'PLANNED',
    note: 'PLANNED — choosing an issuer is Daniel\u2019s decision (KYC terms vary by issuer and would sit outside the no-KYC self-custody core).',
  },
];

export const PAYMENTS_GLOBE = {
  title: 'Payments layer on the Globe',
  actions: ['Send', 'Receive', 'Request', 'QR pay', 'QR request', 'Contacts', 'History'],
  note: 'Payments live as a Globe layer: send/receive/request/QR/contacts/history pinned to places. History shows only measured on-chain records for registered public addresses — UNKNOWN until read, never invented entries.',
  status: 'PREPARE_ONLY' as const,
};

/** Safeguard ladder (owner rule): signature always; +passkey on larger
 * amounts; +hardware-wallet confirmation at $1,000 or equivalent.
 * UNKNOWN amount is treated as the highest tier — never as zero. */
export const PASSKEY_THRESHOLD_USD = 100;
export const HARDWARE_THRESHOLD_USD = 1000;

export interface Safeguards {
  walletSignature: true;
  passkey: boolean;
  hardwareConfirmation: boolean;
  label: string;
}

export function safeguardsForAmount(amountUsd: number | null): Safeguards {
  if (amountUsd === null || !Number.isFinite(amountUsd) || amountUsd < 0) {
    return {
      walletSignature: true, passkey: true, hardwareConfirmation: true,
      label: 'Amount UNKNOWN → highest safeguards: wallet signature + passkey + hardware confirmation. UNKNOWN is never treated as $0.',
    };
  }
  const passkey = amountUsd >= PASSKEY_THRESHOLD_USD;
  const hardware = amountUsd >= HARDWARE_THRESHOLD_USD;
  return {
    walletSignature: true, passkey, hardwareConfirmation: hardware,
    label: `Wallet signature always${passkey ? ` + passkey (≥ $${PASSKEY_THRESHOLD_USD})` : ''}${hardware ? ` + hardware-wallet confirmation (≥ $${HARDWARE_THRESHOLD_USD})` : ''}. Daniel tap-signs; bots never sign.`,
  };
}

export interface PaymentIntent {
  id: string;
  state: 'PREPARED_UNSIGNED';
  toPublicAddress: string;
  amount: string;
  asset: string;
  amountUsd: number | null;
  /** Sourced quote text, or UNKNOWN — never an invented price. */
  quote: string;
  gasEstimate: string;
  riskNotes: string[];
  safeguards: Safeguards;
  createdAt: number;
  expiresAt: number;
  botCanSign: false;
  nextStep: string;
}

export const INTENT_TTL_MS = 5 * 60 * 1000;

export function preparePaymentIntent(input: {
  toPublicAddress: string;
  amount: string;
  asset: string;
  amountUsd?: number | null;
  quote?: string;
  gasEstimate?: string;
  now?: number;
}): { intent: PaymentIntent } | { error: string } {
  const check = checkPublicAddress(input.toPublicAddress);
  if (!check.ok) return { error: check.reason };
  const amountText = input.amount.trim();
  const amount = /^\d+(\.\d+)?$/.test(amountText) ? Number(amountText) : NaN;
  if (!Number.isFinite(amount) || amount <= 0) return { error: 'Amount must be a positive decimal number.' };
  const asset = input.asset.trim().toUpperCase();
  if (!/^[A-Z0-9]{2,12}$/.test(asset)) return { error: 'Asset must be a symbol like USDC, ETH, SOL.' };
  const now = input.now ?? Date.now();
  /* A negative/non-finite USD figure is not a measurement: it is
   * UNKNOWN (null), never a small/zero amount that lowers safeguards. */
  const amountUsd = typeof input.amountUsd === 'number'
    && Number.isFinite(input.amountUsd) && input.amountUsd >= 0
    ? input.amountUsd : null;
  return {
    intent: {
      id: `intent-${now.toString(36)}`,
      state: 'PREPARED_UNSIGNED',
      toPublicAddress: input.toPublicAddress.trim(),
      amount: amountText,
      asset,
      amountUsd,
      quote: input.quote?.trim() || 'UNKNOWN — no sourced quote attached; MTI6 does not invent prices.',
      gasEstimate: input.gasEstimate?.trim() || 'UNKNOWN — gas is estimated by Daniel\u2019s wallet at signing time.',
      riskNotes: [
        'Verify the destination address character-for-character in the wallet popup.',
        'Public-chain payments are irreversible once Daniel signs and the network confirms.',
        'Pseudonymous, not invisible: this payment will be public on-chain.',
      ],
      safeguards: safeguardsForAmount(amountUsd),
      createdAt: now,
      expiresAt: now + INTENT_TTL_MS,
      botCanSign: false,
      nextStep: 'Daniel taps Pay → wallet pops up → Daniel tap-signs in his own wallet. Expired intents must be re-prepared, never signed stale.',
    },
  };
}

export function intentExpired(intent: PaymentIntent, now = Date.now()): boolean {
  return now > intent.expiresAt;
}

/** Unsigned QR payload (EIP-681 / Solana Pay style request string).
 * Encodes a REQUEST only — scanning it still requires the payer to sign. */
export function qrRequestPayload(intent: PaymentIntent): string {
  const check = checkPublicAddress(intent.toPublicAddress);
  if (check.ok && check.kind === 'SOLANA') {
    return `solana:${intent.toPublicAddress}?amount=${encodeURIComponent(intent.amount)}&label=${encodeURIComponent('MTI6 request')}`;
  }
  return `ethereum:${intent.toPublicAddress}?value=${encodeURIComponent(intent.amount)}&asset=${encodeURIComponent(intent.asset)}`;
}

/* ---------------- C. Secret Vault display + Vault District ---------------- */

export type VisibilityLevel = 1 | 2 | 3 | 4;

export const VISIBILITY_LEVELS: { level: VisibilityLevel; title: string; meaning: string }[] = [
  { level: 1, title: 'Exists', meaning: 'Card shows a key NAME exists. Nothing else.' },
  { level: 2, title: 'Status', meaning: 'Name + status (placed / pending / needs rotation).' },
  { level: 3, title: 'Permission', meaning: 'Name + status + which bots may use it server-side (never see it).' },
  { level: 4, title: 'Owner reveal', meaning: 'Reveal to Daniel only — PLANNED, requires a secure backend. No reveal exists in this build.' },
];

export interface VaultCard {
  id: string;
  /** Key NAME only (e.g. MTI6_STAR_API_KEY). Values never enter MTI6 UI. */
  keyName: string;
  group: string;
  tags: string[];
  pinned: boolean;
  order: number;
  status: 'PLACED' | 'PENDING' | 'NEEDS_ROTATION' | 'UNKNOWN';
  visibility: VisibilityLevel;
}

/** Masked display ABCD ••• WXYZ, derived from the key NAME only. */
export function maskedCardLabel(keyName: string): string {
  const clean = keyName.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  if (clean.length <= 8) return `${clean.slice(0, 4)} •••`;
  return `${clean.slice(0, 4)} ••• ${clean.slice(-4)}`;
}

/** What a bot may see: exists / status / permission. Never a value,
 * never a masked fragment of a value (there is no value here at all). */
export function botVaultView(card: VaultCard): { exists: true; status: VaultCard['status']; permission: string } {
  return {
    exists: true,
    status: card.status,
    permission: card.visibility >= 3 ? 'USE_SERVER_SIDE_ONLY' : 'NO_BOT_USE',
  };
}

export const REVEAL_STATE = 'PLANNED — no secure backend, so reveal does not exist in this build. Key values live only in provider dashboards / Netlify env, never in MTI6.';

/** Seed cards are key NAMES already named in project records. No values. */
export const VAULT_SEED_CARDS: VaultCard[] = [
  { id: 'vc-star', keyName: 'MTI6_STAR_API_KEY', group: 'STAR brain', tags: ['netlify-env'], pinned: true, order: 0, status: 'PLACED', visibility: 3 },
  { id: 'vc-windy', keyName: 'MTI6_WINDY_API_KEY', group: 'Globe data', tags: ['netlify-env'], pinned: false, order: 1, status: 'PLACED', visibility: 2 },
  { id: 'vc-reown', keyName: 'VITE_MTI6_REOWN_PROJECT_ID', group: 'Wallet connect', tags: ['public-id'], pinned: false, order: 2, status: 'UNKNOWN', visibility: 2 },
];

export function sortVaultCards(cards: VaultCard[]): VaultCard[] {
  return [...cards].sort((a, b) =>
    Number(b.pinned) - Number(a.pinned) || a.order - b.order || a.keyName.localeCompare(b.keyName));
}

export function groupVaultCards(cards: VaultCard[]): { group: string; cards: VaultCard[] }[] {
  const groups = new Map<string, VaultCard[]>();
  for (const card of sortVaultCards(cards)) {
    const list = groups.get(card.group) ?? [];
    list.push(card);
    groups.set(card.group, list);
  }
  return [...groups.entries()].map(([group, list]) => ({ group, cards: list }));
}

/** Drag/sort: move a card to a new position; order fields are rewritten. */
export function reorderVaultCards(cards: VaultCard[], draggedId: string, targetId: string): VaultCard[] {
  const sorted = sortVaultCards(cards);
  const from = sorted.findIndex((c) => c.id === draggedId);
  const to = sorted.findIndex((c) => c.id === targetId);
  if (from < 0 || to < 0 || from === to) return cards;
  const [moved] = sorted.splice(from, 1);
  sorted.splice(to, 0, moved);
  return sorted.map((c, i) => ({ ...c, order: i }));
}

export function toggleVaultPin(cards: VaultCard[], id: string): VaultCard[] {
  return cards.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c));
}

export function tagVaultCard(cards: VaultCard[], id: string, tag: string): VaultCard[] {
  const clean = tag.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!clean) return cards;
  return cards.map((c) =>
    c.id === id && !c.tags.includes(clean) ? { ...c, tags: [...c.tags, clean] } : c);
}

const VAULT_KEY = 'mti6_vault_district_v1';

/** Rebuild vault cards from untrusted input: key NAMES only.
 * A card carrying a value field or a secret-shaped name/group is
 * dropped or neutralised; status/visibility are whitelisted
 * (unknown status stays UNKNOWN, unknown visibility falls to the
 * least-disclosing level 1); extra fields never persist. */
export function sanitizeVaultCards(cards: unknown): VaultCard[] {
  if (!Array.isArray(cards)) return [];
  const out: VaultCard[] = [];
  for (const raw of cards) {
    if (!raw || typeof raw !== 'object' || 'value' in raw) continue;
    const c = raw as Partial<VaultCard>;
    if (typeof c.keyName !== 'string' || !/^[A-Za-z][A-Za-z0-9_]{2,63}$/.test(c.keyName.trim())) continue;
    const keyName = c.keyName.trim();
    if (looksLikeSecret(keyName)) continue;
    const group = typeof c.group === 'string' && c.group.trim()
      && !secretShapedLabel(c.group) ? c.group.trim().slice(0, 60) : 'Ungrouped';
    out.push({
      id: typeof c.id === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(c.id)
        ? c.id : `vc-restored-${out.length}`,
      keyName,
      group,
      tags: Array.isArray(c.tags)
        ? [...new Set(c.tags.filter((t): t is string => typeof t === 'string')
            .map((t) => t.trim().toLowerCase().replace(/[^a-z0-9-]/g, ''))
            .filter(Boolean))].slice(0, 12)
        : [],
      pinned: c.pinned === true,
      order: typeof c.order === 'number' && Number.isFinite(c.order) ? c.order : out.length,
      status: c.status === 'PLACED' || c.status === 'PENDING' || c.status === 'NEEDS_ROTATION'
        ? c.status : 'UNKNOWN',
      visibility: c.visibility === 2 || c.visibility === 3 || c.visibility === 4
        ? c.visibility : 1,
    });
  }
  return out;
}

export function loadVaultCards(): VaultCard[] {
  try {
    const raw = localStorage.getItem(VAULT_KEY);
    if (!raw) return VAULT_SEED_CARDS;
    /* Storage exists but is unreadable/not a list: honest empty,
     * not re-seeded PLACED claims the owner may have removed. */
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? sanitizeVaultCards(parsed) : [];
  } catch {
    return [];
  }
}
export function saveVaultCards(cards: VaultCard[]): VaultCard[] {
  const clean = sanitizeVaultCards(cards);
  try {
    localStorage.setItem(VAULT_KEY, JSON.stringify(clean));
  } catch { /* in-session only */ }
  return clean;
}

/* ---------------- D. Owner-Controlled Financial Authority ---------------- */

export type BotAction =
  | 'WATCH' | 'ANALYZE' | 'SIMULATE' | 'RECOMMEND' | 'PREPARE'
  | 'SIGN' | 'BROADCAST' | 'APPROVE_CONTRACT' | 'MOVE_MONEY';

/** Grantable by Daniel, per bot, per action. Preparation is the ceiling. */
export const GRANTABLE_ACTIONS: BotAction[] = ['WATCH', 'ANALYZE', 'SIMULATE', 'RECOMMEND', 'PREPARE'];
/** Permanently forbidden for every bot — no grant can enable these. */
export const BOT_FORBIDDEN_ACTIONS: BotAction[] = ['SIGN', 'BROADCAST', 'APPROVE_CONTRACT', 'MOVE_MONEY'];

export interface AuthorityState {
  /** Default LOCKED/OFF: "No Authority Granted" until Daniel grants. */
  master: 'LOCKED' | 'OWNER_UNLOCKED';
  grants: Record<string, Partial<Record<BotAction, boolean>>>;
}

export function defaultAuthority(): AuthorityState {
  return { master: 'LOCKED', grants: {} };
}

export function authorityLabel(state: AuthorityState): string {
  const granted = Object.values(state.grants).some((g) => Object.values(g).some(Boolean));
  if (state.master === 'LOCKED' || !granted) return 'LOCKED / OFF — No Authority Granted';
  return 'OWNER-UNLOCKED — only the grants below, preparation ceiling';
}

export interface AuditEntry {
  id: string;
  at: number;
  actor: 'DANIEL' | 'SYSTEM';
  event: string;
  detail: string;
}

export function grantAuthority(
  state: AuthorityState,
  bot: string,
  action: BotAction,
  now = Date.now(),
): { state: AuthorityState; audit: AuditEntry; denied?: string } {
  if (BOT_FORBIDDEN_ACTIONS.includes(action)) {
    return {
      state,
      denied: `${action} is permanently forbidden for bots. Bots prepare; Daniel signs in his own wallet.`,
      audit: { id: `audit-${now.toString(36)}`, at: now, actor: 'SYSTEM', event: 'GRANT_DENIED', detail: `${bot} / ${action} refused — bot-forbidden action.` },
    };
  }
  if (!BOT_READERS.includes(bot as BotReader)) {
    return {
      state,
      denied: `${bot} is not STAR or a canonical Tribe principal.`,
      audit: { id: `audit-${now.toString(36)}`, at: now, actor: 'SYSTEM', event: 'GRANT_DENIED', detail: `${bot} / ${action} refused — non-canonical bot.` },
    };
  }
  const next: AuthorityState = {
    master: 'OWNER_UNLOCKED',
    grants: { ...state.grants, [bot]: { ...state.grants[bot], [action]: true } },
  };
  return {
    state: next,
    audit: { id: `audit-${now.toString(36)}`, at: now, actor: 'DANIEL', event: 'GRANT', detail: `${bot} may ${action} (preparation ceiling; signing stays Daniel-only).` },
  };
}

export function revokeAuthority(
  state: AuthorityState,
  bot: string,
  action: BotAction,
  now = Date.now(),
): { state: AuthorityState; audit: AuditEntry } {
  const grants = { ...state.grants, [bot]: { ...state.grants[bot], [action]: false } };
  const anyLeft = Object.values(grants).some((g) => Object.values(g).some(Boolean));
  return {
    state: { master: anyLeft ? state.master : 'LOCKED', grants },
    audit: { id: `audit-${now.toString(36)}`, at: now, actor: 'DANIEL', event: 'REVOKE', detail: `${bot} / ${action} revoked.` },
  };
}

/** Emergency revoke: everything off, master LOCKED, one audit entry. */
export function emergencyRevokeAll(now = Date.now()): { state: AuthorityState; audit: AuditEntry } {
  return {
    state: defaultAuthority(),
    audit: { id: `audit-${now.toString(36)}`, at: now, actor: 'DANIEL', event: 'EMERGENCY_REVOKE_ALL', detail: 'All bot financial authority revoked. State: LOCKED / OFF — No Authority Granted.' },
  };
}

export function botMay(state: AuthorityState, bot: string, action: BotAction): boolean {
  if (BOT_FORBIDDEN_ACTIONS.includes(action)) return false;
  if (state.master === 'LOCKED') return false;
  return state.grants[bot]?.[action] === true;
}

const AUTHORITY_KEY = 'mti6_financial_authority_v1';
const AUDIT_KEY = 'mti6_financial_authority_audit_v1';
/** Forbidden actions / non-canonical bots can never be granted,
 * whatever storage or a caller says. Master unlocks only when a
 * real grantable grant survives sanitising. */
export function sanitizeAuthority(input: unknown): AuthorityState {
  if (!input || typeof input !== 'object') return defaultAuthority();
  const parsed = input as Partial<AuthorityState>;
  const grants: AuthorityState['grants'] = {};
  const rawGrants = parsed.grants && typeof parsed.grants === 'object' ? parsed.grants : {};
  for (const [bot, actions] of Object.entries(rawGrants)) {
    if (!BOT_READERS.includes(bot as BotReader)) continue;
    grants[bot] = {};
    for (const action of GRANTABLE_ACTIONS) {
      if (actions?.[action] === true) grants[bot][action] = true;
    }
  }
  const any = Object.values(grants).some((g) => Object.values(g).some(Boolean));
  return { master: any && parsed.master === 'OWNER_UNLOCKED' ? 'OWNER_UNLOCKED' : 'LOCKED', grants };
}

export function loadAuthority(): AuthorityState {
  try {
    const raw = localStorage.getItem(AUTHORITY_KEY);
    return raw ? sanitizeAuthority(JSON.parse(raw)) : defaultAuthority();
  } catch {
    return defaultAuthority();
  }
}
export function saveAuthority(state: AuthorityState): AuthorityState {
  const clean = sanitizeAuthority(state);
  try {
    localStorage.setItem(AUTHORITY_KEY, JSON.stringify(clean));
  } catch { /* in-session only */ }
  return clean;
}
export function loadAudit(): AuditEntry[] {
  try {
    const raw = localStorage.getItem(AUDIT_KEY);
    const parsed = raw ? (JSON.parse(raw) as AuditEntry[]) : [];
    return Array.isArray(parsed) ? parsed.slice(-100) : [];
  } catch {
    return [];
  }
}
export function saveAudit(entries: AuditEntry[]): AuditEntry[] {
  const capped = entries.slice(-100);
  try {
    localStorage.setItem(AUDIT_KEY, JSON.stringify(capped));
  } catch { /* in-session only */ }
  return capped;
}

/* ---------------- honesty self-check ---------------- */

export function walletStrategyViolations(): string[] {
  const bad: string[] = [];
  if (CANONICAL_TRIBE.length !== 12) bad.push('tribe-count');
  if (EVM_NETWORKS.length !== 7) bad.push('evm-networks');
  if (safeguardsForAmount(null).hardwareConfirmation !== true) bad.push('unknown-amount-safeguards');
  if (safeguardsForAmount(0).walletSignature !== true) bad.push('signature-always');
  const fresh = defaultAuthority();
  if (authorityLabel(fresh) !== 'LOCKED / OFF — No Authority Granted') bad.push('default-locked');
  for (const bot of BOT_READERS) {
    for (const action of BOT_FORBIDDEN_ACTIONS) {
      if (botMay(fresh, bot, action)) bad.push(`forbidden-${bot}-${action}`);
      const attempt = grantAuthority({ master: 'OWNER_UNLOCKED', grants: {} }, bot, action);
      if (!attempt.denied || botMay(attempt.state, bot, action)) bad.push(`grant-forbidden-${bot}-${action}`);
    }
  }
  if (!looksLikeSecret('word '.repeat(12).trim())) bad.push('seed-refusal');
  if (checkPublicAddress('0x' + 'a'.repeat(64)).ok) bad.push('key-refusal');
  const galaxy = TAP_ROUTES.find((r) => r.id === 'galaxy-counter-tap');
  if (!galaxy || galaxy.status !== 'NOT_CONNECTED') bad.push('galaxy-honest');
  if (VAULT_SEED_CARDS.some((c) => 'value' in c)) bad.push('vault-values');
  if (safeguardsForAmount(-1).hardwareConfirmation !== true) bad.push('negative-amount-safeguards');
  const tampered = sanitizeRegistry([{
    publicAddress: '0x' + 'aB'.repeat(20), balanceUsd: 12345,
    balanceState: 'MEASURED', status: 'CONNECTED', networks: ['FakeChain'],
  }]);
  if (tampered.length !== 1 || tampered[0].balanceUsd !== null
    || tampered[0].balanceState !== 'UNKNOWN' || tampered[0].status !== 'WATCH_ONLY'
    || tampered[0].networks.includes('FakeChain')) bad.push('registry-sanitize');
  if (sanitizeRegistry([{ publicAddress: 'a'.repeat(64) }]).length !== 0) bad.push('registry-secret-drop');
  if (sanitizeAuthority({ master: 'OWNER_UNLOCKED', grants: { JUDAH: { SIGN: true } } }).master !== 'LOCKED') {
    bad.push('authority-sanitize');
  }
  if (sanitizeVaultCards([{ keyName: 'MTI6_X_KEY', value: 'nope' }]).length !== 0) bad.push('vault-sanitize');
  return bad;
}

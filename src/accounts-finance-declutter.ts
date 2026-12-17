/* Accounts & Finance declutter plan (Daniel 2026-12-16).
 *
 * Pure plan + selector functions only: no screen edit, no fetch, no
 * keys, no balances, no money movement. The screen
 * (`accounts-finance` in screen-controls.ts) stays untouched; this
 * module describes how it declutters when adopted:
 *  - one scrollable selector row: Accounts / Balances / Overview /
 *    Expenses / Revenue / Transactions / Goals / Reports — one tap
 *    selects a section (presentation only);
 *  - detail lives in expandable cards, collapsed by default;
 *  - a compact black credit-card icon record (icon only — it is not
 *    a card on file, shows no number and no balance);
 *  - account-scoped duplicates stay separate per email (service
 *    names only, from account-scoped-seams.ts; different email =
 *    different account, never merged);
 *  - Cash App is spending money, kept separate from the crypto
 *    wallet; the wallet is watch-only, NO_DATA, no address recorded;
 *  - financial actions are confirm-required, never one-tap, and
 *    execution is DISABLED regardless of confirmation.
 *
 * Truth discipline: an absent/unmeasured amount is NO_DATA, never a
 * zero amount. A measured zero is a different state and is labelled
 * as measured. Nothing here connects, signs, or moves money. */

import {
  ACCOUNT_SCOPED_SEAMS, duplicatePlatforms,
  type AccountScope, type AccountScopedSeam,
} from './account-scoped-seams';
import { SCREEN_CONTROL_DECKS } from './screen-controls';

export const ACCOUNTS_FINANCE_SCREEN_ID = 'accounts-finance';
export const ACCOUNTS_FINANCE_EXECUTION = 'DISABLED' as const;
export const NO_DATA = 'NO_DATA' as const;

/* ---- Scrollable section selector ---------------------------------- */

export type AccountsFinanceSectionId =
  | 'accounts' | 'balances' | 'overview' | 'expenses'
  | 'revenue' | 'transactions' | 'goals' | 'reports';

export interface AccountsFinanceSection {
  id: string; // accounts-finance.section.<id>
  sectionId: AccountsFinanceSectionId;
  label: string;
  purpose: string;
  /** Amount state for this section today: nothing is measured. */
  amountLabel: typeof NO_DATA;
  sourceState: 'NOT_CONNECTED' | 'RECORD_ONLY';
  emptyState: string;
}

const section = (
  sectionId: AccountsFinanceSectionId, label: string, purpose: string,
  sourceState: AccountsFinanceSection['sourceState'], emptyState: string,
): AccountsFinanceSection => ({
  id: `${ACCOUNTS_FINANCE_SCREEN_ID}.section.${sectionId}`,
  sectionId, label, purpose, amountLabel: NO_DATA, sourceState, emptyState,
});

export const ACCOUNTS_FINANCE_SECTIONS: AccountsFinanceSection[] = [
  section('accounts', 'Accounts',
    'Every account-scoped service, duplicates separate per email.',
    'NOT_CONNECTED', 'Service names only until an account is connected read-only.'),
  section('balances', 'Balances',
    'Measured balances only; unconnected accounts read NO_DATA.',
    'NOT_CONNECTED', 'NO_DATA — no balance is guessed or shown as zero.'),
  section('overview', 'Overview',
    'One-glance summary of the sections below, honest labels first.',
    'RECORD_ONLY', 'Summary counts records, never invented totals.'),
  section('expenses', 'Expenses',
    'Spending records (Cash App lane lives here, separate from crypto).',
    'RECORD_ONLY', 'NO_DATA — no expense feed connected.'),
  section('revenue', 'Revenue',
    'Money-in records; selling channels are names until connected.',
    'NOT_CONNECTED', 'NO_DATA — no revenue feed connected, no return figures.'),
  section('transactions', 'Transactions',
    'Measured transaction records only, per account scope.',
    'NOT_CONNECTED', 'NO_DATA — no transaction feed connected.'),
  section('goals', 'Goals',
    'Owner-set money goals as records; progress only when measured.',
    'RECORD_ONLY', 'No goal progress is derived from unmeasured amounts.'),
  section('reports', 'Reports',
    'Exports/summaries of measured records with provenance.',
    'RECORD_ONLY', 'A report of NO_DATA says NO_DATA; it never fills gaps.'),
];

export const ACCOUNTS_FINANCE_SECTION_SELECTOR = {
  id: `${ACCOUNTS_FINANCE_SCREEN_ID}.section-selector`,
  kind: 'scrollable-selector' as const,
  scrollable: true,
  /** One tap selects a section — presentation only, never an action. */
  oneTapSelect: true,
  affectsCanonical: false,
  defaultSectionId: 'overview' as AccountsFinanceSectionId,
  options: ACCOUNTS_FINANCE_SECTIONS.map((s) => s.sectionId),
};

/** Pure: unknown ids fall back to the default section, never throw. */
export function selectAccountsFinanceSection(
  sectionId: string,
): AccountsFinanceSection {
  return ACCOUNTS_FINANCE_SECTIONS.find((s) => s.sectionId === sectionId)
    ?? ACCOUNTS_FINANCE_SECTIONS.find(
      (s) => s.sectionId === ACCOUNTS_FINANCE_SECTION_SELECTOR.defaultSectionId)!;
}

/* ---- Expandable cards (collapsed by default) ---------------------- */

export interface AccountsFinanceCard {
  id: string;
  sectionId: AccountsFinanceSectionId;
  title: string;
  summary: string;
  detail: string;
  expandable: true;
  defaultExpanded: false;
  amountLabel: typeof NO_DATA;
  state: 'NOT_CONNECTED' | 'RECORD_ONLY' | 'LOCKED_GATE';
}

const card = (
  slug: string, sectionId: AccountsFinanceSectionId, title: string,
  summary: string, detail: string, state: AccountsFinanceCard['state'],
): AccountsFinanceCard => ({
  id: `${ACCOUNTS_FINANCE_SCREEN_ID}.card.${slug}`,
  sectionId, title, summary, detail,
  expandable: true, defaultExpanded: false, amountLabel: NO_DATA, state,
});

export const ACCOUNTS_FINANCE_CARDS: AccountsFinanceCard[] = [
  card('account-scopes', 'accounts', 'Accounts by email',
    'Duplicates separate per email', 'Same service under two emails is two accounts; quotas, keys and addresses never merge.', 'NOT_CONNECTED'),
  card('selling-channels', 'accounts', 'Selling channels',
    'Names only, no seller balances', 'Shopify / Amazon Seller / eBay / Etsy / Temu (seller) / Alibaba appear only after Daniel opens and connects that seller account.', 'NOT_CONNECTED'),
  card('balances-honest', 'balances', 'Balance labels',
    'NO_DATA until measured', 'An unconnected amount is NO_DATA, never a zero amount; a measured zero is labelled measured.', 'RECORD_ONLY'),
  card('overview-summary', 'overview', 'Overview summary',
    'Counts of records, not totals', 'Overview counts accounts/cards/records; it never sums unmeasured amounts into a total.', 'RECORD_ONLY'),
  card('cash-app-spending', 'expenses', 'Cash App — spending',
    'Spending lane, separate from crypto', 'Cash App is spending money only and is never merged with the crypto wallet or its balances.', 'NOT_CONNECTED'),
  card('expenses-feed', 'expenses', 'Expense records',
    'No feed connected', 'Expenses appear from measured records only; nothing is estimated.', 'NOT_CONNECTED'),
  card('revenue-feed', 'revenue', 'Revenue records',
    'No feed connected', 'Revenue appears from measured records only; no APY or return figure is derived.', 'NOT_CONNECTED'),
  card('transactions-feed', 'transactions', 'Transaction records',
    'Per account scope', 'Transactions stay under the email scope they belong to; duplicates never merge histories.', 'NOT_CONNECTED'),
  card('goals-records', 'goals', 'Money goals',
    'Records, progress when measured', 'Goal progress is shown only from measured amounts; otherwise NO_DATA.', 'RECORD_ONLY'),
  card('reports-export', 'reports', 'Reports',
    'Provenance on every figure', 'Reports carry source and measured/unmeasured state per figure.', 'RECORD_ONLY'),
  card('crypto-wallet-watch-only', 'balances', 'Crypto wallet — watch-only',
    'NO_DATA, no address recorded', 'Watch-only: Daniel supplies a public address per account if he rules; never seed/private key, never signing or sending.', 'LOCKED_GATE'),
  card('financial-actions', 'overview', 'Financial actions',
    'Confirm-required, execution DISABLED', 'Move money / link bank / pay / transfer are never one-tap and stay disabled until Daniel rules otherwise.', 'LOCKED_GATE'),
];

/** Pure toggle: returns a new expanded-id list; unknown ids ignored. */
export function toggleAccountsFinanceCard(
  expandedIds: readonly string[], cardId: string,
): string[] {
  if (!ACCOUNTS_FINANCE_CARDS.some((c) => c.id === cardId)) return [...expandedIds];
  return expandedIds.includes(cardId)
    ? expandedIds.filter((id) => id !== cardId)
    : [...expandedIds, cardId];
}

export function accountsFinanceCardsForSection(
  sectionId: AccountsFinanceSectionId,
): AccountsFinanceCard[] {
  return ACCOUNTS_FINANCE_CARDS.filter((c) => c.sectionId === sectionId);
}

/* ---- Compact black credit-card icon record ------------------------ */
/* Icon only: not a card on file. No number, no expiry, no balance,
 * no issuer is recorded or implied. */

export const BLACK_CREDIT_CARD_ICON = {
  id: `${ACCOUNTS_FINANCE_SCREEN_ID}.card-icon.black-credit-card`,
  icon: 'credit-card' as const,
  finish: 'black' as const,
  size: 'compact' as const,
  label: 'Card',
  isCardOnFile: false,
  showsNumber: false,
  showsBalance: false,
  amountLabel: NO_DATA,
  state: 'RECORD_ONLY' as const,
  note: 'Compact black credit-card icon for the Accounts/Balances rows; decorative record only, no card details exist here.',
};

/* ---- Account-scoped duplicates, separate per email ---------------- */
/* Service names only, derived from account-scoped-seams.ts so ids and
 * scopes can never drift. No balance field exists to invent from. */

export interface AccountsFinanceAccountRecord {
  seamId: string;
  service: string;
  accountScope: AccountScope;
  accountEmail: string;
  evidenceLevel: AccountScopedSeam['evidenceLevel'];
  accessMode: AccountScopedSeam['accessMode'];
  status: 'NOT_CONNECTED';
  amountLabel: typeof NO_DATA;
  execution: typeof ACCOUNTS_FINANCE_EXECUTION;
}

export const ACCOUNTS_FINANCE_ACCOUNTS: AccountsFinanceAccountRecord[] =
  ACCOUNT_SCOPED_SEAMS
    .filter((s) => s.evidenceLevel !== 'NO_EVIDENCE')
    .map((s) => ({
      seamId: s.id, service: s.platform, accountScope: s.accountScope,
      accountEmail: s.accountEmail, evidenceLevel: s.evidenceLevel,
      accessMode: s.accessMode, status: 'NOT_CONNECTED',
      amountLabel: NO_DATA, execution: ACCOUNTS_FINANCE_EXECUTION,
    }));

/** Empty scopes stay visible as empty, not silently omitted. */
export const ACCOUNTS_FINANCE_EMPTY_SCOPES = ACCOUNT_SCOPED_SEAMS
  .filter((s) => s.evidenceLevel === 'NO_EVIDENCE')
  .map((s) => ({
    seamId: s.id, accountScope: s.accountScope, accountEmail: s.accountEmail,
    amountLabel: NO_DATA, note: 'Inbox searched; no API/wallet account evidence found.',
  }));

/** Duplicate services: one entry per email scope, never merged. */
export function accountsFinanceDuplicateGroups(): {
  service: string; records: AccountsFinanceAccountRecord[];
}[] {
  return Object.keys(duplicatePlatforms()).sort().map((service) => ({
    service,
    records: ACCOUNTS_FINANCE_ACCOUNTS.filter(
      (r) => r.service.replace(/ \(.*\)$/, '').replace(/ \/ Plaid$/, '') === service),
  }));
}

/* Account-filter options are the screen-controls deck's own options:
 * All / jaybeee709 / Danieljrich169 / Other emails. */
export type AccountsFinanceAccountFilter =
  'All' | 'jaybeee709' | 'Danieljrich169' | 'Other emails';

export function filterAccountsFinanceAccounts(
  filter: AccountsFinanceAccountFilter,
): AccountsFinanceAccountRecord[] {
  if (filter === 'All') return [...ACCOUNTS_FINANCE_ACCOUNTS];
  if (filter === 'jaybeee709') {
    return ACCOUNTS_FINANCE_ACCOUNTS.filter((r) => r.accountScope === 'jaybeee709');
  }
  if (filter === 'Danieljrich169') {
    return ACCOUNTS_FINANCE_ACCOUNTS.filter((r) => r.accountScope === 'rich169');
  }
  return ACCOUNTS_FINANCE_ACCOUNTS.filter(
    (r) => r.accountScope !== 'jaybeee709' && r.accountScope !== 'rich169');
}

/* ---- Cash App spending vs crypto wallet: separate lanes ----------- */

export const CASH_APP_SPENDING_RECORD = {
  id: `${ACCOUNTS_FINANCE_SCREEN_ID}.cash-app.spending`,
  service: 'Cash App',
  lane: 'SPENDING' as const,
  separateFromCryptoWallet: true,
  status: 'NOT_CONNECTED' as const, // not connected into the cockpit
  amountLabel: NO_DATA,
  execution: ACCOUNTS_FINANCE_EXECUTION,
  note: 'Spending money only; kept separate from any crypto wallet, never a crypto balance.',
};

export const CRYPTO_WALLET_WATCH_ONLY_RECORD = {
  id: `${ACCOUNTS_FINANCE_SCREEN_ID}.crypto-wallet.watch-only`,
  service: 'Crypto wallet',
  lane: 'CRYPTO_WALLET' as const,
  separateFromCashApp: true,
  watchOnly: true,
  /** No wallet address is recorded anywhere; never invent one. */
  address: null,
  addressLabel: 'NO_DATA — no address recorded',
  status: 'NOT_CONNECTED' as const,
  amountLabel: NO_DATA,
  canExecute: false,
  execution: ACCOUNTS_FINANCE_EXECUTION,
  note: 'Watch/read-only if Daniel supplies a public address; EXECUTE disabled by design.',
};

/* ---- Financial actions: confirm-required, never one-tap ----------- */
/* Ids align with the accounts-finance deck where the deck has the
 * control (move-money, link-bank); the rest follow the same form. */

export interface AccountsFinanceAction {
  id: string;
  label: string;
  confirmRequired: true;
  oneTap: false;
  steps: readonly ['review', 'confirm', 'owner-gate'];
  state: 'LOCKED_GATE' | 'NOT_CONNECTED';
  canExecute: false;
  execution: typeof ACCOUNTS_FINANCE_EXECUTION;
}

const action = (
  slug: string, label: string, state: AccountsFinanceAction['state'],
): AccountsFinanceAction => ({
  id: `${ACCOUNTS_FINANCE_SCREEN_ID}.${slug}`,
  label, confirmRequired: true, oneTap: false,
  steps: ['review', 'confirm', 'owner-gate'],
  state, canExecute: false, execution: ACCOUNTS_FINANCE_EXECUTION,
});

export const ACCOUNTS_FINANCE_ACTIONS: AccountsFinanceAction[] = [
  action('move-money', 'Move money', 'LOCKED_GATE'),
  action('link-bank', 'Link bank', 'NOT_CONNECTED'),
  action('pay-bill', 'Pay bill', 'LOCKED_GATE'),
  action('transfer', 'Transfer', 'LOCKED_GATE'),
  action('withdraw', 'Withdraw', 'LOCKED_GATE'),
  action('send-crypto', 'Send crypto', 'LOCKED_GATE'),
];

export function accountsFinanceCanExecute(): false { return false; }

/** Confirmation is required AND still not sufficient: execution is
 *  DISABLED, so every request is refused with its reason. */
export function requestAccountsFinanceAction(
  actionId: string, opts: { confirmed?: boolean } = {},
): { allowed: false; execution: typeof ACCOUNTS_FINANCE_EXECUTION; reason: string } {
  const found = ACCOUNTS_FINANCE_ACTIONS.find((a) => a.id === actionId);
  if (!found) {
    return { allowed: false, execution: ACCOUNTS_FINANCE_EXECUTION,
      reason: `Unknown financial action: ${actionId}` };
  }
  if (!opts.confirmed) {
    return { allowed: false, execution: ACCOUNTS_FINANCE_EXECUTION,
      reason: `${found.label} is confirm-required and never one-tap; review then confirm first.` };
  }
  return { allowed: false, execution: ACCOUNTS_FINANCE_EXECUTION,
    reason: `${found.label} confirmed, but execution is DISABLED until Daniel rules otherwise.` };
}

/* ---- Amount labels ------------------------------------------------- */

/** Unmeasured/absent => NO_DATA. Only a measured number formats, and
 *  a measured zero is labelled measured so it never reads as absent. */
export function accountsFinanceAmountLabel(measured: number | null | undefined): string {
  if (measured === null || measured === undefined || !Number.isFinite(measured)) {
    return NO_DATA;
  }
  return measured === 0 ? '$0.00 (measured)' : `$${measured.toFixed(2)} (measured)`;
}

/* ---- Alignment with the screen-controls accounts deck ------------- */

export const ACCOUNTS_FINANCE_DECK_CONTROL_IDS = [
  'accounts-finance.account-filter',
  'accounts-finance.duplicate-accounts-separate',
  'accounts-finance.balance-labels-honest',
  'accounts-finance.bill-reminders',
  'accounts-finance.move-money',
  'accounts-finance.link-bank',
] as const;

/** How each deck control maps onto this declutter plan. */
export const ACCOUNTS_FINANCE_DECK_ALIGNMENT: Record<string, string> = {
  'accounts-finance.account-filter':
    'Scrollable account selector; options All/jaybeee709/Danieljrich169/Other emails drive filterAccountsFinanceAccounts().',
  'accounts-finance.duplicate-accounts-separate':
    'On: duplicates render as separate per-email records (accountsFinanceDuplicateGroups()), never merged.',
  'accounts-finance.balance-labels-honest':
    'On: every amount reads NO_DATA until measured (accountsFinanceAmountLabel()).',
  'accounts-finance.bill-reminders':
    'Record-only reminders under Expenses; paying a bill stays confirm-required and disabled.',
  'accounts-finance.move-money':
    'LOCKED_GATE action accounts-finance.move-money: confirm-required, never one-tap, execution DISABLED.',
  'accounts-finance.link-bank':
    'NOT_CONNECTED action accounts-finance.link-bank: confirm-required, never one-tap, execution DISABLED.',
};

export function accountsFinanceDeclutterPlan() {
  return {
    screenId: ACCOUNTS_FINANCE_SCREEN_ID,
    execution: ACCOUNTS_FINANCE_EXECUTION,
    sectionSelector: ACCOUNTS_FINANCE_SECTION_SELECTOR,
    sections: ACCOUNTS_FINANCE_SECTIONS,
    cards: ACCOUNTS_FINANCE_CARDS,
    cardIcon: BLACK_CREDIT_CARD_ICON,
    accounts: ACCOUNTS_FINANCE_ACCOUNTS,
    emptyScopes: ACCOUNTS_FINANCE_EMPTY_SCOPES,
    duplicateGroups: accountsFinanceDuplicateGroups(),
    cashApp: CASH_APP_SPENDING_RECORD,
    cryptoWallet: CRYPTO_WALLET_WATCH_ONLY_RECORD,
    actions: ACCOUNTS_FINANCE_ACTIONS,
    deckAlignment: ACCOUNTS_FINANCE_DECK_ALIGNMENT,
    counts: {
      sections: ACCOUNTS_FINANCE_SECTIONS.length,
      cards: ACCOUNTS_FINANCE_CARDS.length,
      accounts: ACCOUNTS_FINANCE_ACCOUNTS.length,
      duplicateServices: accountsFinanceDuplicateGroups().length,
      actions: ACCOUNTS_FINANCE_ACTIONS.length,
    },
  };
}

export function accountsFinanceDeclutterProblems(): string[] {
  const problems: string[] = [];
  const expected: AccountsFinanceSectionId[] = [
    'accounts', 'balances', 'overview', 'expenses',
    'revenue', 'transactions', 'goals', 'reports',
  ];
  if (ACCOUNTS_FINANCE_SECTIONS.map((s) => s.sectionId).join(',') !== expected.join(',')) {
    problems.push('section selector must be Accounts/Balances/Overview/Expenses/Revenue/Transactions/Goals/Reports');
  }
  const ids = new Set<string>();
  for (const item of [...ACCOUNTS_FINANCE_SECTIONS, ...ACCOUNTS_FINANCE_CARDS,
    ...ACCOUNTS_FINANCE_ACTIONS, BLACK_CREDIT_CARD_ICON,
    CASH_APP_SPENDING_RECORD, CRYPTO_WALLET_WATCH_ONLY_RECORD]) {
    if (ids.has(item.id)) problems.push(`duplicate id: ${item.id}`);
    ids.add(item.id);
  }
  for (const s of ACCOUNTS_FINANCE_SECTIONS) {
    if (s.amountLabel !== NO_DATA) problems.push(`section amount must be NO_DATA: ${s.id}`);
    if (!ACCOUNTS_FINANCE_CARDS.some((c) => c.sectionId === s.sectionId)) {
      problems.push(`section has no expandable card: ${s.id}`);
    }
  }
  for (const c of ACCOUNTS_FINANCE_CARDS) {
    if (!c.expandable || c.defaultExpanded !== false) problems.push(`card must start collapsed: ${c.id}`);
    if (c.amountLabel !== NO_DATA) problems.push(`card amount must be NO_DATA: ${c.id}`);
  }
  if (BLACK_CREDIT_CARD_ICON.finish !== 'black' || BLACK_CREDIT_CARD_ICON.size !== 'compact'
    || BLACK_CREDIT_CARD_ICON.isCardOnFile || BLACK_CREDIT_CARD_ICON.showsNumber
    || BLACK_CREDIT_CARD_ICON.showsBalance) {
    problems.push('black credit-card icon must stay compact, icon-only, no number/balance');
  }
  const seamIds = new Set<string>();
  for (const r of ACCOUNTS_FINANCE_ACCOUNTS) {
    if (seamIds.has(r.seamId)) problems.push(`account record duplicated/merged: ${r.seamId}`);
    seamIds.add(r.seamId);
    if (r.status !== 'NOT_CONNECTED' || r.amountLabel !== NO_DATA
      || r.execution !== 'DISABLED') {
      problems.push(`account must stay NOT_CONNECTED/NO_DATA/DISABLED: ${r.seamId}`);
    }
    if ('balance' in r) problems.push(`account record must not carry a balance: ${r.seamId}`);
  }
  for (const g of accountsFinanceDuplicateGroups()) {
    const scopes = new Set(g.records.map((r) => r.accountScope));
    if (g.records.length < 2 || scopes.size !== g.records.length) {
      problems.push(`duplicate service not separate per email: ${g.service}`);
    }
  }
  if (!CASH_APP_SPENDING_RECORD.separateFromCryptoWallet
    || CASH_APP_SPENDING_RECORD.lane !== 'SPENDING') {
    problems.push('Cash App must stay a separate spending lane');
  }
  if (!CRYPTO_WALLET_WATCH_ONLY_RECORD.watchOnly
    || CRYPTO_WALLET_WATCH_ONLY_RECORD.address !== null
    || CRYPTO_WALLET_WATCH_ONLY_RECORD.amountLabel !== NO_DATA
    || CRYPTO_WALLET_WATCH_ONLY_RECORD.canExecute !== false) {
    problems.push('crypto wallet must stay watch-only, NO_DATA, no address, cannot execute');
  }
  for (const a of ACCOUNTS_FINANCE_ACTIONS) {
    if (!a.confirmRequired || a.oneTap !== false || a.canExecute !== false
      || a.execution !== 'DISABLED') {
      problems.push(`financial action must be confirm-required, never one-tap, DISABLED: ${a.id}`);
    }
  }
  const deck = SCREEN_CONTROL_DECKS.find((d) => d.screenId === ACCOUNTS_FINANCE_SCREEN_ID);
  if (!deck) {
    problems.push('screen-controls deck missing: accounts-finance');
  } else {
    const deckIds = deck.controls.map((c) => c.id);
    for (const id of ACCOUNTS_FINANCE_DECK_CONTROL_IDS) {
      if (!deckIds.includes(id)) problems.push(`deck control not aligned: ${id}`);
      if (!ACCOUNTS_FINANCE_DECK_ALIGNMENT[id]) problems.push(`deck control unmapped: ${id}`);
    }
    const filter = deck.controls.find((c) => c.id === 'accounts-finance.account-filter');
    if (!filter || filter.kind !== 'selector'
      || (filter.options ?? []).join(',') !== 'All,jaybeee709,Danieljrich169,Other emails') {
      problems.push('account-filter selector options drifted from plan');
    }
  }
  const serialized = JSON.stringify(accountsFinanceDeclutterPlan());
  if (/\$0\.00(?!\s\(measured\))/.test(serialized)) {
    problems.push('plan must never present an unmeasured zero amount');
  }
  if (accountsFinanceCanExecute() !== false) problems.push('execution must stay DISABLED');
  return problems;
}

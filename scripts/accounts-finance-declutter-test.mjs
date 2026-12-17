/* Accounts & Finance declutter: pure plan + selectors only.
 * No network, no balances, no money movement. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const M = await loadBundled('src/accounts-finance-declutter.ts', 'accounts-finance-declutter');
const { check, report } = makeChecks('Accounts & finance declutter');
const plan = M.accountsFinanceDeclutterPlan();

check('validator clean', M.accountsFinanceDeclutterProblems().length === 0);
check('screen id + execution DISABLED',
  plan.screenId === 'accounts-finance' && plan.execution === 'DISABLED'
  && M.accountsFinanceCanExecute() === false);

const labels = M.ACCOUNTS_FINANCE_SECTIONS.map((s) => s.label);
check('scrollable selector sections in order',
  labels.join('/') === 'Accounts/Balances/Overview/Expenses/Revenue/Transactions/Goals/Reports'
  && M.ACCOUNTS_FINANCE_SECTION_SELECTOR.scrollable === true
  && M.ACCOUNTS_FINANCE_SECTION_SELECTOR.kind === 'scrollable-selector'
  && M.ACCOUNTS_FINANCE_SECTION_SELECTOR.defaultSectionId === 'overview'
  && M.ACCOUNTS_FINANCE_SECTION_SELECTOR.affectsCanonical === false);
check('section select + unknown falls back to overview',
  M.selectAccountsFinanceSection('expenses').label === 'Expenses'
  && M.selectAccountsFinanceSection('nope').sectionId === 'overview');
check('every section NO_DATA, never a zero amount',
  M.ACCOUNTS_FINANCE_SECTIONS.every((s) => s.amountLabel === 'NO_DATA')
  && !/\$0\.00/.test(JSON.stringify(plan)));

check('expandable cards collapsed by default, every section covered',
  M.ACCOUNTS_FINANCE_CARDS.length === 12
  && M.ACCOUNTS_FINANCE_CARDS.every((c) => c.expandable && c.defaultExpanded === false)
  && M.ACCOUNTS_FINANCE_SECTIONS.every(
    (s) => M.accountsFinanceCardsForSection(s.sectionId).length >= 1));
check('card toggle is pure and ignores unknown ids', (() => {
  const id = M.ACCOUNTS_FINANCE_CARDS[0].id;
  const opened = M.toggleAccountsFinanceCard([], id);
  return opened.join() === id
    && M.toggleAccountsFinanceCard(opened, id).length === 0
    && M.toggleAccountsFinanceCard(opened, 'accounts-finance.card.nope').join() === id;
})());

const icon = M.BLACK_CREDIT_CARD_ICON;
check('compact black credit-card icon record, icon only',
  icon.id === 'accounts-finance.card-icon.black-credit-card'
  && icon.icon === 'credit-card' && icon.finish === 'black' && icon.size === 'compact'
  && icon.isCardOnFile === false && icon.showsNumber === false
  && icon.showsBalance === false && icon.amountLabel === 'NO_DATA');

check('account records: service names only, 24 + 1 empty scope',
  M.ACCOUNTS_FINANCE_ACCOUNTS.length === 24
  && M.ACCOUNTS_FINANCE_EMPTY_SCOPES.length === 1
  && M.ACCOUNTS_FINANCE_EMPTY_SCOPES[0].accountScope === 'jonesside21dr'
  && M.ACCOUNTS_FINANCE_ACCOUNTS.every((r) => r.status === 'NOT_CONNECTED'
    && r.amountLabel === 'NO_DATA' && r.execution === 'DISABLED' && !('balance' in r)));
const groups = M.accountsFinanceDuplicateGroups();
check('duplicates separate per email (6 services)',
  groups.length === 6
  && groups.every((g) => g.records.length >= 2
    && new Set(g.records.map((r) => r.accountScope)).size === g.records.length
    && new Set(g.records.map((r) => r.seamId)).size === g.records.length));
check('MetaMask/Coinbase duplicates keep distinct emails',
  groups.find((g) => g.service === 'MetaMask').records
    .map((r) => r.accountEmail).join(',') === 'Danieljrich169@gmail.com,jaysonb0777@gmail.com'
  && groups.find((g) => g.service === 'Coinbase').records.length === 3);
check('account filter aligns with deck options', (() => {
  const all = M.filterAccountsFinanceAccounts('All').length;
  const a = M.filterAccountsFinanceAccounts('jaybeee709');
  const b = M.filterAccountsFinanceAccounts('Danieljrich169');
  const other = M.filterAccountsFinanceAccounts('Other emails');
  return all === 24 && a.length + b.length + other.length === all
    && a.every((r) => r.accountScope === 'jaybeee709')
    && b.every((r) => r.accountScope === 'rich169')
    && other.every((r) => !['jaybeee709', 'rich169'].includes(r.accountScope));
})());

check('Cash App spending separate from crypto wallet',
  M.CASH_APP_SPENDING_RECORD.lane === 'SPENDING'
  && M.CASH_APP_SPENDING_RECORD.separateFromCryptoWallet === true
  && M.CRYPTO_WALLET_WATCH_ONLY_RECORD.separateFromCashApp === true
  && M.CASH_APP_SPENDING_RECORD.id !== M.CRYPTO_WALLET_WATCH_ONLY_RECORD.id);
check('wallet watch-only NO_DATA, no address, cannot execute',
  M.CRYPTO_WALLET_WATCH_ONLY_RECORD.watchOnly === true
  && M.CRYPTO_WALLET_WATCH_ONLY_RECORD.address === null
  && M.CRYPTO_WALLET_WATCH_ONLY_RECORD.amountLabel === 'NO_DATA'
  && M.CRYPTO_WALLET_WATCH_ONLY_RECORD.canExecute === false
  && M.CRYPTO_WALLET_WATCH_ONLY_RECORD.execution === 'DISABLED');

check('financial actions confirm-required, never one-tap',
  M.ACCOUNTS_FINANCE_ACTIONS.length === 6
  && M.ACCOUNTS_FINANCE_ACTIONS.every((a) => a.confirmRequired === true
    && a.oneTap === false && a.canExecute === false && a.execution === 'DISABLED'
    && a.steps.join(',') === 'review,confirm,owner-gate'));
check('unconfirmed and confirmed requests both refused (DISABLED)',
  M.requestAccountsFinanceAction('accounts-finance.move-money').allowed === false
  && /confirm-required/.test(M.requestAccountsFinanceAction('accounts-finance.move-money').reason)
  && M.requestAccountsFinanceAction('accounts-finance.move-money', { confirmed: true }).allowed === false
  && /DISABLED/.test(M.requestAccountsFinanceAction('accounts-finance.move-money', { confirmed: true }).reason)
  && M.requestAccountsFinanceAction('accounts-finance.nope', { confirmed: true }).allowed === false);

check('amount label: absent is NO_DATA, measured zero labelled measured',
  M.accountsFinanceAmountLabel(null) === 'NO_DATA'
  && M.accountsFinanceAmountLabel(undefined) === 'NO_DATA'
  && M.accountsFinanceAmountLabel(Number.NaN) === 'NO_DATA'
  && M.accountsFinanceAmountLabel(0) === '$0.00 (measured)');

check('deck alignment covers all 6 accounts-finance controls',
  M.ACCOUNTS_FINANCE_DECK_CONTROL_IDS.length === 6
  && M.ACCOUNTS_FINANCE_DECK_CONTROL_IDS.every((id) => M.ACCOUNTS_FINANCE_DECK_ALIGNMENT[id]));

const src = readFileSync(path.join(WORKTREE, 'src/accounts-finance-declutter.ts'), 'utf8');
check('no network/env/key value in module',
  !/fetch\(|XMLHttpRequest|process\.env|import\.meta\.env/.test(src)
  && !/(\bsk-[A-Za-z0-9]{8,})/.test(src)
  && !/0x[a-fA-F0-9]{40}/.test(src));

finish(report);

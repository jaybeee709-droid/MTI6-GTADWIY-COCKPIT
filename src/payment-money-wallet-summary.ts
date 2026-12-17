/* Payment / Money / Wallet stack summary for Settings Roadmap.
 * Derived ONLY from the built records' own checklist functions
 * (universal-payment-engine, payment-engine-audit-pay13-20,
 * universal-money-movement-engine, master-wallet-stack,
 * wallet-master-plan, wallet-api-key-seams). Design records,
 * NOT_CONNECTED / DESIGN_ONLY — no account accessed, no funds
 * moved, balances NO_DATA, execution DISABLED. Live activation
 * stays PAY-12 separate Daniel approval. */
import { paymentChecklist } from './universal-payment-engine';
import { payExtensionChecklist } from './payment-engine-audit-pay13-20';
import { moneyMovementChecklist } from './universal-money-movement-engine';
import { WALLET_LAYERS, portfolioSummary } from './master-wallet-stack';
import { walletMasterChecklist } from './wallet-master-plan';
import { walletKeySeamSummary } from './wallet-api-key-seams';

export interface StackSummaryRow {
  id: string;
  label: string;
  detail: string;
  state: 'DESIGN_ONLY' | 'NOT_CONNECTED' | 'RECORD_ONLY';
  execution: 'DISABLED';
}

export function paymentMoneyWalletSummary(): {
  rows: StackSummaryRow[];
  execution: 'DISABLED';
  balances: 'NO_DATA';
  accountsAccessed: false;
  fundsMoved: false;
  connectedClaimed: false;
} {
  const pay = paymentChecklist();
  const ext = payExtensionChecklist();
  const money = moneyMovementChecklist();
  const plan = walletMasterChecklist();
  const keys = walletKeySeamSummary();
  const portfolio = portfolioSummary();
  const rows: StackSummaryRow[] = [
    {
      id: 'summary.wallet-stack',
      label: `Master Wallet Stack — ${WALLET_LAYERS.length} layers`,
      detail: `${plan.walletApplications} wallet apps · ${plan.accountCategories} account categories · ${plan.roadmapCapabilities} roadmap capabilities · ${plan.urbanWalletScreens} Urban Wallet screens. Portfolio ${portfolio.totalWealth} (no public address recorded).`,
      state: 'RECORD_ONLY',
      execution: 'DISABLED',
    },
    {
      id: 'summary.wallet-keys',
      label: `Wallet API key seams — ${keys.total}`,
      detail: `${keys.notConnected} NOT_CONNECTED · ${keys.configuredUntested} configured untested (Reown public ID, key stored ≠ connected) · seed/private keys accepted: ${keys.seedOrPrivateKeysAccepted} (never).`,
      state: 'NOT_CONNECTED',
      execution: 'DISABLED',
    },
    {
      id: 'summary.payment-engine',
      label: `Universal Payment Engine — PAY-1..${ext.payTotal}`,
      detail: `${pay.apps} payment apps · ${pay.quickActions} quick actions · ${pay.starChecks} STAR checks · quote PENDING_VERIFIED_QUOTE until measured. Design only, no account accessed.`,
      state: 'DESIGN_ONLY',
      execution: 'DISABLED',
    },
    {
      id: 'summary.money-movement',
      label: `Universal Money Movement — ${money.acquisitionTotal} acquisition apps`,
      detail: `${money.bankingApps} banking/payment + ${money.cryptoApps} crypto · ${money.spendingCards} spending-card routes · ${money.switcherButtons} switcher buttons · Wise fiat-only, Kraken excluded NY.`,
      state: 'DESIGN_ONLY',
      execution: 'DISABLED',
    },
  ];
  return {
    rows,
    execution: 'DISABLED',
    balances: 'NO_DATA',
    accountsAccessed: false,
    fundsMoved: false,
    connectedClaimed: false,
  };
}

export function paymentMoneyWalletSummaryProblems(): string[] {
  const problems: string[] = [];
  const s = paymentMoneyWalletSummary();
  if (s.rows.length !== 4) problems.push('summary rows != 4');
  if (s.rows.some((r) => r.execution !== 'DISABLED' || !r.label || !r.detail)) {
    problems.push('summary row malformed or execution not DISABLED');
  }
  if (s.balances !== 'NO_DATA' || s.accountsAccessed || s.fundsMoved
    || s.connectedClaimed) {
    problems.push('summary must claim no access, no funds moved, NO_DATA');
  }
  const ids = s.rows.map((r) => r.id);
  if (new Set(ids).size !== ids.length) problems.push('duplicate summary row id');
  return problems;
}

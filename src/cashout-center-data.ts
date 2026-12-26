/* Cash-out center (owner Dec 25 20:31 EST): cash out crypto
 * from app to PayPal / cards / Cash App / Chime, or a crypto
 * card from the platform; owner notes exchanges can tell
 * cash-out. PREPARE-ONLY catalog: off-ramp routes with fees/
 * limits/KYC honest, tax/reporting labels, pinned finance tabs
 * NOT_CONNECTED until owner connects (reserved gate), owner
 * approves each cash-out, CAN_EXECUTE=false, no evasion.
 * MTI6 never holds funds/keys; licensed venue/issuer does. */
export const CASHOUT_CAN_EXECUTE = false;
export interface CashoutRoute {
  id: string; title: string; how: string; fees: string;
  limits: string; kyc: string; tax: string; status: 'NOT_CONNECTED' | 'PREPARE_ONLY';
}
export const CASHOUT_ROUTES: CashoutRoute[] = [
  { id: 'paypal', title: '💙 PayPal', how: 'Sell crypto inside PayPal (their custody) or licensed exchange → bank → PayPal. MTI6 prepares amount/route checklist only.', fees: 'PayPal crypto buy/sell spread + transaction fee (tiered %); instant transfer fee if used.', limits: 'PayPal weekly buy/sell + transfer limits per account standing.', kyc: 'PayPal account KYC required — fails email-only today; owner future ruling.', tax: 'Sale = taxable event; PayPal/exchange reports (1099-DA era).', status: 'NOT_CONNECTED' },
  { id: 'cash-app', title: '💚 Cash App', how: 'BTC sell inside Cash App to Cash App balance, then instant deposit to bank/debit. Only BTC supported there.', fees: 'Cash App BTC sell fee/spread; instant deposit % fee, standard free.', limits: 'Cash App BTC buy/sell/withdraw limits per verification level.', kyc: 'Cash App identity verification required — fails email-only today.', tax: 'Sale taxable; Cash App reports; keep cost basis.', status: 'NOT_CONNECTED' },
  { id: 'chime', title: '🏦 Chime', how: 'No native crypto in Chime: licensed exchange sell → ACH to Chime account. MTI6 prepares checklist.', fees: 'Exchange sell fee/spread; ACH usually free 1–3 days.', limits: 'Exchange withdrawal + Chime deposit limits.', kyc: 'Exchange + Chime KYC required — fails email-only today.', tax: 'Sale taxable at exchange; bank deposit itself not income (records kept).', status: 'NOT_CONNECTED' },
  { id: 'bank-ach', title: '🏛️ Bank ACH / wire', how: 'Licensed exchange sell → ACH/wire to your bank in your name.', fees: 'Sell fee/spread; ACH free-ish, wire fee per bank/exchange.', limits: 'Exchange + bank limits; large amounts may need source-of-funds docs.', kyc: 'Full KYC at exchange + bank.', tax: 'Sale taxable; 1099-DA; large transfers may trigger bank reporting (CTR over $10k cash rules — bank handles).', status: 'NOT_CONNECTED' },
  { id: 'crypto-card', title: '💳 Crypto debit card (licensed issuer partner)', how: 'Platform card only via licensed issuer partner (bank-issued, Visa/Mastercard network): spend crypto, issuer converts at sale. MTI6 cannot issue cards itself.', fees: 'Conversion spread/fee per spend, ATM fees, possible monthly/annual fee — read issuer terms.', limits: 'Issuer daily spend/ATM limits; supported coins/regions vary.', kyc: 'Issuer KYC + US availability varies — many cards restricted by state; fails email-only today.', tax: 'EVERY spend is a taxable disposal — lots tracked in tax center.', status: 'NOT_CONNECTED' },
  { id: 'dex-wallet', title: '👛 DEX → owner wallet (no cash-out)', how: 'Self-custody holding, not dollars: DEX no-signup seam, you sign. Cash-out still needs a lawful off-ramp above.', fees: 'Gas + pool fee.', limits: 'Liquidity/slippage.', kyc: 'No signup on DEX; off-ramp later is KYC.', tax: 'Swap = taxable disposal; transfer to own wallet generally not a sale.', status: 'PREPARE_ONLY' },
];
export const PINNED_FINANCE_TABS = [
  { id: 'cash-app', label: '💚 Cash App', status: 'NOT_CONNECTED' },
  { id: 'paypal', label: '💙 PayPal', status: 'NOT_CONNECTED' },
  { id: 'chime', label: '🏦 Chime', status: 'NOT_CONNECTED' },
] as const;
export const CASHOUT_NOTE = 'Exchanges/venues can tell cash-out: licensed venues report sales/withdrawals (1099-DA, AML monitoring). That is normal legal reporting — MTI6 keeps your records clean, never routes around it.';
export function cashoutProblems(): string[] {
  const p: string[] = [];
  if (CASHOUT_CAN_EXECUTE !== false) p.push('CAN_EXECUTE');
  for (const r of CASHOUT_ROUTES) if (!r.fees || !r.limits || !r.kyc || !r.tax) p.push(`labels ${r.id}`);
  if (PINNED_FINANCE_TABS.some((t) => t.status !== 'NOT_CONNECTED')) p.push('pinned tabs must start NOT_CONNECTED');
  return p;
}

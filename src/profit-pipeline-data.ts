/* Profit pipeline (owner Dec 25 20:28 EST): profit in stocks ->
 * turn it to crypto -> app -> wallet. PREPARE-ONLY screen:
 * each step status/fees/tax event labelled, bots prepare,
 * owner approves/signs every real step, CAN_EXECUTE=false.
 * Lawful route only: sell in licensed brokerage, settle, bank
 * transfer, buy crypto on licensed venue/DEX seam, withdraw to
 * owner wallet. No bypass/evasion routing; tokenized-stock
 * conversion only where lawful + US-available (flagged, most
 * are RESTRICTED for US — see stock-derivatives-data). */
export const PIPELINE_CAN_EXECUTE = false;
export interface PipelineStep {
  id: string; title: string; detail: string; fees: string;
  taxEvent: string; gate: string; status: 'PREPARE_ONLY' | 'NOT_CONNECTED';
}
export const PROFIT_PIPELINE: PipelineStep[] = [
  { id: 'stock-profit', title: '1 · Stock profit (paper today)', detail: 'Paper P&L in Markets portfolio; real profit only inside your licensed brokerage account.', fees: 'Paper: none. Real: brokerage commission/spread per venue.', taxEvent: 'None until sale.', gate: 'Owner reviews position', status: 'PREPARE_ONLY' },
  { id: 'sell', title: '2 · Sell stock', detail: 'Bots prepare sell ticket (symbol, qty, limit); you approve and place it in the brokerage official screen/API.', fees: 'Commission (often $0 US stocks) + bid/ask spread + SEC/FINRA fees on sells.', taxEvent: 'TAXABLE EVENT: capital gain/loss, 1099-B, short vs long term, wash-sale watch.', gate: 'Owner approves each sale', status: 'NOT_CONNECTED' },
  { id: 'brokerage-cash', title: '3 · Brokerage cash (settlement)', detail: 'Sale proceeds settle (T+1 US stocks) into brokerage cash / sweep.', fees: 'Sweep yield/fees per brokerage.', taxEvent: 'Interest taxable (1099-INT/DIV).', gate: 'Wait settlement — no unsettled-funds trading', status: 'NOT_CONNECTED' },
  { id: 'bank', title: '4 · Brokerage → your bank (ACH)', detail: 'Withdraw to your linked bank in your name; bots prepare amount/checklist only.', fees: 'ACH usually free, 1–3 business days; wire fee if chosen.', taxEvent: 'Transfer itself not taxable; records kept.', gate: 'Owner initiates in official screens', status: 'NOT_CONNECTED' },
  { id: 'buy-crypto', title: '5 · Bank → buy crypto', detail: 'Licensed crypto venue in your name, or DEX no-signup wallet seam when you rule connecting. Email-only-or-nothing: venue demanding more = skip.', fees: 'Exchange fee + spread; DEX gas + pool fee; card fees avoided (card out).', taxEvent: 'Purchase sets cost basis — record date/price/fees for 1099-DA era.', gate: 'Owner approves/signs', status: 'PREPARE_ONLY' },
  { id: 'app', title: '6 · Crypto in app / MTI6 view', detail: 'Holdings show in Markets portfolio/watchlist as verified balances only; UNKNOWN never $0.', fees: 'None in MTI6.', taxEvent: 'None for holding; staking/rewards taxable if any.', gate: 'Read-only view', status: 'PREPARE_ONLY' },
  { id: 'wallet', title: '7 · App/exchange → owner wallet', detail: 'Withdraw to your self-custody wallet address you control; bots prepare address-check + test-amount checklist, you sign/send.', fees: 'Network gas + venue withdrawal fee.', taxEvent: 'Own-wallet transfer generally not a sale; keep records; fees may affect basis.', gate: 'Owner signs — seed/keys never in MTI6', status: 'PREPARE_ONLY' },
  { id: 'tokenized-shortcut', title: '⚠️ Tokenized-stock shortcut?', detail: 'Tokenized stocks could skip some steps ONLY where lawful + US-available. Today most are RESTRICTED for US persons (see derivatives catalog) — flagged, never routed.', fees: 'Issuer/venue fees if ever lawful.', taxEvent: 'Still taxable; security-token rules apply.', gate: 'Blocked until lawful US route verified + owner ruling', status: 'NOT_CONNECTED' },
];
export interface PipelineEstimate { gross: number; estFees: number; estTaxReserve: number; netToCrypto: number; note: string }
/* Planning estimate only — labelled assumptions, not tax advice,
 * not a quote. Fees/tax unknown => reserve shown, never hidden. */
export function pipelineEstimate(grossProfit: number, feePct = 1, taxReservePct = 15): PipelineEstimate | null {
  if (!Number.isFinite(grossProfit) || grossProfit <= 0) return null;
  const estFees = +(grossProfit * feePct / 100).toFixed(2);
  const estTaxReserve = +(grossProfit * taxReservePct / 100).toFixed(2);
  return {
    gross: grossProfit, estFees, estTaxReserve,
    netToCrypto: +(grossProfit - estFees - estTaxReserve).toFixed(2),
    note: `Estimate only: ${feePct}% all-in fees + ${taxReservePct}% tax reserve assumed. Real fees/tax per venue + your tax pro.`,
  };
}
export function profitPipelineProblems(): string[] {
  const p: string[] = [];
  if (PIPELINE_CAN_EXECUTE !== false) p.push('CAN_EXECUTE');
  if (PROFIT_PIPELINE.length !== 8) p.push('steps');
  for (const s of PROFIT_PIPELINE) if (!s.fees || !s.taxEvent || !s.gate) p.push(`labels ${s.id}`);
  if (pipelineEstimate(0) !== null) p.push('zero profit must be null');
  return p;
}

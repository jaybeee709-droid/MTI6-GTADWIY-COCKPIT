/* Money box (owner direction 2026-12-12): the top dollar box
 * selects WHICH money the cockpit is talking about.
 *
 * Two sources, never mixed:
 *  - REAL: the owner's real crypto, under the balance truth
 *    hierarchy below — never $0.00 for an absence, never invented.
 *  - PAPER (fake money): an owner-set amount of any crypto
 *    symbol, for SIMULATION only. Paper selection feeds the
 *    simulator's amount/currency assumptions and is labelled
 *    PAPER everywhere it appears. It is never a balance, never
 *    usable to prepare/approve/sign a real swap, and execution
 *    stays disabled. */
export type MoneySource = 'REAL' | 'PAPER';

export interface MoneyBoxSelection {
  source: MoneySource;
  /** Selected REAL asset code (fiat or crypto, Capital Hub). */
  realAsset: string;
  /** Paper asset symbol (any crypto the owner names). */
  paperAsset: string;
  /** Paper amount in that asset — simulation assumption only. */
  paperAmount: number;
  updatedAt: number;
}

export const MONEY_BOX_KEY = 'mti6_money_box_v1';
export const MONEY_BOX_EVENT = 'mti6-money-box';
export const PAPER_QUICK_ASSETS = ['USDC', 'USDT', 'ETH', 'BTC', 'SOL', 'WETH'];
export const PAPER_MAX_AMOUNT = 1_000_000_000_000;

export const DEFAULT_MONEY_BOX: MoneyBoxSelection = {
  source: 'REAL',
  realAsset: 'USD',
  paperAsset: 'USDC',
  paperAmount: 50,
  updatedAt: 0,
};

/** Any crypto symbol the owner types: 2–12 letters/digits. */
export function normalizePaperAsset(raw: string): string | null {
  const s = raw.trim().toUpperCase();
  return /^[A-Z0-9]{2,12}$/.test(s) ? s : null;
}

export function normalizePaperAmount(raw: string): number | null {
  const n = Number(raw.replace(/,/g, ''));
  return Number.isFinite(n) && n > 0 && n <= PAPER_MAX_AMOUNT ? n : null;
}

export function loadMoneyBox(): MoneyBoxSelection {
  try {
    const raw = localStorage.getItem(MONEY_BOX_KEY);
    if (!raw) return { ...DEFAULT_MONEY_BOX };
    const p = JSON.parse(raw) as Partial<MoneyBoxSelection>;
    const asset = typeof p.paperAsset === 'string' ? normalizePaperAsset(p.paperAsset) : null;
    const amount =
      typeof p.paperAmount === 'number' && Number.isFinite(p.paperAmount) &&
      p.paperAmount > 0 && p.paperAmount <= PAPER_MAX_AMOUNT
        ? p.paperAmount
        : null;
    if (!asset || amount === null) return { ...DEFAULT_MONEY_BOX };
    return {
      source: p.source === 'PAPER' ? 'PAPER' : 'REAL',
      realAsset: typeof p.realAsset === 'string' && /^[A-Z0-9-]{2,14}$/.test(p.realAsset) ? p.realAsset : 'USD',
      paperAsset: asset,
      paperAmount: amount,
      updatedAt: typeof p.updatedAt === 'number' ? p.updatedAt : 0,
    };
  } catch {
    return { ...DEFAULT_MONEY_BOX };
  }
}

export function saveMoneyBox(sel: MoneyBoxSelection): MoneyBoxSelection {
  const next = { ...sel, updatedAt: Date.now() };
  try {
    localStorage.setItem(MONEY_BOX_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — selection stays in memory */
  }
  try {
    window.dispatchEvent(new CustomEvent(MONEY_BOX_EVENT, { detail: next }));
  } catch {
    /* non-browser context */
  }
  return next;
}

export function formatPaperAmount(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 8 });
}

/** One-line honest label for simulator/desk context. */
export function moneyBoxContextLabel(sel: MoneyBoxSelection): string {
  return sel.source === 'PAPER'
    ? `PAPER MONEY SELECTED — ${formatPaperAmount(sel.paperAmount)} ${sel.paperAsset} (FAKE, SIMULATION ONLY, NOT A BALANCE)`
    : 'REAL MONEY SELECTED — balance truth hierarchy applies (KNOWN / DATA UNAVAILABLE / NO DATA / NOT CONNECTED); nothing invented';
}

/* Balance truth hierarchy (owner review 2026-12-12) — four
 * distinct absence/presence states, never collapsed:
 *  KNOWN            a measured balance value exists (a measured
 *                   zero is KNOWN, shown as 0, not an absence).
 *  DATA UNAVAILABLE a source is connected/saved and covers the
 *                   asset, but no value has been read here yet,
 *                   or the read was attempted and failed.
 *  NO DATA          a source exists but does not cover this
 *                   asset (e.g. BTC/SOL vs the EVM watch wallet).
 *  NOT CONNECTED    no source at all: no watch wallet saved /
 *                   no account connected for that money.
 * A measured value is KNOWN outright. Otherwise precedence:
 * NOT CONNECTED (no source) → NO DATA (uncovered) →
 * DATA UNAVAILABLE (covered, unread/failed). */
export type BalanceTruth = 'KNOWN' | 'DATA_UNAVAILABLE' | 'NO_DATA' | 'NOT_CONNECTED';

/** Assets the EVM watch wallet can actually read balances for. */
export const WATCH_READABLE = ['ETH', 'USDC', 'USDT'];

export function balanceTruth(opts: {
  code: string;
  kind: 'fiat' | 'crypto';
  watchSaved: boolean;
  /** Measured value if a read succeeded on this surface. */
  knownValue?: string | null;
  /** A read was attempted on this surface and failed. */
  readFailed?: boolean;
}): BalanceTruth {
  if (opts.knownValue !== undefined && opts.knownValue !== null) return 'KNOWN';
  if (opts.kind === 'fiat') return 'NOT_CONNECTED'; // no fiat account rail connected
  if (!opts.watchSaved) return 'NOT_CONNECTED';
  if (!WATCH_READABLE.includes(opts.code.toUpperCase())) return 'NO_DATA';
  return 'DATA_UNAVAILABLE'; // unread here, or readFailed — either way not a value
}

export const BALANCE_TRUTH_LABEL: Record<BalanceTruth, string> = {
  KNOWN: 'KNOWN',
  DATA_UNAVAILABLE: 'DATA UNAVAILABLE',
  NO_DATA: 'NO DATA',
  NOT_CONNECTED: 'NOT CONNECTED',
};

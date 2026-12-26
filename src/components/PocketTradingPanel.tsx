/* PocketTradingPanel — right-rail trading panel, Pocket Option style,
 * MTI6 setup (Daniel 2026-12-24).
 *
 * PREPARE ONLY. This panel never places, signs, sends, or settles a
 * trade. The big UP / DOWN buttons only hand a prepared draft to the
 * parent through onPrepare. EXECUTE is gated OFF and stays disabled.
 *
 * Honest data: no venue or account is connected here, so payout and
 * balance are NO DATA — never a made-up number, never $0.00, never a
 * payout percent. The prepared list comes from props; this panel
 * keeps no list of its own and fetches nothing.
 *
 * Vision-impaired first: every tap target is at least 56px tall,
 * labels are large, bold, and in plain words. Time, amount, and
 * the big UP / DOWN buttons sit together in that order, with one
 * plain "Picked:" line right above UP / DOWN.
 *
 * ONE canonical list (2026-12-26): the time buttons, plain-words
 * labels, and amount presets are derived from EXPIRY_OPTIONS and
 * AMOUNT_PRESETS in src/pocket-trading-layout.ts — the same list
 * the prepare logic validates against (14 rungs 5s..4h, presets
 * $1..$500). This panel keeps no expiry/preset list of its own.
 *
 * Chart colour law is scoped to these order controls only:
 * green = UP, red = DOWN (MTI6_CHART tokens). NO DATA lines never
 * render green or red.
 */
import React, { useState } from 'react';
import { MTI6_CHART } from '../tokens';
import {
  AMOUNT_PRESETS,
  EXPIRY_OPTIONS,
  expiryById,
  validateAmount,
  type ExpiryId,
} from '../pocket-trading-layout';

export type PocketDirection = 'UP' | 'DOWN';

/** Same 14 rungs the prepare logic validates against. */
export type PocketExpiry = ExpiryId;

export const POCKET_EXPIRIES: readonly PocketExpiry[] =
  EXPIRY_OPTIONS.map((option) => option.id);

/** Plain words for each expiry, from the canonical ladder. */
export const POCKET_EXPIRY_PLAIN: Record<PocketExpiry, string> =
  Object.fromEntries(
    EXPIRY_OPTIONS.map((option) => [option.id, option.plainLabel]),
  ) as Record<PocketExpiry, string>;

/** Quick amount choices: the canonical preset list, re-exported.
 *  These are choices the owner taps, not a balance and not a
 *  promise of any payout. */
export const POCKET_AMOUNT_PRESETS: readonly number[] = AMOUNT_PRESETS;

/** Execution is gated off. This is a fixed fact, not a setting. */
export const POCKET_EXECUTION_STATE = 'DISABLED' as const;
export const POCKET_PAYOUT_STATE = 'NO_DATA' as const;
export const POCKET_BALANCE_STATE = 'NO_DATA' as const;

/** One prepared draft. PREPARED is the ceiling — it is not placed. */
export interface PocketPrepareDraft {
  assetLabel: string;
  direction: PocketDirection;
  expiry: PocketExpiry;
  amount: number;
  state: 'PREPARED';
  execution: typeof POCKET_EXECUTION_STATE;
  canExecute: false;
  payout: typeof POCKET_PAYOUT_STATE;
  balance: typeof POCKET_BALANCE_STATE;
}

/** A prepared item the parent holds and passes back in for display. */
export interface PocketPreparedItem {
  id: string;
  assetLabel: string;
  direction: PocketDirection;
  expiry: PocketExpiry;
  amount: number;
  /** Plain time words from the parent, e.g. "2:51 AM". Optional. */
  preparedAtLabel?: string;
}

export interface PocketTradingPanelProps {
  /** What is being watched, e.g. "BTC / USD". Shown big at the top. */
  assetLabel: string;
  /** Prepared drafts held by the parent. Display only, never placed. */
  prepared?: readonly PocketPreparedItem[];
  /** Called when UP or DOWN is tapped. Prepare only — the parent
   *  records the draft; nothing is placed, signed, or sent. */
  onPrepare?: (draft: PocketPrepareDraft) => void;
  defaultExpiry?: PocketExpiry;
  defaultAmount?: number;
}

const TAP =
  'min-h-[56px] min-w-[56px] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#00B7FF]';

/* Typed amount goes through the same validateAmount the prepare
 * logic uses: known and above 0, or no prepare. Empty/blank text
 * is UNKNOWN (null), never 0. */
function parseAmount(text: string): number | null {
  if (text.trim() === '') return null;
  return validateAmount(Number(text)).amount;
}

export const PocketTradingPanel: React.FC<PocketTradingPanelProps> = ({
  assetLabel,
  prepared = [],
  onPrepare,
  defaultExpiry = '1m',
  defaultAmount = 10,
}) => {
  const [expiry, setExpiry] = useState<PocketExpiry>(
    expiryById(defaultExpiry) ? defaultExpiry : '1m',
  );
  const [amountText, setAmountText] = useState<string>(String(defaultAmount));
  const amount = parseAmount(amountText);
  const amountReady = amount !== null;

  const prepare = (direction: PocketDirection) => {
    if (amount === null) return;
    onPrepare?.({
      assetLabel,
      direction,
      expiry,
      amount,
      state: 'PREPARED',
      execution: POCKET_EXECUTION_STATE,
      canExecute: false,
      payout: POCKET_PAYOUT_STATE,
      balance: POCKET_BALANCE_STATE,
    });
  };

  return (
    <section
      aria-label={`Trade panel for ${assetLabel}. Prepare only.`}
      className="w-full rounded-2xl border border-white/10 bg-[#151515] p-4 text-white"
    >
      {/* Asset + plain truth line */}
      <h2 className="text-2xl font-extrabold leading-tight">{assetLabel}</h2>
      <p className="mt-1 text-base font-semibold text-[#B8B8B8]">
        Prepare only. This does not place a trade.
      </p>

      {/* Balance + payout: NO DATA, never invented */}
      <div className="mt-4 space-y-2 rounded-xl bg-[#101010] p-3">
        <p className="flex flex-wrap items-baseline justify-between gap-2 text-lg">
          <span className="font-bold">Balance</span>
          <span className="font-extrabold text-[#B8B8B8]">NO DATA</span>
        </p>
        <p className="text-base text-[#B8B8B8]">
          No account is connected, so no balance is shown.
        </p>
        <p className="flex flex-wrap items-baseline justify-between gap-2 text-lg">
          <span className="font-bold">Payout</span>
          <span className="font-extrabold text-[#B8B8B8]">NO DATA</span>
        </p>
        <p className="text-base text-[#B8B8B8]">
          No payout number is shown, because none is connected.
        </p>
      </div>

      {/* Expiry: how long the prepared trade would run */}
      <h3 className="mt-5 text-lg font-extrabold">Time</h3>
      <p className="text-base text-[#B8B8B8]" aria-live="polite">
        Picked: {POCKET_EXPIRY_PLAIN[expiry]}
      </p>
      <div className="mt-2 grid grid-cols-4 gap-2" role="group" aria-label="Pick a time">
        {POCKET_EXPIRIES.map((option) => {
          const picked = option === expiry;
          return (
            <button
              key={option}
              type="button"
              onClick={() => setExpiry(option)}
              aria-pressed={picked}
              aria-label={POCKET_EXPIRY_PLAIN[option]}
              className={`${TAP} rounded-xl border px-2 text-xl font-extrabold ${
                picked
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 bg-[#202020] text-white'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Amount: quick taps plus a big type-in box */}
      <h3 className="mt-5 text-lg font-extrabold">Amount</h3>
      <div className="mt-2 grid grid-cols-4 gap-2" role="group" aria-label="Pick an amount">
        {POCKET_AMOUNT_PRESETS.map((preset) => {
          const picked = amount === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => setAmountText(String(preset))}
              aria-pressed={picked}
              aria-label={`Amount ${preset} dollars`}
              className={`${TAP} rounded-xl border px-2 text-xl font-extrabold ${
                picked
                  ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                  : 'border-white/15 bg-[#202020] text-white'
              }`}
            >
              ${preset}
            </button>
          );
        })}
      </div>
      <label className="mt-3 block text-base font-bold" htmlFor="pocket-amount">
        Or type an amount
      </label>
      <input
        id="pocket-amount"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={amountText}
        onChange={(event) => setAmountText(event.target.value)}
        aria-describedby="pocket-amount-hint"
        className={`${TAP} mt-1 w-full rounded-xl border border-white/15 bg-[#101010] px-4 text-2xl font-extrabold text-white`}
      />
      <p id="pocket-amount-hint" className="mt-1 text-base text-[#B8B8B8]" aria-live="polite">
        {amountReady
          ? `Amount picked: $${amount.toFixed(2)}`
          : 'Type an amount bigger than 0 to prepare.'}
      </p>

      {/* One plain line tying time + amount together above UP/DOWN */}
      <p className="mt-5 text-lg font-extrabold" aria-live="polite">
        Picked: {POCKET_EXPIRY_PLAIN[expiry]}
        {amountReady ? ` · $${amount.toFixed(2)}` : ' · no amount yet'}
        {' · Prepare only'}
      </p>

      {/* Big UP / DOWN: prepare only, never place */}
      <div className="mt-3 space-y-3">
        <button
          type="button"
          onClick={() => prepare('UP')}
          disabled={!amountReady}
          aria-label={`Prepare UP for ${assetLabel}, ${POCKET_EXPIRY_PLAIN[expiry]}. Prepare only, does not place a trade.`}
          className="min-h-[72px] w-full rounded-2xl px-4 py-3 text-black focus:outline-none focus-visible:ring-4 focus-visible:ring-[#00B7FF] disabled:cursor-not-allowed disabled:opacity-40"
          style={{ backgroundColor: MTI6_CHART.up }}
        >
          <span className="block text-3xl font-extrabold leading-tight">▲ UP</span>
          <span className="block text-base font-bold">Prepare only — price goes up</span>
        </button>
        <button
          type="button"
          onClick={() => prepare('DOWN')}
          disabled={!amountReady}
          aria-label={`Prepare DOWN for ${assetLabel}, ${POCKET_EXPIRY_PLAIN[expiry]}. Prepare only, does not place a trade.`}
          className="min-h-[72px] w-full rounded-2xl px-4 py-3 text-black focus:outline-none focus-visible:ring-4 focus-visible:ring-[#00B7FF] disabled:cursor-not-allowed disabled:opacity-40"
          style={{ backgroundColor: MTI6_CHART.down }}
        >
          <span className="block text-3xl font-extrabold leading-tight">▼ DOWN</span>
          <span className="block text-base font-bold">Prepare only — price goes down</span>
        </button>
      </div>

      {/* EXECUTE: gated off, always disabled */}
      <button
        type="button"
        disabled
        aria-disabled="true"
        aria-label="Execute is disabled. Nothing is placed, signed, or sent."
        className={`${TAP} mt-4 w-full cursor-not-allowed rounded-2xl border border-white/15 bg-[#202020] px-4 text-xl font-extrabold text-[#B8B8B8] opacity-60`}
      >
        EXECUTE — DISABLED
      </button>
      <p className="mt-2 text-base font-semibold text-[#B8B8B8]">
        Execution is gated off. Nothing is placed, signed, or sent.
      </p>

      {/* Prepared list: from props, display only */}
      <h3 className="mt-5 border-t border-white/10 pt-4 text-lg font-extrabold">
        Prepared — not placed
      </h3>
      {prepared.length === 0 ? (
        <p className="mt-2 text-base text-[#B8B8B8]">Nothing prepared yet.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {prepared.map((item) => (
            <li
              key={item.id}
              className="rounded-xl bg-[#101010] p-3 text-base font-semibold"
            >
              <span
                className="font-extrabold"
                style={{
                  color: item.direction === 'UP' ? MTI6_CHART.up : MTI6_CHART.down,
                }}
              >
                {item.direction === 'UP' ? '▲ UP' : '▼ DOWN'}
              </span>{' '}
              {item.assetLabel} · {POCKET_EXPIRY_PLAIN[item.expiry]} · $
              {item.amount.toFixed(2)}
              {item.preparedAtLabel ? ` · ${item.preparedAtLabel}` : ''} · PREPARED
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default PocketTradingPanel;

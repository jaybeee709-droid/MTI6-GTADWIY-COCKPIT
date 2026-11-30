/* Swap Desk panel — barrel (Tier A split, 2026-11-30).
 *
 * SwapDeskPanel.tsx was 25,553 bytes — too large for the other chat's
 * tools (reads truncated, saves never persisted). It is now four files:
 *   SwapDesk-watch.tsx    bridge / watch wallet / detected wallets
 *                         (also the shared micro / btn / inputCls styles)
 *   SwapDesk-prepare.tsx  radar candidate + quote + prepare
 *   SwapDesk-history.tsx  prepared swaps + sign-handoff box
 *   SwapDeskPanel-core.tsx SwapDeskPanel — state, handlers, composition
 * The panel is one stateful component whose state (network, message,
 * swaps) is shared across all three sections, so the orchestrating
 * component cannot live inside any one section module; it has its
 * own small core module, the same pattern as PinnedPanels-core.tsx.
 * Existing importers keep importing from './SwapDeskPanel' — the
 * public API is unchanged: SwapDeskPanel, and nothing else.
 */
export { SwapDeskPanel } from './SwapDeskPanel-core';

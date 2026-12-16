/* Wave6 dialog/focus (2026-12-15): one central Tab trap for
 * every aria-modal dialog.
 *
 * Wave5 proved every aria-modal file handles Escape, but only
 * 3 of them trapped Tab — the rest declared aria-modal="true"
 * (which promises assistive tech the background is inert) while
 * keyboard focus walked straight out behind the dialog. Fixing
 * that file-by-file would drift again with the next panel, so
 * the trap lives here, installed once from main.tsx, and covers
 * every current and future [aria-modal="true"] surface:
 *  - the topmost (last in DOM order) modal owns Tab;
 *  - focus outside it is pulled to its first focusable;
 *  - Tab / Shift+Tab wrap at the ends;
 *  - a dialog with no focusables keeps focus on itself
 *    (tabindex=-1 added only then, never in markup);
 *  - hidden / aria-hidden / disabled / tabindex=-1 controls
 *    are not stops; checkVisibility (where the browser has it)
 *    drops display:none stops a selector cannot see.
 * Escape, initial focus and focus-return stay with each dialog
 * (they know their close control and invoker); this module
 * never closes anything and touches no app state. Capture
 * phase + stopPropagation only when the trap actually moves
 * focus, so the dialogs that already trap (app-overlays,
 * CryptoGlobe58, EarningsImmersiveShell) never double-step. */

const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), ' +
  'select:not([disabled]), textarea:not([disabled]), summary, ' +
  '[tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

type El = {
  disabled?: boolean;
  closest?: (s: string) => unknown;
  checkVisibility?: () => boolean;
  focus?: () => void;
  setAttribute?: (k: string, v: string) => void;
  hasAttribute?: (k: string) => boolean;
};

export function dialogFocusables(dialog: {
  querySelectorAll: (s: string) => ArrayLike<El>;
}): El[] {
  return Array.from(dialog.querySelectorAll(FOCUSABLE)).filter((el) => {
    if (el.disabled) return false;
    if (el.closest?.('[hidden], [aria-hidden="true"]')) return false;
    /* jsdom has no checkVisibility/layout — absence means
     * "cannot tell", so the stop is kept, never invented away. */
    if (typeof el.checkVisibility === 'function' && !el.checkVisibility()) return false;
    return true;
  });
}

export interface DialogTabEvent {
  key: string;
  shiftKey?: boolean;
  preventDefault: () => void;
  stopPropagation?: () => void;
}

/** Handle one keydown against the document's topmost modal.
 * Returns true only when focus was moved/held by the trap. */
export function handleDialogTab(
  e: DialogTabEvent,
  doc: {
    querySelectorAll: (s: string) => ArrayLike<never>;
    activeElement: unknown;
  },
): boolean {
  if (e.key !== 'Tab') return false;
  const modals = Array.from(
    doc.querySelectorAll('[aria-modal="true"]'),
  ) as unknown as Array<El & {
    querySelectorAll: (s: string) => ArrayLike<El>;
    contains: (n: unknown) => boolean;
  }>;
  const dialog = modals[modals.length - 1];
  if (!dialog) return false;
  const stops = dialogFocusables(dialog);
  const active = doc.activeElement as El | null;
  const hold = (target: El | undefined): boolean => {
    if (!target?.focus) return false;
    e.preventDefault();
    e.stopPropagation?.();
    target.focus();
    return true;
  };
  if (stops.length === 0) {
    if (!dialog.hasAttribute?.('tabindex')) dialog.setAttribute?.('tabindex', '-1');
    return hold(dialog);
  }
  if (!active || !dialog.contains(active)) {
    return hold(e.shiftKey ? stops[stops.length - 1] : stops[0]);
  }
  if (e.shiftKey && active === stops[0]) return hold(stops[stops.length - 1]);
  if (!e.shiftKey && active === stops[stops.length - 1]) return hold(stops[0]);
  return false; // mid-dialog Tab: native order, untouched
}

/** Install the trap once. Returns an uninstaller (tests). */
export function installDialogFocusTrap(
  doc: Document = document,
): () => void {
  const onKey = (e: KeyboardEvent) => {
    handleDialogTab(e, doc as never);
  };
  doc.addEventListener('keydown', onKey, true);
  return () => doc.removeEventListener('keydown', onKey, true);
}

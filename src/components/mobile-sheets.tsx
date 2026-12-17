/* Mobile sheet components (Lane 5): bottom-sheet control
 * decks + full-screen contextual-zoom sheet on phone widths
 * (<=640px, 360px included), inline forms above that.
 * Positioning/safe-area/reduced-motion live in index.css
 * (.mti6-bottom-sheet / .mti6-zoom-sheet). Z-order keeps the
 * STAR orb (z-70) reachable above every sheet and floating
 * popout windows (z-40) mounted underneath — closing a sheet
 * returns focus to the opener (origin), never unmounts them.
 * Galaxy device proof remains UNMEASURED. */
import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { PHONE_MEDIA_QUERY, isPhoneWidth } from '../mobile-sheets';

/** True at phone widths; live-updates on resize/rotate. */
export function usePhoneWidth(): boolean {
  const [phone, setPhone] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isPhoneWidth(window.innerWidth) : false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(PHONE_MEDIA_QUERY);
    const sync = () => setPhone(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);
  return phone;
}

interface SheetProps {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
}

/** Shared sheet behaviour: Esc closes, focus lands on the
 *  close button, closing returns focus to the opener. */
function useSheetFocus(onClose: () => void) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<Element | null>(null);
  useEffect(() => {
    openerRef.current = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      const opener = openerRef.current as HTMLElement | null;
      if (opener && typeof opener.focus === 'function') opener.focus();
    };
    // onClose identity may change per render; bind once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return closeRef;
}

/** Control deck as a bottom sheet (phone). Backdrop tap,
 *  handle-area close button, or Esc dismisses it. */
export const BottomSheet: React.FC<SheetProps> = ({ label, onClose, children }) => {
  const closeRef = useSheetFocus(onClose);
  return (
    <>
      <div aria-hidden className="mti6-sheet-backdrop" onClick={onClose} />
      <div
        role="dialog" aria-modal="true" aria-label={label}
        data-mobile-sheet="bottom-sheet"
        className="mti6-bottom-sheet"
      >
        <div className="mti6-sheet-handle" aria-hidden />
        <div className="flex items-center justify-between gap-2 px-1 pb-2">
          <span className="text-sm font-semibold text-white">{label}</span>
          <button
            ref={closeRef} type="button" onClick={onClose}
            aria-label={`Close ${label}`}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[#B8B8B8] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mti6-sheet-body">{children}</div>
      </div>
    </>
  );
};

/** Contextual zoom: full-screen sheet on phone, inline focus
 *  panel above phone widths. Either way close returns to the
 *  origin row/bubble and STAR stays accessible (z-70 > 60). */
export const ZoomSheet: React.FC<SheetProps & { phone: boolean }> = ({
  label, onClose, phone, children,
}) => {
  const closeRef = useSheetFocus(onClose);
  if (!phone) {
    return (
      <div
        data-mobile-sheet="inline-panel"
        className="origin-center scale-[1.02] rounded-3xl border border-[#00B7FF]/50 bg-[#0d1420] p-2 shadow-[0_0_32px_rgba(0,183,255,0.25)] transition-transform duration-300"
      >
        <div className="flex items-center justify-between px-2 pt-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#00B7FF]">
            Zoom focus — {label}
          </p>
          <button
            ref={closeRef} type="button" onClick={onClose}
            aria-label={`Close zoom focus ${label}`}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[#B8B8B8] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    );
  }
  return (
    <div
      role="dialog" aria-modal="true" aria-label={`Zoom focus ${label}`}
      data-mobile-sheet="full-screen-sheet"
      className="mti6-zoom-sheet"
    >
      <div className="flex items-center justify-between gap-2 pb-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#00B7FF]">
          Zoom focus — {label}
        </p>
        <button
          ref={closeRef} type="button" onClick={onClose}
          aria-label={`Close zoom focus ${label}`}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[#B8B8B8] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mti6-sheet-body">{children}</div>
    </div>
  );
};

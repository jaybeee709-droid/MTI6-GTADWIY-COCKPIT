/* Pinned floating window (v270 split).
 * PinnedWindow + CastStatusStrip, moved verbatim from PinnedPanels.tsx.
 * No JSX, wording, or behaviour change. */

import React, { useRef, useState } from 'react';
import { Cast, Monitor, PinOff, X } from 'lucide-react';
import {
  DEFAULT_PANEL_HEIGHT,
  DEFAULT_PANEL_WIDTH,
  clampPosition,
  movePanel,
  setPanelOpen,
  stopCast,
  unpinPanel,
  type PinnedPanel,
} from '../pinning';
import {
  CAST_STRIP_STYLE,
  CONTENT_STYLE,
  ICON_BUTTON_ACTIVE_STYLE,
  ICON_BUTTON_STYLE,
  STALE_NOTE_STYLE,
  TITLE_BAR_STYLE,
  TITLE_TEXT_STYLE,
  WINDOW_STYLE,
  useCastStatus,
} from './PinnedPanels-core';
import { CastPicker, ScreenPicker } from './PinnedPanels-pickers';

// ---------------------------------------------------------------------------
// Pinned floating window (draggable by its title bar)
// ---------------------------------------------------------------------------

export function PinnedWindow(props: {
  panel: PinnedPanel;
  children: React.ReactNode;
  stale?: boolean;
}): React.ReactNode {
  const { panel, children, stale } = props;
  const winRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ pointerId: number; offsetX: number; offsetY: number } | null>(null);
  const dragPosRef = useRef<{ x: number; y: number } | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [picker, setPicker] = useState<'screens' | 'cast' | null>(null);
  const cast = useCastStatus(panel.id);

  const pos = dragPos ?? { x: panel.x, y: panel.y };
  const width = panel.width ?? DEFAULT_PANEL_WIDTH;
  const height = panel.height ?? DEFAULT_PANEL_HEIGHT;

  const onTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const rect = winRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = {
      pointerId: e.pointerId,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* pointer capture is best-effort */
    }
  };

  const onTitlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const w = winRef.current?.offsetWidth ?? width;
    const h = winRef.current?.offsetHeight ?? height;
    const next = clampPosition(e.clientX - drag.offsetX, e.clientY - drag.offsetY, w, h);
    dragPosRef.current = next;
    setDragPos(next);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>, commit: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (commit && dragPosRef.current) {
      movePanel(panel.id, dragPosRef.current.x, dragPosRef.current.y);
    }
    dragPosRef.current = null;
    setDragPos(null);
  };

  return (
    <div
      ref={winRef}
      role="dialog"
      aria-label={panel.title}
      style={{
        ...WINDOW_STYLE,
        left: pos.x,
        top: pos.y,
        width,
        height,
        maxWidth: 'calc(100vw - 16px)',
        maxHeight: 'calc(100vh - 16px)',
      }}
    >
      <div
        style={{ ...TITLE_BAR_STYLE, cursor: dragPos ? 'grabbing' : 'grab' }}
        onPointerDown={onTitlePointerDown}
        onPointerMove={onTitlePointerMove}
        onPointerUp={(e) => endDrag(e, true)}
        onPointerCancel={(e) => endDrag(e, false)}
      >
        <span style={TITLE_TEXT_STYLE}>{panel.title}</span>
        {/* Buttons stop propagation so a tap on them never starts a drag. */}
        <span
          style={{ display: 'inline-flex', gap: 2 }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            aria-label={`Unpin ${panel.title}`}
            title="Unpin — return to normal pop-out"
            style={ICON_BUTTON_ACTIVE_STYLE}
            onClick={() => unpinPanel(panel.id)}
          >
            <PinOff size={15} />
          </button>
          <button
            type="button"
            aria-label={`Open ${panel.title} on a monitor`}
            title="Open on monitor"
            style={picker === 'screens' ? ICON_BUTTON_ACTIVE_STYLE : ICON_BUTTON_STYLE}
            onClick={() => setPicker((p) => (p === 'screens' ? null : 'screens'))}
          >
            <Monitor size={15} />
          </button>
          <button
            type="button"
            aria-label={`Cast ${panel.title} to a screen`}
            title={
              cast.status === 'active'
                ? `Cast to ${cast.record?.screen.label ?? ''} — tap to change or stop`
                : 'Cast — send this panel to another screen'
            }
            style={
              cast.status === 'active' || picker === 'cast'
                ? ICON_BUTTON_ACTIVE_STYLE
                : ICON_BUTTON_STYLE
            }
            onClick={() => setPicker((p) => (p === 'cast' ? null : 'cast'))}
          >
            <Cast size={15} />
          </button>
          <button
            type="button"
            aria-label={`Close ${panel.title} (stays pinned)`}
            title="Close — stays pinned, reopen from the pinned list"
            style={ICON_BUTTON_STYLE}
            onClick={() => setPanelOpen(panel.id, false)}
          >
            <X size={15} />
          </button>
        </span>
      </div>
      <CastStatusStrip panelId={panel.id} title={panel.title} />
      {picker && (
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 8,
              zIndex: 5,
              width: 300,
              maxWidth: 'calc(100vw - 32px)',
            }}
          >
            {picker === 'screens' ? (
              <ScreenPicker panelId={panel.id} onOpened={() => setPicker(null)} />
            ) : (
              <CastPicker
                panelId={panel.id}
                title={panel.title}
                onDone={() => setPicker(null)}
              />
            )}
          </div>
        </div>
      )}
      {stale && (
        <div style={STALE_NOTE_STYLE}>
          Showing last view — open the {panel.title} screen for live updates.
        </div>
      )}
      <div style={CONTENT_STYLE}>{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CastStatusStrip — cast state shown ON the panel.
// "CAST TO: <screen>" only while the cast window is actually open;
// "LAST CAST: <screen>" when the record survives but the window is
// gone (e.g. after a reload — tap Cast to reopen); "NOT CAST" when
// there is no cast record. Never claims a cast that is not live.
// ---------------------------------------------------------------------------

export function CastStatusStrip(props: { panelId: string; title: string }): React.ReactNode {
  const { panelId, title } = props;
  const cast = useCastStatus(panelId);
  if (cast.status === 'none') {
    return (
      <div style={{ ...CAST_STRIP_STYLE, background: 'transparent' }}>
        <span style={{ color: '#9ca3af' }}>NOT CAST</span>
      </div>
    );
  }
  const label =
    cast.record?.screen.description ?? cast.record?.screen.label ?? 'Unknown screen';
  if (cast.status === 'active') {
    return (
      <div style={CAST_STRIP_STYLE}>
        <Cast size={12} color="#8B5CFF" />
        <span style={{ flex: 1, minWidth: 0, color: '#e5e7eb' }}>
          CAST TO: {label}
        </span>
        <button
          type="button"
          style={{
            padding: '2px 8px',
            borderRadius: 5,
            border: '1px solid #2a3348',
            background: '#1f2937',
            color: '#e5e7eb',
            cursor: 'pointer',
            fontSize: 11,
          }}
          onClick={() => stopCast(panelId)}
        >
          Stop cast
        </button>
      </div>
    );
  }
  return (
    <div style={{ ...CAST_STRIP_STYLE, background: 'rgba(251,191,36,0.08)' }}>
      <Cast size={12} color="#fbbf24" />
      <span style={{ flex: 1, minWidth: 0, color: '#fbbf24' }}>
        LAST CAST: {label} — window closed, tap Cast to reopen
      </span>
      <button
        type="button"
        style={{
          padding: '2px 8px',
          borderRadius: 5,
          border: '1px solid #2a3348',
          background: '#1f2937',
          color: '#e5e7eb',
          cursor: 'pointer',
          fontSize: 11,
        }}
        onClick={() => stopCast(panelId)}
        aria-label={`Clear last cast for ${title}`}
      >
        Clear
      </button>
    </div>
  );
}

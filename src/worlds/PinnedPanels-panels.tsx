/* Panel components (v270 split).
 * PinnablePanel + PinnedPanels + PinnedList, moved verbatim from
 * PinnedPanels.tsx. No JSX, wording, or behaviour change. */

import React, { useEffect, useRef, useState } from 'react';
import { Cast, Monitor, Pin, X } from 'lucide-react';
import {
  pinPanel,
  setPanelOpen,
    setPanelTitle,
  stopCast,
  unpinPanel,
  type PinnedPanel,
} from '../pinning';
import {
  CONTENT_STYLE,
  ICON_BUTTON_ACTIVE_STYLE,
  ICON_BUTTON_STYLE,
  TITLE_BAR_STYLE,
  TITLE_TEXT_STYLE,
  contentRegistry,
  markPinnedContentStale,
  registerPinnedContent,
  useCastStatus,
  usePinnedPanels,
  useRegistryTick,
} from './PinnedPanels-core';
import { CastStatusStrip, PinnedWindow } from './PinnedPanels-window';
import { CastPicker, ScreenPicker } from './PinnedPanels-pickers';

// ---------------------------------------------------------------------------
// PinnablePanel — the generic wrapper. Any pop-out panel can use it.
// ---------------------------------------------------------------------------

export function PinnablePanel(props: {
  panelId: string;
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}): React.ReactNode {
  const { panelId, title, children, defaultOpen = true } = props;
  const pinnedPanels = usePinnedPanels();
  const pinned = pinnedPanels.find((p) => p.id === panelId);
  const [visible, setVisible] = useState(defaultOpen);
  const [picker, setPicker] = useState<'screens' | 'cast' | null>(null);
  const cast = useCastStatus(panelId);
  const popoutRef = useRef<HTMLDivElement | null>(null);

  // Keep the global layer's copy of this panel's content current.
  useEffect(() => {
    registerPinnedContent(panelId, title, children, true);
    return () => {
      markPinnedContentStale(panelId);
    };
  }, [panelId, title, children]);

  // Keep the stored title fresh if the source screen retitles.
  useEffect(() => {
    if (pinned && pinned.title !== title) setPanelTitle(panelId, title);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinned?.title, panelId, title]);

  if (pinned) {
    // Pinned + closed: render nothing; the pin (and position) persist
    // until reopened from <PinnedList/> or setPanelOpen(id, true).
    if (!pinned.open) return null;
    // Pinned + open: free-placed floating window at the stored position.
    return <PinnedWindow panel={pinned}>{children}</PinnedWindow>;
  }

  // Not pinned: normal pop-out behaviour, in place where the parent
  // put it. Closing here only hides it locally (no store record exists).
  if (!visible) return null;
  return (
    <div
      ref={popoutRef}
      role="dialog"
      aria-label={title}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: 560,
        display: 'flex',
        flexDirection: 'column',
        background: '#0b0f1a',
        border: '1px solid #2a3348',
        borderRadius: 10,
        color: '#e5e7eb',
        overflow: 'hidden',
      }}
    >
      <div style={{ ...TITLE_BAR_STYLE, cursor: 'default' }}>
        <span style={TITLE_TEXT_STYLE}>{title}</span>
        <span style={{ display: 'inline-flex', gap: 2 }}>
          <button
            type="button"
            aria-label={`Pin ${title}`}
            title="Pin — keep this panel anywhere on screen"
            style={ICON_BUTTON_STYLE}
            onClick={() => {
              // Pin in place: the panel's current on-screen spot
              // becomes its persisted position.
              const rect = popoutRef.current?.getBoundingClientRect();
              pinPanel({
                id: panelId,
                title,
                x: rect ? rect.left : undefined,
                y: rect ? rect.top : undefined,
                width: rect ? Math.round(rect.width) : undefined,
              });
            }}
          >
            <Pin size={15} />
          </button>
          <button
            type="button"
            aria-label={`Open ${title} on a monitor`}
            title="Open on monitor"
            style={picker === 'screens' ? ICON_BUTTON_ACTIVE_STYLE : ICON_BUTTON_STYLE}
            onClick={() => setPicker((p) => (p === 'screens' ? null : 'screens'))}
          >
            <Monitor size={15} />
          </button>
          <button
            type="button"
            aria-label={`Cast ${title} to a screen`}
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
            aria-label={`Close ${title}`}
            title="Close"
            style={ICON_BUTTON_STYLE}
            onClick={() => setVisible(false)}
          >
            <X size={15} />
          </button>
        </span>
      </div>
      <CastStatusStrip panelId={panelId} title={title} />
      {picker && (
        <div style={{ padding: 8, borderBottom: '1px solid #2a3348' }}>
          {picker === 'screens' ? (
            <ScreenPicker panelId={panelId} onOpened={() => setPicker(null)} />
          ) : (
            <CastPicker panelId={panelId} title={title} onDone={() => setPicker(null)} />
          )}
        </div>
      )}
      <div style={CONTENT_STYLE}>{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// PinnedPanels — the global pinned layer (mount once at the app root).
// Renders open pinned panels whose live wrapper is NOT mounted, from
// their last registered content (labelled stale), plus a placeholder
// for open pinned panels with no registered content at all.
// ---------------------------------------------------------------------------

export function PinnedPanels(): React.ReactNode {
  const pinnedPanels = usePinnedPanels();
  useRegistryTick();
  const open = pinnedPanels.filter((p) => p.open);
  if (open.length === 0) return null;
  return (
    <>
      {open.map((panel) => {
        const reg = contentRegistry.get(panel.id);
        if (reg?.live) return null; // its live wrapper renders the window
        if (reg) {
          return (
            <PinnedWindow key={panel.id} panel={panel} stale>
              {reg.node}
            </PinnedWindow>
          );
        }
        return (
          <PinnedWindow key={panel.id} panel={panel}>
            <div style={{ padding: 16, fontSize: 13, color: '#9ca3af' }}>
              Open the {panel.title} screen to restore this panel. The pin
              is kept — use the pinned list to reopen or unpin it.
            </div>
          </PinnedWindow>
        );
      })}
    </>
  );
}

// ---------------------------------------------------------------------------
// PinnedList — compact list of pinned panels (for the drawer).
// ---------------------------------------------------------------------------

export function PinnedList(): React.ReactNode {
  const panels = usePinnedPanels();

  if (panels.length === 0) {
    return (
      <div style={{ padding: '10px 12px', fontSize: 12, color: '#9ca3af' }}>
        No pinned panels yet. Pin any pop-out panel to keep it on screen.
      </div>
    );
  }

  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 4 }}>
      {panels.map((panel) => (
        <PinnedListRow key={panel.id} panel={panel} />
      ))}
    </ul>
  );
}

function PinnedListRow(props: { panel: PinnedPanel }): React.ReactNode {
  const { panel } = props;
  const [picker, setPicker] = useState<'screens' | 'cast' | null>(null);
  const cast = useCastStatus(panel.id);

  return (
    <li
      style={{
        padding: '8px 10px',
        borderBottom: '1px solid #1f2937',
        color: '#e5e7eb',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          minWidth: 0,
        }}
      >
        <span
          style={{
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {panel.title}
        </span>
        <span style={{ fontSize: 11, color: panel.open ? '#32D74B' : '#9ca3af' }}>
          {panel.open ? 'Open' : 'Closed'}
        </span>
      </div>
      {panel.screenLabel && (
        <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>
          Last opened on: {panel.screenLabel}
        </div>
      )}
      {cast.status !== 'none' && (
        <div
          style={{
            fontSize: 11,
            color: cast.status === 'active' ? '#c4b5fd' : '#fbbf24',
            marginTop: 2,
          }}
        >
          {cast.status === 'active' ? 'CAST TO: ' : 'LAST CAST: '}
          {cast.record?.screen.description ?? cast.record?.screen.label}
        </div>
      )}
      <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
        {panel.open ? (
          <button
            type="button"
            style={listButtonStyle}
            onClick={() => setPanelOpen(panel.id, false)}
          >
            Close
          </button>
        ) : (
          <button
            type="button"
            style={listButtonStyle}
            onClick={() => setPanelOpen(panel.id, true)}
          >
            Reopen
          </button>
        )}
        <button
          type="button"
          style={listButtonStyle}
          onClick={() => setPicker((p) => (p === 'screens' ? null : 'screens'))}
        >
          Monitor
        </button>
        <button
          type="button"
          style={listButtonStyle}
          onClick={() => setPicker((p) => (p === 'cast' ? null : 'cast'))}
        >
          Cast
        </button>
        {cast.status !== 'none' && (
          <button
            type="button"
            style={listButtonStyle}
            onClick={() => stopCast(panel.id)}
          >
            Stop cast
          </button>
        )}
        <button
          type="button"
          style={listButtonStyle}
          onClick={() => unpinPanel(panel.id)}
        >
          Unpin
        </button>
      </div>
      {picker && (
        <div style={{ marginTop: 8 }}>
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
      )}
    </li>
  );
}

const listButtonStyle: React.CSSProperties = {
  padding: '4px 10px',
  borderRadius: 6,
  border: '1px solid #2a3348',
  background: '#1f2937',
  color: '#e5e7eb',
  cursor: 'pointer',
  fontSize: 12,
};

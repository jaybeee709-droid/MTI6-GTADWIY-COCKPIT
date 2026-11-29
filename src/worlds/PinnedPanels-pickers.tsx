/* Screen + cast pickers (v270 split).
 * ScreenPicker + CastPicker, moved verbatim from PinnedPanels.tsx.
 * No JSX, wording, or behaviour change. */

import React from 'react';
import {
  MONITOR_NOT_DETECTED_MESSAGE,
  castPanelToScreen,
  formatScreenLabel,
  openPanelOnScreen,
  stopCast,
  type ScreenInfo,
} from '../pinning';
import { useCastStatus, useScreens } from './PinnedPanels-core';

// ---------------------------------------------------------------------------
// ScreenPicker — generic multi-monitor picker for any panel id.
// ---------------------------------------------------------------------------

export function ScreenPicker(props: {
  panelId: string;
  onOpened?: () => void;
}): React.ReactNode {
  const { panelId, onOpened } = props;
  const state = useScreens();

  const openOn = (screen: ScreenInfo | null) => {
    const opened = openPanelOnScreen(panelId, screen);
    if (opened) {
      onOpened?.();
    }
  };

  const boxStyle: React.CSSProperties = {
    background: '#111827',
    border: '1px solid #2a3348',
    borderRadius: 8,
    boxShadow: '0 8px 28px rgba(0,0,0,0.55)',
    color: '#e5e7eb',
    padding: 10,
    fontSize: 12,
  };

  if (state.status === 'loading') {
    return <div style={boxStyle}>Checking screens…</div>;
  }

  if (state.status === 'unavailable') {
    return (
      <div style={boxStyle}>
        <div style={{ color: '#fbbf24', marginBottom: 8 }}>{state.message}</div>
        <button
          type="button"
          style={{
            width: '100%',
            padding: '7px 10px',
            borderRadius: 6,
            border: '1px solid #2a3348',
            background: '#1f2937',
            color: '#e5e7eb',
            cursor: 'pointer',
            fontSize: 12,
          }}
          onClick={() => openOn(null)}
        >
          Open as a separate window
        </button>
      </div>
    );
  }

  return (
    <div style={boxStyle}>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Open on monitor</div>
      {state.screens.map((screen, i) => (
        <button
          key={`${screen.label}-${screen.availLeft}-${screen.availTop}-${i}`}
          type="button"
          style={{
            display: 'block',
            width: '100%',
            textAlign: 'left',
            padding: '7px 10px',
            marginBottom: 4,
            borderRadius: 6,
            border: '1px solid #2a3348',
            background: '#1f2937',
            color: '#e5e7eb',
            cursor: 'pointer',
            fontSize: 12,
          }}
          onClick={() => openOn(screen)}
        >
          {formatScreenLabel(screen, i)}
          {screen.isCurrent ? ' · This screen' : ''}
        </button>
      ))}
      <button
        type="button"
        style={{
          display: 'block',
          width: '100%',
          textAlign: 'left',
          padding: '7px 10px',
          borderRadius: 6,
          border: '1px solid transparent',
          background: 'transparent',
          color: '#9ca3af',
          cursor: 'pointer',
          fontSize: 12,
        }}
        onClick={() => openOn(null)}
      >
        Open as a separate window (drag it manually)
      </button>
      <div style={{ marginTop: 8, fontSize: 11, color: '#9ca3af' }}>
        {MONITOR_NOT_DETECTED_MESSAGE}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CastPicker — generic CAST picker for any panel id.
// Lists ALL detected screens (refinement #4: several monitors), each
// labelled so they can be told apart; the owner picks ANY one per
// panel, so different panels can go to different monitors. Picking a
// screen casts the panel there (opens its `?panel=` window on that
// screen AND persists the cast record). The manual fallback opens a
// plain window and records NO cast. Stop cast closes the cast window
// and clears the record. Desktop-first: desktop Chrome/Edge support
// the Window Management API for placing windows on chosen screens
// (with permission); the picker requests it and handles denial
// honestly — it never claims a cast to a screen that was not detected.
// ---------------------------------------------------------------------------

export function CastPicker(props: {
  panelId: string;
  title: string;
  onDone?: () => void;
}): React.ReactNode {
  const { panelId, title, onDone } = props;
  const state = useScreens();
  const cast = useCastStatus(panelId);

  const boxStyle: React.CSSProperties = {
    background: '#111827',
    border: '1px solid #2a3348',
    borderRadius: 8,
    boxShadow: '0 8px 28px rgba(0,0,0,0.55)',
    color: '#e5e7eb',
    padding: 10,
    fontSize: 12,
  };

  const castTo = (screen: ScreenInfo | null, index?: number) => {
    const description =
      screen && typeof index === 'number' ? formatScreenLabel(screen, index) : undefined;
    const opened = castPanelToScreen(panelId, title, screen, description);
    if (opened) {
      onDone?.();
    }
  };

  if (state.status === 'loading') {
    return <div style={boxStyle}>Checking screens…</div>;
  }

  if (state.status === 'unavailable') {
    return (
      <div style={boxStyle}>
        <div style={{ color: '#fbbf24', marginBottom: 8 }}>{state.message}</div>
        <button
          type="button"
          style={{
            width: '100%',
            padding: '7px 10px',
            borderRadius: 6,
            border: '1px solid #2a3348',
            background: '#1f2937',
            color: '#e5e7eb',
            cursor: 'pointer',
            fontSize: 12,
          }}
          onClick={() => castTo(null)}
        >
          Open as a separate window
        </button>
        <div style={{ marginTop: 8, fontSize: 11, color: '#9ca3af' }}>
          No cast is recorded for a manual window — the app cannot tell
          which screen it ends up on.
        </div>
      </div>
    );
  }

  return (
    <div style={boxStyle}>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Cast to screen</div>
      {cast.status !== 'none' && (
        <div style={{ marginBottom: 8, fontSize: 12, color: '#c4b5fd' }}>
          {cast.status === 'active' ? 'CAST TO: ' : 'LAST CAST: '}
          {cast.record?.screen.description ?? cast.record?.screen.label}
        </div>
      )}
      {state.screens.map((screen, i) => (
        <button
          key={`${screen.label}-${screen.availLeft}-${screen.availTop}-${i}`}
          type="button"
          style={{
            display: 'block',
            width: '100%',
            textAlign: 'left',
            padding: '7px 10px',
            marginBottom: 4,
            borderRadius: 6,
            border: '1px solid #2a3348',
            background: '#1f2937',
            color: '#e5e7eb',
            cursor: 'pointer',
            fontSize: 12,
          }}
          onClick={() => castTo(screen, i)}
        >
          {formatScreenLabel(screen, i)}
          {screen.isCurrent ? ' · This screen' : ''}
        </button>
      ))}
      <button
        type="button"
        style={{
          display: 'block',
          width: '100%',
          textAlign: 'left',
          padding: '7px 10px',
          borderRadius: 6,
          border: '1px solid transparent',
          background: 'transparent',
          color: '#9ca3af',
          cursor: 'pointer',
          fontSize: 12,
        }}
        onClick={() => castTo(null)}
      >
        Open as a separate window (drag it manually)
      </button>
      {cast.status !== 'none' && (
        <button
          type="button"
          style={{
            display: 'block',
            width: '100%',
            textAlign: 'left',
            padding: '7px 10px',
            marginTop: 4,
            borderRadius: 6,
            border: '1px solid #2a3348',
            background: '#1f2937',
            color: '#e5e7eb',
            cursor: 'pointer',
            fontSize: 12,
          }}
          onClick={() => {
            stopCast(panelId);
            onDone?.();
          }}
        >
          Stop cast
        </button>
      )}
      <div style={{ marginTop: 8, fontSize: 11, color: '#9ca3af' }}>
        {MONITOR_NOT_DETECTED_MESSAGE}
      </div>
    </div>
  );
}

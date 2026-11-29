import type React from 'react';
import { Cast, Monitor } from 'lucide-react';
import {
  MONITOR_NOT_DETECTED_MESSAGE,
  formatScreenLabel,
  getCastStatus,
  setPanelOpen,
  stopCast,
  unpinPanel,
} from '../pinning';
import { NOTE_STYLE, WARN_STYLE, SCREEN_CARD_STYLE, SCREEN_HEAD_STYLE, BADGE_CURRENT_STYLE, BADGE_PRIMARY_STYLE, SCREEN_META_STYLE, GROUP_LABEL_STYLE, ROW_STYLE, SMALL_BUTTON_STYLE, REFRESH_BUTTON_STYLE } from './DevicesPanelStyles';
import type { DevicesPanelState } from './DevicesPanelState';

export function DevicesScreens({ s }: { s: DevicesPanelState }): React.ReactNode {
  const { screenState, casts, refreshScreens, screens, castsForScreen, pinnedForScreen, orphanCasts, unassignedPinned } = s;
  return (
    <>
      {/* What "connected" means here — the connection-type honesty note. */}
      <p style={{ ...NOTE_STYLE, marginBottom: 10 }}>
        Screens below come from the browser&apos;s Window Management API — the
        only list the app can see. It reports each display&apos;s label,
        whether it is the primary display, its resolution, and its
        position in the virtual desktop. It does <strong>not</strong> report
        how a monitor is connected: the browser cannot tell HDMI from
        DisplayPort from an internal display. A monitor&apos;s connection
        is whatever the operating system reports to the browser.
      </p>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
        <button type="button" style={REFRESH_BUTTON_STYLE} onClick={refreshScreens}>
          Refresh screens
        </button>
        {screenState.status === 'ready' && (
          <span style={NOTE_STYLE}>
            {screens && screens.length === 1
              ? 'Single-screen setup — only this screen was detected. That is not an error.'
              : `${screens?.length ?? 0} screens detected.`}
          </span>
        )}
      </div>

      {screenState.status === 'loading' && (
        <p style={NOTE_STYLE}>Checking screens…</p>
      )}

      {screenState.status === 'unavailable' && (
        <div style={{ marginBottom: 12 }}>
          <p style={{ ...WARN_STYLE, marginBottom: 6 }}>
            {screenState.reason === 'denied'
              ? 'Multi-monitor placement was not allowed — permission was denied.'
              : screenState.message}
          </p>
          <p style={NOTE_STYLE}>
            Fallback: open a panel as a separate window and drag it to the
            other monitor manually. No cast is recorded for a manual
            window — the app cannot tell which screen it ends up on, so
            it never claims a cast it cannot see.
          </p>
        </div>
      )}

      {/* One card per detected screen, with what is cast/pinned to it. */}
      {screens &&
        screens.map((screen, i) => {
          const screenCasts = castsForScreen(screen);
          const screenPinned = pinnedForScreen(screen);
          return (
            <div key={`${screen.label}-${screen.availLeft}-${screen.availTop}-${i}`} style={SCREEN_CARD_STYLE}>
              <div style={SCREEN_HEAD_STYLE}>
                <Monitor size={15} color="#00B7FF" />
                <span>{formatScreenLabel(screen, i)}</span>
                {screen.isPrimary && <span style={BADGE_PRIMARY_STYLE}>PRIMARY</span>}
                {screen.isCurrent && <span style={BADGE_CURRENT_STYLE}>THIS SCREEN</span>}
              </div>
              <div style={SCREEN_META_STYLE}>
                Resolution {screen.width}×{screen.height} · Available area{' '}
                {screen.availWidth}×{screen.availHeight} · Position ({screen.availLeft},{' '}
                {screen.availTop})
                {screen.label && screen.label !== 'Display'
                  ? ` · Reported label: ${screen.label}`
                  : ' · No display name reported by the OS'}
              </div>

              <div style={GROUP_LABEL_STYLE}>Cast to this screen</div>
              {screenCasts.length === 0 ? (
                <p style={NOTE_STYLE}>Nothing cast to this screen.</p>
              ) : (
                screenCasts.map((cast) => {
                  const status = getCastStatus(cast.panelId);
                  return (
                    <div key={cast.panelId} style={ROW_STYLE}>
                      <Cast size={13} color={status.status === 'active' ? '#8B5CFF' : '#fbbf24'} />
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <strong>{cast.title}</strong>{' '}
                        <span style={{ color: status.status === 'active' ? '#c4b5fd' : '#fbbf24' }}>
                          {status.status === 'active' ? 'CAST TO' : 'LAST CAST'}
                        </span>
                        <span style={{ color: '#9ca3af' }}>
                          {' '}
                          · {cast.screen.description ?? cast.screen.label} ·{' '}
                          {new Date(cast.castAt).toLocaleString()}
                        </span>
                      </span>
                      <button
                        type="button"
                        style={SMALL_BUTTON_STYLE}
                        onClick={() => stopCast(cast.panelId)}
                      >
                        Stop cast
                      </button>
                    </div>
                  );
                })
              )}

              <div style={GROUP_LABEL_STYLE}>Pinned to this screen</div>
              {screenPinned.length === 0 ? (
                <p style={NOTE_STYLE}>No pinned panel was last opened on this screen.</p>
              ) : (
                screenPinned.map((panel) => (
                  <div key={panel.id} style={ROW_STYLE}>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <strong>{panel.title}</strong>{' '}
                      <span style={{ color: '#9ca3af' }}>
                        · {panel.open ? 'Open' : 'Closed'} · last opened on {panel.screenLabel}
                      </span>
                    </span>
                    {panel.open ? (
                      <button
                        type="button"
                        style={SMALL_BUTTON_STYLE}
                        onClick={() => setPanelOpen(panel.id, false)}
                      >
                        Close
                      </button>
                    ) : (
                      <button
                        type="button"
                        style={SMALL_BUTTON_STYLE}
                        onClick={() => setPanelOpen(panel.id, true)}
                      >
                        Reopen
                      </button>
                    )}
                    <button
                      type="button"
                      style={SMALL_BUTTON_STYLE}
                      onClick={() => unpinPanel(panel.id)}
                    >
                      Unpin
                    </button>
                  </div>
                ))
              )}
            </div>
          );
        })}

      {/* Casts whose screen is no longer in the detected list. */}
      {screens && orphanCasts.length > 0 && (
        <div style={SCREEN_CARD_STYLE}>
          <div style={SCREEN_HEAD_STYLE}>
            <Monitor size={15} color="#fbbf24" />
            <span>Screen no longer detected</span>
          </div>
          <p style={{ ...WARN_STYLE, marginTop: 6 }}>{MONITOR_NOT_DETECTED_MESSAGE}</p>
          {orphanCasts.map((cast) => {
            const status = getCastStatus(cast.panelId);
            return (
              <div key={cast.panelId} style={ROW_STYLE}>
                <Cast size={13} color="#fbbf24" />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <strong>{cast.title}</strong>{' '}
                  <span style={{ color: '#fbbf24' }}>
                    {status.status === 'active' ? 'CAST TO' : 'LAST CAST'}
                  </span>
                  <span style={{ color: '#9ca3af' }}>
                    {' '}
                    · {cast.screen.description ?? cast.screen.label} ·{' '}
                    {new Date(cast.castAt).toLocaleString()}
                  </span>
                </span>
                <button
                  type="button"
                  style={SMALL_BUTTON_STYLE}
                  onClick={() => stopCast(cast.panelId)}
                >
                  Stop cast
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Pinned panels with no screen assignment. */}
      {unassignedPinned.length > 0 && (
        <div style={SCREEN_CARD_STYLE}>
          <div style={SCREEN_HEAD_STYLE}>
            <Monitor size={15} color="#9ca3af" />
            <span>This screen / not assigned to a monitor</span>
          </div>
          <p style={{ ...NOTE_STYLE, marginTop: 6 }}>
            Pinned panels with no recorded screen — they live on this screen
            until opened on a monitor.
          </p>
          {unassignedPinned.map((panel) => (
            <div key={panel.id} style={ROW_STYLE}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <strong>{panel.title}</strong>{' '}
                <span style={{ color: '#9ca3af' }}>
                  · {panel.open ? 'Open' : 'Closed'}
                  {panel.screenLabel ? ` · last opened: ${panel.screenLabel}` : ''}
                </span>
              </span>
              {panel.open ? (
                <button
                  type="button"
                  style={SMALL_BUTTON_STYLE}
                  onClick={() => setPanelOpen(panel.id, false)}
                >
                  Close
                </button>
              ) : (
                <button
                  type="button"
                  style={SMALL_BUTTON_STYLE}
                  onClick={() => setPanelOpen(panel.id, true)}
                >
                  Reopen
                </button>
              )}
              <button
                type="button"
                style={SMALL_BUTTON_STYLE}
                onClick={() => unpinPanel(panel.id)}
              >
                Unpin
              </button>
            </div>
          ))}
        </div>
      )}

      {screens && screens.length === 0 && (
        <p style={WARN_STYLE}>
          No screens were detected. {MONITOR_NOT_DETECTED_MESSAGE}
        </p>
      )}

      {screenState.status === 'unavailable' && casts.length > 0 && (
        <p style={{ ...NOTE_STYLE, marginBottom: 12 }}>
          Saved cast records below are last-known only — without screen
          access the app cannot confirm which monitor they are on.
        </p>
      )}
    </>
  );
}

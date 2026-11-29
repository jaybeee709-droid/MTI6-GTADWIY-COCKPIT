import type React from 'react';
import { MONITOR_NOT_DETECTED_MESSAGE } from '../pinning';
import { CastPicker, PinnedList, ScreenPicker } from './PinnedPanels';
import { SECTION_TITLE_STYLE, NOTE_STYLE, GROUP_LABEL_STYLE } from './DevicesPanelStyles';
import type { DevicesPanelState } from './DevicesPanelState';

export function DevicesCastControls({ s }: { s: DevicesPanelState }): React.ReactNode {
  const { pinned, pickerPanel, setPickerPanelId } = s;
  return (
    <>
      {/* Cast / open-on-monitor controls for a chosen pinned panel. */}
      <div style={{ marginTop: 16 }}>
        <div style={SECTION_TITLE_STYLE}>Cast or open a panel on a monitor</div>
        {pinned.length === 0 ? (
          <p style={NOTE_STYLE}>
            No pinned panels yet — pin any pop-out panel first, then cast it
            or open it on a monitor from here. (Any pop-out panel also has
            its own Cast / Monitor buttons.)
          </p>
        ) : (
          <>
            <label style={{ ...NOTE_STYLE, display: 'block', marginBottom: 6 }}>
              Panel:{' '}
              <select
                value={pickerPanel?.id ?? ''}
                onChange={(e) => setPickerPanelId(e.target.value)}
                style={{
                  marginLeft: 4,
                  padding: '5px 8px',
                  borderRadius: 6,
                  border: '1px solid #2a3348',
                  background: '#1f2937',
                  color: '#e5e7eb',
                  fontSize: 12,
                  maxWidth: '100%',
                }}
              >
                {pinned.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
            {pickerPanel && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: 10,
                }}
              >
                <div>
                  <div style={GROUP_LABEL_STYLE}>Cast</div>
                  <CastPicker panelId={pickerPanel.id} title={pickerPanel.title} />
                </div>
                <div>
                  <div style={GROUP_LABEL_STYLE}>Open on monitor</div>
                  <ScreenPicker panelId={pickerPanel.id} />
                </div>
              </div>
            )}
            <p style={{ ...NOTE_STYLE, marginTop: 8 }}>{MONITOR_NOT_DETECTED_MESSAGE}</p>
          </>
        )}
      </div>

      {/* Full pinned-panel management list (reopen / close / unpin / cast). */}
      <div style={{ marginTop: 16 }}>
        <div style={SECTION_TITLE_STYLE}>All pinned panels</div>
        <PinnedList />
      </div>
    </>
  );
}

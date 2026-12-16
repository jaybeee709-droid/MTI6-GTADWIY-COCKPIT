import React, { useEffect, useState } from 'react';
import { MonitorSmartphone } from 'lucide-react';
import {
  screenLock,
  screenLockPreferenceText,
  wakeLockStateText,
  type ScreenLockSnapshot,
} from '../screen-lock';

/* Screen Lock panel — Settings > Devices, next to the owner lock
 * it is most easily confused with. Display sleep only: ON lets
 * the device dim/sleep normally, OFF (the default) asks the
 * browser to keep the screen awake while this tab is visible.
 * It never authenticates anyone and never gates the app.
 *
 * Two lines, two facts: the owner PREFERENCE and the ACTUAL wake
 * lock state. Preference OFF never renders as "screen stays
 * awake" — only an ACTIVE lock (actually held) earns that. */
export function ScreenLockPanel() {
  const [snap, setSnap] = useState<ScreenLockSnapshot>(() => screenLock.getState());

  useEffect(() => {
    setSnap(screenLock.init());
    return screenLock.onChange(setSnap);
  }, []);

  const toggle = () => {
    void screenLock.setScreenLock(!snap.screenLockOn).then(setSnap);
  };

  return (
    <div className="mt-4 rounded-xl border border-white/10 bg-[#0A0A0A] p-4">
      <div className="mb-1 flex items-center gap-2">
        <MonitorSmartphone className="h-4 w-4 text-[#00B7FF]" />
        <h4 className="text-sm font-semibold">Screen Lock</h4>
        <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
          {snap.state}
        </span>
      </div>
      <p className="mb-3 text-xs leading-relaxed text-[#B8B8B8]">
        Display sleep only — this is not the owner lock and never signs anyone in or out.
        ON lets the screen dim or sleep normally; OFF (the default) asks the browser to
        keep the screen awake while this tab is visible. The browser can refuse or
        release that request, so the actual state is shown separately below.
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-pressed={snap.screenLockOn}
          aria-label="Screen Lock"
          className="min-h-[44px] rounded-lg border border-white/15 bg-[#202020] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2A2A2A]"
        >
          {snap.screenLockOn ? 'On' : 'Off'}
        </button>
        <div className="space-y-1 text-xs">
          <p className="text-[#B8B8B8]">{screenLockPreferenceText(snap)}</p>
          <p className={snap.state === 'ACTIVE' ? 'text-[#00B7FF]' : 'text-[#FFB020]'}>
            {wakeLockStateText(snap)}
          </p>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import {
  CAST_PANELS_KEY,
  PINNED_PANELS_KEY,
  getScreens,
  loadCastMap,
  loadPinned,
  subscribeCast,
  subscribePinned,
  type CastRecord,
  type PinnedPanel,
  type ScreenInfo,
} from '../pinning';
import {
  LOCAL_HANDS_CHANGED_EVENT,
  loadHandsCommands,
  loadHandsDevices,
  loadHandsScope,
  type LocalHandsCommand,
  type LocalHandsDevice,
  type LocalHandsScopeEntry,
  type LocalHandsScopeKind,
} from '../local-hands';
import { castScreenMatches, pinnedScreenMatches, type ScreenListState } from './DevicesPanelMatching';

export type DevicesPanelState = {
  screenState: ScreenListState;
  pinned: PinnedPanel[];
  casts: CastRecord[];
  pickerPanelId: string;
  setPickerPanelId: Dispatch<SetStateAction<string>>;
  handsDevices: LocalHandsDevice[];
  handsScope: LocalHandsScopeEntry[];
  handsCommands: LocalHandsCommand[];
  scopeKind: LocalHandsScopeKind;
  setScopeKind: Dispatch<SetStateAction<LocalHandsScopeKind>>;
  scopeTarget: string;
  setScopeTarget: Dispatch<SetStateAction<string>>;
  permDrafts: Record<string, string>;
  setPermDrafts: Dispatch<SetStateAction<Record<string, string>>>;
  refuseDrafts: Record<string, string>;
  setRefuseDrafts: Dispatch<SetStateAction<Record<string, string>>>;
  handsNote: string;
  setHandsNote: Dispatch<SetStateAction<string>>;
  refreshHands: () => void;
  refreshScreens: () => void;
  screens: ScreenInfo[] | null;
  pickerPanel: PinnedPanel | undefined;
  castsForScreen: (screen: ScreenInfo) => CastRecord[];
  pinnedForScreen: (screen: ScreenInfo) => PinnedPanel[];
  orphanCasts: CastRecord[];
  unassignedPinned: PinnedPanel[];
};

export function useDevicesPanelState(): DevicesPanelState {
  const [screenState, setScreenState] = useState<ScreenListState>({ status: 'loading' });
  const [pinned, setPinned] = useState<PinnedPanel[]>(() => loadPinned());
  const [casts, setCasts] = useState<CastRecord[]>(() => loadCastMap());
  // Tick re-renders so cast ACTIVE/STALE status stays live (the owner
  // may close a cast window by hand; getCastStatus reads the tracked
  // window handle at render time).
  const [, setTick] = useState(0);
  const [pickerPanelId, setPickerPanelId] = useState<string>('');

  // --- Local Hands (v248 part 2) -----------------------------------------
  const [handsDevices, setHandsDevices] = useState<LocalHandsDevice[]>(() => loadHandsDevices());
  const [handsScope, setHandsScope] = useState<LocalHandsScopeEntry[]>(() => loadHandsScope());
  const [handsCommands, setHandsCommands] = useState<LocalHandsCommand[]>(() => loadHandsCommands());
  const [scopeKind, setScopeKind] = useState<LocalHandsScopeKind>('app');
  const [scopeTarget, setScopeTarget] = useState('');
  const [permDrafts, setPermDrafts] = useState<Record<string, string>>({});
  const [refuseDrafts, setRefuseDrafts] = useState<Record<string, string>>({});
  const [handsNote, setHandsNote] = useState('');

  const refreshHands = useCallback(() => {
    setHandsDevices(loadHandsDevices());
    setHandsScope(loadHandsScope());
    setHandsCommands(loadHandsCommands());
  }, []);

  useEffect(() => {
    refreshHands();
    const onChange = () => refreshHands();
    window.addEventListener(LOCAL_HANDS_CHANGED_EVENT, onChange);
    const onStorage = (e: StorageEvent) => {
      if (
        e.key === 'mti6_local_hands_devices_v1' ||
        e.key === 'mti6_local_hands_scope_v1' ||
        e.key === 'mti6_local_hands_commands_v1'
      ) {
        refreshHands();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(LOCAL_HANDS_CHANGED_EVENT, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, [refreshHands]);

  const refreshScreens = useCallback(() => {
    setScreenState({ status: 'loading' });
    getScreens().then((result) => {
      if (result.screens) {
        setScreenState({ status: 'ready', screens: result.screens });
      } else {
        setScreenState({
          status: 'unavailable',
          reason: result.reason ?? 'error',
          message: result.message,
        });
      }
    });
  }, []);

  useEffect(() => {
    refreshScreens();
  }, [refreshScreens]);

  // Live pin + cast stores (same-tab + cross-tab storage sync).
  useEffect(() => {
    const refresh = () => {
      setPinned(loadPinned());
      setCasts(loadCastMap());
    };
    const unsubscribePinned = subscribePinned(refresh);
    const unsubscribeCast = subscribeCast(refresh);
    const onStorage = (e: StorageEvent) => {
      if (e.key === PINNED_PANELS_KEY || e.key === CAST_PANELS_KEY) refresh();
    };
    window.addEventListener('storage', onStorage);
    const timer = window.setInterval(() => setTick((t) => t + 1), 2000);
    return () => {
      unsubscribePinned();
      unsubscribeCast();
      window.removeEventListener('storage', onStorage);
      window.clearInterval(timer);
    };
  }, []);

  const screens = screenState.status === 'ready' ? screenState.screens : null;
  const pickerPanel = pinned.find((p) => p.id === pickerPanelId) ?? pinned[0];

  // Group casts + pinned panels per detected screen.
  const castsForScreen = (screen: ScreenInfo): CastRecord[] =>
    casts.filter((c) => castScreenMatches(c, screen));
  const pinnedForScreen = (screen: ScreenInfo): PinnedPanel[] =>
    pinned.filter((p) => pinnedScreenMatches(p, screen));
  const orphanCasts = casts.filter(
    (c) => !screens || !screens.some((s) => castScreenMatches(c, s)),
  );
  const unassignedPinned = pinned.filter(
    (p) => !screens || !screens.some((s) => pinnedScreenMatches(p, s)),
  );
  return {
    screenState,
    pinned,
    casts,
    pickerPanelId,
    setPickerPanelId,
    handsDevices,
    handsScope,
    handsCommands,
    scopeKind,
    setScopeKind,
    scopeTarget,
    setScopeTarget,
    permDrafts,
    setPermDrafts,
    refuseDrafts,
    setRefuseDrafts,
    handsNote,
    setHandsNote,
    refreshHands,
    refreshScreens,
    screens,
    pickerPanel,
    castsForScreen,
    pinnedForScreen,
    orphanCasts,
    unassignedPinned,
  };
}

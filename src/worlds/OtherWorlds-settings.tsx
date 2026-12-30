// Split from src/worlds/OtherWorlds.tsx (v266): SettingsWorld — move-only, no behaviour change.
import React, { Suspense, lazy, useState } from 'react';
import {
  Accessibility,
  Bell,
  Layout,
  Monitor,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { type AppearanceSettings } from '../appearance';
import { DevicesPanel } from './DevicesPanel';
import { OwnerLockPanel } from './OwnerLockPanel';
import { PersonalSessionPanel } from './PersonalSessionPanel';
import { SecureCredentialsPanel } from './SecureCredentialsPanel';
import { AppearanceStudio } from './OtherWorlds-appearance';
import { DailyVictoryPanel } from '../DailyVictoryPanel';
import { MissionControlPanel } from './MissionControlPanel';
import { SettingsRoadmapPanel } from './SettingsRoadmapPanel';
import { GamifiedSettingsRoadmap } from '../components/settings/GamifiedSettingsRoadmap';
import { SettingsFirstPanel } from '../components/settings/SettingsFirstPanel';
import { AppearanceModesSettingsPanel } from '../components/settings/AppearanceModesSettingsPanel';
import { TimeframeSettingsPanel } from '../components/settings/TimeframeSettingsPanel';
/* Lane 6: the two heavy Roadmap panels (immersive-command +
 * screen-controls data) code-split out of the Settings chunk;
 * they load in parallel on the Roadmap tab with a status
 * fallback instead of blocking the whole Settings world. */
const ScreenControlsPanel = lazy(() => import('../components/settings/ScreenControlsPanel')
  .then((m) => ({ default: m.ScreenControlsPanel })));
const ImmersiveCommandPanel = lazy(() => import('../components/settings/ImmersiveCommandPanel')
  .then((m) => ({ default: m.ImmersiveCommandPanel })));
const PaymentMoneyWalletSummaryPanel = lazy(
  () => import('../components/settings/PaymentMoneyWalletSummaryPanel')
    .then((m) => ({ default: m.PaymentMoneyWalletSummaryPanel })));
/* Connection Control Center: lazy, loads only on its tab. */
const CameraSettingsPanel = lazy(() => import('./CameraSafetyWorld').then((m) => ({ default: m.CameraSettingsPanel })));
const ConnectionControlCenterPanel = lazy(
  () => import('./ConnectionControlCenterPanel')
    .then((m) => ({ default: m.ConnectionControlCenterPanel })));
import { ScrollSelector, ToggleSwitch } from '../screens/shared';

/* ============================================================================
 * 5. SettingsWorld — local UI preferences only; no live claims.
 * ============================================================================ */
const DesignSettingsPanel = lazy(() => import('../DesignSettingsPanel').then((m) => ({ default: m.DesignSettingsPanel })));
const AssistantAppPanel = lazy(() => import('../AssistantAppPanel').then((m) => ({ default: m.AssistantAppPanel })));
const SettingsBoxes = lazy(() => import('../SettingsBoxes').then((m) => ({ default: m.SettingsBoxes })));
const ScreenSettingsPanel = lazy(() => import('../components/settings/ScreenSettingsPanel')
  .then((m) => ({ default: m.ScreenSettingsPanel })));
const FunctionHooksPanel = lazy(() => import('../components/settings/FunctionHooksPanel')
  .then((m) => ({ default: m.FunctionHooksPanel })));
const TradingRiskSettingsPanel = lazy(() => import('../components/settings/TradingRiskSettingsPanel')
  .then((m) => ({ default: m.TradingRiskSettingsPanel })));
const TradingProSettingsPanel = lazy(() => import('../components/settings/TradingProSettingsPanel')
  .then((m) => ({ default: m.TradingProSettingsPanel })));
const SETTINGS_TABS = [
  'Screen Settings',
  'Timeframe',
  'Trading Risk',
  'Function Hooks',
  'Keys & PIN',
  'Design',
  'STAR App',
  'Roadmap',
  'Appearance Studio',
  'Voice',
  'Notifications',
  'Layout Controls',
  'Accessibility',
  'Victory System',
  'Mission Control',
  'Connections',
  '📹 Cameras & Safety',
] as const;
type SettingsTab = (typeof SETTINGS_TABS)[number];
const SETTINGS_TAB_OPTIONS = SETTINGS_TABS.map((t) => ({ id: t, label: t }));


export const SettingsWorld: React.FC<{
  appearance: AppearanceSettings;
  onAppearanceChange: (next: AppearanceSettings) => void;
}> = ({ appearance, onAppearanceChange }) => {
  const [tab, setTab] = useState<SettingsTab>('Screen Settings');
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  return (
    <div className="space-y-5 text-white">
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00B7FF]/15 text-[#00B7FF] border border-[#00B7FF]/30">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Settings — Roadmap &amp; Appearance Studio</h2>
            <p className="text-xs text-[#B8B8B8]">
              Bot roadmap phases 0–12, setup list, toggles &amp; scrollable selectors — most setup lives here, screens stay clean
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3" role="group" aria-label="Maps and GPS entries">
          <button type="button" className="min-h-[64px] rounded-2xl border-2 border-cyan-300 bg-black/85 px-5 text-lg font-extrabold text-cyan-100"
            onClick={() => window.dispatchEvent(new CustomEvent('mti6:open-onemap', { detail: 'selector' }))}>
            🗺️ MAPS — switch map view</button>
          <button type="button" className="min-h-[64px] rounded-2xl border-2 border-[#32D74B] bg-black/85 px-5 text-lg font-extrabold text-green-100"
            onClick={() => window.dispatchEvent(new CustomEvent('mti6:open-onemap', { detail: 'gps' }))}>
            🧭 GPS — guide me to places</button>
          <p className="w-full text-sm text-[#B8B8B8]">MAPS switches the map view. GPS guides and navigates to places with pins, arrows and categories. On the world map both sit on the map edge; same in Free-Roam and Drone Mode. Starting view is satellite with live movement layers on.</p>
        </div>
        <div className="mt-4">
          <ScrollSelector
            label="Settings section"
            options={SETTINGS_TAB_OPTIONS}
            activeId={tab}
            onSelect={(id) => setTab(id as SettingsTab)}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 text-xs">
        {tab === 'Screen Settings' && (
          <Suspense fallback={<p role="status" className="text-lg text-[#B8B8B8]">LOADING SCREEN SETTINGS…</p>}>
            <ScreenSettingsPanel />
          </Suspense>
        )}
        {tab === 'Timeframe' && (
          <div className="mt-4">
            <TimeframeSettingsPanel />
          </div>
        )}
        {tab === 'Trading Risk' && (
          <Suspense fallback={<p role="status" className="text-lg text-[#B8B8B8]">LOADING TRADING RISK…</p>}>
            <TradingRiskSettingsPanel />
            <TradingProSettingsPanel />
          </Suspense>
        )}
        {tab === 'Function Hooks' && (
          <Suspense fallback={<p role="status" className="text-lg text-[#B8B8B8]">LOADING FUNCTION HOOKS…</p>}>
            <FunctionHooksPanel />
          </Suspense>
        )}
        {tab === 'Keys & PIN' && (
          <Suspense fallback={<p role="status" className="text-lg text-[#B8B8B8]">LOADING KEYS &amp; PIN…</p>}>
            <SettingsBoxes />
          </Suspense>
        )}
        {tab === 'Design' && (
          <Suspense fallback={<p role="status" className="font-mono text-xs text-[#B8B8B8]">LOADING DESIGN SETTINGS…</p>}>
            <DesignSettingsPanel embedded />
          </Suspense>
        )}
        {tab === 'STAR App' && (
          <Suspense fallback={<p role="status" className="font-mono text-xs text-[#B8B8B8]">STAR IS COMING…</p>}>
            <AssistantAppPanel embedded onDesign={() => setTab('Design')} />
          </Suspense>
        )}
        {tab === 'Roadmap' && (
          <div className="space-y-4">
            <Suspense fallback={<p role="status" className="font-mono text-xs text-[#B8B8B8]">LOADING SOUND &amp; CONTROLS…</p>}>
              <ImmersiveCommandPanel />
              <ScreenControlsPanel />
              <PaymentMoneyWalletSummaryPanel />
            </Suspense>
            <SettingsFirstPanel /><GamifiedSettingsRoadmap /><SettingsRoadmapPanel />
          </div>
        )}

        {tab === 'Appearance Studio' && (
          <div>
            {/* Owner Dec 23 2026: Daniel chooses the team look
                (6 modes) right here in Settings. */}
            <AppearanceModesSettingsPanel />
            <AppearanceStudio appearance={appearance} onAppearanceChange={onAppearanceChange} />
          </div>
        )}

        {tab === 'Victory System' && <DailyVictoryPanel />}

        {tab === 'Mission Control' && <MissionControlPanel />}

        {tab === 'Connections' && (
          <Suspense fallback={<p role="status" className="text-lg text-[#B8B8B8]">LOADING CONNECTIONS…</p>}>
            <ConnectionControlCenterPanel />
          </Suspense>
        )}

        {tab === '📹 Cameras & Safety' && (
          <Suspense fallback={<p role="status" className="text-lg text-[#B8B8B8]">LOADING CAMERA SAFETY…</p>}>
            <CameraSettingsPanel />
            <p className="mt-3 text-base text-[#B8B8B8]">Cameras themselves live in the top slide bar: 📹 Live Feed / Cameras.</p>
          </Suspense>
        )}

        {tab === 'Voice' && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-[#00B7FF]" />
              <span>STAR Neural Voice Briefings</span>
            </div>
            <span className="flex items-center gap-2">
              <span className="text-[#B8B8B8]">{voiceEnabled ? 'Enabled' : 'Muted'}</span>
              <ToggleSwitch label="STAR Neural Voice Briefings" checked={voiceEnabled} onChange={setVoiceEnabled} />
            </span>
          </div>
        )}

        {tab === 'Notifications' && (
          <div className="flex items-center justify-between gap-2 text-[#B8B8B8]">
            <span className="flex items-center gap-2"><Bell className="h-4 w-4 text-[#FFB020]" /> Critical Alerts (#FF3B30): push not connected yet — in-cockpit only.</span>
            <ToggleSwitch label="Push notifications (not connected)" checked={false} disabled />
          </div>
        )}

        {tab === 'Layout Controls' && (
          <div className="flex items-center gap-2 text-[#B8B8B8]">
            <Layout className="h-4 w-4 text-[#00B7FF]" /> Persistent OS Shell with Floating Window Manager &amp; View Modes (Standard | Advanced | All).
          </div>
        )}

        {tab === 'Accessibility' && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Accessibility className="h-4 w-4 text-[#00B7FF]" />
              <span>Reduced Motion &amp; High-Contrast Borders</span>
            </div>
            <span className="flex items-center gap-2">
              <span className="text-[#B8B8B8]">{reducedMotion ? 'Active' : 'Standard'}</span>
              <ToggleSwitch label="Reduced Motion and High-Contrast Borders" checked={reducedMotion} onChange={setReducedMotion} />
            </span>
          </div>
        )}
      </div>

      {/* DEVICES (v247 part 6, owner refinement #5, 2026-11-25): every
          connected screen/monitor/display, how it is connected, and
          which panels are cast or pinned to each — with the cast/pin
          controls surfaced here, so all screens are managed from
          Settings. The panel itself reports honestly what the
          Window Management API can and cannot see. */}
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
        <div className="mb-1 flex items-center gap-2">
          <Monitor className="h-4 w-4 text-[#00B7FF]" />
          <h3 className="text-sm font-semibold uppercase tracking-wider">Devices</h3>
        </div>
        <p className="mb-3 text-xs text-[#B8B8B8]">
          Connected screens, monitors &amp; displays — what is connected, how it is connected, and
          which panels are cast or pinned to each screen.
        </p>
        <DevicesPanel />
        {/* v248 part 1 — owner lock status + setup steps, next to the
            Devices panel it gates. Read-only: the password is set via
            the Secure Vault form, never here. */}
        <OwnerLockPanel />
        {/* Lane D (2026-12-29): sealed Owner Personal Session vault
            shell under the owner lock it depends on. No inputs or
            values until lock activation + encrypted store. */}
        <PersonalSessionPanel />
        <SecureCredentialsPanel />
      </div>
    </div>
  );
};

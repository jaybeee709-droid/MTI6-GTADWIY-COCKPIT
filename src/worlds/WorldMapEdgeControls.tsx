/* World Map full-screen edge controls (owner Dec 26, 2026).
 *
 * Small floating toggles on the map edges — the map stays large
 * while they are used. VIEW (how the world looks) and LAYERS
 * (what appears on it) are separate scrollable selectors:
 * tap → small selector opens → scroll → select → selector
 * closes (auto-collapse pref). One-tap CLEAN MAP hides every
 * optional toggle, leaving the permanent top bar, the STAR orb
 * and this tiny restore button. Live-data rows only ever show
 * verified connected feeds; NOT_CONNECTED rows are disabled and
 * say so. Preferences persist (world-map-fullscreen.ts).
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  WORLD_MAP_LAYERS, WORLD_MAP_VIEWS, canApplyWorldMapView,
  type WorldMapEdgePrefs, type WorldMapLayerId, type WorldMapViewId,
} from '../world-map-fullscreen';
import { MapQualitySelector } from './MapQualitySelector';

export interface WorldMapEdgeControlsProps {
  prefs: WorldMapEdgePrefs;
  onPrefs: (next: WorldMapEdgePrefs) => void;
  currentView: WorldMapViewId;
  onApplyView: (id: WorldMapViewId) => void;
  layerOn: (id: WorldMapLayerId) => boolean;
  onToggleLayer: (id: WorldMapLayerId) => void;
  onOpenSettings: () => void;
}

export const WorldMapEdgeControls: React.FC<WorldMapEdgeControlsProps> = ({
  prefs, onPrefs, currentView, onApplyView, layerOn, onToggleLayer, onOpenSettings,
}) => {
  const [open, setOpen] = useState<'view' | 'layers' | null>(null);
  const viewBtnRef = useRef<HTMLButtonElement | null>(null);
  const layersBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(null);
      (open === 'view' ? viewBtnRef : layersBtnRef).current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open ]);

  const btnStyle: React.CSSProperties = {
    minHeight: prefs.toggleSize, minWidth: prefs.toggleSize,
    background: `rgba(5,5,5,${prefs.opacity})`,
  };
  const btnCls = 'flex items-center justify-center gap-1 rounded-lg border border-[#00B7FF]/60 px-2 font-mono text-[10px] font-bold text-white shadow-[0_0_12px_rgba(0,183,255,.35)] backdrop-blur hover:border-[#00B7FF]';
  const sideCls = (edge: 'left' | 'right') =>
    edge === 'left'
      ? 'left-[calc(0.5rem+env(safe-area-inset-left))]'
      : 'right-[calc(0.5rem+env(safe-area-inset-right))]';

  /* Clean map: only the restore tap remains over the map. The
   * permanent top bar and STAR orb live in the app shell and
   * are untouched. */
  if (prefs.cleanMap) {
    return (
      <button type="button" aria-pressed={true}
        aria-label="Clean map on — tap to restore map controls"
        onClick={() => onPrefs({ ...prefs, cleanMap: false })}
        style={btnStyle}
        className={`absolute bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 ${sideCls(prefs.viewEdge)} ${btnCls}`}>
        ⛶{prefs.iconOnly ? '' : ' CONTROLS'}
      </button>
    );
  }

  const selectorCls = (edge: 'left' | 'right') =>
    `absolute z-50 flex max-h-[62dvh] w-[min(300px,calc(100vw-5rem))] flex-col gap-1 overflow-y-auto rounded-xl border border-[#00B7FF]/50 bg-[#050505]/97 p-1.5 shadow-[0_0_30px_rgba(0,183,255,.3)] backdrop-blur ${sideCls(edge)}`;
  const rowCls = (active: boolean, disabled: boolean) =>
    `flex min-h-[56px] w-full items-center gap-2 rounded-lg border px-2.5 text-left font-mono text-[11px] ${
      disabled
        ? 'cursor-not-allowed border-white/10 text-[#B8B8B8] opacity-60'
        : active
          ? 'border-[#00B7FF] bg-[#00B7FF]/20 font-bold text-white'
          : 'border-white/15 text-white hover:border-[#00B7FF]/70'
    }`;

  return (
    <>
      {/* VIEW — right edge by default, small and collapsible */}
      <button ref={viewBtnRef} type="button" aria-haspopup="listbox"
        aria-expanded={open === 'view'} aria-controls="mti6-worldmap-view-selector"
        aria-label="Map view selector"
        onClick={() => setOpen(open === 'view' ? null : 'view')}
        style={btnStyle}
        className={`absolute top-[calc(12.5rem+env(safe-area-inset-top))] z-40 ${sideCls(prefs.viewEdge)} ${btnCls}`}>
        ◉{prefs.iconOnly ? '' : ' VIEW'}
      </button>
      {/* 💎 QUALITY — same edge, under VIEW (owner Dec 26):
          Auto/Standard/HD/Full HD/Ultra HD 4K/Ultra 3D/8K
          Ultra/Custom + profiles, scrollable, closes on pick. */}
      <div className={`absolute z-40 ${sideCls(prefs.viewEdge)}`}
        style={{ top: `calc(12.5rem + ${prefs.toggleSize + 6}px + env(safe-area-inset-top))` }}>
        <MapQualitySelector buttonStyle={btnStyle} buttonClassName={btnCls} />
      </div>
      {open === 'view' && (
        <div id="mti6-worldmap-view-selector" role="listbox" aria-label="Map views — scroll, tap one"
          className={`${selectorCls(prefs.viewEdge)} top-[calc(12.5rem+env(safe-area-inset-top))]`}
          style={{ marginTop: prefs.toggleSize + 6 }}>
          {WORLD_MAP_VIEWS.map((v) => {
            const disabled = !canApplyWorldMapView(v);
            return (
              <button key={v.id} type="button" role="option" disabled={disabled}
                aria-selected={currentView === v.id}
                aria-label={disabled ? `${v.label} — NOT_CONNECTED` : v.label}
                onClick={() => {
                  onApplyView(v.id);
                  onPrefs({ ...prefs, defaultView: v.id });
                  if (prefs.autoCollapse) setOpen(null);
                }}
                className={rowCls(currentView === v.id, disabled)}>
                <span aria-hidden className="text-base">{v.icon}</span>
                <span className="min-w-0">
                  <span className="block font-bold">{v.label}{currentView === v.id ? ' ✓' : ''}</span>
                  <span className="block text-[10px] leading-snug text-[#B8B8B8]">{v.blurb}</span>
                </span>
              </button>
            );
          })}
          {/* Appearance customization, persisted on-device */}
          <div className="mt-1 space-y-1 border-t border-white/15 pt-1.5" aria-label="Edge control settings">
            <button type="button" aria-pressed={prefs.iconOnly}
              onClick={() => onPrefs({ ...prefs, iconOnly: !prefs.iconOnly })}
              className={rowCls(prefs.iconOnly, false)}>
              {prefs.iconOnly ? '✓ ' : ''}Icon-only toggles
            </button>
            <button type="button" aria-pressed={prefs.autoCollapse}
              onClick={() => onPrefs({ ...prefs, autoCollapse: !prefs.autoCollapse })}
              className={rowCls(prefs.autoCollapse, false)}>
              {prefs.autoCollapse ? '✓ ' : ''}Auto-collapse after select
            </button>
            <div className="flex gap-1">
              <button type="button" aria-label="Smaller edge toggles"
                onClick={() => onPrefs({ ...prefs, toggleSize: prefs.toggleSize - 4 })}
                className={`${rowCls(false, false)} justify-center`}>− Size</button>
              <button type="button" aria-label="Bigger edge toggles"
                onClick={() => onPrefs({ ...prefs, toggleSize: prefs.toggleSize + 4 })}
                className={`${rowCls(false, false)} justify-center`}>+ Size</button>
              <button type="button" aria-label="Swap VIEW and LAYERS edges"
                onClick={() => onPrefs({ ...prefs, viewEdge: prefs.layersEdge, layersEdge: prefs.viewEdge })}
                className={`${rowCls(false, false)} justify-center`}>⇄ Edges</button>
            </div>
            <button type="button" onClick={onOpenSettings} className={rowCls(false, false)}>
              ⚙ Map settings (Appearance Studio)
            </button>
          </div>
        </div>
      )}

      {/* LAYERS — separate from VIEW, multi-select */}
      <button ref={layersBtnRef} type="button" aria-haspopup="listbox"
        aria-expanded={open === 'layers'} aria-controls="mti6-worldmap-layers-selector"
        aria-label="Map layers selector"
        onClick={() => setOpen(open === 'layers' ? null : 'layers')}
        style={btnStyle}
        className={`absolute bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 ${sideCls(prefs.layersEdge)} ${btnCls}`}>
        ☷{prefs.iconOnly ? '' : ' LAYERS'}
      </button>
      {open === 'layers' && (
        <div id="mti6-worldmap-layers-selector" role="listbox" aria-multiselectable="true"
          aria-label="Map layers — scroll, tap to toggle, several can stay on"
          className={`${selectorCls(prefs.layersEdge)} bottom-[calc(5.5rem+env(safe-area-inset-bottom))]`}
          style={{ marginBottom: prefs.toggleSize + 6 }}>
          {WORLD_MAP_LAYERS.map((l) => {
            const on = l.kind === 'always-on' || layerOn(l.id);
            const disabled = l.kind !== 'toggle';
            return (
              <button key={l.id} type="button" role="option" disabled={disabled}
                aria-selected={on} aria-pressed={l.kind === 'toggle' ? on : undefined}
                aria-label={l.kind === 'NOT_CONNECTED' ? `${l.label} — NOT_CONNECTED` : l.label}
                onClick={() => onToggleLayer(l.id)}
                className={rowCls(on && l.kind === 'toggle', disabled)}>
                <span aria-hidden>{on ? '☑' : '☐'}</span>
                <span className="min-w-0">
                  <span className="block font-bold">{l.label}</span>
                  <span className="block text-[10px] leading-snug text-[#B8B8B8]">{l.note}</span>
                </span>
              </button>
            );
          })}
          <p className="px-1 py-1 font-mono text-[10px] leading-snug text-[#B8B8B8]">
            Several layers can stay on together. Live layers show verified connected feeds only.
          </p>
        </div>
      )}

      {/* ONE-TAP CLEAN MAP */}
      <button type="button" aria-pressed={false}
        aria-label="One-tap clean map — hide every optional toggle"
        onClick={() => { setOpen(null); onPrefs({ ...prefs, cleanMap: true }); }}
        style={btnStyle}
        className={`absolute bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 ${sideCls(prefs.viewEdge)} ${btnCls}`}>
        ⛶{prefs.iconOnly ? '' : ' CLEAN'}
      </button>
    </>
  );
};

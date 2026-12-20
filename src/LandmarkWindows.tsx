// Landmark toggle buttons + resizable info screens + purple
// minimize bar (owner, Dec 19 2026). Mounted once at app root so
// the thin purple bar stays glued to the bottom of every screen;
// green bubble dots restore minimized screens. Big one-tap a11y.
import { useEffect, useRef, useState } from 'react';
import {
  LANDMARKS, MINIMIZE_BAR_COLOR, RESTORE_DOT_COLOR, clampWindowSize,
  defaultWindow, loadLandmarkWindows, minimizeWindow, restoreWindow,
  saveLandmarkWindows, toggleFull, type Landmark, type LandmarkWindowState,
} from './landmark-windows';

const btn = 'flex min-h-[56px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-4 text-base font-bold text-white';

export function LandmarkWindows() {
  const [windows, setWindows] = useState<LandmarkWindowState[]>(() => loadLandmarkWindows());
  const [pickerOpen, setPickerOpen] = useState(false);
  useEffect(() => { saveLandmarkWindows(windows); }, [windows]);
  const update = (id: string, fn: (w: LandmarkWindowState) => LandmarkWindowState) =>
    setWindows((ws) => ws.map((w) => (w.landmarkId === id ? fn(w) : w)));
  const openLandmark = (id: string) => setWindows((ws) =>
    ws.some((w) => w.landmarkId === id)
      ? ws.map((w) => (w.landmarkId === id ? restoreWindow(w) : w))
      : [...ws, defaultWindow(id, typeof window !== 'undefined' ? window.innerWidth : undefined)]);
  const minimized = windows.filter((w) => w.open && w.minimized);
  const visible = windows.filter((w) => w.open && !w.minimized);

  return (
    <>
      {/* Landmark toggle buttons — little toggle on each landmark */}
      <div className="border-b border-white/10" style={{ background: '#0b0b0b' }} role="region" aria-label="Landmark toggles">
        <div className="mx-auto flex w-full flex-wrap items-center gap-2 px-4 py-1.5" style={{ maxWidth: 1600 }}>
          <button type="button" className={btn} aria-expanded={pickerOpen} onClick={() => setPickerOpen((v) => !v)}>
            📍 Landmarks {pickerOpen ? '▾' : '▸'}
          </button>
          {pickerOpen && LANDMARKS.map((l) => {
            const w = windows.find((x) => x.landmarkId === l.id);
            return (
              <button key={l.id} type="button" className={btn} style={{ borderColor: l.accent }}
                aria-pressed={!!w?.open && !w.minimized}
                aria-label={`${l.name}, ${l.place} — toggle info screen`}
                onClick={() => openLandmark(l.id)}>
                {l.icon} {l.name}
              </button>
            );
          })}
        </div>
      </div>

      {visible.map((w, i) => {
        const l = LANDMARKS.find((x) => x.id === w.landmarkId) as Landmark;
        return <LandmarkWindow key={w.landmarkId} landmark={l} state={w} index={i}
          onUpdate={(fn) => update(w.landmarkId, fn)}
          onClose={() => setWindows((ws) => ws.filter((x) => x.landmarkId !== w.landmarkId))} />;
      })}

      {/* Thin purple bar glued to bottom of every screen */}
      <div role="region" aria-label="Minimized screens — tap a green bubble to pop a screen back up"
        style={{ position: 'fixed', left: 0, right: 0, bottom: 0, height: minimized.length ? 44 : 8, background: MINIMIZE_BAR_COLOR, zIndex: 95 }}
        className="flex items-center gap-3 px-3">
        {minimized.map((w) => {
          const l = LANDMARKS.find((x) => x.id === w.landmarkId) as Landmark;
          return (
            <button key={w.landmarkId} type="button" onClick={() => update(w.landmarkId, restoreWindow)}
              aria-label={`Restore ${l.name} screen`}
              className="flex items-center gap-2 rounded-full px-3 text-sm font-bold text-white" style={{ minHeight: 40, background: 'rgba(0,0,0,.4)' }}>
              <span aria-hidden="true" style={{ width: 18, height: 18, borderRadius: '50%', background: RESTORE_DOT_COLOR, display: 'inline-block' }} />
              {l.icon} {l.name}
            </button>
          );
        })}
      </div>
    </>
  );
}

function LandmarkWindow({ landmark: l, state: w, index, onUpdate, onClose }: {
  landmark: Landmark; state: LandmarkWindowState; index: number;
  onUpdate: (fn: (w: LandmarkWindowState) => LandmarkWindowState) => void; onClose: () => void;
}) {
  const drag = useRef<{ x: number; y: number; width: number; height: number; edge: string } | null>(null);
  const photo = l.photos.find((p) => p.id === w.photoId) ?? l.photos[0];
  const videos = l.videos.filter((v) => v.kind === w.videoKind);
  const startResize = (edge: string) => (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, width: w.width, height: w.height, edge };
    const move = (ev: PointerEvent) => {
      const d = drag.current; if (!d) return;
      const size = clampWindowSize(
        d.edge.includes('e') ? d.width + (ev.clientX - d.x) : d.width,
        d.edge.includes('s') ? d.height + (ev.clientY - d.y) : d.height, window.innerWidth);
      onUpdate((s) => ({ ...s, ...size, sizeMode: 'medium' }));
    };
    const up = () => { drag.current = null; window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
  const full = w.sizeMode === 'full';
  return (
    <section role="dialog" aria-label={`${l.name} information screen`}
      style={full
        ? { position: 'fixed', inset: 8, zIndex: 90 + index, background: '#0b1220' }
        : { position: 'fixed', right: 12 + index * 24, bottom: 56 + index * 24, width: `min(${w.width}px, calc(100vw - ${24 + index * 24}px))`, height: `min(${w.height}px, 88dvh)`, zIndex: 90 + index, background: '#0b1220' }}
      className="flex flex-col overflow-hidden rounded-2xl border-2 text-white">
      <header className="flex items-center gap-2 border-b border-white/15 px-3 py-2" style={{ borderColor: l.accent }}>
        <h2 className="flex-1 text-lg font-black">{l.icon} {l.name} <span className="text-sm font-normal" style={{ color: '#B8B8B8' }}>{l.place} · {l.kind}</span></h2>
        <button type="button" className={btn} aria-label="Minimize to purple bar (line toggle)" onClick={() => onUpdate(minimizeWindow)}>—</button>
        <button type="button" className={btn} aria-label={full ? 'Square toggle: medium size' : 'Square toggle: full size'} aria-pressed={full} onClick={() => onUpdate(toggleFull)}>▢</button>
        <button type="button" className={btn} aria-label={`Close ${l.name}`} onClick={onClose}>✕</button>
      </header>

      {/* Main photo — top half */}
      <div className="relative" style={{ flex: 'none', height: '42%', background: `linear-gradient(160deg, ${l.accent}55, #0b1220 70%)` }}>
        {photo.photo ? (
          <figure className="h-full w-full">
            <img src={photo.photo.imageUrl} alt={photo.photo.title}
              className="h-full w-full" style={{ objectFit: 'cover' }} loading="lazy" decoding="async" />
            <figcaption className="absolute inset-x-0 top-0 px-3 py-1 text-xs" style={{ background: 'rgba(0,0,0,.6)' }}>
              {photo.photo.attribution} · {photo.photo.license} ·{' '}
              <a href={photo.photo.sourceUrl} target="_blank" rel="noreferrer" className="underline">source</a>
            </figcaption>
          </figure>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center">
            <span aria-hidden="true" style={{ fontSize: 84 }}>{l.icon}</span>
            <p className="text-xl font-black">{l.name}</p>
            <p className="font-mono text-xs" style={{ color: '#FFB020' }}>{photo.status} · {photo.note}</p>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 flex gap-2 overflow-x-auto p-2" role="group" aria-label="Select photo of this place">
          {l.photos.map((p) => (
            <button key={p.id} type="button" className={btn} aria-pressed={p.id === photo.id}
              onClick={() => onUpdate((s) => ({ ...s, photoId: p.id }))}>🖼️ {p.label}</button>
          ))}
        </div>
      </div>

      {/* Information — bottom half */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <p className="text-base">{l.info}</p>
        <p className="mt-2 text-base"><strong>Money / invest signal:</strong> {l.investSignal}</p>
        <p className="mt-2 text-base"><strong>People (public scene):</strong> clothing colours only — <span className="font-mono" style={{ color: '#FFB020' }}>NO_DATA</span> until a public feed connects.</p>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Video camera toggle">
          <button type="button" className={btn} aria-pressed={w.videoKind === 'live'}
            onClick={() => onUpdate((s) => ({ ...s, videoKind: 'live', videoId: '' }))}>📹 Live feeds — present</button>
          <button type="button" className={btn} aria-pressed={w.videoKind === 'past'}
            onClick={() => onUpdate((s) => ({ ...s, videoKind: 'past', videoId: '' }))}>🎞️ Past videos</button>
        </div>
        <div className="mt-2 overflow-y-auto rounded-xl border border-white/15 p-2" style={{ maxHeight: 176 }} role="listbox"
          aria-label={w.videoKind === 'live' ? 'Live feed selector' : 'Past video selector'}>
          {videos.map((v) => (
            <button key={v.id} type="button" role="option" aria-selected={v.id === w.videoId}
              className={`${btn} mb-2 w-full justify-start`} aria-pressed={v.id === w.videoId}
              onClick={() => onUpdate((s) => ({ ...s, videoId: v.id }))}>
              {v.kind === 'live' ? '🔴' : '▶️'} {v.label} <span className="font-mono" style={{ color: '#FFB020', fontSize: 10 }}>{v.status}</span>
            </button>
          ))}
        </div>
        {videos.find((v) => v.id === w.videoId) && (
          <p className="mt-2 text-sm">{videos.find((v) => v.id === w.videoId)?.note}</p>)}
        <p className="mt-2 font-mono text-xs" style={{ color: '#B8B8B8' }}>Drag the right/bottom edges or corner to resize · ▢ full/medium · — sends to purple bar, green bubble brings it back.</p>
      </div>

      {/* Resize edges */}
      {!full && <>
        <div aria-hidden="true" onPointerDown={startResize('e')} style={{ position: 'absolute', top: 0, right: 0, width: 18, height: '100%', cursor: 'ew-resize', touchAction: 'none' }} />
        <div aria-hidden="true" onPointerDown={startResize('s')} style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: 18, cursor: 'ns-resize', touchAction: 'none' }} />
        <div aria-hidden="true" onPointerDown={startResize('se')} style={{ position: 'absolute', right: 0, bottom: 0, width: 34, height: 34, cursor: 'nwse-resize', touchAction: 'none' }} />
      </>}
    </section>
  );
}

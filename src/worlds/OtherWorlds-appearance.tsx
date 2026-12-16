// Split from src/worlds/OtherWorlds.tsx (v266): AppearanceStudio (state/handlers + first sections) — move-only, no behaviour change.
import React, { useState } from 'react';
import { Globe } from 'lucide-react';
import {
  GLOBE_ROUTE_COLORS,
  PRESETS_MAX_ITEMS,
  STAR_GLOW_COLORS,
  THEMES,
  applyGlobeDesign,
  builtinPresets,
  resolveTheme,
  type AppearanceSettings,
  type MediaAsset,
} from '../appearance';
import { AppearanceStudioPanels } from './OtherWorlds-appearance-panels';
import {
  applyPresetSnapshot,
  deletePreset,
  diffAppearance,
  duplicatePreset,
  exportPresetBundle,
  findDuplicatePreset,
  importPresetBundle,
  snapshotAppearance,
} from '../appearance-studio';

/* ---- Appearance Studio / Visual Universe (v223) ----
 * The full visual-command center. Every control applies LIVE —
 * there is no save step; the cockpit IS the preview. Two laws
 * are enforced in the UI itself: status colours are never
 * reassignable (alert slots offer shades only), and STAR / Tribe /
 * Angel identities are never replaced (themes change glow, frame
 * and presence — never the ruled face or body). */
export const AppearanceStudio: React.FC<{
  appearance: AppearanceSettings;
  onAppearanceChange: (next: AppearanceSettings) => void;
}> = ({ appearance: a, onAppearanceChange }) => {
  const set = (patch: Partial<AppearanceSettings>) => onAppearanceChange({ ...a, ...patch });
  const theme = resolveTheme(a);
  const [presetName, setPresetName] = useState('');
  const [customAccent, setCustomAccent] = useState(a.customTheme?.accent ?? '#00B7FF');
  const [customSurface, setCustomSurface] = useState(a.customTheme?.surface ?? '#101010');
  const [customBg, setCustomBg] = useState(a.customTheme?.bg ?? '#050505');
  const [mediaSource, setMediaSource] = useState<MediaAsset['source']>('User Uploaded');
  const [mediaLicense, setMediaLicense] = useState('Owner upload — Daniel\u2019s own file');
  const [mediaMsg, setMediaMsg] = useState('');
  const [presetMsg, setPresetMsg] = useState('');

  const savePreset = () => {
    const name = presetName.trim() || `theme-${a.themeId}-v${a.presets.length + 1}`;
    const snapshot = snapshotAppearance(a);
    const dup = findDuplicatePreset([...builtinPresets(), ...a.presets], snapshot);
    if (dup) {
      setPresetMsg(`That exact design is already saved as "${dup.name}" — not duplicated.`);
      return;
    }
    set({
      presets: [
        ...a.presets,
        { id: `preset-${Date.now()}`, name, createdAt: Date.now(), snapshot },
      ],
    });
    setPresetName('');
    setPresetMsg(`Saved "${name}". Presets carry look only — never data, IDs, permissions or routing.`);
  };
  const applyPreset = (p: { snapshot: Omit<AppearanceSettings, 'presets' | 'media'> }) => {
    // Look only: media + preset library are preserved, snapshot normalized.
    onAppearanceChange(applyPresetSnapshot(a, p.snapshot));
  };
  const exportPresets = () => {
    const blob = new Blob([exportPresetBundle(a.presets)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mti6-appearance-presets.json';
    link.click();
    URL.revokeObjectURL(url);
    setPresetMsg('Exported your presets (look only — no wallpaper bytes, no credentials, no canonical data).');
  };
  const importPresets = (file: File | undefined) => {
    if (!file) return;
    void file.text().then((text) => {
      const result = importPresetBundle(text, a.presets, {
        now: Date.now(),
        makeId: (i) => `preset-import-${Date.now()}-${i}`,
      });
      if (result.error) {
        setPresetMsg(`Import refused: ${result.error}`);
        return;
      }
      set({ presets: result.presets });
      setPresetMsg(
        `Imported ${result.imported} preset(s), skipped ${result.skipped}` +
        (result.droppedForbiddenKeys
          ? `, dropped ${result.droppedForbiddenKeys} non-look key(s) the bundle tried to carry.`
          : '.'),
      );
    });
  };
  const importWallpaper = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMediaMsg('Only image files can be wallpapers in this build.');
      return;
    }
    if (file.size > 1_500_000) {
      setMediaMsg('That file is over 1.5 MB — resize it first (wallpapers stay small so the cockpit stays fast).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const total = a.media.reduce((n, m) => n + m.dataUrl.length, 0) + dataUrl.length;
      if (total > 4_000_000) {
        setMediaMsg('Media library is full (~4 MB) — remove a wallpaper first.');
        return;
      }
      const asset: MediaAsset = {
        id: `media-${Date.now()}`,
        name: file.name,
        kind: 'wallpaper',
        source: mediaSource,
        license: mediaLicense,
        dataUrl,
        createdAt: Date.now(),
      };
      set({ media: [...a.media, asset], activeWallpaper: asset.id });
      setMediaMsg(`Imported "${file.name}" and set it as the cockpit wallpaper.`);
    };
    reader.readAsDataURL(file);
  };

  const seg = (on: boolean) =>
    `min-h-[44px] rounded-lg px-3 py-2 font-semibold transition ${
      on ? 'bg-[#00B7FF] text-black' : 'bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'
    }`;
  const section = (title: string, note: string, body: React.ReactNode) => (
    <div className="rounded-xl border border-white/10 bg-[#151515] p-4 space-y-3">
      <div className="text-sm font-semibold text-white">{title}</div>
      <p className="text-[11px] leading-relaxed text-[#B8B8B8]">{note}</p>
      {body}
    </div>
  );

  const moodNow =
    typeof document !== 'undefined'
      ? document.querySelector('[data-mti6-mood]')?.getAttribute('data-mti6-mood') ?? 'normal'
      : 'normal';

  return (
    <div className="space-y-4">
      <p className="text-[11px] leading-relaxed text-[#B8B8B8]">
        Live — every change below applies across the cockpit immediately, no save step. The cockpit itself is
        the preview. Two things themes never touch: <strong className="text-white">status colours</strong>{' '}
        (green = profit / verified, red = critical alert only, amber = warning, violet = STAR) and{' '}
        <strong className="text-white">canonical identities</strong> (STAR&apos;s face is your portrait; the 12
        Tribe principals and the Angels are ruled embodiments — themes change their glow and frame, never the
        face or body).
      </p>

      {section(
        'Live Preview',
        'A miniature of the cockpit in the current theme — the real cockpit behind this panel is already wearing it.',
        <div className="rounded-lg border p-3" style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
          <div className="flex items-center gap-2 rounded px-2 py-1.5" style={{ backgroundColor: theme.surface }}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: theme.accent }} />
            <span className="text-[11px] font-semibold" style={{ color: theme.text }}>MTI6 Cockpit</span>
            <span className="ml-auto h-2.5 w-2.5 rounded-full" style={{ backgroundColor: '#8B5CFF' }} title="STAR" />
          </div>
          <div className="mt-2 flex gap-2">
            <div className="h-14 flex-1 rounded" style={{ backgroundColor: theme.surface2, border: `1px solid ${theme.border}` }}>
              <div className="p-2 text-[10px]" style={{ color: theme.muted }}>World Globe · {a.globeType}</div>
            </div>
            <div className="h-14 w-20 rounded" style={{ backgroundColor: theme.surface, border: `1px solid ${theme.accent}` }}>
              <div className="p-2 text-[10px]" style={{ color: theme.text }}>Window · {a.windowStyle}</div>
            </div>
          </div>
          <div className="mt-2 text-[10px]" style={{ color: theme.muted }}>
            Theme: {theme.name} · STAR glow: {a.starGlow} · Particles: {a.particlesEnabled ? a.effectsLevel : 'off'} · Mood: {moodNow}
          </div>
        </div>,
      )}

      {section(
        'Themes — one click changes the cockpit',
        'Eleven named themes plus your Custom build. The shell (top bar, surfaces, glows, windows) follows the theme; screens keep their content colours and every status colour stays law.',
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={a.themeId === t.id}
              onClick={() => set({ themeId: t.id })}
              className={`text-left rounded-lg border p-3 transition ${
                a.themeId === t.id ? 'border-white bg-[#202020]' : 'border-white/10 bg-[#101010] hover:border-white/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="flex gap-1">
                  <span className="h-3 w-3 rounded-full border border-white/20" style={{ backgroundColor: t.bg }} />
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.accent }} />
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.surface2 }} />
                </span>
                <span className="text-xs font-semibold text-white">{t.name}</span>
              </div>
              <div className="mt-1 text-[11px] text-[#B8B8B8]">{t.blurb}</div>
            </button>
          ))}
        </div>,
      )}

      {section(
        'Custom Theme Builder',
        'Pick your own accent, surface and background, then apply them as the Custom theme.',
        <div className="flex flex-wrap items-end gap-3">
          {([
            ['Accent', customAccent, setCustomAccent],
            ['Surface', customSurface, setCustomSurface],
            ['Background', customBg, setCustomBg],
          ] as const).map(([label, value, setValue]) => (
            <label key={label} className="flex flex-col gap-1 text-[11px] text-[#B8B8B8]">
              {label}
              <input
                type="color"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="h-11 w-14 cursor-pointer rounded border border-white/15 bg-[#101010]"
              />
              <span className="font-mono text-[10px]">{value}</span>
            </label>
          ))}
          <button
            type="button"
            onClick={() => set({ customTheme: { accent: customAccent, surface: customSurface, bg: customBg }, themeId: 'custom' })}
            className="min-h-[44px] rounded-lg bg-[#00B7FF] px-3 py-2 text-xs font-semibold text-black"
          >
            Apply as Custom
          </button>
          <button
            type="button"
            onClick={() => set({ customTheme: null, themeId: 'electric-blue' })}
            className="min-h-[44px] rounded-lg bg-[#202020] px-3 py-2 text-xs font-semibold text-white"
          >
            Reset to Electric Blue
          </button>
        </div>,
      )}

      {section(
        'Presets — save entire worlds',
        'A preset is a snapshot of every setting on this page. Built-ins are the four example worlds; yours are private to this cockpit. Presets change look only — applying or importing one can never touch canonical data, IDs, taxonomy, provenance, permissions, routing, credentials or execution.',
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder={`theme-${a.themeId}-v${a.presets.length + 1}`}
              aria-label="Preset name"
              className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70"
            />
            <button type="button" onClick={savePreset} className="min-h-[44px] rounded-lg bg-[#00B7FF] px-3 py-2 text-xs font-semibold text-black">
              Save current design
            </button>
            <button type="button" onClick={exportPresets} disabled={a.presets.length === 0} className="min-h-[44px] rounded-lg bg-[#202020] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">
              Export presets
            </button>
            <label className="flex min-h-[44px] cursor-pointer items-center rounded-lg bg-[#202020] px-3 py-2 text-xs font-semibold text-white">
              Import presets
              <input type="file" accept="application/json,.json" className="hidden" onChange={(e) => importPresets(e.target.files?.[0])} />
            </label>
          </div>
          {presetMsg && <p className="text-[11px] text-[#B8B8B8]">{presetMsg}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[...builtinPresets(), ...a.presets].map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#101010] px-3 py-2">
                <div>
                  <div className="text-xs font-semibold text-white">{p.name}</div>
                  <div className="text-[10px] text-[#B8B8B8]">
                    {p.builtin ? 'Built-in' : 'Yours'} · {p.snapshot.themeId} ·{' '}
                    {(() => { const n = diffAppearance(a, applyPresetSnapshot(a, p.snapshot)).length; return n === 0 ? 'matches current design' : `${n} look change${n === 1 ? '' : 's'} from current`; })()}
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => applyPreset(p)} className="min-h-[44px] rounded-lg bg-[#00B7FF]/20 px-2.5 py-1.5 text-[11px] font-semibold text-[#00B7FF]">
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={() => { if (a.presets.length < PRESETS_MAX_ITEMS) set({ presets: [...a.presets, ...duplicatePreset([p], p.id, `preset-${Date.now()}`, Date.now()).filter((x) => x.id !== p.id)] }); }}
                    className="min-h-[44px] rounded-lg bg-[#202020] px-2.5 py-1.5 text-[11px] font-semibold text-[#B8B8B8]"
                  >
                    Duplicate
                  </button>
                  {!p.builtin && (
                    <button
                      type="button"
                      onClick={() => set({ presets: deletePreset(a.presets, p.id) })}
                      className="min-h-[44px] rounded-lg bg-[#202020] px-2.5 py-1.5 text-[11px] font-semibold text-[#B8B8B8]"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>,
      )}

      {section(
        'Globe Designer',
        'Globe type is a preset over the map controls (base + terrain + floor). Galaxy has no geography source and is not offered. Route lines need a routing provider — routing is NOT_CONNECTED today, so only PULSE visibly animates the map markers; the other styles are stored and apply when route lines exist.',
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(['realistic', 'satellite', 'wireframe', 'terrain', 'tron', 'holographic', 'data', 'network', 'steel', 'electric'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  set({ globeType: g });
                  // Retarget the stored map-view too, so the design
                  // lands even if the World Globe screen is unmounted.
                  applyGlobeDesign(g);
                }}
                aria-pressed={a.globeType === g} className={seg(a.globeType === g)}
              >
                {g.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[#B8B8B8]">Route colour</span>
            {(Object.keys(GLOBE_ROUTE_COLORS) as (keyof typeof GLOBE_ROUTE_COLORS)[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set({ globeRoute: c })}
                aria-label={`Route colour ${c}`}
                aria-pressed={a.globeRoute === c}
                className={`h-11 w-11 rounded-full border-2 ${a.globeRoute === c ? 'border-white' : 'border-white/20'}`}
                style={{ backgroundColor: GLOBE_ROUTE_COLORS[c] }}
              />
            ))}
            <span className="text-[11px] text-[#B8B8B8]">Route style</span>
            {(['solid', 'pulse', 'lightning', 'laser', 'stream'] as const).map((r) => (
              <button key={r} type="button" onClick={() => set({ routeStyle: r })} aria-pressed={a.routeStyle === r} className={seg(a.routeStyle === r)}>
                {r.toUpperCase()}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs text-[#B8B8B8]">
            <input type="checkbox" checked={a.globeParticles} onChange={(e) => set({ globeParticles: e.target.checked })} />
            Data-stream particles over the globe (cosmetic — zero data behind them)
          </label>
        </div>,
      )}

      {section(
        'STAR',
        'STAR\u2019s face is your portrait and his build is owner-ruled — neither is replaced by a theme. What changes here is his light: glow colour, aura, idle motion, presence frame, and voice style.',
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[#B8B8B8]">Glow</span>
            {(Object.keys(STAR_GLOW_COLORS) as (keyof typeof STAR_GLOW_COLORS)[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set({ starGlow: c })}
                aria-pressed={a.starGlow === c} className={seg(a.starGlow === c)}
              >
                {c.toUpperCase()}
              </button>
            ))}
            {a.starGlow === 'custom' && (
              <input type="color" aria-label="Custom STAR glow colour" value={a.starGlowCustom} onChange={(e) => set({ starGlowCustom: e.target.value })} className="h-11 w-14 cursor-pointer rounded border border-white/15 bg-[#101010]" />
            )}
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-[#B8B8B8]">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={a.starAura} onChange={(e) => set({ starAura: e.target.checked })} /> Aura on the STAR panel
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={a.starIdle} onChange={(e) => set({ starIdle: e.target.checked })} /> Idle breathing glow on the orb
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[#B8B8B8]">Voice style</span>
            {(['executive', 'friendly', 'strategic', 'scientific', 'mentor'] as const).map((v) => (
              <button key={v} type="button" onClick={() => set({ starVoice: v })} aria-pressed={a.starVoice === v} className={seg(a.starVoice === v)}>
                {v.toUpperCase()}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[#B8B8B8]">
            Voice style is stored and will shape STAR voice briefings when spoken. No speech pipeline exists in this
            build — nothing speaks aloud today, so this changes no sound yet.
          </p>
        </div>,
      )}

      <AppearanceStudioPanels a={a} set={set} theme={theme} mediaSource={mediaSource} setMediaSource={setMediaSource} mediaLicense={mediaLicense} setMediaLicense={setMediaLicense} mediaMsg={mediaMsg} importWallpaper={importWallpaper} seg={seg} section={section} moodNow={moodNow} />
    </div>
  );
};

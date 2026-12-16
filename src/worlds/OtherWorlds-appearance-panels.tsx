// Split from src/worlds/OtherWorlds.tsx (v266): AppearanceStudio panels (second half of sections) — move-only, no behaviour change.
import React from 'react';
import {
  resolveTheme,
  type AppearanceSettings,
  type MediaAsset,
} from '../appearance';

export interface AppearanceStudioPanelsProps {
  a: AppearanceSettings;
  set: (patch: Partial<AppearanceSettings>) => void;
  theme: ReturnType<typeof resolveTheme>;
  mediaSource: MediaAsset['source'];
  setMediaSource: React.Dispatch<React.SetStateAction<MediaAsset['source']>>;
  mediaLicense: string;
  setMediaLicense: React.Dispatch<React.SetStateAction<string>>;
  mediaMsg: string;
  importWallpaper: (file: File | undefined) => void;
  seg: (on: boolean) => string;
  section: (title: string, note: string, body: React.ReactNode) => React.ReactNode;
  moodNow: string;
}

export const AppearanceStudioPanels: React.FC<AppearanceStudioPanelsProps> = ({ a, set, theme, mediaSource, setMediaSource, mediaLicense, setMediaLicense, mediaMsg, importWallpaper, seg, section, moodNow }) => (
  <>
          {section(
            'Tribes — presence',
            'The 12 principals keep their ruled faces, robes and builds. Presence changes only the frame around their profile panels.',
            <div className="flex flex-wrap gap-1.5">
              {(['hologram', 'realistic', 'stylized', 'tactical', 'futuristic'] as const).map((p) => (
                <button key={p} type="button" onClick={() => set({ tribePresence: p })} aria-pressed={a.tribePresence === p} className={seg(a.tribePresence === p)}>
                  {p.toUpperCase()}
                </button>
              ))}
            </div>,
          )}
    
          {section(
            'Window Designer',
            'Every floating window in the cockpit takes this chrome: style, corner radius, transparency and glow.',
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(['glass', 'steel', 'carbon', 'neon', 'hud', 'transparent', 'deck'] as const).map((w) => (
                  <button key={w} type="button" onClick={() => set({ windowStyle: w })} aria-pressed={a.windowStyle === w} className={seg(a.windowStyle === w)}>
                    {w.toUpperCase()}
                  </button>
                ))}
              </div>
              {([
                ['Corner radius', a.windowRadius, 0, 24, (v: number) => set({ windowRadius: v }), 'px'],
                ['Transparency', Math.round(a.windowOpacity * 100), 55, 100, (v: number) => set({ windowOpacity: v / 100 }), '%'],
                ['Glow', Math.round(a.windowGlow * 100), 0, 100, (v: number) => set({ windowGlow: v / 100 }), '%'],
              ] as const).map(([label, value, min, max, onChange, unit]) => (
                <label key={label as string} className="flex items-center gap-3 text-xs text-[#B8B8B8]">
                  <span className="w-24 shrink-0">{label}</span>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    value={value}
                    onChange={(e) => (onChange as (v: number) => void)(Number(e.target.value))}
                    className="flex-1 accent-[#00B7FF]"
                  />
                  <span className="w-12 text-right font-mono text-white">{value}{unit}</span>
                </label>
              ))}
            </div>,
          )}
    
          {section(
            'Visual Effects Studio',
            'Everything that moves. Particles are pure CSS dots — no data, no telemetry, just light. Minimal to Extreme sets particle count and glow strength together.',
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs text-[#B8B8B8]">
                <input type="checkbox" checked={a.particlesEnabled} onChange={(e) => set({ particlesEnabled: e.target.checked })} />
                Particles on
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['minimal', 'standard', 'enhanced', 'cinematic', 'extreme'] as const).map((l) => (
                  <button key={l} type="button" onClick={() => set({ effectsLevel: l })} aria-pressed={a.effectsLevel === l} className={seg(a.effectsLevel === l)}>
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>,
          )}
    
          {section(
            'Alert Styles',
            'Four renderings for the Security register\u2019s alert cards. The severity stripe always uses the law\u2019s colours — the pickers below change only the shade inside each meaning. Critical can never become green; success can never become red.',
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(['futuristic', 'tactical', 'executive', 'ai'] as const).map((s) => (
                  <button key={s} type="button" onClick={() => set({ alertStyle: s })} aria-pressed={a.alertStyle === s} className={seg(a.alertStyle === s)}>
                    {s.toUpperCase()}
                  </button>
                ))}
              </div>
              {([
                ['Normal', 'normal', ['#00B7FF', '#33CFFF', '#0080FF']],
                ['Warning', 'warning', ['#FFB020', '#FF9500', '#FFC24B']],
                ['Critical', 'critical', ['#FF3B30', '#FF453A', '#FF6961']],
                ['Success', 'success', ['#32D74B', '#30D158', '#7BE495']],
              ] as const).map(([label, key, shades]) => (
                <div key={key} className="flex items-center gap-2">
                  <span className="w-16 text-[11px] text-[#B8B8B8]">{label}</span>
                  {shades.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`${label} shade ${hex}`}
                      aria-pressed={a.alertColors[key as keyof typeof a.alertColors] === hex}
                      onClick={() => set({ alertColors: { ...a.alertColors, [key]: hex } })}
                      className={`h-11 w-11 rounded-full border-2 ${a.alertColors[key as keyof typeof a.alertColors] === hex ? 'border-white' : 'border-white/20'}`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <span className="font-mono text-[10px] text-[#B8B8B8]">{a.alertColors[key as keyof typeof a.alertColors]}</span>
                </div>
              ))}
            </div>,
          )}
    
          {section(
            'Dynamic Living World',
            'The cockpit reacts to real state without opening settings. Alert mood fires only from a verified active alert — ACTIVE with a CONFIRMED step and recorded evidence (the same canonical bar as the map turning red). Profit mood has no live source — no profit is recorded anywhere in this build — so it is unwired and says so, rather than faking a gold glow.',
            <div className="space-y-2 text-xs text-[#B8B8B8]">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={a.dynamicMood} onChange={(e) => set({ dynamicMood: e.target.checked })} />
                Dynamic mood on
              </label>
              <div>Mood right now: <strong className="text-white">{moodNow.toUpperCase()}</strong></div>
              <div>Profit mood: <strong className="text-white">NO_DATA</strong> — unwired until a real profit feed exists</div>
            </div>,
          )}
    
          {section(
            'Media Library — wallpapers',
            'Import your own images and assign them as the cockpit wallpaper. Every asset records its source and licence, so the library stays copyright-clean by construction. Files cap at 1.5 MB each, ~4 MB total (localStorage).',
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <select
                  value={mediaSource}
                  onChange={(e) => setMediaSource(e.target.value as MediaAsset['source'])}
                  className="min-h-[44px] rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white"
                  aria-label="Asset source"
                >
                  {(['User Uploaded', 'Public Domain', 'Creative Commons', 'Licensed', 'MTI6 Original'] as const).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <input
                  value={mediaLicense}
                  onChange={(e) => setMediaLicense(e.target.value)}
                  placeholder="Licence / provenance note"
                  aria-label="Licence note"
                  className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70"
                />
                <label className="flex min-h-[44px] cursor-pointer items-center rounded-lg bg-[#00B7FF] px-3 text-xs font-semibold text-black">
                  Import image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => importWallpaper(e.target.files?.[0])}
                  />
                </label>
              </div>
              {mediaMsg && <p className="text-[11px] text-[#B8B8B8]">{mediaMsg}</p>}
              {a.media.length === 0 ? (
                <p className="text-[11px] text-[#B8B8B8]">No wallpapers imported yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {a.media.map((m) => (
                    <div key={m.id} className="rounded-lg border border-white/10 bg-[#101010] p-2">
                      <img src={m.dataUrl} alt={m.name} loading="lazy" decoding="async" className="h-20 w-full rounded object-cover" />
                      <div className="mt-1.5 text-xs font-semibold text-white">{m.name}</div>
                      <div className="text-[10px] text-[#B8B8B8]">{m.source} · {m.license}</div>
                      <div className="mt-1.5 flex gap-1.5">
                        <button
                          type="button"
                          aria-pressed={a.activeWallpaper === m.id}
                          onClick={() => set({ activeWallpaper: m.id })}
                          className={`min-h-[44px] rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${a.activeWallpaper === m.id ? 'bg-[#00B7FF]/20 text-[#00B7FF]' : 'bg-[#00B7FF]/20 text-[#00B7FF]'}`}
                        >
                          {a.activeWallpaper === m.id ? 'Active' : 'Apply'}
                        </button>
                        <button
                          type="button"
                          onClick={() => set({ media: a.media.filter((x) => x.id !== m.id), activeWallpaper: a.activeWallpaper === m.id ? null : a.activeWallpaper })}
                          className="min-h-[44px] rounded-lg bg-[#202020] px-2.5 py-1.5 text-[11px] font-semibold text-[#B8B8B8]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {a.activeWallpaper && (
                <button type="button" onClick={() => set({ activeWallpaper: null })} className="min-h-[44px] text-[11px] text-[#B8B8B8] underline">
                  Remove wallpaper (back to the theme background)
                </button>
              )}
              <div className="space-y-1 border-t border-white/10 pt-2 text-[11px] text-[#B8B8B8]">
                <div>Sound packs: <strong className="text-white">NOT_CONNECTED</strong> — no audio pipeline exists in this build.</div>
                <div>AI asset generator: <strong className="text-white">NOT_CONNECTED</strong> — no image provider is configured.</div>
              </div>
            </div>,
          )}
    
          {section(
            'Typography',
            'Base font size for the whole cockpit.',
            <div className="flex flex-wrap gap-1.5">
              {(['compact', 'standard', 'comfortable'] as const).map((f) => (
                <button key={f} type="button" onClick={() => set({ fontScale: f })} aria-pressed={a.fontScale === f} className={seg(a.fontScale === f)}>
                  {f.toUpperCase()}
                </button>
              ))}
            </div>,
          )}
  </>
);

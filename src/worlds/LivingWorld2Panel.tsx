/* Living World 2.0 panel: adaptive themes, bot forms, digital
 * twin layers, voice identity (owner-controlled, permission-
 * based), spatial conversation, reality layers. Presentation
 * preferences over recorded state — nothing here invents data,
 * clones voices, or listens covertly. */
import React from 'react';
import {
  BOT_FORMS, BOT_NAMES, DEFAULT_VOICE, REALITY_LAYERS, TWIN_LAYERS, VOICE_IDENTITY_RULES,
  VOICE_PACKS, VOICE_STYLES, WORLD_THEMES, loadPrefs, presenceBehaviour, savePrefs,
  spatialSeats, voiceIdentityStatus, voiceShaping,
  type Living2Prefs, type VoicePack, type VoiceStyle,
} from '../living-world-2';

const chip = (on: boolean, accent: string) =>
  `min-h-[44px] rounded-md border px-1.5 font-mono text-[10px] font-bold ${on ? 'text-white' : 'border-white/20 text-[#B8B8B8]'}`;
const chipStyle = (on: boolean, accent: string): React.CSSProperties =>
  on ? { borderColor: accent, background: `${accent}33` } : {};

export const LivingWorld2Panel: React.FC<{ confirmedActiveAlert: boolean }> = ({ confirmedActiveAlert }) => {
  const [prefs, setPrefs] = React.useState<Living2Prefs>(loadPrefs);
  const [voiceBot, setVoiceBot] = React.useState('STAR');
  const [speaking, setSpeaking] = React.useState<string | null>(null);
  const theme = WORLD_THEMES.find((t) => t.id === prefs.theme) ?? WORLD_THEMES[0];
  const update = (next: Living2Prefs) => { setPrefs(next); savePrefs(next); };
  const voice = prefs.voices[voiceBot] ?? DEFAULT_VOICE;
  const identity = voiceIdentityStatus(prefs.identity);
  const seats = spatialSeats(['STAR', 'JUDAH', 'LEVI', 'JOSEPH', 'BENJAMIN']);

  const speakSample = () => {
    /* Real speech of a recorded-style line; glow only while speaking. */
    try {
      const u = new SpeechSynthesisUtterance(`${voiceBot} reporting. Recorded state only, execution disabled.`);
      const shape = voiceShaping(voice.style);
      u.rate = shape.rate; u.pitch = shape.pitch;
      u.onend = () => setSpeaking(null); u.onerror = () => setSpeaking(null);
      setSpeaking(voiceBot);
      window.speechSynthesis.speak(u);
    } catch { setSpeaking(null); }
  };

  return (
    <div aria-label="Living World 2.0" className="space-y-2 rounded-xl border p-2"
      style={{ borderColor: `${theme.accent}66`, background: theme.surface, boxShadow: `0 0 18px ${theme.glow}` }}>
      <p className="font-mono text-[10px] font-bold text-white">
        🌐 LIVING WORLD 2.0 — {theme.icon} {prefs.theme === 'custom-owner' && prefs.customWorldName ? prefs.customWorldName : theme.label}
      </p>

      {/* 1 Adaptive themes */}
      <div aria-label="Adaptive visual themes">
        <p className="font-mono text-[10px] font-bold" style={{ color: theme.accent }}>ADAPTIVE VISUAL REALITY — THEME</p>
        <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="World theme">
          {WORLD_THEMES.map((t) => (
            <button key={t.id} type="button" aria-pressed={prefs.theme === t.id} title={`${t.visuals} · Best for: ${t.bestFor}`}
              onClick={() => update({ ...prefs, theme: t.id })}
              className={chip(prefs.theme === t.id, t.accent)} style={chipStyle(prefs.theme === t.id, t.accent)}>
              {t.icon} {t.label.toUpperCase()}
            </button>
          ))}
        </div>
        <p className="mt-1 font-mono text-[10px] leading-snug text-[#d7f3ff]">{theme.visuals}</p>
        {prefs.theme === 'custom-owner' && (
          <input value={prefs.customWorldName} aria-label="Custom owner world name"
            placeholder="Name your world — e.g. Futuristic New York"
            onChange={(e) => update({ ...prefs, customWorldName: e.target.value })}
            className="mt-1 h-[44px] w-full rounded-lg border border-white/20 bg-[#101010] px-2 font-mono text-[10px] text-white outline-none placeholder:text-[#B8B8B8]/70" />
        )}
      </div>

      {/* 2 Bot forms */}
      <div aria-label="Bot visual forms">
        <p className="font-mono text-[10px] font-bold" style={{ color: theme.accent }}>BOT FORM</p>
        <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="Bot form">
          {BOT_FORMS.map((f) => (
            <button key={f.id} type="button" aria-pressed={prefs.form === f.id} title={f.use}
              onClick={() => update({ ...prefs, form: f.id })}
              className={chip(prefs.form === f.id, theme.accent)} style={chipStyle(prefs.form === f.id, theme.accent)}>
              {f.label.toUpperCase()}
            </button>
          ))}
        </div>
        <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">{BOT_FORMS.find((f) => f.id === prefs.form)?.use} · STAR supervises, canonical Tribe only</p>
      </div>

      {/* 4 Digital twin layers */}
      <div aria-label="Digital twin layers">
        <p className="font-mono text-[10px] font-bold" style={{ color: theme.accent }}>DIGITAL TWIN LAYERS — LIVING DIGITAL EARTH</p>
        <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="Twin layers">
          {TWIN_LAYERS.map((l) => (
            <button key={l.id} type="button" aria-pressed={prefs.twinLayers[l.id]} title={l.source}
              onClick={() => update({ ...prefs, twinLayers: { ...prefs.twinLayers, [l.id]: !prefs.twinLayers[l.id] } })}
              className={chip(prefs.twinLayers[l.id], theme.accent)} style={chipStyle(prefs.twinLayers[l.id], theme.accent)}>
              {l.icon} {l.label.toUpperCase()}
            </button>
          ))}
        </div>
        <p className="mt-1 font-mono text-[10px] leading-snug text-[#B8B8B8]">
          {TWIN_LAYERS.filter((l) => prefs.twinLayers[l.id]).map((l) => l.label).join(' + ') || 'No twin layers on'} — each layer shows only its real source state
        </p>
      </div>

      {/* 5 Voice identity per bot, owner-controlled */}
      <div aria-label="Voice identity">
        <p className="font-mono text-[10px] font-bold" style={{ color: theme.accent }}>VOICE IDENTITY — OWNER-CONTROLLED</p>
        <div className="mt-1 flex flex-wrap items-center gap-1">
          <select value={voiceBot} onChange={(e) => setVoiceBot(e.target.value)} aria-label="Bot voice profile"
            className="h-[44px] rounded-md border border-white/20 bg-[#101010] px-1 font-mono text-[10px] font-bold text-white">
            {BOT_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <select value={voice.style} aria-label="Voice style"
            onChange={(e) => update({ ...prefs, voices: { ...prefs.voices, [voiceBot]: { ...voice, style: e.target.value as VoiceStyle } } })}
            className="h-[44px] rounded-md border border-white/20 bg-[#101010] px-1 font-mono text-[10px] text-white">
            {VOICE_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={voice.pack} aria-label="Voice pack"
            onChange={(e) => update({ ...prefs, voices: { ...prefs.voices, [voiceBot]: { ...voice, pack: e.target.value as VoicePack } } })}
            className="h-[44px] rounded-md border border-white/20 bg-[#101010] px-1 font-mono text-[10px] text-white">
            {VOICE_PACKS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button type="button" onClick={speakSample} aria-label={`Hear ${voiceBot} voice sample`}
            className="min-h-[44px] rounded-md border px-2 font-mono text-[10px] font-bold text-white"
            style={{ borderColor: theme.accent, background: `${theme.accent}33` }}>
            🔊 {speaking === voiceBot ? 'SPEAKING…' : 'HEAR'}
          </button>
        </div>
        <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">Style shapes rate/pitch of real speech synthesis; accent packs apply when a provider voice connects — never faked.</p>
      </div>

      {/* 6+7 Mimic / speaker ID — permission + transparent only */}
      <div aria-label="Voice mimic and speaker identification permissions" className="rounded-lg border border-[#FFB020]/40 p-1.5">
        <p className="font-mono text-[10px] font-bold text-[#FFB020]">🎙 VOICE MIMIC + SPEAKER ID — PERMISSION ONLY</p>
        <label className="mt-1 flex min-h-[44px] items-center gap-2 font-mono text-[10px] leading-snug text-white">
          <input type="checkbox" className="h-5 w-5 shrink-0" checked={prefs.identity.ownerConsent}
            onChange={(e) => update({ ...prefs, identity: { ...prefs.identity, ownerConsent: e.target.checked } })} />
          I, Daniel, consent to a voice profile from MY OWN voice only
        </label>
        <label className="flex min-h-[44px] items-center gap-2 font-mono text-[10px] leading-snug text-white">
          <input type="checkbox" className="h-5 w-5 shrink-0" checked={prefs.identity.micEnabledByOwner}
            onChange={(e) => update({ ...prefs, identity: { ...prefs.identity, micEnabledByOwner: e.target.checked } })} />
          Microphone enabled by me (visibly indicated while on)
        </label>
        <p className="font-mono text-[10px] leading-snug text-[#d7f3ff]">MIMIC: {identity.mimic}</p>
        <p className="font-mono text-[10px] leading-snug text-[#d7f3ff]">SPEAKER ID: {identity.speakerId}</p>
        {VOICE_IDENTITY_RULES.map((r) => (
          <p key={r} className="font-mono text-[10px] leading-snug text-[#B8B8B8]">· {r}</p>
        ))}
      </div>

      {/* 8 Spatial conversation */}
      <div aria-label="Spatial conversation">
        <p className="font-mono text-[10px] font-bold" style={{ color: theme.accent }}>SPATIAL CONVERSATION — WHO IS WHERE</p>
        <div className="relative mt-1 h-[132px] rounded-lg border border-white/12 bg-black/40">
          {seats.map((s) => (
            <span key={s.name} title={`${s.name} — ${s.role}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
              style={{
                left: `${s.x}%`, top: `${s.y}%`,
                borderColor: speaking === s.name ? '#00B7FF' : theme.accent,
                background: speaking === s.name ? 'rgba(0,183,255,.45)' : `${theme.accent}26`,
                boxShadow: speaking === s.name ? '0 0 14px rgba(0,183,255,.8)' : undefined,
              }}>
              {s.name}
            </span>
          ))}
        </div>
        <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">Glow = actually speaking (real speech synthesis). {presenceBehaviour({ confirmedActiveAlert, complexTask: false, presenting: speaking !== null })}</p>
      </div>

      {/* 10 Reality layers */}
      <div aria-label="Reality layers">
        <p className="font-mono text-[10px] font-bold" style={{ color: theme.accent }}>REALITY LAYERS — EVERY VALUE LABELLED</p>
        {REALITY_LAYERS.map((r) => (
          <p key={r.id} className="font-mono text-[10px] leading-snug text-[#d7f3ff]">
            <span className="font-bold" style={{ color: r.color }}>{r.label}</span> — {r.examples}
          </p>
        ))}
      </div>
    </div>
  );
};

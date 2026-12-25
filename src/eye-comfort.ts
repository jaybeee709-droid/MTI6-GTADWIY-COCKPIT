/* Eye Comfort (owner Dec 25, 2026): warm soft colours, glow
 * dimmed, for his vision. Presentation only — never changes
 * data, gates, or execution; status colours (verified green,
 * caution amber, alert red) are never remapped by the CSS layer
 * in appearance.css, and amber is a text tint only, never the
 * general accent (muted teal carries that job). Modes: off /
 * auto (day colours, warmer at night, warmest late) / night /
 * day. Unknown or corrupt stored values fall back to off —
 * never guessed ON. Zero imports so tests can transform it
 * standalone and main.tsx can apply it before first paint. */
export type EyeComfortMode = 'off' | 'auto' | 'night' | 'day';
export type EyeComfortResolved = 'off' | 'night' | 'late' | 'day';
export const EYE_COMFORT_KEY = 'mti6_eye_comfort_v1';
export const EYE_COMFORT_EVENT = 'mti6:eye-comfort';
export const EYE_COMFORT_MODES: EyeComfortMode[] = ['off', 'auto', 'night', 'day'];

/** Defensive parse: plain mode string (what we save) or a
 * JSON-quoted one; anything else is off. */
export function parseEyeComfort(raw: string | null): EyeComfortMode {
  if (!raw) return 'off';
  const v = raw.trim().replace(/^"|"$/g, '');
  return (EYE_COMFORT_MODES as string[]).includes(v) ? (v as EyeComfortMode) : 'off';
}

export function loadEyeComfort(): EyeComfortMode {
  try {
    if (typeof window === 'undefined') return 'off';
    return parseEyeComfort(window.localStorage.getItem(EYE_COMFORT_KEY));
  } catch { return 'off'; }
}

export function saveEyeComfort(mode: EyeComfortMode): void {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(EYE_COMFORT_KEY, mode);
  } catch { /* storage unavailable: mode still applies this session */ }
}

/** Auto clock (local time): 22:00-06:00 late (warmest),
 * 19:00-22:00 and 06:00-07:00 night, otherwise day. Forced
 * night stays night even late — only auto earns the late tint. */
export function resolveEyeComfort(
  mode: EyeComfortMode, date: Date = new Date(),
): EyeComfortResolved {
  if (mode === 'off' || mode === 'night' || mode === 'day') return mode;
  const h = date.getHours();
  if (h >= 22 || h < 6) return 'late';
  if (h >= 19 || h < 7) return 'night';
  return 'day';
}


/* The Eye Comfort stylesheet lives here, injected once on first
 * use, instead of appearance.css: the CSS bundle sits at its
 * 16KB gzip ceiling while JS has headroom (measured Dec 25:
 * CSS 16.6/16 over with the block, JS 1673.6/1680). Rules are
 * scoped to html[data-eye-comfort], so leaving the style in
 * place while off changes nothing. */
const EYE_COMFORT_CSS = `/* ---- Eye Comfort (owner Dec 25): warm soft colours, glow
 * dimmed (eye-comfort.ts sets html[data-eye-comfort]). Vars are
 * !important to win over the inline theme vars on <html>; the
 * remaps mirror the Design layer above and win by coming last.
 * Status colours are never remapped and amber is a text tint
 * only — muted teal is the accent. Alert vars untouched. ---- */
html[data-eye-comfort] {
  --mti6-bg: #121A26 !important; --mti6-surface: #1B2738 !important;
  --mti6-surface2: #232F42 !important; --mti6-text: #FFF2D9 !important;
  --mti6-muted: #D6CBB2 !important; --mti6-accent: #5ED6C5 !important;
  --mti6-border: #3A4A63 !important; --mti6-route: #5ED6C5 !important;
  --mti6-glow: rgba(94,214,197,.18) !important; --mti6-win-glow: 0 !important;
  --mti6-star-glow: #C9A8FF !important;
  --ec-cyan: #7DD3E8; --ec-purple: #C9A8FF; --ec-amber: #FFB84D;
}
html[data-eye-comfort='late'] {
  --mti6-bg: #181410 !important; --mti6-surface: #221C15 !important;
  --mti6-surface2: #2A231B !important; --mti6-text: #FFE8C2 !important;
  --mti6-muted: #E3D3B4 !important; --mti6-border: #453A2C !important;
}
html[data-eye-comfort='day'] {
  --mti6-bg: #FFF8EC !important; --mti6-surface: #FFF1D6 !important;
  --mti6-surface2: #F7E3BC !important; --mti6-text: #1E242B !important;
  --mti6-muted: #3A332A !important; --mti6-accent: #0A544B !important;
  --mti6-border: #D9C69E !important; --mti6-route: #0A544B !important;
  --mti6-glow: rgba(10,84,75,.15) !important; --mti6-star-glow: #4B2A7A !important;
  --ec-cyan: #0B4F7A; --ec-purple: #4B2A7A; --ec-amber: #7A3E00;
}
/* Bigger, airier text — unless Big Text already set the size. */
html[data-eye-comfort]:not([data-a11y-text]) {
  font-size: calc(var(--mti6-font-scale) * 1.15) !important;
}
html[data-eye-comfort] body { line-height: 1.6; }
html[data-eye-comfort] ::selection { background: color-mix(in srgb, var(--ec-amber) 35%, transparent); }
/* Hardcoded chrome hexes follow the vars (vars carry day/night). */
html[data-eye-comfort] :is([class*='bg-[#050505]' i], [class*='bg-[#0a0a0a]' i],
  [class*='bg-[#0b0b0b]' i]) { background-color: var(--mti6-bg) !important; }
html[data-eye-comfort] :is([class*='bg-[#101010]' i], [class*='bg-[#0e1834]' i],
  [class*='bg-[#0b1226]' i]) { background-color: var(--mti6-surface) !important; }
html[data-eye-comfort] :is([class*='bg-[#151515]' i],
  [class*='bg-[#202020]' i]) { background-color: var(--mti6-surface2) !important; }
html[data-eye-comfort] [class*='text-white'] { color: var(--mti6-text) !important; }
/* Muted text, incl. the high-contrast slate lift (near-white
 * would vanish on day cream; warm floor wins here). */
html[data-eye-comfort] :is([class*='text-[#b8b8b8]' i], [class*='text-slate-'],
  [class*='text-zinc-'], [class*='text-gray-']) { color: var(--mti6-muted) !important; }
/* Electric blue / STAR violet soften; filled blue becomes a
 * faint wash, never a solid accent block (opacity variants of
 * the class would otherwise be flattened to full strength). */
html[data-eye-comfort] [class*='text-[#00b7ff]' i] { color: var(--ec-cyan) !important; }
html[data-eye-comfort] [class*='border-[#00b7ff]' i] { border-color: var(--ec-cyan) !important; }
html[data-eye-comfort] [class*='bg-[#00b7ff]' i] {
  background-color: color-mix(in srgb, var(--ec-cyan) 18%, transparent) !important; }
html[data-eye-comfort] [class*='text-[#8b5cff]' i] { color: var(--ec-purple) !important; }
html[data-eye-comfort] [class*='border-[#8b5cff]' i] { border-color: var(--ec-purple) !important; }
html[data-eye-comfort] [class*='bg-[#8b5cff]' i] {
  background-color: color-mix(in srgb, var(--ec-purple) 22%, transparent) !important; }
html[data-eye-comfort] :is([class*='border-[#2a2a3a]' i],
  [class*='border-white']) { border-color: var(--mti6-border) !important; }
/* Glow off: no text halo, particles faint, STAR orb still. */
html[data-eye-comfort] * { text-shadow: none !important; }
html[data-eye-comfort] .mti6-particles { opacity: .25; }
html[data-eye-comfort] button[aria-label='STAR Orb'] { animation: none !important; }`;
function ensureEyeComfortStyle(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById('mti6-eye-comfort-style')) return;
  const el = document.createElement('style');
  el.id = 'mti6-eye-comfort-style';
  el.textContent = EYE_COMFORT_CSS;
  document.head.appendChild(el);
}

/** Set/remove html[data-eye-comfort] and tell listeners
 * (A11yBar, Design panel, STAR Assist) the mode + resolved. */
export function applyEyeComfort(mode: EyeComfortMode = loadEyeComfort()): EyeComfortResolved {
  const resolved = resolveEyeComfort(mode);
  if (typeof document !== 'undefined') {
    const r = document.documentElement;
    if (resolved === 'off') delete r.dataset.eyeComfort;
    else { ensureEyeComfortStyle(); r.dataset.eyeComfort = resolved; }
  }
  if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EYE_COMFORT_EVENT, { detail: { mode, resolved } }));
  }
  return resolved;
}

export function setEyeComfort(mode: EyeComfortMode): EyeComfortResolved {
  saveEyeComfort(mode);
  return applyEyeComfort(mode);
}

/** One-tap toggle for the bar / STAR Assist: off <-> auto.
 * A forced night/day (set in Design) taps back to off. */
export function toggleEyeComfort(): EyeComfortMode {
  const next: EyeComfortMode = loadEyeComfort() === 'off' ? 'auto' : 'off';
  setEyeComfort(next);
  return next;
}

/** Re-check the auto clock every 5 minutes; re-apply only when
 * the resolved tint actually changed. Returns a stop function. */
export function startEyeComfortClock(): () => void {
  if (typeof window === 'undefined') return () => {};
  let last = resolveEyeComfort(loadEyeComfort());
  const id = window.setInterval(() => {
    const mode = loadEyeComfort();
    const resolved = resolveEyeComfort(mode);
    if (resolved !== last) { last = resolved; applyEyeComfort(mode); }
  }, 5 * 60 * 1000);
  return () => window.clearInterval(id);
}

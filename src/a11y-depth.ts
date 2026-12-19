/* A11y depth (2026-12-19): one global, persisted, one-tap
 * accessibility mode — big readable text, high contrast, big
 * (56px) targets — plus a shared read-to-me helper. Presentation
 * only: never changes data, ids, gates, or execution. Prefs are
 * local to this browser; unknown/corrupt stored values fall back
 * to defaults (never guessed ON). */
export interface A11yPrefs { bigText: 0 | 1 | 2; contrast: boolean; bigTargets: boolean }
export const A11Y_KEY = 'mti6_a11y_v1';
export const A11Y_DEFAULTS: A11yPrefs = { bigText: 0, contrast: false, bigTargets: false };

export function parseA11yPrefs(raw: string | null): A11yPrefs {
  if (!raw) return { ...A11Y_DEFAULTS };
  try {
    const p = JSON.parse(raw) as Partial<A11yPrefs>;
    return {
      bigText: p.bigText === 1 || p.bigText === 2 ? p.bigText : 0,
      contrast: p.contrast === true,
      bigTargets: p.bigTargets === true,
    };
  } catch { return { ...A11Y_DEFAULTS }; }
}
export function loadA11yPrefs(): A11yPrefs {
  try { return parseA11yPrefs(window.localStorage.getItem(A11Y_KEY)); }
  catch { return { ...A11Y_DEFAULTS }; }
}
export function applyA11yPrefs(p: A11yPrefs): void {
  const r = document.documentElement;
  if (p.bigText) r.dataset.a11yText = String(p.bigText); else delete r.dataset.a11yText;
  if (p.contrast) r.dataset.a11yContrast = 'on'; else delete r.dataset.a11yContrast;
  if (p.bigTargets) r.dataset.a11yTargets = 'big'; else delete r.dataset.a11yTargets;
  try { window.localStorage.setItem(A11Y_KEY, JSON.stringify(p)); } catch { /* storage unavailable: mode still applies this session */ }
}

/* Split spoken text into sentence-sized chunks: several engines
 * silently truncate one very long utterance. Pure + testable. */
export function chunkForSpeech(text: string, max = 220): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const parts = clean.match(/[^.!?]+[.!?]+|\S[^.!?]*$/g) ?? [clean];
  const out: string[] = [];
  for (const part of parts) {
    let s = part.trim();
    while (s.length > max) {
      const cut = s.lastIndexOf(' ', max);
      out.push(s.slice(0, cut > 40 ? cut : max).trim());
      s = s.slice(cut > 40 ? cut + 1 : max).trim();
    }
    if (s) out.push(s);
  }
  return out.filter(Boolean);
}

export const canSpeak = (): boolean =>
  typeof window !== 'undefined' && 'speechSynthesis' in window &&
  typeof SpeechSynthesisUtterance !== 'undefined';

/** Read text aloud; returns chunk count, 0 = nothing/unavailable. */
export function speakText(text: string, onDone?: () => void): number {
  if (!canSpeak()) return 0;
  const chunks = chunkForSpeech(text);
  if (!chunks.length) return 0;
  window.speechSynthesis.cancel();
  chunks.forEach((c, i) => {
    const u = new SpeechSynthesisUtterance(c);
    u.rate = 0.95;
    if (i === chunks.length - 1 && onDone) { u.onend = onDone; u.onerror = onDone; }
    window.speechSynthesis.speak(u);
  });
  return chunks.length;
}
export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}
/** Visible text of the main world viewport only (not nav/orb). */
export function mainReadableText(): string {
  const el = document.getElementById('mti6-main') ?? document.querySelector('main') ?? document.body;
  return el ? (el as HTMLElement).innerText ?? el.textContent ?? '' : '';
}

/* One reusable mic listener (owner Dec 26, 2026).
 * Extracted need: recognition was inline in StarAssistOverlay,
 * TalkingBotsPanel and MessengerPanel, each single-shot with no
 * interim transcript. This helper is the one home: interim words
 * while Daniel speaks, final transcript, honest error states.
 * Mic opens ONLY from Daniel's tap / his auto-listen switch with
 * permission granted — never by itself, never faked. */

export type ListenError = 'UNSUPPORTED' | 'DENIED' | 'NO_SPEECH' | 'ERROR';
export interface ListenHandle { stop: () => void }

interface RecogResult { isFinal: boolean; 0: { transcript: string } }
interface RecogEvent { resultIndex: number; results: ArrayLike<RecogResult> }
interface Recog {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: RecogEvent) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void; stop: () => void;
}

export const listenSupported = (): boolean => {
  try {
    const w = window as unknown as Record<string, unknown>;
    return typeof (w.SpeechRecognition ?? w.webkitSpeechRecognition) === 'function';
  } catch { return false; }
};

export function listenOnce(opts: {
  onInterim?: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (e: ListenError) => void;
  lang?: string;
}): ListenHandle | null {
  const w = window as unknown as Record<string, unknown>;
  const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as (new () => Recog) | undefined;
  if (!Ctor) { opts.onError('UNSUPPORTED'); return null; }
  const r = new Ctor();
  r.lang = opts.lang ?? 'en-US';
  r.interimResults = true;
  r.continuous = false;
  let done = false;
  r.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i];
      if (res.isFinal) {
        if (!done) { done = true; opts.onFinal(res[0].transcript.trim()); }
      } else interim += res[0].transcript;
    }
    if (interim && opts.onInterim) opts.onInterim(interim.trim());
  };
  r.onerror = (e) => {
    if (done) return; done = true;
    opts.onError(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'DENIED'
      : e.error === 'no-speech' ? 'NO_SPEECH' : 'ERROR');
  };
  r.onend = () => { if (!done) { done = true; opts.onError('NO_SPEECH'); } };
  try { r.start(); } catch { opts.onError('ERROR'); return null; }
  return { stop: () => { try { r.stop(); } catch { /* already stopped */ } } };
}

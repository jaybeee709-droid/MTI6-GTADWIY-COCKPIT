/* STAR Assist overlay: vision-first, honest voice, no camera. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const js = transformSync(read('src/star-assist.ts'), { loader: 'ts', format: 'esm' }).code;
const m = await import(`data:text/javascript,${encodeURIComponent(js)}`);
check('greeting + CAN_EXECUTE false + validates',
  m.STAR_ASSIST_GREETING === 'How can I assist you?' &&
  m.STAR_ASSIST_CAN_EXECUTE === false && m.validateStarAssist().length === 0);
check('seven unique one-tap actions incl talk/type/read/eye-comfort/close',
  m.STAR_ASSIST_ACTIONS.length === 7 &&
  ['talk','type','read','big-text','contrast','eye-comfort','close'].every((id) =>
    m.STAR_ASSIST_ACTIONS.some((a) => a.id === id && a.label && a.hint)));
check('voice support honest detection',
  m.voiceInputSupported({ SpeechRecognition: function () {} }) === true &&
  m.voiceInputSupported({ webkitSpeechRecognition: function () {} }) === true &&
  m.voiceInputSupported({}) === false && m.voiceInputSupported(null) === false &&
  m.VOICE_UNAVAILABLE.includes('not available'));
const ui = read('src/StarAssistOverlay.tsx');
check('UI: dialog modal, labelled, live status, Esc + focus trap',
  ui.includes('role="dialog"') && ui.includes('aria-modal="true"') &&
  ui.includes('aria-labelledby="mti6-star-assist-title"') &&
  ui.includes('aria-live="polite"') && ui.includes("e.key === 'Escape'") &&
  ui.includes("e.key !== 'Tab'"));
check('UI: huge text/buttons, high contrast, focus ring',
  ui.includes('minHeight: 72') && ui.includes('fontSize: 24') &&
  ui.includes('clamp(32px, 8vw, 48px)') && ui.includes("border: '3px solid #00B7FF'") &&
  ui.includes('outline: 4px solid #FFD60A'));
check('UI: zoom animation + reduced motion respected',
  ui.includes('mti6-star-zoom') && ui.includes('prefers-reduced-motion: reduce') &&
  ui.includes("matchMedia?.('(prefers-reduced-motion: reduce)')"));
check('UI: read-aloud + voice with honest fallback',
  ui.includes('speakText') && ui.includes('stopSpeaking') &&
  ui.includes('voiceInputSupported(window)') && ui.includes('VOICE_UNAVAILABLE'));
check('UI: eye-comfort toggle wired, aria-pressed, spoken note',
  ui.includes("id === 'eye-comfort'") && ui.includes('setEyeComfort') &&
  ui.includes("eyeMode !== 'off'") && ui.includes('Eye Comfort on'));
check('UI: no camera, no credentials, no fetch',
  !/getUserMedia|type="password"|fetch\(|iframe/i.test(ui) &&
  ui.includes('CAMERA_NOTE'));
const core = read('src/app-core.tsx');
check('shell: big STAR Assist launcher + lazy overlay',
  core.includes('★ STAR Assist') && core.includes('min-h-[64px]') &&
  core.includes("import('./StarAssistOverlay')") &&
  core.includes('aria-haspopup="dialog"'));
console.log(`\nstar-assist: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

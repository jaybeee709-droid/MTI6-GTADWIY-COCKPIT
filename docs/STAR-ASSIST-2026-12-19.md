# STAR Assist — vision-first full-screen overlay (2026-12-19)

Owner: "make the part where STAR assist is set up right, vision and all."

- Big **★ STAR Assist** button (64px) in the pinned strip, one tap from any screen.
- Full-screen overlay: background fades, STAR portrait zooms in
  (`prefers-reduced-motion` disables the animation), huge
  "How can I assist you?" (32–48px), spoken aloud on open where
  `speechSynthesis` exists.
- Six 72px one-tap actions, 24px text, high contrast
  (black/white/#00B7FF, 3px borders, yellow focus ring):
  Talk to STAR, Type to STAR, Read screen to me, Bigger text,
  High contrast, Close. A11y prefs persist via `a11y-depth.ts`.
- Voice input only where the browser provides
  `SpeechRecognition`/`webkitSpeechRecognition`; otherwise an
  honest "not available in this browser" note and the big typing
  box opens. Never pretends to listen.
- Keyboard/screen-reader complete: `role=dialog`, `aria-modal`,
  labelled title, polite live status, Esc closes, Tab trapped,
  focus returns to the launcher.
- **No camera** (deferred gate, stated in UI), no credentials,
  no fetch, `CAN_EXECUTE=false` — STAR prepares/answers, owner decides.
- Lazy chunk; screens stay 25 (shell surface, no new screen).
  Coordinates with the extensions/STAR-search lane: this overlay
  is the assist surface; search/news pinning lives there.

Test: `node scripts/star-assist-test.mjs` (9 checks).

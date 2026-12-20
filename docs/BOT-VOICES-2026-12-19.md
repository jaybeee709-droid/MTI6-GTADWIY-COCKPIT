# Bot Voices — 2026-12-19 (owner: "A voice")

Every bot speaks through the browser's own `speechSynthesis`.
No external TTS, no API keys, no audio leaves the device.

- **STAR**: deep regular voice (pitch 0.55, rate 0.92).
  "STAR read to me" in the Accessibility bar reads the screen
  in STAR's voice.
- **12 Tribes**: distinct pitch/rate each (MANASSEH canonical;
  DAN is not a voice identity).
- **7 Angels**: robot register — clipped rate, extreme pitch.
  Browsers cannot truly vocode; we never claim they do.
- **Picker/test**: Accessibility → **Bot voices** (one tap,
  56px buttons): hear any bot, pick the system voice per
  group (STAR/Tribes/Angels, persisted `mti6_voice_v1`,
  corrupt → automatic), Stop voice.
- **Honest fallback**: no speech engine → the panel says
  "Voice is not available in this browser. Try Chrome or
  Edge." Nothing pretends a bot spoke. Voice list loading
  async is stated; test buttons use the browser default.

Code: `src/voice-profiles.ts` (profiles/picks/`speakAs`),
`src/VoicePanel.tsx` (lazy), wired in `src/A11yBar.tsx`.
Test: `scripts/voice-profiles-test.mjs` 11/11. Sweep **524**
runner-discovered suites (discovered, not passed). Screens
stay 25. `CAN_EXECUTE=false` unchanged; presentation only.

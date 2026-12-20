# Regional Voice & Universal Inspection Engine — Dec 20, 2026

Owner spec built into Free Roam depth (`RegionalVoiceInspectionPanel`, screens stay 25, inline styles only — CSS ceiling 16/16 zero headroom).

## Built
- **Regional voice libraries (10):** NYC, Bronx, Brooklyn, Southern US, Texas, California, Louisiana, UK, Caribbean, Latin America — optional fictional-NPC presets, researched-respectfully language, no stereotypes, every NPC keeps a unique voice identity (13 characteristics). Regional = real device voice whose `lang` matches (`langPrefix` per library, `regionalVoiceTruth`) + pitch/rate shaping via extended `speakAs(botId, text, onDone?, regional?)` (backward compatible); no matching device voice = NO_DATA + named fallback, accent never faked.
- **Voice gauges (10):** Town Settings → People → Voices & Conversations sliders with AUTO REGIONAL / CUSTOM VOICES / PREVIEW / RESET; gauges shape fictional NPC conversation only.
- **Interaction buttons (7):** INFO / TALK / LISTEN / STAR / INTERACT / MAP / CUSTOMIZE, owner-configurable which appear.
- **Universal inspection:** 8 fictional entities across person/vehicle/building/other; circular satellite GPS markers tap-to-inspect; game (SIMULATED) and real-world sections separate, real fields NO_DATA/UNKNOWN/NOT_CONNECTED until a verified source; real passersby never get invented profiles, real vehicle owners never identified, click-only, no tracking people.
- **Resizable windows:** multiple open at once; minimize (purple bar, green restore dot), maximize, resize S/M/L, drag header, pin, close, expand/collapse sections, scroll, copy, Ask STAR, related entities, favorites. Persisted `mti6_regional_voice_inspection_v1`.
- **STAR explain:** command box parses building/character/vehicle/animal/voice-settings requests, opens the window, speaks + logs explanation from labelled data only.
- **Audio layers:** Basic device voices (Web Speech API) available where supported; Advanced licensed regional libraries and Premium neural voices NOT_CONNECTED; microphone owner-controlled; every voice authorized.
- **Modules:** LW-9 Regional Voice, LW-10 Language Library, LW-11 NPC Dialogue, LW-12 Entity Selector, LW-13 Resizable Profiles, LW-14 STAR Inspection, LW-15 Geographic Voice Assignment, LW-16 Interaction Buttons.

## Honesty
`CAN_EXECUTE=false`; NO_DATA never $0/zero; red not used (verified alerts only); sweep 551 → **552** (+1 suite `regional-voice-inspection-test.mjs`); 360px rendered preview check owed after push.

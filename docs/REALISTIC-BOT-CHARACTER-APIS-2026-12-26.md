# Realistic Bot Character APIs — research 2026-12-26

Owner ask: "what apis we need for the look of the bots character look realistic".
Registry code: `src/avatar-realistic-apis.ts` (no calls, no key values, guard refuses
inference/credits/STAR routing). Test: `scripts/avatar-realistic-apis-test.mjs`.

## Short answer for Daniel

Realistic bots need **4 layers**, and the best route is mostly **free and local**,
not a paid API:

1. **The model** — one real 3D character file (GLB) per bot, with face blendshapes.
   Mint free via Avaturn embed / MetaPerson first avatar, then we own the file.
2. **The stage** — TalkingHead (free, MIT) renders that model in the app with
   Three.js: blink, gaze, idle, gestures, lip-sync. No key, no per-minute cost.
3. **The voice** — HeadTTS speaks locally free with lip-sync timing; optional
   cloud voice upgrade (ElevenLabs/Deepgram/Cartesia free tiers).
4. **Optional photoreal live face** — Simli/Tavus/Anam stream a real-human-looking
   face for Live Digital mode. Small free minutes, then metered. Never always-on.

**Warning: Ready Player Me is dead.** Netflix bought it Dec 2025 and shut the
creator/APIs down 2026-01-31. Old tutorials still recommend it — do not sign up,
do not build on it. Avaturn/MetaPerson are the living replacements.

## Ranked list (free-first; card/phone/paid skipped)

| # | Provider | Layer | Free tier | Card? | State |
|---|----------|-------|-----------|-------|-------|
| 1 | TalkingHead+HeadTTS+HeadAudio | local runtime | Free forever, MIT | n/a | NOT_INSTALLED |
| 2 | @pixiv/three-vrm | local runtime | Free forever, MIT | n/a | NOT_INSTALLED |
| 3 | Simli | live photoreal face | 50 min/mo free, templates | No | NOT_CONNECTED |
| 4 | Tavus | live photoreal face | 20 min/mo free, stock faces, API | No | NOT_CONNECTED |
| 5 | Anam | live photoreal face | 30 min/mo free, watermark, non-commercial | No | NOT_CONNECTED |
| 6 | ElevenLabs | voice | 10k credits/mo, non-commercial | No | NOT_CONNECTED |
| 7 | Deepgram Aura | voice | $200 credit, no expiry, commercial OK | No | NOT_CONNECTED |
| 8 | Cartesia | voice | 20k credits/mo, non-commercial | No | NOT_CONNECTED |
| 9 | Avaturn | selfie→3D model | Free embed, no cap stated; API $800/mo SKIP | Verify | NOT_CONNECTED |
| 10 | MetaPerson | selfie→3D model | First avatar free; Pro $800/mo SKIP | Verify | NOT_CONNECTED |
| 11 | Mixamo | rig + animation | Free with Adobe ID, commercial OK | No | NOT_CONNECTED (no key) |
| 12 | VRoid Studio | 3D model (anime, not realistic) | Free desktop | n/a | NOT_INSTALLED, defer |
| 13 | D-ID | talking video | 14-day trial, watermark, personal | No (web) | NOT_CONNECTED, defer trial |
| 14 | HeyGen LiveAvatar | live face | 10 credits/mo, watermark; paid $99/mo | Verify | NOT_CONNECTED |
| 15 | Hedra | talking video | No free plan; prepaid wallet | Yes | SKIP paid |
| 16 | Azure Speech | voice+visemes | F0 500k chars/mo, commercial OK | **Yes+phone** | SKIP card trap |
| 17 | NVIDIA ACE/Audio2Face | lip-sync | Key free, cloud credits paid, GPU-heavy | Verify | SKIP paid/heavy |
| 18 | MetaHuman | photoreal model | Free <$1M revenue, Unreal desktop | n/a | SKIP heavy for phone web |
| 19 | Character Creator 5 | model | $299 / $29-mo, Windows | Yes | SKIP paid |
| 20 | Ready Player Me | model | — | — | **DEAD 2026-01-31** |

Env var names (Netlify, values never in chat/code): `MTI6_SIMLI_API_KEY`,
`MTI6_TAVUS_API_KEY`, `MTI6_ANAM_API_KEY`, `MTI6_ELEVENLABS_API_KEY`,
`MTI6_DEEPGRAM_API_KEY`, `MTI6_CARTESIA_API_KEY`, `MTI6_AVATURN_API_KEY`,
`MTI6_METAPERSON_API_KEY`, `MTI6_DID_API_KEY`, `MTI6_HEYGEN_API_KEY`,
`MTI6_HEDRA_API_KEY`, `MTI6_AZURE_SPEECH_API_KEY`, `MTI6_NVIDIA_API_KEY` (existing seam).

## Exact signup order for parent browser (email-only-or-skip)

Under jaybeee709@gmail.com, free accounts only. **Abort that one signup and move
to the next the moment a card, bank, ID, or phone-verification step appears.**
Store any key straight into Netlify under the env name above; key value never
in chat/reports. KEY_STORED ≠ connected; do not run inference/sessions.

1. Simli — 50 free min/mo face layer
2. Tavus — 20 free min/mo + API key
3. Anam — 30 free min/mo (non-commercial, watermark)
4. ElevenLabs — 10k credits/mo voice (non-commercial free)
5. Deepgram — $200 no-card credit voice
6. Cartesia — 20k credits/mo voice (non-commercial free)
7. Avaturn — free embed account only; if API/$800 upsell blocks, skip
8. MetaPerson — first free avatar only; skip Pro
9. Mixamo — Adobe ID for animation downloads; skip if phone demanded
10. D-ID — **only when a same-day test is ready** (14-day trial clock, watermark)
11. HeyGen LiveAvatar — only if email-only with no card; abort otherwise

Do NOT sign up: Hedra, Azure, NVIDIA ACE (new account), Character Creator,
Ready Player Me (dead).

## Phone / latency honesty

- Local GLB + TalkingHead: zero network, zero per-minute cost; cost is phone GPU.
  Target one character at a time, GLB decimated 1–3 MB, graphics AUTO gate.
  Galaxy A14 performance UNMEASURED until built and tested on device.
- Cloud live faces (Simli/Tavus/Anam/HeyGen): WebRTC video, light on phone GPU,
  but metered minutes + mobile data; vendor latency claims UNMEASURED by us.
- Async video (D-ID/Hedra): render takes ~a minute+, playback trivial.
- Current app truth unchanged: 3D mode is styled depth, Hologram in-page only,
  Live Digital uses speechSynthesis. This registry changes no screen by itself.

## Licence notes

- TalkingHead/HeadAudio/three-vrm MIT; Kokoro Apache-2.0. Sample avatar models
  have separate terms (some non-commercial) — ship only models we have rights to.
- Mixamo: royalty-free in projects; no raw-file redistribution, no ML training.
- ElevenLabs/Cartesia/Anam free tiers non-commercial — evaluation/private use;
  commercial ship needs paid tier + Daniel's specific yes for spend.
- Avaturn/MetaPerson exported-model licence terms must be read at signup before
  shipping a minted character.

## Sources (checked 2026-12-26)

- Ready Player Me shutdown: https://toolradar.com/tools/ready-player-me ·
  https://www.getbobble.com/ready-player-me-alternatives ·
  https://avatarsdk.com/blog/2026/08/31/avatar-platforms-2026-whos-alive-whos-gone/
- Avaturn/MetaPerson pricing: https://useaiforx.com/tool/avaturn/ ·
  https://www.thegeeksclub.com/platforms/metaperson-creator/pricing/ ·
  https://www.banuba.com/blog/best-avatar-sdks-real-time-apps
- Live avatar pricing/free tiers: https://spatialreal.ai/blog/ai-avatar-api-pricing ·
  https://www.perxona.ai/blog/2026-pricing-guide-to-interactive-avatars-from-perxona ·
  https://realtimeavatar.ai/blog/free-avatar-api-minutes-test-mode-spend-limits ·
  https://aitoprating.com/tools/tavus/ · https://cataleosoftware.com/ai-avatars/d-id-vs-simli/
- D-ID/HeyGen: https://shortstack.tools/tools/d-id/ ·
  https://talking-avatar.dev/alternatives/9-best-heygen-interactive-avatar-alternatives-2026
- Hedra: https://magichour.ai/blog/hedra-pricing · https://honeyvid.ai/learn/hedra-ai-pricing/
- Voice free tiers/card traps: https://freevpslab.com/posts/free-text-to-speech-api-tiers-2026/ ·
  https://freellmapihub.com/collections/renewing-free-tier
- Local open source: https://github.com/met4citizen/TalkingHead ·
  https://github.com/met4citizen/HeadTTS · https://talking-avatar.dev/compare/talkinghead
- Mixamo/VRoid/MetaHuman/CC5: https://community.adobe.com/mixamo-694 ·
  https://www.meshy.ai/blog/3d-character-creator ·
  https://everyany.one/ai-avatar-tools/reallusion-character-creator/
- NVIDIA Audio2Face credits: https://forums.developer.nvidia.com/t/clarification-about-audio2face-api-key-production-use-licensing/361686

Prices/free tiers change often; re-verify on each vendor page at signup time.
Hosted CI: UNMEASURED for this lane (local commit only, parent integrates/pushes).

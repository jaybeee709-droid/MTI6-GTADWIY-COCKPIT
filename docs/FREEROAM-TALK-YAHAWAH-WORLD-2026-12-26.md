# Free-Roam talk + Yahawah's World — 2026-12-26

Owner direction (Daniel, Dec 26): walk up to a person, a toggle
comes up; hit voice/mic and talk, or the message icon and type.
In messaging mode the mic voice-types so he can text and chat.
He can also just talk without picking voice first — it listens,
he says "hi", the person responds, natural conversation with
facial/body movement. STAR button hit = just talk, STAR responds.
Free-Roam is the same mode on the whole platform, including the
game — now called **Yahawah's World**, not GTADWIY. Storyline:
not doing missions = Free-Roam; mission completed = straight
into Free-Roam.

## What landed

- `src/freeroam-talk.ts` — canonical logic: game name, simulated
  bot-worker people with game distances, approach toggle state
  machine (walk into 6m → toggle pops; walk away/walk-by closes),
  voice vs text mode, mic role (TALK vs VOICE_TYPE in messaging),
  auto-listen gate, on-device natural conversation brain by
  intent with emotion + gesture, storyline missions →
  Free-Roam, shared platform mode record.
- `src/listen-once.ts` — one reusable mic listener (interim words
  while speaking, final transcript, DENIED/UNSUPPORTED/NO_SPEECH
  honest). Recognition was inline in three panels before.
- `src/worlds/FreeRoamTalkPanel.tsx` — mounted in Free-Roam:
  ★ TALK TO STAR button, storyline/Free-Roam mode card, people
  near you with CLOSER/FARTHER walking, approach toggle
  (🎤 VOICE / 💬 MESSAGE / 🚶 WALK BY), auto-listen switch,
  message box with 🎤 voice-typing mic + SEND, conversation
  bubbles. Figure mouth/body move while the device voice is
  really speaking (`speakAs` per-bot voice).
- STAR orb: 🎙 Talk mini-orb and a 🎤 button in STAR chat now
  really listen, send what Daniel said to STAR, and speak STAR's
  reply out loud. Before, Talk sent a canned text prompt.
- Rename visible surfaces: game screen title/header, nav label
  and description, Globe cards/tabs, map edge/view bars,
  Free-Roam toggle, district/building labels (Yahawah's World
  Plaza), master/combat/town/voice panel headings, screen
  settings, live-connection and registry labels, game-credit
  wording, and Story Time now say Yahawah's World. The single
  name source is `YAHAWAH_NAME` in `src/yahawah-entry.ts`.
  Route id `gtadwiy`, storage keys, canonical IDs, filenames,
  repo name, and platform branding (logo/topbar/manifest)
  unchanged — platform rename is Daniel's separate decision.
- Story Time surfaced: `src/worlds/StoryTimePanel.tsx` in the
  game menu (📖 STORY TIME) runs the existing 8 chapters × 3
  objectives. Completing a chapter's last objective is a mission
  completion → straight into Free-Roam with progress saved and
  the shared platform mode set to FREE_ROAM; earlier objectives
  stay in the storyline. The older Ultra-HD Earth Story Time
  controls use the same transition. Leaving anytime also lands
  in Free-Roam.

## Honest limits

- People are Daniel's **simulated bot workers** spawned in —
  labelled SIMULATED, never real people.
- Replies are the on-device conversation brain. Live AI provider
  chat for NPCs is NOT_CONNECTED until Daniel authorizes
  inference; STAR chat keeps its existing gateway/demo states.
- Auto-listen needs Daniel's mic permission granted once and the
  switch ON, and only inside talk range. The browser cannot
  listen with no permission; DENIED/UNSUPPORTED say so plainly
  and messaging still works.
- Face/body movement is the existing figure system (mouth, bob,
  arm, wave/walk gestures) driven by real speaking state — not
  photoreal lip-sync.
- Walking closer/farther is game distance buttons until the 3D
  scene drives proximity; Galaxy rendered/mic proof UNMEASURED.

## Next

- Drive proximity from the Cesium/Free-Roam scene position.
- NPC replies through an authorized provider when Daniel says so.
- Dated preview + Galaxy mic/voice proof.

# Design Settings + STAR App — Dec 19, 2026 evening

Owner: "I can always go in settings anywhere in the app and can change
everything color … choose any colors for anything thats out or on my
platform … design it from the screens to the bots. I hope u build a app
just like yours in my platform in the perfect section."

## Design Settings (🎨 Design in the pinned strip + Settings → Design)
- Reachable anywhere: permanent pinned-strip button on every screen,
  plus first tab in Settings. Screens stay 25 — shell panel, no new screen.
- 32 colour slots in 3 groups — Screens (background, panels, raised
  panels, top bar, pinned strip, accent, text, muted, headings, links,
  borders, buttons, button text, inputs), Bots (Tribe robes, robe trim,
  jewelry, gems, hair, beards, skin, eyes, weapon metal, Angel robot
  metal, Angel glow, worker bots, STAR robe, STAR glow), STAR App
  (background, STAR messages, your messages, accent).
- Overrides-only model (`src/design-settings.ts`, key
  `mti6_design_settings_v1`, hex-validated): an untouched slot keeps the
  platform colour — the 12 Black skin shades and brown eyes stay until
  the owner picks otherwise. Reset per slot or Reset everything.
- 8 one-tap whole-platform presets (Royal Gold, Electric Blue, Purple
  STAR, Emerald, Crimson Court, Sunset, Ice, Midnight Mono); every
  colour stays individually changeable after a preset.
- Live in-session: CSS variables on `:root` + a chrome-recolor layer in
  `appearance.css` mapping the common screen hex classes to the vars, so
  all 25 screens repaint. Bot figures read `--mti6-bot-*` vars with the
  ruled identity colour as fallback. Applied before first paint in
  `main.tsx`, re-applied after any Appearance Studio change.
- Colour law held: verified green / caution amber / alert red / STAR
  violet / value gold are not design slots and are never remapped.

## Bot Lab (inside Design Settings)
Choose one bot (STAR, any of 12 Tribes, 7 Angels, worker), live preview
of the real figure, change head to toe: skin, eyes, hair style+colour,
beard style+colour, glasses (round/square/shades/gold) + colour,
earrings, necklace, crown, robe, trim, jewelry, gems, weapon
(sword/axe/spear/bow/staff/shield/none); Angels metal+glow, worker body.
5 built-in presets + owner-saved named presets (apply to any bot,
delete), reset per bot, copy look to all 12 Tribes. Per-bot overrides
(`mti6_bot_lab_v1`, validated) beat platform-wide Design colours;
untouched bots keep ruled identity. Figures read the lab at render, so
the look follows the bot everywhere.

## STAR App (★ STAR App in the pinned strip + Settings → STAR App)
- Assistant app inside MTI6: chat sessions (new / switch / delete,
  saved on this device, `mti6_assistant_sessions_v1`, capped +
  validated), big 64px composer, quick actions (Design, paper race,
  bots, earning, help), voice input where the browser supports it,
  STAR speaks replies toggle + hear-it per reply (deep STAR voice).
- Replies: real STAR gateway (`starChat`) when a provider is
  configured; otherwise STAR's local brain, labelled LOCAL BRAIN —
  never faked. Header states brain status honestly.
- Prepare-only: CAN_EXECUTE=false, no accounts/credentials/money from
  chat; copy warns never to type passwords/seeds/cards.
- Note: STAR App sessions are their own thread store; the STAR orb
  quick-chat thread is separate today (same STAR brain path).

## Verification
See lane report: design-assistant test, tsc, build, route smoke 89,
bundle budget. 360px rendered check owed on preview after push.

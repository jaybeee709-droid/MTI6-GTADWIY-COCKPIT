# Golden Crowns with Jewels — Dec 19, 2026

Owner: "The Tribes and everybody wear golden crowns with jewel in them."

- One shared `GoldenCrown` SVG (gold spikes + band, jewels in each bot's own gem colour, white sparkle) in `src/worlds/BotEmbodiment.tsx`.
- Everybody wears one by default: STAR, all 12 Tribes (braids or afro — crown sits over the afro), all 7 robot Angels (under the halo-tech ring), and the worker.
- `crownOn()` in `src/bot-lab.ts`: `look.crown ?? true` — only an explicit Bot Lab OFF (or an applied preset with `crown: false`, e.g. Warrior/Scholar) removes it.
- Bot Lab (`src/BotLabPanel.tsx`): "👑 Golden crown with jewels" toggle now shows for every bot kind (was STAR/Tribe only, and read OFF while a crown showed); crown gold + jewel colours editable for Angels/worker too.
- Fixes: afro no longer double-draws a crown band or ignores crown OFF; STAR's crown now honours the toggle; Tribe crown is no longer preset-dependent or jewelry-coloured band only.
- Aria labels name the golden crown with jewels when worn. Presentation only — no role/permission/claim change. Screens stay 25.

## Angels — sleek humanoid robot (owner, same evening)

- Sleek humanoid robot body: tapered torso, pelvis, segmented arms with **hands** (palms + fingers), legs with knee joints and boot **feet**.
- **Dark glass face shield**: glossy black shield over the face with reflection streaks; **glowing eyes** behind the glass; nose sensor + mouth light that opens while speaking.
- Glowing **center chest core** in a ring (owner correction: center chest, not face); segmented blade wings; halo-tech ring; **golden crown with jewels** on top (Bot Lab toggle, default ON).
- Per-Angel glow colours unchanged (RAPHAEL teal). Aria labels + gallery text updated.

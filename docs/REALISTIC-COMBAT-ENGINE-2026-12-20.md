# GTADWIY Realistic Combat & Cinematic Action Engine — Dec 20, 2026

Owner direction: gritty, realistic-looking cinematic action; supernatural powers removed.
Built as game simulation inside Free Roam depth (`src/realistic-combat.ts` +
`src/worlds/RealisticCombatPanel.tsx`), 56px one-tap, inline styles (CSS ceiling), screens stay 25.

- **Removed:** energy/elemental/dimensional/magic/transformation/teleportation → impact, timing,
  animation, sound, camera, environment, stance/gear, physical movement. Meters 5, grounded statuses 8.
- **Styles 9:** Boxing, Kickboxing, Muay Thai, Wrestling, Judo, Brazilian Jiu-Jitsu, Street Fighting,
  Military-Inspired, MMA. Mechanics 12 (light/heavy/charged, block, dodge, counter, grapple, reversal,
  stagger, knockdown, stun recovery, contextual finish). STAR + 12 Tribes equip any style.
- **Dazed finish prompt:** OPPONENT STATUS: DAZED → FINISH AVAILABLE; 6 finish types
  (quick/heavy/grappling/environmental/equipped-item/signature) on Xbox/PS/keyboard/touch;
  varies by 6 factors (style, character, equipment, environment, position, unlocks);
  library 13 × 6 = 78 non-graphic cinematic sequences, rotation avoids repeats; let-recover option.
- **Fictional equipment 6 categories + in-game shops 4**, game coins only, invented names, no real brands;
  shop fields 9. Real-world weapon purchasing/sourcing/acquisition NOT offered, linked, or automated.
  Missing price = NO_DATA, never $0.
- **Combos:** 5 presets (Aggressive/Technical/Power/Speed/Balanced) + custom creator (7 steps, 2–8 moves, validate/preview).
- **Voice:** 9 dialogue categories, 8 per-character settings, profanity filter default ON, sample lines.
- **Bot controls 8:** style, aggression, teamwork, specials, finishes, dialogue, formation, equipment
  (fictional game NPC behaviour only).
- **Buttons 12 assignable** across Xbox/PlayStation/keyboard/touch with remap + restore defaults,
  persisted `mti6_realistic_combat_v1` (device only).
- **Satellite minimap:** large circular top-right preview, 9 layers (player, companion bots, fictional
  shops, missions, vehicles, roads, buildings, POI, optional authorized phone GPS off by default);
  game layer separate from physical GPS; no tracking people; missing GPS = NO_DATA/NOT_CONNECTED, never 0,0.

Honesty: GAME SIMULATION only, CAN_EXECUTE=false, no operational/financial authority.
Sweep 551 runner-discovered suites (this + living-town suite added); discovered is not passed.
360px rendered check owed on preview after push.

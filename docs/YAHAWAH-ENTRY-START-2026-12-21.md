# Yahawah Entry + MTI6 Start Menu + Army Base (2026-12-21)

Owner directive, cleaned copy-paste:

```text
MTI6 START MENU (after sign-in): 6 live-pic tiles (major cities,
gated suburbs, mountain/waterfront/farmland houses, islands,
countries). Each tile changes every 15 seconds, staggered so they
never all change at the same time; the clip inside replays every
6 seconds. Place name on each tile (NY, Manhattan / TX, Dallas).
STAR/bot can show one place in all squares. MTI6 logo top-center.
START enters. PIN is OPTIONAL (owner ruling Dec 21, 2026,
accessibility): a huge ENTER WITHOUT PIN button on the start menu
and PIN screens bypasses it in one tap and remembers the choice on
that device, so START goes straight in after that. Owner lock
(Google + app password) stays the authority. PIN setup/change stay
available as smaller buttons; admin PIN required to change PINs.
PINs set in-app only, never in chat or code.

YAHAWAH'S WORLD game menu: same 6 live-pic tiles. Title top-center
in blue graffiti: YAHAWAH'S WORLD. Under it, smaller red script:
Hell and Heaven on Earth.

ARMY BASE (Free Roam / Yahawah's World): go to a base, get anything
A-Z — vehicles, aircraft, boats, gear, spaceships, custom-made
creations — spawn anywhere in the game. GAME_ONLY, fictional.
```

Built: `src/yahawah-entry.ts` (tiles/timing/army/PIN logic),
`src/StartMenu.tsx` (start menu + LiveTiles), wired in app-core
after owner lock, Yahawah panel in UltraHdEarthPanel.
Honest limits: tiles are NO_DATA owner/licensed media slots (no
scraped/live claim until real feeds fill them); PIN hash is local
convenience gate after sign-in, owner lock remains the authority;
army spawn is game-state only, no 3D models yet.

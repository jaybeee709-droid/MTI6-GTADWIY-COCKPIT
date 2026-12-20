# Landmark Windows — Dec 19, 2026 (owner spec)

- 📍 Landmarks strip: a little toggle button on each landmark,
  joined to the existing model (`ALL_LANDMARKS` in
  `src/world-landmarks-feeds.ts`): 19 NYC landmarks with 25
  credited real photos (`src/real-photo-pack.ts`, attribution +
  license + source link rendered with every image) + 6 world
  GAP landmarks (Eiffel, Big Ben, Taj Mahal, Sydney Opera,
  Great Wall, Giza) honestly pictureless. Screens stay 25.
- Click a toggle → resizable info screen: main photo top half
  with photo selector, information bottom half (place info,
  money/invest signal NO_DATA, people/cars/things description
  only when clicked — clothing colours only, NO_DATA),
  📹 video-camera toggle: present live feeds (6 public feed
  entries, freshness UNMEASURED until a real fetch, NYCDOT
  BLOCKED_AGREEMENT not ingested) vs past videos (archive
  NOT_CONNECTED + named feed GAPs), scrollable selector.
- No identification, no tracking people, ever. `CAN_EXECUTE=false`.
- Every resizable screen: drag right/bottom edges or corner to
  size, ▢ square toggle full/medium, — line toggle minimizes
  to a thin purple (`#8B5CFF`) bar glued to the bottom of every
  screen; each minimized screen shows a green (`#32D74B`)
  bubble dot + name — tap it and the screen pops back up.
  State persists localStorage `mti6-landmark-windows-v1`
  (IndexedDB stays v3).
- A11y: 56px one-tap buttons, aria-pressed/labels, dialog roles.
- Files: `src/landmark-windows.ts`, `src/LandmarkWindows.tsx`
  (lazy chunk), mount in `src/app-core.tsx`,
  `scripts/landmark-windows-test.mjs`.

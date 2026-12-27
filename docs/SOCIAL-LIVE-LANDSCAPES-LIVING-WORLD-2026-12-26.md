# Social live feeds, landscapes, Living World toggle — 2026-12-26

Owner request 22:26 EST. Base `dae02be`, development only.

## Social + landscape live feeds (Settings → Function Hooks)
- Platforms: Facebook Live, Instagram, Kick, Twitter/X, Twitch,
  TikTok, YouTube Live, Rumble — official embeds only,
  click-to-load, public only, open-at-source always.
- Honest gates: Instagram/X/TikTok live has no official live
  embed → post embed only, live = LINK_OUT/BLOCKED gate until
  unblocked (not a failure). No scraping/restream/private.
- Add any public live link from any country (10 world regions);
  builder validates official host/ID before embedding.
  Saved feed = UNMEASURED until the official player shows.
- Live photos: dated still sources (NASA APOD/GIBS, NPS, Windy,
  USGS Ashcam, NOAA, traffic stills) — still is still, never
  live video. CSP frame-src extended to the official hosts.

## Six moving HD landscape sections
- After Google/password + PIN (start menu) and on the game menu
  (GTADWIY Settings): Major Cities (vehicles/planes/people),
  Countryside & Farmland (animals), Islands, Forests/Rivers/
  Lakes/Oceans, Monuments (Pentagon, Eiffel Tower, Pyramids…),
  Bible Places (Jerusalem, Galilee, Jordan, Sinai, Bethlehem).
- Generated animated artwork, every tile labelled SIMULATED —
  never a real photo/live feed. Customize sections/order,
  motion, labels, rotate speed in Settings or game menu
  (local prefs only).

## Cesium globe + Living World
- Cesium square way bigger: default height min(78dvh, 900px)
  (was 420px) on every surface that uses the default.
- Living World is now a left-edge vertical toggle; it lights
  gold when alerts wait (unread, confirmed alert, 9pm due).
- Click zooms the window bigger; ▭ / ⛶ BIGGER / FULL resize,
  FULL uses the Fullscreen API with CSS-full fallback.
- Sections: 🌍 WORLD · 🔔 ALERTS (big profit, 9pm profit/loss
  list + plan, bot results) · ⏳ QUEUE (loading/downloading/
  waiting/blocked) · 📒 RECORDS (completed).
- Truth: amounts only from records on this device; no record =
  NO_DATA, never $0, never invented profit. Execution DISABLED.

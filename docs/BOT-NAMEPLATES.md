# Bot labels + work board

Daniel: "Add label and bots to work on."

- Where: GTADWIY free roam, top of roam stage (`BotNameplatesPanel`,
  already-lazy GtadwiyWorld chunk; no new chunk/route/dependency).
- Who: STAR + 12 Tribe from `principal-registry.ts` only
  (JUDAH..BENJAMIN, MANASSEH seated). Roles are assignment labels.
- Each label: name, role/lane, connection area, truth status
  (LIVE / WORKING / NEEDS YOUR TAP / NOT_CONNECTED / UNMEASURED /
  BLOCKED), plain-words job, roll-to-next bot.
- Honest: board seed is proposed lanes, Daniel can change them.
  A seat/spawn is not working. LIVE/WORKING require evidence
  (validator). No gateway calls here — status labels only;
  connection work belongs to the Connection Control Center lane.
- Markets/wallets: execution DISABLED, watch-only, always shown.
- Daniel-first: >=56px taps, big labels, SHOW/HIDE toggle,
  tap bot = big panel, READ TO ME / READ THIS BOT / STOP
  (native speechSynthesis), icon+word status, electric blue /
  purple STAR / silver / red BLOCKED only. Location OFF.
- Data: `src/bot-nameplates.ts`; test:
  `scripts/bot-nameplates-test.mjs` (sweep pin 486 -> 487).

# Regional People + Place Gauges — Dec 22, 2026

Owner ask: look at notes/repo/email for what he said about people in any
region, bring those sources into the platform so it automatically picks
the city we're in and grabs a persona — style of characters, how they
act — gauge bars on entering country/state/city/town/water/sky with a
toggle and scrollable clickable gauges, gauges switching by state,
personality, accent/voice, state fashion, different news/live-data
providers per state, how people dress/talk/walk, hairstyles, cars,
phones — research, put together right.

## Research findings
- Notes/repo: Regional Voice (10 libraries, 10 voice gauges, accent
  never faked), Living Town (8 simulated gauges, 6 fictional towns),
  Town Approach (toggle on approach, kinds incl. WATER), Town Media
  (18 sources, GDELT keyless / Guardian+NYT key), Global Intelligence
  (30 categories/place), Live Local (12 layers), GPS Photon reverse,
  Cesium camera saves shared-Earth lat/lng. No auto-pick city, no
  regional people/fashion model existed.
- Email: no standalone regional-people design note in sent/own mail;
  standing rule found Dec 19, 2026: per-place public feeds only,
  honest NO FEED/NO_DATA.
- Providers (verified Dec 22, 2026): GDELT DOC keyless news per place
  query; Photon keyless reverse geocode (auto-pick city); Open-Meteo
  weather/air/marine keyless; USGS water keyless; Wikipedia/Wikidata
  CC0/CC BY-SA reference; Met Museum CC0 fashion by culture; World
  Bank country data. Key-required (owner tap, NOT_CONNECTED): Guardian,
  NYT, US Census (key required since May 2026 — town-approach census
  row corrected KEYLESS→KEY_REQUIRED), OpenAQ. Google News RSS has no
  CORS — link-out only. No free source gives per-region dress/walk/
  hair/cars/phones: authored content, labelled SIMULATED.

## Built
- `src/regional-people.ts` — 20 region packs (Bronx, NYC, New England,
  Mid-Atlantic, South, Texas, Midwest, Mountain, California, Pacific
  NW, Louisiana, Florida+Caribbean, UK, Europe, West Africa, Middle
  East, South Asia, East Asia, Latin America, Pacific Islands), each
  with fashion/hair/walk/talk/car/phone choices + greeting + language.
  `resolveRegion(place)` auto-picks from city/state/country, unknown =
  null (NO_DATA, manual pick). `persona(seed, region)` deterministic,
  varied within region, SIMULATED. 20 gauges across kinds
  COUNTRY/STATE/CITY/TOWN/WATER/SKY; simulated values seeded by place
  (switch when place/state/kind changes), live gauges (weather comfort,
  air, news buzz, wind, waves) NO_DATA until fetched. 13 providers
  with honest truth labels. Photon reverse + GDELT/Open-Meteo URL
  builders. State persisted per device.
- `src/worlds/RegionalPeoplePanel.tsx` — mounted in Free Roam depth
  next to Living Town + Regional Voice. 📍 AUTO PICK CITY (shared-Earth
  map center → Photon reverse), 🧭 MY LOCATION (one-shot consent
  geolocation, never watch/track), 📊 GAUGES toggle, place-kind tabs,
  scrollable clickable gauge bars with truth + detail, region chips,
  6 persona cards (tap for talk/car/phone/greeting, 🔊 device-voice
  greeting, accent never faked), 🎲 NEW PEOPLE, role places everywhere (CITY/TOWN/STATE/COUNTRY/WATER/SKY/BUSINESS/CHURCH/SCHOOL/LAW/NEIGHBORHOOD/HOSPITAL/MARKET/PARK/AIRPORT/PORT — simulated people know their role for that place), 📰 LIVE NEWS + WEATHER
  fetches GDELT headlines + Open-Meteo weather/air for the place,
  provider list with KEYLESS/KEY_REQUIRED/LINK_OUT labels.
- Sweep re-pinned 570→571 (new regional-people suite).

## Honest limits
Personas/fashion are stylized game choices, not claims about real
residents; every NPC varies. Live data only on tap from named keyless
providers; failures/429 = NO_DATA. State fashion/accent as live data
does not exist free — reference sources listed, keyed ones owner-tap.
360px rendered preview check still owed. CAN_EXECUTE=false.

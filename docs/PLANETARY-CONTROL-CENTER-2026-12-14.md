# Planetary Control Center — Lane AB (2026-12-14)

World Engine as Planetary Control Center. Single-home registry
`packages/knowledge-data/src/planetary-control-center.ts`; web
`src/worlds/PlanetaryControlCenter.tsx` mounted in WorldGlobe;
mobile parity `PlanetaryControlPanel` in Globe layers sheet.

- Top blue bubble slider: World / Earnings / Crypto / Bots /
  Knowledge / GTADWIY / Security / Settings. GTADWIY world is a
  sibling lane; until integrated the router falls back honestly.
- Right toggle wall: collapsible icon rail + expandable drawer,
  17 layer groups (Weather, Storm, Disaster, Water, Terrain,
  Nature, Roads, Rail, Air, Maritime, Buildings, Business,
  Earnings, Real Estate, Knowledge, Bots, Activity).
- Honest states from real seams: Roads LIVE (base map);
  Weather/Storm/Disaster/Water/Terrain/Rail/Air/Buildings/
  Business/Earnings/Knowledge/Bots/Activity PARTIAL (named seams:
  Open-Meteo/Met Norway, NWS, GDACS+USGS, Transitland, adsb.lol,
  Nominatim POI, discovery seams, encyclopedia UNVERIFIED,
  recorded presence — workers NOT_CONNECTED);
  Nature/Maritime/Real Estate NOT_CONNECTED.
- View modes: Command/Satellite/Terrain/Night/Nature/Water/
  Earnings/Operations/Knowledge/Hologram/Cosmic/Neural with
  LIVE/PARTIAL/NOT_CONNECTED; future modes disabled, fake nothing.
- Alert Center: counts derived from recorded alerts only
  (weather/market/security/opportunity/research); zero is honest;
  red/flashing ONLY verified active (CONFIRMED+ACTIVE history).
- Visibility only — no toggle executes anything. Colour law,
  44px targets, 360px-safe drawer width. 360px rendered check
  owed at preview gate (jsdom does no layout).

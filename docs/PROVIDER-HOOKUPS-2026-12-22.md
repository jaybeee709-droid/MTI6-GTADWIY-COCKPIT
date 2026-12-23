# Provider Hookups — 2026-12-22

Owner: "Add the ones u just named and far as cameras/traffic give me a list of providers with all types of hookups."

Registry: `src/provider-hookups.ts`, rendered in World Feeds panel
(PROVIDER HOOKUPS section, category chips + search). Separate counts
per category, never summed. Status is registry truth, never LIVE —
LIVE only after a real timestamped fetch in the provider's own panel.

## Hookup types (build once, reuse)
REST JSON/XML · GeoJSON/WZDx · GTFS + GTFS-RT protobuf · GBFS JSON ·
JPEG still `<img>` · HLS/MP4/MJPEG video · XYZ/WMTS/WMS tiles ·
RSS/KML/ArcGIS/Socrata · Embed/link-out · WebSocket · MQTT · Gateway proxy.
No free public traffic WebSocket exists; polling 30s–5min is honest.

## Honest labelling
JPEG still = NEAR-LIVE STILL + timestamp, never LIVE VIDEO. HLS/MP4 =
LIVE only while playing. Stale >5–10 min = STALE/NO_DATA, never zero.
Reachable ≠ licensed: unlicensed 511/NYC DOT map backends stay OFF
(NYC DOT needs data-sharing agreement; 511NY submitted, do not re-apply).

## Categories
- SATELLITE: NASA GIBS (wired), NOAA STAR/nowCOAST, EUMETView,
  EOX Sentinel-2 2016, Copernicus, USGS Landsat. Near-live = 10-min
  weather satellite ~1km/px; no live street satellite exists.
- WIRELESS: BeaconDB, OpenWiFiMap, Meshtastic, Open Waters AIS,
  adsb.lol (wired), OpenCelliD, WiGLE, LocationIQ, TTN, aprs.fi.
- RPC: PublicNode/dRPC (wired), Pocket, Tenderly, BlockPI,
  Alchemy/Helius/Infura/Chainstack/Ankr (owner-tap free keys).
- HTTPS: DefiLlama, DexScreener, GeckoTerminal, Jupiter, GoPlus,
  Open-Meteo, GDELT, Photon, USGS, NWS, Blockscout wired;
  CoinGecko/Guardian/NASA/NYT/YouTube/Etherscan owner queue;
  OpenAQ pending/blocked.
- CAMERAS: Caltrans CWWP2, TfL JamCams, WSDOT, Austin, Toronto,
  Windy, ODOT, CDOT wired/catalog; 511NY + NYC DOT BLOCKED;
  state 511 Travel-IQ + CARS families owner-tap free keys;
  EarthCam/Skyline link-out only.
- TRAFFIC: NYC DOT speeds wired; MTA GTFS-RT, Mobility Database,
  GBFS, WZDx keyless catalog; MTA Bus/511 SF Bay/TomTom/Transitland/
  LTA/National Highways free-key queue; WebTRIS historical only.

## Avoid (card/paid/trial)
Google/HERE/Mapbox traffic, INRIX, Waze CCP (gov-only), QuickNode
trial, Planet/SkyWatch/UP42, Windy Pro, EarthCam licence.

## Bundle
Paid by literalizing MASTER_REGISTRY_COUNTS in settings-roadmap
(was importing the 175-record registry to print 3 numbers),
pinned equal by master-network-registry test.

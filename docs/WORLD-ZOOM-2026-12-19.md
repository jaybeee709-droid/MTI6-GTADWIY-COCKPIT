# World Zoom — 2026-12-19

Owner: zoom every city/town — names, photos, public live feeds,
streets/buildings/cars/boats/streams/hills/mountains/forest/swamps/
rivers/lakes/bridges, news, invest/money signals in the info.

Built: `src/world-zoom.ts` (10 public/authorized layers, 18 kinds)
+ `src/worlds/WorldZoomPanel.tsx` under World Feeds in NYC Free
Roam (existing lazy chunk, screens stay 25). Search + kind chips,
verdict, read-to-me, 56px targets.

Sources (public/authorized only): OSM Nominatim/Overpass names,
Wikipedia/Wikimedia/Wikidata photos+facts, Mapillary/KartaView/
Panoramax street photos, agency public cameras (World Feeds
registry, NYC BLOCKED unsigned), Digitraffic public AIS boats
(regional), adsb.lol planes, OSM/USGS/Open-Meteo nature+weather,
GDELT/RSS news headlines, internal intel invest signals
(UNVERIFIED, prepare-only, CAN_EXECUTE=false).

Honesty: registry renders 0 frames/photos; LIVE needs measured
fetch + timestamp + credit. Missing = NO_DATA/GAP/NO_FEED, never
$0, never invented. Regional layers labelled regional.

Hard exclusions: no private tracking, no GPS/wifi/Bluetooth
people tracking, no face ID, no suspect tracking, no private
cameras. Crime = official police tip link-out only (emergency
911); MTI6 never identifies/locates/tracks a person.

Next unlocks in order: OSM server-side probe + attribution check;
Wikimedia geosearch probe; GDELT cached probe; Digitraffic AIS
probe; agency camera licences per jurisdiction.

Click-description (owner clarification): people/cars/things are
described only when clicked in the information/video area.
Person = clothing colors only; car/thing = color + type only.
No identity, face, plate, owner or tracking. No selected public
frame = NO_DATA; description is never invented.

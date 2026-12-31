/* Camera gap sweep 2 2026-12-31. Gap countries only: every row country
 * is in CAMERA_GAP_REMAINING (122 after sweep68 dedupe covered 7/129).
 * Traffic/transit/city sought first; honest result: most gap countries
 * publish NO open traffic cameras (MMDA/RTA/Cyprus enforcement or closed
 * ITS refused), so rows are official/operator public weather, park,
 * tourist, transit, city, port sources. A weather/tourist row does NOT
 * close a traffic gap. URLs verbatim from search results via region
 * workers. Private/enforcement/credential refused. CATALOG not
 * connected, connected/live 0. Execution DISABLED. */
import { CAMERA_GAP_REMAINING } from './camera-sweep-dedupe-20261231.ts';
import { CAMERA_SOURCE_SWEEP_20261231 } from './camera-source-sweep-20261231.ts';
export const CAMERA_GAP_SWEEP2_EXECUTION = 'DISABLED' as const;
export type CameraGap2Hookup = 'HLS'|'WMS_WMTS'|'HTTPS_STILLS'|'LINK_OUT';
export interface CameraGap2Source { id:string; name:string; country:string; region:'AF'|'AS'|'EU'|'OC'|'NA'|'SA'|'AN'; category:string; hookup:CameraGap2Hookup; authClass:string; costClass:string; officialUrl:string; lawfulNote:string; state:'CATALOG'; rateLimit:'UNKNOWN'; limitLeft:'UNKNOWN'; fallback:string[]; canExecute:false; }
export const CAMERA_GAP_SWEEP2_20261231: CameraGap2Source[] = [
 {
  "id": "camgap2-001",
  "name": "SiNaRaMe weather radar mosaic via Obras Sanitarias Mar del Plata",
  "country": "Argentina",
  "region": "SA",
  "category": "weather",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.osmgp.gov.ar/osse/radar-meteorologico/",
  "lawfulNote": "Official municipal page presenting national SiNaRaMe radar imagery; link out only, weather not traffic. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-002",
  "name": "INAMHI Hydrometeorological Viewer",
  "country": "Ecuador",
  "region": "SA",
  "category": "weather",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://inamhi.gob.ec/info/visor",
  "lawfulNote": "Official INAMHI viewer; public page, weather not traffic. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-003",
  "name": "SkylineWebcams Galapagos Santa Cruz live cam",
  "country": "Ecuador",
  "region": "SA",
  "category": "park",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.skylinewebcams.com/en/webcam/ecuador/galapagos/santa-cruz-island/galapagos-ecuador.html",
  "lawfulNote": "Operator live cam at Semilla Verde tortoise pond; licence unknown, link out only. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-004",
  "name": "Guyana Hydrometeorological Service radar and satellite briefs",
  "country": "Guyana",
  "region": "SA",
  "category": "weather",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://hydromet.gov.gy",
  "lawfulNote": "Official service radar/satellite briefs; weather not traffic. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-005",
  "name": "NOAA GOES-19 Bahamas mesoscale imagery",
  "country": "Bahamas",
  "region": "NA",
  "category": "weather",
  "hookup": "HTTPS_STILLS",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://goes.noaa.gov/meso_band.php?sat=G19&lat=27N&lon=79W&band=02&length=30&src=nav",
  "lawfulNote": "Official NOAA satellite imagery centred on Bahamas; attribution NOAA, weather not traffic. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-006",
  "name": "National Meteorological Service of Belize radar and satellite imagery",
  "country": "Belize",
  "region": "NA",
  "category": "weather",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://nms.gov.bz/",
  "lawfulNote": "Official NMS radar/satellite imagery; weather not traffic. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-007",
  "name": "INDOMET meteorological radar portal",
  "country": "Dominican Rep.",
  "region": "NA",
  "category": "weather",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://indomet.gob.do/",
  "lawfulNote": "Official INDOMET radar section; weather not traffic. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-008",
  "name": "MARN SIMACC satellite monitoring centre",
  "country": "El Salvador",
  "region": "NA",
  "category": "weather",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://simacc.ambiente.gob.sv/",
  "lawfulNote": "Official MARN satellite monitoring; weather not traffic. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-009",
  "name": "Greenland Airports Nuuk Airport South live camera",
  "country": "Greenland",
  "region": "NA",
  "category": "transit",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.youtube.com/embed/K1hOwBEISCY",
  "lawfulNote": "State Greenland Airports public airport camera; official player only. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-010",
  "name": "INSIVUMEH Fuego and Santiaguito volcano webcams",
  "country": "Guatemala",
  "region": "NA",
  "category": "weather",
  "hookup": "HTTPS_STILLS",
  "authClass": "A",
  "costClass": "FREE_WITH_ATTRIBUTION",
  "officialUrl": "https://insivumeh.gob.gt/?page_id=118262",
  "lawfulNote": "Official INSIVUMEH volcano cameras ~1min; rights reserved, link out attribute. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-011",
  "name": "CENAOS-COPECO climate services and station maps",
  "country": "Honduras",
  "region": "NA",
  "category": "weather",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://cenaos.copeco.gob.hn/sclimatico.html",
  "lawfulNote": "Official CENAOS maps/stations; weather not traffic. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-012",
  "name": "Meteorological Service of Jamaica weather radar",
  "country": "Jamaica",
  "region": "NA",
  "category": "weather",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://metservice.gov.jm/weather-report-forecast/",
  "lawfulNote": "Official Met Service radar; weather not traffic. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-013",
  "name": "INETER Nicaragua volcano webcams",
  "country": "Nicaragua",
  "region": "NA",
  "category": "weather",
  "hookup": "HTTPS_STILLS",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.ineter.gob.ni/volcanes-en-nicaragua/",
  "lawfulNote": "Official INETER volcano webcams 30s-1min public. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-014",
  "name": "Trinidad and Tobago Meteorological Service radar imagery",
  "country": "Trinidad and Tobago",
  "region": "NA",
  "category": "weather",
  "hookup": "HTTPS_STILLS",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.metoffice.gov.tt/observations/radar-imagery",
  "lawfulNote": "Official TTMS radar; may be unavailable, weather not traffic. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-015",
  "name": "USAP station webcams McMurdo South Pole Palmer",
  "country": "Antarctica",
  "region": "AN",
  "category": "weather",
  "hookup": "HTTPS_STILLS",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.usap.gov/",
  "lawfulNote": "Official US Antarctic Program station webcams; refresh depends on satellite comms. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-016",
  "name": "Africam Senyati Safari Camp waterhole",
  "country": "Botswana",
  "region": "AF",
  "category": "park",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://AFRICAM.COM/lodge/senyati/",
  "lawfulNote": "Operator lodge live stream; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-017",
  "name": "Explore.org Friends of Bonobos Lola ya Bonobo livecams",
  "country": "Dem. Rep. Congo",
  "region": "AF",
  "category": "park",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://explore.org/partners/84",
  "lawfulNote": "Sanctuary partner public livecams; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-018",
  "name": "Blue Water Dive Resort Hurghada webcam",
  "country": "Egypt",
  "region": "AF",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.blue-water-dive.com/en/good-to-know/webcam/",
  "lawfulNote": "Resort operator webcams live; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-019",
  "name": "PixCams Majete Thawale Lodge cameras",
  "country": "Malawi",
  "region": "AF",
  "category": "park",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://pixcams.com/majete-thawale-lodge/",
  "lawfulNote": "Reserve camera operator page; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-020",
  "name": "Onguma Nature Reserve Live @ Onguma",
  "country": "Namibia",
  "region": "AF",
  "category": "park",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://onguma.com/live-onguma/",
  "lawfulNote": "Reserve operator 24h waterhole stream; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-021",
  "name": "Africam Serengeti Explorer",
  "country": "Tanzania",
  "region": "AF",
  "category": "park",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://AfriCam.com/lodge/serengeti/",
  "lawfulNote": "Operator lodge live stream; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-022",
  "name": "Africam Deteema Springs Hwange",
  "country": "Zimbabwe",
  "region": "AF",
  "category": "park",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://Africam.com/lodge/deteemasprings/",
  "lawfulNote": "Operator lodge live stream; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-023",
  "name": "TV2 Mogilev city cameras",
  "country": "Belarus",
  "region": "EU",
  "category": "city",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.youtube.com/embed/LDfXdGxM_h8?autoplay=1&mute=0&playsinline=1&modestbranding=1&rel=0&enablejsapi=1",
  "lawfulNote": "Local TV public city-view stream, not enforcement; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-024",
  "name": "Port of Jurmala Authority webcams",
  "country": "Latvia",
  "region": "EU",
  "category": "port",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_ATTRIBUTION",
  "officialUrl": "https://www.jurmalasosta.lv/webkameras/",
  "lawfulNote": "Official port authority webcams; attribution on republication, licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-025",
  "name": "ProRail livestreams",
  "country": "Netherlands",
  "region": "EU",
  "category": "transit",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.prorail.nl/livestreams",
  "lawfulNote": "Rail operator livestreams delayed/under review Dec2026, may end; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-026",
  "name": "NDW Viewer traffic situation",
  "country": "Netherlands",
  "region": "EU",
  "category": "traffic",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "UNKNOWN",
  "officialUrl": "https://english.ndw.nu/products-and-services/ndw-viewer",
  "lawfulNote": "Official NDW viewer; traffic cameras under development, authority access, public motorway streams ending Dec31 2026 - not a live camera claim. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-027",
  "name": "Ski Macedonia Popova Shapka live cam",
  "country": "North Macedonia",
  "region": "EU",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.youtube.com/embed/zH_wG-sb-HU?autoplay=1&mute=0&playsinline=1&modestbranding=1&rel=0&enablejsapi=1",
  "lawfulNote": "Ski area live stream; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-028",
  "name": "Visit Madeira weather and webcams",
  "country": "Portugal",
  "region": "EU",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://visitmadeira.com/en/travel-info/useful-information/weather-in-madeira",
  "lawfulNote": "Madeira tourism board live municipal webcams; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-029",
  "name": "Primaria Cluj-Napoca Piata Unirii live stream",
  "country": "Romania",
  "region": "EU",
  "category": "city",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.youtube-nocookie.com/embed/LwVRtycuJaU?rel=0&modestbranding=1",
  "lawfulNote": "Public square stream from city hall channel; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-030",
  "name": "Bukovel resort webcams",
  "country": "Ukraine",
  "region": "EU",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://bukovel.com/cams",
  "lawfulNote": "Ski resort operator webcams; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-031",
  "name": "Tsaghkadzor Ropeway Watch Online",
  "country": "Armenia",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.ropeway.am/",
  "lawfulNote": "Ropeway operator public slope views. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-032",
  "name": "Shahdag Mountain Resort live observation",
  "country": "Azerbaijan",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://shahdag.az/az/canli-mushahide?utm_source=skiresortslive.com&utm_medium=referral&utm_campaign=kameralar&utm_content=kamera_shahdag",
  "lawfulNote": "Official resort live observation Panomax views. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-033",
  "name": "Hong Kong Observatory Regional Weather Photo",
  "country": "China",
  "region": "AS",
  "category": "weather",
  "hookup": "HTTPS_STILLS",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.weather.gov.hk/en/wxinfo/ts/index_webcam.htm",
  "lawfulNote": "Hong Kong Observatory official weather-photo camera network, Hong Kong SAR. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-034",
  "name": "Mountain Trails Agency Resort Cameras",
  "country": "Georgia",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://mta.ski/en/webcams?utm_source=skiresortslive.com&utm_medium=referral&utm_campaign=kameralar&utm_content=kamera_gudauri",
  "lawfulNote": "Official resort operator cameras; seasonal/offline possible. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-035",
  "name": "Shri Kashi Vishwanath Temple Trust Live Darshan",
  "country": "India",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://shrikashivishwanath.org/",
  "lawfulNote": "Temple trust free live darshan broadcast, not CCTV. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-036",
  "name": "Holy Shrine of Imam Reza official portal",
  "country": "Iran",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://haram.razavi.ir/en/sl",
  "lawfulNote": "Official shrine portal public live broadcast section. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-037",
  "name": "Al-Abbas Holy Shrine live broadcasting",
  "country": "Iraq",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://alkafeel.net/news/index?id=31809&lang=en",
  "lawfulNote": "Official shrine media 24h live broadcasting free. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-038",
  "name": "Shymbulak Mountain Resort Live",
  "country": "Kazakhstan",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://shymbulak.com/en/live?utm_source=skiresortslive.com&utm_medium=referral&utm_campaign=kameralar&utm_content=kamera_shymbulak",
  "lawfulNote": "Resort operator live slope cameras. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-039",
  "name": "Karakol Ski Base cameras",
  "country": "Kyrgyzstan",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://karakol-ski.kg/camera?utm_source=skiresortslive.com&utm_medium=referral&utm_campaign=kameralar&utm_content=kamera_karakol",
  "lawfulNote": "Ski base operator cameras page. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-040",
  "name": "Mzaar Ski Resort live slopes and webcams",
  "country": "Lebanon",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.mzaarskiresort.com/",
  "lawfulNote": "Resort operator live webcams reported. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-041",
  "name": "Hotel Everest View live Himalaya camera",
  "country": "Nepal",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.hoteleverestview.com/",
  "lawfulNote": "Hotel operator rooftop Everest camera stream. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-042",
  "name": "Quiapo Church Minor Basilica Live Stream",
  "country": "Philippines",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://quiapochurch.com.ph/",
  "lawfulNote": "Official church live stream; MMDA traffic CCTV not public-open, enforcement refused. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-043",
  "name": "Haramain Platform live broadcasts",
  "country": "Saudi Arabia",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://haramain.prh.gov.sa/",
  "lawfulNote": "Official Two Holy Mosques live broadcasts. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-044",
  "name": "Sri Dalada Maligawa live broadcasts",
  "country": "Sri Lanka",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://sridaladamaligawa.lk/media-mission-2/",
  "lawfulNote": "Official temple live-streaming platforms. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-045",
  "name": "Safed Dara resort live camera",
  "country": "Tajikistan",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "UNKNOWN",
  "officialUrl": "https://safeddara.tj/",
  "lawfulNote": "Resort operator site reported public live camera; verify. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-046",
  "name": "Sheikh Zayed Grand Mosque Centre live broadcasts",
  "country": "United Arab Emirates",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.szgmc.gov.ae/en/news-detail/Sheikh-Zayed-Grand-Mosque-Centre-Completes-Preparations-for-Ramadan,-Collaborating-with-Over-20-Government-and-Local-Entities-to-Serve-More-Than-Two-Million-Worshippers,-Fasting-Guests,-and-Visitors",
  "lawfulNote": "Official centre live broadcasts on its channel; RTA iTraffic cameras not public-open. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-047",
  "name": "Amirsoy Resort slope webcams",
  "country": "Uzbekistan",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://amirsoy.com/en/faq",
  "lawfulNote": "Resort FAQ states webcams show slopes live. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-048",
  "name": "Lomani Island Resort and Spa Webcam",
  "country": "Fiji",
  "region": "OC",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.lomaniisland.com/webcam/",
  "lawfulNote": "Resort operator webcam page. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-049",
  "name": "VMGD Yasur volcano real-time camera image",
  "country": "Vanuatu",
  "region": "OC",
  "category": "weather",
  "hookup": "HTTPS_STILLS",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.vmgd.gov.vu/geohazards/volcanoes/yasur",
  "lawfulNote": "Official VMGD Yasur volcano camera latest image. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap2-050",
  "name": "Vision-Environnement Noumea Baie des Citrons live webcam",
  "country": "New Caledonia",
  "region": "OC",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.vision-environnement.com/en/webcam/nouvelle-caledonie/province-sud/403-noumea-baie-des-citrons/",
  "lawfulNote": "Webcam network operator live tourist cam, thanks to Indeo; licence unknown. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 }
];
export function cameraGapSweep2Counts(){
 const by=(k:string)=>CAMERA_GAP_SWEEP2_20261231.reduce<Record<string,number>>((m,r)=>{const v=(r as unknown as Record<string,string>)[k];m[v]=(m[v]??0)+1;return m;},{});
 const countries=[...new Set(CAMERA_GAP_SWEEP2_20261231.map(r=>r.country))].sort();
 const road=[...new Set(CAMERA_GAP_SWEEP2_20261231.filter(r=>['traffic','transit','city'].includes(r.category)).map(r=>r.country))].sort();
 return {total:CAMERA_GAP_SWEEP2_20261231.length,countries:countries.length,countryList:countries,byRegion:by('region'),byCategory:by('category'),byHookup:by('hookup'),roadCountries:road.length,roadCountryList:road,gapRemainingBefore:CAMERA_GAP_REMAINING.length,gapRemainingAfter:CAMERA_GAP_REMAINING.length-countries.length,connected:0,live:0,execution:CAMERA_GAP_SWEEP2_EXECUTION};
}
export function cameraGapSweep2Problems():string[]{
 const p:string[]=[];const ids=new Set<string>();const names=new Set<string>();
 const gap=new Set(CAMERA_GAP_REMAINING);
 const sweepNames=new Set(CAMERA_SOURCE_SWEEP_20261231.map(r=>r.name.toLowerCase()));
 const sweepUrls=new Set(CAMERA_SOURCE_SWEEP_20261231.map(r=>r.officialUrl.toLowerCase()));
 for(const r of CAMERA_GAP_SWEEP2_20261231){
  if(ids.has(r.id))p.push('dup '+r.id);ids.add(r.id);
  if(names.has(r.name.toLowerCase()))p.push('dup name '+r.name);names.add(r.name.toLowerCase());
  if(!gap.has(r.country))p.push('not gap country '+r.country);
  if(sweepNames.has(r.name.toLowerCase()))p.push('dup sweep68 name '+r.name);
  if(sweepUrls.has(r.officialUrl.toLowerCase()))p.push('dup sweep68 url '+r.id);
  if(!/^https:\/\//.test(r.officialUrl))p.push('url '+r.id);
  if(r.fallback[r.fallback.length-1]!=='NO_DATA')p.push('fallback '+r.id);
  if(r.canExecute!==false||r.state!=='CATALOG')p.push('state '+r.id);
  if(!r.lawfulNote)p.push('note '+r.id);
 }
 return p;
}
export const CAMERA_GAP_SWEEP2_CAN_EXECUTE = false as const;

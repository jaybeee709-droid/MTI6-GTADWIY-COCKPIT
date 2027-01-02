/* Jan2 2027 cycle8 Lane C: camera gap48 + property
 * faded1/gap2 lawful hunts. DISCOVERED only, official/
 * operator/aggregator link-out, no scraping/copying/
 * signup/key, no photos/plans copied, execution
 * DISABLED, connected/live 0, stills never LIVE.
 * URLs verbatim from Jan2 search/open results.
 * No shared registry/pin edits: integrator folds. */
import { CAMERA_GAP48 } from './cycle6-gaps-probes-20270102.ts';

export const CYCLE8_DATE = '2027-01-02' as const;
export const CYCLE8_EXECUTION = 'DISABLED' as const;
export { CAMERA_GAP48 };

/* Hunt Jan2 cycle8: NO catalog-grade find. Fresh
 * candidates are aggregator counts/pages with unnamed
 * operators, stale crawls, place-name conflicts, or
 * counts conflicting with dated zero-indexes (likely
 * mis-geocoded neighbouring cams). All FADED, none
 * closes the gap; enforcement/facial-recognition and
 * unsecured-camera sources refused throughout. */
export const CAMERA_HUNT_CYCLE8 = [
  { country: 'W. Sahara', name: 'Vigilyst country page claiming 39 cams (Windy-sourced aggregator)',
    kind: 'aggregator-count', state: 'FADED_INERT',
    url: 'https://vigilyst.com/en/cameras/western-sahara',
    note: 'Opened Jan2: page claims 39, sources credited to windy.com + long operator list, but no named in-territory operator/location visible in fetched text; conflicts GodsView Dakhla 1 within 30km (labelled Morocco, updated Jan2 01:37 UTC), Monde du Voyage Laayoune none, ARGOS Jan1 no live public camera inside Morocco/W.Sahara sourcing; likely mis-geocoded, candidate only, does NOT close gap, never LIVE in MTI6' },
  { country: 'North Korea', name: 'Vigilyst country page claiming 17 cams (Windy-sourced aggregator)',
    kind: 'aggregator-count', state: 'FADED_INERT',
    url: 'https://vigilyst.com/en/cameras/north-korea',
    note: 'Opened Jan2 (crawl Jan2 05:32 UTC): claims 17, no named DPRK operator/location visible; conflicts GodsView Pyongyang 0 within 30km updated Jan1 2027; likely South-Korean/border cams misattributed; candidate only, does NOT close gap; sanctions caution, no DPRK service contacted' },
  { country: 'Syria', name: 'Umayyad Square Damascus cam (cam-world aggregator, YouTube embed claimed)',
    kind: 'city', state: 'FADED_INERT',
    url: 'https://cam-world.ru/en/tv/novosti-sirii-damask-00019787',
    note: 'Aggregator crawled <1h ago Jan2 claims live panorama via YouTube, operator unnamed (ORTAS HQ is subject, not proven operator), published 2026-08-10; conflicts GodsView Damascus/Syria 0 updated Jan1-2 and ARGOS Dec12 zero public traffic cameras; candidate only, does NOT close gap' },
  { country: 'Turkmenistan', name: 'Surveillance Map Ashgabat 2 cams (aggregator)',
    kind: 'city', state: 'FADED_INERT',
    url: 'https://www.surveillance-map.com/en-US/asia/turkmenistan',
    note: 'Aggregator crawled 49d ago claims 2 Ashgabat cams, template real-time claims, operators unnamed; no official Turkmen portal found; candidate only, does NOT close gap' },
  { country: 'Gabon', name: 'Pointe-Noire cam page filed under Gabon (city-webcams aggregator)',
    kind: 'city', state: 'FADED_INERT',
    url: 'https://city-webcams.com/live?streaming=gabon-v&webcam=Pointe-Noire',
    note: 'Aggregator crawled 204d ago, newest picture 2026-06-11, operator unnamed; place-name conflict: Pointe-Noire is the Congo port city, page files it under Gabon; stale + misfiled, candidate only, does NOT close gap' },
] as const;
export const CAMERA_NO_FIND_CYCLE8 = [
  { country: 'Yemen', reason: 'GodsView updated Jan2 2027 00:46 GMT: no public cameras indexed in Yemen, 0 operators/cities; stays GAP' },
  { country: 'Burkina Faso', reason: 'ARGOS updated Dec17 2026: zero public traffic cameras, none of 200k+ catalogue in country; stays GAP' },
  { country: 'Mauritania', reason: 'GodsView updated Dec31 2026: 0 public cameras within 30km of Nouakchott, 0 operators; stays GAP' },
  { country: "Côte d'Ivoire", reason: 'GodsView updated Jan1-2 2027: 0 public cameras within 30km of Abidjan; port hits are AIS ship-tracking, not cameras; stays GAP' },
  { country: 'Afghanistan', reason: 'Monde du Voyage crawled 14h ago Jan2: no webcam located for Kabul, Dec9 2026 catalogue none geolocated; AP Kabul is a paid broadcast booking position, not public cam; stays GAP' },
  { country: 'Sudan', reason: 'ARGOS updated Dec5 2026: no public camera in Sudan, none in 200k+ catalogue (checked Nov16 2026); stays GAP' },
] as const;

/* Property faded1/gap2 rechecked Jan2 cycle8: Guinea-
 * Bissau finds are SEO/advisory pages (African Land
 * Bissau article, offices Lagos/Accra/London, primarily
 * Nigeria/Ghana) + generic Agentiz import page; no
 * verified local listings/agency, Afrirentals faded
 * row from cycle4-6 stands. Kiribati: guide crawled
 * Jan2 says no centralized real estate portal, word-
 * of-mouth/social only; Mashlist generic classifieds;
 * stays GAP. North Korea carried: no lawful public
 * property market, sanctions; stays GAP. */
export const PROPERTY_HUNT_CYCLE8 = [
  { country: 'Guinea-Bissau', name: 'Afrirentals Guinea-Bissau listings page (carried faded, cycle8 recheck of alternatives)',
    state: 'FADED_INERT', url: 'https://afrirentals.com/page/real-estate-listings-in-guinea-bissau',
    note: 'Jan2 cycle8: alternatives checked are African Land SEO article (crawled 2h ago, firm primarily Nigeria/Ghana, no Bissau listings shown) and Agentiz generic import page (crawled 6d ago, no listings); nothing upgrades Afrirentals; stays faded/inert, link-out only, no listings/photos held' },
] as const;
export const PROPERTY_GAP_STILL_CYCLE8 = [
  { country: 'Kiribati', reason: 'Jan2 cycle8 recheck: relocation guide crawled 1d ago says no centralized real estate portal, word-of-mouth/social only; Mashlist Tarawa generic classifieds crawled 19h ago, no local agency; stays GAP' },
  { country: 'North Korea', reason: 'Carried cycle4-6: state/collective land only, no lawful public property market; UN sanctions ban joint ventures/new investment; stays GAP' },
] as const;

export function cycle8Counts() {
  const camCatalog = CAMERA_HUNT_CYCLE8.filter((r) => (r.state as string) === 'CATALOG_LINK_OUT').length;
  const camFaded = CAMERA_HUNT_CYCLE8.length - camCatalog;
  return {
    camera: { gapBefore: CAMERA_GAP48.length, catalogNew: camCatalog,
      fadedCandidates: camFaded, noFind: CAMERA_NO_FIND_CYCLE8.length,
      hunted: CAMERA_HUNT_CYCLE8.length + CAMERA_NO_FIND_CYCLE8.length,
      gapAfter: CAMERA_GAP48.length - camCatalog, trafficGapClosed: 0 },
    property: { total: PROPERTY_HUNT_CYCLE8.length + PROPERTY_GAP_STILL_CYCLE8.length,
      catalogNew: 0, faded: PROPERTY_HUNT_CYCLE8.length,
      gap: PROPERTY_GAP_STILL_CYCLE8.length },
    connected: 0, live: 0, execution: CYCLE8_EXECUTION,
  };
}

export function cycle8Problems(): string[] {
  const p: string[] = [];
  const c = cycle8Counts();
  if (c.camera.gapBefore !== 48) p.push(`camera gapBefore ${c.camera.gapBefore} != 48`);
  if (c.camera.gapBefore !== c.camera.catalogNew + c.camera.gapAfter)
    p.push('camera parts do not sum');
  if (c.camera.hunted !== c.camera.catalogNew + c.camera.fadedCandidates + c.camera.noFind)
    p.push('camera hunt parts do not sum');
  if (CAMERA_GAP48.includes('Mongolia') || CAMERA_GAP48.includes('Qatar'))
    p.push('closed country back in gap48');
  if (c.property.total !== c.property.catalogNew + c.property.faded + c.property.gap)
    p.push('property parts do not sum');
  const hunted = [...CAMERA_HUNT_CYCLE8, ...CAMERA_NO_FIND_CYCLE8].map((r) => r.country);
  if (new Set(hunted).size !== hunted.length) p.push('duplicate camera hunt country');
  for (const country of hunted)
    if (!CAMERA_GAP48.includes(country)) p.push(`${country} was not in gap48`);
  for (const r of [...CAMERA_HUNT_CYCLE8, ...PROPERTY_HUNT_CYCLE8]) {
    if (!r.url.startsWith('https://')) p.push(`${r.country} url not https`);
    if (/[?&](api[_-]?key|token|secret|password)=/i.test(r.url))
      p.push(`${r.country} secret-shaped url`);
    if (!(r.note as string)) p.push(`${r.country} missing evidence note`);
  }
  return p;
}

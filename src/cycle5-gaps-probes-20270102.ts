/* Jan2 2027 cycle5 Lane D: camera gap49 + property
 * faded1/gap2 lawful hunts + dated probe rechecks
 * (gdelt FAIL once; CMC 429 NO retry, 0 calls).
 * DISCOVERED only, official/operator/aggregator link-out,
 * no scraping/copying/signup/key, execution DISABLED,
 * connected/live 0. URLs verbatim from Jan2 search results.
 * No shared registry/handler edits: integrator folds later. */
import { CAMERA_GAP50 } from './cycle4-gaps-probes-20270102.ts';

export const CYCLE5_DATE = '2027-01-02' as const;
export const CYCLE5_EXECUTION = 'DISABLED' as const;

/* Camera: cycle4 gap50 minus catalog-closed Qatar = gap49.
 * Faded candidates (Bhutan/Brunei/Myanmar/Uganda cycle4)
 * stay inside gap49. */
export const CAMERA_GAP49: string[] = CAMERA_GAP50
  .filter((c) => c !== 'Qatar');

/* Hunt Jan2 cycle5: only Mongolia is catalog-grade (named
 * operator UB Traffic Police/ubtraffic.mn, 42 named cams
 * with coordinates on aggregator page crawled 3d ago,
 * corroborated by UBTraffic.mn app live-camera listings
 * updated Nov 2026; operator direct web URL unverified,
 * app-only origin, so link-out only, never LIVE claim).
 * Aggregator stills/unnamed third-party = FADED, never
 * closing. Enforcement/facial-recognition feeds refused. */
export const CAMERA_HUNT_CYCLE5 = [
  { country: 'Mongolia', name: 'Ulaanbaatar traffic cams, 42 (pantaoo aggregator; operator UB Traffic Police / ubtraffic.mn)',
    kind: 'traffic', state: 'CATALOG_LINK_OUT',
    url: 'https://www.pantaoo.id/cctv/ulaanbaatar',
    note: 'Aggregator crawled 3d ago names operator + 42 cams with coordinates, free no account; UBTraffic.mn app (live camera feeds, updated Nov 2026) corroborates; operator direct web URL unverified, stream at source only, no recording/scraping, never LIVE in MTI6 until wired+probed' },
  { country: 'Papua New Guinea', name: 'ARGOS ATLAS PNG stills index (37 stills claimed)',
    kind: 'still', state: 'FADED_INERT',
    url: 'https://www.argosatlas.com/en/cameras/papua-new-guinea/',
    note: 'Updated 2027-01-02: 37 still-image, 0 video, account/plan to watch, operators unnamed; conflicts with GodsView 0 within 30km of Port Moresby; police surveillance network refused; candidate only, does NOT close gap' },
  { country: 'Bangladesh', name: 'Dhaka store stills via GodsView/opentopia index',
    kind: 'city/still', state: 'FADED_INERT',
    url: 'https://godsviewai.com/live-cameras/dhaka',
    note: '2 stills within 30km, 0 live video, 0 traffic, unnamed store cams via opentopia; privacy/operator unverified; candidate only, does NOT close gap' },
  { country: 'Cameroon', name: 'Douala Airport cam (city-webcams aggregator)',
    kind: 'airport', state: 'FADED_INERT',
    url: 'https://city-webcams.com/cameroon/douala-airport',
    note: 'Aggregator says third-party operated, operator unnamed, template status claims; Yaounde index 0 public cams, police facial-recognition network refused; candidate only, does NOT close gap' },
] as const;
export const CAMERA_NO_FIND_CYCLE5 = [
  { country: 'Algeria', reason: 'Indexes Jan1-2 2027: 0 public cameras, no public traffic network; police camera grid refused; stays GAP' },
  { country: 'Solomon Is.', reason: 'No webcam located for Honiara in checked sources, none within 250km per Windy index; stays GAP' },
] as const;

/* Property faded1/gap2 (cycle4): Guinea-Bissau Afrirentals
 * rechecked Jan2 — terms (updated Mar 20 2026) + about page
 * admit platform cannot verify every listing, no agents
 * found; stays FADED, not catalog. Kiribati rechecked:
 * Facebook-only + Econarca demo (test USDC) + SEO directory
 * with invented stats; stays GAP. North Korea carried:
 * no lawful public property market, sanctions; stays GAP. */
export const PROPERTY_HUNT_CYCLE5 = [
  { country: 'Guinea-Bissau', name: 'Afrirentals Guinea-Bissau listings page (recheck)',
    state: 'FADED_INERT', url: 'https://afrirentals.com/page/real-estate-listings-in-guinea-bissau',
    note: 'Jan2 recheck: named platform + terms page exist, but about page says cannot verify every listing in real time and no agents found; verified claims unproven; stays faded/inert, link-out only, no listings held' },
] as const;
export const PROPERTY_GAP_STILL_CYCLE5 = [
  { country: 'Kiribati', reason: 'Jan2 recheck: Facebook buy/sell only, Econarca Naidu Homes still demo pilot test-USDC, SEO directory invented stats (2,814 agents); stays GAP' },
  { country: 'North Korea', reason: 'Carried cycle4: state/collective land only, no lawful public property market; UN sanctions ban joint ventures/new investment; stays GAP' },
] as const;

/* Dated probe rechecks 2027-01-02 cycle5: gdelt called
 * ONCE upstream through exact wired handler
 * (handleKeyless20270101Leg, query=Bronx limit=5; one
 * prior local validation reject with wrong param name made
 * 0 upstream calls). No retry. Direct only: never LIVE,
 * gateway/Deploy Preview probe still owed (401 wall), leg
 * census stays CONFIGURED_UNTESTED until integrator folds.
 * CMC: NOT called, 429 hard stop carried, 0 calls. */
export const PROBE_RECHECKS_CYCLE5_20270102 = [
  { action: 'gdelt.articles', verdict: 'FAIL', handlerStatus: 502,
    handlerCount: null, elapsedMs: 10011, upstreamCalls: 1,
    evidence: 'query=Bronx limit=5: no response inside 10s gateway timeout again (3rd dated FAIL), handler 502 UPSTREAM_ERROR NO_DATA, no retry',
    nextStep: 'Stays FAIL/CONFIGURED_UNTESTED; per-leg timeout review (shared) before any single later dated recheck; pacing 1/5s, cache 15m' },
  { action: 'coinmarketcap.keyless', verdict: 'FAIL_CARRIED_429_NO_RETRY', handlerStatus: null,
    handlerCount: null, elapsedMs: null, upstreamCalls: 0,
    evidence: 'Carried Jan1 FAIL 429 hard stop through cycle4+cycle5; NOT re-probed Jan2 per instruction; licence UNKNOWN, never sole provider',
    nextStep: 'Later dated recheck only on owner/integrator say-so, never a retry loop' },
] as const;

export function cycle5Counts() {
  const camCatalog = CAMERA_HUNT_CYCLE5.filter((r) => r.state === 'CATALOG_LINK_OUT').length;
  const camFaded = CAMERA_HUNT_CYCLE5.length - camCatalog;
  const by = (v: string) => PROBE_RECHECKS_CYCLE5_20270102.filter((e) => e.verdict === v).length;
  return {
    camera: { gapBefore: CAMERA_GAP49.length, catalogNew: camCatalog,
      fadedCandidates: camFaded, noFind: CAMERA_NO_FIND_CYCLE5.length,
      gapAfter: CAMERA_GAP49.length - camCatalog, trafficGapClosed: camCatalog },
    property: { total: PROPERTY_HUNT_CYCLE5.length + PROPERTY_GAP_STILL_CYCLE5.length,
      catalogNew: 0, faded: PROPERTY_HUNT_CYCLE5.length,
      gap: PROPERTY_GAP_STILL_CYCLE5.length },
    probes: { total: PROBE_RECHECKS_CYCLE5_20270102.length,
      fail: by('FAIL'), failCarried429: by('FAIL_CARRIED_429_NO_RETRY'),
      upstreamCalls: PROBE_RECHECKS_CYCLE5_20270102.reduce((n, e) => n + e.upstreamCalls, 0),
      gatewayProbeOwed: 1 },
    connected: 0, live: 0, execution: CYCLE5_EXECUTION,
  };
}

export function cycle5Problems(): string[] {
  const p: string[] = [];
  const c = cycle5Counts();
  if (c.camera.gapBefore !== 49) p.push(`camera gapBefore ${c.camera.gapBefore} != 49`);
  if (c.camera.gapBefore !== c.camera.catalogNew + c.camera.gapAfter)
    p.push('camera parts do not sum');
  if (c.property.total !== c.property.catalogNew + c.property.faded + c.property.gap)
    p.push('property parts do not sum');
  if (c.probes.fail + c.probes.failCarried429 !== c.probes.total)
    p.push('probe verdicts do not sum');
  const hunted = [...CAMERA_HUNT_CYCLE5, ...CAMERA_NO_FIND_CYCLE5].map((r) => r.country);
  if (new Set(hunted).size !== hunted.length) p.push('duplicate camera hunt country');
  for (const country of hunted)
    if (!CAMERA_GAP49.includes(country)) p.push(`${country} was not in gap49`);
  for (const r of [...CAMERA_HUNT_CYCLE5, ...PROPERTY_HUNT_CYCLE5]) {
    if (!r.url.startsWith('https://')) p.push(`${r.country} url not https`);
    if (/[?&](api[_-]?key|token|secret|password)=/i.test(r.url))
      p.push(`${r.country} secret-shaped url`);
  }
  const cmcCalls = PROBE_RECHECKS_CYCLE5_20270102
    .filter((e) => (e.action as string) === 'coinmarketcap.keyless')
    .reduce((n, e) => n + e.upstreamCalls, 0);
  if (cmcCalls !== 0) p.push('CMC must be 0 calls (429 no retry)');
  for (const e of PROBE_RECHECKS_CYCLE5_20270102) {
    if (e.upstreamCalls > 1) p.push(`${e.action}: >1 upstream call`);
    if (!(e.evidence as string) || !(e.nextStep as string))
      p.push('probe missing evidence/nextStep');
  }
  return p;
}

/* Jan2 2027 cycle4 Lane E: camera gap50 + property gap3
 * lawful hunts + dated probe rechecks owed (who/unesco/
 * wikivoyage/gdelt/copernicus; CMC 429 NO retry, 0 calls).
 * DISCOVERED only, official/operator/aggregator link-out,
 * no scraping/copying/signup/key, execution DISABLED,
 * connected/live 0. URLs verbatim from Jan2 search results.
 * No shared registry/handler edits: integrator folds later. */
import { CAMERA_GAP_53_BUCKETS } from './gap-fill-20270101.ts';

export const CYCLE4_DATE = '2027-01-02' as const;
export const CYCLE4_EXECUTION = 'DISABLED' as const;

/* Camera: 53 buckets (gap-fill Jan1) minus catalog-closed
 * Madagascar (cycle2) + Lesotho/Angola (cycle3) = gap50.
 * Faded candidates (PNG/Mozambique cycle3) stay inside. */
const CLOSED_BEFORE = ['Madagascar', 'Lesotho', 'Angola'] as const;
export const CAMERA_GAP50: string[] = CAMERA_GAP_53_BUCKETS
  .flatMap((b) => [...b.countries])
  .filter((c) => !(CLOSED_BEFORE as readonly string[]).includes(c));

/* Hunt Jan2: only Qatar is catalog-grade (dated aggregator
 * page, named place, stream embed at source). Aggregator
 * SEO pages with unnamed third-party operators and
 * conflicting no-webcam indexes = FADED candidate, never
 * closing. Traffic gap stays everywhere; stills NEAR-LIVE
 * at best, never LIVE; enforcement feeds refused. */
export const CAMERA_HUNT_CYCLE4 = [
  { country: 'Qatar', name: 'Downtown Doha / Doha Bay cam (Cruising Earth port-webcam page)',
    kind: 'city/tourist', state: 'CATALOG_LINK_OUT',
    url: 'https://www.cruisingearth.com/port-webcams/middle-east/doha-qatar/',
    note: 'Aggregator page dated Sat Jan 02 2027 +03 in search crawl, rotating Doha Bay/skyline view, stream at source only, operator direct URL unverified, no recording/scraping; traffic gap stays' },
  { country: 'Bhutan', name: 'CityHotel Thimphu cam (city-webcams aggregator; Le Meridien sibling page http-only)',
    kind: 'city/tourist', state: 'FADED_INERT',
    url: 'https://city-webcams.com/bhutan/cityhotel-thimphu',
    note: 'Aggregator says third-party operated, operator unnamed, template status claims; candidate only, does NOT close gap' },
  { country: 'Brunei', name: 'Bandar Seri Begawan cam (city-webcams aggregator)',
    kind: 'city', state: 'FADED_INERT',
    url: 'https://city-webcams.com/bruneidarussalam/bandar-seri-begawan',
    note: 'Aggregator third-party unnamed; other indexes say no webcam located / none within 200km — conflict unresolved, does NOT close gap' },
  { country: 'Myanmar', name: 'Yangon downtown cam (city-webcams aggregator)',
    kind: 'city', state: 'FADED_INERT',
    url: 'https://city-webcams.com/myanmar/yangon-downtown',
    note: 'Aggregator third-party unnamed, stale sibling pages; candidate only, does NOT close gap' },
  { country: 'Uganda', name: 'Windy weather/scenic still via GodsView index',
    kind: 'weather', state: 'FADED_INERT',
    url: 'https://godsviewai.com/live-cameras/in/uganda',
    note: 'Index updated Jan 1 2027: 1 public camera, 0 live video, stills only, operator unnamed; candidate only, does NOT close gap' },
] as const;
export const CAMERA_NO_FIND_CYCLE4 = [
  { country: 'Kuwait', reason: 'Search found only social/drone clips, no public operator cam; internal enforcement refused; stays GAP' },
  { country: 'eSwatini', reason: 'No live camera within 200km of Ezulwini per index; drone/sport clips only; stays GAP' },
  { country: 'Suriname', reason: 'Windfinder overview only, index says 0 public cameras within 30km of Paramaribo; stays GAP' },
] as const;

/* Property gap3 (cycle3): Guinea-Bissau/Kiribati/North Korea.
 * Afrirentals country page = named platform but listings/
 * verification unverified = FADED. Kiribati finds were
 * SEO/demo/Facebook-only (demo agent refused Jan1, still
 * demo). North Korea: no private land ownership, UN/US/EU
 * sanctions ban new investment/joint ventures — no lawful
 * platform exists; UNCTAD law text is background only. */
export const PROPERTY_HUNT_CYCLE4 = [
  { country: 'Guinea-Bissau', name: 'Afrirentals Guinea-Bissau listings page',
    state: 'FADED_INERT', url: 'https://afrirentals.com/page/real-estate-listings-in-guinea-bissau',
    note: 'Named platform country page (Bissau/Bijagos), crawled ~5d ago; verified-listing claims unproven, local agencies still Facebook-only (REVU); faded until operator/terms/listings verified, link-out only, no listings held' },
] as const;
export const PROPERTY_GAP_STILL_CYCLE4 = [
  { country: 'Kiribati', reason: 'No MLS/agency site: Facebook-only, SEO directories with invented stats, demo-only agent (Econarca pilot, test USDC) refused; stays GAP' },
  { country: 'North Korea', reason: 'State/collective land only, no lawful public property market; UN sanctions ban joint ventures/new investment; stays GAP, background law: https://investmentpolicy.unctad.org/investment-laws/laws/173/korea-dem-people-s-rep-of-foreign-investment-law' },
] as const;

/* Dated probe rechecks 2027-01-02: each leg called ONCE
 * through the exact wired handler (handleKeyless20270101Leg,
 * real fetch, fixed upstream host), 5s pacing, no retry.
 * Handler fixes already in tree (who SpatialDim, unesco
 * records[], wikivoyage query.search[]) — fixture-only
 * until this recheck. Envelope body counts were not
 * captured (Response object), so handlerCount = null
 * UNKNOWN, never 0-filled; 200 = finish() reached with a
 * rows array (shape mismatch would be 502). Direct only:
 * never LIVE, gateway/Deploy Preview probe still owed
 * (401 wall), leg census stays CONFIGURED_UNTESTED until
 * integrator folds. CMC: NOT called, 429 hard stop carried. */
export const PROBE_RECHECKS_20270102 = [
  { action: 'who.indicator', verdict: 'CONNECTION_TESTED_DIRECT', handlerStatus: 200,
    handlerCount: null, elapsedMs: 2163, upstreamCalls: 1,
    evidence: 'WHOSIS_000001/USA via SpatialDim filter: handler 200 (Jan1 was upstream 400 SpatialDimension); count UNKNOWN not captured',
    nextStep: 'Integrator folds + dated gateway probe via authorized preview; estimates, never LIVE/medical advice' },
  { action: 'unesco.indicator', verdict: 'CONNECTION_TESTED_DIRECT', handlerStatus: 200,
    handlerCount: null, elapsedMs: 1017, upstreamCalls: 1,
    evidence: 'CR.1/USA: handler 200, records[] extractor in tree; count UNKNOWN not captured (Jan1 shape-gap 1 empty row)',
    nextStep: 'Integrator folds + dated gateway probe via authorized preview; periodic stats, never LIVE' },
  { action: 'wikivoyage.search', verdict: 'CONNECTION_TESTED_DIRECT', handlerStatus: 200,
    handlerCount: null, elapsedMs: 1059, upstreamCalls: 1,
    evidence: 'search Bronx limit5: handler 200, query.search[] extractor in tree; count UNKNOWN not captured (Jan1 row was {batchcomplete} only)',
    nextStep: 'Integrator folds + dated gateway probe via authorized preview; CC BY-SA, community guide may be stale' },
  { action: 'gdelt.articles', verdict: 'FAIL', handlerStatus: 502,
    handlerCount: null, elapsedMs: 10001, upstreamCalls: 1,
    evidence: 'query=Bronx maxrecords=5: no response inside 10s gateway timeout again, handler 502, no retry',
    nextStep: 'Stays FAIL/CONFIGURED_UNTESTED; per-leg timeout review (shared) before any single later dated recheck; pacing 1/5s' },
  { action: 'copernicus.stac', verdict: 'CONNECTION_TESTED_DIRECT', handlerStatus: 200,
    handlerCount: null, elapsedMs: 5850, upstreamCalls: 1,
    evidence: 'POST sentinel-2-l2a limit=3: handler 200 inside timeout (Jan1 timed out at 10122ms); count UNKNOWN not captured',
    nextStep: 'Integrator folds + dated gateway probe via authorized preview; scene metadata only, never LIVE view' },
  { action: 'coinmarketcap.keyless', verdict: 'FAIL_CARRIED_429_NO_RETRY', handlerStatus: null,
    handlerCount: null, elapsedMs: null, upstreamCalls: 0,
    evidence: 'Carried Jan1 FAIL 429 hard stop; NOT re-probed Jan2 per instruction; licence UNKNOWN, never sole provider',
    nextStep: 'Later dated recheck only on owner/integrator say-so, never a retry loop' },
] as const;

export function cycle4Counts() {
  const camCatalog = CAMERA_HUNT_CYCLE4.filter((r) => r.state === 'CATALOG_LINK_OUT').length;
  const camFaded = CAMERA_HUNT_CYCLE4.length - camCatalog;
  const propFaded = PROPERTY_HUNT_CYCLE4.length;
  const by = (v: string) => PROBE_RECHECKS_20270102.filter((e) => e.verdict === v).length;
  return {
    camera: { gapBefore: CAMERA_GAP50.length, catalogNew: camCatalog,
      fadedCandidates: camFaded, noFind: CAMERA_NO_FIND_CYCLE4.length,
      gapAfter: CAMERA_GAP50.length - camCatalog, trafficGapClosed: 0 },
    property: { gapBefore: 3, catalogNew: 0, fadedNew: propFaded,
      gapAfter: PROPERTY_GAP_STILL_CYCLE4.length },
    probes: { total: PROBE_RECHECKS_20270102.length,
      connectionTestedDirect: by('CONNECTION_TESTED_DIRECT'),
      fail: by('FAIL'), failCarried429: by('FAIL_CARRIED_429_NO_RETRY'),
      upstreamCalls: PROBE_RECHECKS_20270102.reduce((n, e) => n + e.upstreamCalls, 0),
      gatewayProbeOwed: PROBE_RECHECKS_20270102.length },
    connected: 0, live: 0, execution: CYCLE4_EXECUTION,
  };
}

export function cycle4Problems(): string[] {
  const p: string[] = [];
  const c = cycle4Counts();
  if (c.camera.gapBefore !== 50) p.push(`camera gapBefore ${c.camera.gapBefore} != 50`);
  if (c.camera.gapBefore !== c.camera.catalogNew + c.camera.gapAfter)
    p.push('camera parts do not sum');
  if (c.property.gapBefore !== c.property.catalogNew + c.property.fadedNew + c.property.gapAfter)
    p.push('property parts do not sum');
  if (c.probes.connectionTestedDirect + c.probes.fail + c.probes.failCarried429 !== c.probes.total)
    p.push('probe verdicts do not sum');
  const hunted = [...CAMERA_HUNT_CYCLE4, ...CAMERA_NO_FIND_CYCLE4].map((r) => r.country);
  if (new Set(hunted).size !== hunted.length) p.push('duplicate camera hunt country');
  for (const country of hunted)
    if (!CAMERA_GAP50.includes(country)) p.push(`${country} was not in gap50`);
  for (const r of [...CAMERA_HUNT_CYCLE4, ...PROPERTY_HUNT_CYCLE4]) {
    if (!r.url.startsWith('https://')) p.push(`${r.country} url not https`);
    if (/[?&](api[_-]?key|token|secret|password)=/i.test(r.url))
      p.push(`${r.country} secret-shaped url`);
  }
  const cmcCalls = PROBE_RECHECKS_20270102
    .filter((e) => (e.action as string) === 'coinmarketcap.keyless')
    .reduce((n, e) => n + e.upstreamCalls, 0);
  if (cmcCalls !== 0) p.push('CMC must be 0 calls (429 no retry)');
  for (const e of PROBE_RECHECKS_20270102) {
    if (e.upstreamCalls > 1) p.push(`${e.action}: >1 upstream call`);
    const testedWithout200: boolean =
      e.verdict === 'CONNECTION_TESTED_DIRECT' && (e.handlerStatus as number | null) !== 200;
    if (testedWithout200) p.push('tested-direct probe without handler 200');
    if (!(e.evidence as string) || !(e.nextStep as string))
      p.push('probe missing evidence/nextStep');
  }
  return p;
}

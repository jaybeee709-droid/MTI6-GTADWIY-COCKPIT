/* Jan2 2027 cycle6 Lane B (light audit, base fd8e683):
 * camera gap48 + property faded1/gap2 lawful hunts +
 * gdelt FAIL status (3rd dated, carried, 0 calls this
 * cycle; CMC 429 NO retry, 0 calls). DISCOVERED only,
 * official/operator/aggregator link-out, no scraping/
 * copying/signup/key, execution DISABLED, connected/
 * live 0. URLs verbatim from Jan2 search results.
 * No shared registry/handler edits: integrator folds. */
import { CAMERA_GAP49 } from './cycle5-gaps-probes-20270102.ts';

export const CYCLE6_DATE = '2027-01-02' as const;
export const CYCLE6_EXECUTION = 'DISABLED' as const;

/* Camera: cycle5 gap49 minus catalog-closed Mongolia
 * (traffic) = gap48. Faded candidates from cycle4/5
 * (Bhutan/Brunei/Myanmar/Uganda/PNG/Bangladesh/Cameroon)
 * stay inside gap48. */
export const CAMERA_GAP48: string[] = CAMERA_GAP49
  .filter((c) => c !== 'Mongolia');

/* Hunt Jan2 cycle6: NO catalog-grade find. Every fresh
 * candidate was an unnamed-third-party aggregator page
 * with template status claims, or (Mozambique) a named
 * operator whose camera location conflicts across
 * sources. All FADED, none closes the gap; enforcement/
 * facial-recognition feeds refused throughout. */
export const CAMERA_HUNT_CYCLE6 = [
  { country: 'Mozambique', name: 'APOPO rat-colony cam claimed Maputo (worldcam aggregator; operator herorats/APOPO)',
    kind: 'wildlife', state: 'FADED_INERT',
    url: 'https://worldcam.tv/de/webcam/apopo-rat-colony-webcam-maputo-mozambique',
    note: 'Aggregator crawled 5d ago names operator herorats + official player, free no account, BUT location conflicts: APOPO training centre is Morogoro Tanzania and its stream description places ambassador rat Aziz in the US; Maputo siting unproven, candidate only, does NOT close gap, never LIVE in MTI6' },
  { country: 'Cuba', name: 'Havana Malecon cam (city-webcams aggregator)',
    kind: 'city/coastal', state: 'FADED_INERT',
    url: 'https://city-webcams.com/cuba/a-100-metros-del-malecon?l=en',
    note: 'Aggregator crawled 2d ago says third-party operated, operator unnamed, template status claims; SEO directory pages claim municipal/port roles without a named operator; candidate only, does NOT close gap' },
  { country: 'Gambia', name: 'Kotu Beach cam, Greater Banjul (city-webcams aggregator)',
    kind: 'beach', state: 'FADED_INERT',
    url: 'https://city-webcams.com/gambia/kotu-beach',
    note: 'Aggregator crawled 11d ago, GPS given, third-party operated operator unnamed, template status claims; candidate only, does NOT close gap' },
  { country: 'Haiti', name: 'Port-au-Prince cam (city-webcams aggregator)',
    kind: 'city', state: 'FADED_INERT',
    url: 'https://city-webcams.com/haiti/port-au-prince',
    note: 'Aggregator crawled 2d ago third-party unnamed vs GodsView index updated 2027-01-01: 0 public cameras within 30km of Port-au-Prince and Monde du Voyage 0 listed; conflict unresolved, does NOT close gap' },
] as const;
export const CAMERA_NO_FIND_CYCLE6 = [
  { country: 'Timor-Leste', reason: 'GodsView updated 2027-01-01: 0 public cameras within 30km of Dili; Windfinder Metinaro overview only, Areia Branca page says no webcam; stays GAP' },
  { country: 'Sierra Leone', reason: 'Directory Jan2: no live cameras listed for Sierra Leone; Windfinder Freetown overview only, no named operator cam found; stays GAP' },
  { country: 'Liberia', reason: 'Directory Jan2: no live cameras listed for Liberia; Monrovia hits resolve to Monrovia US / Costa Rica Liberia, not Liberia; stays GAP' },
] as const;

/* Property faded1/gap2 rechecked Jan2 cycle6: Guinea-
 * Bissau Afrirentals page still up (crawled 5d ago) with
 * verified-listing claims still unproven (cycle5: terms/
 * about admit platform cannot verify every listing, no
 * agents found); stays FADED. Kiribati: SEO directory
 * still invents 2,814 agents, Econarca Naidu Homes still
 * demo pilot test-USDC, generic classifieds only; stays
 * GAP. North Korea carried: no lawful public property
 * market, sanctions; stays GAP. */
export const PROPERTY_HUNT_CYCLE6 = [
  { country: 'Guinea-Bissau', name: 'Afrirentals Guinea-Bissau listings page (recheck)',
    state: 'FADED_INERT', url: 'https://afrirentals.com/page/real-estate-listings-in-guinea-bissau',
    note: 'Jan2 cycle6 recheck: page crawled 5d ago, Bissau/Bijagos + 2025 price table, verified claims still unproven per cycle5 terms/about read; stays faded/inert, link-out only, no listings held' },
] as const;
export const PROPERTY_GAP_STILL_CYCLE6 = [
  { country: 'Kiribati', reason: 'Jan2 cycle6 recheck: SEO directory still 2,814 invented agents, Econarca Naidu Homes demo pilot test-USDC only, generic classifieds (Wropo/Mashlist/Agentiz) no local agency; stays GAP' },
  { country: 'North Korea', reason: 'Carried cycle4/5: state/collective land only, no lawful public property market; UN sanctions ban joint ventures/new investment; stays GAP' },
] as const;

/* Probe status 2027-01-02 cycle6: NO upstream calls.
 * gdelt.articles stands at 3rd dated FAIL (Jan1 +
 * cycle4 502/10001ms + cycle5 502/10011ms, 10s gateway
 * timeout each Jan2); per-leg timeout review (shared)
 * owed before any single later dated recheck. CMC:
 * NOT called, 429 hard stop carried, 0 calls. Legs stay
 * CONFIGURED_UNTESTED, gateway/Deploy Preview probe
 * still owed (401 wall), never LIVE. */
export const PROBE_STATUS_CYCLE6_20270102 = [
  { action: 'gdelt.articles', verdict: 'FAIL_CARRIED_3RD_DATED', handlerStatus: 502,
    handlerCount: null, elapsedMs: 10011, upstreamCalls: 0,
    evidence: '3rd dated FAIL stands from cycle5 (query=Bronx limit=5, 502 UPSTREAM_ERROR NO_DATA inside 10s timeout); not re-probed cycle6, 0 calls, no retry',
    nextStep: 'Stays FAIL/CONFIGURED_UNTESTED; per-leg timeout review (shared) before any single later dated recheck; pacing 1/5s, cache 15m' },
  { action: 'coinmarketcap.keyless', verdict: 'FAIL_CARRIED_429_NO_RETRY', handlerStatus: null,
    handlerCount: null, elapsedMs: null, upstreamCalls: 0,
    evidence: 'Carried Jan1 FAIL 429 hard stop through cycle4+5+6; NOT re-probed Jan2 per instruction; licence UNKNOWN, never sole provider',
    nextStep: 'Later dated recheck only on owner/integrator say-so, never a retry loop' },
] as const;

export function cycle6Counts() {
  const camCatalog = CAMERA_HUNT_CYCLE6.filter((r) => (r.state as string) === 'CATALOG_LINK_OUT').length;
  const camFaded = CAMERA_HUNT_CYCLE6.length - camCatalog;
  const by = (v: string) => PROBE_STATUS_CYCLE6_20270102.filter((e) => e.verdict === v).length;
  return {
    camera: { gapBefore: CAMERA_GAP48.length, catalogNew: camCatalog,
      fadedCandidates: camFaded, noFind: CAMERA_NO_FIND_CYCLE6.length,
      gapAfter: CAMERA_GAP48.length - camCatalog, trafficGapClosed: 0 },
    property: { total: PROPERTY_HUNT_CYCLE6.length + PROPERTY_GAP_STILL_CYCLE6.length,
      catalogNew: 0, faded: PROPERTY_HUNT_CYCLE6.length,
      gap: PROPERTY_GAP_STILL_CYCLE6.length },
    probes: { total: PROBE_STATUS_CYCLE6_20270102.length,
      failCarried3rdDated: by('FAIL_CARRIED_3RD_DATED'),
      failCarried429: by('FAIL_CARRIED_429_NO_RETRY'),
      upstreamCalls: PROBE_STATUS_CYCLE6_20270102.reduce((n, e) => n + e.upstreamCalls, 0),
      gatewayProbeOwed: 1 },
    connected: 0, live: 0, execution: CYCLE6_EXECUTION,
  };
}

export function cycle6Problems(): string[] {
  const p: string[] = [];
  const c = cycle6Counts();
  if (c.camera.gapBefore !== 48) p.push(`camera gapBefore ${c.camera.gapBefore} != 48`);
  if (c.camera.gapBefore !== c.camera.catalogNew + c.camera.gapAfter)
    p.push('camera parts do not sum');
  if (CAMERA_GAP48.includes('Mongolia') || CAMERA_GAP48.includes('Qatar'))
    p.push('closed country back in gap48');
  if (c.property.total !== c.property.catalogNew + c.property.faded + c.property.gap)
    p.push('property parts do not sum');
  if (c.probes.failCarried3rdDated + c.probes.failCarried429 !== c.probes.total)
    p.push('probe verdicts do not sum');
  if (c.probes.upstreamCalls !== 0) p.push('cycle6 must make 0 upstream calls');
  const hunted = [...CAMERA_HUNT_CYCLE6, ...CAMERA_NO_FIND_CYCLE6].map((r) => r.country);
  if (new Set(hunted).size !== hunted.length) p.push('duplicate camera hunt country');
  for (const country of hunted)
    if (!CAMERA_GAP48.includes(country)) p.push(`${country} was not in gap48`);
  for (const r of [...CAMERA_HUNT_CYCLE6, ...PROPERTY_HUNT_CYCLE6]) {
    if (!r.url.startsWith('https://')) p.push(`${r.country} url not https`);
    if (/[?&](api[_-]?key|token|secret|password)=/i.test(r.url))
      p.push(`${r.country} secret-shaped url`);
  }
  for (const e of PROBE_STATUS_CYCLE6_20270102) {
    if (e.upstreamCalls !== 0) p.push(`${e.action}: cycle6 calls must be 0`);
    if (!(e.evidence as string) || !(e.nextStep as string))
      p.push('probe missing evidence/nextStep');
  }
  return p;
}

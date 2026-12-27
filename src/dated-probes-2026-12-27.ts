/* Dated Deploy Preview probes, run sequentially 2026-12-27
 * ~04:10-04:12 EST against deploy-preview-1 (head 9849f77).
 * Catalog/read only: no inference, sessions, credits, writes.
 * CONNECTION_TESTED is for that date/leg only — never LIVE,
 * never STAR-routing authorized. First-pass payload errors in
 * our own plan (Guardian limit->pageSize, adsb radiusNm->dist,
 * Mapbox q->query) were fixed and those three rechecked once;
 * three catalog replies cut off in transit were rechecked once
 * via curl. OpenSky was not retried. */
export type DatedProbeState =
  | 'CONNECTION_TESTED' | 'MEASURED_NO_DATA' | 'AUTH_REJECTED'
  | 'NOT_CONFIGURED' | 'UPSTREAM_ERROR' | 'NOT_MEASURED_NO_ACTION';
export interface DatedProbeResult {
  id: string; provider: string; state: DatedProbeState;
  measuredAt: string; evidence: string; next: string;
}
const D = '2026-12-27';
const R = (id: string, provider: string, state: DatedProbeState,
  evidence: string, next: string): DatedProbeResult =>
  ({ id, provider, state, measuredAt: D, evidence, next });
export const DATED_PROBES_2026_12_27: DatedProbeResult[] = [
  R('simli-faces','Simli','MEASURED_NO_DATA','catalog answered, count 0','key accepted; no faces on account'),
  R('tavus-replicas','Tavus','CONNECTION_TESTED','catalog count 17','catalog only; no conversation'),
  R('anam-avatars','Anam','AUTH_REJECTED','gateway 502 AUTH_REJECTED','re-copy key dashboard-to-Netlify by NAME; never chat'),
  R('elevenlabs-voices','ElevenLabs','CONNECTION_TESTED','catalog count 21','catalog only; no synthesis'),
  R('deepgram-projects','Deepgram','CONNECTION_TESTED','catalog count 1','catalog only; no transcription'),
  R('cartesia-voices','Cartesia','CONNECTION_TESTED','catalog count 1037','catalog only; no synthesis'),
  R('guardian-search','The Guardian','CONNECTION_TESTED','1 headline result (pageSize payload)','read only'),
  R('gnews-headlines','GNews','CONNECTION_TESTED','1 headline result','read only'),
  R('courtlistener-search','CourtListener','CONNECTION_TESTED','1 case result','public observation only'),
  R('congress-bills','Congress.gov','CONNECTION_TESTED','1 bill result','read only'),
  R('census-population','Census ACS','CONNECTION_TESTED','1 state result, dated estimate','never a live count'),
  R('openweather-current','OpenWeather','CONNECTION_TESTED','current temp answered','free current only, never One Call'),
  R('openaq-locations','OpenAQ','CONNECTION_TESTED','1 station result','read only'),
  R('adsb-lol-flights','adsb.lol','CONNECTION_TESTED','40 aircraft rows (dist payload)','keyless; per-row age truth'),
  R('opensky-states','OpenSky Network','UPSTREAM_ERROR','gateway 502 UPSTREAM_ERROR, not retried','recheck later; adsb.lol carries meanwhile'),
  R('transitland-stops','Transitland','CONNECTION_TESTED','1 stop result','read only'),
  R('mta-gtfs-rt','MTA GTFS Realtime','CONNECTION_TESTED','feed bytes answered, PREDICTED','arrivals predicted, never positions'),
  R('transport-nsw','Transport for NSW','NOT_MEASURED_NO_ACTION','no gateway action existed at probe time','cameras.nsw wired same day; dated probe owed after deploy'),
  R('windy-cameras','Windy webcams','CONNECTION_TESTED','1 webcam still result','dated stills, never live video'),
  R('osrm-route','OSRM','CONNECTION_TESTED','route distance answered, PREDICTED','no live traffic'),
  R('mapbox-geocode','Mapbox','NOT_CONFIGURED','503 NOT_CONFIGURED; gateway.status mapbox presence false','place pk token as MTI6_MAPBOX_PUBLIC_TOKEN in Netlify, then recheck'),
  R('openchargemap-poi','OpenChargeMap','CONNECTION_TESTED','1 POI result','availability as reported'),
  R('tomtom-traffic','TomTom Traffic','NOT_MEASURED_NO_ACTION','no account/key/action','candidate only; OSRM carries routing'),
];
export const DATED_PROBE_COUNTS = (() => {
  const byState: Record<string, number> = {};
  for (const r of DATED_PROBES_2026_12_27) byState[r.state] = (byState[r.state] ?? 0) + 1;
  return { total: DATED_PROBES_2026_12_27.length, byState,
    connectionTested: byState.CONNECTION_TESTED ?? 0, liveClaims: 0,
    execution: 'DISABLED' as const };
})();
export function datedProbeProblems(): string[] {
  const p: string[] = []; const ids = new Set<string>();
  for (const r of DATED_PROBES_2026_12_27) {
    if (ids.has(r.id)) p.push(`dup ${r.id}`); ids.add(r.id);
    if (r.measuredAt !== D) p.push(`undated ${r.id}`);
    if (/deepseek/i.test(r.id + r.provider)) p.push('deepseek excluded');
  }
  const sum = Object.values(DATED_PROBE_COUNTS.byState).reduce((a, b) => a + b, 0);
  if (sum !== DATED_PROBE_COUNTS.total) p.push('counts do not sum');
  return p;
}

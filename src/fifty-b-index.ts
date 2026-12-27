/* Fifty lanes 11-20 (Dec 27) index: honest records for the depth
 * consumers in fifty-b-lane11..15, fifty-b-cameras (16-19) and
 * fifty-b-lane20. Every lane is consumer/plan ready and NOT_CONNECTED
 * (cameras CONSUMER_READY_UNTESTED from lanes9-12) until a dated probe
 * is recorded by the integrator. Listed/built is not connected, not
 * live, and stills are never live video. Execution disabled. */
export interface FiftyBLane {
  lane: number; id: string; label: string; module: string;
  state: 'NOT_CONNECTED' | 'CONSUMER_READY_UNTESTED' | 'PLAN_ONLY_NOT_CONNECTED';
  access: 'KEYLESS' | 'KEYLESS_GATEWAY_UA';
  buildsOn: string; probeOwed: string; truth: string;
}
export const FIFTY_B_LANES: FiftyBLane[] = [
  { lane: 11, id: 'sec-edgar', label: 'SEC EDGAR (ticker map, XBRL concept/frames, filing docs)',
    module: 'fifty-b-lane11-edgar', state: 'NOT_CONNECTED', access: 'KEYLESS_GATEWAY_UA',
    buildsOn: 'lanes5-8-lane5 submissions', probeOwed: 'Gateway probe with declared User-Agent, <=10 req/s',
    truth: 'Issuer-reported filings; observation only, no advice/execution' },
  { lane: 12, id: 'usaspending', label: 'USAspending (award search plan, extended parse, FY)',
    module: 'fifty-b-lane12-usaspending', state: 'NOT_CONNECTED', access: 'KEYLESS',
    buildsOn: 'lanes5-8-lane5 agencies/awards', probeOwed: 'Dated probe (2026-12-13 timeout on record)',
    truth: 'Obligations != outlays; null amount = NO_DATA' },
  { lane: 13, id: 'scholarly', label: 'Crossref/arXiv/OpenAlex (normalized records, dedupe, retraction flags)',
    module: 'fifty-b-lane13-scholarly', state: 'NOT_CONNECTED', access: 'KEYLESS',
    buildsOn: 'lanes5-8-lane6', probeOwed: 'Dated DOI + Atom probe; OpenAlex single probe, 429 = stop',
    truth: 'Preprints not peer-reviewed; cited-by per provider only' },
  { lane: 14, id: 'nyc-socrata', label: 'NYC Socrata (safe $where, metadata licence gate, collisions summary)',
    module: 'fifty-b-lane14-nyc-socrata', state: 'NOT_CONNECTED', access: 'KEYLESS',
    buildsOn: 'lanes5-8-lane7', probeOwed: 'Dated anonymous probe per dataset id',
    truth: 'Licence per dataset; unstated = hold, never assumed CC' },
  { lane: 15, id: 'digitraffic-marine', label: 'Digitraffic Marine (endpoint plans, fix quality, port calls)',
    module: 'fifty-b-lane15-digitraffic-marine', state: 'NOT_CONNECTED', access: 'KEYLESS',
    buildsOn: 'lanes5-8-lane8 aggregate', probeOwed: 'Dated probe with Digitraffic-User header',
    truth: 'Finland/Baltic only, CC BY 4.0; no vessel identifiers carried' },
  { lane: 16, id: 'seattle-king-cameras', label: 'Seattle/King cameras (freshness, cross-source dedupe)',
    module: 'fifty-b-cameras', state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    buildsOn: 'lanes9-12-cameras', probeOwed: 'Catalogue probe; pin Seattle image host from real rows',
    truth: 'Stills never live video; unknown age labelled UNKNOWN' },
  { lane: 17, id: 'finland-hk-cameras', label: 'Finland/HK cameras (cadence freshness, grouping)',
    module: 'fifty-b-cameras', state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    buildsOn: 'lanes9-12-cameras', probeOwed: 'Catalogue probe both sources',
    truth: 'Stills; HK No-Service frame undetectable by parser, UI labels it' },
  { lane: 18, id: 'spain-drivebc-cameras', label: 'Spain/DriveBC cameras (highway grouping, stale labels)',
    module: 'fifty-b-cameras', state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    buildsOn: 'lanes9-12-cameras', probeOwed: 'DATEX + DriveBC catalogue probe',
    truth: 'Stills; Spain excludes Catalonia/Basque at source' },
  { lane: 19, id: 'usgs-ashcam', label: 'USGS Ashcam (volcano grouping, stale labels, disclaimer)',
    module: 'fifty-b-cameras', state: 'CONSUMER_READY_UNTESTED', access: 'KEYLESS',
    buildsOn: 'lanes9-12-cameras', probeOwed: 'Ashcam catalogue probe, USGS hosts only',
    truth: 'Volcano stills, observation only — not a safety source' },
  { lane: 20, id: 'overture-themes', label: 'Overture themes (consumer routing, row gates, release age)',
    module: 'fifty-b-lane20-overture-themes', state: 'PLAN_ONLY_NOT_CONNECTED', access: 'KEYLESS',
    buildsOn: 'lanes9-12-overture', probeOwed: 'STAC catalog probe + one bbox-capped file select',
    truth: 'Monthly snapshot DELAYED never live; bulk refused; ODbL carried' },
];
export const FIFTY_B_CAN_EXECUTE = false as const;
export function fiftyBProblems(): string[] {
  const v: string[] = []; const lanes = new Set<number>();
  for (const l of FIFTY_B_LANES) {
    if (lanes.has(l.lane)) v.push(`dup-lane:${l.lane}`); lanes.add(l.lane);
    if (!l.probeOwed || !l.truth || !l.buildsOn) v.push(`thin:${l.id}`);
  }
  for (let n = 11; n <= 20; n++) if (!lanes.has(n)) v.push(`missing-lane:${n}`);
  return v;
}

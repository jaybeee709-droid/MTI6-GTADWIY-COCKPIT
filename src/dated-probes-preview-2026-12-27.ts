/* Dated Deploy Preview probes, second batch 2026-12-27
 * ~08:35 EST (parent record): the 15 newly wired keyless legs
 * answered on Deploy Preview — 8 database legs (API lane B)
 * + 7 camera legs (API lane C). CONNECTION_TESTED is for
 * that date/leg only — never LIVE, never STAR-routing
 * authorized. Camera stills are never live video; Seattle
 * answered LOCATION_ONLY (no image field, still URL never
 * derived). No counts are claimed here beyond "answered":
 * the parent record named the legs, not row counts.
 * Execution DISABLED. */
export type PreviewProbeScope = 'DATA' | 'STILLS' | 'LOCATION_ONLY';
export interface PreviewProbeResult {
  id: string; action: string; provider: string;
  state: 'CONNECTION_TESTED'; scope: PreviewProbeScope;
  measuredAt: '2026-12-27'; evidence: string; next: string;
}
const E = 'answered on Deploy Preview 2026-12-27 ~08:35 EST (parent record)';
const R = (id: string, action: string, provider: string,
  scope: PreviewProbeScope, next: string): PreviewProbeResult =>
  ({ id, action, provider, state: 'CONNECTION_TESTED', scope,
    measuredAt: '2026-12-27', evidence: E, next });
export const DATED_PROBES_PREVIEW_2026_12_27: PreviewProbeResult[] = [
  R('edgar-submissions','edgar.submissions','SEC EDGAR','DATA','issuer-reported filings; fair access, 429 hard stop'),
  R('usaspending-awards','usaspending.awards','USAspending.gov','DATA','obligations != outlays; null amount = NO_DATA'),
  R('nyc-socrata','nyc.socrata','NYC Open Data (Socrata)','DATA','licence per dataset; unstated = hold'),
  R('digitraffic-marine','digitraffic.marine','Digitraffic Marine','DATA','CC BY 4.0; aggregate only, no vessel identifiers'),
  R('crossref-work','crossref.work','Crossref','DATA','retracted null = UNKNOWN; cited-by Crossref-only'),
  R('arxiv-search','arxiv.search','arXiv','DATA','preprints not peer-reviewed'),
  R('openalex-work','openalex.work','OpenAlex','DATA','cited-by OpenAlex-reported only'),
  R('fred-csv-gateway','fred.csv','FRED public CSV','DATA','per-series licence; "." = null never zero; keyed fred.series separate, still KEY_STORED'),
  R('cameras-seattle','cameras.seattle','Seattle SDOT cameras','LOCATION_ONLY','LOCATION_ONLY: no image field; still URL never derived'),
  R('cameras-kingcounty','cameras.kingcounty','King County cameras','STILLS','dated stills, never live video'),
  R('cameras-finland','cameras.finland','Finland Digitraffic cameras','STILLS','dated stills, never live video; CC BY 4.0'),
  R('cameras-hongkong','cameras.hongkong','Hong Kong TD cameras','STILLS','2-min snapshots, never live video'),
  R('cameras-spain','cameras.spain','Spain DGT cameras','STILLS','dated stills, never live video'),
  R('cameras-drivebc','cameras.drivebc','DriveBC cameras','STILLS','dated stills, stale labelled, never live video'),
  R('cameras-ashcam','cameras.ashcam','USGS Ashcam','STILLS','dated stills, never live video; not a safety source'),
];
export const DATED_PROBES_PREVIEW_COUNTS = {
  total: DATED_PROBES_PREVIEW_2026_12_27.length,
  connectionTested: DATED_PROBES_PREVIEW_2026_12_27
    .filter((r) => r.state === 'CONNECTION_TESTED').length,
  database: DATED_PROBES_PREVIEW_2026_12_27
    .filter((r) => r.scope === 'DATA').length,
  cameras: DATED_PROBES_PREVIEW_2026_12_27
    .filter((r) => r.scope !== 'DATA').length,
  stills: DATED_PROBES_PREVIEW_2026_12_27
    .filter((r) => r.scope === 'STILLS').length,
  locationOnly: DATED_PROBES_PREVIEW_2026_12_27
    .filter((r) => r.scope === 'LOCATION_ONLY').length,
  liveClaims: 0, starRoutingAuthorized: 0,
  execution: 'DISABLED' as const,
};
export function datedProbesPreviewProblems(): string[] {
  const p: string[] = []; const ids = new Set<string>();
  for (const r of DATED_PROBES_PREVIEW_2026_12_27) {
    if (ids.has(r.id)) p.push(`dup ${r.id}`); ids.add(r.id);
    if (r.measuredAt !== '2026-12-27') p.push(`undated ${r.id}`);
    if (!r.evidence || !r.next || !r.action) p.push(`incomplete ${r.id}`);
    if (/deepseek/i.test(r.id + r.provider)) p.push('deepseek excluded');
  }
  const c = DATED_PROBES_PREVIEW_COUNTS;
  if (c.database + c.cameras !== c.total) p.push('db+cam != total');
  if (c.stills + c.locationOnly !== c.cameras) p.push('stills+location != cameras');
  const sea = DATED_PROBES_PREVIEW_2026_12_27
    .find((r) => r.action === 'cameras.seattle');
  if (!sea || sea.scope !== 'LOCATION_ONLY') p.push('seattle not LOCATION_ONLY');
  return p;
}
export function datedProbesPreviewCanExecute(): false { return false; }

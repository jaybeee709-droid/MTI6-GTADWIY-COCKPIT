/* SA+NA world traffic cameras, lane A hunt 2026-12-29.
 * All 31 spine rows (SA 13 + NA 18): 29 prior NO_DATA_GAP
 * re-hunted + Canada/USA wired recheck (no SA/NA country was
 * catalog/faded; subnational faded inside Canada note).
 * Classes/labels match research2928-worldcams. Reachable is
 * not licensed; licence UNVERIFIED where only a portal was
 * confirmed. Stills NEAR-LIVE_STILL, never live video. No
 * enforcement/surveillance/face/plate sources wired or
 * catalogued as viewing; they are named only as gap reasons.
 * Integrator: merge these rows over research2928 overrides;
 * do not lazy-load eagerly (bundle ceilings unchanged). */
export type SaNaCamClass = 'WIRED_KEYLESS' | 'CATALOG_OFFICIAL_LINK'
  | 'KEYED_OR_AGREEMENT_FADED' | 'NO_DATA_GAP';
export interface SaNaCamRow {
  country: string; region: 'SA' | 'NA'; cls: SaNaCamClass;
  provider: string; url: string; licence: string;
  label: 'NEAR-LIVE_STILL' | 'LINK_OUT' | 'LOCATION_ONLY' | 'NONE';
  note: string; action: string | null;
}
export const WORLDCAMS2_SA_NA_NEW_ACTIONS = [
  'cameras.medellin', 'cameras.ottawa',
] as const;
type T = [string, 'SA' | 'NA', SaNaCamClass, string, string, string,
  SaNaCamRow['label'], string, string | null];
const R: T[] = [
  ['Argentina', 'SA', 'NO_DATA_GAP', 'GCBA Centro de Monitoreo / AUSA / Vialidad Nacional', 'https://data.buenosaires.gob.ar/group/movilidad?groups=movilidad&license_id=CC-BY-2.5-AR&organization=jefatura-de-gabinete-de-ministros', 'CC BY 2.5 AR locations only; image licence UNVERIFIED', 'NONE', 'Searched 2026-12-29: BA Data + AUSA. Only fixed vehicle-control (enforcement) camera locations + internal monitoring; no public traffic-image portal/API verified. Enforcement excluded.', null],
  ['Bolivia', 'SA', 'NO_DATA_GAP', 'ABC (Administradora Boliviana de Carreteras) / GAMLP La Paz', 'https://www.oopp.gob.bo/nota_prensa/reportan-transitabilidad-normal-en-las-carreteras-del-pais/', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: ABC transitabilidad portal + La Paz municipal cameras. Road-status portal has no cameras; city network is security videovigilancia (plate/face planned) — excluded, no public traffic feed.', null],
  ['Brazil', 'SA', 'CATALOG_OFFICIAL_LINK', 'COR-Rio (Prefeitura do Rio) / CET-SP São Paulo', 'https://cor.rio/prefeitura-do-rio-apresenta-planejamento-operacional-para-o-encontro-de-natal-e-o-rio-reveillon-2027/', 'UNVERIFIED — app/portal viewing only, no reuse licence found', 'LINK_OUT', 'COR.Rio app exposes ~8,000 Prefeitura cameras incl. traffic; CET-SP camera images linked from Observatório Mobilidade Segura. No documented keyless API/licence — link out, never scrape. DNIT/concessionaires: no open camera API verified.', null],
  ['Chile', 'SA', 'CATALOG_OFFICIAL_LINK', 'UOCT / Subsecretaría de Transportes (MTT)', 'https://www.subtrans.gob.cl/convenio-entre-mtt-anatel-y-canales-de-tv-permitira-transmitir-imagenes-de-camaras-uocvt-de-todo-el-pais/', 'Agreement-restricted (TV news use); no open licence', 'LINK_OUT', 'UOCT CCTV (374 cams first stage) shared only under MTT–ANATEL TV agreement, news programmes + MTT logo. No public API/portal viewing verified; concessionaire portals licence UNVERIFIED.', null],
  ['Colombia', 'SA', 'WIRED_KEYLESS', 'Alcaldía de Medellín SIMM via datos.gov.co', 'https://www.datos.gov.co/Transporte/C%C3%A1maras-cctv-movilidad-simm/6ic8-r398', 'Open licence per Ley 1712 de 2014 (Medellín open-data page: reuse without legal restrictions)', 'LOCATION_ONLY', 'New cameras.medellin: Socrata dataset 6ic8-r398 metadata/locations, CONFIGURED_UNTESTED, schema probe owed. SIMM mapas images (refresh ~3 min) stay link-out at medellin.gov.co/SIMM/mapas; fotodetección/Salva Vidas enforcement excluded. Bogotá Salvavidas = enforcement, excluded.', 'cameras.medellin'],
  ['Ecuador', 'SA', 'NO_DATA_GAP', 'AMT Quito / ATM Guayaquil / ECU 911 / ANT', 'https://atm.gob.ec', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: AMT/ATM/ECU911/ANT. Networks are internal management + fotomulta/LPR enforcement; no public traffic-camera viewing portal or open dataset verified.', null],
  ['Falkland Is.', 'SA', 'NO_DATA_GAP', 'Falkland Islands Government (Public Works) / RFIP', 'UNKNOWN', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: FIG/Stanley webcam + road authority. Only nature/harbour webcams found; no traffic-camera system or official feed verified.', null],
  ['Guyana', 'SA', 'NO_DATA_GAP', 'Ministry of Public Works / NDMA + Guyana Police Force (SRIS)', 'UNKNOWN', 'Enforcement system, no public catalog', 'NONE', 'Searched 2026-12-29: Public Works smart signals + SRIS. SRIS is automated speed enforcement with e-tickets — excluded; Heroes Highway signal cameras internal, no public feed.', null],
  ['Paraguay', 'SA', 'NO_DATA_GAP', 'Municipalidad de Asunción ATMS / Policía Nacional 911 / MOPC', 'https://www.asuncion.gov.py/transito/interconexion-entre-camaras-del-sistema-911-de-la-policia-nacional-y-de-atms-de-la-comuna-capitalina-fortalecera-la-seguridad-y-la-gestion-del-trafico', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: Asunción ATMS/PMT + MOPC. ~230 municipal + 600 police-911 cameras interconnected internally, plate/face detection stated — excluded; no public viewing/API.', null],
  ['Peru', 'SA', 'NO_DATA_GAP', 'Sutran / ATU Lima-Callao / MTC', 'https://www.gob.pe/institucion/sutran/noticias/1461350-fen-sutran-alerta-situacion-de-las-vias-nacionales-con-mapa-interactivo', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: Sutran alert map + ATU. Official map is incident alerts, not cameras; ATU/municipal camera networks internal, no public feed/API verified.', null],
  ['Suriname', 'SA', 'NO_DATA_GAP', 'Ministry of Public Works / Korps Politie Suriname', 'UNKNOWN', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: Paramaribo traffic cameras + police. No public cameras indexed near Paramaribo and no official traffic-camera portal found.', null],
  ['Uruguay', 'SA', 'CATALOG_OFFICIAL_LINK', 'Intendencia de Montevideo CGM / MTOP', 'https://montevideo.gub.uy/tipo/area-tematica/movilidad/gestion-de-la-movilidad/camaras-de-monitoreo-del-transito', 'UNVERIFIED — recordings by formal request only', 'LOCATION_ONLY', 'Official page lists 239 traffic-monitoring cameras at 100+ points by zone; footage requestable up to 7 days after an incident, no live public images/API. Montevideo CKAN publishes vehicle-count sensors (dag-uy), not camera images.', null],
  ['Venezuela', 'SA', 'NO_DATA_GAP', 'INTT (Sistema Caminante) / PNB Tránsito', 'UNKNOWN', 'Enforcement/LPR system, no public catalog', 'NONE', 'Searched 2026-12-29: INTT Caminante + Caracas autopistas. Camera/LPR/radar network is enforcement-framed; no official public viewing portal or open dataset verified.', null],
  ['Bahamas', 'NA', 'NO_DATA_GAP', 'Road Traffic Department / Royal Bahamas Police Force', 'UNKNOWN', 'Surveillance system, no public catalog', 'NONE', 'Searched 2026-12-29: Bahamas road-traffic cameras. Nassau CCTV expansion is police surveillance with plate/face recognition — excluded; no public traffic feed.', null],
  ['Belize', 'NA', 'NO_DATA_GAP', 'Ministry of Works and Transport / Belize Police Department', 'https://www.pressoffice.gov.bz/surveillance-cameras-to-boost-public-safety-and-security-in-belize-city/', 'Surveillance system, no public catalog', 'NONE', 'Searched 2026-12-29: Belize traffic/surveillance cameras. 50 Belize City PTZ cameras are police crime-evidence system — excluded; no DOT traffic-camera feed verified.', null],
  ['Canada', 'NA', 'WIRED_KEYLESS', 'DriveBC / Ontario 511 / Toronto / Calgary / Québec 511 / City of Ottawa', 'https://traffic.ottawa.ca/opendata', 'Per-agency: OGL-BC/Ontario/Toronto, Calgary OGL v2.1, Québec CC BY 4.0 metadata; Ottawa licence UNVERIFIED on traffic page (FAQ permits developer reuse)', 'NEAR-LIVE_STILL', 'Rechecked 2026-12-29. Existing drivebc/calgary/quebec legs stand. New cameras.ottawa: documented keyless camera-location JSON, CONFIGURED_UNTESTED; Ottawa images need free certificate (owner-tap faded). AB/MB/NB/NL/YT 511 APIs require free developer key (official docs rechecked AB/MB) — faded queue, images never derived from /map/Cctv paths.', 'cameras.ottawa'],
  ['Costa Rica', 'NA', 'NO_DATA_GAP', 'MOPT / COSEVI / CONAVI / Ruta 27 concessionaire', 'UNKNOWN', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: MOPT/COSEVI/CONAVI + Ruta 27. Camera use is incident/enforcement; 600-camera fotomulta system delayed to 2028. No official public viewing portal/API verified (third-party mosaic claims uncorroborated).', null],
  ['Cuba', 'NA', 'NO_DATA_GAP', 'MITRANS / Policía Nacional Revolucionaria (Tránsito)', 'UNKNOWN', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: Havana/Cuba traffic cameras official. No official public traffic-camera portal, dataset, or feed found.', null],
  ['Dominican Rep.', 'NA', 'NO_DATA_GAP', 'INTRANT Centro de Control de Tráfico / DIGESETT / 911', 'https://presidencia.gob.do/noticias/intrant-restringe-circulacion-de-vehiculos-pesados-y-establece-refuerzo-en-los-controles', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: INTRANT/DIGESETT. Signal control centre + 911 videovigilancia + highway radars are internal/enforcement; INTRANT itself points drivers to Waze. No public camera feed/API.', null],
  ['El Salvador', 'NA', 'NO_DATA_GAP', 'Viceministerio de Transporte (VMT)', 'UNKNOWN', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: VMT cámaras. VMT publishes monitoring-grid clips on social media only; no official public camera portal/dataset/API verified.', null],
  ['Greenland', 'NA', 'NO_DATA_GAP', 'Naalakkersuisut / Kommuneqarfik Sermersooq', 'UNKNOWN', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: Nuuk road/traffic cameras. Public cameras found are airport/port/town webcams, not a road-authority traffic system; no official traffic feed verified.', null],
  ['Guatemala', 'NA', 'NO_DATA_GAP', 'EMETRA / PMT municipal / PROVIAL', 'https://guatemala.gob.gt/provial-incorpora-camaras-corporales-y-promueve-la-prevencion-de-accidentes-viales-durante-las-fiestas-de-fin-de-ano/', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: PMT/EMETRA/PROVIAL. Municipal monitoring shown via social clips/apps; no state open traffic-camera mosaic, dataset, or API verified. PROVIAL bodycams excluded.', null],
  ['Haiti', 'NA', 'NO_DATA_GAP', 'MTPTC / Police Nationale d’Haïti', 'UNKNOWN', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: Port-au-Prince traffic cameras official. No public cameras indexed within 30 km and no official traffic-camera portal found.', null],
  ['Honduras', 'NA', 'NO_DATA_GAP', 'DNVT Policía Nacional / Sistema 911 / IHTT', 'https://policianacional.gob.hn/dnvt/page/4/', 'Enforcement system, no public catalog', 'NONE', 'Searched 2026-12-29: DNVT/911 cámaras. ~6,900 911 videovigilancia cameras being used for electronic fines — enforcement excluded; no public traffic viewing/API.', null],
  ['Jamaica', 'NA', 'NO_DATA_GAP', 'National Works Agency Traffic Management Centre', 'https://jis.gov.jm/traffic-management-centre-ensures-improved-flow/', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: NWA cameras. Kingston/Montego Bay feeds go to internal control room + police; private aggregators are not official. No public NWA camera portal/API verified.', null],
  ['Mexico', 'NA', 'NO_DATA_GAP', 'SICT / CAPUFE / C5 CDMX', 'https://www.c5.cdmx.gob.mx/canales-de-atencion-emergencias/camaras-de-videovigilancia', 'UNVERIFIED; C5 camera locations partly classified/reserved', 'NONE', 'Searched 2026-12-29: datos.gob.mx SICT/CAPUFE + CDMX C5 + Guadalajara/Monterrey. Open data has traffic counts, no cameras; C5 is security videovigilancia with reserved geolocation — excluded. No national 511-style public feed verified.', null],
  ['Nicaragua', 'NA', 'NO_DATA_GAP', 'Policía Nacional Tránsito / MTI', 'UNKNOWN', 'Enforcement system, no public catalog', 'NONE', 'Searched 2026-12-29: Managua/Nicaragua cámaras tránsito. Reported systems are speed radars/electronic control points — enforcement excluded; no public viewing portal/API.', null],
  ['Panama', 'NA', 'NO_DATA_GAP', 'ATTT / ENA Corredores', 'UNKNOWN', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: ATTT/ENA cámaras. ATTT camera history is foto-multa/concession enforcement; no official public traffic-camera viewing portal or open dataset verified.', null],
  ['Puerto Rico', 'NA', 'CATALOG_OFFICIAL_LINK', 'ACT / DTOP ITS (Centro de Manejo al Tránsito)', 'https://its.act.pr.gov/es/TrafficControlSystem.aspx', 'UNVERIFIED — ACT terms silent on imagery (© ACT boilerplate reported by third parties)', 'LINK_OUT', 'ACT/DTOP ITS still cameras (San Juan metro, PR-18/22/26/52) are publicly reachable via third-party indexes, but no documented API or imagery licence verified — reachable is not licensed. Link to official ACT ITS page only; never hotlink stills until terms confirmed.', null],
  ['Trinidad and Tobago', 'NA', 'NO_DATA_GAP', 'Ministry of Works and Transport National Traffic Management Centre', 'UNKNOWN', 'UNVERIFIED', 'NONE', 'Searched 2026-12-29: MOWT traffic cameras. Centre monitors intersections/signals internally (incl. National Security CCTV link) with red-light/speed enforcement coming — excluded; private TnT TrafficNet is not official. No public MOWT feed.', null],
  ['United States of America', 'NA', 'WIRED_KEYLESS', 'State DOTs/511 (Caltrans, MDOT, UDOT, WSDOT…)', 'https://cwwp2.dot.ca.gov/documentation/cctv/cctv.htm', 'Per-agency terms; Caltrans Conditions of Use', 'NEAR-LIVE_STILL', 'Rechecked 2026-12-29: existing gateway/map legs + cameras.livetrafficcam metadata stand; no new US leg added by this lane. NYC/NY agreement-blocked, several states keyed/blocked (US matrix). Puerto Rico is its own row.', 'cameras.california'],
];
export const WORLDCAMS2_SA_NA_ROWS: SaNaCamRow[] = R.map(
  ([country, region, cls, provider, url, licence, label, note, action]) =>
    ({ country, region, cls, provider, url, licence, label, note, action }));
export function worldcams2SaNaCounts() {
  const byRegion: Record<string, { total: number; byClass: Record<string, number> }> = {};
  const byClass: Record<string, number> = {};
  for (const r of WORLDCAMS2_SA_NA_ROWS) {
    byClass[r.cls] = (byClass[r.cls] ?? 0) + 1;
    const g = byRegion[r.region] ??= { total: 0, byClass: {} };
    g.total++; g.byClass[r.cls] = (g.byClass[r.cls] ?? 0) + 1;
  }
  return { total: WORLDCAMS2_SA_NA_ROWS.length, byClass, byRegion };
}
export function worldcams2SaNaProblems(): string[] {
  const p: string[] = []; const seen = new Set<string>();
  for (const r of WORLDCAMS2_SA_NA_ROWS) {
    if (seen.has(r.country)) p.push(`duplicate ${r.country}`);
    seen.add(r.country);
    if (r.cls === 'CATALOG_OFFICIAL_LINK' && r.url === 'UNKNOWN')
      p.push(`catalog without url ${r.country}`);
    if (r.cls === 'NO_DATA_GAP' && !r.note.includes('Searched 2026-12-29'))
      p.push(`gap without searched evidence ${r.country}`);
    if (r.cls === 'NO_DATA_GAP' && r.label !== 'NONE')
      p.push(`gap labelled ${r.label} ${r.country}`);
    if (r.action && (WORLDCAMS2_SA_NA_NEW_ACTIONS as readonly string[]).includes(r.action)
      && r.cls !== 'WIRED_KEYLESS') p.push(`new action not wired ${r.country}`);
  }
  const c = worldcams2SaNaCounts();
  if (c.byRegion.SA?.total !== 13) p.push(`SA total ${c.byRegion.SA?.total} != 13`);
  if (c.byRegion.NA?.total !== 18) p.push(`NA total ${c.byRegion.NA?.total} != 18`);
  for (const [region, g] of Object.entries(c.byRegion)) {
    const s = Object.values(g.byClass).reduce((a, b) => a + b, 0);
    if (s !== g.total) p.push(`${region} class parts ${s} != total ${g.total}`);
  }
  return p;
}
export const WORLDCAMS2_SA_NA_CAN_EXECUTE = false as const;

/* REPLAY 2027-01-01 onto c27e294: c27 camera-gap series supersedes counts (gap 129->53); rows historical Dec30, never re-add counts. */
/* Bot24/30 camera gap Africa hunt — second pass, 2026-12-30.
 * Repo-first: ALREADY IN, not duplicated here —
 * src/worldcams2-af.ts hunted 50 AF traffic rows (Morocco ADM
 * CATALOG_OFFICIAL_LINK, 49 NO_DATA_GAP; South Africa SANRAL
 * link-out in registry), and Africam/NamibiaCam waterhole
 * streams (Botswana/Kenya/Zimbabwe/Namibia/South Africa) are
 * already in src/worlds/WorldGlobe-streams-data.ts.
 * This file adds only what that pass could not: island nations
 * absent from the 177-country spine (Mauritius, Cabo Verde,
 * Seychelles, Comoros, São Tomé and Príncipe), one non-Africam
 * wildlife operator, and dated Dec 30 rechecks. Everything is
 * DISCOVERED, faded/inert or excluded: fetches nothing, embeds
 * nothing, scrapes nothing, signs up for nothing. Licence
 * UNKNOWN = link-out only until terms are read; a still is
 * NEAR-LIVE_STILL, never live video; UNKNOWN count is never
 * zero. Enforcement/ANPR/Safe-City cameras are excluded on
 * purpose, never catalogued. Execution DISABLED. */

export const CAMERA_GAP_AFRICA_CAN_EXECUTE = false as const;
export const CAMERA_GAP_AFRICA_DATE = '2026-12-30' as const;

export type CameraGapAfricaClass =
  | 'CATALOG_LINK_OUT_FADED'   // public page found; terms/licence unread
  | 'LEAD_UNVERIFIED'          // plausible, operator/domain unproven
  | 'GAP_NO_PUBLIC_FOUND'      // searched Dec 30, no public feed found
  | 'EXCLUDED_ENFORCEMENT';    // cameras exist, enforcement only

export interface CameraGapAfricaRow {
  id: string;
  country: string;
  place: string;
  provider: string;
  cls: CameraGapAfricaClass;
  /** Faded = inert: tap explains, nothing fetches/embeds. */
  state: 'FADED_INERT' | 'EXCLUDED';
  label: 'LINK_OUT' | 'NEAR-LIVE_STILL' | 'NONE';
  url: string; // 'UNKNOWN' when no citable official/operator page
  cameraCount: string; // UNKNOWN unless operator states it
  licence: string;
  evidence: string; // what the Dec 30 search actually showed
  whatTurnsItOn: string;
}

const ON_LINK_OUT =
  'Integrator reads operator terms; if embed/API use is not expressly allowed it stays LINK_OUT faded. Brighten only after a dated probe of an authorized feed — never scrape, never derive stream URLs.';
const ON_GAP =
  'Nothing to turn on: re-hunt official road/tourism/weather/port portals only. Aggregator counts are not evidence and never brighten a row.';
const ON_EXCLUDED =
  'Never turns on. Enforcement/ANPR/plate/face systems are excluded even if a portal appears; only a separate public monitoring feed from the road authority could be re-hunted.';

export const CAMERA_GAP_AFRICA: CameraGapAfricaRow[] = [
  {
    id: 'af2-mauritius-myt-traffic-watch', country: 'Mauritius',
    place: 'Port Louis / Beau Bassin-Rose Hill / Phoenix / Quatre Bornes / Réduit / Curepipe',
    provider: 'Mauritius Telecom — myt traffic watch (app)',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.myt.mu/termsandconditions/?page=trafficwatch',
    cameraCount: 'UNKNOWN — operator lists areas, not a count; never zero',
    licence: 'RESTRICTIVE — terms bar reproduction without prior written permission from Mauritius Telecom; app-only, no embed/API licence',
    evidence: 'Dec 30 search: operator terms page says Traffic Watch views live feeds at several key locations, free app; Play listing names the areas above. Separate Safe City/police enforcement cameras excluded.',
    whatTurnsItOn: ON_LINK_OUT + ' Written permission or a published API is required before anything beyond link-out.',
  },
  {
    id: 'af2-cabo-verde-beach-webcams', country: 'Cabo Verde',
    place: 'Santa Maria / Ponta Preta (Sal), Praia do Estoril (Boa Vista)',
    provider: 'capeverde.com live webcams (operator/owner UNVERIFIED)',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.capeverde.com/live-webcams',
    cameraCount: 'UNKNOWN — pages list named beach cams; exact count not stated',
    licence: 'UNKNOWN — no terms read; reachable is not licensed',
    evidence: 'Dec 30 search: Sal page lists Santa Maria/Ponta Preta/kitesurf beach streams; Boa Vista still refreshes every 10 minutes (NEAR-LIVE_STILL at best). Not an official tourism-board page as far as verified.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'af2-seychelles-skyline-beach', country: 'Seychelles',
    place: 'Takamaka–Anse Parnel and Quincy Village, Mahé',
    provider: 'SkylineWebcams feeds via Vision-Environnement (operator UNVERIFIED)',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.vision-environnement.com/en/webcam/seychelles/mahe/skyline-seychelles-takamaka-anse-parnel-takamaka/',
    cameraCount: 'UNKNOWN — aggregators claim 4 stills; aggregator counts are not evidence',
    licence: 'UNKNOWN — SkylineWebcams terms not read in this lane',
    evidence: 'Dec 30 search: named Mahé beach/village webcam pages exist; no Seychelles tourism-board or road-authority camera portal found.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'af2-botswana-great-plains-hidecams', country: 'Botswana',
    place: 'Selinda Reserve (The Basin, Twin Pan); also Kenya/Zimbabwe cams on same page',
    provider: 'Great Plains Conservation — Great Plains TV / hidecams',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://greatplainsconservation.com/live-african-wildlife-webcam/',
    cameraCount: 'UNKNOWN — operator page describes four remote cameras united in one channel; per-country split not pinned',
    licence: 'UNKNOWN — conservation operator page; no embed licence read',
    evidence: 'Dec 30 search: operator page streams Botswana/Kenya/Zimbabwe waterhole hidecams. Distinct from Africam Senyati/Elephant Pan already catalogued — do not merge.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'af2-nigeria-lastma-advisories', country: 'Nigeria',
    place: 'Lagos',
    provider: 'LASTMA traffic advisories (domain ownership UNVERIFIED)',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NONE',
    url: 'https://lastmahq.com/traffic',
    cameraCount: 'UNKNOWN — advisories/drone clips, no camera catalogue',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 recheck agrees with worldcams2-af: advisories found only on lastmahq.com, official Lagos domain camera portal unverified; Lagos ANPR/ITS is enforcement, excluded.',
    whatTurnsItOn: 'Verify domain ownership against the official Lagos State site first; catalog nothing until then. ' + ON_GAP,
  },
  {
    id: 'af2-lesotho-econet-lead', country: 'Lesotho',
    place: 'Maseru / border posts (claimed)',
    provider: 'Econet Telecom Lesotho webcast (private telecom, partnership UNVERIFIED)',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN',
    cameraCount: 'UNKNOWN',
    licence: 'UNKNOWN — private telecom, terms unread',
    evidence: 'Lead carried from worldcams2-af Lesotho row, not re-verified Dec 30; not catalog-official until authority partnership + terms are proven.',
    whatTurnsItOn: 'Prove road-authority partnership and read terms; otherwise stays a lead. ' + ON_LINK_OUT,
  },
  {
    id: 'af2-madagascar-weather-stills', country: 'Madagascar',
    place: 'UNKNOWN locations',
    provider: 'Phenocam / Infoclimat / Windy stills (aggregator-indexed only)',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NEAR-LIVE_STILL',
    url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — aggregator claim of 4 stills is not evidence',
    licence: 'UNKNOWN per operator',
    evidence: 'Dec 30 search: no official Madagascar camera portal; only aggregator-indexed weather/scenic stills. Operator pages must be found before any catalog row.',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'af2-comoros-gap', country: 'Comoros', place: 'Moroni / Grande Comore',
    provider: 'UNKNOWN', cls: 'GAP_NO_PUBLIC_FOUND',
    state: 'FADED_INERT', label: 'NONE', url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — never zero', licence: 'UNKNOWN',
    evidence: 'Dec 30 search found no public webcam/traffic portal for Comoros (tourism guides only). Island absent from spine — gap is real, not a spine omission to hide.',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'af2-sao-tome-principe-gap', country: 'São Tomé and Príncipe',
    place: 'São Tomé Island', provider: 'UNKNOWN',
    cls: 'GAP_NO_PUBLIC_FOUND', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN', cameraCount: 'UNKNOWN — never zero', licence: 'UNKNOWN',
    evidence: 'Dec 30 search found no public camera; aggregator index itself shows none. No official portal found.',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'af2-ethiopia-gap', country: 'Ethiopia', place: 'Addis Ababa',
    provider: 'UNKNOWN', cls: 'GAP_NO_PUBLIC_FOUND',
    state: 'FADED_INERT', label: 'NONE', url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — never zero', licence: 'UNKNOWN',
    evidence: 'Dec 30 search: no public camera indexed in Addis Ababa; consistent with worldcams2-af (police command-centre surveillance, no public feed).',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'af2-algeria-gap', country: 'Algeria', place: 'Algiers / motorways',
    provider: 'Algérienne des Autoroutes (no public feed found)',
    cls: 'GAP_NO_PUBLIC_FOUND', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN', cameraCount: 'UNKNOWN — never zero', licence: 'UNKNOWN',
    evidence: 'Dec 30 search: no public traffic-camera network found comparable to DGT/TfL; consistent with worldcams2-af ADA row (control-post surveillance, signs/FM/site info only).',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'af2-namibia-traffic-gap', country: 'Namibia', place: 'Windhoek',
    provider: 'Roads Authority (no public traffic feed found)',
    cls: 'GAP_NO_PUBLIC_FOUND', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN', cameraCount: 'UNKNOWN — aggregator counts are not evidence',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 search: Windhoek city/traffic cams appear only via aggregators, operator unproven; Etosha Okaukuejo waterhole already catalogued and not duplicated here.',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'af2-egypt-its-excluded', country: 'Egypt',
    place: 'Greater Cairo Ring Road + six other highways',
    provider: 'Ministry of Transport ITS / MOI Traffic',
    cls: 'EXCLUDED_ENFORCEMENT', state: 'EXCLUDED', label: 'NONE',
    url: 'https://www.cairo.gov.eg/en/news/2026/december/1/d90d9b055d984c58ad14891f5b8b02b6',
    cameraCount: 'UNKNOWN', licence: 'n/a — excluded',
    evidence: 'Dec 30: official Cairo portal describes ITS phase one on seven highways for monitoring/enforcement, VMS/app info — no public camera feed.',
    whatTurnsItOn: ON_EXCLUDED,
  },
  {
    id: 'af2-ghana-traffitech-excluded', country: 'Ghana',
    place: 'Accra and other cities (locations not officially published)',
    provider: 'Ghana Police MTTD — TraffiTech-GH',
    cls: 'EXCLUDED_ENFORCEMENT', state: 'EXCLUDED', label: 'NONE',
    url: 'UNKNOWN', cameraCount: 'UNKNOWN', licence: 'n/a — excluded',
    evidence: 'Dec 30: TraffiTech-GH live since 2026-11-01 is automated speed/red-light enforcement with SMS notices; no public monitoring feed, no official camera list.',
    whatTurnsItOn: ON_EXCLUDED,
  },
  {
    id: 'af2-rwanda-enforcement-excluded', country: 'Rwanda', place: 'Kigali + highways',
    provider: 'Rwanda National Police / RTDA',
    cls: 'EXCLUDED_ENFORCEMENT', state: 'EXCLUDED', label: 'NONE',
    url: 'https://www.police.gov.rw/media/news/news-details/inside-rwanda-polices-high-tech-shift-to-safer-smarter-policing',
    cameraCount: 'UNKNOWN', licence: 'n/a — excluded',
    evidence: 'Dec 30: official police page confirms automated speed cameras/digital fines and CCTV monitoring; private-network enforcement, no public feed.',
    whatTurnsItOn: ON_EXCLUDED,
  },
  {
    id: 'af2-senegal-enforcement-excluded', country: 'Senegal',
    place: 'Dakar region / autoroute',
    provider: 'AGEROUTE / concessionaires (camera fines by decree)',
    cls: 'EXCLUDED_ENFORCEMENT', state: 'EXCLUDED', label: 'NONE',
    url: 'UNKNOWN', cameraCount: 'UNKNOWN', licence: 'n/a — excluded',
    evidence: 'Dec 30: Decree No. 2025-1753 camera-fine scheme covers seven offences; camera locations not published, no public portal.',
    whatTurnsItOn: ON_EXCLUDED,
  },
];

export function cameraGapAfricaCounts() {
  const by = (c: CameraGapAfricaClass) =>
    CAMERA_GAP_AFRICA.filter((r) => r.cls === c).length;
  const catalog = by('CATALOG_LINK_OUT_FADED');
  const lead = by('LEAD_UNVERIFIED');
  const gap = by('GAP_NO_PUBLIC_FOUND');
  const excluded = by('EXCLUDED_ENFORCEMENT');
  return { catalog, lead, gap, excluded, total: catalog + lead + gap + excluded };
}

export function cameraGapAfricaProblems(): string[] {
  const p: string[] = [];
  const seen = new Set<string>();
  for (const r of CAMERA_GAP_AFRICA) {
    if (seen.has(r.id)) p.push(`duplicate ${r.id}`);
    seen.add(r.id);
    if (!r.evidence || !r.whatTurnsItOn || !r.licence)
      p.push(`${r.id} missing evidence/turn-on/licence`);
    if (r.cls === 'CATALOG_LINK_OUT_FADED') {
      if (!r.url.startsWith('https://')) p.push(`${r.id} catalog without https url`);
      if (r.state !== 'FADED_INERT' || r.label !== 'LINK_OUT')
        p.push(`${r.id} catalog not faded link-out`);
    }
    if (r.cls === 'EXCLUDED_ENFORCEMENT' && r.state !== 'EXCLUDED')
      p.push(`${r.id} enforcement not excluded`);
    if (r.cls !== 'EXCLUDED_ENFORCEMENT' && r.state !== 'FADED_INERT')
      p.push(`${r.id} not faded inert`);
    if (/^\d+$/.test(r.cameraCount)) p.push(`${r.id} bare invented count`);
  }
  const c = cameraGapAfricaCounts();
  if (c.total !== CAMERA_GAP_AFRICA.length) p.push('parts do not sum to total');
  if (c.catalog !== 4 || c.lead !== 3 || c.gap !== 5 || c.excluded !== 4 || c.total !== 16)
    p.push(`expected 4+3+5+4=16, got ${c.catalog}+${c.lead}+${c.gap}+${c.excluded}=${c.total}`);
  return p;
}

export const CAMERA_GAP_AFRICA_RULES = [
  'Second pass only: worldcams2-af traffic rows and catalogued Africam streams are not duplicated; whole-Africa camera coverage is NOT done.',
  'Faded = inert: no fetch, embed, scrape, paper, alerts, bots or analysis; tap only explains what turns it on.',
  'Licence UNKNOWN or restrictive = LINK_OUT only; reachable is not licensed; aggregator counts are never evidence.',
  'Enforcement/ANPR/Safe-City/plate/face cameras excluded on purpose; private CCTV never hunted.',
  'Stills are NEAR-LIVE_STILL with dated labels, never live video; UNKNOWN count is never zero.',
] as const;

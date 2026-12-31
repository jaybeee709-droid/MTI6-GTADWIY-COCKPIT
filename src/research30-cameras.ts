/* Research Dec 30 lane B — cameras + owner-tap queue prep.
 * Registry/prep only: fetches nothing, signs up for nothing,
 * holds no key. Faded = inert (no fetch, paper, alerts, bots
 * or analysis; tap only explains what turns it on).
 * UNKNOWN is never zero. Stills are NEAR-LIVE, never live
 * video. Execution DISABLED.
 * Detail: docs/RESEARCH30-CAMERAS-2026-12-30.md. */

export const RESEARCH30_CAN_EXECUTE = false as const;

/* ---- Already in: DriveBC. DO NOT rebuild or duplicate. ---- */
export const RESEARCH30_DRIVEBC_ALREADY_IN = {
  id: 'drivebc',
  provider: 'DriveBC (British Columbia)',
  state: 'ALREADY_IN_CONNECTION_TESTED',
  action: 'cameras.drivebc',
  /* Pin the live API catalogue. Do NOT pin a retired CSV
   * export if one is ever offered as a substitute. */
  catalogueUrl: 'https://www.drivebc.ca/api/webcams/',
  cataloguePin: 'LIVE_API_ONLY_NOT_RETIRED_CSV',
  media: 'NEAR-LIVE_STILL',
  licence: 'Open Government Licence – British Columbia',
  attribution:
    'DriveBC. Contains information licensed under the Open Government Licence – British Columbia',
  cameraCountDated: 1072,
  cameraCountNote:
    '1072 cams measured 2026-12-27; current count UNKNOWN until a new dated probe, never carried as live',
  testedNote:
    'CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview; dated stills, stale labelled, never live video',
  evidence: [
    'docs/API-LANE-C-CAMERAS-2026-12-27.md:41 (JSON 1.2 MB, 1072 cams, CONNECTION_TESTED 2026-12-27)',
    'src/api-lane-c-cameras.ts:55 (drivebc cameras.drivebc CONNECTION_TESTED, 1072 cams)',
    'netlify/functions/mti6-proxy-cameras-keyless.mjs:193 (gateway leg cameras.drivebc, live API url, OGL-BC attribution/licence)',
    'src/lanes9-12-cameras.ts:78 (consumer catalogueUrl live API, OGL-BC, 1072 cams dated probe)',
    'src/world-camera-registry.ts:73 (CONNECTION_TESTED_DATED, KEYLESS, gateway cameras.drivebc)',
  ],
  integration: 'NONE — already wired; integrator must not add a second DriveBC leg, action or catalogue pin',
} as const;

/* ---- Owner-tap queue prep (no signup in this lane) ---- */
export type Research30TapKind = 'CAMERA' | 'CURRENCY' | 'IP_LOOKUP';
export interface Research30TapEntry {
  id: string;
  provider: string;
  kind: Research30TapKind;
  priority: 'NORMAL' | 'LOW';
  state: 'OWNER_TAP_FADED_INERT';
  label: 'NEAR-LIVE_STILL' | 'CATALOG_FADED' | 'SERVER_SIDE_ONLY';
  docsUrl: string;
  existingCoverage: string;
  fadedScope: string;
  cameraCount: string;
  freeEvidence: string;
  noCardEvidence: string;
  whatTurnsItOn: string;
  skipRules: string;
  /* Exact destination is the integrator's to name/confirm
   * before any owner screen is shown. The candidate below is
   * a proposal only: not created, holds no value, and must
   * never appear in chat, GitHub, frontend code or logs. */
  securePasteDestination: 'NAMING_NEEDED_FROM_INTEGRATOR';
  securePasteCandidateName: string;
  afterPaste: string;
  truth: string;
}

const SKIP =
  'SKIP to next provider on: hard captcha, any charge or paid tier required, or ID beyond card verification. If card/ID verification appears at all, stop and ask the owner for a ruling — enter nothing. Never sign up as the owner, never fetch/hold/copy a key.';
const AFTER =
  'Integrator wires server-side only (key never in frontend/GitHub/chat/logs), quota governor steps down to NO_DATA instead of charging, then one dated TEST LIVE / CONNECTION_TESTED probe (limit 1, 429 hard stop). Brighten only on a measured reply; until then faded inert.';

export const RESEARCH30_TAP_QUEUE: Research30TapEntry[] = [
  {
    id: 'tap-oregon-tripcheck',
    provider: 'Oregon TripCheck (ODOT)',
    kind: 'CAMERA', priority: 'NORMAL',
    state: 'OWNER_TAP_FADED_INERT', label: 'NEAR-LIVE_STILL',
    docsUrl: 'https://www.tripcheck.com/',
    existingCoverage:
      'ALREADY PARTIAL: map fetcher wired keyless (src/world-camera-registry.ts:43 ortrip WIRED_MAP KEYLESS) — that coverage stays bright and is not rebuilt here',
    fadedScope:
      'Only the free-key TripCheck API/catalogue expansion is faded inert until the owner tap + dated probe',
    cameraCount: '1000+ cams (src/provider-hookups.ts:86); exact current count UNKNOWN, never zero',
    freeEvidence:
      'Repo: "1000+ cams, free key portal" (src/provider-hookups.ts:86). Terms re-read owed on the official portal before the tap screen',
    noCardEvidence: 'UNKNOWN — no repo evidence; confirm on the official screen, skip if a charge appears',
    whatTurnsItOn:
      'Owner tap: create the free TripCheck developer key on the official portal, then paste it once into the secure destination named by the integrator',
    skipRules: SKIP,
    securePasteDestination: 'NAMING_NEEDED_FROM_INTEGRATOR',
    securePasteCandidateName: 'MTI6_ODOT_TRIPCHECK_API_KEY (candidate only, integrator confirms exact Netlify/vault name)',
    afterPaste: AFTER,
    truth: 'NEAR-LIVE dated stills only, stale labelled, never live video; no ID/plate/face tracking',
  },
  {
    id: 'tap-idaho-511',
    provider: 'Idaho 511 (ITD)',
    kind: 'CAMERA', priority: 'NORMAL',
    state: 'OWNER_TAP_FADED_INERT', label: 'NEAR-LIVE_STILL',
    docsUrl: 'https://511.idaho.gov/developers/doc',
    existingCoverage:
      'NONE WIRED: registry candidate only (src/world-camera-registry.ts:94 idaho511 CANDIDATE_FREE FREE_KEY, "registry consumer next (free key)")',
    fadedScope: 'Whole Idaho 511 camera catalogue faded inert until the owner tap + dated probe',
    cameraCount: 'UNKNOWN — never zero, never invented',
    freeEvidence:
      'Repo: CANDIDATE_FREE / FREE_KEY with developer docs (src/world-camera-registry.ts:94). Terms re-read owed before the tap screen',
    noCardEvidence: 'UNKNOWN — no repo evidence; confirm on the official screen, skip if a charge appears',
    whatTurnsItOn:
      'Owner tap: register for the free Idaho 511 developer key at the official developer docs, then paste it once into the secure destination named by the integrator',
    skipRules: SKIP,
    securePasteDestination: 'NAMING_NEEDED_FROM_INTEGRATOR',
    securePasteCandidateName: 'MTI6_IDAHO511_API_KEY (candidate only, integrator confirms exact Netlify/vault name)',
    afterPaste: AFTER,
    truth: 'NEAR-LIVE dated stills only (registry: "Stills only in schema"), never live video; images only as the official API supplies them, never derived paths',
  },
  {
    id: 'tap-utah-udot',
    provider: 'Utah UDOT Traffic',
    kind: 'CAMERA', priority: 'NORMAL',
    state: 'OWNER_TAP_FADED_INERT', label: 'NEAR-LIVE_STILL',
    docsUrl: 'https://www.udottraffic.utah.gov/',
    existingCoverage:
      'ALREADY PARTIAL: gateway cameras.utah wired keyless, 10 featured stills CONNECTION_TESTED (src/api-lane-c-cameras.ts:28; src/world-camera-registry.ts:57) — that coverage stays bright and is not rebuilt here',
    fadedScope:
      'Only the statewide UDOT list behind the free developer key is faded inert until the owner tap + dated probe',
    cameraCount: '10 featured stills measured; statewide count UNKNOWN, never zero',
    freeEvidence:
      'Repo: "statewide list still needs free UDOT key (owner step)" (src/api-lane-c-cameras.ts:29); "statewide needs free UDOT key" (src/world-camera-registry.ts:57)',
    noCardEvidence: 'UNKNOWN — no repo evidence; confirm on the official screen, skip if a charge appears',
    whatTurnsItOn:
      'Owner tap: create the free UDOT developer key on the official UDOT Traffic portal, then paste it once into the secure destination named by the integrator',
    skipRules: SKIP,
    securePasteDestination: 'NAMING_NEEDED_FROM_INTEGRATOR',
    securePasteCandidateName: 'MTI6_UDOT_API_KEY (candidate only, integrator confirms exact Netlify/vault name)',
    afterPaste: AFTER,
    truth: 'NEAR-LIVE dated stills only, never live video; featured-10 keyless leg unchanged either way',
  },
  {
    id: 'tap-apyhub-currency',
    provider: 'ApyHub (currency)',
    kind: 'CURRENCY', priority: 'LOW',
    state: 'OWNER_TAP_FADED_INERT', label: 'CATALOG_FADED',
    docsUrl: 'UNKNOWN — integrator pins the official docs/pricing URL before any tap screen',
    existingCoverage:
      'NONE in repo (no ApyHub leg found Dec 30); existing FX legs carry — ApyHub is never a sole FX source',
    fadedScope: 'Whole ApyHub currency entry faded inert; low priority, behind every camera tap',
    cameraCount: 'UNKNOWN — not a camera source; rate coverage UNKNOWN, never zero',
    freeEvidence:
      'UNKNOWN — Dec 30 research supplied no free-tier evidence in repo; provenance UNKNOWN, terms/pricing read owed before any tap',
    noCardEvidence: 'UNKNOWN — skip if a card charge or paid tier is required',
    whatTurnsItOn:
      'Only if the owner still wants it after terms are read: owner tap creates the account/key on the official site, then pastes it once into the secure destination named by the integrator',
    skipRules: SKIP,
    securePasteDestination: 'NAMING_NEEDED_FROM_INTEGRATOR',
    securePasteCandidateName: 'MTI6_APYHUB_API_KEY (candidate only, integrator confirms exact Netlify/vault name)',
    afterPaste:
      AFTER + ' Cross-check every rate against an existing FX source; provenance UNKNOWN means no rate is presented as truth from ApyHub alone.',
    truth: 'Provenance UNKNOWN; DISCOVERED only, not VERIFIED, not connected, no balance/rate claim',
  },
  {
    id: 'tap-ipwho-org',
    provider: 'IPWho.org (IP lookup)',
    kind: 'IP_LOOKUP', priority: 'LOW',
    state: 'OWNER_TAP_FADED_INERT', label: 'SERVER_SIDE_ONLY',
    docsUrl: 'UNKNOWN — integrator pins the official docs/terms URL before any tap screen',
    existingCoverage:
      'DISTINCT from wired ipwho.is explicit-IP lookup (src/live-data-tier14.ts:338, explicit IP literal only, bare endpoint never called) — different provider/domain/terms, do not merge or rename either leg',
    fadedScope:
      'Whole IPWho.org entry faded inert, server-side only if ever wired; never in frontend, never tracking',
    cameraCount: 'UNKNOWN — not a camera source; lookup coverage UNKNOWN, never zero',
    freeEvidence:
      'Dec 30 research: 2000/day, commercial use restricted (task-supplied, not repo-verified); official terms re-read owed — commercial restriction may rule it out entirely',
    noCardEvidence: 'UNKNOWN — skip if a card charge or paid tier is required',
    whatTurnsItOn:
      'Only if official terms permit MTI6 use: owner tap creates the account/key on the official site, then pastes it once into the secure destination named by the integrator',
    skipRules: SKIP + ' Skip outright if commercial restriction bars MTI6 use.',
    securePasteDestination: 'NAMING_NEEDED_FROM_INTEGRATOR',
    securePasteCandidateName: 'MTI6_IPWHO_ORG_API_KEY (candidate only, integrator confirms exact Netlify/vault name; must not collide with any ipwho.is naming)',
    afterPaste:
      AFTER + ' Server-side only, explicit-IP-literal only (same discipline as ipwho.is), never the owner IP automatically, never person tracking/location claims, 2000/day governor steps down to NO_DATA.',
    truth: 'Approximate registry geolocation for an explicitly entered IP only; never tracking, never a person-location claim',
  },
];

export function research30Counts() {
  const tapCameras = RESEARCH30_TAP_QUEUE.filter((e) => e.kind === 'CAMERA').length;
  const tapOther = RESEARCH30_TAP_QUEUE.filter((e) => e.kind !== 'CAMERA').length;
  const alreadyIn = 1;
  return {
    alreadyIn,
    tapCameras,
    tapOther,
    tapTotal: RESEARCH30_TAP_QUEUE.length,
    total: alreadyIn + tapCameras + tapOther,
  };
}

export function research30Problems(): string[] {
  const p: string[] = [];
  const c = research30Counts();
  if (c.alreadyIn + c.tapCameras + c.tapOther !== c.total) p.push('parts do not sum to total');
  if (c.tapCameras + c.tapOther !== c.tapTotal) p.push('tap parts do not sum to tap total');
  if (c.total !== 6 || c.tapTotal !== 5) p.push(`expected total 6 / tap 5, got ${c.total}/${c.tapTotal}`);
  const seen = new Set<string>();
  for (const e of RESEARCH30_TAP_QUEUE) {
    if (seen.has(e.id)) p.push(`duplicate ${e.id}`);
    seen.add(e.id);
    if (e.state !== 'OWNER_TAP_FADED_INERT') p.push(`${e.id} not faded inert`);
    if (!e.whatTurnsItOn || !e.freeEvidence || !e.noCardEvidence || !e.skipRules)
      p.push(`${e.id} missing tap/free/no-card/skip field`);
    if (e.securePasteDestination !== 'NAMING_NEEDED_FROM_INTEGRATOR')
      p.push(`${e.id} paste destination pre-named`);
    if (!/hard captcha/i.test(e.skipRules) || !/charge/i.test(e.skipRules)
      || !/ID beyond card verification/i.test(e.skipRules))
      p.push(`${e.id} skip rules incomplete`);
    if (e.kind === 'CAMERA' && e.label !== 'NEAR-LIVE_STILL')
      p.push(`${e.id} camera not NEAR-LIVE_STILL`);
  }
  if (RESEARCH30_DRIVEBC_ALREADY_IN.action !== 'cameras.drivebc')
    p.push('DriveBC action drifted');
  if (!RESEARCH30_DRIVEBC_ALREADY_IN.catalogueUrl.endsWith('/api/webcams/'))
    p.push('DriveBC catalogue not pinned to live API');
  return p;
}

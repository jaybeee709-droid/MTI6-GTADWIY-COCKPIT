// API Tier 21 CANDIDATES — hunt catalog only (Wave 18, 2026-12-16).
//
// SEPARATE surface, by design, following the Tier 15-19
// pattern: this file is NOT part of api-tier-metadata.ts, NOT
// in API_TIER_PROVIDERS, and NOT in API_TIER_KEYLESS_COUNT or
// KEYED_SEAMS. Those counts are DERIVED in api-tier-metadata.ts
// and are never re-asserted as literals here. Tier 21
// candidates are disjoint from the keyless providers, the
// keyed seams, and the Tier 15-19 candidates in this base
// (pinned by checker); Tier 20 is a parallel wave not in this
// base, so disjointness against Tier 20 must be re-checked at
// integration — a collision there is a rename, never a silent
// double-count. Panel stays 84 keyless + 7 keyed seams.
//
// Nothing here is wired: no fetcher, no parser, no panel leg,
// no LIVE claim, health UNMEASURED. Every candidate is
// NOT_CONNECTED until a future authorized wave verifies the
// official docs, live-probes it keyless, writes a governed
// fetcher + parser, mounts it fetch-on-demand, and only then
// moves it into the tier registry with counts updated honestly
// in the same commit.
//
// HONESTY DELTA vs Tier 15-19: official docs were NOT
// re-checked for this catalog, so every candidate is
// verificationState UNVERIFIED with docsCheckedAt
// NOT_CHECKED_THIS_WAVE — no DOCS_VERIFIED claim is borrowed
// from an earlier wave. Endpoints are candidate shapes from
// the providers' long-standing public APIs; a future wave
// must verify each against official docs before probing.
// Limits are UNKNOWN for every candidate; UNKNOWN is never
// read as unlimited. No signups, no keys, no accounts, no
// probe calls were made. KEY STORED is not CONNECTED: these
// seams stay NONE_REQUIRED and NOT_CONNECTED regardless, and
// no key is ever requested. DeepSeek is excluded from every
// provider tier and role and does not appear here.

export type Tier21CandidateStatus = 'NOT_CONNECTED';
export type Tier21VerificationState = 'DOCS_VERIFIED' | 'UNVERIFIED';
export type Tier21HealthState = 'UNMEASURED';

export interface Tier21Candidate {
  id: string;
  name: string;
  provider: string;
  /** Candidate endpoint shape only — never fetched by this catalog. */
  endpoint: string;
  costClass: 'FREE_WITH_LIMITS';
  credentialState: 'NONE_REQUIRED';
  status: Tier21CandidateStatus;
  healthState: Tier21HealthState;
  verificationState: Tier21VerificationState;
  docsUrl: string;
  docsCheckedAt: string;
  docsNote: string;
  limitsNote: string;
  priorEvidence: string;
  discoveryLane: string;
  nextStep: string;
}

const NEXT_STEP =
  'Future authorized wave only: verify official docs first (this catalog is UNVERIFIED), ' +
  'then re-probe keyless with Origin header (429 = hard stop, no retry, no signup, no key — ' +
  'KEY STORED would not count as CONNECTED), write governed fetcher + parser dropping ' +
  'identity/score fields, mount fetch-on-demand in ApiTierPanel, then move metadata into ' +
  'api-tier-metadata.ts and update derived counts honestly. Until then NOT_CONNECTED / UNMEASURED / NO_DATA.';

const LIMITS = 'Limits UNKNOWN — official docs not re-checked this wave; UNKNOWN is never unlimited.';
const PRIOR = 'Fresh Tier 21 hunt 2026-12-16: candidate shape recorded only, docs UNVERIFIED, no probe made.';

function cand(
  id: string, name: string, provider: string, endpoint: string,
  docsUrl: string, docsNote: string, discoveryLane: string,
): Tier21Candidate {
  return {
    id, name, provider, endpoint,
    costClass: 'FREE_WITH_LIMITS', credentialState: 'NONE_REQUIRED',
    status: 'NOT_CONNECTED', healthState: 'UNMEASURED',
    verificationState: 'UNVERIFIED', docsUrl,
    docsCheckedAt: 'NOT_CHECKED_THIS_WAVE',
    docsNote, limitsNote: LIMITS, priorEvidence: PRIOR,
    discoveryLane, nextStep: NEXT_STEP,
  };
}

export const TIER21_CANDIDATES: Tier21Candidate[] = [
  cand('paleobiodb-taxa-search',
    'Paleobiology Database — fossil taxon search',
    'Paleobiology Database',
    'https://paleobiodb.org/data1.2/taxa/list.json?name={query}&show=attr',
    'https://paleobiodb.org/data1.2/',
    'Candidate shape only, UNVERIFIED this wave: fossil taxon records are distinct from GBIF occurrences, iNaturalist observations, WoRMS marine taxonomy and ChecklistBank name search already catalogued or wired. A future parser must carry record attribution and never present fossil occurrence data as a current live observation.',
    'SCHOLARLY'),
  cand('alphafold-entry-lookup',
    'AlphaFold DB — predicted structure entry by UniProt accession',
    'AlphaFold Protein Structure Database (EBI)',
    'https://alphafold.ebi.ac.uk/api/prediction/{uniprotAccession}',
    'https://alphafold.ebi.ac.uk/api-docs',
    'Candidate shape only, UNVERIFIED this wave: a predicted-structure entry lookup is distinct from UniProt protein search, RCSB PDB experimental entry lookup and Ensembl gene lookup already wired. Any future surface must label the structure a prediction with its confidence fields as recorded, never an experimental measurement.',
    'SCHOLARLY'),
  cand('reactome-pathway-search',
    'Reactome — biological pathway search',
    'Reactome',
    'https://reactome.org/ContentService/search/query?query={query}&species=Homo%20sapiens',
    'https://reactome.org/dev/content-service',
    'Candidate shape only, UNVERIFIED this wave: curated pathway search is distinct from PubMed/Europe PMC literature search and ClinicalTrials.gov study search already wired. Pathway membership is recorded curation, never a medical claim about any person.',
    'SCHOLARLY'),
  cand('musicbrainz-artist-search',
    'MusicBrainz — artist search',
    'MusicBrainz (MetaBrainz Foundation)',
    'https://musicbrainz.org/ws/2/artist/?query=artist:{query}&fmt=json&limit=5',
    'https://musicbrainz.org/doc/MusicBrainz_API',
    'Candidate shape only, UNVERIFIED this wave: open music-metadata search is distinct from the museum/open-access collection searches and Openverse image search already catalogued. Recorded browser risk: MusicBrainz asks clients for a descriptive User-Agent a browser fetch cannot set, so this seam may honestly stay unwired after probing rather than be claimed.',
    'CULTURE'),
  cand('loc-newspaper-search',
    'Library of Congress — newspaper title search (JSON)',
    'Library of Congress',
    'https://www.loc.gov/newspapers/?q={query}&fo=json&c=5',
    'https://www.loc.gov/apis/json-and-yaml/',
    'Candidate shape only, UNVERIFIED this wave: newspaper title metadata is distinct from Internet Archive item search and Open Library book search already wired. Earlier-wave exclusions recorded no-CORS/blocked probe results for some Library of Congress surfaces, so CORS is UNMEASURED here and a probe may honestly keep this seam unwired.',
    'CULTURE'),
  cand('quickgo-term-search',
    'QuickGO — Gene Ontology term search',
    'QuickGO (EBI)',
    'https://www.ebi.ac.uk/QuickGO/services/ontology/go/search?query={query}&limit=5',
    'https://www.ebi.ac.uk/QuickGO/api/index.html',
    'Candidate shape only, UNVERIFIED this wave: ontology term search is distinct from UniProt, Ensembl and PubChem lookups already wired and from the Reactome candidate above (terms vs pathways). Term definitions are recorded ontology text, never a diagnosis or a score.',
    'SCHOLARLY'),
];

export const TIER21_CANDIDATE_COUNT = TIER21_CANDIDATES.length;

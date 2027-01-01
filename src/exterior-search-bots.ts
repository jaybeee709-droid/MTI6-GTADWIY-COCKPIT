/* Exterior / interior search-bot workflow, per town (Lane B, Dec 30 2026).
 *
 * REPO-FIRST: interiors-realism-pipeline.ts already decides the interior
 * pipeline state (REAL_PUBLIC / BOT_BUILT / NO_DATA, private homes
 * excluded) and floor-plan-sources.ts / drone-floorplans.ts already own
 * plan provenance. This module adds only the missing piece in front of
 * them: how bots are ASSIGNED, per town, to search for a building's
 * exterior and interior record, what they may lawfully bring back, and
 * what happens when they find nothing.
 *
 * THE LAW OF THE SEARCH, plain:
 *  - Sources are property platforms and official open data (county /
 *    municipal parcel + assessor open data, open map footprints).
 *  - Lawful public FACTS only: address, beds, baths, sqft, year built.
 *    Every fact carries its source name and the date it was retrieved.
 *    Anything else (owner, occupant, phone, price history, ...) is
 *    refused by allowlist, never stored.
 *  - NO scraping past a source's terms, and never past a login,
 *    paywall, or captcha. A barrier means STOP at that source, record
 *    the barrier, move to the next lawful source. It is never bypassed,
 *    automated around, or retried with different tooling.
 *  - Listing photos and floor plans are NOT copied or embedded without
 *    a licence. Default is LINK-OUT: show the link to the platform,
 *    not their picture. Copy/embed needs a named licence (or the
 *    owner himself provided it).
 *  - Exterior honesty labels, always shown: VERIFIED (official /
 *    licensed evidence of THIS building), RECONSTRUCTED (built up from
 *    footprint + public facts, no verified visual), FICTIONAL (bots
 *    invented it; nothing found). A reconstruction or fiction is never
 *    presented as the real building.
 *  - PRIVATE-RESIDENCE CAUTION: a home is not a public building. Its
 *    interior is never copied, embedded, or claimed real from a
 *    listing; link-out or a labelled BOT_BUILT generic only, unless
 *    the owner himself provided the material. Recording even the
 *    allowed facts for a private home requires the source to be
 *    official open data or a publicly listed page.
 *  - NOT FOUND after every lawful source is exhausted -> BOT_BUILT
 *    handoff: the bots build a labelled simulation from whatever
 *    validated facts exist, and the label says it is not real.
 *
 * Pure logic: no fetch, no key, no storage, no credits in this module.
 * CAN_EXECUTE=false. */

export const EXTERIOR_SEARCH_CAN_EXECUTE = false as const;

export const EXTERIOR_SEARCH_NOTE =
  'Bots search property platforms and official open data per town and '
  + 'bring back lawful public facts only (address / beds / baths / sqft '
  + '/ year), each with source + date. No scraping past terms, logins, '
  + 'paywalls, or captchas. Listing photos and floor plans link out '
  + 'unless licensed. Exterior is labelled VERIFIED, RECONSTRUCTED, or '
  + 'FICTIONAL. Private homes get extra caution. Not found -> BOT_BUILT.';

/* ---- Towns, targets, bots ---- */

export interface TownRef {
  id: string;
  name: string;
  /** e.g. county / state / country, free text for display only. */
  region?: string;
}

export type BuildingKind =
  | 'private-residence'
  | 'public-building'
  | 'commercial'
  | 'mixed-use'
  | 'unknown';

export interface SearchTarget {
  id: string;
  townId: string;
  label: string;
  kind: BuildingKind;
  /** Optional hint the bot searches by (street, parcel id, ...). */
  searchHint?: string;
}

export type SearchSurface = 'exterior' | 'interior';

export const isPrivateResidence = (t: Pick<SearchTarget, 'kind'>): boolean =>
  t.kind === 'private-residence';

/* ---- Sources: where a bot may look, and how ---- */

export type SourceClass =
  | 'official-open-data'   // county/municipal parcel, assessor, permits
  | 'open-map-data'        // OSM / Overture-style footprints, open licence
  | 'property-platform'    // listing platforms: link-out by default
  | 'owner-provided';      // the owner himself handed it over

/** How the bot reached the source. Anything not in this list (scraping,
 * login bypass, paywall circumvention, captcha solving, ...) is refused
 * by validation, whatever string the caller passes. */
export type AccessMode =
  | 'official-open-data'   // published open dataset / open API
  | 'licensed-api'         // platform API used under its licence/terms
  | 'public-page-manual'   // a human/bot read a public page, no automation past terms
  | 'owner-provided';

export const ALLOWED_ACCESS_MODES: readonly AccessMode[] = [
  'official-open-data', 'licensed-api', 'public-page-manual', 'owner-provided',
];

/** A wall the bot ran into. Any of these = stop at that source. */
export type Barrier =
  | 'none'
  | 'terms-prohibit'  // terms forbid the intended use/automation
  | 'login'
  | 'paywall'
  | 'captcha';

export const BARRIERS: readonly Barrier[] = [
  'none', 'terms-prohibit', 'login', 'paywall', 'captcha',
];

export interface SourcePlanEntry {
  sourceClass: SourceClass;
  /** What the bot may do there, in plain words shown on the assignment. */
  allowedUse: string;
  /** Terms/licence must be checked for THIS source before first use;
   * this module never asserts a platform's terms for it. */
  termsCheck: 'MUST_CHECK_BEFORE_USE' | 'OPEN_LICENCE_NAMED' | 'OWNER_PROVIDED';
  mediaUse: 'LINK_OUT_ONLY' | 'LICENCE_REQUIRED' | 'OWNER_PROVIDED_OK';
}

/** Ordered source plan per surface. Official open data first (cleanest
 * licence), property platforms last and link-out by default. */
export const SOURCE_PLAN: Record<SearchSurface, readonly SourcePlanEntry[]> = {
  exterior: [
    {
      sourceClass: 'official-open-data',
      allowedUse: 'Parcel/assessor open data: address, year built, sqft, beds/baths where published.',
      termsCheck: 'OPEN_LICENCE_NAMED',
      mediaUse: 'LICENCE_REQUIRED',
    },
    {
      sourceClass: 'open-map-data',
      allowedUse: 'Open-licence building footprint + levels for the shell shape, with attribution.',
      termsCheck: 'OPEN_LICENCE_NAMED',
      mediaUse: 'LICENCE_REQUIRED',
    },
    {
      sourceClass: 'property-platform',
      allowedUse: 'Public listing page or licensed API: record allowed facts only if terms permit; otherwise link out.',
      termsCheck: 'MUST_CHECK_BEFORE_USE',
      mediaUse: 'LINK_OUT_ONLY',
    },
    {
      sourceClass: 'owner-provided',
      allowedUse: 'Photos/facts the owner himself provided for this building.',
      termsCheck: 'OWNER_PROVIDED',
      mediaUse: 'OWNER_PROVIDED_OK',
    },
  ],
  interior: [
    {
      sourceClass: 'official-open-data',
      allowedUse: 'Published public-building plans/records where the authority itself publishes them.',
      termsCheck: 'OPEN_LICENCE_NAMED',
      mediaUse: 'LICENCE_REQUIRED',
    },
    {
      sourceClass: 'property-platform',
      allowedUse: 'Listing photos/floor plans: LINK OUT to the platform. Never copy or embed without a licence.',
      termsCheck: 'MUST_CHECK_BEFORE_USE',
      mediaUse: 'LINK_OUT_ONLY',
    },
    {
      sourceClass: 'owner-provided',
      allowedUse: 'Plan/photos the owner himself provided (the only real interior for a private home).',
      termsCheck: 'OWNER_PROVIDED',
      mediaUse: 'OWNER_PROVIDED_OK',
    },
  ],
};

export const SEARCH_PROHIBITIONS: readonly string[] = [
  'No scraping past a source\'s terms of use.',
  'No going past a login, paywall, or captcha — a barrier means stop at that source.',
  'No copying or embedding listing photos or floor plans without a licence — link out instead.',
  'No facts beyond address / beds / baths / sqft / year built; no owner or occupant details.',
  'No presenting a reconstruction or a bot-built interior as the real building.',
  'Private residence: no real interior claimed from a listing; link-out or labelled BOT_BUILT only.',
];

/* ---- Assignments: one bot, one target, one surface, per town ---- */

export type AssignmentStatus =
  | 'QUEUED'
  | 'SEARCHING'
  | 'FOUND'                 // validated facts/evidence recorded
  | 'FOUND_LINKOUT_ONLY'    // exists, but terms/licence allow only a link
  | 'NOT_FOUND'             // this source had nothing; more sources remain
  | 'BLOCKED_BY_BARRIER'    // hit terms/login/paywall/captcha; stopped
  | 'HANDED_OFF_BOT_BUILT'; // lawful sources exhausted -> BOT_BUILT

export interface SearchAssignment {
  id: string;
  townId: string;
  townName: string;
  targetId: string;
  targetLabel: string;
  kind: BuildingKind;
  surface: SearchSurface;
  botId: string;
  status: AssignmentStatus;
  /** Source classes still to try, in plan order. */
  remainingSources: SourceClass[];
  /** Source classes already attempted (found, not found, or blocked). */
  attemptedSources: SourceClass[];
  prohibitions: readonly string[];
  privateResidenceCaution: boolean;
}

const nonEmpty = (s: unknown): s is string =>
  typeof s === 'string' && s.trim().length > 0;

export type PlanResult =
  | { ok: true; assignments: SearchAssignment[] }
  | { ok: false; reason: string };

/** Plan a town's search: every target gets an exterior assignment and
 * an interior assignment, bots assigned round-robin in the order given
 * (deterministic — same inputs, same plan). One bot may hold both
 * surfaces of different targets; no target is silently dropped. */
export function planTownSearch(
  town: TownRef,
  targets: readonly SearchTarget[],
  botIds: readonly string[],
): PlanResult {
  if (!nonEmpty(town?.id) || !nonEmpty(town?.name)) {
    return { ok: false, reason: 'town needs an id and a name' };
  }
  const bots = botIds.filter(nonEmpty);
  if (bots.length === 0) return { ok: false, reason: 'no bots to assign' };
  const seen = new Set<string>();
  for (const t of targets) {
    if (!nonEmpty(t.id) || !nonEmpty(t.label)) {
      return { ok: false, reason: 'every target needs an id and a label' };
    }
    if (t.townId !== town.id) {
      return { ok: false, reason: `target ${t.id} belongs to town ${t.townId}, not ${town.id}` };
    }
    if (seen.has(t.id)) return { ok: false, reason: `duplicate target ${t.id}` };
    seen.add(t.id);
  }
  const assignments: SearchAssignment[] = [];
  let n = 0;
  for (const t of targets) {
    for (const surface of ['exterior', 'interior'] as const) {
      assignments.push({
        id: `${town.id}:${t.id}:${surface}`,
        townId: town.id,
        townName: town.name,
        targetId: t.id,
        targetLabel: t.label,
        kind: t.kind,
        surface,
        botId: bots[n % bots.length],
        status: 'QUEUED',
        remainingSources: SOURCE_PLAN[surface].map((s) => s.sourceClass),
        attemptedSources: [],
        prohibitions: SEARCH_PROHIBITIONS,
        privateResidenceCaution: isPrivateResidence(t),
      });
      n += 1;
    }
  }
  return { ok: true, assignments };
}

/* ---- Lawful public facts: allowlist, source + date or it does not exist ---- */

export type FactField = 'address' | 'beds' | 'baths' | 'sqft' | 'yearBuilt';

export const ALLOWED_FACT_FIELDS: readonly FactField[] = [
  'address', 'beds', 'baths', 'sqft', 'yearBuilt',
];

export interface FactRecord {
  field: FactField;
  value: string | number;
  sourceName: string;
  sourceClass: SourceClass;
  /** https link to the source page/record, when there is one. */
  sourceUrl?: string;
  /** ISO date (YYYY-MM-DD) the fact was retrieved. */
  retrievedAt: string;
  /** Licence/terms basis for recording this fact, named in words. */
  licenceNote: string;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(s: unknown): s is string {
  if (typeof s !== 'string' || !ISO_DATE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

const isHttpsUrl = (s: unknown): s is string => {
  if (typeof s !== 'string') return false;
  try { return new URL(s).protocol === 'https:'; } catch { return false; }
};

function factValueOk(field: FactField, value: unknown): boolean {
  switch (field) {
    case 'address': return nonEmpty(value);
    case 'beds': return Number.isInteger(value) && (value as number) >= 0 && (value as number) <= 100;
    case 'baths':
      return typeof value === 'number' && Number.isFinite(value)
        && value >= 0 && value <= 100 && Number.isInteger(value * 2);
    case 'sqft':
      return typeof value === 'number' && Number.isFinite(value)
        && value > 0 && value <= 10_000_000;
    case 'yearBuilt':
      return Number.isInteger(value) && (value as number) >= 1600 && (value as number) <= 2100;
    default: return false;
  }
}

export type FactVerdict = { ok: true } | { ok: false; reason: string };

/** Validate one fact. `today` (ISO date) is caller-supplied so this
 * stays pure; a retrieval date in the future is refused. A fact from a
 * property platform is recordable only under a licensed API or terms
 * that permit recording it — the licenceNote must say so; "saw it on
 * the page" is link-out territory, not a recorded fact. */
export function validateFact(
  fact: Partial<FactRecord> & { field?: string },
  opts: { today?: string; accessMode?: string } = {},
): FactVerdict {
  if (!fact || !ALLOWED_FACT_FIELDS.includes(fact.field as FactField)) {
    return { ok: false, reason: `field not on the lawful-facts allowlist: ${String(fact?.field)}` };
  }
  if (!factValueOk(fact.field as FactField, fact.value)) {
    return { ok: false, reason: `implausible ${fact.field} value: ${String(fact.value)}` };
  }
  if (!nonEmpty(fact.sourceName)) return { ok: false, reason: 'fact needs a source name' };
  if (!isValidIsoDate(fact.retrievedAt)) {
    return { ok: false, reason: 'fact needs a valid retrievedAt date (YYYY-MM-DD)' };
  }
  if (opts.today !== undefined) {
    if (!isValidIsoDate(opts.today)) return { ok: false, reason: 'today must be YYYY-MM-DD' };
    if ((fact.retrievedAt as string) > opts.today) {
      return { ok: false, reason: 'retrievedAt is in the future' };
    }
  }
  if (!nonEmpty(fact.licenceNote)) {
    return { ok: false, reason: 'fact needs a licence/terms note naming the basis for recording it' };
  }
  if (fact.sourceUrl !== undefined && !isHttpsUrl(fact.sourceUrl)) {
    return { ok: false, reason: 'sourceUrl must be an https URL' };
  }
  if (fact.sourceClass === 'property-platform'
    && opts.accessMode !== 'licensed-api'
    && !/terms permit|licensed/i.test(fact.licenceNote)) {
    return {
      ok: false,
      reason: 'property-platform fact needs a licensed API or terms that permit recording it; otherwise link out only',
    };
  }
  return { ok: true };
}

/** Merge newly found facts into what is already recorded. A conflicting
 * value never silently overwrites: both stay, flagged as a conflict for
 * a human/bot to resolve. Identical field+value+source is a duplicate. */
export interface MergedFacts {
  facts: FactRecord[];
  conflicts: { field: FactField; values: (string | number)[] }[];
  rejected: { fact: Partial<FactRecord>; reason: string }[];
}

export function mergeFacts(
  existing: readonly FactRecord[],
  incoming: readonly (Partial<FactRecord> & { field?: string })[],
  opts: { today?: string; accessMode?: string } = {},
): MergedFacts {
  const facts = [...existing];
  const rejected: MergedFacts['rejected'] = [];
  for (const f of incoming) {
    const v = validateFact(f, opts);
    if (!v.ok) { rejected.push({ fact: f, reason: v.reason }); continue; }
    const rec = f as FactRecord;
    const dupe = facts.some((x) => x.field === rec.field
      && x.value === rec.value && x.sourceName === rec.sourceName);
    if (!dupe) facts.push(rec);
  }
  const conflicts: MergedFacts['conflicts'] = [];
  for (const field of ALLOWED_FACT_FIELDS) {
    const values = [...new Set(facts.filter((f) => f.field === field).map((f) => f.value))];
    if (values.length > 1) conflicts.push({ field, values });
  }
  return { facts, conflicts, rejected };
}

/** The value to display for a field: official open data outranks a
 * platform, then newest retrieval wins. UNKNOWN (null) when nothing is
 * recorded — never a guessed zero. */
export function displayFact(
  facts: readonly FactRecord[],
  field: FactField,
): FactRecord | null {
  const rank = (c: SourceClass): number =>
    c === 'official-open-data' ? 0 : c === 'owner-provided' ? 1
      : c === 'open-map-data' ? 2 : 3;
  const mine = facts.filter((f) => f.field === field);
  if (mine.length === 0) return null;
  return [...mine].sort((a, b) =>
    rank(a.sourceClass) - rank(b.sourceClass)
    || b.retrievedAt.localeCompare(a.retrievedAt))[0];
}

/* ---- Media: link out unless licensed ---- */

export type MediaKind = 'photo' | 'floor-plan' | 'tour';
export type MediaLicence =
  | 'licensed'          // a licence naming this use
  | 'open-licence'      // e.g. CC / open data licence, attribution kept
  | 'owner-provided'
  | 'all-rights-reserved'
  | 'unknown';

export interface MediaRef {
  kind: MediaKind;
  /** https link to the media at its source (the link-out target). */
  url: string;
  sourceName: string;
  licence: MediaLicence;
  licenceNote?: string;
}

export type MediaAction = 'COPY_OK' | 'EMBED_OK' | 'LINK_OUT_ONLY' | 'REFUSED';

export interface MediaDecision {
  action: MediaAction;
  reason: string;
  /** The link to show when action is LINK_OUT_ONLY (or alongside). */
  linkOutUrl: string | null;
}

/** Decide what may be done with a photo / floor plan / tour.
 * Default LINK_OUT_ONLY. Copy/embed only with a named licence, and for
 * a private residence only when the owner himself provided it —
 * a listing licence does not turn someone's home interior into ours. */
export function decideMediaUse(
  media: MediaRef,
  target: Pick<SearchTarget, 'kind'>,
): MediaDecision {
  if (!media || !isHttpsUrl(media.url) || !nonEmpty(media.sourceName)) {
    return { action: 'REFUSED', reason: 'media needs an https source URL and a source name', linkOutUrl: null };
  }
  const linkOut = (reason: string): MediaDecision =>
    ({ action: 'LINK_OUT_ONLY', reason, linkOutUrl: media.url });
  if (isPrivateResidence(target) && media.licence !== 'owner-provided') {
    return linkOut('private residence: link out to the source; never copy or embed its photos/floor plan');
  }
  switch (media.licence) {
    case 'owner-provided':
      return { action: 'COPY_OK', reason: 'owner provided this media himself', linkOutUrl: media.url };
    case 'licensed':
    case 'open-licence':
      if (!nonEmpty(media.licenceNote)) {
        return linkOut('licence claimed but not named — link out until the licence is recorded');
      }
      return {
        action: media.kind === 'tour' ? 'EMBED_OK' : 'COPY_OK',
        reason: `licensed (${media.licenceNote}); keep attribution + source + date with it`,
        linkOutUrl: media.url,
      };
    default:
      return linkOut(`no licence to copy (${media.licence}) — link out to ${media.sourceName} instead`);
  }
}

/* ---- Exterior honesty labels ---- */

export type ExteriorLabel = 'VERIFIED' | 'RECONSTRUCTED' | 'FICTIONAL';

export const EXTERIOR_LABEL_TEXT: Record<ExteriorLabel, string> = {
  VERIFIED: 'VERIFIED exterior — official or licensed evidence of this actual building, source + date shown.',
  RECONSTRUCTED: 'RECONSTRUCTED exterior — built up from the footprint and public facts. Not a photo of the real building.',
  FICTIONAL: 'FICTIONAL exterior — bots invented this; no record of the real building was found.',
};

export interface ExteriorEvidence {
  /** Official/open footprint or licensed/owner exterior visual of THIS building. */
  hasVerifiedVisualOrFootprint: boolean;
  sourceName?: string;
  retrievedAt?: string;
  /** Open footprint dimensions / public facts to reconstruct from. */
  hasFootprintOrFacts: boolean;
}

/** VERIFIED needs named, dated evidence; footprint/facts alone is a
 * RECONSTRUCTION; nothing at all is FICTIONAL. Never upgrades itself. */
export function labelExterior(ev: ExteriorEvidence): ExteriorLabel {
  if (ev.hasVerifiedVisualOrFootprint
    && nonEmpty(ev.sourceName) && isValidIsoDate(ev.retrievedAt)) {
    return 'VERIFIED';
  }
  if (ev.hasFootprintOrFacts || ev.hasVerifiedVisualOrFootprint) return 'RECONSTRUCTED';
  return 'FICTIONAL';
}

/* ---- Interior outcome (feeds interiors-realism-pipeline.ts) ---- */

export type InteriorOutcome =
  | 'VERIFIED_PUBLIC'  // licensed/official public interior, shown as real
  | 'LINK_OUT_ONLY'    // interior exists at the platform; we show the link
  | 'BOT_BUILT'        // labelled simulation (not-found handoff / private home)
  | 'NO_DATA';         // nothing found and nothing to build from

export const INTERIOR_OUTCOME_TEXT: Record<InteriorOutcome, string> = {
  VERIFIED_PUBLIC: 'REAL interior — verified licensed/official or owner-provided source, credited + dated.',
  LINK_OUT_ONLY: 'Interior is at the source — link out to see it. Not copied here.',
  BOT_BUILT: 'BOT_BUILT interior — SIMULATED by the bots. Not the real inside.',
  NO_DATA: 'NO_DATA — no public interior record found. Nothing invented.',
};

/* ---- Recording an attempt: the workflow state machine ---- */

export interface SearchAttempt {
  sourceClass: SourceClass;
  sourceName: string;
  accessMode: string; // validated against ALLOWED_ACCESS_MODES
  barrier: Barrier;
  searchedAt: string; // ISO date
  result: 'found' | 'not-found' | 'blocked';
  facts?: (Partial<FactRecord> & { field?: string })[];
  media?: MediaRef[];
  exteriorEvidence?: ExteriorEvidence;
  /** For a private residence: source is official open data or the home
   * is publicly listed. Without this, facts are refused. */
  publiclyListedOrOfficial?: boolean;
}

export interface BotBuiltHandoff {
  kind: 'BOT_BUILT';
  townId: string;
  targetId: string;
  targetLabel: string;
  surface: SearchSurface;
  reason: 'NOT_FOUND_AFTER_LAWFUL_SEARCH' | 'ALL_SOURCES_BLOCKED_BY_BARRIERS';
  label: string;
  /** Only validated facts ride along; media only as link-outs. */
  factsCarriedOver: FactRecord[];
  mediaLinkOuts: { kind: MediaKind; url: string; sourceName: string }[];
  exteriorLabel: ExteriorLabel;
  interiorOutcome: InteriorOutcome | null;
  attemptedSources: SourceClass[];
}

export interface AttemptOutcome {
  ok: boolean;
  reason: string;
  assignment: SearchAssignment;
  acceptedFacts: FactRecord[];
  rejectedFacts: { fact: Partial<FactRecord>; reason: string }[];
  mediaDecisions: MediaDecision[];
  exteriorLabel: ExteriorLabel | null;
  interiorOutcome: InteriorOutcome | null;
  handoff: BotBuiltHandoff | null;
}

function makeHandoff(
  a: SearchAssignment,
  reason: BotBuiltHandoff['reason'],
  facts: FactRecord[],
  media: MediaRef[],
): BotBuiltHandoff {
  return {
    kind: 'BOT_BUILT',
    townId: a.townId,
    targetId: a.targetId,
    targetLabel: a.targetLabel,
    surface: a.surface,
    reason,
    label: a.surface === 'interior'
      ? INTERIOR_OUTCOME_TEXT.BOT_BUILT
      : 'BOT_BUILT exterior — SIMULATED by the bots. Not the real building.',
    factsCarriedOver: facts,
    mediaLinkOuts: media
      .filter((m) => isHttpsUrl(m.url))
      .map((m) => ({ kind: m.kind, url: m.url, sourceName: m.sourceName })),
    // Facts/footprint make it a reconstruction; with nothing it is fiction.
    exteriorLabel: labelExterior({
      hasVerifiedVisualOrFootprint: false,
      hasFootprintOrFacts: facts.length > 0,
    }),
    interiorOutcome: a.surface === 'interior' ? 'BOT_BUILT' : null,
    attemptedSources: [...a.attemptedSources],
  };
}

/** Record one bot attempt against one assignment. Pure: returns the
 * next assignment state, never mutates the input.
 *
 * Rules enforced here, in order:
 *  1. Access mode must be lawful (no scraping/bypass strings).
 *  2. A barrier (terms/login/paywall/captcha) stops that source: any
 *     facts/media claimed from behind it are refused outright.
 *  3. Facts pass the allowlist + source/date/licence validation;
 *     private-residence facts need official/publicly-listed basis.
 *  4. Media is link-out unless licensed (decideMediaUse).
 *  5. Not-found / blocked with sources remaining -> next source.
 *     Exhausted -> BOT_BUILT handoff. */
export function recordAttempt(
  assignment: SearchAssignment,
  attempt: SearchAttempt,
  opts: { today?: string; priorFacts?: readonly FactRecord[] } = {},
): AttemptOutcome {
  const base: AttemptOutcome = {
    ok: false, reason: '', assignment,
    acceptedFacts: [], rejectedFacts: [], mediaDecisions: [],
    exteriorLabel: null, interiorOutcome: null, handoff: null,
  };
  if (assignment.status === 'HANDED_OFF_BOT_BUILT' || assignment.status === 'FOUND') {
    return { ...base, reason: `assignment already ${assignment.status}; no further attempts` };
  }
  if (!ALLOWED_ACCESS_MODES.includes(attempt.accessMode as AccessMode)) {
    return {
      ...base,
      reason: `access mode refused: ${attempt.accessMode} — lawful access only `
        + `(${ALLOWED_ACCESS_MODES.join(' / ')}); no scraping past terms, logins, paywalls, or captchas`,
    };
  }
  if (!BARRIERS.includes(attempt.barrier)) {
    return { ...base, reason: `unknown barrier: ${String(attempt.barrier)}` };
  }
  if (!isValidIsoDate(attempt.searchedAt)) {
    return { ...base, reason: 'attempt needs a valid searchedAt date (YYYY-MM-DD)' };
  }
  if (!assignment.remainingSources.includes(attempt.sourceClass)) {
    return {
      ...base,
      reason: `source ${attempt.sourceClass} is not in this assignment's remaining plan `
        + `(${assignment.remainingSources.join(', ') || 'none left'})`,
    };
  }

  const next: SearchAssignment = {
    ...assignment,
    status: 'SEARCHING',
    remainingSources: assignment.remainingSources.filter((s) => s !== attempt.sourceClass),
    attemptedSources: [...assignment.attemptedSources, attempt.sourceClass],
  };
  const priorFacts = [...(opts.priorFacts ?? [])];
  const exhausted = next.remainingSources.length === 0;

  /* Barrier: stop, take nothing from behind it, move on or hand off. */
  if (attempt.barrier !== 'none' || attempt.result === 'blocked') {
    const barrier = attempt.barrier === 'none' ? 'terms-prohibit' : attempt.barrier;
    const claimed = (attempt.facts?.length ?? 0) + (attempt.media?.length ?? 0);
    next.status = exhausted ? 'HANDED_OFF_BOT_BUILT' : 'BLOCKED_BY_BARRIER';
    return {
      ...base,
      ok: true,
      reason: `barrier at ${attempt.sourceName}: ${barrier} — stopped, not bypassed`
        + (claimed > 0 ? `; ${claimed} item(s) claimed from behind the barrier refused` : '')
        + (exhausted ? '; lawful sources exhausted -> BOT_BUILT handoff' : '; try the next lawful source'),
      assignment: next,
      rejectedFacts: (attempt.facts ?? []).map((fact) => ({
        fact, reason: `claimed from behind a ${barrier} barrier — refused`,
      })),
      handoff: exhausted
        ? makeHandoff(next, 'ALL_SOURCES_BLOCKED_BY_BARRIERS', priorFacts, [])
        : null,
    };
  }

  /* Not found here: next source, or BOT_BUILT when the plan runs out. */
  if (attempt.result === 'not-found') {
    next.status = exhausted ? 'HANDED_OFF_BOT_BUILT' : 'NOT_FOUND';
    return {
      ...base,
      ok: true,
      reason: exhausted
        ? `not found at ${attempt.sourceName}; lawful sources exhausted -> BOT_BUILT handoff`
        : `not found at ${attempt.sourceName}; try the next lawful source`,
      assignment: next,
      handoff: exhausted
        ? makeHandoff(next, 'NOT_FOUND_AFTER_LAWFUL_SEARCH', priorFacts, [])
        : null,
    };
  }

  /* Found: validate everything before anything is recorded. */
  if (assignment.privateResidenceCaution
    && attempt.sourceClass !== 'official-open-data'
    && attempt.sourceClass !== 'owner-provided'
    && attempt.publiclyListedOrOfficial !== true) {
    return {
      ...base,
      reason: 'private residence: facts refused — source must be official open data, '
        + 'owner-provided, or a publicly listed page (publiclyListedOrOfficial)',
    };
  }
  const merged = mergeFacts(priorFacts, attempt.facts ?? [], {
    today: opts.today, accessMode: attempt.accessMode,
  });
  const accepted = merged.facts.filter((f) => !priorFacts.includes(f));
  const media = attempt.media ?? [];
  const mediaDecisions = media.map((m) => decideMediaUse(m, assignment));
  const anyCopyable = mediaDecisions.some(
    (d) => d.action === 'COPY_OK' || d.action === 'EMBED_OK');
  const anyLinkOut = mediaDecisions.some((d) => d.action === 'LINK_OUT_ONLY');

  const exteriorLabel = assignment.surface === 'exterior'
    ? labelExterior(attempt.exteriorEvidence ?? {
      hasVerifiedVisualOrFootprint: false,
      hasFootprintOrFacts: merged.facts.length > 0,
    })
    : null;

  let interiorOutcome: InteriorOutcome | null = null;
  if (assignment.surface === 'interior') {
    // decideMediaUse already refuses copy/embed for a private home
    // unless owner-provided, so anyCopyable here is safe to show real.
    interiorOutcome = anyCopyable ? 'VERIFIED_PUBLIC'
      : anyLinkOut ? 'LINK_OUT_ONLY'
        : merged.facts.length > 0 ? 'BOT_BUILT' : 'NO_DATA';
  }

  const foundSomething = accepted.length > 0 || mediaDecisions.length > 0
    || exteriorLabel === 'VERIFIED';
  if (!foundSomething) {
    // "Found" with nothing valid recorded is a not-found, honestly.
    next.status = exhausted ? 'HANDED_OFF_BOT_BUILT' : 'NOT_FOUND';
    return {
      ...base,
      ok: true,
      reason: 'found claimed but nothing valid recorded — treated as not-found'
        + (exhausted ? '; lawful sources exhausted -> BOT_BUILT handoff' : ''),
      assignment: next,
      rejectedFacts: merged.rejected,
      mediaDecisions,
      exteriorLabel,
      interiorOutcome,
      handoff: exhausted
        ? makeHandoff(next, 'NOT_FOUND_AFTER_LAWFUL_SEARCH', priorFacts, media)
        : null,
    };
  }

  next.status = accepted.length === 0 && anyLinkOut && !anyCopyable
    ? 'FOUND_LINKOUT_ONLY'
    : 'FOUND';
  return {
    ...base,
    ok: true,
    reason: next.status === 'FOUND_LINKOUT_ONLY'
      ? `found at ${attempt.sourceName}; licence/terms allow link-out only`
      : `found at ${attempt.sourceName}; ${accepted.length} fact(s) recorded with source + date`,
    assignment: next,
    acceptedFacts: accepted,
    rejectedFacts: merged.rejected,
    mediaDecisions,
    exteriorLabel,
    interiorOutcome,
    handoff: null,
  };
}

/* ---- Town coverage summary: counts per category, never blurred ---- */

export interface TownCoverage {
  townId: string;
  assignments: number;
  byStatus: Record<AssignmentStatus, number>;
  exteriorLabels: Record<ExteriorLabel, number>;
  /** Assignments still owing a search (QUEUED/SEARCHING/NOT_FOUND/BLOCKED). */
  stillOwed: number;
  note: string;
}

export function townCoverage(
  townId: string,
  assignments: readonly SearchAssignment[],
  exteriorLabels: readonly ExteriorLabel[] = [],
): TownCoverage {
  const mine = assignments.filter((a) => a.townId === townId);
  const byStatus: Record<AssignmentStatus, number> = {
    QUEUED: 0, SEARCHING: 0, FOUND: 0, FOUND_LINKOUT_ONLY: 0,
    NOT_FOUND: 0, BLOCKED_BY_BARRIER: 0, HANDED_OFF_BOT_BUILT: 0,
  };
  for (const a of mine) byStatus[a.status] += 1;
  const labels: Record<ExteriorLabel, number> = {
    VERIFIED: 0, RECONSTRUCTED: 0, FICTIONAL: 0,
  };
  for (const l of exteriorLabels) labels[l] += 1;
  const stillOwed = byStatus.QUEUED + byStatus.SEARCHING
    + byStatus.NOT_FOUND + byStatus.BLOCKED_BY_BARRIER;
  return {
    townId,
    assignments: mine.length,
    byStatus,
    exteriorLabels: labels,
    stillOwed,
    note: 'Counts are per category: FOUND_LINKOUT_ONLY is not FOUND, '
      + 'HANDED_OFF_BOT_BUILT is a labelled simulation, and only '
      + 'VERIFIED exteriors are evidence of the real building.',
  };
}

/* ---- Honesty self-check ---- */

export function exteriorSearchHonestyViolations(): string[] {
  const v: string[] = [];
  if (EXTERIOR_SEARCH_CAN_EXECUTE !== false) v.push('can-execute');
  for (const surface of ['exterior', 'interior'] as const) {
    const plan = SOURCE_PLAN[surface];
    if (plan[0]?.sourceClass !== 'official-open-data') v.push(`${surface}-official-first`);
    for (const entry of plan) {
      if (entry.sourceClass === 'property-platform' && entry.mediaUse !== 'LINK_OUT_ONLY') {
        v.push(`${surface}-platform-not-linkout`);
      }
      if (entry.sourceClass === 'property-platform'
        && entry.termsCheck !== 'MUST_CHECK_BEFORE_USE') {
        v.push(`${surface}-platform-terms-unchecked`);
      }
    }
  }
  if (ALLOWED_FACT_FIELDS.join('|') !== 'address|beds|baths|sqft|yearBuilt') {
    v.push('fact-allowlist-drifted');
  }
  for (const bad of ['scraping', 'login-bypass', 'paywall-bypass', 'captcha-solving']) {
    if ((ALLOWED_ACCESS_MODES as readonly string[]).includes(bad)) v.push(`access-${bad}`);
  }
  for (const label of ['VERIFIED', 'RECONSTRUCTED', 'FICTIONAL'] as const) {
    if (!EXTERIOR_LABEL_TEXT[label]) v.push(`label-${label}`);
  }
  if (!SEARCH_PROHIBITIONS.some((p) => /captcha/i.test(p))) v.push('prohibitions-captcha');
  if (!SEARCH_PROHIBITIONS.some((p) => /private residence/i.test(p))) v.push('prohibitions-private');
  return v;
}

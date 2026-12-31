/* Enterable places registry (owner Dec 30, 2026: "enterable things
 * and places built to exact ... bots be ready to create wisely in
 * the world map if need to u call it a reconstruction in info").
 *
 * AUDIT / NO DUPLICATES: this file is only the category registry.
 * Interiors already live in enterable-buildings.ts (SIMULATED),
 * enterable-everything.ts (GAME SIM), interiors-realism-pipeline.ts
 * (REAL_PUBLIC / BOT_BUILT / NO_DATA), world-reality-buildings.ts
 * (classifyInterior VERIFIED / RECONSTRUCTED / FICTIONAL, private +
 * restricted refusal), vertical-world-layers.ts (public caves,
 * swim/dive, underground/underwater bands). Nothing here rebuilds
 * rooms, entry gameplay, or classification — rows point at them.
 *
 * LAW: exact only with a verified source, labelled VERIFIED in the
 * info. No exact source, bots create wisely from footprint/rooms/
 * type and the info label is RECONSTRUCTION, never shown as real.
 * Game-only places are FICTIONAL. Private/restricted interiors are
 * refused: NO_DATA, never invented as fact. No network, no secrets,
 * execution DISABLED. */

export const ENTERABLE_PLACES_EXECUTION = 'DISABLED' as const;
export const enterablePlacesCanExecute = (): false => false;

export type EnterableInfoLabel = 'VERIFIED' | 'RECONSTRUCTION' | 'FICTIONAL' | 'NO_DATA';
export const ENTERABLE_INFO_LABELS: EnterableInfoLabel[] = [
  'VERIFIED', 'RECONSTRUCTION', 'FICTIONAL', 'NO_DATA',
];
export const ENTERABLE_INFO_LABEL_TEXT: Record<EnterableInfoLabel, string> = {
  VERIFIED: 'VERIFIED — exact from a verified public/owner source on record.',
  RECONSTRUCTION: 'RECONSTRUCTION — bot-built wisely from footprint/rooms/type; not the exact real inside.',
  FICTIONAL: 'FICTIONAL — game/story place, not a real place.',
  NO_DATA: 'NO_DATA — private/restricted or no source; interior not shown, never invented as fact.',
};

/** Canonical bot names only: STAR above the 12 Tribe principals.
 *  Assignment is a task, never an identity change. */
export type EnterableBot =
  | 'STAR' | 'JUDAH' | 'REUBEN' | 'GAD' | 'ASHER' | 'NAPHTALI' | 'MANASSEH'
  | 'SIMEON' | 'LEVI' | 'ISSACHAR' | 'ZEBULUN' | 'JOSEPH' | 'BENJAMIN';
export const ENTERABLE_BOTS: EnterableBot[] = [
  'STAR', 'JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
  'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN',
];

export interface EnterablePlaceCategory {
  id: string;
  label: string;
  /** Who may enter, in the world map, and which parts. */
  entryRule: string;
  /** Source needed before anything may be called exact/VERIFIED. */
  exactSourceNeeded: string;
  /** How bots create it wisely when no exact source exists. */
  reconstructionRule: string;
  /** Labels this category may carry; first is the default today. */
  infoLabels: EnterableInfoLabel[];
  /** Private/restricted refusal for this category. */
  refusal: string;
  /** Bot creator assignment (STAR coordinates; Tribe principal builds). */
  botCreator: EnterableBot;
  /** Existing module this category builds on — no duplicate engine. */
  buildsOn: string;
}

const C = (c: EnterablePlaceCategory): EnterablePlaceCategory => c;
const REFUSE_PRIVATE =
  'Private/restricted parts refused: NO_DATA, never reconstructed or shown as fact.';
const EXACT_PUBLIC =
  'Verified public plan/photo/footprint with provenance (place + date) on record.';

export const ENTERABLE_PLACE_CATEGORIES: EnterablePlaceCategory[] = [
  C({ id: 'homes-public', label: 'Homes (public parts only)', entryRule: 'Exterior + owner-shared/public parts only; a real private home interior is never entered as fact.', exactSourceNeeded: 'Owner-provided plan/photos with owner consent, or a verified public listing plan.', reconstructionRule: 'Generic bot-built home from footprint/room count, labelled RECONSTRUCTION; never tied to a real occupant.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'JUDAH', buildsOn: 'world-reality-buildings classifyInterior PRIVATE_RESIDENCE' }),
  C({ id: 'stores', label: 'Stores', entryRule: 'Sales floor during open hours; stockroom/office only if public or owner-shared.', exactSourceNeeded: EXACT_PUBLIC, reconstructionRule: 'Aisles/checkout from footprint + store type, labelled RECONSTRUCTION.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'REUBEN', buildsOn: 'interiors-realism-pipeline ROOM_PROGRAMS' }),
  C({ id: 'restaurants', label: 'Restaurants', entryRule: 'Dining room during open hours; kitchen only if public/owner-shared.', exactSourceNeeded: EXACT_PUBLIC + ' Real menu only from a connected/official source.', reconstructionRule: 'Dining/kitchen layout from footprint + cuisine type, labelled RECONSTRUCTION; menu never invented as real.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'GAD', buildsOn: 'interiors-realism-pipeline ROOM_PROGRAMS' }),
  C({ id: 'hotels', label: 'Hotels', entryRule: 'Lobby/public floors open; guest rooms only generic or owner-shared, never a real guest room as fact.', exactSourceNeeded: EXACT_PUBLIC, reconstructionRule: 'Lobby + generic room from footprint/floors, labelled RECONSTRUCTION.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'ASHER', buildsOn: 'enterable-buildings floors/stairs' }),
  C({ id: 'transit-stations', label: 'Transit stations', entryRule: 'Public concourse/platforms; staff/tunnel-restricted areas refused.', exactSourceNeeded: 'Official agency station plan/map with provenance.', reconstructionRule: 'Concourse/platform from footprint + lines served, labelled RECONSTRUCTION; live times only from a real feed.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'NAPHTALI', buildsOn: 'world-reality-buildings + GTFS hookup rows' }),
  C({ id: 'airports', label: 'Airports', entryRule: 'Public terminal areas only; airside/secure areas refused as fact.', exactSourceNeeded: 'Official airport terminal map with provenance.', reconstructionRule: 'Terminal halls/gates from footprint, labelled RECONSTRUCTION; flights only from a real feed.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'MANASSEH', buildsOn: 'world-reality-buildings transport category' }),
  C({ id: 'hospitals-public', label: 'Hospitals (public)', entryRule: 'Lobby/public areas only; wards/clinical areas refused.', exactSourceNeeded: 'Official public wayfinding map with provenance.', reconstructionRule: 'Lobby/waiting layout from footprint, labelled RECONSTRUCTION; no patient/clinical detail ever.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'SIMEON', buildsOn: 'world-reality-buildings health category' }),
  C({ id: 'schools-public', label: 'Schools (public)', entryRule: 'Public/event areas only; classrooms/offices only if public or owner-shared.', exactSourceNeeded: 'Official public campus map with provenance.', reconstructionRule: 'Lobby/gym/hall from footprint, labelled RECONSTRUCTION; no student detail ever.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'LEVI', buildsOn: 'world-reality-buildings education category' }),
  C({ id: 'museums', label: 'Museums', entryRule: 'Public galleries during open hours; storage/restricted refused.', exactSourceNeeded: EXACT_PUBLIC, reconstructionRule: 'Galleries from footprint + collection type, labelled RECONSTRUCTION; exhibits never invented as real holdings.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'ISSACHAR', buildsOn: 'interiors-realism-pipeline ROOM_PROGRAMS' }),
  C({ id: 'stadiums', label: 'Stadiums', entryRule: 'Public concourse/seats; locker/team/restricted areas refused.', exactSourceNeeded: 'Official venue seating/concourse map with provenance.', reconstructionRule: 'Bowl/concourse from footprint + capacity type, labelled RECONSTRUCTION.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'ZEBULUN', buildsOn: 'world-reality-buildings venue category' }),
  C({ id: 'offices-public', label: 'Offices (public)', entryRule: 'Lobby/public floors only; tenant floors refused unless owner-shared.', exactSourceNeeded: EXACT_PUBLIC, reconstructionRule: 'Lobby + generic floor plate from footprint/floors, labelled RECONSTRUCTION.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'JOSEPH', buildsOn: 'enterable-buildings floors/stairs' }),
  C({ id: 'warehouses', label: 'Warehouses', entryRule: 'Exterior + owner-shared/public tour areas; a real tenant interior refused as fact.', exactSourceNeeded: 'Owner-provided or verified public plan with provenance.', reconstructionRule: 'Aisles/bays from footprint, labelled RECONSTRUCTION; inventory never invented as real.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'BENJAMIN', buildsOn: 'world-reality-buildings industrial category' }),
  C({ id: 'farms', label: 'Farms', entryRule: 'Public/owner-shared areas; a real private farm interior refused as fact.', exactSourceNeeded: 'Owner-provided or verified public source with provenance.', reconstructionRule: 'Barns/fields from footprint + farm type, labelled RECONSTRUCTION; crops/livestock never invented as real.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'JUDAH', buildsOn: 'vertical-world-layers ground band' }),
  C({ id: 'boats', label: 'Boats', entryRule: 'Deck/cabin of public, tour, or owner-shared boats; a real private boat interior refused as fact.', exactSourceNeeded: 'Verified public deck plan or owner-provided photos with provenance.', reconstructionRule: 'Deck/cabin from hull type/length, labelled RECONSTRUCTION.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'REUBEN', buildsOn: 'enterable-everything boat (game) + vehicle panels' }),
  C({ id: 'planes', label: 'Planes', entryRule: 'Cabin of public/tour/owner-shared aircraft; cockpit/restricted refused as fact.', exactSourceNeeded: 'Verified public cabin/seat plan with provenance.', reconstructionRule: 'Cabin rows from aircraft type, labelled RECONSTRUCTION; live position only from a real feed.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'GAD', buildsOn: 'enterable-everything plane (game) + vehicle panels' }),
  C({ id: 'trains', label: 'Trains', entryRule: 'Passenger cars of public services; cab/restricted refused as fact.', exactSourceNeeded: 'Official public car/seat plan with provenance.', reconstructionRule: 'Car layout from train type, labelled RECONSTRUCTION; live position only from a real feed.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'ASHER', buildsOn: 'vehicle intelligence panels' }),
  C({ id: 'buses', label: 'Buses', entryRule: 'Passenger cabin of public services; driver/restricted refused as fact.', exactSourceNeeded: 'Official public vehicle plan with provenance.', reconstructionRule: 'Seats/aisle from bus type, labelled RECONSTRUCTION; live position only from a real feed.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'NAPHTALI', buildsOn: 'vehicle intelligence panels' }),
  C({ id: 'cars', label: 'Cars', entryRule: 'Generic/public/owner-shared car interior; a real private car interior refused as fact.', exactSourceNeeded: 'Verified public model interior source or owner-provided photos.', reconstructionRule: 'Cabin from make/model type, labelled RECONSTRUCTION; never tied to a real owner/plate.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'MANASSEH', buildsOn: 'enterable-everything car (game) + vehicle panels' }),
  C({ id: 'caves-public', label: 'Caves (public)', entryRule: 'Public show caves / permitted routes only; closed/restricted caves refused.', exactSourceNeeded: 'Official public cave survey/map with provenance and access status.', reconstructionRule: 'Passages from public survey outline, labelled RECONSTRUCTION; never a route into a closed cave.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: 'Closed/restricted caves refused: NO_DATA, no invented route.', botCreator: 'SIMEON', buildsOn: 'vertical-world-layers CAVE_POLICY / SHOW_CAVES' }),
  C({ id: 'underwater', label: 'Underwater', entryRule: 'Swim/dive in public water; restricted/wreck-protected interiors refused as fact.', exactSourceNeeded: 'Verified public chart/survey with provenance.', reconstructionRule: 'Water column/terrain from bathymetry type, labelled RECONSTRUCTION; simulated swim never shown as real.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'LEVI', buildsOn: 'vertical-world-layers underwater band + swim modes' }),
  C({ id: 'underground', label: 'Underground', entryRule: 'Public tunnels/stations/museums only; restricted utility/secure tunnels refused.', exactSourceNeeded: 'Official public underground map with provenance.', reconstructionRule: 'Passages from public outline + depth band, labelled RECONSTRUCTION.', infoLabels: ['RECONSTRUCTION', 'VERIFIED', 'FICTIONAL', 'NO_DATA'], refusal: REFUSE_PRIVATE, botCreator: 'ISSACHAR', buildsOn: 'vertical-world-layers underground band' }),
];

export const enterablePlaceCategory = (id: string): EnterablePlaceCategory | null =>
  ENTERABLE_PLACE_CATEGORIES.find((c) => c.id === id) ?? null;

/** Decide the info label. Exact needs verified source + public/owner
 *  consent; private/restricted without that is NO_DATA; fictional
 *  places are FICTIONAL; everything else bot-built is RECONSTRUCTION. */
export function enterableInfoLabel(input: {
  categoryId: string;
  hasVerifiedSource?: boolean;
  ownerProvided?: boolean;
  sensitivity?: 'PUBLIC' | 'PRIVATE' | 'RESTRICTED';
  fictionalPlace?: boolean;
}): { label: EnterableInfoLabel; reason: string } {
  const cat = enterablePlaceCategory(input.categoryId);
  if (!cat) return { label: 'NO_DATA', reason: 'Unknown category: NO_DATA, never invented.' };
  if (input.fictionalPlace) return { label: 'FICTIONAL', reason: 'Game/story place: FICTIONAL in every mode.' };
  const sens = input.sensitivity ?? 'PUBLIC';
  if (sens !== 'PUBLIC' && !(input.ownerProvided && input.hasVerifiedSource)) {
    return { label: 'NO_DATA', reason: `${cat.label}: ${cat.refusal}` };
  }
  if (input.hasVerifiedSource && (sens === 'PUBLIC' || input.ownerProvided)) {
    return { label: 'VERIFIED', reason: 'Exact from verified source on record.' };
  }
  return { label: 'RECONSTRUCTION', reason: `Bot-built wisely (${cat.botCreator} creates, STAR coordinates); labelled RECONSTRUCTION in info, not exact.` };
}

export function enterablePlacesCounts() {
  const byBot: Record<string, number> = {};
  for (const c of ENTERABLE_PLACE_CATEGORIES) byBot[c.botCreator] = (byBot[c.botCreator] ?? 0) + 1;
  return {
    categories: ENTERABLE_PLACE_CATEGORIES.length,
    labels: ENTERABLE_INFO_LABELS.length,
    botsAssigned: Object.keys(byBot).length,
    byBot,
    verifiedToday: 0, // no category is exact until a verified source is on record
    connected: 0,
    live: 0,
    execution: ENTERABLE_PLACES_EXECUTION,
  };
}

export function enterablePlacesProblems(): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const c of ENTERABLE_PLACE_CATEGORIES) {
    if (ids.has(c.id)) out.push(`duplicate category ${c.id}`);
    ids.add(c.id);
    if (!c.entryRule || !c.exactSourceNeeded || !c.reconstructionRule || !c.refusal || !c.buildsOn)
      out.push(`${c.id}: entry/exact/reconstruction/refusal/buildsOn all required`);
    if (!ENTERABLE_BOTS.includes(c.botCreator)) out.push(`${c.id}: botCreator not canonical`);
    if (!c.infoLabels.includes('RECONSTRUCTION') || !c.infoLabels.includes('NO_DATA'))
      out.push(`${c.id}: must allow RECONSTRUCTION + NO_DATA labels`);
    if (!/RECONSTRUCTION/.test(c.reconstructionRule)) out.push(`${c.id}: reconstruction rule must name the label`);
    if (!/NO_DATA|refused/i.test(c.refusal)) out.push(`${c.id}: refusal must refuse private/restricted`);
  }
  if (enterablePlacesCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

/**
 * Earnings Ventures + Mission Control to-dos (Daniel, 2026-12-13
 * night). Daniel's words, recorded as structure: "We buy land and
 * build hotels/houses to rent and sell, cars all ourselves. Once
 * food grown selling those, buying land build restaurants making
 * meals with food grown. Put stuff that belongs on to-do list and
 * build what you can."
 *
 * Single home: web src/earnings-ventures.ts is a shim, Expo
 * mobile/tablet imports this same file — phone = tablet, no copy.
 * Built ON the Mission Control contract (mission-control.ts):
 * goals are missions, tasks are to-dos with dependencies, the
 * $3M Sovereign Campus trigger and profits-only funding gate
 * govern every spend-shaped step.
 *
 * Truth law: every venture is STRUCTURED or PLANNED — none is
 * LIVE, none owns land, a building, a car, a crop or a
 * restaurant. No fake properties, prices, rents, menus, yields
 * or revenue. Cost and revenue are UNKNOWN until a sourced
 * estimate/record with provenance exists — UNKNOWN is never
 * zero. No 0-100 scores; qualitative bands and measured counts
 * only. Map pins only from sourced recorded locations (today:
 * none recorded, so NO_PINS). Bots research and prepare; Daniel
 * approves every spend, sign and commitment, and only Daniel
 * completes a mission. Execution DISABLED. STAR is he/him,
 * above the 12 canonical Tribe principals; presenters below are
 * canonical Tribe names, functional labels are assignment roles
 * only, Angels are never assigned. Crypto counts preserved:
 * 51/58 live + 7 structured, modes 31, bots 58/58. IndexedDB
 * stays v3; this contract adds no store and no migration.
 */
import {
  CANONICAL_TRIBE, APPROVED_ANGELS, MISSION_CONTROL_EXECUTION,
  MISSION_CONTROL_STATE, UNKNOWN_COST_RANGE, UNKNOWN_WEALTH,
  evaluateSovereignCampusTrigger, isMissionBot, sovereignCampusMission,
  validateMission, validateTask,
  type CostRange, type GoalCategory, type Mission, type MissionBot,
  type MissionStatus, type MissionTask, type MoneyAmount,
  type WealthRecord,
} from './mission-control';

export const VENTURES_EXECUTION = MISSION_CONTROL_EXECUTION;
export const VENTURES_STATE = MISSION_CONTROL_STATE;
export const VENTURE_PROVENANCE =
  'Daniel 2026-12-13 night: buy land, build hotels/houses to rent and sell, cars all ourselves, grow food and sell it, buy land and build restaurants making meals with food grown; to-dos belong on Mission Control';

export type VentureState = 'STRUCTURED' | 'PLANNED';

export interface VentureSection {
  id: string; label: string; note: string; state: VentureState;
}
export interface VentureSublayer {
  id: string; label: string; note: string; state: VentureState;
  /** Pinnable/resizable in-session in the immersive screen. */
  pinnable: true;
}
export interface Venture {
  id: string;
  title: string;
  /** Daniel's intent for this venture, in plain words. */
  intent: string;
  category: GoalCategory;
  state: VentureState;
  /** Canonical Tribe presenter; STAR (he/him) sits above all. */
  presenter: MissionBot;
  assignmentRole: string;
  missionIds: string[];
  /** Venture ids that must come first (dependency chain). */
  dependsOnVentures: string[];
  relatedVentures: string[];
  phases: string[];
  sections: VentureSection[];
  sublayers: VentureSublayer[];
  /** Gates that stop bot work until Daniel decides. */
  gates: string[];
  /** UNKNOWN until sourced estimates with provenance exist. */
  estimatedCost: CostRange;
  /** UNKNOWN until recorded real revenue exists. Never zero. */
  revenue: MoneyAmount;
  revenueProvenance: string;
  /** Sourced recorded locations only; empty = NO_PINS. */
  mapLocations: { label: string; lat: number; lng: number; provenance: string }[];
  /** How this venture touches the $3M Sovereign Campus trigger. */
  sovereignCampusLink: string;
  provenance: string;
  truthState: 'UNVERIFIED';
  execution: typeof VENTURES_EXECUTION;
}

const sec = (id: string, label: string, note: string, state: VentureState = 'STRUCTURED'): VentureSection =>
  ({ id, label, note, state });
const sub = (id: string, label: string, note: string, state: VentureState = 'PLANNED'): VentureSublayer =>
  ({ id, label, note, state, pinnable: true });

const PROFITS_GATE =
  'Profits-only funding gate: spend-shaped steps unlock only from sourced VERIFIED profits, and only by Daniel decision — never auto-spend';
const DANIEL_GATE =
  'Daniel approves every spend, sign and commitment; bots research and prepare only';

export const VENTURES: Venture[] = [
  {
    id: 'venture-land-acquisition',
    title: 'Land Acquisition — buy land ourselves',
    intent: 'We buy land (Daniel). Research first, prepare the full cost stack, Daniel decides and signs.',
    category: 'Land', state: 'STRUCTURED',
    presenter: 'JUDAH', assignmentRole: 'Property',
    missionIds: ['mission-venture-profits-gate', 'mission-venture-land-research', 'mission-venture-land-acquisition'],
    dependsOnVentures: [],
    relatedVentures: ['venture-build-houses-hotels', 'venture-farm-aquaculture', 'venture-restaurants-farm-to-table'],
    phases: ['Research regions & criteria', 'Screen candidates lawfully', 'Due diligence (title/zoning/flood/utilities)', 'Full cost stack prepared', 'Daniel decision & signing', 'Recorded ownership'],
    sections: [
      sec('criteria', 'Land criteria', 'Acreage, zoning path, water, power, road/truck + emergency access, flood/wetlands, title path — each evidenced or UNKNOWN.'),
      sec('candidates', 'Candidate parcels', 'NO_DATA — no property provider connected, no parcel invented. Listings, when recorded, stay UNVERIFIED seller claims.'),
      sec('due-diligence', 'Due diligence', 'Title, liens/tax, easements, mineral rights, HOA/deed restrictions checked against authoritative sources.'),
      sec('cost-stack', 'Cost stack', 'Price, closing, taxes, insurance, site work — UNKNOWN lines named, no invented total.'),
      sec('map', 'World Engine Map', 'Pins only from sourced recorded locations. Today NO_PINS; nothing land-related on the Crypto Globe.'),
    ],
    sublayers: [
      sub('zoning', 'Zoning & permits research', 'County/official sources only; permitted use evidenced or UNKNOWN.'),
      sub('water-power', 'Water & power feasibility', 'Well/spring or municipal, grid or off-grid — researched, not assumed.'),
      sub('legal-tax-insurance', 'Legal / tax / insurance questions', 'Prepared as questions for Daniel\u2019s professionals; bots are not licensed advisors.'),
      sub('campus-overlap', 'Sovereign Campus overlap', 'Campus land stays LOCKED behind the $3M verified-wealth trigger; venture land never bypasses it.'),
    ],
    gates: [PROFITS_GATE, DANIEL_GATE, 'No offer, deposit or commitment before Daniel signs'],
    estimatedCost: UNKNOWN_COST_RANGE, revenue: 'UNKNOWN',
    revenueProvenance: 'no land owned, no revenue recorded',
    mapLocations: [],
    sovereignCampusLink: 'Shares land research with the Sovereign Campus Program, but campus acquisition remains LOCKED until sourced VERIFIED wealth reaches $3,000,000 and Daniel unlocks it.',
    provenance: VENTURE_PROVENANCE, truthState: 'UNVERIFIED', execution: VENTURES_EXECUTION,
  },
  {
    id: 'venture-build-houses-hotels',
    title: 'Build Houses & Hotels — build it ourselves',
    intent: 'Build hotels/houses on land we bought (Daniel), to rent and sell.',
    category: 'Property', state: 'PLANNED',
    presenter: 'REUBEN', assignmentRole: 'Builder',
    missionIds: ['mission-venture-build-houses-hotels'],
    dependsOnVentures: ['venture-land-acquisition'],
    relatedVentures: ['venture-rent-sell-operations', 'venture-land-acquisition'],
    phases: ['Design & plans prepared', 'Permits & code research', 'Sourced builder/material quotes', 'Daniel approves build', 'Construction under Daniel direction', 'Inspection & recorded completion'],
    sections: [
      sec('designs', 'House & hotel designs', 'Plans and room/unit layouts prepared for Daniel review; nothing built, nothing priced.', 'PLANNED'),
      sec('permits', 'Permits & building code', 'Permit, zoning, occupancy and inspection requirements researched per recorded location.', 'PLANNED'),
      sec('quotes', 'Quotes & materials', 'Sourced quotes compared in words; cost UNKNOWN until quoted with provenance.', 'PLANNED'),
      sec('build-tracking', 'Build tracking', 'Recorded progress only, with evidence; unmeasured progress is UNKNOWN.', 'PLANNED'),
    ],
    sublayers: [
      sub('contractors', 'Contractors & trades research', 'Licensing/insurance questions prepared; Daniel engages anyone.'),
      sub('utilities', 'Utilities & systems', 'Water, power, sanitation, internet sized from recorded needs.'),
      sub('legal-tax-insurance', 'Legal / tax / insurance', 'Builder\u2019s risk, liability, property tax research tasks for professionals.'),
      sub('safety', 'Safety & inspections', 'Inspection checklist prepared; no stage claimed without evidence.'),
    ],
    gates: ['LOCKED until land is secured by Daniel', PROFITS_GATE, DANIEL_GATE],
    estimatedCost: UNKNOWN_COST_RANGE, revenue: 'UNKNOWN',
    revenueProvenance: 'nothing built, no revenue recorded',
    mapLocations: [],
    sovereignCampusLink: 'Build skills and quotes feed Sovereign Campus phases 2-3 planning; campus building itself stays LOCKED behind the $3M trigger.',
    provenance: VENTURE_PROVENANCE, truthState: 'UNVERIFIED', execution: VENTURES_EXECUTION,
  },
  {
    id: 'venture-rent-sell-operations',
    title: 'Rent, Sell & Rentals Operations',
    intent: 'Rent and sell the houses/hotel stays we built (Daniel), and run rentals operations ourselves.',
    category: 'Business', state: 'PLANNED',
    presenter: 'LEVI', assignmentRole: 'Operations',
    missionIds: ['mission-venture-rent-sell', 'mission-venture-rentals-operations'],
    dependsOnVentures: ['venture-build-houses-hotels'],
    relatedVentures: ['venture-build-houses-hotels', 'venture-cars-ourselves'],
    phases: ['Rent vs sell decision per property (Daniel)', 'Pricing from sourced comparables', 'Listings prepared, Daniel approves', 'Tenant/guest operations', 'Maintenance & turnover', 'Recorded income only'],
    sections: [
      sec('listings', 'Rent & sale listings', 'No property, price or rent invented; listings exist only from recorded owned property.', 'PLANNED'),
      sec('tenants-guests', 'Tenants & guests', 'Screening/booking process researched lawfully; Daniel approves every agreement.', 'PLANNED'),
      sec('operations', 'Rentals operations', 'Cleaning, maintenance, turnover, supplies — checklists prepared, activity recorded only when real.', 'PLANNED'),
      sec('income', 'Income record', 'UNKNOWN until recorded from real rent/sales; never projected as earned.', 'PLANNED'),
    ],
    sublayers: [
      sub('leases', 'Leases & agreements research', 'Questions for Daniel\u2019s legal professional; bots never sign.'),
      sub('tax-insurance', 'Tax & insurance research', 'Rental income tax, landlord/hotel insurance, licenses researched.'),
      sub('maintenance', 'Maintenance queue', 'Recorded issues only; no fake work orders.'),
      sub('pricing', 'Pricing comparables', 'Sourced comparables with provenance, qualitative bands only.'),
    ],
    gates: ['LOCKED until a built property is recorded as Daniel\u2019s', DANIEL_GATE, 'No lease, sale or booking commitment without Daniel'],
    estimatedCost: UNKNOWN_COST_RANGE, revenue: 'UNKNOWN',
    revenueProvenance: 'no property owned or rented, no revenue recorded',
    mapLocations: [],
    sovereignCampusLink: 'Recorded rental/sale profits, once VERIFIED with provenance, are one honest path toward the $3M Sovereign Campus trigger — never counted before they exist.',
    provenance: VENTURE_PROVENANCE, truthState: 'UNVERIFIED', execution: VENTURES_EXECUTION,
  },
  {
    id: 'venture-cars-ourselves',
    title: 'Cars — buy, build, sell & rent, all ourselves',
    intent: 'Cars all ourselves (Daniel): buy them, build/fix them, sell them, rent them — our own operation.',
    category: 'Vehicles', state: 'STRUCTURED',
    presenter: 'ISSACHAR', assignmentRole: 'Logistics',
    missionIds: ['mission-venture-cars', 'mission-venture-car-fleet-operations'],
    dependsOnVentures: [],
    relatedVentures: ['venture-rent-sell-operations', 'venture-build-houses-hotels'],
    phases: ['Research cars & sourced prices', 'Inspection/title checklist prepared', 'Daniel approves each purchase', 'Build/repair in our workshop path', 'Sell or rent with Daniel approval', 'Fleet operations recorded'],
    sections: [
      sec('buying', 'Buying cars', 'Candidates recorded with source provenance only; no car, price or seller invented.'),
      sec('building', 'Building & repair', 'Workshop path: tools, parts, safety — equipment states tracked, purchases are Daniel\u2019s.'),
      sec('selling', 'Selling cars', 'Title transfer, disclosure and pricing research; Daniel signs every sale.', 'PLANNED'),
      sec('renting', 'Renting cars', 'Rental agreements, insurance and eligibility researched; no fleet exists yet.', 'PLANNED'),
      sec('fleet', 'Fleet record', 'NO_DATA — no vehicle recorded as owned. Condition/value UNKNOWN until Daniel records them.', 'PLANNED'),
    ],
    sublayers: [
      sub('title-registration', 'Title & registration research', 'Official-source requirements per state; questions prepared for Daniel.'),
      sub('insurance', 'Insurance research', 'Personal vs rental/commercial cover compared from sourced quotes.'),
      sub('dealer-license', 'Dealer/rental licensing research', 'Whether a dealer or rental license is needed, from official sources.'),
      sub('maintenance', 'Maintenance & safety', 'Inspection and maintenance checklists; recorded work only.'),
    ],
    gates: [PROFITS_GATE, DANIEL_GATE, 'Bots never buy, sell, rent out or sign for a vehicle'],
    estimatedCost: UNKNOWN_COST_RANGE, revenue: 'UNKNOWN',
    revenueProvenance: 'no vehicle owned, sold or rented; no revenue recorded',
    mapLocations: [],
    sovereignCampusLink: 'Vehicle work feeds Sovereign Campus phase 8 (Mobility base) planning; campus itself stays LOCKED behind the $3M trigger.',
    provenance: VENTURE_PROVENANCE, truthState: 'UNVERIFIED', execution: VENTURES_EXECUTION,
  },
  {
    id: 'venture-farm-aquaculture',
    title: 'Farm & Aquaculture — grow our own food',
    intent: 'Once food grown, selling those (Daniel): grow produce and fish ourselves first.',
    category: 'Agriculture', state: 'PLANNED',
    presenter: 'JOSEPH', assignmentRole: 'Operations',
    missionIds: ['mission-venture-farm-aquaculture', 'mission-venture-sell-produce'],
    dependsOnVentures: ['venture-land-acquisition'],
    relatedVentures: ['venture-restaurants-farm-to-table', 'venture-land-acquisition'],
    phases: ['Land & water confirmed (Daniel-secured)', 'Crop & fish research for the recorded place', 'Soil/water testing prepared', 'Planting & pond systems under Daniel direction', 'Recorded harvest only', 'Sell produce / supply restaurants'],
    sections: [
      sec('crops', 'Crops & orchards', 'Crop, season, soil and irrigation research for a recorded location; no yield invented.', 'PLANNED'),
      sec('aquaculture', 'Fish & aquaculture', 'Species, pond/tank systems, filtration and permits researched; nothing stocked.', 'PLANNED'),
      sec('harvest', 'Harvest record', 'NO_DATA — nothing grown yet. Harvest exists only when recorded from real activity.', 'PLANNED'),
      sec('sell-produce', 'Sell the produce', 'Farm stand / market / wholesale paths researched; prices only from sourced records.', 'PLANNED'),
    ],
    sublayers: [
      sub('permits', 'Farm & aquaculture permits', 'Zoning, water use, fish permits from official sources.'),
      sub('food-safety', 'Food safety research', 'Handling, storage and sale rules prepared as professional questions.'),
      sub('equipment', 'Equipment & inputs', 'Tractor/irrigation/greenhouse/pond equipment into acquisition tracking; Daniel buys.'),
      sub('tax-insurance', 'Tax & insurance research', 'Farm tax treatment and liability/crop insurance researched.'),
    ],
    gates: ['LOCKED until farm land is secured by Daniel', PROFITS_GATE, DANIEL_GATE],
    estimatedCost: UNKNOWN_COST_RANGE, revenue: 'UNKNOWN',
    revenueProvenance: 'nothing grown or sold, no revenue recorded',
    mapLocations: [],
    sovereignCampusLink: 'Feeds Sovereign Campus phases 5-7 (Food, Fish, Livestock) planning; campus food systems stay LOCKED behind the $3M trigger.',
    provenance: VENTURE_PROVENANCE, truthState: 'UNVERIFIED', execution: VENTURES_EXECUTION,
  },
  {
    id: 'venture-restaurants-farm-to-table',
    title: 'Restaurants — meals from food we grew',
    intent: 'Buying land, build restaurants making meals with food grown (Daniel): farm-to-table, ours end to end.',
    category: 'Business', state: 'PLANNED',
    presenter: 'ASHER', assignmentRole: 'Operations',
    missionIds: ['mission-venture-restaurant-build', 'mission-venture-restaurant-meals'],
    dependsOnVentures: ['venture-land-acquisition', 'venture-farm-aquaculture'],
    relatedVentures: ['venture-farm-aquaculture', 'venture-build-houses-hotels'],
    phases: ['Restaurant land secured by Daniel', 'Build/convert restaurant space', 'Permits, health & licensing research', 'Menu from recorded farm supply', 'Open only on Daniel decision', 'Recorded meals & income only'],
    sections: [
      sec('site-build', 'Site & build', 'Land, kitchen build-out and equipment researched; no site, cost or opening claimed.', 'PLANNED'),
      sec('menu', 'Farm-to-table menu', 'Menu drafted only from recorded grown supply; no dish priced before it can be made.', 'PLANNED'),
      sec('supply-chain', 'Farm supply chain', 'Harvest -> storage -> kitchen chain recorded step by step; gaps read UNKNOWN.', 'PLANNED'),
      sec('operations', 'Restaurant operations', 'Staffing, hours, POS and service checklists prepared; Daniel hires and signs.', 'PLANNED'),
    ],
    sublayers: [
      sub('health-permits', 'Health permits & food safety', 'Official requirements researched; inspections are real-world steps for Daniel.'),
      sub('licenses-tax', 'Licenses, tax & insurance', 'Business license, sales tax, liability insurance research tasks.'),
      sub('equipment', 'Kitchen equipment', 'Acquisition tracking only; Daniel approves every purchase.'),
      sub('staffing', 'Staffing research', 'Roles and lawful hiring requirements; bots never hire or commit.'),
    ],
    gates: ['LOCKED until restaurant land is secured and farm supply is recorded', PROFITS_GATE, DANIEL_GATE],
    estimatedCost: UNKNOWN_COST_RANGE, revenue: 'UNKNOWN',
    revenueProvenance: 'no restaurant built or opened, no revenue recorded',
    mapLocations: [],
    sovereignCampusLink: 'Restaurant profits, once recorded and VERIFIED, can count toward the $3M Sovereign Campus trigger; projections never do.',
    provenance: VENTURE_PROVENANCE, truthState: 'UNVERIFIED', execution: VENTURES_EXECUTION,
  },
];

// ------------------------------------------------------------ missions
interface MissionSpec {
  id: string; name: string; purpose: string; category: GoalCategory;
  status: MissionStatus; assignedBot: MissionBot; assignmentRole: string;
  ventureId: string; dependsOnMissions: string[];
  requirements: string[]; warnings?: string[];
}
const MISSION_SPECS: MissionSpec[] = [
  { id: 'mission-venture-profits-gate', name: 'Profits-only funding gate for all ventures',
    purpose: 'Venture spend unlocks only from sourced VERIFIED profits, by Daniel decision. Capital is never risked to fund ventures; Daniel loses money only by spending it.',
    category: 'Financial', status: 'PLANNING', assignedBot: 'STAR', assignmentRole: 'Finance',
    ventureId: 'venture-land-acquisition', dependsOnMissions: [],
    requirements: ['Verified profits record with source, provenance and timestamp', 'Daniel decision recorded before any venture spend', 'No auto-spend path exists'] },
  { id: 'mission-venture-land-research', name: 'Research land to buy (criteria, regions, lawful candidates)',
    purpose: 'Bots research land against Daniel\u2019s criteria from lawful sources; candidates recorded UNVERIFIED with provenance.',
    category: 'Land', status: 'RESEARCHING', assignedBot: 'JUDAH', assignmentRole: 'Property',
    ventureId: 'venture-land-acquisition', dependsOnMissions: [],
    requirements: ['Criteria recorded with Daniel', 'Candidates recorded with provenance or NO_DATA stated', 'Zoning/water/power/access checked or UNKNOWN'] },
  { id: 'mission-venture-land-acquisition', name: 'Buy land — prepared package, Daniel signs',
    purpose: 'Full due diligence and cost stack prepared; Daniel approves, signs and transacts himself.',
    category: 'Land', status: 'LOCKED', assignedBot: 'JUDAH', assignmentRole: 'Property',
    ventureId: 'venture-land-acquisition',
    dependsOnMissions: ['mission-venture-profits-gate', 'mission-venture-land-research'],
    requirements: ['Profits gate passed with verified record', 'Title/zoning/flood/utilities due diligence evidenced', 'Daniel approval and signature recorded'] },
  { id: 'mission-venture-build-houses-hotels', name: 'Build houses & hotels on our land',
    purpose: 'Designs, permits and sourced quotes prepared; construction only under Daniel direction after he approves.',
    category: 'Property', status: 'LOCKED', assignedBot: 'REUBEN', assignmentRole: 'Builder',
    ventureId: 'venture-build-houses-hotels',
    dependsOnMissions: ['mission-venture-land-acquisition'],
    requirements: ['Land recorded as Daniel\u2019s', 'Permits/code requirements evidenced', 'Daniel approves build and budget from sourced quotes'] },
  { id: 'mission-venture-rent-sell', name: 'Rent and sell what we built',
    purpose: 'Rent vs sell per property decided by Daniel; pricing from sourced comparables; Daniel signs every agreement.',
    category: 'Business', status: 'LOCKED', assignedBot: 'LEVI', assignmentRole: 'Operations',
    ventureId: 'venture-rent-sell-operations',
    dependsOnMissions: ['mission-venture-build-houses-hotels'],
    requirements: ['Built property recorded', 'Sourced pricing comparables recorded', 'Daniel approves each listing, lease or sale'] },
  { id: 'mission-venture-rentals-operations', name: 'Rentals operations — run it ourselves',
    purpose: 'Tenant/guest operations, maintenance and turnover checklists; income recorded only when real.',
    category: 'Business', status: 'LOCKED', assignedBot: 'LEVI', assignmentRole: 'Operations',
    ventureId: 'venture-rent-sell-operations',
    dependsOnMissions: ['mission-venture-rent-sell'],
    requirements: ['First rental recorded', 'Maintenance/turnover process recorded', 'Income recorded from source or UNKNOWN'] },
  { id: 'mission-venture-cars', name: 'Cars ourselves — buy and build',
    purpose: 'Research, inspect and prepare car purchases and workshop builds; Daniel approves and buys each car himself.',
    category: 'Vehicles', status: 'PLANNING', assignedBot: 'ISSACHAR', assignmentRole: 'Logistics',
    ventureId: 'venture-cars-ourselves',
    dependsOnMissions: ['mission-venture-profits-gate'],
    requirements: ['Sourced candidates with provenance', 'Title/inspection/insurance checklist prepared', 'Daniel approves each purchase'] },
  { id: 'mission-venture-car-fleet-operations', name: 'Sell & rent our cars — fleet operations',
    purpose: 'Sell or rent cars we own, all ourselves; licensing, insurance and agreements researched, Daniel signs.',
    category: 'Vehicles', status: 'LOCKED', assignedBot: 'ISSACHAR', assignmentRole: 'Operations',
    ventureId: 'venture-cars-ourselves',
    dependsOnMissions: ['mission-venture-cars'],
    requirements: ['Vehicle recorded as Daniel\u2019s', 'Dealer/rental licensing + insurance evidenced', 'Daniel approves each sale or rental'] },
  { id: 'mission-venture-farm-aquaculture', name: 'Grow food — farm & aquaculture',
    purpose: 'Crops, orchards and fish systems on Daniel-secured land; harvest recorded only from real activity.',
    category: 'Agriculture', status: 'LOCKED', assignedBot: 'JOSEPH', assignmentRole: 'Operations',
    ventureId: 'venture-farm-aquaculture',
    dependsOnMissions: ['mission-venture-land-acquisition'],
    requirements: ['Farm land recorded as Daniel\u2019s', 'Soil/water and permit research evidenced', 'First recorded harvest'] },
  { id: 'mission-venture-sell-produce', name: 'Sell the food we grew',
    purpose: 'Once food is grown, sell it: farm stand, market or wholesale paths researched; income recorded only when real.',
    category: 'Business', status: 'LOCKED', assignedBot: 'JOSEPH', assignmentRole: 'Operations',
    ventureId: 'venture-farm-aquaculture',
    dependsOnMissions: ['mission-venture-farm-aquaculture'],
    requirements: ['Recorded harvest exists', 'Food-safety/sale rules evidenced', 'Daniel approves pricing and sales channel'] },
  { id: 'mission-venture-restaurant-build', name: 'Buy land & build our restaurants',
    purpose: 'Restaurant land and build-out prepared end to end; Daniel buys, signs and approves construction.',
    category: 'Business', status: 'LOCKED', assignedBot: 'ASHER', assignmentRole: 'Builder',
    ventureId: 'venture-restaurants-farm-to-table',
    dependsOnMissions: ['mission-venture-land-acquisition', 'mission-venture-profits-gate'],
    requirements: ['Restaurant land recorded as Daniel\u2019s', 'Health/permit/license requirements evidenced', 'Daniel approves build from sourced quotes'] },
  { id: 'mission-venture-restaurant-meals', name: 'Restaurant meals from food we grew (farm-to-table)',
    purpose: 'Menu and meals made from recorded farm supply; open only on Daniel decision; income recorded only when real.',
    category: 'Business', status: 'LOCKED', assignedBot: 'ASHER', assignmentRole: 'Operations',
    ventureId: 'venture-restaurants-farm-to-table',
    dependsOnMissions: ['mission-venture-restaurant-build', 'mission-venture-farm-aquaculture'],
    requirements: ['Restaurant built and permitted (evidenced)', 'Recorded farm supply for the menu', 'Daniel decision to open recorded'] },
];

function buildMission(spec: MissionSpec): Mission {
  const v = validateMission({
    id: spec.id, name: spec.name, purpose: spec.purpose,
    priority: 'HIGH', category: spec.category, status: spec.status,
    assignedBot: spec.assignedBot, assignmentRole: spec.assignmentRole,
    budget: 'UNKNOWN', estimatedCost: UNKNOWN_COST_RANGE,
    dependencies: spec.dependsOnMissions.map((id) => ({
      id, label: id, provenance: VENTURE_PROVENANCE, truthState: 'UNVERIFIED' as const,
    })),
    relatedProjects: [{
      id: spec.ventureId, label: spec.ventureId,
      provenance: VENTURE_PROVENANCE, truthState: 'UNVERIFIED' as const,
    }],
    warnings: [
      { id: `${spec.id}-gate`, severity: 'CAUTION' as const,
        label: 'Bots research/prepare only — Daniel approves every spend, sign and commitment; profits-only funding gate applies',
        provenance: VENTURE_PROVENANCE },
      ...(spec.warnings ?? []).map((label, i) => ({
        id: `${spec.id}-warn-${i + 1}`, severity: 'CAUTION' as const, label, provenance: VENTURE_PROVENANCE,
      })),
    ],
    completionRequirements: spec.requirements.map((label, i) => ({
      id: `${spec.id}-req-${i + 1}`, label, met: false, evidence: '',
    })),
    notes: ['Venture mission — STRUCTURED/PLANNED structure, progress UNKNOWN until recorded activity.'],
    provenance: VENTURE_PROVENANCE,
  });
  if (!v.mission) throw new Error(`${spec.id}: ${v.errors.join(',')}`);
  return v.mission;
}

export const VENTURE_MISSIONS: Mission[] = MISSION_SPECS.map(buildMission);
export const ventureMissionById = (id: string): Mission | null =>
  VENTURE_MISSIONS.find((m) => m.id === id) ?? null;
export const ventureById = (id: string): Venture | null =>
  VENTURES.find((v) => v.id === id) ?? null;

// ------------------------------------------------------------ to-dos
/** [slug, title, kind, role, requiresDanielApproval] — tasks in a
 *  mission chain in order: each depends on the one before it, and
 *  the first depends on the last task of each dependency mission
 *  where that mission has tasks here. Spend/sign/commit steps are
 *  OWNER_DECISION tasks that stop at Daniel. */
type TaskSpec = [string, string, MissionTask['kind'], string, boolean];
const TASK_SPECS: Record<string, TaskSpec[]> = {
  'mission-venture-profits-gate': [
    ['define-profits', 'Record with Daniel what counts as verified profit (source + evidence standard)', 'OWNER_DECISION', 'Finance', true],
    ['record-profits', 'Record sourced profits only — UNKNOWN until a verified record exists, never zero', 'RESEARCH', 'Finance', false],
    ['gate-checklist', 'Prepare the profits-gate checklist every venture spend must pass', 'PREPARATION', 'Finance', false],
    ['daniel-decision', 'STOP: Daniel decides each venture spend from verified profits — no auto-spend', 'OWNER_DECISION', 'Finance', true],
  ],
  'mission-venture-land-research': [
    ['criteria', 'Record land criteria with Daniel (acreage, zoning path, water, power, access)', 'OWNER_DECISION', 'Property', true],
    ['regions', 'Research target regions from lawful/official sources; record provenance', 'RESEARCH', 'Property', false],
    ['candidates', 'Record candidate parcels UNVERIFIED with source — or state NO_DATA honestly', 'RESEARCH', 'Property', false],
    ['zoning-utilities', 'Check zoning, utilities, flood/wetlands and road access per candidate or mark UNKNOWN', 'RESEARCH', 'Property', false],
    ['permits-legal', 'Research permits/legal/tax/insurance questions for land purchase (for Daniel\u2019s professionals)', 'RESEARCH', 'Legal Review', false],
    ['compare', 'Compare candidates in qualitative bands with evidence — no numeric score', 'PLANNING', 'Risk', false],
  ],
  'mission-venture-land-acquisition': [
    ['due-diligence', 'Prepare due-diligence pack: title, liens/tax, easements, mineral rights, restrictions', 'PREPARATION', 'Property', false],
    ['cost-stack', 'Prepare full cost stack from sourced figures (UNKNOWN lines named, no invented total)', 'RESEARCH', 'Finance', false],
    ['offer-pack', 'Draft offer package for Daniel review — bots never submit an offer', 'PREPARATION', 'Legal Review', false],
    ['daniel-signs', 'STOP: Daniel approves, signs and transacts himself; bots never spend or sign', 'OWNER_DECISION', 'Finance', true],
    ['record-ownership', 'Record ownership documents and recorded location (pin only from sourced coordinates)', 'VERIFICATION', 'Knowledge', true],
  ],
  'mission-venture-build-houses-hotels': [
    ['designs', 'Prepare house/hotel designs and layouts for Daniel review', 'PLANNING', 'Builder', false],
    ['permits-code', 'Research building permits, code, occupancy and inspection requirements (official sources)', 'RESEARCH', 'Legal Review', false],
    ['quotes', 'Gather sourced builder/material quotes; cost UNKNOWN until quoted with provenance', 'RESEARCH', 'Procurement Research', false],
    ['tax-insurance', 'Research builder\u2019s risk/liability insurance and property-tax questions', 'RESEARCH', 'Legal Review', false],
    ['daniel-approves', 'STOP: Daniel approves design, budget and builder before any commitment', 'OWNER_DECISION', 'Builder', true],
    ['build-track', 'Track construction from recorded evidence only; unmeasured progress is UNKNOWN', 'MONITORING', 'Operations', false],
    ['inspection', 'Prepare inspection/completion checklist; completion only on Daniel confirmation', 'VERIFICATION', 'Operations', true],
  ],
  'mission-venture-rent-sell': [
    ['rent-vs-sell', 'Prepare rent-vs-sell comparison per property in qualitative bands', 'PLANNING', 'Finance', false],
    ['pricing', 'Record sourced pricing comparables with provenance — no invented rent or price', 'RESEARCH', 'Research', false],
    ['legal-tax', 'Research lease/sale law, landlord/hotel licensing, tax and insurance questions', 'RESEARCH', 'Legal Review', false],
    ['listing-pack', 'Draft listing package for Daniel approval — nothing listed without him', 'PREPARATION', 'Operations', false],
    ['daniel-signs', 'STOP: Daniel approves and signs every lease, sale or booking agreement', 'OWNER_DECISION', 'Operations', true],
  ],
  'mission-venture-rentals-operations': [
    ['tenant-process', 'Research lawful tenant/guest screening and booking process', 'RESEARCH', 'Legal Review', false],
    ['ops-checklists', 'Prepare cleaning, maintenance and turnover checklists', 'PREPARATION', 'Operations', false],
    ['maintenance-queue', 'Record maintenance issues from real reports only — no fake work orders', 'MONITORING', 'Operations', false],
    ['income-record', 'Record rental income from source documents or keep UNKNOWN', 'VERIFICATION', 'Finance', false],
    ['daniel-review', 'Report operations and open decisions to Daniel; he approves changes', 'OWNER_DECISION', 'Operations', true],
  ],
  'mission-venture-cars': [
    ['research-cars', 'Research cars with sourced prices and provenance — no invented listings', 'RESEARCH', 'Research', false],
    ['inspection-title', 'Prepare inspection, title/VIN and history checklist for Daniel', 'PREPARATION', 'Logistics', false],
    ['insurance-registration', 'Research insurance, registration and tax requirements (official sources)', 'RESEARCH', 'Legal Review', false],
    ['workshop-path', 'List workshop tools/parts into equipment acquisition tracking (Daniel buys)', 'PLANNING', 'Builder', false],
    ['daniel-buys', 'STOP: Daniel approves and buys each car himself — bots never purchase', 'OWNER_DECISION', 'Finance', true],
    ['record-vehicle', 'Record owned vehicle, condition and documents from Daniel\u2019s record', 'VERIFICATION', 'Knowledge', true],
  ],
  'mission-venture-car-fleet-operations': [
    ['licensing', 'Research dealer/rental licensing requirements from official sources', 'RESEARCH', 'Legal Review', false],
    ['rental-insurance', 'Compare rental/commercial insurance from sourced quotes', 'RESEARCH', 'Procurement Research', false],
    ['agreements', 'Draft sale/rental agreement questions for Daniel\u2019s legal professional', 'PREPARATION', 'Legal Review', false],
    ['pricing', 'Record sourced sale/rental pricing comparables — no invented prices', 'RESEARCH', 'Research', false],
    ['daniel-signs', 'STOP: Daniel approves and signs every car sale or rental', 'OWNER_DECISION', 'Operations', true],
    ['fleet-record', 'Record fleet activity and income from source or keep UNKNOWN', 'MONITORING', 'Operations', false],
  ],
  'mission-venture-farm-aquaculture': [
    ['crop-fish-research', 'Research crops, orchards and fish species for the recorded place and climate', 'RESEARCH', 'Research', false],
    ['soil-water', 'Prepare soil/water testing plan; results recorded as measured or UNKNOWN', 'PREPARATION', 'Operations', false],
    ['permits', 'Research farm/aquaculture permits, zoning and water-use rules (official sources)', 'RESEARCH', 'Legal Review', false],
    ['equipment', 'List farm/pond equipment into acquisition tracking; cost UNKNOWN until quoted', 'PLANNING', 'Procurement Research', false],
    ['daniel-approves', 'STOP: Daniel approves planting/stocking plan and every purchase', 'OWNER_DECISION', 'Operations', true],
    ['harvest-record', 'Record harvest from real activity only — no yield invented', 'VERIFICATION', 'Operations', false],
  ],
  'mission-venture-sell-produce': [
    ['channels', 'Research farm-stand/market/wholesale sale channels and their rules', 'RESEARCH', 'Research', false],
    ['food-safety', 'Research food-safety, handling, storage and labeling requirements', 'RESEARCH', 'Legal Review', false],
    ['pricing', 'Record sourced produce pricing comparables with provenance', 'RESEARCH', 'Finance', false],
    ['tax-licenses', 'Research sales tax, business license and insurance questions', 'RESEARCH', 'Legal Review', false],
    ['daniel-approves', 'STOP: Daniel approves pricing, channel and first sale', 'OWNER_DECISION', 'Operations', true],
    ['income-record', 'Record produce income from source documents or keep UNKNOWN', 'VERIFICATION', 'Finance', false],
  ],
  'mission-venture-restaurant-build': [
    ['site-criteria', 'Record restaurant site criteria with Daniel (land, access, utilities, zoning)', 'OWNER_DECISION', 'Property', true],
    ['permits-health', 'Research health permits, food-service licensing, zoning and inspections (official sources)', 'RESEARCH', 'Legal Review', false],
    ['build-quotes', 'Gather sourced build-out and kitchen-equipment quotes; cost UNKNOWN until quoted', 'RESEARCH', 'Procurement Research', false],
    ['tax-insurance', 'Research business license, sales tax and liability-insurance questions', 'RESEARCH', 'Legal Review', false],
    ['daniel-signs', 'STOP: Daniel buys the land, approves the build and signs everything himself', 'OWNER_DECISION', 'Builder', true],
    ['build-track', 'Track build from recorded evidence; completion only on Daniel confirmation', 'MONITORING', 'Operations', false],
  ],
  'mission-venture-restaurant-meals': [
    ['supply-map', 'Map recorded farm supply to menu needs; gaps read UNKNOWN, never filled in', 'PLANNING', 'Operations', false],
    ['menu-draft', 'Draft farm-to-table menu from recorded grown supply only', 'PREPARATION', 'Operations', false],
    ['food-safety', 'Prepare food-safety, storage and kitchen procedures from official guidance', 'PREPARATION', 'Legal Review', false],
    ['staffing', 'Research staffing roles and lawful hiring requirements — bots never hire', 'RESEARCH', 'Legal Review', false],
    ['daniel-opens', 'STOP: Daniel decides to open, approves menu/pricing and signs agreements', 'OWNER_DECISION', 'Operations', true],
    ['income-record', 'Record meals served and income from source or keep UNKNOWN', 'VERIFICATION', 'Finance', false],
  ],
};

function buildTasks(): MissionTask[] {
  const tasks: MissionTask[] = [];
  const lastTaskOf = new Map<string, string>();
  for (const spec of MISSION_SPECS) {
    const list = TASK_SPECS[spec.id] ?? [];
    let prev: string | null = null;
    list.forEach(([slug, title, kind, role, daniel], i) => {
      const id = `${spec.id}-todo-${slug}`;
      const deps: string[] = [];
      if (prev) deps.push(prev);
      if (i === 0) {
        for (const depMission of spec.dependsOnMissions) {
          const last = lastTaskOf.get(depMission);
          if (last) deps.push(last);
        }
      }
      const v = validateTask({
        id, missionId: spec.id, title,
        status: spec.status === 'LOCKED' ? 'LOCKED' : 'AVAILABLE',
        assignedBot: spec.assignedBot, assignmentRole: role,
        dependencies: deps, requiresDanielApproval: daniel, kind,
        provenance: VENTURE_PROVENANCE,
      });
      if (!v.task) throw new Error(`${id}: ${v.errors.join(',')}`);
      tasks.push(v.task);
      prev = id;
    });
    if (prev) lastTaskOf.set(spec.id, prev);
  }
  return tasks;
}

export const VENTURE_TASKS: MissionTask[] = buildTasks();
export const ventureTasksForMission = (missionId: string): MissionTask[] =>
  VENTURE_TASKS.filter((t) => t.missionId === missionId);
export const ventureTasksForVenture = (ventureId: string): MissionTask[] => {
  const v = ventureById(ventureId);
  if (!v) return [];
  return VENTURE_TASKS.filter((t) => v.missionIds.includes(t.missionId));
};
/** The explicit Mission Control to-do list for ventures, in
 *  dependency order (missions in chain order, tasks chained). */
export const VENTURE_TODO_LIST: MissionTask[] = [...VENTURE_TASKS];

// ------------------------------------------------------------ gates
export interface ProfitsRecord {
  profitsUsd: MoneyAmount;
  source: string; provenance: string; recordedAt: string;
  truthState: 'VERIFIED' | 'UNVERIFIED' | 'UNKNOWN';
}
export const UNKNOWN_PROFITS: ProfitsRecord = {
  profitsUsd: 'UNKNOWN', source: '', provenance: 'no sourced verified profits recorded',
  recordedAt: '', truthState: 'UNKNOWN',
};
export type ProfitsGateState =
  | 'LOCKED_UNKNOWN' | 'LOCKED_UNVERIFIED' | 'READY_FOR_DANIEL_REVIEW';

/** Profits-only funding gate. Even READY only means Daniel may
 *  review a prepared spend — it never spends, never auto-unlocks
 *  a purchase, and execution stays DISABLED. */
export function evaluateProfitsGate(p: ProfitsRecord | null): {
  state: ProfitsGateState; profitsUsd: MoneyAmount; reason: string;
  execution: typeof VENTURES_EXECUTION;
} {
  const base = { execution: VENTURES_EXECUTION } as const;
  if (!p || p.profitsUsd === 'UNKNOWN' || p.truthState === 'UNKNOWN')
    return { ...base, state: 'LOCKED_UNKNOWN', profitsUsd: 'UNKNOWN',
      reason: 'verified profits UNKNOWN / no-data — venture spend stays locked, never shown as zero' };
  if (typeof p.profitsUsd !== 'number' || p.profitsUsd <= 0
      || !p.source.trim() || !p.provenance.trim() || !p.recordedAt.trim()
      || p.truthState !== 'VERIFIED')
    return { ...base, state: 'LOCKED_UNVERIFIED', profitsUsd: 'UNKNOWN',
      reason: 'profits record incomplete or UNVERIFIED — gate stays locked until sourced VERIFIED profits are recorded' };
  return { ...base, state: 'READY_FOR_DANIEL_REVIEW', profitsUsd: p.profitsUsd,
    reason: 'sourced VERIFIED profits recorded — prepared venture spend may go to Daniel for his decision; nothing auto-spends' };
}

/** $3M Sovereign Campus link, evaluated with the Mission Control
 *  trigger itself: unlock only on sourced VERIFIED wealth, and
 *  even then only for Daniel review — never auto-spend. */
export function ventureSovereignLink(wealth: WealthRecord | null = UNKNOWN_WEALTH) {
  const trigger = evaluateSovereignCampusTrigger(wealth);
  return {
    triggerState: trigger.state,
    thresholdUsd: trigger.thresholdUsd,
    wealthUsd: trigger.wealthUsd,
    reason: trigger.reason,
    campusMission: sovereignCampusMission(wealth),
    execution: VENTURES_EXECUTION,
  };
}

// ------------------------------------------------------------ screens
/** Immersive venture screen content: sections, pinnable
 *  sublayers, presenter, missions, to-dos, dependencies, gates.
 *  Progress is the mission progress band (UNKNOWN/NOT_STARTED
 *  from unmet requirements) — never a percentage or score. */
export function ventureScreen(ventureId: string) {
  const venture = ventureById(ventureId);
  if (!venture) return null;
  const missions = venture.missionIds
    .map(ventureMissionById).filter((m): m is Mission => m !== null);
  return {
    venture,
    presenterLine: `${venture.presenter} presents (assignment: ${venture.assignmentRole}); STAR (he/him) orchestrates above the Tribe`,
    sections: venture.sections,
    sublayers: venture.sublayers,
    missions,
    todos: ventureTasksForVenture(ventureId),
    dependsOn: venture.dependsOnVentures.map(ventureById).filter(Boolean),
    related: venture.relatedVentures.map(ventureById).filter(Boolean),
    costLabel: 'UNKNOWN — no sourced estimate recorded yet',
    revenueLabel: 'UNKNOWN — no recorded revenue',
    mapLabel: venture.mapLocations.length === 0
      ? 'NO_PINS — no sourced recorded location yet'
      : `${venture.mapLocations.length} sourced recorded location(s)`,
    sovereignCampusLink: venture.sovereignCampusLink,
    execution: VENTURES_EXECUTION,
  };
}

export function venturesSummary() {
  return {
    state: VENTURES_STATE,
    ventures: VENTURES.length,
    structured: VENTURES.filter((v) => v.state === 'STRUCTURED').length,
    planned: VENTURES.filter((v) => v.state === 'PLANNED').length,
    missions: VENTURE_MISSIONS.length,
    todos: VENTURE_TASKS.length,
    danielApprovalTodos: VENTURE_TASKS.filter((t) => t.requiresDanielApproval).length,
    lockedMissions: VENTURE_MISSIONS.filter((m) => m.status === 'LOCKED').length,
    profitsGate: evaluateProfitsGate(UNKNOWN_PROFITS).state,
    sovereignTrigger: ventureSovereignLink().triggerState,
    cryptoCounts: '51/58 live + 7 structured, modes 31, bots 58/58',
    execution: VENTURES_EXECUTION,
  };
}

/** Honesty + integrity guard over the venture records. */
export function ventureViolations(): string[] {
  const bad: string[] = [];
  const ventureIds = new Set<string>();
  for (const v of VENTURES) {
    if (ventureIds.has(v.id)) bad.push(`duplicate-venture:${v.id}`);
    ventureIds.add(v.id);
    if (v.state !== 'STRUCTURED' && v.state !== 'PLANNED') bad.push(`venture-claims-live:${v.id}`);
    if (!isMissionBot(v.presenter) || v.presenter === 'STAR') bad.push(`presenter-not-canonical-tribe:${v.id}`);
    if ((APPROVED_ANGELS as readonly string[]).includes(v.presenter)) bad.push(`angel-presenter:${v.id}`);
    if (v.estimatedCost.low !== 'UNKNOWN' || v.estimatedCost.high !== 'UNKNOWN') bad.push(`cost-not-unknown:${v.id}`);
    if (v.revenue !== 'UNKNOWN') bad.push(`revenue-not-unknown:${v.id}`);
    if (v.mapLocations.length !== 0) bad.push(`unsourced-pin:${v.id}`);
    if (!v.sections.length || !v.sublayers.length) bad.push(`screen-incomplete:${v.id}`);
    if (!v.gates.some((g) => g.includes('Daniel approves'))) bad.push(`daniel-gate-missing:${v.id}`);
    for (const dep of [...v.dependsOnVentures, ...v.relatedVentures])
      if (!VENTURES.some((x) => x.id === dep)) bad.push(`venture-ref-missing:${v.id}:${dep}`);
    for (const mid of v.missionIds)
      if (!ventureMissionById(mid)) bad.push(`venture-mission-missing:${v.id}:${mid}`);
  }
  const missionIds = new Set(VENTURE_MISSIONS.map((m) => m.id));
  if (missionIds.size !== VENTURE_MISSIONS.length) bad.push('duplicate-mission');
  for (const m of VENTURE_MISSIONS) {
    if (m.status === 'COMPLETED' || m.status === 'ACTIVE') bad.push(`mission-claims-done-or-active:${m.id}`);
    if (m.budget !== 'UNKNOWN') bad.push(`mission-budget-not-unknown:${m.id}`);
    if (m.mapLocations.length !== 0) bad.push(`mission-pin:${m.id}`);
    for (const d of m.dependencies)
      if (!missionIds.has(d.id)) bad.push(`mission-dependency-missing:${m.id}:${d.id}`);
    if (!VENTURES.some((v) => v.missionIds.includes(m.id))) bad.push(`mission-orphan:${m.id}`);
  }
  const taskIds = new Set<string>();
  for (const t of VENTURE_TASKS) {
    if (taskIds.has(t.id)) bad.push(`duplicate-task:${t.id}`);
    taskIds.add(t.id);
    if (!missionIds.has(t.missionId)) bad.push(`task-mission-missing:${t.id}`);
    if (!isMissionBot(t.assignedBot)) bad.push(`task-bot-not-canonical:${t.id}`);
    if (t.status === 'COMPLETED' || t.status === 'ACTIVE') bad.push(`task-claims-done:${t.id}`);
    for (const d of t.dependencies)
      if (!VENTURE_TASKS.some((x) => x.id === d)) bad.push(`task-dependency-missing:${t.id}:${d}`);
    if (/STOP:/.test(t.title) && !t.requiresDanielApproval) bad.push(`stop-task-without-daniel:${t.id}`);
  }
  // Dependency chains must be acyclic (missions and tasks).
  const acyclic = (nodes: { id: string; deps: string[] }[]): boolean => {
    const byId = new Map(nodes.map((n) => [n.id, n.deps]));
    const seen = new Set<string>(); const stack = new Set<string>();
    const visit = (id: string): boolean => {
      if (stack.has(id)) return false;
      if (seen.has(id)) return true;
      stack.add(id);
      for (const d of byId.get(id) ?? []) if (!visit(d)) return false;
      stack.delete(id); seen.add(id); return true;
    };
    return nodes.every((n) => visit(n.id));
  };
  if (!acyclic(VENTURE_MISSIONS.map((m) => ({ id: m.id, deps: m.dependencies.map((d) => d.id) }))))
    bad.push('mission-dependency-cycle');
  if (!acyclic(VENTURE_TASKS.map((t) => ({ id: t.id, deps: t.dependencies }))))
    bad.push('task-dependency-cycle');
  // Every chain Daniel named must exist.
  const chains: [string, string][] = [
    ['venture-build-houses-hotels', 'venture-land-acquisition'],
    ['venture-rent-sell-operations', 'venture-build-houses-hotels'],
    ['venture-farm-aquaculture', 'venture-land-acquisition'],
    ['venture-restaurants-farm-to-table', 'venture-farm-aquaculture'],
    ['venture-restaurants-farm-to-table', 'venture-land-acquisition'],
  ];
  for (const [a, b] of chains)
    if (!ventureById(a)?.dependsOnVentures.includes(b)) bad.push(`chain-missing:${a}->${b}`);
  if (CANONICAL_TRIBE.length !== 12) bad.push('tribe-not-canonical-12');
  if (evaluateProfitsGate(UNKNOWN_PROFITS).state !== 'LOCKED_UNKNOWN') bad.push('profits-gate-not-locked-on-unknown');
  if (ventureSovereignLink().triggerState !== 'LOCKED_UNKNOWN') bad.push('sovereign-not-locked-on-unknown');
  const blob = JSON.stringify({ v: VENTURES, m: VENTURE_MISSIONS, t: VENTURE_TASKS });
  if (/apy|expectedReturn|confidencePercent|\"score\"/i.test(blob)) bad.push('forbidden-score-or-return-field');
  return bad;
}

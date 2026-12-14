/* Earnings Screens content — platforms / metals / mobiles /
 * rentals (2026-12-13, Track B, Daniel: earnings screens named
 * like Shopify, Amazon, Temu, gold, gems, diamonds, mobiles,
 * help rent out homes/cars/hotels/boats, anything rentable;
 * click each, immersive).
 *
 * Additive beside the canonical Earnings 20 (js/worlds.js /
 * worlds-data EARNINGS_CATEGORIES — never renamed, reordered,
 * added to, or removed from here) and beside the 92-node
 * Earnings sitemap: every screen anchors to an existing sitemap
 * node and maps onto canonical categories only where one truly
 * fits (empty = expansion lane, e.g. Hard Assets metals/gems).
 *
 * Honest states, measured against base development 63c4c16:
 * on that head these named screens did not exist (sitemap child
 * lanes PLANNED, Businesses We Use/Watch PLANNED, HardAssetsPanel
 * mounted, EarningsWorld hub + Universal Dashboard live). This
 * package mounts EarningsScreensPanel additively in
 * EarningsWorld, so each screen below is STRUCTURED — a real
 * navigable immersive screen whose data is NO_DATA /
 * NOT_CONNECTED. Nothing is LIVE: no account, feed, listing,
 * price, sale, booking, partnership, or inventory is claimed.
 * UNKNOWN is never zero, qualitative bands only (no numeric
 * rating anywhere), D4 pins only from sourced recorded
 * locations (these records carry none, so NO_PINS), STAR
 * (he/him) above the 12 canonical Tribe principals (presenter
 * is an assignment only), bots research/prepare only, Daniel
 * approves and acts himself, execution DISABLED. */
import { EARNINGS_CATEGORIES, TRIBE_PRINCIPALS } from './worlds-data';
import { flattenEarningsSitemap, type EarningsSitemapState } from './earnings-sitemap';
import { earningsLocationFor, type EarningsLocationRule } from './earnings-world';

export type EarningsScreenState = EarningsSitemapState;
export type EarningsScreenGroup =
  | 'E-Commerce Platforms' | 'Gold · Gems · Diamonds' | 'Mobiles' | 'Rentals';
export type BusinessRelation = 'WATCH' | 'OWNER_OR_PARTNER_OR_WATCH' | 'HARD_ASSET_LANE' | 'SERVICE_LANE';
export type QualitativeBand = 'UNKNOWN' | 'UNVERIFIED' | 'SOURCE_STATED' | 'INDEPENDENTLY_CHECKED';

export interface ScreenZone { label: string; state: EarningsScreenState; note: string }
export interface ScreenSublayer { id: string; label: string; state: EarningsScreenState; note: string }
export interface SourceSeam { label: string; state: EarningsScreenState; note: string }

export interface EarningsScreen {
  id: string;
  label: string;
  group: EarningsScreenGroup;
  /** One-line what-this-is. Definitions only — no rate/promise. */
  summary: string;
  state: EarningsScreenState;
  /** Provenance for the state, measured vs base 63c4c16. */
  stateEvidence: string;
  truthState: 'UNVERIFIED';
  band: QualitativeBand;
  /** Canonical Earnings categories, verbatim. [] = expansion. */
  canonicalRefs: string[];
  /** Existing node in the 92-node sitemap this screen anchors to. */
  sitemapNodeId: string;
  /** Immersive-store template declared in the sitemap. */
  immersiveTemplateId: string;
  theme: { motif: string; accent: string; zones: ScreenZone[] };
  /** Canonical Tribe presenter — assignment only, never identity. */
  presenter: string;
  sublayers: ScreenSublayer[];
  related: string[];
  mission: { label: string; progressRule: string };
  requirements: string[];
  risks: string[];
  botResearchTasks: string[];
  relation: BusinessRelation;
  relationNote: string;
  /** Lawful official-source seams only. No scraping, no account. */
  officialSourceSeams: SourceSeam[];
  /** Hard Assets reuse (gold/gems/diamonds), else null. */
  hardAssetFamily: 'precious' | 'gems' | null;
  spot: string;
  authenticity: string;
  profitsOnly: boolean;
  listings: 'NO_DATA';
  price: 'UNKNOWN';
  booking: 'NOT_CONNECTED';
  account: 'NOT_CONNECTED';
  partnership: 'NONE_CLAIMED';
  pinRule: EarningsLocationRule;
  pins: 'NO_PINS';
  execution: 'DISABLED';
}

const BASE = 'Base 63c4c16: no named screen existed; this package mounts it in EarningsWorld — STRUCTURED screen, NO_DATA/NOT_CONNECTED data, nothing LIVE claimed.';
const NO_SHELF = 'Honest NO_DATA shelf — fills only from a recorded, sourced entry; nothing is seeded.';
const zones = (rows: [string, string][]): ScreenZone[] =>
  rows.map(([label, note]) => ({ label, state: 'STRUCTURED' as const, note }));
const subs = (rows: [string, string, EarningsScreenState?][]): ScreenSublayer[] =>
  rows.map(([label, note, state]) => ({
    id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    label, note, state: state ?? 'STRUCTURED',
  }));
const seams = (rows: [string, string][]): SourceSeam[] =>
  rows.map(([label, note]) => ({ label, state: 'NOT_CONNECTED' as const, note }));

interface Spec extends Omit<EarningsScreen,
  'state' | 'stateEvidence' | 'truthState' | 'band' | 'mission' | 'listings' | 'price'
  | 'booking' | 'account' | 'partnership' | 'pins' | 'execution' | 'hardAssetFamily'
  | 'spot' | 'authenticity' | 'profitsOnly'> {
  hardAssetFamily?: 'precious' | 'gems';
  spot?: string;
  authenticity?: string;
  profitsOnly?: boolean;
}

function build(spec: Spec): EarningsScreen {
  return {
    ...spec,
    state: 'STRUCTURED',
    stateEvidence: BASE,
    truthState: 'UNVERIFIED',
    band: 'UNVERIFIED',
    mission: {
      label: `Record the first sourced ${spec.label} entry (discovery only)`,
      progressRule: 'Progress counts recorded screen visits and recorded sourced entries only — never sales, prices, bookings, or earnings.',
    },
    hardAssetFamily: spec.hardAssetFamily ?? null,
    spot: spec.spot ?? 'UNKNOWN — no price is shown without a sourced record.',
    authenticity: spec.authenticity ?? 'UNKNOWN — nothing here is authenticated or endorsed.',
    profitsOnly: spec.profitsOnly ?? false,
    listings: 'NO_DATA',
    price: 'UNKNOWN',
    booking: 'NOT_CONNECTED',
    account: 'NOT_CONNECTED',
    partnership: 'NONE_CLAIMED',
    pins: 'NO_PINS',
    execution: 'DISABLED',
  };
}

const platform = (
  id: string, label: string, presenter: string, motif: string, accent: string,
  summary: string, zoneRows: [string, string][], subRows: [string, string, EarningsScreenState?][],
  seamRows: [string, string][], requirements: string[], risks: string[],
  botResearchTasks: string[], related: string[],
): EarningsScreen => build({
  id, label, group: 'E-Commerce Platforms', summary,
  canonicalRefs: ['Commerce Opportunities'], sitemapNodeId: 'businesses-we-watch',
  immersiveTemplateId: 'immersive-store:marketplace-row',
  theme: { motif, accent, zones: zones(zoneRows) }, presenter,
  sublayers: subs(subRows), related, requirements, risks, botResearchTasks,
  relation: 'WATCH',
  relationNote: 'Businesses We Watch registry entry, UNVERIFIED. Whether Daniel uses it is UNKNOWN until he records it (Businesses We Use). No partnership, account, store, inventory, price, or sale is claimed or implied.',
  officialSourceSeams: seams(seamRows), pinRule: 'PIN_FROM_RECORD',
});

const rental = (
  id: string, label: string, presenter: string, motif: string, accent: string,
  summary: string, sitemapNodeId: string, zoneRows: [string, string][],
  subRows: [string, string, EarningsScreenState?][], requirements: string[],
  risks: string[], botResearchTasks: string[], related: string[],
): EarningsScreen => build({
  id, label, group: 'Rentals', summary,
  canonicalRefs: ['Rental Opportunities'], sitemapNodeId,
  immersiveTemplateId: 'immersive-store:map-storefront',
  theme: { motif, accent, zones: zones(zoneRows) }, presenter,
  sublayers: subs(subRows), related, requirements, risks, botResearchTasks,
  relation: 'OWNER_OR_PARTNER_OR_WATCH',
  relationNote: 'Three honest modes only: OWNER (Daniel records an asset he owns), PARTNER (a recorded partner with provenance), or WATCH (observing the lane). No mode is selected, no listing exists, and no booking can be taken until Daniel records an asset and approves the terms himself.',
  officialSourceSeams: seams([
    ['Official platform / marketplace terms (lawful read)', 'Terms, fees, and eligibility read from the official source at research time; no scraping, no account, no listing is created by bots.'],
    ['Local rules & permits (official source)', 'Zoning, licensing, tax, and safety rules checked against official local sources before any listing is prepared.'],
    ['Insurance & protection terms (official source)', 'Coverage read from the insurer/platform official terms; absence of coverage stays UNKNOWN, never assumed.'],
  ]),
  pinRule: 'PLACE_BOUND',
});

export const EARNINGS_SCREENS: EarningsScreen[] = [
  platform('shopify', 'Shopify', 'JUDAH', 'Storefront Row — a row of empty shopfronts waiting for a recorded store', '#96BF48',
    'E-commerce platform lane: running your own online storefront, watched as a business — no store is claimed.',
    [['Storefront Row', NO_SHELF], ['Product Shelves', NO_SHELF], ['Orders Desk', 'No orders exist — NO_DATA until a real store is recorded by Daniel.'], ['Terms & Fees Board', 'Plan/fee terms stay UNKNOWN until read from the official source with provenance.']],
    [['Store setup research', 'What opening a store would require, from official sources only.'], ['Products & suppliers', 'Recorded product/supplier ideas only; no inventory is claimed.'], ['Fulfillment', 'Shipping/fulfillment options researched, never booked by bots.'], ['Apps & themes', 'Official app/theme listings watched; nothing installed or purchased.']],
    [['Shopify official help center & merchant terms', 'Lawful read of official docs/pricing pages at research time; no account, no scraping.'], ['Shopify official app store listings', 'Watched as published listings only; no install, no purchase.']],
    ['A real product/supplier record with provenance before any store is prepared', 'Identity, tax, and payout verification by Daniel himself if he ever opens a store', 'Official plan/fee terms read and recorded before any cost is stated'],
    ['Subscription and transaction costs can exceed sales — sales are never promised', 'Chargebacks, returns, and ad spend are real costs; absent figures stay UNKNOWN', 'Platform policy changes can close a store; terms govern'],
    ['Read official plan/fee terms and record them with provenance (UNVERIFIED)', 'Compare storefront options qualitatively — bands, never a numeric rating', 'Prepare a store-setup checklist for Daniel to approve; create nothing'],
    ['amazon', 'temu', 'mobiles']),

  platform('amazon', 'Amazon', 'REUBEN', 'Marketplace Aisle — a long aisle of empty bays under one roof', '#FF9900',
    'Marketplace lane: selling through a large marketplace, watched as a business — no seller account is claimed.',
    [['Marketplace Aisle', NO_SHELF], ['Listing Bays', NO_SHELF], ['Seller Desk', 'No seller account exists — NOT_CONNECTED; Daniel alone could open one.'], ['Fees & Policy Board', 'Referral/FBA-style fees and policies stay UNKNOWN until read officially.']],
    [['Seller programs research', 'Program requirements from official seller pages only.'], ['Product research', 'Recorded product ideas with sources; no sales rank or price is invented.'], ['Fulfillment options', 'Merchant vs platform fulfillment compared qualitatively.'], ['Affiliate seam', 'Affiliate lane maps to canonical Affiliate Programs; enrollment is Daniel-only and unclaimed.']],
    [['Amazon official seller central / sell pages', 'Lawful read of official program and fee pages; no account, no scraping.'], ['Amazon official policies', 'Category, gating, and conduct policies read officially before any preparation.']],
    ['Identity, tax, and bank verification by Daniel himself if he ever sells', 'Category approval where the official policy requires it', 'A sourced product/supplier record before any listing is prepared'],
    ['Fees, returns, and account-health actions can erase margin — nothing is promised', 'Counterfeit/IP complaints are a real seller risk', 'Prices and demand change; absent figures stay UNKNOWN'],
    ['Read official seller fees/policies and record them UNVERIFIED', 'Watch official program announcements; record changes with provenance', 'Prepare a seller-readiness checklist; open nothing'],
    ['shopify', 'temu', 'gold']),

  platform('temu', 'Temu', 'GAD', 'Bazaar Row — bright stalls, every stall honestly empty', '#FB7701',
    'Discount marketplace lane: watched as a business — no seller or affiliate account is claimed.',
    [['Bazaar Row', NO_SHELF], ['Stalls', NO_SHELF], ['Seller Desk', 'No account exists — NOT_CONNECTED; eligibility is UNKNOWN until read officially.'], ['Terms Board', 'Seller/affiliate terms stay UNKNOWN until read from the official source.']],
    [['Seller eligibility research', 'Who may sell, from official pages only; UNKNOWN until sourced.'], ['Sourcing watch', 'Supplier ideas recorded with provenance; quality is UNVERIFIED.'], ['Affiliate seam', 'Any affiliate program is researched officially; enrollment unclaimed.'], ['Consumer-protection watch', 'Returns, quality, and delivery complaints tracked from lawful public sources.']],
    [['Temu official seller / help pages', 'Lawful read of official terms; no account, no scraping.'], ['Official consumer guidance', 'Regulator/consumer guidance read lawfully; no allegation is stated without a source.']],
    ['Official eligibility and terms recorded before anything is prepared', 'Identity/tax/payout verification by Daniel himself if he ever joins', 'Quality and returns process understood from official terms'],
    ['Very low prices can mean thin or negative margin after fees/shipping — UNKNOWN until sourced', 'Quality, delivery time, and returns risk sit with the seller/buyer per terms', 'Program terms change; nothing is promised'],
    ['Read official seller/affiliate terms and record them UNVERIFIED', 'Compare this lane with Shopify/Amazon qualitatively for Daniel', 'Prepare an eligibility checklist; join nothing'],
    ['shopify', 'amazon', 'mobiles']),

  build({
    id: 'gold', label: 'Gold', group: 'Gold · Gems · Diamonds',
    summary: 'Hard Assets precious-metals lane: physical gold in hand is the end state; a token is a claim, never the metal.',
    canonicalRefs: [], sitemapNodeId: 'precious-metals/gold',
    immersiveTemplateId: 'immersive-store:asset-vault',
    theme: { motif: 'The Vault — weighed, tested, provenance-carded bars and coins', accent: '#FFB020',
      zones: zones([['Vault Door', 'Holdings NO_DATA — nothing is recorded as owned.'], ['Weigh & Test Bench', 'Weight/fineness/test results recorded per piece; untested stays UNKNOWN.'], ['Dealer Counter', 'Dealers UNVERIFIED with UNKNOWN terms until sourced; never scraped.'], ['Profits Ledger', 'Metal sent to Daniel only from verified profits; UNKNOWN cost means UNKNOWN profit.']]) },
    presenter: 'ASHER',
    sublayers: subs([['Bars & rounds', 'Recorded pieces only, with mint/refiner and serial where present.'], ['Mint coins', 'Recorded coins only; collector premium UNKNOWN until sourced.'], ['Tokenized claims (PAXG/XAUT)', 'Claims on metal, redemption terms in Hard Assets; never counted as metal in hand.'], ['Dealer comparison', 'Sourced dealer terms compared qualitatively; no quote is invented.']]),
    related: ['gems', 'diamonds', 'rentals'],
    requirements: ['Provenance and authenticity evidence per piece before any value is stated', 'Spot price only from the governed on-demand Hard Assets read, with source label', 'Daniel buys/sells himself; bots prepare comparisons only'],
    risks: ['Premium over spot, spreads, and counterfeits are real; SUSPECT pieces are quarantined', 'Price moves both ways; no return is promised', 'Storage and insurance are costs; absent figures stay UNKNOWN'],
    botResearchTasks: ['Fetch spot on demand via Hard Assets lanes and label the source', 'Record dealer terms from official pages UNVERIFIED', 'Prepare authenticity checklists (weight, dimensions, test) per piece'],
    relation: 'HARD_ASSET_LANE',
    relationNote: 'Reuses Hard Assets (hard-assets-core / HardAssetsPanel). Expansion lane beside the canonical 20 — no canonical category is renamed or replaced.',
    officialSourceSeams: seams([['Hard Assets spot lane (governed, on demand)', 'Spot read only when Daniel asks, source-labelled; otherwise UNKNOWN.'], ['Dealer official pages', 'Terms read lawfully; no order is placed by bots.']]),
    hardAssetFamily: 'precious',
    spot: 'UNKNOWN until the governed Hard Assets spot read is run on demand and source-labelled.',
    authenticity: 'UNKNOWN by default; OWNER_REPORTED / DEALER_STATED / TESTED / CERTIFIED only with recorded evidence, SUSPECT quarantined.',
    profitsOnly: true, pinRule: 'PIN_FROM_RECORD',
  }),

  build({
    id: 'gems', label: 'Gems', group: 'Gold · Gems · Diamonds',
    summary: 'Hard Assets gems lane: coloured stones with provenance first; no fungible spot price exists.',
    canonicalRefs: [], sitemapNodeId: 'gemstones',
    immersiveTemplateId: 'immersive-store:asset-vault',
    theme: { motif: 'The Gem Case — lit cases, every stone carded or honestly absent', accent: '#B388FF',
      zones: zones([['Gem Cases', NO_SHELF], ['Provenance Cards', 'Origin/treatment claims stay UNVERIFIED until independently checked.'], ['Appraisal Desk', 'Valuation UNKNOWN until a sourced appraisal method exists.'], ['Profits Ledger', 'Stones sent to Daniel only from verified profits.']]) },
    presenter: 'NAPHTALI',
    sublayers: subs([['Rubies & sapphires', 'Recorded stones only; treatment status UNKNOWN until certified.'], ['Emeralds & jade', 'Recorded stones only; origin claims UNVERIFIED.'], ['Opals & rare stones', 'Recorded stones only; no valuation without sourced appraisal.'], ['Set jewellery', 'Stone + metal content recorded separately; neither is assumed.']]),
    related: ['diamonds', 'gold', 'mobiles'],
    requirements: ['Certificate/provenance recorded before any stone is trusted', 'Independent appraisal method sourced before any value is stated', 'Daniel buys/sells himself'],
    risks: ['Treatments, synthetics, and inflated appraisals are common risks', 'Resale liquidity is UNKNOWN; no return is promised', 'A certificate anchors identity, not value'],
    botResearchTasks: ['Research certification labs and what their reports do/donot prove', 'Record dealer terms from official pages UNVERIFIED', 'Prepare stone provenance checklists'],
    relation: 'HARD_ASSET_LANE',
    relationNote: 'Reuses Hard Assets gems family. Expansion lane beside the canonical 20.',
    officialSourceSeams: seams([['Gem lab official pages', 'Report verification read lawfully where the lab offers it; no stone is certified by bots.'], ['Dealer official pages', 'Terms read lawfully; no order placed.']]),
    hardAssetFamily: 'gems',
    spot: 'UNKNOWN — gems have no fungible spot price; valuation stays UNKNOWN until a sourced appraisal exists.',
    authenticity: 'UNKNOWN by default; CERTIFIED only with a named lab certificate and recorded serial.',
    profitsOnly: true, pinRule: 'PIN_FROM_RECORD',
  }),

  build({
    id: 'diamonds', label: 'Diamonds', group: 'Gold · Gems · Diamonds',
    summary: 'Hard Assets diamond lane: natural and lab stones, certification and provenance before trust.',
    canonicalRefs: [], sitemapNodeId: 'diamonds',
    immersiveTemplateId: 'immersive-store:asset-vault',
    theme: { motif: 'The Diamond Vault — one stone, one certificate, one honest card', accent: '#A8E6FF',
      zones: zones([['Diamond Vault', NO_SHELF], ['Certificate Desk', 'Grader/serial recorded per stone; uncertified stays UNKNOWN.'], ['Natural vs Lab', 'Origin type stated only as certified; never guessed.'], ['Profits Ledger', 'Stones sent to Daniel only from verified profits.']]) },
    presenter: 'MANASSEH',
    sublayers: subs([['Natural diamonds', 'Recorded stones only, certificate-anchored.'], ['Lab diamonds', 'Recorded stones only; resale value UNKNOWN.'], ['Coloured diamonds', 'Recorded stones only; rarity claims UNVERIFIED.'], ['Auctions watch', 'Auction lanes watched lawfully; no bid is placed by bots.']]),
    related: ['gems', 'gold', 'rentals-homes'],
    requirements: ['Named grader/lab certificate with serial before any stone is trusted', 'Sourced appraisal before any value is stated', 'Daniel buys/sells/bids himself'],
    risks: ['Retail markup and weak resale are real; no return is promised', 'Lab/natural confusion and treated stones are real risks', 'A certificate proves identity/grade as reported, not resale value'],
    botResearchTasks: ['Research graders and report-verification seams officially', 'Record auction/dealer terms UNVERIFIED', 'Prepare 4Cs provenance checklists without valuing stones'],
    relation: 'HARD_ASSET_LANE',
    relationNote: 'Reuses Hard Assets gems family. Expansion lane beside the canonical 20.',
    officialSourceSeams: seams([['Grader/lab official report check', 'Lawful report verification where offered; bots certify nothing.'], ['Auction/dealer official terms', 'Terms read lawfully; no bid or order placed.']]),
    hardAssetFamily: 'gems',
    spot: 'UNKNOWN — diamonds have no fungible spot price; valuation UNKNOWN until a sourced appraisal exists.',
    authenticity: 'UNKNOWN by default; CERTIFIED only with a named grader certificate and recorded serial.',
    profitsOnly: true, pinRule: 'PIN_FROM_RECORD',
  }),

  build({
    id: 'mobiles', label: 'Mobiles', group: 'Mobiles',
    summary: 'Phone/device earnings lane: resale, repair, accessories, and services — structured and honest, no inventory claimed.',
    canonicalRefs: ['Commerce Opportunities', 'Side Hustles'], sitemapNodeId: 'e-commerce',
    immersiveTemplateId: 'immersive-store:service-studio',
    theme: { motif: 'The Phone Lab — benches for testing, repair, and honest grading', accent: '#00B7FF',
      zones: zones([['Device Shelves', NO_SHELF], ['Test Bench', 'IMEI/activation/battery checks recorded per device; unchecked stays UNKNOWN.'], ['Repair Bench', 'Repairs prepared as checklists; Daniel approves any job.'], ['Accessories Wall', NO_SHELF]]) },
    presenter: 'SIMEON',
    sublayers: subs([['Resale', 'Recorded devices only, graded honestly; no price without a sourced record.'], ['Repair', 'Screen/battery/board services researched; parts cost UNKNOWN until sourced.'], ['Accessories', 'Cases/chargers/parts recorded with supplier provenance.'], ['Services', 'Setup, data transfer, unlocking-where-lawful, and support services; carrier rules govern.']]),
    related: ['shopify', 'amazon', 'temu', 'rentals-anything'],
    requirements: ['Device provenance and lawful ownership recorded before resale', 'IMEI/activation-lock status checked through lawful official seams', 'Repair skill, tools, and parts sourced before any job is promised'],
    risks: ['Locked, blacklisted, or counterfeit devices are a real risk — SUSPECT devices are quarantined', 'Battery/parts quality varies; warranty terms govern', 'Prices fall fast; absent figures stay UNKNOWN, no sale is promised'],
    botResearchTasks: ['Research official trade-in/IMEI-check seams lawfully', 'Record parts/accessory supplier terms UNVERIFIED', 'Prepare device grading and repair checklists'],
    relation: 'SERVICE_LANE',
    relationNote: 'Commerce/Side-Hustles lane. No device, part, customer, or sale is claimed; Daniel approves any job or purchase himself.',
    officialSourceSeams: seams([['Carrier/manufacturer official pages', 'Activation, warranty, and trade-in terms read lawfully; no account accessed.'], ['Marketplace official seller terms', 'Resale terms read officially; no listing created by bots.']]),
    pinRule: 'PIN_FROM_RECORD',
  }),

  rental('rentals', 'Rentals', 'LEVI', 'The Rental Yard — gates to homes, cars, hotels, boats, and anything rentable', '#2EC4B6',
    'Rentals hub: help rent out homes, cars, hotels, boats — anything rentable. Every sub-screen is one tap in.',
    'real-estate',
    [['Rental Yard Gate', 'No asset is recorded — NO_DATA. The yard fills only from Daniel-recorded assets.'], ['Owner Desk', 'Owner mode unselected until Daniel records an asset he owns.'], ['Partner Desk', 'Partner mode needs a recorded partner with provenance.'], ['Watch Tower', 'Watch mode observes lanes lawfully; watching is not listing.']],
    [['Homes', 'Sub-screen: rentals-homes.'], ['Cars', 'Sub-screen: rentals-cars.'], ['Hotels', 'Sub-screen: rentals-hotels.'], ['Boats', 'Sub-screen: rentals-boats.'], ['Equipment', 'Sub-screen: rentals-equipment.'], ['Storage', 'Sub-screen: rentals-storage.'], ['Land', 'Sub-screen: rentals-land.'], ['RVs & Campers', 'Sub-screen: rentals-rvs.'], ['Anything Rentable', 'Sub-screen: rentals-anything.']],
    ['A recorded asset (owner) or recorded partner before any listing is prepared', 'Local rules, insurance, and platform terms read officially per asset', 'Daniel approves every listing, price, and booking himself'],
    ['Damage, liability, vacancy, and platform fees are real; income is never promised', 'Rules differ by place and asset; UNKNOWN until checked officially', 'No booking exists until Daniel accepts one'],
    ['Map each rental lane requirements from official sources', 'Prepare owner/partner/watch checklists per asset type', 'Watch lawful public rental-market guidance; record provenance'],
    ['rentals-homes', 'rentals-cars', 'rentals-hotels', 'rentals-boats', 'rentals-anything']),

  rental('rentals-homes', 'Rent Homes', 'ISSACHAR', 'A Street of Homes — porches lit only where a home is recorded', '#FFB020',
    'Rent out a home, room, or unit Daniel owns or partners on — no home or listing is claimed.',
    'real-estate/residential',
    [['Street of Homes', NO_SHELF], ['Home Cards', 'Recorded homes only, with provenance; address pins only from a recorded location (D4).'], ['Lease Desk', 'Lease terms prepared for Daniel; bots sign nothing.'], ['Care & Cleaning', 'Turnover/maintenance checklists; costs UNKNOWN until sourced.']],
    [['Whole home', 'Recorded homes only.'], ['Room / unit', 'Recorded rooms/units only; local rules govern.'], ['Long-term lease', 'Lease lane prepared, never signed by bots.'], ['Short stay', 'Short-stay rules/permits checked officially per place.']],
    ['Ownership or recorded partner authority', 'Local rental/short-stay rules, permits, tax, and insurance checked officially', 'Safety basics (locks, alarms, habitability) recorded before listing'],
    ['Damage, non-payment, vacancy, and liability are real; rent is never promised', 'Short-stay rules can prohibit or cap rentals by place', 'Platform/host fees and cleaning costs reduce net — UNKNOWN until sourced'],
    ['Research official local rental rules for a recorded place', 'Prepare home-readiness and lease checklists', 'Record platform host terms UNVERIFIED'],
    ['rentals', 'rentals-hotels', 'rentals-land', 'rentals-storage']),

  rental('rentals-cars', 'Rent Cars', 'ZEBULUN', 'The Motor Court — bays waiting for a recorded car', '#00B7FF',
    'Rent out a car Daniel owns or partners on — no car, listing, or booking is claimed.',
    'real-estate',
    [['Motor Court', NO_SHELF], ['Car Cards', 'Recorded cars only; mileage/condition recorded, never assumed.'], ['Keys Desk', 'Handover checklist prepared; Daniel approves every rental.'], ['Insurance Board', 'Coverage UNKNOWN until official terms are recorded.']],
    [['Daily rental', 'Recorded cars only.'], ['Weekly / monthly', 'Longer terms prepared for Daniel approval.'], ['Delivery option', 'Delivery rules/fees researched officially.'], ['Fleet watch', 'Watching fleet lanes is not owning a fleet.']],
    ['Title/ownership or recorded partner authority', 'Insurance that actually covers rental use, verified officially', 'Licence/age/eligibility rules per platform and place'],
    ['Accidents, damage, tickets, and wear are real; income is never promised', 'Personal insurance may not cover rental use — UNKNOWN until verified', 'Platform fees and downtime reduce net'],
    ['Research car-sharing host terms officially', 'Prepare handover/inspection checklists', 'Record insurance requirements UNVERIFIED'],
    ['rentals', 'rentals-rvs', 'rentals-boats', 'rentals-equipment']),

  rental('rentals-hotels', 'Hotels & Stays', 'JOSEPH', 'The Hotel Lobby — a front desk with no rooms claimed', '#8B5CFF',
    'Hotel/stay lane: partner or watch hospitality stays — no hotel, room, rate, or booking is claimed.',
    'real-estate/commercial',
    [['Hotel Lobby', NO_SHELF], ['Rooms Board', 'No rooms or rates exist — NO_DATA/UNKNOWN until a recorded partner supplies them.'], ['Partner Desk', 'Hotel partnership needs a recorded agreement; none is claimed.'], ['Guest Desk', 'No guest, reservation, or booking can be taken here.']],
    [['Partner stays', 'Recorded partner properties only.'], ['Room blocks', 'Prepared for Daniel negotiation; nothing reserved.'], ['Watch lane', 'Watching hotel lanes lawfully; no rate is quoted.'], ['Referral seam', 'Referral/affiliate terms researched officially; enrollment unclaimed.']],
    ['A recorded partner agreement before any room is offered', 'Licensing, tax, and guest-safety rules per place', 'Daniel approves any rate, block, or referral himself'],
    ['Hospitality is regulated and capital-heavy; income is never promised', 'Rates/occupancy are UNKNOWN until a partner records them', 'Cancellations and chargebacks are real costs'],
    ['Research official hotel-partner/referral terms', 'Prepare partner-outreach briefs for Daniel approval', 'Record licensing requirements per recorded place'],
    ['rentals', 'rentals-homes', 'rentals-boats', 'rentals-land']),

  rental('rentals-boats', 'Rent Boats', 'BENJAMIN', 'The Marina — slips empty until a boat is recorded', '#00D4C8',
    'Rent out a boat Daniel owns or partners on — no boat, slip, charter, or booking is claimed.',
    'real-estate',
    [['Marina Slips', NO_SHELF], ['Boat Cards', 'Recorded boats only; seaworthiness recorded, never assumed.'], ['Captain Desk', 'Captain/licence requirements researched officially per place.'], ['Safety Board', 'Safety gear, weather, and insurance UNKNOWN until recorded.']],
    [['Bareboat', 'Renter-operated lane; licence/insurance rules govern.'], ['Captained charter', 'Licensed-captain lane prepared for Daniel approval.'], ['Dock / slip', 'Slip rental recorded only with marina authority.'], ['Gear add-ons', 'Recorded gear only; no bundle is priced without a source.']],
    ['Ownership or recorded partner authority, plus registration', 'Marine insurance covering rental/charter use, verified officially', 'Captain licensing and local waterway rules per place'],
    ['Weather, damage, liability, and rescue risk are serious; income is never promised', 'Maintenance, fuel, slip, and haul-out costs are real — UNKNOWN until sourced', 'Charter rules differ sharply by place'],
    ['Research official charter/licensing rules for a recorded place', 'Prepare boat-readiness and safety checklists', 'Record marina/platform terms UNVERIFIED'],
    ['rentals', 'rentals-cars', 'rentals-rvs', 'rentals-hotels']),

  rental('rentals-equipment', 'Rent Equipment', 'JUDAH', 'The Equipment Yard — tools and machines behind a honest gate', '#FF8A00',
    'Rent out equipment and tools Daniel owns or partners on — no machine or listing is claimed.',
    'real-estate',
    [['Equipment Yard', NO_SHELF], ['Machine Cards', 'Recorded equipment only; condition/service recorded.'], ['Safety Desk', 'Training/PPE requirements per machine, researched officially.'], ['Delivery Bay', 'Transport rules/costs UNKNOWN until sourced.']],
    [['Tools', 'Recorded tools only.'], ['Machines', 'Recorded machines only; operator rules govern.'], ['Event gear', 'Recorded gear only.'], ['Delivery & pickup', 'Prepared logistics; Daniel approves every rental.']],
    ['Ownership or recorded partner authority', 'Maintenance, safety, and insurance recorded per machine', 'Renter eligibility/training where rules require it'],
    ['Injury and damage liability are real; income is never promised', 'Wear, repair, and downtime costs reduce net — UNKNOWN until sourced', 'Theft/non-return risk needs deposits/ID per lawful terms'],
    ['Research equipment-rental terms and safety rules officially', 'Prepare inspection/handover checklists', 'Record deposit/insurance requirements UNVERIFIED'],
    ['rentals', 'rentals-anything', 'rentals-cars', 'rentals-storage']),

  rental('rentals-storage', 'Rent Storage', 'REUBEN', 'Storage Rows — doors closed until space is recorded', '#B8B8B8',
    'Rent out storage space Daniel owns or partners on — no unit, rate, or booking is claimed.',
    'real-estate/commercial',
    [['Storage Rows', NO_SHELF], ['Unit Cards', 'Recorded spaces only; size/access recorded, never assumed.'], ['Access Desk', 'Access hours/security recorded per space.'], ['Rules Board', 'Prohibited-items and lien rules researched officially.']],
    [['Garage / basement', 'Recorded spaces only; local rules govern.'], ['Container / yard space', 'Recorded spaces only; zoning checked.'], ['Vehicle storage', 'Recorded spaces only; insurance verified.'], ['Watch lane', 'Watching storage lanes; no rate quoted.']],
    ['Ownership or recorded partner authority over the space', 'Zoning, fire, and prohibited-items rules checked officially', 'Insurance/liability terms recorded before listing'],
    ['Theft, damage, and abandoned-property rules are real; income is never promised', 'Lien/auction law is strict and place-specific', 'Security and upkeep costs reduce net — UNKNOWN until sourced'],
    ['Research official storage/lien rules for a recorded place', 'Prepare unit-readiness checklists', 'Record platform host terms UNVERIFIED'],
    ['rentals', 'rentals-homes', 'rentals-land', 'rentals-equipment']),

  rental('rentals-land', 'Rent Land', 'GAD', 'Open Land — a field with no fence claimed', '#7ED321',
    'Rent out land Daniel owns or partners on — no parcel, lease, or booking is claimed.',
    'real-estate/land',
    [['Open Field', NO_SHELF], ['Parcel Cards', 'Recorded parcels only; boundaries from records, never guessed.'], ['Use Desk', 'Allowed uses researched officially per parcel.'], ['Access Road', 'Access/easement status UNKNOWN until recorded.']],
    [['Parking / yard use', 'Recorded parcels only; zoning governs.'], ['Farm / garden lease', 'Prepared lease lane; Daniel signs himself.'], ['Event land', 'Permits/insurance checked officially.'], ['Long lease', 'Long-term lane prepared for Daniel and his advisors.']],
    ['Title/ownership or recorded partner authority', 'Zoning, environmental, and permit rules checked officially', 'Survey/boundary records before any use is offered'],
    ['Liability, dumping, and boundary disputes are real; income is never promised', 'Environmental contamination can create owner liability', 'Taxes and upkeep continue whether rented or not'],
    ['Research official zoning/permit rules for a recorded parcel', 'Prepare parcel-readiness checklists', 'Record lease-term research UNVERIFIED'],
    ['rentals', 'rentals-storage', 'rentals-homes', 'rentals-rvs']),

  rental('rentals-rvs', 'Rent RVs & Campers', 'ASHER', 'The RV Park — pads waiting for a recorded rig', '#FF5C8A',
    'Rent out an RV or camper Daniel owns or partners on — no rig, listing, or booking is claimed.',
    'real-estate',
    [['RV Pads', NO_SHELF], ['Rig Cards', 'Recorded rigs only; systems/condition recorded.'], ['Road Desk', 'Licence/insurance/trip rules researched officially.'], ['Camp Board', 'Campground rules watched lawfully; no site is booked.']],
    [['Motorhome', 'Recorded rigs only.'], ['Travel trailer', 'Tow-vehicle requirements recorded per rig.'], ['Camper van', 'Recorded vans only.'], ['Stationary stay', 'Parked-stay lane; local rules govern.']],
    ['Title/ownership or recorded partner authority', 'Insurance covering rental use, verified officially', 'Driver eligibility, training, and trip rules per platform/place'],
    ['Accidents, breakdowns, and interior damage are real; income is never promised', 'Maintenance, tyres, and systems repair are costly — UNKNOWN until sourced', 'Seasonality and downtime reduce net'],
    ['Research RV-rental host terms officially', 'Prepare rig-inspection and handover checklists', 'Record insurance/eligibility requirements UNVERIFIED'],
    ['rentals', 'rentals-cars', 'rentals-boats', 'rentals-land']),

  rental('rentals-anything', 'Anything Rentable', 'NAPHTALI', 'The Rent-Anything Exchange — one desk for every rentable thing', '#FFD60A',
    'Catch-all rentable lane: anything Daniel owns or partners on that can lawfully be rented — nothing is listed.',
    'businesses',
    [['Exchange Desk', 'Bring a recorded asset; the desk routes it to the right sub-screen.'], ['New Asset Intake', 'Intake records provenance first; unrecorded assets stay NO_DATA.'], ['Rules Desk', 'Legality, safety, and insurance checked per asset type.'], ['Watch Board', 'New rentable categories watched lawfully before they are built.']],
    [['Party & event gear', 'Recorded gear only.'], ['Instruments & studio gear', 'Recorded gear only; damage terms prepared.'], ['Sports & outdoor gear', 'Recorded gear only; safety rules govern.'], ['New category intake', 'A new rentable type becomes a sub-screen only from a recorded asset.']],
    ['A recorded asset with provenance and lawful ownership/authority', 'Legality, safety, and insurance checked for that asset type', 'Daniel approves category, terms, price, and every booking himself'],
    ['Some things must never be rented (regulated, unsafe, or not owned) — bots refuse to prepare those', 'Damage/theft/liability vary by asset; income is never promised', 'UNKNOWN stays UNKNOWN until the asset type is researched officially'],
    ['Classify a recorded asset into its rental lane', 'Research that asset type rules/insurance officially', 'Prepare intake checklists; list nothing'],
    ['rentals', 'rentals-equipment', 'mobiles', 'rentals-storage']),
];

export const EARNINGS_SCREEN_GROUPS: EarningsScreenGroup[] = [
  'E-Commerce Platforms', 'Gold · Gems · Diamonds', 'Mobiles', 'Rentals',
];

export function findEarningsScreen(id: string): EarningsScreen | null {
  return EARNINGS_SCREENS.find((s) => s.id === id) ?? null;
}

export function earningsScreensCensus() {
  const byGroup: Record<string, number> = {};
  const byState: Record<EarningsScreenState, number> = { LIVE: 0, STRUCTURED: 0, PLANNED: 0, NOT_CONNECTED: 0 };
  for (const s of EARNINGS_SCREENS) {
    byGroup[s.group] = (byGroup[s.group] ?? 0) + 1;
    byState[s.state] += 1;
  }
  return {
    total: EARNINGS_SCREENS.length,
    byGroup,
    byState,
    rentals: EARNINGS_SCREENS.filter((s) => s.group === 'Rentals').length,
    platforms: EARNINGS_SCREENS.filter((s) => s.group === 'E-Commerce Platforms').length,
    hardAssetLanes: EARNINGS_SCREENS.filter((s) => s.hardAssetFamily !== null).length,
    sublayers: EARNINGS_SCREENS.reduce((n, s) => n + s.sublayers.length, 0),
    zones: EARNINGS_SCREENS.reduce((n, s) => n + s.theme.zones.length, 0),
  };
}

/** Recorded-only progress: visits recorded on this device are the
 *  only input. No visit, sale, booking, or earning is invented. */
export function earningsScreenProgress(visits: Record<string, number>) {
  const visited = EARNINGS_SCREENS.filter((s) => (visits[s.id] ?? 0) > 0).length;
  return {
    visited,
    total: EARNINGS_SCREENS.length,
    state: visited > 0 ? 'RECORDED' as const : 'NO_DATA' as const,
    note: 'Progress counts recorded screen visits only — never sales, prices, bookings, or earnings.',
  };
}

const STATES: EarningsScreenState[] = ['LIVE', 'STRUCTURED', 'PLANNED', 'NOT_CONNECTED'];

/** Honesty validator: canonical preservation, sitemap anchors,
 *  canonical Tribe presenters, D4 pin rules, no fake commerce
 *  (listings/prices/bookings/accounts/partnerships), Hard Assets
 *  reuse + profits-only, qualitative bands only. */
export function earningsScreensViolations(
  screens: EarningsScreen[] = EARNINGS_SCREENS,
): string[] {
  const bad: string[] = [];
  const sitemapIds = new Set(flattenEarningsSitemap().map((n) => n.id));
  const tribe = new Set(TRIBE_PRINCIPALS.map((p) => p.displayName));
  const ids = new Set<string>();
  for (const s of screens) {
    if (ids.has(s.id)) bad.push(`duplicate-id:${s.id}`);
    ids.add(s.id);
    if (!STATES.includes(s.state)) bad.push(`bad-state:${s.id}`);
    if (s.state === 'LIVE') bad.push(`claims-live-without-live-data:${s.id}`);
    if (!s.stateEvidence.trim()) bad.push(`missing-evidence:${s.id}`);
    if (s.truthState !== 'UNVERIFIED') bad.push(`truth-not-unverified:${s.id}`);
    if (!tribe.has(s.presenter)) bad.push(`non-canonical-presenter:${s.id}:${s.presenter}`);
    if (!sitemapIds.has(s.sitemapNodeId)) bad.push(`unknown-sitemap-anchor:${s.id}:${s.sitemapNodeId}`);
    for (const ref of s.canonicalRefs) {
      if (!EARNINGS_CATEGORIES.includes(ref)) bad.push(`non-canonical-ref:${s.id}:${ref}`);
      // D4: never looser than the mapped canonical category.
      const rule = earningsLocationFor(ref);
      if (rule === 'NEVER' && s.pinRule !== 'NEVER') bad.push(`d4-never-loosened:${s.id}`);
      if (rule === 'PIN_FROM_RECORD' && s.pinRule === 'PLACE_BOUND') bad.push(`d4-loosened:${s.id}`);
    }
    if (s.pins !== 'NO_PINS') bad.push(`pins-without-recorded-location:${s.id}`);
    if (s.listings !== 'NO_DATA' || s.price !== 'UNKNOWN') bad.push(`fake-listing-or-price:${s.id}`);
    if (s.booking !== 'NOT_CONNECTED' || s.account !== 'NOT_CONNECTED') bad.push(`fake-booking-or-account:${s.id}`);
    if (s.partnership !== 'NONE_CLAIMED') bad.push(`partnership-claimed:${s.id}`);
    if (s.execution !== 'DISABLED') bad.push(`execution-not-disabled:${s.id}`);
    if (s.theme.zones.length < 3 || s.sublayers.length < 3) bad.push(`thin-immersive-screen:${s.id}`);
    if (!s.requirements.length || !s.risks.length || !s.botResearchTasks.length)
      bad.push(`missing-requirements-risks-tasks:${s.id}`);
    if (!s.officialSourceSeams.length) bad.push(`missing-official-seam:${s.id}`);
    for (const seam of s.officialSourceSeams)
      if (seam.state === 'LIVE') bad.push(`seam-claims-live:${s.id}`);
    for (const rel of s.related)
      if (!screens.some((x) => x.id === rel)) bad.push(`unknown-related:${s.id}:${rel}`);
    if (s.hardAssetFamily !== null && !s.profitsOnly) bad.push(`hard-asset-not-profits-only:${s.id}`);
    if (s.group === 'Rentals' && s.relation !== 'OWNER_OR_PARTNER_OR_WATCH')
      bad.push(`rental-missing-owner-partner-watch:${s.id}`);
    if (s.group === 'E-Commerce Platforms' && s.relation !== 'WATCH')
      bad.push(`platform-not-watch-registry:${s.id}`);
  }
  if (EARNINGS_CATEGORIES.length !== 20) bad.push('canonical-not-20');
  if (TRIBE_PRINCIPALS.length !== 12) bad.push('tribe-not-12');
  // No numeric rating / money field anywhere in the records.
  const walk = (value: unknown, path: string): void => {
    if (!value || typeof value !== 'object') return;
    for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
      if (/score|rating|percent|confidence|amount|revenue|sales|apy/i.test(key) && typeof v === 'number')
        bad.push(`numeric-rating-or-money:${path}.${key}`);
      walk(v, `${path}.${key}`);
    }
  };
  walk(screens, 'screens');
  return bad;
}

/** STAR line — measured screen counts and honest states only. */
export function starEarningsScreensLine(): string {
  const c = earningsScreensCensus();
  return `Earnings screens: ${c.total} immersive screens `
    + `(${c.platforms} e-commerce platforms watched UNVERIFIED, ${c.hardAssetLanes} Hard Assets lanes, `
    + `Mobiles, ${c.rentals} Rentals screens incl. hub), all STRUCTURED with NO_DATA listings, `
    + 'UNKNOWN prices, NOT_CONNECTED accounts/bookings, NO_PINS. Canonical 20 untouched; '
    + 'bots research and prepare, Daniel approves and acts; execution DISABLED.';
}

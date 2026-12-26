/* Earnings World visual sitemap + category architecture
 * (2026-12-13, universal dashboard track C).
 *
 * Additive architecture ONLY. The canonical Earnings 20
 * (EARNINGS_CATEGORIES, mirrored from js/worlds.js) are never
 * renamed, reordered, added to, or removed from here: sitemap
 * nodes MAP ONTO canonical categories where one truly fits, and
 * nodes with no canonical fit carry canonicalRefs: [] and are
 * labelled expansion lanes. Crypto Earnings maps to no canonical
 * Earnings category at all — by the membership rule crypto
 * belongs in DEX and CEX World, so that branch is a cross-world seam.
 *
 * Honest states (qualitative bands only, never a numeric rating):
 *  - LIVE: a real navigable surface and/or a real recorded or
 *    keyless data path exists on head 5bd8a7d (evidence cited).
 *  - STRUCTURED: a screen, lane, or seam exists, but its data is
 *    NO_DATA / NOT_CONNECTED — nothing live is claimed.
 *  - PLANNED: architecture declared here; no dedicated surface
 *    exists on head yet. The UI shows an honest placeholder.
 *  - NOT_CONNECTED: an account, feed, or record source would be
 *    needed and none is connected.
 * UNKNOWN is never zero, pins exist only from recorded/sourced
 * locations (D4 preserved), bots prepare/recommend only under
 * STAR (he/him) above the 12 canonical Tribe principals, role
 * labels are assignments only, and execution stays DISABLED
 * until Daniel approves and signs himself. */
import { EARNINGS_CATEGORIES } from './worlds-data';
import { earningsLocationFor, type EarningsLocationRule } from './earnings-world';

export type EarningsSitemapState = 'LIVE' | 'STRUCTURED' | 'PLANNED' | 'NOT_CONNECTED';

/** Route ids mirror src/app-types.tsx WorldId (the subset this
 *  sitemap can honestly point at). A route means a real screen
 *  exists there today; it never implies live data behind it. */
export type EarningsSitemapRoute =
  | 'globe' | 'crypto' | 'earnings' | 'bots' | 'opportunities'
  | 'positions' | 'encyclopedia' | 'knowledge' | 'security'
  | 'crypto-workspaces' | 'money-radar' | 'opportunity-dashboard';

export interface EarningsSitemapSeam {
  state: EarningsSitemapState;
  /** Screen/route/record-system reference, or 'none-on-head'. */
  ref: string;
  note: string;
}

export interface EarningsSitemapNode {
  id: string;
  label: string;
  parentId: string | null;
  state: EarningsSitemapState;
  summary: string;
  /** Provenance for the state: the head surface that exists, or
   *  the plain fact that none does. Never a promise. */
  evidence: string;
  /** Canonical Earnings categories this node maps onto, verbatim.
   *  Empty = expansion lane beyond the canonical 20. */
  canonicalRefs: string[];
  route?: EarningsSitemapRoute;
  /** D4 pin rule. Derived from canonicalRefs where mapped; for
   *  expansion lanes it is declared here and is never looser
   *  than D4 for any mapped category. */
  pinRule: EarningsLocationRule;
  seams: {
    screen: EarningsSitemapSeam;
    dashboard: EarningsSitemapSeam;
    bots: EarningsSitemapSeam;
    opportunities: EarningsSitemapSeam;
    mapFilter: EarningsSitemapSeam;
  };
  immersiveStore: { templateId: string; state: EarningsSitemapState; note: string };
  children: EarningsSitemapNode[];
}

/** Immersive-store templates: declared shapes for the future
 *  walk-in store per category. Every template is PLANNED on
 *  head — no store, inventory, price, or seller is invented. */
export const IMMERSIVE_STORE_TEMPLATES = [
  { id: 'immersive-store:category-hall', label: 'Category Hall', state: 'PLANNED' as EarningsSitemapState,
    note: 'Walk-in hall for one category: recorded listings on shelves, STAR as guide, honest NO_DATA shelves until discovery records real entries.' },
  { id: 'immersive-store:asset-vault', label: 'Asset Vault', state: 'PLANNED' as EarningsSitemapState,
    note: 'Vault room for hard assets: provenance card per recorded item, no valuation shown without a sourced record.' },
  { id: 'immersive-store:marketplace-row', label: 'Marketplace Row', state: 'PLANNED' as EarningsSitemapState,
    note: 'Row of recorded storefronts for commerce lanes; a storefront exists only from a recorded, sourced business.' },
  { id: 'immersive-store:service-studio', label: 'Service Studio', state: 'PLANNED' as EarningsSitemapState,
    note: 'Studio for service lanes: recorded offerings and bot-prepared briefs, Daniel approves any engagement.' },
  { id: 'immersive-store:map-storefront', label: 'Map Storefront', state: 'PLANNED' as EarningsSitemapState,
    note: 'Place-bound storefront entered from the World Engine Map; pins only from recorded locations, else NO_PINS.' },
  { id: 'immersive-store:command-center', label: 'Command Center', state: 'PLANNED' as EarningsSitemapState,
    note: 'Center room (research, verification, risk, knowledge, documents): recorded queues and provenance, no fabricated activity.' },
] as const;

const slug = (label: string) =>
  label.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

interface NodeSpec {
  label: string;
  state: EarningsSitemapState;
  summary: string;
  evidence: string;
  canonicalRefs?: string[];
  route?: EarningsSitemapRoute;
  pinRule?: EarningsLocationRule;
  templateId?: string;
  dashboardState?: EarningsSitemapState;
  children?: NodeSpec[];
}

const NO_SURFACE = 'No dedicated surface for this lane exists on head 5bd8a7d; declared architecture only.';
const HUB = 'Canonical lane in the Earnings World hub (src/worlds/EarningsWorld.tsx); lane data is NO_DATA until discovery records a sourced opportunity.';

function build(spec: NodeSpec, parentId: string | null, inherit?: NodeSpec): EarningsSitemapNode {
  const canonicalRefs = spec.canonicalRefs ?? inherit?.canonicalRefs ?? [];
  const route = spec.route ?? inherit?.route;
  const pinRule: EarningsLocationRule = spec.pinRule ?? inherit?.pinRule ??
    (canonicalRefs.length > 0
      ? (canonicalRefs.some((c) => earningsLocationFor(c) === 'PLACE_BOUND')
          ? 'PLACE_BOUND'
          : canonicalRefs.some((c) => earningsLocationFor(c) === 'PIN_FROM_RECORD')
            ? 'PIN_FROM_RECORD'
            : 'NEVER')
      : 'NEVER');
  const templateId = spec.templateId ?? inherit?.templateId ?? 'immersive-store:category-hall';
  const id = parentId ? `${parentId}/${slug(spec.label)}` : slug(spec.label);
  const node: EarningsSitemapNode = {
    id,
    label: spec.label,
    parentId,
    state: spec.state,
    summary: spec.summary,
    evidence: spec.evidence,
    canonicalRefs,
    ...(route ? { route } : {}),
    pinRule,
    seams: {
      screen: route
        ? { state: spec.state === 'LIVE' ? 'LIVE' : 'STRUCTURED', ref: route,
            note: spec.state === 'LIVE'
              ? 'Real screen on head; tap routes there.'
              : 'Related real screen exists; this lane itself has no dedicated screen yet.' }
        : { state: 'PLANNED', ref: 'none-on-head', note: 'No screen yet; honest structured placeholder.' },
      dashboard: { state: spec.dashboardState ?? (spec.state === 'LIVE' ? 'STRUCTURED' : 'PLANNED'),
        ref: route ?? 'none-on-head',
        note: 'Own dashboard declared in this architecture; figures stay UNKNOWN/NO_DATA until recorded, never zero-filled.' },
      bots: { state: 'STRUCTURED', ref: 'bots',
        note: 'STAR (he/him) above the 12 canonical Tribe principals; propose/prepare only, role labels are assignments, no standing assignment is recorded for this node, execution DISABLED.' },
      opportunities: { state: 'STRUCTURED', ref: 'opportunity-dashboard',
        note: 'Opportunity pipeline seam exists and ends at PREPARED; no opportunity is claimed for this node without a recorded, sourced record.' },
      mapFilter: { state: 'STRUCTURED', ref: 'globe',
        note: pinRule === 'NEVER'
          ? 'World Engine Map filter seam declared; D4 NEVER — this lane never carries location and never pins.'
          : `World Engine Map filter seam declared; pin rule ${pinRule} — pins only from recorded/sourced locations, else honest NO_PINS.` },
    },
    immersiveStore: { templateId, state: 'PLANNED',
      note: 'Immersive-store template declared; no store is built and no inventory, price, or seller is shown.' },
    children: [],
  };
  node.children = (spec.children ?? []).map((child) => build(child, id, spec));
  return node;
}

const plannedKids = (labels: string[], summary: string): NodeSpec[] =>
  labels.map((label) => ({ label, state: 'PLANNED' as const, summary, evidence: NO_SURFACE }));
const structuredKids = (labels: string[], summary: string, evidence = HUB): NodeSpec[] =>
  labels.map((label) => ({ label, state: 'STRUCTURED' as const, summary, evidence }));

export const EARNINGS_SITEMAP: EarningsSitemapNode[] = [
  build({ label: 'Dashboard', state: 'LIVE', route: 'earnings', dashboardState: 'LIVE',
    summary: 'Earnings World operational hub: map, recorded opportunities, keyless listings, canonical 20 lanes.',
    evidence: 'src/worlds/EarningsWorld.tsx on head; earnings feed itself is NOT_CONNECTED and reads NO_DATA.' }, null),
  build({ label: 'World Engine Map', state: 'LIVE', route: 'globe', pinRule: 'PIN_FROM_RECORD', templateId: 'immersive-store:map-storefront',
    summary: 'Master map everywhere: earning places where they reside, filters per category, immersive stores entered from the map.',
    evidence: 'WorldGlobe (route globe) + EarningsWorldMap on head; pins only from recorded locations, zero recorded pins reads NO_PINS honestly.' }, null),
  build({ label: 'Opportunities', state: 'LIVE', route: 'opportunity-dashboard',
    summary: 'Recorded opportunity pipeline across every earning lane; ends at PREPARED, Daniel approves.',
    evidence: 'OpportunityDashboardScreen + Opportunities world on head; no live opportunity is claimed without a recorded record.' }, null),
  build({ label: 'Businesses', state: 'PLANNED', pinRule: 'PIN_FROM_RECORD', templateId: 'immersive-store:marketplace-row',
    summary: 'Business directory architecture: recorded, sourced businesses only, each with provenance.',
    evidence: NO_SURFACE }, null),
  build({ label: 'Precious Metals', state: 'STRUCTURED', route: 'earnings', dashboardState: 'STRUCTURED', pinRule: 'PIN_FROM_RECORD', templateId: 'immersive-store:asset-vault',
    summary: 'Hard-asset expansion lane for metals; recorded items and sourced dealers only, no invented prices.',
    evidence: 'HardAssetsPanel mounted in Earnings World since 41c6710 (src/worlds/HardAssetsPanel.tsx): hard-asset families, honest UNKNOWN/NO_DATA dashboard, on-demand spot/token reads; no holdings, dealer terms, or valuation claimed without a sourced record. Per-item child lanes remain PLANNED.',
    children: plannedKids(['Gold', 'Silver', 'Platinum', 'Palladium', 'Copper', 'Zinc', 'Nickel', 'Industrial'],
      'Metal lane declared; no price, holding, or dealer is claimed without a sourced record.') }, null),
  build({ label: 'Diamonds', state: 'STRUCTURED', route: 'earnings', dashboardState: 'STRUCTURED', pinRule: 'PIN_FROM_RECORD', templateId: 'immersive-store:asset-vault',
    summary: 'Diamond expansion lane; certification and provenance required before any record is trusted.',
    evidence: 'HardAssetsPanel mounted in Earnings World since 41c6710 (src/worlds/HardAssetsPanel.tsx): hard-asset families, honest UNKNOWN/NO_DATA dashboard, on-demand spot/token reads; no holdings, dealer terms, or valuation claimed without a sourced record. Per-item child lanes remain PLANNED.',
    children: plannedKids(['Natural', 'Lab', 'Colored', 'Auctions'],
      'Diamond lane declared; no stone, auction, or valuation is claimed without a sourced record.') }, null),
  build({ label: 'Gemstones', state: 'STRUCTURED', route: 'earnings', dashboardState: 'STRUCTURED', pinRule: 'PIN_FROM_RECORD', templateId: 'immersive-store:asset-vault',
    summary: 'Gemstone expansion lane; provenance-first records, honest placeholder until discovery records real entries.',
    evidence: 'HardAssetsPanel mounted in Earnings World since 41c6710 (src/worlds/HardAssetsPanel.tsx): hard-asset families, honest UNKNOWN/NO_DATA dashboard, on-demand spot/token reads; no holdings, dealer terms, or valuation claimed without a sourced record. Per-item child lanes remain PLANNED.',
    children: plannedKids(['Rubies', 'Sapphires', 'Emeralds', 'Jade', 'Opals', 'Tanzanite', 'Alexandrite', 'Rare'],
      'Gemstone lane declared; no stone or valuation is claimed without a sourced record.') }, null),
  build({ label: 'Collectibles', state: 'STRUCTURED', route: 'earnings', dashboardState: 'STRUCTURED', canonicalRefs: ['Commerce Opportunities'], templateId: 'immersive-store:asset-vault',
    summary: 'Collectibles under the canonical Commerce lane; recorded items with provenance only.',
    evidence: 'HardAssetsPanel mounted in Earnings World since 41c6710 (src/worlds/HardAssetsPanel.tsx): hard-asset families, honest UNKNOWN/NO_DATA dashboard, on-demand spot/token reads; no holdings, dealer terms, or valuation claimed without a sourced record. Per-item child lanes remain PLANNED.',
    children: plannedKids(['Coins', 'Watches', 'Cards', 'Comics', 'Memorabilia', 'Art'],
      'Collectible lane declared; no item, grade, or valuation is claimed without a sourced record.') }, null),
  build({ label: 'Real Estate', state: 'STRUCTURED', canonicalRefs: ['Rental Opportunities'], pinRule: 'PLACE_BOUND',
    route: 'earnings', templateId: 'immersive-store:map-storefront',
    summary: 'Property lanes anchored on canonical Rental Opportunities; place-bound, pins only from recorded properties.',
    evidence: 'Canonical Rental Opportunities lane (D4 PLACE_BOUND) exists in the hub; no property feed is connected.',
    children: [
      { label: 'Residential', state: 'STRUCTURED', summary: 'Residential rentals and recorded properties.', evidence: HUB },
      ...plannedKids(['Commercial', 'Land', 'Auctions', 'Foreclosures'],
        'Property lane declared; no listing is claimed without a recorded, sourced property.'),
    ] }, null),
  build({ label: 'E-Commerce', state: 'STRUCTURED', canonicalRefs: ['Commerce Opportunities'], route: 'earnings',
    templateId: 'immersive-store:marketplace-row',
    summary: 'Commerce architecture under the canonical Commerce lane; no store or sales figure is claimed.',
    evidence: HUB,
    children: plannedKids(['Products', 'Suppliers', 'Inventory', 'Fulfillment', 'Stores'],
      'E-commerce lane declared; no product, supplier, stock, or store is claimed without a sourced record.') }, null),
  build({ label: 'Affiliate Marketing', state: 'STRUCTURED', canonicalRefs: ['Affiliate Programs'], route: 'earnings',
    summary: 'Affiliate architecture on the canonical Affiliate Programs lane; terms checked per program, nothing promised.',
    evidence: HUB,
    children: [
      ...structuredKids(['Programs', 'Campaigns'], 'Affiliate lane on the canonical Affiliate Programs record lane.'),
      { label: 'Referrals', state: 'STRUCTURED', canonicalRefs: ['Referral Programs'],
        summary: 'Referral lane on the canonical Referral Programs record lane.', evidence: HUB },
      ...structuredKids(['Commissions'], 'Commission records only when a program states them; absent amounts stay UNKNOWN.'),
    ] }, null),
  build({ label: 'Cashback', state: 'STRUCTURED', canonicalRefs: ['Cashback'], route: 'earnings',
    summary: 'Cashback on the canonical Cashback lane; D4 NEVER — never carries location, never pins.',
    evidence: HUB,
    children: structuredKids(['Receipt', 'Shopping', 'Card', 'Incentives'],
      'Cashback lane on the canonical Cashback record lane; program terms govern, nothing is promised.') }, null),
  build({ label: 'Gift Cards', state: 'STRUCTURED', canonicalRefs: ['Gift Cards'], route: 'earnings',
    summary: 'Gift cards on the canonical Gift Cards lane; D4 NEVER — never carries location, never pins.',
    evidence: HUB,
    children: structuredKids(['Buying', 'Selling', 'Arbitrage', 'Rewards'],
      'Gift-card lane on the canonical Gift Cards record lane; balances stay UNKNOWN until recorded from source.') }, null),
  build({ label: 'Employment', state: 'STRUCTURED', pinRule: 'PIN_FROM_RECORD', canonicalRefs: ['Freelance Opportunities', 'Gig Economy Opportunities'],
    route: 'earnings', templateId: 'immersive-store:service-studio',
    summary: 'Work lanes: keyless job listings are live on head; gig marketplaces stay NOT_CONNECTED (no lawful keyless listing API).',
    evidence: 'src/earnings-live.ts keyless job/grant listings probed 2026-12-13; gig/rental marketplaces deliberately NOT_CONNECTED, never scraped.',
    children: [
      { label: 'Jobs', state: 'LIVE', route: 'earnings', pinRule: 'NEVER', canonicalRefs: ['Freelance Opportunities'],
        summary: 'Keyless job listings fetched on demand from probed public sources, source-linked, UNVERIFIED.',
        evidence: 'EarningsLivePanel + earnings-live sources (Remotive, Jobicy, Arbeitnow, Remote OK, RemoteJobs.org, We Work Remotely RSS, HN hiring threads, Grants.gov) on head.' },
      { label: 'Gig', state: 'NOT_CONNECTED', canonicalRefs: ['Gig Economy Opportunities'], pinRule: 'PLACE_BOUND',
        summary: 'Gig work is place-bound; marketplaces have no keyless public listing API, so this lane is honestly not connected.',
        evidence: 'earnings-live NOT_CONNECTED registry: Upwork/Fiverr/TaskRabbit have no keyless public listing API; scraping is not used.' },
      { label: 'Remote', state: 'LIVE', route: 'earnings', pinRule: 'NEVER', canonicalRefs: ['Freelance Opportunities'],
        summary: 'Remote-job listings from the same keyless sources; eligibility geography is a label, never a pin.',
        evidence: 'EarningsLivePanel remote listings on head; fetched listings never pin (D4).' },
      { label: 'Contracts', state: 'STRUCTURED', pinRule: 'PIN_FROM_RECORD', canonicalRefs: ['Freelance Opportunities'],
        summary: 'Contract work recorded through the canonical Freelance lane; no contract is claimed without a record.',
        evidence: HUB },
    ] }, null),
  build({ label: 'Services', state: 'STRUCTURED', canonicalRefs: ['Freelance Opportunities'], route: 'earnings',
    templateId: 'immersive-store:service-studio',
    summary: 'Service offerings under the canonical Freelance lane; bots prepare briefs, Daniel approves any engagement.',
    evidence: HUB,
    children: [
      ...plannedKids(['Writing', 'Design'], 'Service lane declared; no offering or client is claimed without a record.'),
      { label: 'AI', state: 'STRUCTURED', canonicalRefs: ['AI Service Opportunities'],
        summary: 'AI services on the canonical AI Service Opportunities lane.', evidence: HUB },
      ...plannedKids(['Coding', 'Consulting'], 'Service lane declared; no offering or client is claimed without a record.'),
    ] }, null),
  build({ label: 'Digital Assets', state: 'PLANNED', pinRule: 'NEVER', canonicalRefs: ['Commerce Opportunities'],
    summary: 'Domains, sites, products, and licenses under the canonical Commerce lane; ownership only from recorded proof.',
    evidence: 'Canonical Commerce Opportunities lane exists in the hub; no digital-asset surface exists on head.',
    children: plannedKids(['Domains', 'Websites', 'Digital Products', 'Licenses'],
      'Digital-asset lane declared; no asset, traffic, or revenue is claimed without a sourced record.') }, null),
  build({ label: 'Crypto Earnings', state: 'STRUCTURED', canonicalRefs: [], route: 'crypto-workspaces',
    summary: 'Cross-world seam into DEX and CEX World (membership rule: crypto belongs there, not in canonical Earnings). Crypto Globe stays crypto-only.',
    evidence: 'Crypto Workspaces screen on head (53/58 screens live, 2 structured, bots present 58/58 — counts kept distinct, never collapsed).',
    children: structuredKids(['Staking', 'Yield', 'Nodes', 'DeFi', 'RWAs'],
      'Crypto lane seam into DEX and CEX World workspaces; no yield, balance, or position is claimed here.',
      'Related DEX and CEX World workspace surface exists on head; this sitemap node claims no live figure.') }, null),
  build({ label: 'Businesses We Use', state: 'PLANNED', pinRule: 'PIN_FROM_RECORD', templateId: 'immersive-store:marketplace-row',
    summary: 'Registry architecture for businesses Daniel actually uses; entries only from his recorded word.',
    evidence: NO_SURFACE }, null),
  build({ label: 'Businesses We Own', state: 'NOT_CONNECTED', pinRule: 'PIN_FROM_RECORD', templateId: 'immersive-store:marketplace-row',
    summary: 'Owned-business lane; no owned business account or record is connected, and ownership is never invented.',
    evidence: 'No owned-business record source exists on head; state stays NOT_CONNECTED until Daniel records one.' }, null),
  build({ label: 'Businesses We Watch', state: 'PLANNED', pinRule: 'PIN_FROM_RECORD', templateId: 'immersive-store:marketplace-row',
    summary: 'Watchlist architecture for businesses under observation; watching is not endorsing or owning.',
    evidence: NO_SURFACE }, null),
  build({ label: 'Bot Operations', state: 'LIVE', route: 'bots', templateId: 'immersive-store:command-center',
    summary: 'STAR + 12 canonical Tribe principals, propose/prepare only; workers record systems, execution DISABLED.',
    evidence: 'BotOperations screen on head; in-app workers stay NOT_CONNECTED/0 active and no live bot activity is fabricated.' }, null),
  build({ label: 'Research Center', state: 'STRUCTURED', route: 'bots', templateId: 'immersive-store:command-center',
    summary: 'Bot research seam: lawful sources only, provenance on every record, blocked means NO_DATA/QUEUED.',
    evidence: 'BotOperations research panels exist on head; no standing research feed is claimed.' }, null),
  build({ label: 'Verification Center', state: 'STRUCTURED', route: 'encyclopedia', templateId: 'immersive-store:command-center',
    summary: 'Verification queues and checklists; imported records stay UNVERIFIED until evidence promotes them.',
    evidence: 'Encyclopedia verification checklist/queue on head (encyclopedia-explorer); identity confirmation never promotes truthState by itself.' }, null),
  build({ label: 'Risk Center', state: 'STRUCTURED', route: 'opportunity-dashboard', templateId: 'immersive-store:command-center',
    summary: 'Qualitative risk dimensions, UNKNOWN never zero, red only for CONFIRMED-and-active alerts.',
    evidence: 'risk-command dimensions + Opportunity Dashboard on head; unmeasured risk reads UNKNOWN, never a numeric rating.' }, null),
  build({ label: 'Knowledge Base', state: 'LIVE', route: 'knowledge', templateId: 'immersive-store:command-center',
    summary: 'Knowledge and encyclopedia record; canonical 60-major backbone preserved beneath an expandable encyclopedia.',
    evidence: 'KnowledgeScreen + Encyclopedia world on head; records remain UNVERIFIED until verified.' }, null),
  build({ label: 'Documents Vault', state: 'PLANNED', templateId: 'immersive-store:command-center',
    summary: 'Document vault architecture; secrets never enter the repo, frontend, or logs.',
    evidence: NO_SURFACE }, null),
];

export function flattenEarningsSitemap(nodes: EarningsSitemapNode[] = EARNINGS_SITEMAP): EarningsSitemapNode[] {
  return nodes.flatMap((n) => [n, ...flattenEarningsSitemap(n.children)]);
}

export function findEarningsSitemapNode(id: string): EarningsSitemapNode | null {
  return flattenEarningsSitemap().find((n) => n.id === id) ?? null;
}

/** Search/filter: text matches label, summary, or canonical ref;
 *  state filter is a qualitative band, never a numeric rating. */
export function searchEarningsSitemap(
  query: string,
  state?: EarningsSitemapState | 'ALL',
): EarningsSitemapNode[] {
  const q = query.trim().toLowerCase();
  return flattenEarningsSitemap().filter((n) => {
    if (state && state !== 'ALL' && n.state !== state) return false;
    if (!q) return true;
    return n.label.toLowerCase().includes(q)
      || n.summary.toLowerCase().includes(q)
      || n.canonicalRefs.some((c) => c.toLowerCase().includes(q));
  });
}

/** Measured census of the declared tree (counts of nodes, not a
 *  rating of anything). */
export function earningsSitemapCensus() {
  const all = flattenEarningsSitemap();
  const byState: Record<EarningsSitemapState, number> = { LIVE: 0, STRUCTURED: 0, PLANNED: 0, NOT_CONNECTED: 0 };
  for (const n of all) byState[n.state] += 1;
  return {
    topLevel: EARNINGS_SITEMAP.length,
    children: all.length - EARNINGS_SITEMAP.length,
    total: all.length,
    byState,
    mappedToCanonical: all.filter((n) => n.canonicalRefs.length > 0).length,
    expansionLanes: all.filter((n) => n.canonicalRefs.length === 0).length,
  };
}

/** Canonical categories with no sitemap node mapping onto them.
 *  They remain fully present in the Earnings hub 20 lanes; the
 *  sitemap is additive and never removes a canonical lane. */
export function unmappedCanonicalCategories(): string[] {
  const mapped = new Set(flattenEarningsSitemap().flatMap((n) => n.canonicalRefs));
  return EARNINGS_CATEGORIES.filter((c) => !mapped.has(c));
}

const STATES: EarningsSitemapState[] = ['LIVE', 'STRUCTURED', 'PLANNED', 'NOT_CONNECTED'];

/** Honesty validator: duplicate ids, canonical preservation,
 *  D4 pin consistency, seam/template completeness, LIVE evidence,
 *  and no numeric rating field anywhere in the tree. */
export function earningsSitemapViolations(
  nodes: EarningsSitemapNode[] = EARNINGS_SITEMAP,
): string[] {
  const bad: string[] = [];
  const all = flattenEarningsSitemap(nodes);
  const ids = new Set<string>();
  for (const n of all) {
    if (ids.has(n.id)) bad.push(`duplicate-id:${n.id}`);
    ids.add(n.id);
    if (!STATES.includes(n.state)) bad.push(`bad-state:${n.id}`);
    if (!n.evidence.trim()) bad.push(`missing-evidence:${n.id}`);
    if (n.state === 'LIVE' && !n.route) bad.push(`live-without-route:${n.id}`);
    if ((n.state === 'PLANNED' || n.state === 'NOT_CONNECTED') && n.seams.screen.state === 'LIVE')
      bad.push(`planned-claims-live-screen:${n.id}`);
    for (const ref of n.canonicalRefs)
      if (!EARNINGS_CATEGORIES.includes(ref)) bad.push(`non-canonical-ref:${n.id}:${ref}`);
    // D4: a node mapped only onto NEVER categories must never pin.
    if (n.canonicalRefs.length > 0
      && n.canonicalRefs.every((c) => earningsLocationFor(c) === 'NEVER')
      && n.pinRule !== 'NEVER')
      bad.push(`d4-never-loosened:${n.id}`);
    for (const [seam, value] of Object.entries(n.seams)) {
      if (!STATES.includes(value.state) || !value.ref || !value.note)
        bad.push(`incomplete-seam:${n.id}:${seam}`);
    }
    if (!IMMERSIVE_STORE_TEMPLATES.some((t) => t.id === n.immersiveStore.templateId))
      bad.push(`unknown-store-template:${n.id}`);
    if (n.immersiveStore.state === 'LIVE') bad.push(`store-claims-live:${n.id}`);
    for (const child of n.children)
      if (child.parentId !== n.id) bad.push(`bad-parent:${child.id}`);
  }
  if (EARNINGS_CATEGORIES.length !== 20) bad.push('canonical-not-20');
  // No numeric rating field may exist anywhere in the tree.
  const walk = (value: unknown, path: string): void => {
    if (!value || typeof value !== 'object') return;
    for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
      if (/score|rating|percent|confidence/i.test(key) && typeof v === 'number')
        bad.push(`numeric-rating:${path}.${key}`);
      walk(v, `${path}.${key}`);
    }
  };
  walk(nodes, 'sitemap');
  return bad;
}

/** STAR sitemap line — declared architecture and measured node
 *  counts only; no earnings, activity, or live data is claimed
 *  beyond the LIVE nodes' cited surfaces. */
export function starEarningsSitemapLine(): string {
  const c = earningsSitemapCensus();
  return `Earnings sitemap: ${c.topLevel} top-level lanes, ${c.total} nodes declared `
    + `(${c.byState.LIVE} LIVE surfaces, ${c.byState.STRUCTURED} STRUCTURED, `
    + `${c.byState.PLANNED} PLANNED, ${c.byState.NOT_CONNECTED} NOT_CONNECTED). `
    + 'Canonical 20 untouched; expansion lanes map additively or stay unmapped. '
    + 'Pins only from recorded locations, bots prepare only, execution DISABLED.';
}

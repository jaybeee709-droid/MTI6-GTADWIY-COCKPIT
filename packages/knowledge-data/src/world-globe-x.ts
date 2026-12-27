/**
 * World Globe X — Living World Engine shared contract
 * (Daniel, 2026-12-13; doctrine: docs/WORLD-GLOBE-X.md).
 *
 * Daniel's distinction: a places map shows where things are.
 * Globe X is a World Operating System — Understand / Monitor /
 * Operate / Earn / Research / Build / Track / Command — where
 * every place, bot, opportunity and relationship is viewable,
 * navigable and actionable from the Globe whenever practical.
 * "Globe 2.0" is superseded as a name by Globe X, the Living
 * World Engine. This module is DATA + TYPES ONLY: no React, no
 * React Native, no DOM, no fetch, no pins, no telemetry. Web and
 * Expo mobile/tablet consume the same registries; neither copies
 * them. Sibling UI tracks own Globe components — this contract
 * is the seam they consume without collision.
 *
 * Honesty law (never-fake-work rule):
 *  - A state of LIVE requires a connected, measured source handed
 *    in by a caller; nothing in these registries is LIVE by
 *    declaration. Absent a source a surface reads PLANNED /
 *    NOT_CONNECTED / UNKNOWN — UNKNOWN is never zero, absence is
 *    never green, and no single score summarises a place, layer
 *    or bot.
 *  - Simulation is always labelled SIMULATION and never prepares
 *    or signs anything. Financial execution is DISABLED: bots
 *    discover, research, rank, explain and PREPARE; Daniel
 *    approves and signs in his own wallet.
 *  - Canonical Tribe names only (TRIBE_PRINCIPALS); functional
 *    labels (Research, Risk, Yield…) are assignment roles, never
 *    bot names. STAR is he/him.
 *  - Counts are preserved as recorded elsewhere (e.g. Crypto
 *    World 58 screens, 51/58 reported live at b8130785); this
 *    contract invents no count and collapses none.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';

/** Honest surface state. LIVE is caller-measured only. */
export type GlobeXState =
  | 'LIVE'
  | 'RECORDED'
  | 'PLANNED'
  | 'NOT_CONNECTED'
  | 'SIMULATION'
  | 'UNKNOWN';

export const GLOBEX_EXECUTION_STATE = 'DISABLED' as const;
export const GLOBEX_NEVER_FAKE_WORK =
  'Never fake work: no fabricated bot activity, earnings, balances, trades, deliveries, pins, routes, camera feeds or telemetry. Unmeasured reads UNKNOWN / NO_DATA / NOT_CONNECTED — never zero.' as const;

// ------------------------------------------------- operating verbs
/** The World Operating System verbs (Daniel, 2026-12-13). */
export type GlobeXVerbId =
  | 'understand' | 'monitor' | 'operate' | 'earn'
  | 'research' | 'build' | 'track' | 'command';

export interface GlobeXVerb {
  id: GlobeXVerbId;
  label: string;
  question: string;
  state: GlobeXState;
  evidence: string;
}

export const GLOBEX_VERBS: GlobeXVerb[] = [
  { id: 'understand', label: 'Understand', question: 'What is here, and how does it connect?', state: 'PLANNED', evidence: 'Place intelligence + Relationship View over recorded records; UNKNOWN stays UNKNOWN.' },
  { id: 'monitor', label: 'Monitor', question: 'What changed, and is it confirmed?', state: 'PLANNED', evidence: 'Only connected providers report change; red only for CONFIRMED + ACTIVE alerts.' },
  { id: 'operate', label: 'Operate', question: 'What work is running, and who owns it?', state: 'PLANNED', evidence: 'Recorded assignments for STAR + the 12 Tribe; in-app workers stay NOT_CONNECTED until a runtime connects.' },
  { id: 'earn', label: 'Earn', question: 'Where can money be earned, honestly?', state: 'PLANNED', evidence: 'Recorded earning places only (D4 pin rules); no pin, total or APY without provenance.' },
  { id: 'research', label: 'Research', question: 'What should bots investigate next?', state: 'PLANNED', evidence: 'Governed bot research with origin labels; discovery is not verification.' },
  { id: 'build', label: 'Build', question: 'What is being built, and what is blocked?', state: 'PLANNED', evidence: 'Recorded build state only; a plan is never reported as shipped.' },
  { id: 'track', label: 'Track', question: 'Where is the thing I am following?', state: 'NOT_CONNECTED', evidence: 'Tracking only from connected providers; no provider, no position — never an invented pin.' },
  { id: 'command', label: 'Command', question: "What's here? Do this next.", state: 'PLANNED', evidence: 'Command Mode via STAR (he/him); commands prepare work, Daniel approves consequential steps.' },
];

// ---------------------------------------------------------- layers
export type GlobeXLayerId =
  | 'bot' | 'delivery' | 'real-estate' | 'earnings' | 'crypto'
  | 'infrastructure' | 'knowledge' | 'government' | 'security'
  | 'personal' | 'inside-buildings' | 'digital-twin';

export interface GlobeXLayer {
  id: GlobeXLayerId;
  label: string;
  icon: string;
  shows: string;
  /** Where the truth comes from when connected; never a claim it is. */
  source: string;
  state: GlobeXState;
  /** Crypto is sphere-only on the flat map (owner ruling D6). */
  flatMapPins: 'recorded-only' | 'never' | 'panel-only';
}

export const GLOBEX_LAYERS: GlobeXLayer[] = [
  { id: 'bot', label: 'Bot', icon: '🤖', shows: 'STAR + 12 canonical Tribe principals, assignments, workspaces, presence', source: 'Recorded assignments only; worker runtime NOT_CONNECTED in-app', state: 'PLANNED', flatMapPins: 'panel-only' },
  { id: 'delivery', label: 'Delivery', icon: '📦', shows: 'Packages, food and courier deliveries where they actually are', source: 'NOT_CONNECTED until a carrier/food provider connects — no fake pins', state: 'NOT_CONNECTED', flatMapPins: 'recorded-only' },
  { id: 'real-estate', label: 'Real Estate', icon: '🏠', shows: 'Properties, rentals and recorded real-estate opportunities', source: 'Recorded listings/opportunities with provenance only', state: 'PLANNED', flatMapPins: 'recorded-only' },
  { id: 'earnings', label: 'Earnings', icon: '💰', shows: 'Earning places where they reside (Earnings World on the world map)', source: 'D4 pin rules: place-bound, recorded-location-only, or never', state: 'PLANNED', flatMapPins: 'recorded-only' },
  { id: 'crypto', label: 'Crypto', icon: '₿', shows: 'Crypto Globe with its 58 gamified screens around the sphere', source: '58-screen registry; live legs labelled per screen, counts preserved', state: 'PLANNED', flatMapPins: 'never' },
  { id: 'infrastructure', label: 'Infrastructure', icon: '🛰️', shows: 'RPC federation, data-acquisition domains, VPS/server estate', source: 'Measured gateway reads only; panel-only, no invented node pins', state: 'PLANNED', flatMapPins: 'panel-only' },
  { id: 'knowledge', label: 'Knowledge', icon: '📚', shows: 'Encyclopedia and canonical knowledge anchored to places/entities', source: 'Canonical-60 backbone, expandable beneath; imported ≠ verified', state: 'PLANNED', flatMapPins: 'panel-only' },
  { id: 'government', label: 'Government', icon: '🏛️', shows: 'Capitals, jurisdictions, agencies and public services by place', source: 'Recorded/official sources with provenance; identity needs anchors', state: 'PLANNED', flatMapPins: 'recorded-only' },
  { id: 'security', label: 'Security', icon: '🛡️', shows: 'Alerts, Angel systems and confirmed threats by place', source: 'Red only when CONFIRMED + ACTIVE; unconfirmed never paints the map red', state: 'PLANNED', flatMapPins: 'recorded-only' },
  { id: 'personal', label: 'Personal', icon: '👤', shows: "Daniel's own places, accounts, missions and saved context", source: 'Owner-recorded only; secrets never shown, nothing inferred from private messages', state: 'PLANNED', flatMapPins: 'recorded-only' },
  { id: 'inside-buildings', label: 'Inside Buildings', icon: '🏢', shows: 'Interiors: floors, rooms, stores and workspaces inside a building', source: 'NOT_CONNECTED until a lawful interior source connects; no invented floor plans', state: 'NOT_CONNECTED', flatMapPins: 'recorded-only' },
  { id: 'digital-twin', label: 'Digital Twin', icon: '🌐', shows: 'The Living Digital Twin: every layer above composed over the real world', source: 'Composition of recorded/measured layers; reality class labelled per value', state: 'PLANNED', flatMapPins: 'panel-only' },
];

// ----------------------------------------------------------- modes
/** How Daniel inhabits the Globe. Distinct from operating verbs. */
export type GlobeXModeId =
  | 'mode-explore' | 'mode-command' | 'mode-relationship' | 'mode-live'
  | 'mode-free-roam' | 'mode-story' | 'mode-time-travel' | 'mode-cinematic';

export interface GlobeXMode {
  id: GlobeXModeId;
  label: string;
  purpose: string;
  state: GlobeXState;
  evidence: string;
}

export const GLOBEX_MODES: GlobeXMode[] = [
  { id: 'mode-explore', label: 'Explore', purpose: 'Walk the place with on-screen arrows; STAR guides; tap identifies the exact place incl. US state', state: 'PLANNED', evidence: 'Live cam / pics NOT_CONNECTED until providers connect.' },
  { id: 'mode-command', label: 'Command Mode', purpose: '"What\'s here?" — STAR answers from recorded state and prepares next actions', state: 'PLANNED', evidence: 'STAR is he/him; commands never execute finances or move money.' },
  { id: 'mode-relationship', label: 'Relationship View', purpose: 'See how a place, business, bot, asset and opportunity connect as a chain', state: 'PLANNED', evidence: 'Edges exist only from recorded relationships with provenance.' },
  { id: 'mode-live', label: 'Live', purpose: 'Connected providers stream real change onto the Globe', state: 'NOT_CONNECTED', evidence: 'LIVE only per connected, measured provider; otherwise NOT_CONNECTED, never simulated-as-live.' },
  { id: 'mode-free-roam', label: "Yahawah's World Free Roam", purpose: 'Roam the living world freely with companions, spawn points and checkpoints', state: 'SIMULATION', evidence: 'Gamified presentation over recorded state; labelled SIMULATION where invented for play.' },
  { id: 'mode-story', label: "Yahawah's World Story", purpose: 'Guided missions/chapters through the world, progress from real activity only', state: 'SIMULATION', evidence: 'No fake XP, rewards or progression; story beats never invent earnings.' },
  { id: 'mode-time-travel', label: 'Time Travel', purpose: 'Scrub recorded history of a place/layer backwards and forwards', state: 'PLANNED', evidence: 'Only recorded history replays; gaps read NO_DATA, forecasts read ESTIMATED.' },
  { id: 'mode-cinematic', label: 'Cinematic', purpose: 'Camera journeys: rotate, tilt to water level, circle the land', state: 'PLANNED', evidence: 'Presentation only; camera motion never implies live data.' },
];

/** Reality classes a Live-mode value may carry (mirrors Living World 2). */
export const GLOBEX_LIVE_CLASSES = [
  { id: 'verified-real', label: 'VERIFIED REAL', rule: 'Connected, measured data only' },
  { id: 'estimated', label: 'ESTIMATED', rule: 'Forecasts/ETAs, always labelled ESTIMATED' },
  { id: 'simulation', label: 'SIMULATION', rule: 'What-if / Free Roam / Story, always labelled SIMULATION' },
  { id: 'unknown', label: 'UNKNOWN', rule: 'No source yet — UNKNOWN / NO_DATA / NOT_CONNECTED, never zero' },
] as const;

// -------------------------------------------------------- selector
/** Deep-zoom place selector + transportation routes selector.
 *  Chosen mode stays as travel context on screen; route lines
 *  light up only when a routing provider connects. */
export type GlobeXSelectorGroup = 'place' | 'transport' | 'media';

export interface GlobeXSelectorEntry {
  id: string;
  group: GlobeXSelectorGroup;
  label: string;
  state: GlobeXState;
  note: string;
}

export const GLOBEX_SELECTOR: GlobeXSelectorEntry[] = [
  { id: 'sel-traffic', group: 'place', label: 'TRAFFIC', state: 'NOT_CONNECTED', note: 'Traffic provider not connected; no flow is drawn or claimed.' },
  { id: 'sel-business', group: 'place', label: 'BUSINESS', state: 'PLANNED', note: 'Recorded businesses/opportunities at this place only.' },
  { id: 'sel-city', group: 'place', label: 'CITY', state: 'PLANNED', note: 'City card names its capital context; zoom-to-capital is a command action.' },
  { id: 'sel-town', group: 'place', label: 'TOWN', state: 'PLANNED', note: 'Town-level place intelligence from recorded sources.' },
  { id: 'sel-driving', group: 'transport', label: 'Driving', state: 'NOT_CONNECTED', note: 'Routing NOT_CONNECTED; mode kept as travel context only.' },
  { id: 'sel-walking', group: 'transport', label: 'Walking', state: 'NOT_CONNECTED', note: 'Routing NOT_CONNECTED; no route line, no travel time claimed.' },
  { id: 'sel-boat-ferry', group: 'transport', label: 'Boat / Ferry', state: 'NOT_CONNECTED', note: 'Everywhere, islands included — when a provider connects.' },
  { id: 'sel-flight', group: 'transport', label: 'Flight', state: 'NOT_CONNECTED', note: 'Routing NOT_CONNECTED; no fare or schedule invented.' },
  { id: 'sel-rail', group: 'transport', label: 'Rail', state: 'NOT_CONNECTED', note: 'Routing NOT_CONNECTED until a rail/transit provider connects.' },
  { id: 'sel-transit', group: 'transport', label: 'Transit', state: 'NOT_CONNECTED', note: 'Transit stops only from a connected provider.' },
  { id: 'sel-drone', group: 'transport', label: 'Drone', state: 'NOT_CONNECTED', note: 'Vehicle morphing (car/boat/plane/drone) comes later; no device control.' },
  { id: 'sel-live-cam', group: 'media', label: 'LIVE CAM', state: 'NOT_CONNECTED', note: 'Honest NOT_CONNECTED until a lawful camera provider connects.' },
  { id: 'sel-pics', group: 'media', label: 'PICS', state: 'NOT_CONNECTED', note: 'Place pictures only from a connected, lawful source.' },
];

// ------------------------------------------------- command actions
export interface GlobeXCommandAction {
  id: string;
  label: string;
  verb: GlobeXVerbId;
  /** Consequential actions always stop at Daniel's approval. */
  requiresOwnerApproval: boolean;
  execution: typeof GLOBEX_EXECUTION_STATE | 'READ_ONLY' | 'PREPARE_ONLY';
  state: GlobeXState;
  note: string;
}

export const GLOBEX_COMMAND_ACTIONS: GlobeXCommandAction[] = [
  { id: 'cmd-whats-here', label: "What's here?", verb: 'understand', requiresOwnerApproval: false, execution: 'READ_ONLY', state: 'PLANNED', note: 'STAR summarises recorded state at the focus; UNKNOWN stays UNKNOWN.' },
  { id: 'cmd-zoom-to-capital', label: 'Zoom to capital', verb: 'understand', requiresOwnerApproval: false, execution: 'READ_ONLY', state: 'PLANNED', note: 'State card names the capital; camera moves, no data is invented.' },
  { id: 'cmd-show-relationships', label: 'Show relationships', verb: 'understand', requiresOwnerApproval: false, execution: 'READ_ONLY', state: 'PLANNED', note: 'Relationship View chain from recorded edges only.' },
  { id: 'cmd-open-inside', label: 'Go inside building', verb: 'understand', requiresOwnerApproval: false, execution: 'READ_ONLY', state: 'NOT_CONNECTED', note: 'Inside Buildings layer NOT_CONNECTED until an interior source connects.' },
  { id: 'cmd-assign-bot', label: 'Assign a bot', verb: 'operate', requiresOwnerApproval: true, execution: 'PREPARE_ONLY', state: 'PLANNED', note: 'Assignment role on a canonical Tribe principal; never a renamed role bot.' },
  { id: 'cmd-research-place', label: 'Research this place', verb: 'research', requiresOwnerApproval: true, execution: 'PREPARE_ONLY', state: 'PLANNED', note: 'Governed bot research, origin-labelled; discovery ≠ verification.' },
  { id: 'cmd-track', label: 'Track this', verb: 'track', requiresOwnerApproval: false, execution: 'READ_ONLY', state: 'NOT_CONNECTED', note: 'Tracking only from a connected provider; no fake position.' },
  { id: 'cmd-prepare-opportunity', label: 'Prepare opportunity', verb: 'earn', requiresOwnerApproval: true, execution: 'PREPARE_ONLY', state: 'PLANNED', note: 'Pipeline ends at PREPARED, never EXECUTED; Daniel signs in his own wallet.' },
  { id: 'cmd-build-status', label: 'Build status', verb: 'build', requiresOwnerApproval: false, execution: 'READ_ONLY', state: 'PLANNED', note: 'Recorded build state only; a plan is never reported as shipped, production stays owner-gated.' },
  { id: 'cmd-execute', label: 'Execute', verb: 'command', requiresOwnerApproval: true, execution: GLOBEX_EXECUTION_STATE, state: 'PLANNED', note: 'Financial execution is DISABLED until separately designed, secured and owner-approved.' },
];

// --------------------------------------------- relationship chains
/** Node kinds a Relationship View chain may contain. A chain is
 *  built only from recorded edges; kinds alone assert nothing. */
export const GLOBEX_RELATIONSHIP_KINDS = [
  { id: 'rel-place', label: 'Place', example: 'city / state / capital / neighbourhood' },
  { id: 'rel-building', label: 'Building', example: 'store, warehouse, office, home (recorded)' },
  { id: 'rel-business', label: 'Business', example: 'recorded business or earning place' },
  { id: 'rel-person', label: 'Person', example: 'Daniel or a recorded contact — never inferred' },
  { id: 'rel-bot', label: 'Bot', example: 'STAR or a canonical Tribe principal on assignment' },
  { id: 'rel-opportunity', label: 'Opportunity', example: 'recorded pipeline item, ends PREPARED' },
  { id: 'rel-asset', label: 'Asset', example: 'watch-wallet asset; NO_DATA without a recorded address' },
  { id: 'rel-delivery', label: 'Delivery', example: 'only from a connected carrier provider' },
  { id: 'rel-infrastructure', label: 'Infrastructure', example: 'RPC tier, server, data domain (panel-only)' },
  { id: 'rel-government', label: 'Government', example: 'jurisdiction / agency with provenance anchors' },
  { id: 'rel-knowledge', label: 'Knowledge', example: 'encyclopedia entity; imported ≠ verified' },
  { id: 'rel-mission', label: 'Mission', example: 'recorded mission/checkpoint from real activity' },
] as const;

export type GlobeXRelationshipKind = (typeof GLOBEX_RELATIONSHIP_KINDS)[number]['id'];

export interface GlobeXRelationshipEdge {
  fromKind: GlobeXRelationshipKind;
  toKind: GlobeXRelationshipKind;
  relation: string;
  /** Provenance is mandatory; an edge without it must not render. */
  provenance: string;
}

export function relationshipEdgeViolations(edge: GlobeXRelationshipEdge): string[] {
  const kinds = new Set<string>(GLOBEX_RELATIONSHIP_KINDS.map((k) => k.id));
  const v: string[] = [];
  if (!kinds.has(edge.fromKind)) v.push(`unknown-from-kind:${edge.fromKind}`);
  if (!kinds.has(edge.toKind)) v.push(`unknown-to-kind:${edge.toKind}`);
  if (!edge.provenance.trim()) v.push('edge-without-provenance');
  if (!edge.relation.trim()) v.push('edge-without-relation');
  return v;
}

// -------------------------------------------------------- GTADWIY
/** GTADWIY Free Roam / Story registries. Spawn/checkpoint
 *  entries are KINDS anchored to recorded places at runtime —
 *  they carry no coordinates and claim no real location. */
export interface GlobeXSpawnKind {
  id: string;
  label: string;
  anchor: string;
  state: GlobeXState;
}

export const GLOBEX_SPAWN_KINDS: GlobeXSpawnKind[] = [
  { id: 'spawn-home-globe', label: 'Home Globe', anchor: 'World Globe home surface', state: 'PLANNED' },
  { id: 'spawn-capital', label: 'Capital', anchor: 'Recorded state/national capital of the focus place', state: 'PLANNED' },
  { id: 'spawn-business', label: 'Business District', anchor: 'Recorded business/earning place only', state: 'PLANNED' },
  { id: 'spawn-checkpoint', label: 'Last Checkpoint', anchor: 'Last recorded checkpoint reached by real activity', state: 'PLANNED' },
  { id: 'spawn-companion', label: 'With Companion', anchor: 'Beside STAR or the assigned Tribe companion', state: 'PLANNED' },
];

export interface GlobeXCheckpointKind {
  id: string;
  label: string;
  earnedBy: string;
  state: GlobeXState;
}

export const GLOBEX_CHECKPOINT_KINDS: GlobeXCheckpointKind[] = [
  { id: 'checkpoint-explore', label: 'Explore', earnedBy: 'Really exploring a recorded place', state: 'PLANNED' },
  { id: 'checkpoint-research', label: 'Research', earnedBy: 'Completing a governed research task with provenance', state: 'PLANNED' },
  { id: 'checkpoint-mission', label: 'Mission', earnedBy: 'Completing a recorded mission step', state: 'PLANNED' },
  { id: 'checkpoint-story', label: 'Story', earnedBy: 'Finishing a Story chapter; progress from real activity only', state: 'PLANNED' },
  { id: 'checkpoint-mastery', label: 'Mastery', earnedBy: 'Demonstrated mastery on a Crypto/knowledge screen — no fake XP', state: 'PLANNED' },
];

/** Companions: STAR (he/him) above the 12 canonical Tribe
 *  principals. Identity permanent; companion duty is an
 *  assignment, never a rename. */
export interface GlobeXCompanion {
  id: string;
  displayName: string;
  pronouns: string;
  duty: string;
  state: GlobeXState;
}

export const GLOBEX_COMPANIONS: GlobeXCompanion[] = [
  { id: 'companion-star', displayName: 'STAR', pronouns: 'he/him', duty: 'Guide and orchestrator — he leads Command Mode and Explore', state: 'PLANNED' },
  ...TRIBE_PRINCIPALS.map((p) => ({
    id: `companion-${p.id}`,
    displayName: p.displayName,
    pronouns: 'he/him',
    duty: 'Tribe principal companion on assignment (role is assignment only)',
    state: 'PLANNED' as GlobeXState,
  })),
];

// ---------------------------------------------- World Engine tree
export type GlobeXEngineNodeId =
  | 'engine-real' | 'engine-digital-twin' | 'engine-crypto' | 'engine-bot'
  | 'engine-security' | 'engine-earnings' | 'engine-opportunity'
  | 'engine-real-estate' | 'engine-free-roam' | 'engine-story';

export interface GlobeXEngineNode {
  id: GlobeXEngineNodeId;
  label: string;
  parent: GlobeXEngineNodeId | null;
  layer: GlobeXLayerId | null;
  state: GlobeXState;
  note: string;
}

/** World Engine tree: Real world at the root; the Digital Twin
 *  mirrors it; domain engines hang off the twin; Free Roam and
 *  Story are gamified presentations over the same recorded
 *  state, labelled SIMULATION where invented for play. */
export const GLOBEX_ENGINE_TREE: GlobeXEngineNode[] = [
  { id: 'engine-real', label: 'Real World', parent: null, layer: null, state: 'UNKNOWN', note: 'The world itself; MTI6 knows only what recorded/connected sources say.' },
  { id: 'engine-digital-twin', label: 'Digital Twin', parent: 'engine-real', layer: 'digital-twin', state: 'PLANNED', note: 'Living Digital Twin composition of all Globe X layers.' },
  { id: 'engine-crypto', label: 'Crypto Engine', parent: 'engine-digital-twin', layer: 'crypto', state: 'PLANNED', note: 'Crypto Globe, 58 screens; sphere-only on the flat map (D6).' },
  { id: 'engine-bot', label: 'Bot Engine', parent: 'engine-digital-twin', layer: 'bot', state: 'PLANNED', note: 'STAR + 12 Tribe; recorded assignments, honest runtime states.' },
  { id: 'engine-security', label: 'Security Engine', parent: 'engine-digital-twin', layer: 'security', state: 'PLANNED', note: 'Angel systems; red only CONFIRMED + ACTIVE.' },
  { id: 'engine-earnings', label: 'Earnings Engine', parent: 'engine-digital-twin', layer: 'earnings', state: 'PLANNED', note: 'Earning places where they reside; D4 pin rules.' },
  { id: 'engine-opportunity', label: 'Opportunity Engine', parent: 'engine-digital-twin', layer: 'earnings', state: 'PLANNED', note: 'Pipeline DISCOVERED → PREPARED, never EXECUTED.' },
  { id: 'engine-real-estate', label: 'Real Estate Engine', parent: 'engine-digital-twin', layer: 'real-estate', state: 'PLANNED', note: 'Recorded properties/opportunities with provenance.' },
  { id: 'engine-free-roam', label: 'Free Roam Engine', parent: 'engine-digital-twin', layer: null, state: 'SIMULATION', note: "Yahawah's World Free Roam presentation; labelled SIMULATION." },
  { id: 'engine-story', label: 'Story Engine', parent: 'engine-digital-twin', layer: null, state: 'SIMULATION', note: "Yahawah's World Story chapters; progress from real activity only." },
];

// ------------------------------------------------------- integrity
/** Contract integrity: unique ids across every registry, honest
 *  states, selector/verb/layer completeness, canonical companions,
 *  execution DISABLED. Used by scripts/world-globe-x-test.mjs
 *  logic checks and available to sibling UI tracks. */
export function globeXViolations(): string[] {
  const v: string[] = [];
  const registries: [string, readonly { id: string }[]][] = [
    ['verbs', GLOBEX_VERBS],
    ['layers', GLOBEX_LAYERS],
    ['modes', GLOBEX_MODES],
    ['selector', GLOBEX_SELECTOR],
    ['command-actions', GLOBEX_COMMAND_ACTIONS],
    ['relationship-kinds', GLOBEX_RELATIONSHIP_KINDS],
    ['spawn-kinds', GLOBEX_SPAWN_KINDS],
    ['checkpoint-kinds', GLOBEX_CHECKPOINT_KINDS],
    ['companions', GLOBEX_COMPANIONS],
    ['engine-tree', GLOBEX_ENGINE_TREE],
    ['live-classes', GLOBEX_LIVE_CLASSES],
  ];
  const seen = new Map<string, string>();
  for (const [name, rows] of registries) {
    for (const row of rows) {
      if (seen.has(row.id)) v.push(`duplicate-id:${row.id} in ${seen.get(row.id)} and ${name}`);
      seen.set(row.id, name);
    }
  }
  const honest: GlobeXState[] = ['LIVE', 'RECORDED', 'PLANNED', 'NOT_CONNECTED', 'SIMULATION', 'UNKNOWN'];
  for (const row of [...GLOBEX_VERBS, ...GLOBEX_LAYERS, ...GLOBEX_MODES, ...GLOBEX_SELECTOR, ...GLOBEX_COMMAND_ACTIONS, ...GLOBEX_ENGINE_TREE]) {
    if (!honest.includes(row.state)) v.push(`dishonest-state:${row.id}`);
    // Nothing declares itself LIVE: live is caller-measured only.
    if (row.state === 'LIVE') v.push(`self-declared-live:${row.id}`);
  }
  if (GLOBEX_VERBS.length !== 8) v.push(`verbs:${GLOBEX_VERBS.length}!=8`);
  if (GLOBEX_LAYERS.length !== 12) v.push(`layers:${GLOBEX_LAYERS.length}!=12`);
  if (GLOBEX_ENGINE_TREE.length !== 10) v.push(`engine-tree:${GLOBEX_ENGINE_TREE.length}!=10`);
  for (const label of ['TRAFFIC', 'BUSINESS', 'CITY', 'TOWN', 'Driving', 'Walking', 'Boat / Ferry', 'Flight', 'Rail', 'Transit', 'Drone', 'LIVE CAM', 'PICS']) {
    if (!GLOBEX_SELECTOR.some((s) => s.label === label)) v.push(`selector-missing:${label}`);
  }
  const crypto = GLOBEX_LAYERS.find((l) => l.id === 'crypto');
  if (crypto?.flatMapPins !== 'never') v.push('crypto-flat-map-pins-not-never');
  const exec = GLOBEX_COMMAND_ACTIONS.find((a) => a.id === 'cmd-execute');
  if (exec?.execution !== 'DISABLED') v.push('execution-not-disabled');
  for (const a of GLOBEX_COMMAND_ACTIONS) {
    if (a.execution !== 'READ_ONLY' && !a.requiresOwnerApproval) v.push(`unapproved-action:${a.id}`);
  }
  const names = GLOBEX_COMPANIONS.map((c) => c.displayName);
  const canonical = ['STAR', ...TRIBE_PRINCIPALS.map((p) => p.displayName)];
  if (JSON.stringify(names) !== JSON.stringify(canonical)) v.push('companions-not-canonical');
  const star = GLOBEX_COMPANIONS[0];
  if (star?.pronouns !== 'he/him') v.push('star-pronouns');
  const nodeIds = new Set(GLOBEX_ENGINE_TREE.map((n) => n.id));
  for (const n of GLOBEX_ENGINE_TREE) {
    if (n.parent !== null && !nodeIds.has(n.parent)) v.push(`engine-orphan:${n.id}`);
  }
  return v;
}

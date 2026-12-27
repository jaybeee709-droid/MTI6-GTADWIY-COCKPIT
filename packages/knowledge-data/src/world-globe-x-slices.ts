/**
 * World Globe X slices — Layers / Command+Relationship+Live /
 * GTADWIY Free Roam+Story (Daniel, 2026-12-13; track C).
 *
 * Pure data + logic consuming the shared contract in
 * world-globe-x.ts. No React, no DOM, no fetch, no pins, no
 * telemetry. Web and Expo mobile/tablet render the same rows.
 *
 * Honesty law: nothing here is LIVE by declaration; a layer with
 * no connected provider reads PLANNED / NOT_CONNECTED with an
 * UNKNOWN recorded count (never zero); crypto never pins the
 * flat map (D6 sphere-only); Earnings pins follow D4; GTADWIY
 * vehicles/city systems are SIMULATION-labelled fiction;
 * execution is DISABLED and consequential command actions stop
 * at Daniel's approval. Canonical Tribe names only; STAR he/him.
 */
import {
  GLOBEX_COMMAND_ACTIONS, GLOBEX_COMPANIONS, GLOBEX_LAYERS,
  GLOBEX_LIVE_CLASSES, GLOBEX_MODES, GLOBEX_SELECTOR,
  relationshipEdgeViolations,
  type GlobeXLayerId, type GlobeXRelationshipEdge, type GlobeXState, type GlobeXVerbId,
} from './world-globe-x';
import { TRIBE_PRINCIPALS } from './worlds-data';

// ---------------------------------------------------- main selector
/** Daniel's main selector. `world` is the cockpit world id the
 *  entry opens, or null when it stays on the Globe (GTADWIY is a
 *  Globe mode, not a separate world). */
export interface GlobeXMainSelectorEntry {
  id: string; label: string; world: string | null; state: GlobeXState; note: string;
}
export const GLOBEX_MAIN_SELECTOR: GlobeXMainSelectorEntry[] = [
  { id: 'main-world-globe', label: 'World Globe', world: 'globe', state: 'PLANNED', note: 'Home surface — the Living World Engine itself.' },
  { id: 'main-crypto', label: 'Crypto', world: 'crypto', state: 'PLANNED', note: 'Crypto Globe, 58 screens around the sphere; never flat-map pins (D6).' },
  { id: 'main-earnings', label: 'Earnings', world: 'earnings', state: 'PLANNED', note: 'Earning places where they reside; D4 pin rules.' },
  { id: 'main-bots', label: 'Bots', world: 'bots', state: 'PLANNED', note: 'STAR + 12 canonical Tribe principals; recorded assignments only.' },
  { id: 'main-encyclopedia', label: 'Encyclopedia', world: 'encyclopedia', state: 'PLANNED', note: 'Canonical-60 backbone, expandable beneath; imported ≠ verified.' },
  { id: 'main-accounts', label: 'Accounts', world: 'accounts-finance', state: 'PLANNED', note: 'Owner accounts; secrets never shown, balances UNKNOWN without a source.' },
  { id: 'main-operations', label: 'Operations', world: 'operations', state: 'PLANNED', note: 'Recorded operations state; execution DISABLED.' },
  { id: 'main-gtadwiy', label: "Yahawah's World", world: null, state: 'SIMULATION', note: 'Free Roam / Story on the Globe — labelled SIMULATION, fictional only.' },
];

// ------------------------------------------------------- slice 1: layers
export type GlobeXLayerToggles = Record<GlobeXLayerId, boolean>;
export function defaultLayerToggles(): GlobeXLayerToggles {
  return Object.fromEntries(GLOBEX_LAYERS.map((l) => [l.id, l.id === 'bot' || l.id === 'digital-twin'])) as GlobeXLayerToggles;
}
export function toggleGlobeXLayer(t: GlobeXLayerToggles, id: GlobeXLayerId): GlobeXLayerToggles {
  return { ...t, [id]: !t[id] };
}

/** Recorded assignment handed in by the caller (principal-assignments
 *  store). Absent record = UNASSIGNED / UNKNOWN, never invented. */
export interface GlobeXRecordedAssignment { role: string | null; task: string | null }
export interface GlobeXBotRow {
  id: string; displayName: string; pronouns: string;
  assignment: string; state: GlobeXState; workspace: string;
}
export function botLayerRows(
  assignments: Record<string, GlobeXRecordedAssignment>,
): GlobeXBotRow[] {
  const star: GlobeXBotRow = {
    id: 'star', displayName: 'STAR', pronouns: 'he/him',
    assignment: 'Guide + orchestrator — he supervises the 12 Tribe principals',
    state: 'RECORDED', workspace: 'Command Mode / Explore guide workspace',
  };
  const tribe = TRIBE_PRINCIPALS.map((p) => {
    const a = assignments[p.id];
    const recorded = Boolean(a && (a.role || a.task));
    return {
      id: p.id, displayName: p.displayName, pronouns: 'he/him',
      assignment: recorded
        ? [a!.role, a!.task].filter(Boolean).join(' — ')
        : 'UNASSIGNED — no recorded assignment in hand (UNKNOWN, never zero activity claimed)',
      state: (recorded ? 'RECORDED' : 'UNKNOWN') as GlobeXState,
      workspace: `${p.displayName} workspace — recorded assignment + presence only, worker runtime NOT_CONNECTED in-app`,
    };
  });
  return [star, ...tribe];
}

export interface GlobeXLayerRow {
  id: GlobeXLayerId; label: string; icon: string; on: boolean;
  state: GlobeXState; flatMapPins: string;
  /** Recorded item count, or null = UNKNOWN (never zero). */
  recordedCount: number | null;
  emptyLine: string;
}
const LAYER_EMPTY: Record<GlobeXLayerId, string> = {
  bot: 'STAR + 12 Tribe below — tap a bot to show his workspace.',
  delivery: 'NOT_CONNECTED — no carrier/food provider; no fake pins, packages or ETAs.',
  'real-estate': 'No recorded property in hand — UNKNOWN; no invented listings or prices.',
  earnings: 'Recorded earning places only (D4: place-bound / recorded-location / never).',
  crypto: 'Sphere-only (D6) — opens the Crypto Globe; zero crypto pins on the flat map, ever.',
  infrastructure: 'Panel-only — measured gateway reads only; no invented node pins.',
  knowledge: 'Canonical-60 backbone; imported records stay UNVERIFIED until evidence promotes them.',
  government: 'Recorded/official sources with provenance anchors only.',
  security: 'Red only when CONFIRMED + ACTIVE; unconfirmed never paints the map red.',
  personal: "Daniel's recorded places only; nothing inferred from private messages, secrets never shown.",
  'inside-buildings': 'NOT_CONNECTED — no lawful interior source; no invented floor plans.',
  'digital-twin': 'Composition of the layers above; reality class labelled per value.',
};
export function layerRows(
  toggles: GlobeXLayerToggles,
  assignments: Record<string, GlobeXRecordedAssignment>,
): GlobeXLayerRow[] {
  return GLOBEX_LAYERS.map((l) => ({
    id: l.id, label: l.label, icon: l.icon, on: Boolean(toggles[l.id]),
    state: l.state, flatMapPins: l.flatMapPins,
    recordedCount: l.id === 'bot' ? botLayerRows(assignments).length : null,
    emptyLine: LAYER_EMPTY[l.id],
  }));
}

/** Earnings D4 pin rules (owner ruling 2026-11-23), stated once
 *  here so every surface renders the same law. */
export const GLOBEX_EARNINGS_PIN_RULES = [
  'Place-bound (Gig Economy, Local Money-Making, Rental Opportunities): pin only at the recorded place.',
  'Recorded-location only (Freelance, Side Hustles, Commerce, Content Creation, AI Service Opportunities): pin only from a specific recorded opportunity location.',
  'The other 12 Earnings categories NEVER carry a location pin.',
] as const;

// ------------------------------------------- slice 2: command / relationships
/** Live modes (Daniel): how the Globe presents. Each value shown
 *  in any mode still carries its reality class; Live itself is
 *  NOT_CONNECTED until a measured provider connects. */
export interface GlobeXLiveMode { id: string; label: string; state: GlobeXState; note: string }
export const GLOBEX_LIVE_MODES: GlobeXLiveMode[] = [
  { id: 'live-standard', label: 'Standard', state: 'PLANNED', note: 'Recorded place/layer state; UNKNOWN where unrecorded.' },
  { id: 'live-intelligence', label: 'Intelligence', state: 'PLANNED', note: 'Recorded relationships + provenance; no single score.' },
  { id: 'live-digital-twin', label: 'Digital Twin', state: 'PLANNED', note: 'All 12 layers composed; reality class labelled per value.' },
  { id: 'live-live', label: 'Live', state: 'NOT_CONNECTED', note: 'Only connected, measured providers stream; never simulated-as-live.' },
  { id: 'live-command', label: 'Command', state: 'PLANNED', note: 'STAR (he/him) prepares; Daniel approves consequential steps; Execute DISABLED.' },
  { id: 'live-mission', label: 'Mission', state: 'PLANNED', note: 'Recorded missions/checkpoints from real activity only; no fake XP.' },
];

/** Command verbs Daniel named that extend the contract registry:
 *  assign/track/research live in GLOBEX_COMMAND_ACTIONS; these
 *  four complete assign/track/monitor/research/investigate/
 *  save/alert. Recorded assignments only; consequential verbs
 *  stop at owner approval; nothing here executes or sends. */
export interface GlobeXSliceCommand {
  id: string; label: string; verb: GlobeXVerbId; execution: 'READ_ONLY' | 'PREPARE_ONLY';
  requiresOwnerApproval: boolean; state: GlobeXState; note: string;
}
export const GLOBEX_SLICE_COMMANDS: GlobeXSliceCommand[] = [
  { id: 'cmd-monitor', verb: 'monitor', label: 'Monitor', execution: 'READ_ONLY', requiresOwnerApproval: false, state: 'PLANNED', note: 'Watches recorded state only; change is reported only from a connected provider, red only CONFIRMED + ACTIVE.' },
  { id: 'cmd-investigate', verb: 'research', label: 'Investigate', execution: 'PREPARE_ONLY', requiresOwnerApproval: true, state: 'PLANNED', note: 'Governed bot investigation prepared for Daniel; discovery is not verification, lawful sources only.' },
  { id: 'cmd-save', verb: 'build', label: 'Save', execution: 'READ_ONLY', requiresOwnerApproval: false, state: 'PLANNED', note: 'Saves this session record on this device only (SESSION_RECORDED); no server save claimed, no secret stored.' },
  { id: 'cmd-alert', verb: 'command', label: 'Alert me', execution: 'PREPARE_ONLY', requiresOwnerApproval: true, state: 'PLANNED', note: 'Alert rule prepared for Daniel approval; fires only on CONFIRMED recorded change, never on simulation.' },
];
export const GLOBEX_COMMAND_VERBS = [
  'assign', 'track', 'monitor', 'research', 'investigate', 'save', 'alert',
] as const;
export interface GlobeXCommandOutcome {
  actionId: string; lines: string[];
  outcome: 'READ_ONLY' | 'AWAITING_OWNER_APPROVAL' | 'DISABLED' | 'NOT_CONNECTED' | 'UNKNOWN_ACTION';
}
/** Command dispatch never executes: read-only answers from recorded
 *  state, prepare-only stops at Daniel's approval, Execute refuses. */
export function dispatchGlobeXCommand(
  actionId: string,
  ctx: { focusLabel?: string | null; assignments?: Record<string, GlobeXRecordedAssignment> } = {},
): GlobeXCommandOutcome {
  const slice = GLOBEX_SLICE_COMMANDS.find((a) => a.id === actionId);
  if (slice) {
    if (slice.execution === 'PREPARE_ONLY') {
      return { actionId, outcome: 'AWAITING_OWNER_APPROVAL', lines: [`${slice.label}: prepared for Daniel's approval — ${slice.note} Nothing runs until he approves.`] };
    }
    const focus = ctx.focusLabel?.trim() ? ctx.focusLabel : 'UNKNOWN focus (no place selected)';
    return { actionId, outcome: 'READ_ONLY', lines: [`${slice.label} at ${focus}.`, slice.note] };
  }
  const action = GLOBEX_COMMAND_ACTIONS.find((a) => a.id === actionId);
  if (!action) return { actionId, outcome: 'UNKNOWN_ACTION', lines: ['Unknown command — nothing run.'] };
  if (action.execution === 'DISABLED') {
    return { actionId, outcome: 'DISABLED', lines: ['Execute is DISABLED. Bots prepare; Daniel approves and signs in his own wallet. Nothing was sent, signed or moved.'] };
  }
  if (action.state === 'NOT_CONNECTED') {
    return { actionId, outcome: 'NOT_CONNECTED', lines: [`${action.label}: NOT_CONNECTED — ${action.note}`] };
  }
  if (action.execution === 'PREPARE_ONLY') {
    return { actionId, outcome: 'AWAITING_OWNER_APPROVAL', lines: [`${action.label}: prepared for Daniel's approval — ${action.note} Nothing runs until he approves.`] };
  }
  const focus = ctx.focusLabel?.trim() ? ctx.focusLabel : 'UNKNOWN focus (no place selected)';
  const assigned = ctx.assignments
    ? Object.values(ctx.assignments).filter((a) => a.role || a.task).length : null;
  return {
    actionId, outcome: 'READ_ONLY',
    lines: [
      `${action.label} at ${focus}.`,
      action.note,
      assigned === null
        ? 'Recorded bot assignments: UNKNOWN (not read this session — never zero).'
        : `Recorded bot assignments in hand: ${assigned} of 12 Tribe principals (STAR supervises).`,
    ],
  };
}

/** Reality classes for Live mode values (VERIFIED/ESTIMATED/
 *  SIMULATION/UNKNOWN) — a value without a connected measured
 *  source is UNKNOWN, never dressed as live. */
export const GLOBEX_REALITY_CLASSES = GLOBEX_LIVE_CLASSES;
export function realityClassFor(input: { measured?: boolean; estimated?: boolean; simulation?: boolean }): string {
  if (input.simulation) return 'SIMULATION';
  if (input.measured) return 'VERIFIED REAL';
  if (input.estimated) return 'ESTIMATED';
  return 'UNKNOWN';
}

export interface GlobeXChainStep {
  step: string; label: string; state: GlobeXState;
  reality: string; provenance: string;
}
/** Relationship chain template, e.g. Ethereum → protocols / assets /
 *  RPCs / validators / wallets / opportunities. A step renders a
 *  recorded value only when a provenance-bearing recorded edge is
 *  handed in for it; otherwise UNKNOWN. Edges without provenance
 *  are refused (relationshipEdgeViolations). */
export const GLOBEX_ETHEREUM_CHAIN_STEPS = [
  'protocols', 'assets', 'rpcs', 'validators', 'wallets', 'opportunities',
] as const;
export function relationshipChain(
  rootLabel: string | null,
  recorded: Partial<Record<string, { label: string; edge: GlobeXRelationshipEdge }>> = {},
  rootProvenance?: string,
): GlobeXChainStep[] {
  const label = rootLabel?.trim() ? rootLabel.trim() : null;
  const root: GlobeXChainStep = label && rootProvenance?.trim()
    ? { step: 'root', label, state: 'RECORDED', reality: 'UNKNOWN', provenance: rootProvenance }
    : { step: 'root', label: label ?? 'UNKNOWN focus — no place/entity selected',
        state: 'UNKNOWN', reality: 'UNKNOWN',
        provenance: 'No provenance-bearing recorded root in hand — root not claimed RECORDED.' };
  const steps = GLOBEX_ETHEREUM_CHAIN_STEPS.map((step) => {
    const rec = recorded[step];
    if (rec && relationshipEdgeViolations(rec.edge).length === 0) {
      return { step, label: rec.label, state: 'RECORDED' as GlobeXState, reality: 'UNKNOWN', provenance: rec.edge.provenance };
    }
    return {
      step, label: `${step}: UNKNOWN — no recorded, provenance-bearing edge in hand`,
      state: 'UNKNOWN' as GlobeXState, reality: 'UNKNOWN',
      provenance: 'None in hand — edge not drawn, count never zero-filled.',
    };
  });
  return [root, ...steps];
}

// ------------------------------------------------------- slice 3: GTADWIY
export interface GlobeXVehicle { id: string; label: string; state: GlobeXState; note: string }
export const GLOBEX_VEHICLES: GlobeXVehicle[] = [
  'car', 'motorcycle', 'helicopter', 'bicycle', 'boat', 'jet', 'horse',
].map((v) => ({
  id: `vehicle-${v}`, label: v[0].toUpperCase() + v.slice(1), state: 'SIMULATION' as GlobeXState,
  note: 'Spawnable in Free Roam — SIMULATION only, fictional; controls no real vehicle or device.',
}));
/** Travel modes = the contract transport selector (routing
 *  NOT_CONNECTED; mode kept as travel context). */
export const GLOBEX_TRAVEL_MODES = GLOBEX_SELECTOR.filter((s) => s.group === 'transport');

/** GTADWIY travel verbs (Daniel): drive / ride / walk / fly /
 *  sail in Free Roam + Story. SIMULATION presentation only —
 *  distinct from the transport-routes selector above, whose real
 *  routing stays NOT_CONNECTED. */
export interface GlobeXTravelVerb { id: string; label: string; vehicles: string; state: GlobeXState; note: string }
export const GLOBEX_TRAVEL_VERBS: GlobeXTravelVerb[] = [
  { id: 'travel-drive', label: 'Drive', vehicles: 'Car', state: 'SIMULATION', note: 'Fictional driving in Free Roam; controls no real vehicle.' },
  { id: 'travel-ride', label: 'Ride', vehicles: 'Motorcycle / Bicycle / Horse', state: 'SIMULATION', note: 'Fictional riding; no real animal or vehicle is touched.' },
  { id: 'travel-walk', label: 'Walk', vehicles: 'On foot', state: 'SIMULATION', note: 'Explore arrows with STAR (he/him) as guide.' },
  { id: 'travel-fly', label: 'Fly', vehicles: 'Helicopter / Jet', state: 'SIMULATION', note: 'Fictional flight; no real aircraft, airspace or device control.' },
  { id: 'travel-sail', label: 'Sail', vehicles: 'Boat', state: 'SIMULATION', note: 'Fictional sailing, islands included; no real vessel or route claimed.' },
];

/** GTADWIY guardrails: fictional archetypes only. */
export const GLOBEX_GTADWIY_GUARDRAILS = [
  'SIMULATION-labelled fiction over recorded state — never fake live data, earnings or telemetry.',
  'Fictional archetypes only: living real individuals are never targets, characters or tracked persons.',
  'No real vehicle, device, address, emergency service or law-enforcement contact is touched.',
  'Progress/XP from real recorded activity only; simulation never prepares, signs or moves money.',
] as const;

export interface GlobeXCheckpointPlace { id: string; label: string; state: GlobeXState; note: string }
export const GLOBEX_CHECKPOINT_PLACES: GlobeXCheckpointPlace[] = [
  { id: 'place-apartment', label: 'Apartment', state: 'SIMULATION', note: 'Fictional home base in Free Roam; not a real address.' },
  { id: 'place-warehouse', label: 'Warehouse', state: 'SIMULATION', note: 'Fictional storage/operations base; holds no real inventory.' },
  { id: 'place-mission-center', label: 'Mission Center', state: 'SIMULATION', note: 'Story missions start here; progress from real activity only.' },
  { id: 'place-crypto-district', label: 'Crypto District', state: 'SIMULATION', note: 'Fictional district fronting the Crypto Globe; no flat-map crypto pins (D6).' },
  { id: 'place-safe-house', label: 'Safe House', state: 'SIMULATION', note: 'Fictional checkpoint/save point; session state only.' },
];

export interface GlobeXCitySystem { id: string; label: string; state: GlobeXState; note: string }
export const GLOBEX_CITY_SYSTEMS: GlobeXCitySystem[] = [
  { id: 'city-traffic', label: 'Traffic', state: 'SIMULATION', note: 'Simulated flow for play; real traffic provider NOT_CONNECTED.' },
  { id: 'city-pedestrians', label: 'Pedestrians', state: 'SIMULATION', note: 'Fictional crowd presentation; tracks no real person.' },
  { id: 'city-cops', label: 'Police', state: 'SIMULATION', note: 'Fictional only — no real law-enforcement data or contact.' },
  { id: 'city-ems', label: 'EMS', state: 'SIMULATION', note: 'Fictional only — no real emergency data; never a substitute for 911.' },
  { id: 'city-fire', label: 'Fire', state: 'SIMULATION', note: 'Fictional only — no real incident data.' },
  { id: 'city-enterable', label: 'Enterable buildings', state: 'PLANNED', note: 'Interiors PLANNED / Inside Buildings NOT_CONNECTED; no invented floor plans.' },
  { id: 'city-story', label: 'Story chapters', state: 'PLANNED', note: 'Guided chapters; XP/progress from real recorded activity only, no fake rewards.' },
];

export interface GlobeXSession {
  mode: 'mode-free-roam' | 'mode-story';
  vehicleId: string | null;
  companionId: string;
  checkpointPlaceId: string | null;
  travelModeId: string | null;
  /** GTADWIY travel verb (SIMULATION) — distinct from the
   *  transport-routes selector travelModeId (routing NOT_CONNECTED).
   *  They previously shared one field, so picking one erased the other. */
  travelVerbId: string | null;
  /** Session saves are labelled honestly: this browser/device
   *  session record, not a server save. */
  persistence: 'SESSION_RECORDED';
}
export const GLOBEX_SESSION_KEY = 'mti6_globex_session_v1';
export function defaultGlobeXSession(): GlobeXSession {
  return {
    mode: 'mode-free-roam', vehicleId: null, companionId: 'companion-star',
    checkpointPlaceId: null, travelModeId: null, travelVerbId: null, persistence: 'SESSION_RECORDED',
  };
}
export function validateGlobeXSession(raw: unknown): GlobeXSession {
  const d = defaultGlobeXSession();
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Partial<GlobeXSession>;
  const pick = (v: unknown, ids: string[], fallback: string | null) =>
    typeof v === 'string' && ids.includes(v) ? v : fallback;
  return {
    mode: r.mode === 'mode-story' ? 'mode-story' : 'mode-free-roam',
    vehicleId: pick(r.vehicleId, GLOBEX_VEHICLES.map((v) => v.id), null),
    companionId: pick(r.companionId, GLOBEX_COMPANIONS.map((c) => c.id), 'companion-star')!,
    checkpointPlaceId: pick(r.checkpointPlaceId, GLOBEX_CHECKPOINT_PLACES.map((p) => p.id), null),
    // Legacy sessions stored travel verbs in travelModeId: migrate.
    travelModeId: pick(r.travelModeId, GLOBEX_TRAVEL_MODES.map((t) => t.id), null),
    travelVerbId: pick(r.travelVerbId ?? r.travelModeId,
      GLOBEX_TRAVEL_VERBS.map((t) => t.id), null),
    persistence: 'SESSION_RECORDED',
  };
}
export function gtadwiyModeLines(session: GlobeXSession): string[] {
  const mode = GLOBEX_MODES.find((m) => m.id === session.mode);
  const vehicle = GLOBEX_VEHICLES.find((v) => v.id === session.vehicleId);
  const companion = GLOBEX_COMPANIONS.find((c) => c.id === session.companionId);
  const place = GLOBEX_CHECKPOINT_PLACES.find((p) => p.id === session.checkpointPlaceId);
  return [
    `${mode?.label ?? session.mode} — SIMULATION, fictional only. ${mode?.evidence ?? ''}`,
    vehicle ? `Vehicle: ${vehicle.label} (SIMULATION spawn).` : 'Vehicle: none spawned (on foot).',
    `Companion: ${companion?.displayName ?? 'STAR'} (${companion?.pronouns ?? 'he/him'}) — assignment duty, identity permanent.`,
    place ? `Checkpoint: ${place.label} (session-recorded save point).` : 'Checkpoint: none reached this session — UNKNOWN, not zero progress claimed.',
    (() => { const v = GLOBEX_TRAVEL_VERBS.find((t) => t.id === session.travelVerbId);
      const m = GLOBEX_TRAVEL_MODES.find((t) => t.id === session.travelModeId);
      return `Travel verb: ${v ? `${v.label} (SIMULATION)` : 'none selected'} · `
        + `Transport context: ${m ? `${m.label} (routing NOT_CONNECTED)` : 'none selected'}.`; })(),
    'Persistence: SESSION_RECORDED on this device only — no server save claimed.',
  ];
}

// ------------------------------------------------------------ integrity
export function globeXSlicesViolations(): string[] {
  const v: string[] = [];
  if (GLOBEX_MAIN_SELECTOR.map((e) => e.label).join(',') !==
    "World Globe,Crypto,Earnings,Bots,Encyclopedia,Accounts,Operations,Yahawah's World") v.push('main-selector');
  if (GLOBEX_VEHICLES.length !== 7 || GLOBEX_VEHICLES.some((x) => x.state !== 'SIMULATION')) v.push('vehicles');
  if (GLOBEX_CHECKPOINT_PLACES.length !== 5) v.push('checkpoint-places');
  if (GLOBEX_CITY_SYSTEMS.some((s) => s.state === 'LIVE')) v.push('city-live');
  const rows = layerRows(defaultLayerToggles(), {});
  if (rows.length !== 12) v.push('layer-rows');
  if (rows.some((r) => r.state === 'LIVE')) v.push('layer-live');
  if (rows.find((r) => r.id === 'crypto')?.flatMapPins !== 'never') v.push('crypto-pins');
  if (rows.filter((r) => r.id !== 'bot').some((r) => r.recordedCount !== null)) v.push('count-not-unknown');
  const bots = botLayerRows({});
  if (bots.length !== 13 || bots[0].displayName !== 'STAR' || bots[0].pronouns !== 'he/him') v.push('bot-rows');
  if (bots.slice(1).map((b) => b.displayName).join(',') !==
    TRIBE_PRINCIPALS.map((p) => p.displayName).join(',')) v.push('bot-canonical');
  if (dispatchGlobeXCommand('cmd-execute').outcome !== 'DISABLED') v.push('execute');
  if (dispatchGlobeXCommand('cmd-prepare-opportunity').outcome !== 'AWAITING_OWNER_APPROVAL') v.push('prepare');
  const chain = relationshipChain('Ethereum');
  if (chain.length !== 7 || chain.slice(1).some((s) => s.state !== 'UNKNOWN')) v.push('chain-unknown');
  if (chain[0].state !== 'UNKNOWN') v.push('chain-root-unprovenanced-recorded');
  if (relationshipChain(null)[0].state !== 'UNKNOWN') v.push('chain-root-null');
  const migrated = validateGlobeXSession({ travelModeId: 'travel-sail' });
  if (migrated.travelVerbId !== 'travel-sail' || migrated.travelModeId !== null) v.push('travel-migration');
  const forged = relationshipChain('Ethereum', {
    assets: { label: 'ETH', edge: { fromKind: 'rel-knowledge', toKind: 'rel-asset', relation: 'native', provenance: '' } },
  });
  if (forged.find((s) => s.step === 'assets')?.state !== 'UNKNOWN') v.push('chain-provenance-gate');
  if (validateGlobeXSession({ companionId: 'companion-nobody', vehicleId: 'vehicle-tank' }).companionId !== 'companion-star') v.push('session-validate');
  if (GLOBEX_LIVE_MODES.map((m) => m.label).join(',') !==
    'Standard,Intelligence,Digital Twin,Live,Command,Mission') v.push('live-modes');
  if (GLOBEX_LIVE_MODES.some((m) => m.state === 'LIVE') ||
    GLOBEX_LIVE_MODES.find((m) => m.label === 'Live')?.state !== 'NOT_CONNECTED') v.push('live-mode-state');
  if (GLOBEX_COMMAND_VERBS.join(',') !== 'assign,track,monitor,research,investigate,save,alert') v.push('command-verbs');
  if (dispatchGlobeXCommand('cmd-monitor').outcome !== 'READ_ONLY' ||
    dispatchGlobeXCommand('cmd-save').outcome !== 'READ_ONLY' ||
    dispatchGlobeXCommand('cmd-investigate').outcome !== 'AWAITING_OWNER_APPROVAL' ||
    dispatchGlobeXCommand('cmd-alert').outcome !== 'AWAITING_OWNER_APPROVAL') v.push('slice-command-dispatch');
  if (GLOBEX_TRAVEL_VERBS.map((t) => t.label).join(',') !== 'Drive,Ride,Walk,Fly,Sail' ||
    GLOBEX_TRAVEL_VERBS.some((t) => t.state !== 'SIMULATION')) v.push('travel-verbs');
  if (GLOBEX_EARNINGS_PIN_RULES.length !== 3 ||
    !GLOBEX_GTADWIY_GUARDRAILS.join(' ').includes('never targets')) v.push('d4-guardrails');
  return v;
}

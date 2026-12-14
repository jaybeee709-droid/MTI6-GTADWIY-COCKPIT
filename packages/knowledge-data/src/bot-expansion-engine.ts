/**
 * Bot Expansion Engine contract (Track D, 2026-12-13; Daniel
 * said proceed despite check). Single home: web
 * src/bot-expansion-engine.ts is a shim, Expo mobile/tablet
 * imports this same file — phone = tablet, no copy, no drift.
 * Doctrine: docs/EARNINGS-EXPANSION.md.
 *
 * The expansion chain, in order, never skipped:
 *   new category found
 *     -> business database
 *     -> opportunity engine
 *     -> World Engine Map layer
 *     -> knowledge base
 *     -> immersive store
 *     -> assign bots
 *     -> present to Daniel
 *
 * Truth law: discovery records a candidate with provenance;
 * it never seeds a category. A framework is generated ONLY
 * after a recorded Daniel approval, and the framework is an
 * empty, honest shell — zero businesses, zero opportunities,
 * zero pins, zero knowledge entries, zero inventory, zero
 * prices — landing as DRAFT_OWNER_REVIEW. No fake seeding,
 * businesses, inventory or prices, ever. UNKNOWN is never
 * zero; there is no 0-100 score and no return/APY field
 * anywhere here. Bots prepare only — they never sign, hold
 * keys, or move money. STAR (he/him) coordinates; the 12
 * canonical Tribe principals keep their names (roles are
 * assignments only); Angels stay a separate registry and are
 * never assigned as Tribe. Daniel decides and signs.
 */
import { CANONICAL_TRIBE } from './bot-presence-v4';
import {
  draftStoreBlueprint, mapSummary,
  type BusinessRecord, type StoreBlueprint,
} from './world-engine-map';

// ------------------------------------------------------------ pipeline
export const EXPANSION_STAGES = [
  'CATEGORY_DISCOVERED',
  'BUSINESS_DATABASE',
  'OPPORTUNITY_ENGINE',
  'WORLD_ENGINE_MAP_LAYER',
  'KNOWLEDGE_BASE',
  'IMMERSIVE_STORE',
  'BOT_ASSIGNMENT',
  'PRESENT_TO_DANIEL',
] as const;
export type ExpansionStage = (typeof EXPANSION_STAGES)[number];

/** LIVE = built surface/contract exists today. FRAMEWORK =
 *  contract + empty shell only, no connected feed/database.
 *  PLANNED = doctrine only, not built. Never upgraded by
 *  wording — only by a verified build. */
export type ExpansionReadiness = 'LIVE' | 'FRAMEWORK' | 'PLANNED';

export interface ExpansionStageRule {
  stage: ExpansionStage;
  label: string;
  readiness: ExpansionReadiness;
  /** What must be true before this stage may produce output. */
  gate: string;
  /** Honest state while its feed/database is unconnected. */
  disconnectedState: 'NO_DATA' | 'NOT_CONNECTED' | 'UNKNOWN' | 'DRAFT_OWNER_REVIEW';
}

export const EXPANSION_STAGE_RULES: ExpansionStageRule[] = [
  { stage: 'CATEGORY_DISCOVERED', label: 'New category found', readiness: 'FRAMEWORK',
    gate: 'Candidate recorded with provenance + discoverer (STAR / canonical Tribe principal / Daniel); discovery feed itself is NOT_CONNECTED, so nothing auto-discovers yet.',
    disconnectedState: 'NOT_CONNECTED' },
  { stage: 'BUSINESS_DATABASE', label: 'Business database', readiness: 'FRAMEWORK',
    gate: 'Framework shell only after recorded Daniel approval; businesses enter only as recorded records with provenance — never seeded.',
    disconnectedState: 'NO_DATA' },
  { stage: 'OPPORTUNITY_ENGINE', label: 'Opportunity engine', readiness: 'FRAMEWORK',
    gate: 'Opportunities derive only from recorded businesses/records; pipeline ends at PREPARED, Daniel decides/signs. No return/APY fields.',
    disconnectedState: 'NO_DATA' },
  { stage: 'WORLD_ENGINE_MAP_LAYER', label: 'World Engine Map layer', readiness: 'FRAMEWORK',
    gate: 'Same one master map (docs/WORLD-ENGINE-MAP.md); a pin needs a recorded business with recorded coordinates + provenance. Crypto globe-ball never carries local businesses.',
    disconnectedState: 'NOT_CONNECTED' },
  { stage: 'KNOWLEDGE_BASE', label: 'Knowledge base', readiness: 'FRAMEWORK',
    gate: 'Entries recorded with provenance and truthState UNVERIFIED until evidence promotes them; identity anchors omitted/marked UNKNOWN when uncertain.',
    disconnectedState: 'NO_DATA' },
  { stage: 'IMMERSIVE_STORE', label: 'Immersive store', readiness: 'FRAMEWORK',
    gate: 'Bot-drafted store shell (8 sections, 6 rooms) as DRAFT_OWNER_REVIEW, 0 inventory, 0 prices, until Daniel reviews.',
    disconnectedState: 'DRAFT_OWNER_REVIEW' },
  { stage: 'BOT_ASSIGNMENT', label: 'Assign bots', readiness: 'FRAMEWORK',
    gate: 'STAR + canonical Tribe names only; role is an assignment, never a rename. Bots prepare only — no signing, keys, or money movement.',
    disconnectedState: 'DRAFT_OWNER_REVIEW' },
  { stage: 'PRESENT_TO_DANIEL', label: 'Present to Daniel', readiness: 'FRAMEWORK',
    gate: 'Presentation packet names measured counts, UNKNOWNs and the exact decisions needed; nothing presents as live that is not.',
    disconnectedState: 'DRAFT_OWNER_REVIEW' },
];

export function expansionStageRule(stage: ExpansionStage): ExpansionStageRule {
  return EXPANSION_STAGE_RULES.find((s) => s.stage === stage) ?? EXPANSION_STAGE_RULES[0];
}

// ------------------------------------------------------ category candidate
/** Who may be recorded as discoverer/assignee. Angels are a
 *  separate registry and are deliberately NOT in this set. */
export const EXPANSION_BOTS = ['STAR', ...CANONICAL_TRIBE] as const;
export type ExpansionBot = (typeof EXPANSION_BOTS)[number];

export function isExpansionBot(name: string): name is ExpansionBot {
  return (EXPANSION_BOTS as readonly string[]).includes(name);
}

export interface DanielApproval {
  approvedBy: 'Daniel';
  /** ISO timestamp of the recorded approval; never backfilled. */
  recordedAt: string;
  /** Where the approval is recorded (chat/doc reference). */
  provenance: string;
}

export interface CategoryCandidate {
  id: string;
  label: string;
  /** Mandatory: no provenance = no candidate. */
  provenance: string;
  discoveredBy: ExpansionBot | 'Daniel';
  discoveredAt?: string;
  truthState: 'UNVERIFIED';
  state: 'DRAFT_OWNER_REVIEW';
  /** Null until Daniel's approval is recorded. */
  approval: DanielApproval | null;
}

export function validateCategoryCandidate(input: {
  label: string; provenance: string; discoveredBy: string; discoveredAt?: string;
}): { ok: boolean; errors: string[]; candidate: CategoryCandidate | null } {
  const errors: string[] = [];
  if (!input.label?.trim()) errors.push('Category label is required.');
  if (!input.provenance?.trim())
    errors.push('Provenance is required — a category without a source is never recorded.');
  if (input.discoveredBy !== 'Daniel' && !isExpansionBot(input.discoveredBy ?? ''))
    errors.push('Discoverer must be STAR, a canonical Tribe principal, or Daniel — no invented names, no Angels as Tribe.');
  if (errors.length) return { ok: false, errors, candidate: null };
  return {
    ok: true, errors: [],
    candidate: {
      id: `category-${input.label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      label: input.label.trim(),
      provenance: input.provenance.trim(),
      discoveredBy: input.discoveredBy as CategoryCandidate['discoveredBy'],
      discoveredAt: input.discoveredAt,
      truthState: 'UNVERIFIED',
      state: 'DRAFT_OWNER_REVIEW',
      approval: null,
    },
  };
}

/** Record Daniel's approval on a candidate. Only a recorded
 *  approval (who + when + where) unlocks framework generation;
 *  a bot can never approve its own discovery. */
export function recordDanielApproval(
  candidate: CategoryCandidate, approval: DanielApproval,
): { ok: boolean; errors: string[]; candidate: CategoryCandidate | null } {
  const errors: string[] = [];
  if (approval?.approvedBy !== 'Daniel')
    errors.push('Only Daniel approves expansion — bots prepare, Daniel decides.');
  if (!approval?.recordedAt?.trim() || Number.isNaN(Date.parse(approval.recordedAt)))
    errors.push('Approval needs a recorded timestamp.');
  if (!approval?.provenance?.trim())
    errors.push('Approval needs provenance (where Daniel recorded it).');
  if (errors.length) return { ok: false, errors, candidate: null };
  return { ok: true, errors: [], candidate: { ...candidate, approval: { ...approval } } };
}

// ------------------------------------------------------- bot assignment
export interface BotAssignmentProposal {
  bot: ExpansionBot;
  /** Assignment label only — never renames the principal. */
  role: string;
  stage: ExpansionStage;
  provenance: string;
  state: 'DRAFT_OWNER_REVIEW';
  /** Bots prepare only; execution/signing never enabled here. */
  execution: 'DISABLED';
}

export function proposeBotAssignment(input: {
  bot: string; role: string; stage: ExpansionStage; provenance: string;
}): { ok: boolean; errors: string[]; assignment: BotAssignmentProposal | null } {
  const errors: string[] = [];
  if (!isExpansionBot(input.bot ?? ''))
    errors.push('Assignee must be STAR or a canonical Tribe principal — no invented names, no Angels as Tribe.');
  if (!input.role?.trim()) errors.push('Assignment role is required (a role never renames a principal).');
  if (!EXPANSION_STAGES.includes(input.stage)) errors.push('Assignment stage must be an expansion stage.');
  if (!input.provenance?.trim()) errors.push('Provenance is required for every assignment.');
  if (errors.length) return { ok: false, errors, assignment: null };
  return {
    ok: true, errors: [],
    assignment: {
      bot: input.bot as ExpansionBot, role: input.role.trim(), stage: input.stage,
      provenance: input.provenance.trim(), state: 'DRAFT_OWNER_REVIEW', execution: 'DISABLED',
    },
  };
}

// ------------------------------------------------------------ framework
export interface ExpansionFramework {
  id: string;
  category: string;
  candidateId: string;
  approval: DanielApproval;
  provenance: string;
  state: 'DRAFT_OWNER_REVIEW';
  /** Empty shells, measured empty — never seeded. */
  businessDatabase: BusinessRecord[];
  opportunities: never[];
  mapLayer: ReturnType<typeof mapSummary> & { pins: number };
  knowledgeBase: never[];
  immersiveStore: StoreBlueprint;
  botAssignments: BotAssignmentProposal[];
  /** Unconnected feeds read UNKNOWN, never zero. */
  discoveryFeed: 'NOT_CONNECTED';
  earnings: 'UNKNOWN';
}

/**
 * Generate the empty framework for an approved category.
 * Refuses without a recorded Daniel approval on the candidate.
 * The result is structure + provenance only: no businesses,
 * opportunities, pins, knowledge entries, inventory or prices
 * are invented to make it look alive.
 */
export function generateExpansionFramework(
  candidate: CategoryCandidate,
  assignments: BotAssignmentProposal[] = [],
): { ok: boolean; errors: string[]; framework: ExpansionFramework | null } {
  const errors: string[] = [];
  if (!candidate?.provenance?.trim()) errors.push('Candidate provenance is required.');
  if (!candidate?.approval)
    errors.push('Framework generation is locked until Daniel\'s approval is recorded on the candidate.');
  else {
    const recheck = recordDanielApproval(candidate, candidate.approval);
    if (!recheck.ok) errors.push(...recheck.errors);
  }
  for (const a of assignments)
    if (!isExpansionBot(a.bot) || a.execution !== 'DISABLED')
      errors.push(`Assignment for ${a.bot} refused: canonical names only, execution DISABLED.`);
  if (errors.length || !candidate.approval) return { ok: false, errors, framework: null };

  const store = draftStoreBlueprint({
    category: candidate.label,
    draftedBy: candidate.discoveredBy,
    provenance: candidate.provenance,
  });
  if (!store.blueprint) return { ok: false, errors: store.errors, framework: null };

  return {
    ok: true, errors: [],
    framework: {
      id: `framework-${candidate.id}`,
      category: candidate.label,
      candidateId: candidate.id,
      approval: candidate.approval,
      provenance: candidate.provenance,
      state: 'DRAFT_OWNER_REVIEW',
      businessDatabase: [],
      opportunities: [],
      mapLayer: mapSummary([]),
      knowledgeBase: [],
      immersiveStore: store.blueprint,
      botAssignments: assignments,
      discoveryFeed: 'NOT_CONNECTED',
      earnings: 'UNKNOWN',
    },
  };
}

// ------------------------------------------------------- present to Daniel
export interface DanielPresentation {
  category: string;
  state: 'DRAFT_OWNER_REVIEW';
  /** Measured counts of what is actually recorded (0 = measured empty). */
  measured: { businesses: number; opportunities: number; pins: number; knowledgeEntries: number; assignments: number };
  /** Named unknowns — never rendered as zero. */
  unknowns: string[];
  decisionsNeeded: string[];
  guardrails: string[];
}

export function presentToDaniel(framework: ExpansionFramework): DanielPresentation {
  return {
    category: framework.category,
    state: 'DRAFT_OWNER_REVIEW',
    measured: {
      businesses: framework.businessDatabase.length,
      opportunities: framework.opportunities.length,
      pins: framework.mapLayer.pins,
      knowledgeEntries: framework.knowledgeBase.length,
      assignments: framework.botAssignments.length,
    },
    unknowns: [
      'Discovery feed NOT_CONNECTED — no category auto-discovers yet.',
      'Earnings UNKNOWN — no connected financial authority; never zero.',
      'Businesses/opportunities/knowledge NO_DATA until recorded with provenance.',
    ],
    decisionsNeeded: [
      'Approve, edit, or reject this empty framework shell.',
      'Name the first recorded sources allowed to populate the business database.',
      'Confirm or change the proposed bot assignments (STAR + canonical Tribe only).',
    ],
    guardrails: [
      'Bots prepare only — never sign, hold keys, or move money; Daniel decides/signs.',
      'No fake seeding, businesses, inventory or prices; UNKNOWN never zero; no scores.',
      'Opportunity pipeline ends at PREPARED; no return/APY fields.',
    ],
  };
}

// ------------------------------------------------- dashboard / sitemap
export interface ExpansionSitemapEntry {
  surface: string;
  readiness: ExpansionReadiness;
  note: string;
}

/** Universal dashboard sitemap for the expansion chain.
 *  LIVE only where a built surface exists today; FRAMEWORK =
 *  contract/shell; PLANNED = doctrine only. Standing reported
 *  counts (2026-12-14): Crypto 53/58 live + 5 structured,
 *  mode buttons on 31 screens, bots present 58/58 — kept
 *  distinct, never collapsed into "all live". */
export const EXPANSION_SITEMAP: ExpansionSitemapEntry[] = [
  { surface: 'World Globe / World Engine Map', readiness: 'LIVE', note: 'One master map; map engine records NO_DATA/NOT_CONNECTED until recorded businesses pin.' },
  { surface: 'Earnings World (20 categories)', readiness: 'LIVE', note: 'Recorded opportunities only; totals UNKNOWN (dash), never zero.' },
  { surface: 'Crypto World', readiness: 'LIVE', note: 'Reported 53/58 screens live + 5 structured; modes on 31; bots present 58/58. Separate crypto globe-ball, no local businesses.' },
  { surface: 'Bot Operations', readiness: 'LIVE', note: 'STAR (he/him) + 12 canonical Tribe principals; workers record-system only, execution DISABLED.' },
  { surface: 'Opportunities / Positions / Hard Assets', readiness: 'LIVE', note: 'Master-map surfaces; recorded records only, pipeline ends at PREPARED.' },
  { surface: 'Knowledge base / Encyclopedia', readiness: 'LIVE', note: 'UNVERIFIED until evidence promotes; provenance on every record.' },
  { surface: 'Bot Expansion Engine (this contract)', readiness: 'FRAMEWORK', note: 'Chain + approval gate + empty framework generation; discovery feed NOT_CONNECTED.' },
  { surface: 'Immersive store per new category', readiness: 'FRAMEWORK', note: 'Blueprint shell DRAFT_OWNER_REVIEW, 0 inventory, 0 prices.' },
  { surface: 'Auto-discovery of new categories', readiness: 'PLANNED', note: 'No feed connected; candidates are recorded manually with provenance until Daniel approves a source.' },
  { surface: 'Populated business database per category', readiness: 'PLANNED', note: 'Shell exists; population waits on recorded sources Daniel names.' },
];

export function expansionSummary(candidates: CategoryCandidate[] = []) {
  return {
    candidates: candidates.length,
    approved: candidates.filter((c) => c.approval).length,
    state: candidates.length === 0 ? 'NO_DATA' as const : 'DRAFT_OWNER_REVIEW' as const,
    discoveryFeed: 'NOT_CONNECTED' as const,
    earnings: 'UNKNOWN' as const,
    stages: EXPANSION_STAGES.length,
  };
}

// ------------------------------------------------------------ honesty
export function botExpansionHonestyViolations(): string[] {
  const v: string[] = [];
  if (EXPANSION_STAGES.join('>') !==
    'CATEGORY_DISCOVERED>BUSINESS_DATABASE>OPPORTUNITY_ENGINE>WORLD_ENGINE_MAP_LAYER>KNOWLEDGE_BASE>IMMERSIVE_STORE>BOT_ASSIGNMENT>PRESENT_TO_DANIEL')
    v.push('expansion chain order changed');
  if (EXPANSION_STAGE_RULES.length !== 8) v.push('stage rules must cover all 8 stages');
  if (EXPANSION_BOTS.length !== 13 || EXPANSION_BOTS[0] !== 'STAR')
    v.push('assignees must be STAR + canonical 12');
  for (const angel of ['MICHAEL', 'GABRIEL', 'RAPHAEL', 'URIEL'])
    if (isExpansionBot(angel)) v.push(`angel ${angel} must never be an expansion assignee`);
  const probe = validateCategoryCandidate({ label: 'Probe', provenance: 'test', discoveredBy: 'STAR' });
  if (!probe.candidate) v.push('valid candidate refused');
  else if (generateExpansionFramework(probe.candidate).ok)
    v.push('framework generated without recorded Daniel approval');
  const approved = probe.candidate &&
    recordDanielApproval(probe.candidate, { approvedBy: 'Daniel', recordedAt: '2026-12-13T00:00:00Z', provenance: 'test' }).candidate;
  const fw = approved && generateExpansionFramework(approved).framework;
  if (!fw || fw.businessDatabase.length || fw.opportunities.length ||
      fw.knowledgeBase.length || fw.mapLayer.pins ||
      fw.immersiveStore.inventory.length || fw.immersiveStore.prices.length ||
      fw.state !== 'DRAFT_OWNER_REVIEW' || fw.earnings !== 'UNKNOWN')
    v.push('framework must be an empty DRAFT_OWNER_REVIEW shell with UNKNOWN earnings');
  if (EXPANSION_SITEMAP.some((s) => !['LIVE', 'FRAMEWORK', 'PLANNED'].includes(s.readiness)))
    v.push('sitemap readiness outside LIVE/FRAMEWORK/PLANNED');
  return v;
}

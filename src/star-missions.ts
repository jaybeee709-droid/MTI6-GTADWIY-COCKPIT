/**
 * STAR mission creation from chat (WF-2).
 *
 * Mirrors src/star-tasks.ts exactly: the same narrow chat path
 * that turns an owner's explicit words into a recorded mission —
 * and nothing else does. Rules, all enforced here:
 *
 *  - NARROWNESS: a message is a mission request only when it
 *    carries a create/assign/make verb PLUS a mission word, or an
 *    "assign <principal> to <job>" command. Ordinary questions
 *    ("what is the money radar?") never create a mission.
 *  - DUPLICATE-GUARDED: an open mission with the same title is
 *    reported, never created twice.
 *  - EVIDENCE: every chat-created mission carries its source and
 *    the owner's exact message in its initial history note — the
 *    note contains the string 'STAR chat' plus the owner's words.
 *  - NEVER UNPROMPTED: STAR creates a mission only from the
 *    owner's words in chat (direct request, or "yes" confirming a
 *    proposal STAR just made). No mission is ever created from
 *    STAR's own initiative, and a bare "yes" with no pending
 *    proposal creates nothing — it falls through to the brain as
 *    an ordinary message.
 *  - CONFIRM FLOW: a proposal phrasing ("should we create a
 *    mission for LEVI to ...?") stores a pending proposal and
 *    creates nothing; the owner's "yes / do it / create it" then
 *    creates the proposed mission. The proposal is cleared once
 *    acted on, on "no", or when the owner changes topic (any other
 *    message).
 *  - APPROVAL: a chat-created mission is DRAFT with approvalStatus
 *    PENDING (D8). It becomes real work only when the owner
 *    approves it in Bot Operations — DRAFT → QUEUED is refused
 *    while PENDING. When the owner named a principal in the same
 *    message, the mission is assigned to that principal as part
 *    of the confirmed action (assignedBy 'star').
 *
 * Missions start DRAFT with approval PENDING, exactly as
 * createMission records them. Nothing here executes, runs, or
 * signs anything; creation is a record only.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';
import { ROLE_LABELS } from './principal-assignments';
import {
  assignMission,
  createMission,
  principalDisplayName,
  type Mission,
  type MissionAssignment,
} from './missions';
import { STAR_CHAT_NOTE } from './star-tasks';
import {
  classifyRefs,
  parseRefsInput,
  refsOutcomeText,
  refsSummaryText,
  summarizeRefClassifications,
  type RefPreviewEntry,
} from './command-console';

export { principalDisplayName } from './missions';

const PRINCIPAL_NAMES = TRIBE_PRINCIPALS.map((p) => p.displayName);

const OPEN_STATES: ReadonlySet<string> = new Set(['DRAFT', 'QUEUED', 'ACTIVE', 'BLOCKED', 'PAUSED']);

export interface ParsedChatMission {
  title: string;
  objective: string;
  role: string;
  /** Canonical tribe id (e.g. 'tribe-judah'), or null when no principal was named. */
  principal: string | null;
  /** True when the owner asked STAR to propose, not to create yet. */
  proposal: boolean;
  /** Refs named after a `refs:` marker (valid id-shape tokens
   *  only, deduped, first occurrence). Empty when none named. */
  refs: string[];
  /** Note about refs tokens left out (non-id shape), or null.
   *  Shown to the owner — never silently dropped. */
  refsNote: string | null;
  /** Duplicates removed while parsing the refs clause. */
  refsDuplicatesRemoved: number;
}

const REF_ID_SHAPE = /^[a-z0-9][a-z0-9\-]*$/;

/** Split the trailing `refs:` clause off a chat message.
 *  Returns the text without the clause, the valid id-shape
 *  refs (deduped, first occurrence), the tokens left out
 *  (non-id shape), and how many duplicates were removed.
 *  When no `refs:` marker is present, the text is untouched.
 *  The clause is the text after the LAST `refs:` marker —
 *  refs are named at the end of the message; words after the
 *  refs list are treated as ref tokens and dropped with a
 *  note, so the owner can rephrase. */
function extractRefsClause(text: string): {
  text: string;
  refs: string[];
  dropped: string[];
  duplicatesRemoved: number;
} {
  const marker = text.toLowerCase().lastIndexOf('refs:');
  if (marker < 0) return { text, refs: [], dropped: [], duplicatesRemoved: 0 };
  // Strip the clause and any trailing comma/space it hung
  // from, so the job text never ends in a dangling comma.
  const head = text.slice(0, marker).replace(/[,\s]+$/, '').trim();
  const clause = text.slice(marker + 5);
  const valid: string[] = [];
  const dropped: string[] = [];
  const seen = new Set<string>();
  let duplicatesRemoved = 0;
  for (const raw of clause.split(/[\n,\s]+/)) {
    const token = raw.replace(/[.!?]+$/, '').trim();
    if (!token) continue;
    if (REF_ID_SHAPE.test(token)) {
      if (seen.has(token)) duplicatesRemoved += 1;
      else {
        seen.add(token);
        valid.push(token);
      }
    } else {
      dropped.push(token);
    }
  }
  return { text: head, refs: valid, dropped, duplicatesRemoved };
}

/** Classify refs for a STAR proposal: UNRESOLVED refs are
 *  dropped (never stored — a STAR-proposed id naming nothing
 *  is STAR inventing an id, D-MR-3). Returns the kept
 *  classifications, the dropped ref strings, and the display
 *  lines for the proposal message. Pure: no events. */
export function filterProposalRefs(
  refs: string[],
  principalId: string | null,
): { kept: RefPreviewEntry[]; dropped: string[]; lines: string[] } {
  const entries = classifyRefs(refs, principalId);
  const kept = entries.filter((e) => e.kind !== 'UNRESOLVED');
  const dropped = entries.filter((e) => e.kind === 'UNRESOLVED').map((e) => e.ref);
  return { kept, dropped, lines: kept.map((e) => e.line) };
}

function resolvePrincipal(text: string): string | null {
  const lower = ` ${text.toLowerCase()} `;
  for (const p of TRIBE_PRINCIPALS) {
    if (lower.includes(` ${p.displayName.toLowerCase()} `)) return p.id;
  }
  return null;
}

function resolveRole(text: string): string {
  const q = text.toLowerCase();
  if (/\bsecurity\b/.test(q)) return 'Security';
  if (/\brisk\b/.test(q)) return 'Risk';
  if (/\byield\b/.test(q)) return 'Yield';
  if (/\brout(e|ing)\b/.test(q)) return 'Routing';
  if (/\bbuild(er|ing)?\b/.test(q)) return 'Builder';
  if (/\banalys(is|e|ing)\b/.test(q)) return 'Analysis';
  if (/\bmonitor(ing)?\b/.test(q)) return 'Monitoring';
  if (/\bresearch\b/.test(q)) return 'Research';
  return 'Research';
}

function cleanTitle(raw: string, principal: string | null): string {
  let t = raw.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim();
  if (!t) {
    return principal ? `Mission for ${principalDisplayName(principal)}` : 'Mission from STAR chat';
  }
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Extract the job text left after the command prefix is stripped. */
function extractJob(text: string): string {
  let s = text.trim();
  // Leading address / proposal lead-in.
  s = s.replace(/^(hey\s+)?star,?\s+/i, '');
  s = s.replace(/^should\s+(we|i|you)\s+/i, '');
  s = s.replace(/^how\s+about\s+/i, '');
  s = s.replace(/^what\s+about\s+/i, '');
  s = s.replace(/^please\s+/i, '');
  // "assign <principal> to <job>" — principal first, then the job.
  const assignPrincipal = s.match(/^assign\s+([a-z]+)\s+to\s+/i);
  if (assignPrincipal) {
    s = s.slice(assignPrincipal[0].length);
    return s.trim();
  }
  // "assign a mission to|for <principal> [to <job>]".
  const assignMission = s.match(/^assign\s+(a\s+)?(mission)\s+(to|for)\s+/i);
  if (assignMission) {
    s = s.slice(assignMission[0].length);
    // A principal name may follow ("... to JUDAH to verify X").
    const p = s.match(/^([a-z]+)(\s+to\s+|\s*$)/i);
    if (p && PRINCIPAL_NAMES.includes(p[1].toUpperCase())) {
      s = s.slice(p[0].length);
    }
    return s.trim();
  }
  if (/^assign\s+/i.test(s)) {
    s = s.replace(/^assign\s+/i, '');
    return s.trim();
  }
  // "create|make|add|open|set up a mission [for|to|: <job>]".
  const create = s.match(
    /^(create|make|add|open|set\s+up)\s+(a\s+)?(mission)\s*(for\s+|to\s+|:\s*)?/i,
  );
  if (create) {
    s = s.slice(create[0].length);
    // "for|to <principal>" then an optional "to <job>".
    const forPrincipal = s.match(/^([a-z]+)(\s+to\s+|\s*$)/i);
    if (forPrincipal && PRINCIPAL_NAMES.includes(forPrincipal[1].toUpperCase())) {
      s = s.slice(forPrincipal[0].length);
    } else {
      s = s.replace(/^(for|to)\s+/i, '');
    }
    return s.trim();
  }
  return s.trim();
}

const PRINCIPAL_ALT = PRINCIPAL_NAMES.join('|');

/**
 * Parse an owner chat message into a mission request, or null when
 * it is not one. Narrow by construction: a create/assign/make verb
 * PLUS a mission word, or "assign <principal> to <job>".
 */
export function parseChatMissionRequest(text: string): ParsedChatMission | null {
  const q = text.trim();
  if (!q) return null;
  // Refs ride after a trailing `refs:` marker (§4). Strip the
  // clause before parsing the job, so the refs never leak into
  // the title/objective — and a mission id naming "mission"
  // cannot itself satisfy the mission-word check.
  const refsClause = extractRefsClause(q);
  const body = refsClause.text;
  const lower = body.toLowerCase();
  const hasCreateVerb = /\b(create|make|add|open|assign|set\s+up)\b/.test(lower);
  const hasMissionWord = /\bmission\b/.test(lower);
  const assignPrincipal = new RegExp(`\\bassign\\s+(${PRINCIPAL_ALT})\\s+to\\b`, 'i').test(body);
  if (!assignPrincipal && !(hasCreateVerb && hasMissionWord)) return null;

  const proposal =
    /\bshould\s+(we|i|you)\b/i.test(body) ||
    /\bhow\s+about\b/i.test(body) ||
    /\bwhat\s+about\b/i.test(body);
  const principal = resolvePrincipal(body);
  const job = extractJob(body);
  const role = resolveRole(job || body);
  const objective = job.trim() ? job.trim() : body.trim();
  const refsNote =
    refsClause.dropped.length > 0
      ? `Left out of refs: ${refsClause.dropped.join(', ')} (not record-id shape).`
      : null;
  return {
    title: cleanTitle(job, principal),
    objective,
    role,
    principal,
    proposal,
    refs: refsClause.refs,
    refsNote,
    refsDuplicatesRemoved: refsClause.duplicatesRemoved,
  };
}

export interface ChatMissionResult {
  missions: Mission[];
  assignments: MissionAssignment[];
  mission: Mission | null;
  created: boolean;
  duplicate: boolean;
  error: string | null;
  /** Refs stored on the created mission ([] when none). */
  refs: string[];
  /** Formatted refs outcome for the STAR reply, or null when
   *  no refs were stored. */
  refsOutcome: string | null;
  /** Note about refs tokens left out, or null. */
  refsNote: string | null;
}

function findOpenDuplicate(missions: Mission[], title: string): Mission | undefined {
  const norm = title.trim().toLowerCase();
  return missions.find(
    (m) => m.title.trim().toLowerCase() === norm && OPEN_STATES.has(m.state),
  );
}

function findCreated(missions: Mission[], title: string): Mission | null {
  const norm = title.trim().toLowerCase();
  return (
    missions.find(
      (m) =>
        m.title.trim().toLowerCase() === norm &&
        m.state === 'DRAFT' &&
        m.history.some((h) => (h.note ?? '').includes(STAR_CHAT_NOTE)),
    ) ?? null
  );
}

/**
 * Create a mission from the owner's chat words — duplicate-guarded.
 * An open mission with the same title is reported instead of
 * created. The initial history note carries 'STAR chat' plus the
 * owner's exact message, so chat-created missions are countable.
 * When the owner named a principal, the mission is assigned to
 * that principal as part of the same confirmed action.
 */
export function createMissionFromChat(
  missions: Mission[],
  assignments: MissionAssignment[],
  input: {
    title: string;
    objective: string;
    role: string;
    principal: string | null;
    ownerMessage: string;
    refs?: string[];
    refsNote?: string | null;
    refsDuplicatesRemoved?: number;
  },
): ChatMissionResult {
  const title = input.title.trim();
  const role = (ROLE_LABELS as readonly string[]).includes(input.role) ? input.role : 'Research';
  const principal = input.principal;
  const refsNote = input.refsNote ?? null;
  const empty: ChatMissionResult = {
    missions,
    assignments,
    mission: null,
    created: false,
    duplicate: false,
    error: null,
    refs: [],
    refsOutcome: null,
    refsNote,
  };
  if (!title) return { ...empty, error: 'Mission title is missing.' };
  const existing = findOpenDuplicate(missions, title);
  if (existing)
    return { ...empty, missions, assignments, mission: existing, duplicate: true };
  // Refs ride in as parsed (already deduped); parse again for
  // defense and classify for the note/audit meta (§4/§5).
  // Owner-named UNRESOLVED refs are stored (D-MR-3) — only
  // STAR-proposed UNRESOLVED refs are dropped, at proposal
  // time (filterProposalRefs), never here.
  const parsedRefs = parseRefsInput((input.refs ?? []).join('\n'));
  const refs = parsedRefs.refs;
  const entries = refs.length > 0 ? classifyRefs(refs, principal) : [];
  const { counts } = summarizeRefClassifications(entries);
  const duplicatesRemoved = (input.refsDuplicatesRemoved ?? 0) + parsedRefs.duplicatesRemoved;
  const note = `${STAR_CHAT_NOTE} — "${input.ownerMessage.trim()}"`;
  const created = createMission(missions, {
    title,
    objective: input.objective.trim() || title,
    createdBy: 'star',
    note,
    refs,
    refsMeta:
      refs.length > 0
        ? { summary: refsSummaryText(entries), classification: counts, duplicatesRemoved }
        : undefined,
  });
  if (created.error || !created.mission)
    return {
      ...empty,
      error: created.error ?? 'Mission could not be created.',
    };
  const refsOutcome = refs.length > 0 ? refsOutcomeText(entries, duplicatesRemoved) : null;
  let nextMissions = created.missions;
  let nextAssignments = assignments;
  if (principal) {
    const assigned = assignMission(nextMissions, nextAssignments, {
      missionId: created.mission.id,
      principalId: principal,
      role,
      assignedBy: 'star',
    });
    if (assigned.error) {
      // The mission exists; the assignment failed. Report the
      // mission as created and surface the assignment error —
      // the owner can assign it in Bot Operations.
      return {
        missions: nextMissions,
        assignments: nextAssignments,
        mission: created.mission,
        created: true,
        duplicate: false,
        error: `Mission created, but assignment failed: ${assigned.error}`,
        refs,
        refsOutcome,
        refsNote,
      };
    }
    nextMissions = assigned.missions;
    nextAssignments = assigned.assignments;
  }
  const mission = findCreated(nextMissions, title);
  return {
    missions: nextMissions,
    assignments: nextAssignments,
    mission,
    created: mission !== null,
    duplicate: false,
    error: null,
    refs,
    refsOutcome,
    refsNote,
  };
}

// --- Pending proposal (confirm flow) -------------------------------------
// Module state only: a proposal lives in this chat session, is never
// persisted as a mission, and is cleared once acted on, declined, or
// superseded by a change of topic.

let pendingMissionProposal: {
  title: string;
  objective: string;
  role: string;
  principal: string | null;
  ownerMessage: string;
  /** Refs kept for the proposal — STAR-proposed UNRESOLVED
   *  refs are dropped here, never stored (D-MR-3). */
  refs: string[];
  refsDuplicatesRemoved: number;
} | null = null;

export function proposeMissionFromChat(parsed: ParsedChatMission, ownerMessage: string): void {
  const { kept } = filterProposalRefs(parsed.refs, parsed.principal);
  pendingMissionProposal = {
    title: parsed.title,
    objective: parsed.objective,
    role: parsed.role,
    principal: parsed.principal,
    ownerMessage,
    refs: kept.map((e) => e.ref),
    refsDuplicatesRemoved: parsed.refsDuplicatesRemoved,
  };
}

export function getPendingMissionProposal(): {
  title: string;
  objective: string;
  role: string;
  principal: string | null;
  ownerMessage: string;
  refs: string[];
  refsDuplicatesRemoved: number;
} | null {
  return pendingMissionProposal;
}

export function clearPendingMissionProposal(): void {
  pendingMissionProposal = null;
}

/** Create the pending proposal (owner said yes). Clears it either way. */
export function confirmPendingMissionProposal(
  missions: Mission[],
  assignments: MissionAssignment[],
): ChatMissionResult | null {
  const proposal = pendingMissionProposal;
  pendingMissionProposal = null;
  if (!proposal) return null;
  return createMissionFromChat(missions, assignments, proposal);
}

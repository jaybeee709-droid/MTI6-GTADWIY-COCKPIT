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
  const lower = q.toLowerCase();
  const hasCreateVerb = /\b(create|make|add|open|assign|set\s+up)\b/.test(lower);
  const hasMissionWord = /\bmission\b/.test(lower);
  const assignPrincipal = new RegExp(`\\bassign\\s+(${PRINCIPAL_ALT})\\s+to\\b`, 'i').test(q);
  if (!assignPrincipal && !(hasCreateVerb && hasMissionWord)) return null;

  const proposal =
    /\bshould\s+(we|i|you)\b/i.test(q) ||
    /\bhow\s+about\b/i.test(q) ||
    /\bwhat\s+about\b/i.test(q);
  const principal = resolvePrincipal(q);
  const job = extractJob(q);
  const role = resolveRole(job || q);
  const objective = job.trim() ? job.trim() : q.trim();
  return { title: cleanTitle(job, principal), objective, role, principal, proposal };
}

export interface ChatMissionResult {
  missions: Mission[];
  assignments: MissionAssignment[];
  mission: Mission | null;
  created: boolean;
  duplicate: boolean;
  error: string | null;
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
  input: { title: string; objective: string; role: string; principal: string | null; ownerMessage: string },
): ChatMissionResult {
  const title = input.title.trim();
  const role = (ROLE_LABELS as readonly string[]).includes(input.role) ? input.role : 'Research';
  const principal = input.principal;
  if (!title) return { missions, assignments, mission: null, created: false, duplicate: false, error: 'Mission title is missing.' };
  const existing = findOpenDuplicate(missions, title);
  if (existing)
    return { missions, assignments, mission: existing, created: false, duplicate: true, error: null };
  const note = `${STAR_CHAT_NOTE} — "${input.ownerMessage.trim()}"`;
  const created = createMission(missions, {
    title,
    objective: input.objective.trim() || title,
    createdBy: 'star',
    note,
  });
  if (created.error || !created.mission)
    return {
      missions,
      assignments,
      mission: null,
      created: false,
      duplicate: false,
      error: created.error ?? 'Mission could not be created.',
    };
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
} | null = null;

export function proposeMissionFromChat(parsed: ParsedChatMission, ownerMessage: string): void {
  pendingMissionProposal = {
    title: parsed.title,
    objective: parsed.objective,
    role: parsed.role,
    principal: parsed.principal,
    ownerMessage,
  };
}

export function getPendingMissionProposal(): {
  title: string;
  objective: string;
  role: string;
  principal: string | null;
  ownerMessage: string;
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

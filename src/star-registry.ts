/**
 * STAR role changes from chat (Tribe Registry, Priority 2).
 *
 * Mirrors src/star-tasks.ts / src/star-missions.ts exactly: the
 * same narrow chat path that turns an owner's explicit words into
 * a recorded role change — and nothing else does. Rules, all
 * enforced here:
 *
 *  - NARROWNESS: a message is a role request only when it carries
 *    a role verb (assign / make / set) PLUS a role word from
 *    ROLE_LABELS (or legacy 'Analysis', refused with the legacy
 *    message) PLUS a principal word (canonical display name or
 *    id) — with the role word in the assigned position: the last
 *    content word, or followed only by "role" or a "for ..."
 *    reason. "assign JUDAH to research the price feed" is NOT a
 *    role request (the role word is followed by a job) — it falls
 *    through to the task parser. Ordinary questions never change
 *    a role.
 *  - DUPLICATE-GUARDED: a principal that already holds the role
 *    is reported, never re-written.
 *  - EVIDENCE: every chat-made role change carries its source
 *    and the owner's exact message in its history note — the
 *    note contains the string 'STAR chat' plus the owner's words.
 *  - NEVER UNPROMPTED: STAR changes a role only from the owner's
 *    words in chat (direct request, or "yes" confirming a
 *    proposal STAR just made). No role is ever changed from
 *    STAR's own initiative, and a bare "yes" with no pending
 *    proposal changes nothing — it falls through to the brain
 *    as an ordinary message.
 *  - CONFIRM FLOW: a proposal phrasing ("should we assign JUDAH
 *    to Research?") stores a pending proposal and changes
 *    nothing; the owner's "yes / do it" then applies the proposed
 *    change. The proposal is cleared once acted on, on "no", or
 *    when the owner changes topic (any other message).
 *  - STAR CANNOT change permissions or knowledge access via chat
 *    (owner-only UI, Registry D5/D6), grant TRANSACTIONAL, or
 *    change CAN_EXECUTE. A role change is an assignment; a
 *    permission change is a grant, and grants do not go through
 *    chat.
 *
 * A role change is a record only. Nothing here executes, runs,
 * or signs anything.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';
import {
  LEGACY_ROLE_LABELS,
  LEGACY_ROLE_REFUSAL,
  ROLE_LABELS,
  assignRole,
  isAssignableRole,
  type AssignmentMap,
} from './principal-assignments';
import { STAR_CHAT_NOTE, isChatConfirmation } from './star-tasks';

// One matcher, not a copy: the narrow yes-matcher from star-tasks.
export { isChatConfirmation as isChatRoleConfirmation };

export interface ParsedChatRole {
  /** Canonical tribe id (e.g. 'tribe-judah'). */
  principal: string;
  /** Role label as written (a ROLE_LABELS value, or legacy 'Analysis'). */
  role: string;
  /** True when the owner asked STAR to propose, not to change yet. */
  proposal: boolean;
}

function resolvePrincipalWord(word: string): string | null {
  const lower = word.toLowerCase();
  for (const p of TRIBE_PRINCIPALS) {
    if (p.displayName.toLowerCase() === lower || p.id.toLowerCase() === lower) return p.id;
  }
  return null;
}

const ROLE_WORDS: Record<string, string> = Object.fromEntries(
  [...ROLE_LABELS, ...LEGACY_ROLE_LABELS].map((r) => [r.toLowerCase(), r]),
);

function resolveRoleWord(word: string): string | null {
  return ROLE_WORDS[word.toLowerCase()] ?? null;
}

/** The role word must be the last content word, or followed only
 *  by "role" or a "for ..." reason — anything else means the role
 *  word is part of a job ("assign JUDAH to research the price
 *  feed"), not the assignment itself. */
function isCleanTail(tail: string): boolean {
  const t = tail.replace(/^[.!?\s]+|[.!?\s]+$/g, '').trim().toLowerCase();
  return t === '' || t === 'role' || t.startsWith('for ');
}

/** Strip the leading address / proposal lead-in, leaving the command. */
function stripLeadIn(text: string): string {
  let s = text.trim();
  s = s.replace(/^(hey\s+)?star,?\s+/i, '');
  s = s.replace(/^should\s+(we|i|you)\s+/i, '');
  s = s.replace(/^how\s+about\s+/i, '');
  s = s.replace(/^what\s+about\s+/i, '');
  s = s.replace(/^please\s+/i, '');
  return s.trim();
}

/**
 * Parse an owner chat message into a role-change request, or null
 * when it is not one. Narrow by construction: a role verb PLUS a
 * role word in the assigned position PLUS a principal word.
 */
export function parseChatRoleRequest(text: string): ParsedChatRole | null {
  const q = text.trim();
  if (!q) return null;
  const proposal =
    /\bshould\s+(we|i|you)\b/i.test(q) ||
    /\bhow\s+about\b/i.test(q) ||
    /\bwhat\s+about\b/i.test(q);
  const s = stripLeadIn(q);
  // "assign|make|set <PRINCIPAL> [to|as] [the] <ROLE> [tail]"
  const principalFirst = s.match(
    /^(assign|make|set)\s+([a-z][a-z-]*)\s+(?:to|as)?\s*(?:the\s+)?([a-z]+)([\s\S]*)$/i,
  );
  if (principalFirst) {
    const principal = resolvePrincipalWord(principalFirst[2]);
    const role = resolveRoleWord(principalFirst[3]);
    if (principal && role && isCleanTail(principalFirst[4])) {
      return { principal, role, proposal };
    }
  }
  // "assign|make|set <ROLE> [role] to <PRINCIPAL> [tail]"
  const roleFirst = s.match(
    /^(assign|make|set)\s+([a-z]+)\s+(?:role\s+)?to\s+([a-z][a-z-]*)([\s\S]*)$/i,
  );
  if (roleFirst) {
    const role = resolveRoleWord(roleFirst[2]);
    const principal = resolvePrincipalWord(roleFirst[3]);
    if (principal && role && isCleanTail(roleFirst[4])) {
      return { principal, role, proposal };
    }
  }
  return null;
}

export interface ChatRoleResult {
  assignments: AssignmentMap;
  applied: boolean;
  duplicate: boolean;
  error: string | null;
}

/**
 * Apply a role change from the owner's chat words — duplicate-
 * guarded. A principal that already holds the role is reported
 * instead of re-written. The history note carries 'STAR chat'
 * plus the owner's exact message, so chat-made role changes are
 * countable. The snapshot is written with by: 'star' (Registry
 * D7 — the true actor).
 */
export function applyRoleChangeFromChat(
  assignments: AssignmentMap,
  input: { principal: string; role: string; ownerMessage: string },
): ChatRoleResult {
  const principal = input.principal;
  const role = input.role;
  if (!TRIBE_PRINCIPALS.some((p) => p.id === principal))
    return { assignments, applied: false, duplicate: false, error: `Unknown principal id: ${principal}.` };
  if ((LEGACY_ROLE_LABELS as readonly string[]).includes(role))
    return { assignments, applied: false, duplicate: false, error: LEGACY_ROLE_REFUSAL };
  if (!isAssignableRole(role))
    return { assignments, applied: false, duplicate: false, error: `Unknown role: ${role}.` };
  if (assignments[principal]?.currentRole === role)
    return { assignments, applied: false, duplicate: true, error: null };
  const note = `${STAR_CHAT_NOTE} — "${input.ownerMessage.trim()}"`;
  const next = assignRole(assignments, principal, role, note, 'star');
  return { assignments: next, applied: true, duplicate: false, error: null };
}

// --- Pending proposal (confirm flow) -------------------------------------
// Module state only: a proposal lives in this chat session, is never
// persisted as a record, and is cleared once acted on, declined, or
// superseded by a change of topic.

let pendingRoleChange: { principal: string; role: string; ownerMessage: string } | null = null;

export function proposeRoleChangeFromChat(parsed: ParsedChatRole, ownerMessage: string): void {
  pendingRoleChange = {
    principal: parsed.principal,
    role: parsed.role,
    ownerMessage,
  };
}

export function getPendingRoleChange(): {
  principal: string;
  role: string;
  ownerMessage: string;
} | null {
  return pendingRoleChange;
}

export function clearPendingRoleChange(): void {
  pendingRoleChange = null;
}

/** Apply the pending proposal (owner said yes). Clears it either way. */
export function confirmPendingRoleChange(
  assignments: AssignmentMap,
): ChatRoleResult | null {
  const proposal = pendingRoleChange;
  pendingRoleChange = null;
  if (!proposal) return null;
  return applyRoleChangeFromChat(assignments, proposal);
}

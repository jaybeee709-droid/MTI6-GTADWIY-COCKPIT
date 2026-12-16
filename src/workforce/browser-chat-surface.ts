/**
 * Chat-area Browser surface — Stage 0 shadow/observe only.
 *
 * Daniel authorized this surface 2026-12-08 08:38 EST
 * ("Build chat-area browser surface", intelligently and nice
 * looking), following the activation-review sequence: gateway
 * hardened, F2 Matrix revised, rate limits ruled, Stage 0
 * shadow/observe enabled. This module is the propose →
 * Daniel approves → shadow verdict path inside the STAR chat
 * area. It is a surface over the Browser Manager gate, never
 * a second gate and never an execution path:
 *
 * - A proposal is inert data. Proposing runs no gate, no
 *   fetch, and grants nothing.
 * - Only Daniel's explicit approval in the chat area turns a
 *   proposal into a gated request. Denial is recorded and the
 *   gate never runs.
 * - Approval runs requestBrowserFetch exactly as designed:
 *   7-step gate, Work Ledger SUBTASK + BROWSER_FETCH audit
 *   entry on either verdict. Shadow means WOULD_ALLOW /
 *   WOULD_DENY verdicts with execution withheld — no live
 *   fetch, no fetch plan, and NO excerpt. An excerpt is never
 *   fabricated to fill the card; the honest excerpt state in
 *   shadow is "none — execution withheld".
 * - Stage 1/2 (NAVIGATE / CLICK / TYPE, sign-in, forms,
 *   submissions) do not exist here and remain refused
 *   outright by the F2 shape check below.
 * - Appearance principle: this surface changes how the
 *   verdict looks, never what it is. It cannot widen the
 *   allowlist, the scope, or any authority.
 *
 * Record-path honesty: the audit port is the real in-page
 * hash-chained trail (F3 Part 1). The Work Ledger port is
 * still the in-memory PORT_STUB — labelled, not durable, not
 * the server Work Ledger (the app-side F4 client is not
 * built). The surface shows that label; it never presents a
 * stub record as a durable Ledger record.
 *
 * Better-implementation choice (Daniel: "if u see something
 * better put your work in to play", within scope): the
 * permission port handed to the gate is backed by the real
 * F2 Permission Engine decide() in observe mode, presenting
 * the exact Stage 0 check shape the Matrix revision permits
 * (actor, READ, browser-automation, browser-fetch resource,
 * five-part scope, mission binding, Browser Manager caller),
 * instead of the workforce shadow stub. Enforcement stays
 * OFF; a WOULD-DENY from F2 is mapped through and the gate
 * records WOULD_DENY. Nothing here flips enforcement.
 */
import {
  checkBrowserFetchUrl,
  containsSecretShape,
  recordSafeText,
  sanitizeBrowserFetchUrlForRecord,
  getBrowserFetchClassState,
  requestBrowserFetch,
  recordSafeBrowserText,
  BROWSER_FETCH_RATE_LIMITS,
  type BrowserFetchClassMode,
  type BrowserFetchRefusalCode,
  type UrlCheck,
} from './browser-manager';
import {
  createChainedAuditPort,
  createInMemoryWorkLedgerPort,
  type AuditPort,
  type PermissionPort,
  type WorkLedgerPort,
} from './ports';
import {
  decide,
  STAGE_0_BROWSER_FETCH_CAPABILITY,
} from '../permission-engine';

/** The proposing actor. STAR proposes; Daniel approves. STAR
 *  never grants, and the gate actor is STAR — approval is
 *  Daniel's, recorded on the mission, not STAR's authority. */
export const BROWSER_CHAT_ACTOR = { kind: 'star', id: 'star', verifiedIdentity: false } as const;

export type BrowserReadProposalState =
  | 'PROPOSED'
  | 'DENIED_BY_OWNER'
  | 'DECIDED_SHADOW';

export interface BrowserReadProposal {
  proposalId: string;
  url: string;
  question: string;
  proposedBy: 'star';
  proposedAt: number;
  state: BrowserReadProposalState;
  /** Allowlist preview for the approval card only. A preview
   *  pass is not a gate pass and grants nothing; the binding
   *  check is gate step 4 after Daniel approves. */
  allowlistPreview: UrlCheck;
  /** Always null in shadow: no fetch ran, so no excerpt
   *  exists. Never fabricated. */
  excerpt: null;
  execution: 'WITHHELD_SHADOW' | 'NOT_REQUESTED';
}

export interface BrowserReadDecision {
  proposalId: string;
  url: string;
  question: string;
  ownerDecision: 'APPROVE' | 'DENY';
  decidedAt: number;
  /** Null when Daniel denied: the gate never ran, so there is
   *  no shadow verdict to report. DENIED_BY_OWNER is not
   *  WOULD_DENY and the two are never conflated. */
  verdict: 'WOULD_ALLOW' | 'WOULD_DENY' | null;
  mode: BrowserFetchClassMode;
  execution: 'WITHHELD_SHADOW' | 'REFUSED_DISABLED' | 'REFUSED' | 'NOT_REQUESTED';
  refusalCode: BrowserFetchRefusalCode | null;
  reason: string;
  missionWorkId: string | null;
  subtaskWorkId: string | null;
  /** Ledger durability label, shown as-is. PORT_STUB today. */
  ledgerDurability: string;
  /** Always null in shadow — see BrowserReadProposal.excerpt. */
  excerpt: null;
  excerptState: 'NONE_EXECUTION_WITHHELD' | 'NONE_OWNER_DENIED';
}

export interface BrowserChatPorts {
  ledger: WorkLedgerPort;
  audit: AuditPort;
}

export interface BrowserChatCounters {
  missionFetchesThisHour: number;
  actorFetchesToday: number;
  hostFetchesThisHour: number;
}

let proposalSeq = 0;

/** Create an inert proposal for Daniel's approval card.
 *  Validates shape only; runs no gate and no fetch. */
export function createBrowserReadProposal(input: {
  url: string;
  question: string;
  now?: number;
}): { proposal: BrowserReadProposal | null; error: string | null } {
  // Recorded form only: query/fragment dropped, credentials
  // replaced by a refusal marker (see browser-manager). The
  // preview check on this form yields the same verdict as the
  // original, and nothing secret reaches audit/Ledger records.
  const url = sanitizeBrowserFetchUrlForRecord(input.url);
  const question = input.question.trim();
  if (!input.url.trim()) return { proposal: null, error: 'A browser-read proposal names a URL.' };
  if (!question) return { proposal: null, error: 'A browser-read proposal names the question the read must answer.' }
  // Wave5: the question is recorded verbatim (proposal, mission
  // objective, decision record). Secret-shaped questions are
  // refused at proposal time — no proposal, nothing recorded,
  // the value never echoed in the error.
  if (containsSecretShape(question)) {
    return { proposal: null, error: 'Secret-shaped question content is refused and never recorded.' };
  };
  proposalSeq += 1;
  const now = input.now ?? Date.now();
  return {
    proposal: {
      proposalId: `browser-proposal-${now.toString(36)}-${proposalSeq}`,
      url,
      question,
      proposedBy: 'star',
      proposedAt: now,
      state: 'PROPOSED',
      allowlistPreview: checkBrowserFetchUrl(url),
      excerpt: null,
      execution: 'NOT_REQUESTED',
    },
    error: null,
  };
}

/** Permission port backed by the real F2 Engine (observe
 *  mode, enforcement OFF), bound to one approved proposal so
 *  the check presented is the exact Stage 0 shape. Any
 *  deviation — wrong actor, wrong mission, wider scope —
 *  fails the F2 shape check and maps to WOULD_DENY. */
export function createF2Stage0PermissionPort(binding: {
  missionWorkId: string;
  url: string;
}): PermissionPort {
  return {
    enforcementOff: true,
    decide(input) {
      if (input.actor.kind !== 'owner' && input.actor.kind !== 'star') {
        return {
          verdict: 'WOULD_DENY',
          wouldBe: 'DENY',
          reason: `Actor kind "${input.actor.kind}" is not the Stage 0 gate actor (owner/star) — refused.`,
          rule: 'unknown-actor',
          levelHeld: null,
          levelRequired: 'READ',
          shadowMode: true,
        };
      }
      const verdict = decide(
        {
          actor: { kind: input.actor.kind, id: input.actor.id },
          verb: 'READ',
          domain: 'browser-automation',
          resource: { kind: STAGE_0_BROWSER_FETCH_CAPABILITY, id: binding.url },
          scope: {
            scopeId: `scope-${binding.missionWorkId}`,
            actor: { kind: 'star', id: BROWSER_CHAT_ACTOR.id },
            toolSet: [STAGE_0_BROWSER_FETCH_CAPABILITY],
            accessKinds: ['READ'],
            missionBinding: binding.missionWorkId,
            notBeforeMs: null,
            notAfterMs: null,
          },
          authority: { kind: 'approval-card', ref: binding.missionWorkId },
          context: {
            workId: binding.missionWorkId,
            missionId: binding.missionWorkId,
            callingComponent: 'Browser Manager',
          },
        },
        [],
        { mode: 'observe' },
        { capabilityName: STAGE_0_BROWSER_FETCH_CAPABILITY, capabilityPermissionClass: 'READ' },
      );
      return {
        verdict: verdict.verdict === 'ALLOW' ? 'ALLOW' : 'WOULD_DENY',
        wouldBe: verdict.verdict === 'ALLOW' ? 'ALLOW' : 'DENY',
        reason: verdict.detail,
        rule: verdict.reason ?? 'STAGE_0_SHAPE',
        levelHeld: verdict.levelHeld,
        levelRequired: verdict.levelRequired,
        shadowMode: true,
      };
    },
  };
}

/** Daniel's decision on a proposal. APPROVE runs the designed
 *  gate + Ledger + Audit path in shadow; DENY records the
 *  refusal in audit and never runs the gate. Either way no
 *  live fetch runs and no excerpt exists. */
export function decideBrowserReadProposal(
  proposal: BrowserReadProposal,
  ownerDecision: 'APPROVE' | 'DENY',
  ports: BrowserChatPorts,
  counters: BrowserChatCounters,
  now: number = Date.now(),
): BrowserReadDecision {
  const classState = getBrowserFetchClassState();
  // Union Wave6+Wave8: a proposal object is caller-supplied
  // data, not proof createBrowserReadProposal ran, so the
  // recordable form is re-derived here. Wave8: a forged
  // proposal cannot smuggle credentials or a secret-shaped
  // question/id into mission, Ledger, or Audit records on
  // either decision path, and a secret-shaped question on
  // APPROVE is refused before any mission/gate runs. Wave6:
  // the secret test and record masking are percent-encoding
  // aware (containsSecretShape/recordSafeText layered over
  // recordSafeBrowserText), so an encoded credential is
  // refused/masked exactly like a raw one. Shadow only:
  // no live fetch on any path.
  const recordUrl = sanitizeBrowserFetchUrlForRecord(proposal.url);
  const recordProposalId = recordSafeText(recordSafeBrowserText(proposal.proposalId));
  const secretQuestion = containsSecretShape(proposal.question);
  const recordQuestion = recordSafeText(recordSafeBrowserText(proposal.question));
  // allowlistVersion is caller-supplied too: a forged string
  // value is masked like every other record field; the real
  // numeric version passes through unchanged.
  const recordAllowlistVersion = recordSafeText(
    recordSafeBrowserText(String(proposal.allowlistPreview?.allowlistVersion ?? '(unrecorded)')),
  );
  if (ownerDecision === 'APPROVE' && secretQuestion) {
    ports.audit.emit({
      envelope: {
        who: 'owner', whichBot: 'star', whatTask: recordProposalId,
        whichCapability: 'browser-fetch', whichData: recordUrl,
        whatAuthority: 'owner approval in chat area',
        whatItCost: 'UNMEASURED — no measured spend',
        whatResult: 'WOULD_DENY — REFUSED_SECRET_SHAPED; secret-shaped question refused and never recorded, gate not run, no fetch.',
      },
      action: 'BROWSER_FETCH',
      target: { kind: 'browserFetch', url: recordUrl, allowlistVersion: recordAllowlistVersion },
      result: 'DENIED',
      reason: 'Secret-shaped question content is refused and never recorded.',
      approval: null, gateType: 'Confirmation',
    });
    return {
      proposalId: recordProposalId, url: recordUrl, question: recordQuestion,
      ownerDecision, decidedAt: now, verdict: 'WOULD_DENY', mode: classState.mode,
      execution: 'REFUSED', refusalCode: 'REFUSED_SECRET_SHAPED',
      reason: 'Secret-shaped question content is refused and never recorded.',
      missionWorkId: null, subtaskWorkId: null,
      ledgerDurability: ports.ledger.durability, excerpt: null,
      excerptState: 'NONE_EXECUTION_WITHHELD',
    };
  }
  if (ownerDecision === 'DENY') {
    ports.audit.emit({
      envelope: {
        who: 'owner',
        whichBot: 'star',
        whatTask: recordProposalId,
        whichCapability: 'browser-fetch',
        whichData: recordUrl,
        whatAuthority: 'owner denial in chat area',
        whatItCost: 'UNMEASURED — no measured spend',
        whatResult: 'DENIED_BY_OWNER — proposal refused by Daniel; gate not run, no fetch, no excerpt.',
      },
      action: 'BROWSER_FETCH',
      target: { kind: 'browserFetch', url: recordUrl, allowlistVersion: recordAllowlistVersion },
      result: 'DENIED',
      reason: 'Daniel denied the browser-read proposal in the chat area. Gate not run; nothing fetched.',
      approval: null,
      gateType: 'Confirmation',
    });
    return {
      proposalId: recordProposalId,
      url: recordUrl,
      question: recordQuestion,
      ownerDecision,
      decidedAt: now,
      verdict: null,
      mode: classState.mode,
      execution: 'NOT_REQUESTED',
      refusalCode: null,
      reason: 'Denied by Daniel — gate not run, nothing fetched, no excerpt.',
      missionWorkId: null,
      subtaskWorkId: null,
      ledgerDurability: ports.ledger.durability,
      excerpt: null,
      excerptState: 'NONE_OWNER_DENIED',
    };
  }

  // Daniel approved: the approval creates the mission the gate
  // binds to. The mission names this exact fetch; approval is
  // Daniel's, recorded here, never STAR's.
  const mission = ports.ledger.createWorkItem({
    kind: 'MISSION',
    title: `Browser read (Stage 0 shadow) — ${recordUrl.slice(0, 80)}`,
    objective: `Answer by governed read-only browser.fetch, shadow/observe: ${recordQuestion}`,
    originatingInstruction: `Daniel approved browser-read proposal ${recordProposalId} in the STAR chat area.`,
    instructionSource: 'DANIEL_DIRECT',
    capabilitiesRequired: ['browser-fetch'],
    permissionLevel: 'READ',
    permissionDomain: 'Browser Automation',
    createdBy: { actorKind: 'owner', actorId: 'owner', sessionRef: null, tokenRef: null },
  });

  const result = requestBrowserFetch(
    ports.ledger,
    ports.audit,
    createF2Stage0PermissionPort({ missionWorkId: mission.workId, url: recordUrl }),
    {
      actor: { ...BROWSER_CHAT_ACTOR },
      missionWorkId: mission.workId,
      missionApproved: true,
      missionNamesThisFetch: true,
      url: recordUrl,
      scope: {
        actor: BROWSER_CHAT_ACTOR.id,
        toolSet: ['browser-fetch'],
        accessKinds: ['READ'],
        missionBinding: mission.workId,
        notBefore: null,
        notAfter: null,
        revoked: false,
      },
      counters,
      question: recordQuestion,
      originatingInstruction: `Daniel approved browser-read proposal ${recordProposalId} in the STAR chat area.`,
      instructionSource: 'DANIEL_DIRECT',
    },
  );

  return {
    proposalId: recordProposalId,
    url: recordUrl,
    question: recordQuestion,
    ownerDecision,
    decidedAt: now,
    verdict: result.verdict,
    mode: result.mode,
    execution: result.execution,
    refusalCode: result.refusalCode,
    reason: result.reason,
    missionWorkId: mission.workId,
    subtaskWorkId: result.subtaskWorkId,
    ledgerDurability: ports.ledger.durability,
    excerpt: null,
    excerptState: 'NONE_EXECUTION_WITHHELD',
  };
}

/** Session record for the chat surface: one in-page ledger
 *  stub + the real chained audit port + decision history +
 *  session counters (estimates, labelled as such — Resource
 *  State does not measure them server-side). Survives the
 *  STAR panel closing; dies with the tab, like every in-page
 *  record. The audit entries themselves persist in the
 *  hash-chained trail. */
export interface BrowserChatSession {
  ports: BrowserChatPorts;
  history: BrowserReadDecision[];
  approvedThisSession: number;
  approvedByHost: Record<string, number>;
}

let session: BrowserChatSession | null = null;

export function getBrowserChatSession(): BrowserChatSession {
  if (!session) {
    session = {
      ports: {
        ledger: createInMemoryWorkLedgerPort(),
        audit: createChainedAuditPort(),
      },
      history: [],
      approvedThisSession: 0,
      approvedByHost: {},
    };
  }
  return session;
}

/** Session counters for gate step 6. Estimates by
 *  construction — the ruled limits are governance shape
 *  until Resource State measures them. */
export function browserChatCounters(sessionState: BrowserChatSession, url: string): BrowserChatCounters {
  let host = '';
  try {
    host = new URL(url).hostname;
  } catch {
    host = '';
  }
  return {
    missionFetchesThisHour: 0,
    actorFetchesToday: sessionState.approvedThisSession,
    hostFetchesThisHour: host ? (sessionState.approvedByHost[host] ?? 0) : 0,
  };
}

export function recordBrowserChatDecision(
  sessionState: BrowserChatSession,
  decision: BrowserReadDecision,
): void {
  sessionState.history = [decision, ...sessionState.history].slice(0, 20);
  if (decision.ownerDecision === 'APPROVE') {
    sessionState.approvedThisSession += 1;
    try {
      const host = new URL(decision.url).hostname;
      // Wave8: session state keys only the two allowlisted hosts;
      // an arbitrary (possibly credential-shaped) host is never
      // retained as a record key.
      if (host === 'github.com' || host === 'raw.githubusercontent.com') {
        sessionState.approvedByHost[host] = (sessionState.approvedByHost[host] ?? 0) + 1;
      }
    } catch {
      // Unparseable URL: no host counter to advance. The gate
      // already recorded its WOULD_DENY.
    }
  }
}

export { BROWSER_FETCH_RATE_LIMITS, getBrowserFetchClassState };

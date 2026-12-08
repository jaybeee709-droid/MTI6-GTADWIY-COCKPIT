// Chat-area Browser surface test (Daniel, 2026-12-08 08:38 EST).
//
// Propose → Daniel approves/denies → Stage 0 shadow verdict.
// Checks: proposal is inert (no gate, no excerpt); approval of
// an in-scope read records WOULD_ALLOW with execution withheld,
// Ledger mission+subtask and BROWSER_FETCH audit, excerpt null;
// off-list approval records WOULD_DENY; owner denial records
// audit, runs no gate, and is not conflated with WOULD_DENY;
// F2-backed permission port refuses non-gate actors; quota
// counters (estimates) refuse at the ruled cap; session
// history/counters advance honestly.
//
// Run:  node scripts/browser-chat-surface-test.mjs

import {
  installLocalStorageShim,
  loadBundled,
  makeChecks,
  finish,
  freshPorts,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();

const ports = await loadBundled('src/workforce/ports.ts', 'ports');
const surface = await loadBundled('src/workforce/browser-chat-surface.ts', 'browser-chat-surface');

const { check, report } = makeChecks('browser-chat-surface');
const zero = { missionFetchesThisHour: 0, actorFetchesToday: 0, hostFetchesThisHour: 0 };
const IN_SCOPE = 'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/tree/development/src';

// Proposal shape validation.
check('proposal without URL refused', surface.createBrowserReadProposal({ url: ' ', question: 'q?' }).proposal === null);
check('proposal without question refused', surface.createBrowserReadProposal({ url: IN_SCOPE, question: ' ' }).proposal === null);
const { proposal } = surface.createBrowserReadProposal({ url: IN_SCOPE, question: 'What is in src?' });
check('in-scope proposal created PROPOSED with preview pass', proposal.state === 'PROPOSED' && proposal.allowlistPreview.ok === true);
check('proposal carries no excerpt and no execution', proposal.excerpt === null && proposal.execution === 'NOT_REQUESTED');
const { proposal: offList } = surface.createBrowserReadProposal({ url: 'https://example.com/page', question: 'What is there?' });
check('off-list proposal preview refuses (preview only, still proposable)', offList.allowlistPreview.ok === false && offList.allowlistPreview.code === 'REFUSED_OFF_ALLOWLIST');

// Approve in-scope: WOULD_ALLOW, withheld, recorded, no excerpt.
{
  const { ledger, audit } = freshPorts(ports);
  const d = surface.decideBrowserReadProposal(proposal, 'APPROVE', { ledger, audit }, zero);
  check('approved in-scope read verdict WOULD_ALLOW', d.verdict === 'WOULD_ALLOW');
  check('execution withheld, excerpt null, excerpt state honest', d.execution === 'WITHHELD_SHADOW' && d.excerpt === null && d.excerptState === 'NONE_EXECUTION_WITHHELD');
  check('mission + subtask recorded in ledger port', (() => {
    const mission = ledger.getWorkItem(d.missionWorkId);
    const sub = ledger.getWorkItem(d.subtaskWorkId);
    return mission?.kind === 'MISSION' && sub?.kind === 'SUBTASK' && sub.parentWorkId === d.missionWorkId;
  })());
  check('ledger durability labelled PORT_STUB, not presented as durable', d.ledgerDurability.includes('PORT_STUB'));
  check('BROWSER_FETCH audit entry recorded with withheld execution', audit.entries.some((e) => e.action === 'BROWSER_FETCH' && e.result === 'SUCCESS' && JSON.stringify(e).includes('execution withheld')));
  check('mission approval recorded as Daniel direct', ledger.getWorkItem(d.missionWorkId)?.approvalStatus === 'APPROVED');
}

// Approve off-list: WOULD_DENY at allowlist, still recorded.
{
  const { ledger, audit } = freshPorts(ports);
  const d = surface.decideBrowserReadProposal(offList, 'APPROVE', { ledger, audit }, zero);
  check('approved off-list read verdict WOULD_DENY REFUSED_OFF_ALLOWLIST', d.verdict === 'WOULD_DENY' && d.refusalCode === 'REFUSED_OFF_ALLOWLIST');
  check('off-list refusal still recorded (subtask + audit DENIED)', d.subtaskWorkId !== null && audit.entries.some((e) => e.action === 'BROWSER_FETCH' && e.result === 'DENIED'));
  check('off-list excerpt null', d.excerpt === null);
}

// Owner denial: gate not run, verdict null, audit recorded.
{
  const { ledger, audit } = freshPorts(ports);
  const d = surface.decideBrowserReadProposal(proposal, 'DENY', { ledger, audit }, zero);
  check('owner denial verdict null (not WOULD_DENY)', d.verdict === null && d.execution === 'NOT_REQUESTED');
  check('owner denial creates no mission/subtask', d.missionWorkId === null && d.subtaskWorkId === null && ledger.listWorkItems().length === 0);
  check('owner denial audit recorded DENIED_BY_OWNER', audit.entries.some((e) => e.action === 'BROWSER_FETCH' && e.result === 'DENIED' && JSON.stringify(e).includes('DENIED_BY_OWNER')));
  check('owner denial excerpt state honest', d.excerpt === null && d.excerptState === 'NONE_OWNER_DENIED');
}

// F2-backed permission port: exact shape allows, others refuse.
{
  const port = surface.createF2Stage0PermissionPort({ missionWorkId: 'work-1', url: IN_SCOPE });
  const allow = port.decide({ actor: { kind: 'star', id: 'star' }, verb: 'READ', domain: 'Browser Automation', scopeRef: 'work-1', levelRequired: 'READ' });
  check('F2 port allows exact Stage 0 shape in observe mode', allow.verdict === 'ALLOW' && allow.shadowMode === true);
  const wrongActor = port.decide({ actor: { kind: 'worker', id: 'w-1' }, verb: 'READ', domain: 'Browser Automation', scopeRef: 'work-1', levelRequired: 'READ' });
  check('F2 port refuses non-gate actor', wrongActor.verdict === 'WOULD_DENY');
  check('F2 port enforcement OFF', port.enforcementOff === true);
}

// Quota: ruled actor cap refuses through the surface path.
{
  const { ledger, audit } = freshPorts(ports);
  const d = surface.decideBrowserReadProposal(proposal, 'APPROVE', { ledger, audit }, { ...zero, actorFetchesToday: 100 });
  check('over ruled actor quota verdict WOULD_DENY REFUSED_QUOTA', d.verdict === 'WOULD_DENY' && d.refusalCode === 'REFUSED_QUOTA');
}

// Session counters/history advance only on approval.
{
  const session = { ports: freshPorts(ports), history: [], approvedThisSession: 0, approvedByHost: {} };
  const counters = surface.browserChatCounters(session, IN_SCOPE);
  check('session counters start at zero (estimates)', counters.actorFetchesToday === 0 && counters.hostFetchesThisHour === 0);
  const d = surface.decideBrowserReadProposal(proposal, 'APPROVE', session.ports, counters);
  surface.recordBrowserChatDecision(session, d);
  const after = surface.browserChatCounters(session, IN_SCOPE);
  check('approval advances session + host counters', after.actorFetchesToday === 1 && after.hostFetchesThisHour === 1);
  check('history records the decision', session.history.length === 1 && session.history[0].verdict === 'WOULD_ALLOW');
  const denied = surface.decideBrowserReadProposal(proposal, 'DENY', session.ports, after);
  surface.recordBrowserChatDecision(session, denied);
  check('owner denial does not advance counters', surface.browserChatCounters(session, IN_SCOPE).actorFetchesToday === 1);
}

finish(report());

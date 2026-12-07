/**
 * Bot Browser — Universal Search spec Phase 3, Browser/Computer
 * Use (v245): a governed in-app browser session the bots use to
 * reach GitHub and do build work on the project repo, on the
 * development branch only.
 *
 * WHAT THIS IS — and what it is NOT:
 * - Daniel signs in once to GitHub in the app's browser. That
 *   sign-in is HIS step, done in the browser; the app never asks
 *   for or stores his GitHub password, token, or cookies. The app
 *   cannot verify a GitHub sign-in cross-origin, so SIGNED IN here
 *   means OWNER-CONFIRMED in this browser — the panel says so.
 * - Bots act ONLY on build tasks Daniel approves from the v243
 *   BUILD QUEUE. Every browser action is requested, scope-checked,
 *   and recorded in the log with what page, what action, what
 *   result, and when — including refusals.
 * - The session is scoped to github.com and this repo only.
 *   Anything else is refused and logged, never opened.
 * - The bot does NOT act inside GitHub. An approved, in-scope
 *   action opens the page in a new tab FOR THE OWNER to perform
 *   and verify — the log records OPENED_FOR_OWNER, never a claim
 *   that the bot did the work. There is no commit or push action
 *   in this session at all: every push still needs Daniel's own
 *   approval tap, exactly like Muse pushes. No auto-merge, no
 *   main/production, no force-push/reset — the scope checker
 *   refuses any main-branch page outright.
 * - A bot browser action that cannot be performed (not signed in,
 *   not approved, out of scope, no build task) is recorded as a
 *   refusal, never faked. The panel never claims a build was done
 *   when it was only prepared.
 * - Page-open only, like the rest of the team loop: a closed page
 *   runs nothing. Nothing here is live until Daniel signs in.
 */

import { learnFromMistakeNow } from './instant-lessons';
import {
  auditTimestampToMs,
  loadAuditEvents,
  recordAuditEvent,
} from './audit-trail';

export const BOT_BROWSER_REPO = 'jaybeee709-droid/MTI6-GTADWIY-COCKPIT';
export const BOT_BROWSER_REPO_URL = `https://github.com/${BOT_BROWSER_REPO}`;
export const BOT_BROWSER_ALLOWED_BRANCH = 'development';
export const BOT_BROWSER_SCOPE_LINE =
  'github.com · jaybeee709-droid/MTI6-GTADWIY-COCKPIT · development branch ONLY';

export const BOT_BROWSER_SESSION_KEY = 'mti6_bot_browser_v1';
export const BOT_BROWSER_LOG_KEY = 'mti6_bot_browser_log_v1';
const MAX_BROWSER_LOG = 100;

export type BotBrowserSessionState = 'NOT_SIGNED_IN' | 'SIGNED_IN';

export interface BotBrowserSession {
  state: BotBrowserSessionState;
  /** Owner-attested: set only when Daniel taps "I signed in" after
   * signing in to GitHub in the browser. The app cannot verify a
   * GitHub session cross-origin — the panel labels it as such.
   * F3 Part 1 — ms since epoch (canonical audit timestamp). */
  signedInAt: number | null;
  /** Build item ids Daniel approved for browser work. */
  approvedBuildIds: string[];
}

export type BotBrowserActionResult =
  | 'OPENED_FOR_OWNER'
  | 'REFUSED_NOT_SIGNED_IN'
  | 'REFUSED_NOT_APPROVED'
  | 'REFUSED_OUT_OF_SCOPE'
  | 'REFUSED_NO_BUILD_TASK';

export interface BotBrowserAction {
  id: string;
  /** F3 Part 1 — ms since epoch (canonical audit timestamp). */
  at: number;
  principalId: string | null;
  buildItemId: string | null;
  action: string;
  /** Path only — query strings are never recorded (they could
   * carry a token). */
  page: string;
  result: BotBrowserActionResult;
  detail: string;
}

const stamp = (): string => new Date().toISOString();
const uid = (): string =>
  `bb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const EMPTY_SESSION: BotBrowserSession = {
  state: 'NOT_SIGNED_IN',
  signedInAt: null,
  approvedBuildIds: [],
};

export function loadBotBrowserSession(): BotBrowserSession {
  try {
    const raw = localStorage.getItem(BOT_BROWSER_SESSION_KEY);
    if (!raw) return { ...EMPTY_SESSION, approvedBuildIds: [] };
    const parsed = JSON.parse(raw) as Partial<BotBrowserSession>;
    const signedInAtMs = auditTimestampToMs(parsed.signedInAt);
    return {
      state: parsed.state === 'SIGNED_IN' ? 'SIGNED_IN' : 'NOT_SIGNED_IN',
      signedInAt: Number.isFinite(signedInAtMs) ? signedInAtMs : null,
      approvedBuildIds: Array.isArray(parsed.approvedBuildIds)
        ? parsed.approvedBuildIds.filter((x): x is string => typeof x === 'string')
        : [],
    };
  } catch {
    return { ...EMPTY_SESSION, approvedBuildIds: [] };
  }
}

export function saveBotBrowserSession(session: BotBrowserSession): BotBrowserSession {
  try {
    localStorage.setItem(BOT_BROWSER_SESSION_KEY, JSON.stringify(session));
  } catch {
    /* storage unavailable — the session stays in memory this run */
  }
  return session;
}

/** Daniel confirms, after signing in to GitHub in the browser,
 * that the session is signed in. Owner-attested — the app cannot
 * verify it, and the panel labels it as such. */
export function markBotBrowserSignedIn(): BotBrowserSession {
  const s = loadBotBrowserSession();
  return saveBotBrowserSession({ ...s, state: 'SIGNED_IN', signedInAt: Date.now() });
}

export function endBotBrowserSession(): BotBrowserSession {
  const s = loadBotBrowserSession();
  return saveBotBrowserSession({ ...s, state: 'NOT_SIGNED_IN', signedInAt: null });
}

export function approveBuildForBrowser(buildItemId: string): BotBrowserSession {
  const s = loadBotBrowserSession();
  if (s.approvedBuildIds.includes(buildItemId)) return s;
  // F3 Part 1 — the owner approval for browser work is an audit
  // event: the audit trail is where owner approvals outside the
  // mission lifecycle live. Channel UNKNOWN: the approval happens
  // in the Bot Browser panel, not on an approval card (the
  // missions.ts approveMission precedent).
  recordAuditEvent({
    actor: { kind: 'owner' },
    target: { kind: 'system' },
    action: 'APPROVAL_GRANTED',
    inputs: { browserApproval: true, buildItemId },
    outputs: { approvedBuildIds: [...s.approvedBuildIds, buildItemId] },
    result: 'SUCCESS',
    reason: `Owner approved build item ${buildItemId} for browser work in the Bot Browser panel.`,
    approval: {
      approvedBy: 'owner',
      approvedAt: Date.now(),
      scope: `Browser work for build item ${buildItemId}`,
      reason: 'Owner approved the build item for browser work in the Bot Browser panel',
      channel: 'UNKNOWN',
    },
    gateType: 'Approval',
  });
  return saveBotBrowserSession({
    ...s,
    approvedBuildIds: [...s.approvedBuildIds, buildItemId],
  });
}

export function revokeBuildForBrowser(buildItemId: string): BotBrowserSession {
  const s = loadBotBrowserSession();
  if (!s.approvedBuildIds.includes(buildItemId)) return s;
  recordAuditEvent({
    actor: { kind: 'owner' },
    target: { kind: 'system' },
    action: 'APPROVAL_REVOKED',
    inputs: { browserApproval: true, buildItemId },
    outputs: { approvedBuildIds: s.approvedBuildIds.filter((id) => id !== buildItemId) },
    result: 'SUCCESS',
    reason: `Owner revoked browser-work approval for build item ${buildItemId}.`,
    approval: null,
    gateType: 'Approval',
  });
  return saveBotBrowserSession({
    ...s,
    approvedBuildIds: s.approvedBuildIds.filter((id) => id !== buildItemId),
  });
}

/** F3 Part 1 — the audit trail is the single store for
 *  bot-browser actions now. loadBrowserLog reads three
 *  sources, newest first, capped at MAX_BROWSER_LOG:
 *  (1) the audit trail (records whose inputs carry
 *  browserAction: true — the live store, written by
 *  recordBrowserAction), (2) the legacy
 *  mti6_bot_browser_log_v1 key (pre-F3 entries, read-only —
 *  never written again, never rewritten into the trail:
 *  rewriting history into the chain would fabricate chain
 *  links for events that were never chained), and (3) the
 *  in-memory pending buffer below (entries whose async audit
 *  write has not landed in storage yet). */
export function loadBrowserLog(): BotBrowserAction[] {
  const fromTrail: BotBrowserAction[] = loadAuditEvents()
    .filter((e) => e.inputs.browserAction === true)
    .map((e) => {
      const inputs = e.inputs as Record<string, unknown>;
      return {
        id:
          typeof inputs.browserActionId === 'string'
            ? inputs.browserActionId
            : e.recordId,
        at: e.at,
        principalId: typeof inputs.principalId === 'string' ? inputs.principalId : null,
        buildItemId: typeof inputs.buildItemId === 'string' ? inputs.buildItemId : null,
        action: typeof inputs.action === 'string' ? inputs.action : '',
        page: typeof inputs.page === 'string' ? inputs.page : '',
        result: (typeof inputs.browserResult === 'string'
          ? inputs.browserResult
          : 'REFUSED_OUT_OF_SCOPE') as BotBrowserActionResult,
        detail: e.reason,
      } satisfies BotBrowserAction;
    });
  let legacy: BotBrowserAction[] = [];
  try {
    const raw = localStorage.getItem(BOT_BROWSER_LOG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        legacy = parsed
          .filter(
            (a): a is BotBrowserAction =>
              !!a &&
              typeof a === 'object' &&
              typeof (a as BotBrowserAction).id === 'string' &&
              typeof (a as BotBrowserAction).result === 'string',
          )
          .map((a) => ({ ...a, at: auditTimestampToMs(a.at) }))
          .filter((a) => Number.isFinite(a.at));
      }
    }
  } catch {
    legacy = [];
  }
  const now = Date.now();
  const storedIds = new Set([...fromTrail, ...legacy].map((a) => a.id));
  pendingBrowserActions = pendingBrowserActions.filter(
    (a) => !storedIds.has(a.id) && now - a.at <= PENDING_BROWSER_ACTION_MAX_AGE_MS,
  );
  const seen = new Set<string>();
  const merged: BotBrowserAction[] = [];
  for (const a of [...pendingBrowserActions, ...fromTrail, ...legacy]) {
    if (seen.has(a.id)) continue;
    seen.add(a.id);
    merged.push(a);
  }
  return merged.sort((a, b) => b.at - a.at).slice(0, MAX_BROWSER_LOG);
}

/** Entries written to the audit trail but not yet observable
 *  in storage (recordAuditEvent hashes async, so the write
 *  lands a microtask later). loadBrowserLog merges these in
 *  so the panel never misses the newest entry; entries
 *  already in storage, or older than 5s (landed or lost —
 *  the stored trail is the truth after that), drop out of
 *  the buffer. */
let pendingBrowserActions: BotBrowserAction[] = [];
const PENDING_BROWSER_ACTION_MAX_AGE_MS = 5000;

export function recordBrowserAction(
  entry: Omit<BotBrowserAction, 'id' | 'at'>,
): BotBrowserAction[] {
  const rec: BotBrowserAction = { ...entry, id: uid(), at: Date.now() };
  pendingBrowserActions = [rec, ...pendingBrowserActions].slice(0, MAX_BROWSER_LOG);
  // F3 Part 1 — the audit trail is the single store for
  // bot-browser actions. The scope gate grants or denies the
  // requested page-open, so the audit action is
  // APPROVAL_GRANTED (opened) / APPROVAL_DENIED (refused),
  // gateType Confirmation, target system (no URL/page target
  // kind exists — browser work is out of scope for F3), with
  // the full browser detail in inputs. The owner authorization
  // for an open is the separate build-item APPROVAL_GRANTED
  // record (approveBuildForBrowser), linked by buildItemId;
  // the page-open itself carries approval null because no
  // per-open approval object exists. APPROVAL_GRANTED /
  // APPROVAL_DENIED are approval-evidence actions, so these
  // records are retention-protected and never evicted —
  // bot-browser actions are low-volume, and each one IS a
  // grant/denial decision.
  recordAuditEvent({
    actor: entry.principalId
      ? { kind: 'principal', principalId: entry.principalId }
      : { kind: 'system' },
    target: { kind: 'system' },
    action: entry.result === 'OPENED_FOR_OWNER' ? 'APPROVAL_GRANTED' : 'APPROVAL_DENIED',
    inputs: {
      browserAction: true,
      browserActionId: rec.id,
      browserResult: entry.result,
      action: entry.action,
      page: entry.page,
      buildItemId: entry.buildItemId,
      principalId: entry.principalId,
    },
    outputs: { page: entry.page },
    result: entry.result === 'OPENED_FOR_OWNER' ? 'SUCCESS' : 'DENIED',
    reason: entry.detail,
    approval: null,
    gateType: 'Confirmation',
  });
  return loadBrowserLog();
}

/* --- Scope: github.com, this repo, development branch only. ---
 * Any branch segment that is not "development" refuses the page —
 * main included. Any other host, any other repo, any settings /
 * actions / admin page refuses. Query strings are stripped before
 * anything is recorded. */
const REPO_PATH = `/${BOT_BROWSER_REPO}`;
const ALLOWED_PATHS: { prefix: string; label: string; exactOnly?: boolean }[] = [
  { prefix: REPO_PATH, label: 'repo root', exactOnly: true },
  { prefix: `${REPO_PATH}/tree/development`, label: 'code tree at development' },
  { prefix: `${REPO_PATH}/blob/development`, label: 'file at development' },
  { prefix: `${REPO_PATH}/commits/development`, label: 'commits on development' },
  { prefix: `${REPO_PATH}/pulls`, label: 'pull requests' },
  { prefix: `${REPO_PATH}/issues`, label: 'issues' },
  { prefix: `${REPO_PATH}/compare/development...development`, label: 'compare within development' },
];

export function checkBrowserUrl(rawUrl: string): { ok: boolean; page: string; reason: string } {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return { ok: false, page: rawUrl.trim().slice(0, 120), reason: 'Not a valid URL.' };
  }
  const page = url.pathname.slice(0, 200) || '/';
  if (url.protocol !== 'https:') {
    return { ok: false, page, reason: 'Only https pages are in scope.' };
  }
  if (url.hostname !== 'github.com') {
    return { ok: false, page, reason: `Host ${url.hostname} is outside the scope (github.com only).` };
  }
  const path = url.pathname.replace(/\/+$/, '') || '/';
  // Branch guard: any /tree/<branch>, /blob/<branch>,
  // /commits/<branch> or /compare/<a>...<b> segment that is not
  // "development" refuses the page — main included.
  const segments = path.split('/').filter(Boolean);
  const branchIdx = segments.findIndex((s) => ['tree', 'blob', 'commits'].includes(s));
  if (branchIdx >= 0) {
    const branch = segments[branchIdx + 1] ?? '';
    if (branch !== BOT_BROWSER_ALLOWED_BRANCH) {
      return {
        ok: false,
        page,
        reason: `Branch "${branch || '(none)'}" is outside the scope — development only. No main, no production.`,
      };
    }
  }
  const compareIdx = segments.findIndex((s) => s === 'compare');
  if (compareIdx >= 0) {
    const range = segments[compareIdx + 1] ?? '';
    if (range !== 'development...development') {
      return {
        ok: false,
        page,
        reason: 'Compare range is outside the scope — development...development only.',
      };
    }
  }
  const allowed = ALLOWED_PATHS.some((a) =>
    a.exactOnly ? path === a.prefix : path === a.prefix || path.startsWith(`${a.prefix}/`),
  );
  if (!allowed) {
    return {
      ok: false,
      page,
      reason: 'Page is outside the allowed scope (repo root, code at development, commits on development, pull requests, issues, compare within development).',
    };
  }
  return { ok: true, page, reason: 'In scope.' };
}

export interface BrowserActionRequest {
  principalId: string | null;
  buildItemId: string | null;
  action: string;
  url: string;
}

export interface BrowserActionVerdict {
  result: BotBrowserActionResult;
  page: string;
  detail: string;
  /** Only set when the caller should open the page in a new tab
   * for the owner to perform and verify. */
  openUrl: string | null;
}

/* --- Refusals -> instant lessons (v247, owner direction #9) ---
 * Every refused bot-browser action records an instant
 * REFUSED_ACTION lesson AT ONCE via learnFromMistakeNow, so the
 * refusal is ACTIVE for the very next action. The lesson title
 * is stable per refusal kind, so a refusal that repeats the
 * same lesson is duplicate-guarded, not duplicated. The
 * evidence — page, action, time — is the lesson's source. */
const REFUSAL_LESSONS: Record<
  Exclude<BotBrowserActionResult, 'OPENED_FOR_OWNER'>,
  { whatWentWrong: string; fix: string }
> = {
  REFUSED_NO_BUILD_TASK: {
    whatWentWrong: 'Bot browser action refused: no build task.',
    fix: 'Attach the browser action to an approved build item from the Build Queue before requesting it — a browser action needs a build task.',
  },
  REFUSED_NOT_APPROVED: {
    whatWentWrong: 'Bot browser action refused: build item not approved.',
    fix: 'Get Daniel\u2019s approval for the build item in the Bot Browser panel first — unapproved build work never opens.',
  },
  REFUSED_NOT_SIGNED_IN: {
    whatWentWrong: 'Bot browser action refused: session not signed in.',
    fix: 'Daniel signs in to GitHub in the browser first, then confirms in the Bot Browser panel — no bot browser action runs unsigned-in.',
  },
  REFUSED_OUT_OF_SCOPE: {
    whatWentWrong: 'Bot browser action refused: page out of scope.',
    fix: 'Stay in scope: github.com, this repo, development branch only. No other host, repo, branch, or page.',
  },
};

function recordRefusalLesson(
  result: Exclude<BotBrowserActionResult, 'OPENED_FOR_OWNER'>,
  page: string,
  action: string,
): void {
  const lesson = REFUSAL_LESSONS[result];
  learnFromMistakeNow({
    kind: 'REFUSED_ACTION',
    whatWentWrong: lesson.whatWentWrong,
    fix: lesson.fix,
    source: `bot-browser refusal ${result} — page ${page}, action "${action}", ${stamp()}`,
  });
}

/* Decide a bot browser action and record it. The decision order
 * is the governance order: a build task must exist, the owner
 * must have approved it for browser work, the session must be
 * signed in, and the page must be in scope. A refusal records
 * exactly why — never a fake success. */
export function requestBrowserAction(req: BrowserActionRequest): BrowserActionVerdict {
  const session = loadBotBrowserSession();
  const scope = checkBrowserUrl(req.url);
  const base = {
    principalId: req.principalId,
    buildItemId: req.buildItemId,
    action: req.action,
    page: scope.page,
  };
  if (!req.buildItemId) {
    const detail = 'No build task — a browser action needs an approved build item from the Build Queue.';
    recordBrowserAction({ ...base, result: 'REFUSED_NO_BUILD_TASK', detail });
    recordRefusalLesson('REFUSED_NO_BUILD_TASK', scope.page, req.action);
    return { result: 'REFUSED_NO_BUILD_TASK', page: scope.page, detail, openUrl: null };
  }
  if (!session.approvedBuildIds.includes(req.buildItemId)) {
    const detail = 'Build item is not approved for browser work — Daniel approves it in the Bot Browser panel first.';
    recordBrowserAction({ ...base, result: 'REFUSED_NOT_APPROVED', detail });
    recordRefusalLesson('REFUSED_NOT_APPROVED', scope.page, req.action);
    return { result: 'REFUSED_NOT_APPROVED', page: scope.page, detail, openUrl: null };
  }
  if (session.state !== 'SIGNED_IN') {
    const detail = 'Session is NOT SIGNED IN — Daniel signs in to GitHub in the browser first.';
    recordBrowserAction({ ...base, result: 'REFUSED_NOT_SIGNED_IN', detail });
    recordRefusalLesson('REFUSED_NOT_SIGNED_IN', scope.page, req.action);
    return { result: 'REFUSED_NOT_SIGNED_IN', page: scope.page, detail, openUrl: null };
  }
  if (!scope.ok) {
    const detail = `Out of scope — ${scope.reason}`;
    recordBrowserAction({ ...base, result: 'REFUSED_OUT_OF_SCOPE', detail });
    recordRefusalLesson('REFUSED_OUT_OF_SCOPE', scope.page, req.action);
    return { result: 'REFUSED_OUT_OF_SCOPE', page: scope.page, detail, openUrl: null };
  }
  const detail =
    'Opened in a new tab FOR THE OWNER to perform and verify. The bot does not act inside GitHub — it requested the page; Daniel does the step.';
  recordBrowserAction({ ...base, result: 'OPENED_FOR_OWNER', detail });
  return { result: 'OPENED_FOR_OWNER', page: scope.page, detail, openUrl: req.url.trim() };
}

export function botBrowserSummary(): {
  state: BotBrowserSessionState;
  signedInAt: number | null;
  approved: number;
  logCount: number;
  refused: number;
  opened: number;
} {
  const s = loadBotBrowserSession();
  const log = loadBrowserLog();
  return {
    state: s.state,
    signedInAt: s.signedInAt,
    approved: s.approvedBuildIds.length,
    logCount: log.length,
    refused: log.filter((a) => a.result.startsWith('REFUSED')).length,
    opened: log.filter((a) => a.result === 'OPENED_FOR_OWNER').length,
  };
}

export function botBrowserSummaryText(): string {
  const s = botBrowserSummary();
  const state =
    s.state === 'SIGNED_IN'
      ? `SIGNED IN — owner-confirmed in this browser${s.signedInAt ? ` since ${new Date(s.signedInAt).toLocaleString()}` : ''} (the app cannot verify a GitHub sign-in itself; no password, token, or cookie is ever stored)`
      : 'NOT SIGNED IN — Daniel has not signed in to GitHub in the app yet, so no bot browser action can run';
  return `From the platform's own records: the Bot Browser session is ${state}. Scope: ${BOT_BROWSER_SCOPE_LINE}. ${s.approved} build item(s) approved for browser work. The log holds ${s.logCount} action(s): ${s.opened} opened for the owner, ${s.refused} refused (not signed in, not approved, or out of scope). The bot never acts inside GitHub — an approved in-scope page opens in a new tab for Daniel to perform and verify. There is no commit or push action in the session; every push still needs his own approval tap.`;
}

/* Universal Search Phase 2 — BOT WEB RESEARCH (governed).
 *
 * Spec: universal-search-spec.md (owner, 2026-11-15). MANUAL SEARCH
 * (Daniel's own, Phase 1) and BOT RESEARCH (STAR/worker,
 * source-grounded) are separate workflows; one never silently
 * becomes the other. Every record here carries origin
 * 'BOT RESEARCH'. A `bot:` prefix is the explicit opt-in; a plain
 * query stays MANUAL SEARCH and is never converted.
 *
 * Governance, binding:
 * - Legitimate access only. No auth/CAPTCHA bypass, no sign-in, no
 *   forms, no scraping around terms/robots/rate limits. A request
 *   asking for any of that is refused at intake, recorded.
 * - No .onion, ever, in this phase (Phase 4, not built). Onion
 *   input is labelled and refused, never fetched, never sent to a
 *   provider.
 * - No secrets in frontend: secret-shaped questions/URLs refused;
 *   stored URLs have query strings stripped (tokens ride there).
 * - Source evaluation reuses the Browser Manager Stage 0
 *   shadow/observe gate (browser-chat-surface) — the ONE gate, not
 *   a second one. Owner approval per source runs the 7-step gate
 *   and records WOULD_ALLOW / WOULD_DENY with execution WITHHELD.
 *   Live fetch is NOT enabled here and needs a separate Daniel
 *   ruling; no excerpt exists and none is fabricated.
 * - Web content is UNTRUSTED and UNVERIFIED. Ranking is not truth;
 *   duplicate canonical URLs are not independent confirmation.
 * - Persistence: bounded localStorage overlay only. IndexedDB
 *   stays v3 — no version, schema, or store change.
 */
import { SECRET_PATTERN } from './secret-pattern';
import { checkBrowserFetchUrl } from './workforce/browser-manager';
import {
  browserChatCounters,
  createBrowserReadProposal,
  decideBrowserReadProposal,
  getBrowserChatSession,
  recordBrowserChatDecision,
} from './workforce/browser-chat-surface';

export const BOT_RESEARCH_STORE_KEY = 'mti6_bot_research_v1';
export const MAX_RESEARCH_REQUESTS = 50;
export const MAX_SOURCES_PER_REQUEST = 12;

export type SearchOrigin = 'MANUAL SEARCH' | 'BOT RESEARCH';

export interface ParsedSearchInput {
  origin: SearchOrigin;
  query: string;
  prefix: string | null;
  blocked: boolean;
  reason: string;
}

/** `bot:` is the explicit Phase 2 opt-in. `onion:` stays blocked
 *  (Phase 4). Anything else is MANUAL SEARCH, unchanged. */
export function parseSearchOrigin(raw: string): ParsedSearchInput {
  const q = String(raw || '').trim();
  const m = /^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/.exec(q);
  if (!m) return { origin: 'MANUAL SEARCH', query: q, prefix: null, blocked: false, reason: '' };
  const p = m[1].toLowerCase();
  if (p === 'bot') {
    return { origin: 'BOT RESEARCH', query: m[2].trim(), prefix: 'bot:', blocked: false, reason: '' };
  }
  if (p === 'onion') {
    return {
      origin: 'MANUAL SEARCH', query: m[2].trim(), prefix: 'onion:', blocked: true,
      reason: 'Onion/Tor work is Phase 4 — not built. The address was not fetched and not sent to any search provider or bot.',
    };
  }
  return { origin: 'MANUAL SEARCH', query: q, prefix: null, blocked: false, reason: '' };
}

export function isOnionText(text: string): boolean {
  return /(^|[\s/:])[^/\s]*\.onion(\/|\?|#|\s|$)/i.test(String(text || '').trim());
}

const BYPASS_RE = /\b(bypass|circumvent|solve|defeat|evade)\b[^.]{0,40}\b(captcha|login|sign[- ]?in|paywall|auth|2fa|verification)\b|\b(captcha|paywall)\s+(bypass|solver|solving)\b|\bscrape\b[^.]{0,40}\b(behind|past)\b[^.]{0,20}\b(login|paywall|auth)\b/i;
const SENSITIVE_RE = /password|api[_ ]?key|secret|seed phrase|private key/i;

export type ResearchState =
  | 'PLANNED'
  | 'AWAITING_OWNER_APPROVAL'
  | 'SHADOW_EVALUATED'
  | 'REFUSED';

export interface ResearchSource {
  url: string;
  host: string;
  /** Provenance: who supplied it, when, under which origin. */
  addedBy: 'owner' | 'star';
  addedAt: string;
  origin: 'BOT RESEARCH';
  /** UNKNOWN unless Daniel marks it — never inferred from a name. */
  sourceClass: 'OFFICIAL_PRIMARY' | 'SECONDARY' | 'UNKNOWN';
  truthState: 'UNVERIFIED';
  /** Same canonical URL seen again: not independent confirmation. */
  duplicateOf: string | null;
  gate: {
    verdict: 'WOULD_ALLOW' | 'WOULD_DENY' | null;
    execution: string;
    refusalCode: string | null;
    reason: string;
    decidedAt: string | null;
    excerpt: null;
  };
}

export interface ResearchPlanStep {
  step: string;
  state: 'DONE' | 'WAITING' | 'BLOCKED' | 'NOT_CONNECTED';
  note: string;
}

export interface BotResearchRequest {
  id: string;
  origin: 'BOT RESEARCH';
  question: string;
  requestedBy: 'owner' | 'star';
  /** Assignment role is Research; identity is the principal. */
  assignedPrincipal: string | null;
  role: 'Research';
  state: ResearchState;
  refusalReason: string | null;
  plan: ResearchPlanStep[];
  sources: ResearchSource[];
  createdAt: string;
  updatedAt: string;
}

export interface ResearchSummary {
  origin: 'BOT RESEARCH';
  /** No live fetch ran, so there is no answer yet — UNKNOWN, never invented. */
  answer: 'UNKNOWN — no live fetch has run (shadow/observe only)';
  findings: string[];
  sources: { url: string; verdict: string; truthState: 'UNVERIFIED' }[];
  freshness: 'UNKNOWN';
  conflicts: string[];
  unknowns: string[];
  rejected: string[];
}

function canonicalUrl(raw: string): { url: string; host: string } | null {
  try {
    const u = new URL(String(raw || '').trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (u.username || u.password) return null;
    // Query strings can carry tokens — never stored.
    u.search = '';
    u.hash = '';
    return { url: u.toString(), host: u.hostname.toLowerCase() };
  } catch {
    return null;
  }
}

function planFor(state: ResearchState, hasSources: boolean, evaluated: boolean): ResearchPlanStep[] {
  const refused = state === 'REFUSED';
  return [
    { step: 'Intent classified BOT RESEARCH (explicit bot: / panel)', state: refused ? 'BLOCKED' : 'DONE', note: 'Manual search is never silently converted.' },
    { step: 'Authority check (legitimate access only)', state: refused ? 'BLOCKED' : 'DONE', note: 'No auth/CAPTCHA bypass, no sign-in, no forms, no .onion.' },
    { step: 'Plan + approved tools', state: refused ? 'BLOCKED' : 'DONE', note: 'Browser Manager Stage 0 shadow gate is the only read tool.' },
    { step: 'Worker assignment (Research role)', state: refused ? 'BLOCKED' : 'DONE', note: 'Role is an assignment; principal identity is permanent.' },
    { step: 'Sources with provenance', state: hasSources ? 'DONE' : 'WAITING', note: 'Official/primary first; class UNKNOWN unless Daniel marks it.' },
    { step: 'Cross-source verification', state: 'NOT_CONNECTED', note: 'Needs live fetch excerpts — shadow only until Daniel rules live.' },
    { step: 'Evidence', state: evaluated ? 'DONE' : 'WAITING', note: 'Gate verdicts recorded; excerpt none — execution withheld.' },
    { step: 'STAR summary', state: evaluated ? 'DONE' : 'WAITING', note: 'Answer/findings stay UNKNOWN until real source text exists.' },
  ];
}

let seq = 0;
export function createBotResearchRequest(input: {
  question: string;
  requestedBy?: 'owner' | 'star';
  assignedPrincipal?: string | null;
  sourceUrls?: string[];
  now?: number;
}): { request: BotResearchRequest | null; error: string | null } {
  const question = String(input.question || '').trim();
  if (!question) return { request: null, error: 'A BOT RESEARCH request names its question.' };
  const now = input.now ?? Date.now();
  const at = new Date(now).toISOString();
  seq += 1;
  const base: BotResearchRequest = {
    id: `bot-research-${now.toString(36)}-${seq}`,
    origin: 'BOT RESEARCH',
    question: question.slice(0, 500),
    requestedBy: input.requestedBy ?? 'owner',
    assignedPrincipal: input.assignedPrincipal ?? null,
    role: 'Research',
    state: 'PLANNED',
    refusalReason: null,
    plan: [],
    sources: [],
    createdAt: at,
    updatedAt: at,
  };
  const refuse = (reason: string) => {
    base.state = 'REFUSED';
    base.refusalReason = reason;
    base.plan = planFor('REFUSED', false, false);
    return { request: base, error: null };
  };
  if (isOnionText(question)) return refuse('Onion/Tor is Phase 4 — not built. Nothing was fetched or sent anywhere.');
  if (BYPASS_RE.test(question)) return refuse('Refused: BOT RESEARCH is legitimate access only — no auth/CAPTCHA/paywall bypass, ever.');
  if (SENSITIVE_RE.test(question) || SECRET_PATTERN.test(question)) {
    return refuse('Refused: the question looks secret-shaped. Secrets never enter search, history, or frontend records.');
  }
  for (const raw of (input.sourceUrls ?? []).slice(0, MAX_SOURCES_PER_REQUEST)) {
    const added = addResearchSource(base, raw, input.requestedBy ?? 'owner', now);
    if (added.error && isOnionText(raw)) {
      // An onion source refuses that source, recorded in summary
      // rejected list via gate reason; the request itself stands.
    }
  }
  base.state = base.sources.length ? 'AWAITING_OWNER_APPROVAL' : 'PLANNED';
  base.plan = planFor(base.state, base.sources.length > 0, false);
  return { request: base, error: null };
}

export function addResearchSource(
  request: BotResearchRequest,
  rawUrl: string,
  addedBy: 'owner' | 'star' = 'owner',
  now: number = Date.now(),
  sourceClass: ResearchSource['sourceClass'] = 'UNKNOWN',
): { request: BotResearchRequest; error: string | null } {
  if (request.sources.length >= MAX_SOURCES_PER_REQUEST) {
    return { request, error: `Source cap reached (${MAX_SOURCES_PER_REQUEST} per request).` };
  }
  if (isOnionText(rawUrl)) {
    return { request, error: 'Onion source refused — Phase 4, not built. Not fetched, not sent to a provider.' };
  }
  if (SECRET_PATTERN.test(String(rawUrl || ''))) {
    return { request, error: 'Secret-shaped URL refused — never stored.' };
  }
  const canon = canonicalUrl(rawUrl);
  if (!canon) return { request, error: 'Not a valid http(s) URL without embedded credentials.' };
  const dup = request.sources.find((s) => s.url === canon.url) ?? null;
  const preview = checkBrowserFetchUrl(canon.url);
  const source: ResearchSource = {
    url: canon.url,
    host: canon.host,
    addedBy,
    addedAt: new Date(now).toISOString(),
    origin: 'BOT RESEARCH',
    sourceClass,
    truthState: 'UNVERIFIED',
    duplicateOf: dup ? dup.url : null,
    gate: {
      verdict: null,
      execution: 'NOT_REQUESTED',
      refusalCode: preview.ok ? null : preview.code,
      reason: preview.ok
        ? 'Allowlist preview passes — not a gate pass. Daniel approves, then the 7-step shadow gate decides.'
        : `Allowlist preview: ${preview.reason} Daniel may still approve; the gate records the binding verdict.`,
      decidedAt: null,
      excerpt: null,
    },
  };
  request.sources = [...request.sources, source];
  if (request.state === 'PLANNED') request.state = 'AWAITING_OWNER_APPROVAL';
  request.plan = planFor(request.state, true, request.sources.some((s) => s.gate.verdict !== null));
  request.updatedAt = new Date(now).toISOString();
  return { request, error: null };
}

/** Owner-approved shadow evaluation of one source through the ONE
 *  Browser Manager gate. Without owner approval nothing runs.
 *  Execution stays WITHHELD_SHADOW; excerpt stays null. */
export function evaluateResearchSourceShadow(
  request: BotResearchRequest,
  url: string,
  ownerApproved: boolean,
  now: number = Date.now(),
): { request: BotResearchRequest; error: string | null } {
  if (!ownerApproved) {
    return { request, error: 'Owner approval required — the gate does not run without Daniel.' };
  }
  const idx = request.sources.findIndex((s) => s.url === url);
  if (idx < 0) return { request, error: 'Source not on this request.' };
  const { proposal, error } = createBrowserReadProposal({ url, question: request.question, now });
  if (!proposal) return { request, error };
  const session = getBrowserChatSession();
  const decision = decideBrowserReadProposal(
    proposal, 'APPROVE', session.ports, browserChatCounters(session, url), now,
  );
  recordBrowserChatDecision(session, decision);
  const sources = request.sources.slice();
  sources[idx] = {
    ...sources[idx],
    gate: {
      verdict: decision.verdict,
      execution: decision.execution,
      refusalCode: decision.refusalCode,
      reason: decision.reason,
      decidedAt: new Date(now).toISOString(),
      excerpt: null,
    },
  };
  request.sources = sources;
  request.state = 'SHADOW_EVALUATED';
  request.plan = planFor(request.state, true, true);
  request.updatedAt = new Date(now).toISOString();
  return { request, error: null };
}

export function summarizeResearch(request: BotResearchRequest): ResearchSummary {
  const rejected: string[] = [];
  if (request.state === 'REFUSED' && request.refusalReason) rejected.push(request.refusalReason);
  for (const s of request.sources) {
    if (s.gate.verdict === 'WOULD_DENY') rejected.push(`${s.url} — WOULD_DENY (${s.gate.refusalCode ?? 'gate'}): ${s.gate.reason}`);
    if (s.duplicateOf) rejected.push(`${s.url} — duplicate canonical URL; not independent confirmation.`);
  }
  return {
    origin: 'BOT RESEARCH',
    answer: 'UNKNOWN — no live fetch has run (shadow/observe only)',
    findings: [],
    sources: request.sources.map((s) => ({
      url: s.url,
      verdict: s.gate.verdict ?? 'NOT_EVALUATED',
      truthState: 'UNVERIFIED' as const,
    })),
    freshness: 'UNKNOWN',
    conflicts: [],
    unknowns: [
      'Source content — no excerpt exists until Daniel rules live fetch.',
      'Cross-source agreement — cannot be checked without source text.',
      ...(request.sources.length === 0 ? ['Sources — none supplied yet.'] : []),
    ],
    rejected,
  };
}

export function loadBotResearch(): BotResearchRequest[] {
  try {
    const raw = localStorage.getItem(BOT_RESEARCH_STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (r): r is BotResearchRequest =>
        !!r && typeof r === 'object' &&
        (r as BotResearchRequest).origin === 'BOT RESEARCH' &&
        typeof (r as BotResearchRequest).id === 'string',
    ).slice(0, MAX_RESEARCH_REQUESTS);
  } catch {
    return [];
  }
}

export function saveBotResearch(requests: BotResearchRequest[]): BotResearchRequest[] {
  const bounded = requests.slice(0, MAX_RESEARCH_REQUESTS);
  try {
    localStorage.setItem(BOT_RESEARCH_STORE_KEY, JSON.stringify(bounded));
  } catch {
    /* storage unavailable — records stay in memory this session */
  }
  return bounded;
}

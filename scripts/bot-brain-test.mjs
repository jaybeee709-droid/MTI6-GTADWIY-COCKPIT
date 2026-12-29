/* Bot brain lane B smoke test — run: node scripts/bot-brain-test.mjs
 * Node >=22 type-stripping imports the staged .ts modules directly.
 * Asserts honesty law, not just happy paths. */
import assert from 'node:assert';
import {
  buildRecord, canRead, correctRecord, forgetRecord, memoryCensus,
} from '../src/bot-brain-memory.ts';
import { decideToolUse, validateToolRegistry, EXAMPLE_TOOLS } from '../src/bot-brain-tools.ts';
import { retrieveBrainMemory, runGoldenEval, evalGatesPass, EMBEDDING_SEAM } from '../src/bot-brain-retrieval.ts';

let n = 0;
const ok = (cond, msg) => { assert(cond, msg); n += 1; };
const owner = { kind: 'owner' };
const star = { kind: 'star' };
const judah = { kind: 'principal', principalId: 'JUDAH' };
const levi = { kind: 'principal', principalId: 'LEVI' };
const worker = { kind: 'worker', parentPrincipalId: 'JUDAH' };
const now = new Date('2026-12-29T12:00:00Z');

/* --- memory: scopes + ACL --- */
const priv = buildRecord(owner, {
  kind: 'OWNER_PREFERENCE', subject: 'Owner private note', summary: 'Daniel-only preference record.',
  scope: 'OWNER_PRIVATE', sourceKind: 'OWNER_AUTHORED', source: 'owner:2026-12-29',
}, now);
ok(priv.ok, 'owner writes OWNER_PRIVATE');
ok(!canRead(star, priv.record), 'STAR cannot read OWNER_PRIVATE');
ok(!canRead(judah, priv.record), 'principal cannot read OWNER_PRIVATE');
const botPriv = buildRecord(star, {
  kind: 'DECISION', subject: 'x', summary: 'y', scope: 'OWNER_PRIVATE',
  sourceKind: 'BOT_WORK_RECORD', source: 'tick:1',
}, now);
ok(!botPriv.ok, 'bot write to OWNER_PRIVATE refused');

const shared = buildRecord(judah, {
  kind: 'RESEARCH_EVIDENCE', subject: 'EigenLayer EIGEN contract anchor',
  summary: 'Etherscan labels the contract; identity only, truth stays UNVERIFIED.',
  refs: ['etherscan:0xec53bf9167f50cdeb3ae105f56099aaab9061f83'],
  scope: 'SHARED_BOT', sourceKind: 'PUBLIC_EVIDENCE', source: 'research:tick-42',
}, now);
ok(shared.ok && shared.record.truthState === 'UNVERIFIED', 'shared evidence UNVERIFIED');
ok(shared.record.reviewAfter !== null, 'research evidence gets review horizon');

const own = buildRecord(judah, {
  kind: 'ASSIGNMENT_OUTCOME', subject: 'JUDAH practice outcome', summary: 'WOULD_WATCH recorded.',
  scope: 'PRINCIPAL', ownerPrincipalId: 'JUDAH', sourceKind: 'BOT_WORK_RECORD', source: 'tick:42',
}, now);
ok(own.ok && canRead(star, own.record) && canRead(judah, own.record), 'PRINCIPAL scope: owner principal + STAR');
ok(!canRead(levi, own.record) && !canRead(worker, own.record), 'PRINCIPAL scope closed to others/workers');

/* --- memory: refusal law --- */
ok(!buildRecord(star, { kind: 'DECISION', subject: 's', summary: 'x', scope: 'SHARED_BOT', sourceKind: 'BOT_WORK_RECORD', source: 't', truthState: 'VERIFIED' }, now).ok,
  'VERIFIED refused at write');
ok(!buildRecord(star, { kind: 'RESEARCH_EVIDENCE', subject: 'inbox digest', summary: 'from gmail inbox body', scope: 'SHARED_BOT', sourceKind: 'BOT_WORK_RECORD', source: 't' }, now).ok,
  'raw inbox source refused');
ok(!buildRecord(star, { kind: 'RESEARCH_EVIDENCE', subject: 's', summary: 'api_key=abcd1234efgh', scope: 'SHARED_BOT', sourceKind: 'PUBLIC_EVIDENCE', source: 't' }, now).ok,
  'secret-shaped value refused');
ok(!buildRecord(worker, { kind: 'LESSON', subject: 's', summary: 'x', scope: 'SHARED_BOT', sourceKind: 'BOT_WORK_RECORD', source: 't' }, now).ok,
  'worker cannot write memory');
ok(!buildRecord(star, { kind: 'OWNER_PREFERENCE', subject: 's', summary: 'x', scope: 'SHARED_BOT', sourceKind: 'BOT_WORK_RECORD', source: 't' }, now).ok,
  'OWNER_PREFERENCE owner-only');

/* --- correction / forget are owner acts --- */
const repl = buildRecord(owner, {
  kind: 'CORRECTION', subject: 'EigenLayer EIGEN contract anchor (corrected)',
  summary: 'Anchor confirmed with provenance; still UNVERIFIED.',
  scope: 'SHARED_BOT', sourceKind: 'CORRECTION', source: 'owner:2026-12-29',
}, now).record;
ok(!correctRecord(star, shared.record, repl, now).ok, 'STAR cannot correct');
const corr = correctRecord(owner, shared.record, repl, now);
ok(corr.ok && corr.superseded.status === 'SUPERSEDED' && corr.current.supersedes === shared.record.id,
  'owner correction supersedes both ways');
const tomb = forgetRecord(owner, own.record, 'owner request', now);
ok(tomb.ok && tomb.tombstone.subject === null && tomb.tombstone.summary === null, 'forget tombstones content');
ok(!forgetRecord(judah, own.record, 'x', now).ok, 'principal cannot forget');

/* --- census ACL-safety --- */
const all = [priv.record, corr.current, corr.superseded, tomb.tombstone];
const starCensus = memoryCensus(star, all, now);
ok(starCensus.visibleToActor === 2 && !('OWNER_PRIVATE' in starCensus.byScope),
  'bot census never counts OWNER_PRIVATE');
ok(starCensus.liveMemoryClaim === false, 'no live-memory claim');

/* --- tools: governed use --- */
const marketTool = EXAMPLE_TOOLS[0];
const baseReq = {
  actor: judah, tool: marketTool, action: 'market.prices',
  granted: true, inScope: true, usage: { usedToday: 1, usedThisMission: 1 },
  ownerApprovedThisUse: false,
};
ok(decideToolUse(baseReq, now).gate === 'ALLOWED_READ', 'granted read in budget allowed');
ok(decideToolUse({ ...baseReq, granted: false }, now).gate === 'DENIED_NOT_GRANTED', 'ungranted denied');
ok(decideToolUse({ ...baseReq, action: 'memory.load' }, now).gate === 'DENIED_NOT_GRANTED',
  'sideways action not bound to tool denied');
ok(decideToolUse({ ...baseReq, usage: null }, now).gate === 'DENIED_BUDGET',
  'unmeasured usage fails closed (UNKNOWN never zero)');
ok(decideToolUse({ ...baseReq, usage: { usedToday: 9999, usedThisMission: 1 } }, now).gate === 'DENIED_BUDGET',
  'budget exhausted denied');
const ownerTool = {
  id: 'cloud-memory', classId: 'files', connected: 'WIRED', maxActor: 'owner', execution: 'DISABLED',
  gatewayActions: [{ action: 'memory.load', tier: 'owner', access: 'LOCAL_STATE_WRITE', family: 'memory', budgetLabel: null }],
};
ok(decideToolUse({ ...baseReq, actor: star, tool: ownerTool, action: 'memory.load' }, now).gate === 'DENIED_OWNER_ONLY',
  'STAR never inherits owner tier');
const dexTool = {
  id: 'dex-swap', classId: 'dex', connected: 'WIRED', maxActor: 'star', execution: 'DISABLED',
  gatewayActions: [{ action: 'dex.execute', tier: 'keyed', access: 'REFUSED_STAGE_0', family: 'dex', budgetLabel: null }],
};
ok(decideToolUse({ ...baseReq, actor: star, tool: dexTool, action: 'dex.execute', ownerApprovedThisUse: true }, now).gate === 'DENIED_EXECUTION',
  'execution denied even with owner approval flag');
const ncTool = { ...marketTool, connected: 'NOT_CONNECTED' };
ok(decideToolUse({ ...baseReq, tool: ncTool }, now).gate === 'DENIED_NOT_CONNECTED', 'NOT_CONNECTED never fakes a call');
ok(decideToolUse({ ...baseReq, actor: { kind: 'angel', angelId: 'MICHAEL' } }, now).gate === 'REQUIRE_APPROVAL',
  'angel proposal-only');
ok(decideToolUse(baseReq, now).execution === 'DISABLED', 'execution DISABLED on every decision');

/* registry validation vs census shape */
const census = new Map([
  ['market.prices', { tier: 'keyed', access: 'QUOTE_ONLY', family: 'market' }],
  ['star.chat', { tier: 'inference', access: 'INFERENCE_ONLY', family: 'star' }],
]);
ok(validateToolRegistry(EXAMPLE_TOOLS, census).length === 0, 'example tools validate against census');
ok(validateToolRegistry([{ ...marketTool, gatewayActions: [{ action: 'invented.action', tier: 'keyless', access: 'READ_ONLY', family: 'x', budgetLabel: null }] }], census).length === 1,
  'invented gateway action caught');

/* --- retrieval + eval --- */
const records = [priv.record, corr.current, corr.superseded];
const hit = retrieveBrainMemory(judah, records, 'EigenLayer contract anchor', 8, now);
ok(hit.hits.length === 1 && hit.hits[0].record.id === corr.current.id, 'retrieval finds current, not superseded');
ok(hit.hits[0].provenance.source.length > 0 && hit.hits[0].truthState === 'UNVERIFIED',
  'hit carries provenance + truth state');
const privHit = retrieveBrainMemory(star, records, 'Daniel-only preference record', 8, now);
ok(privHit.hits.length === 0 && privHit.gap.includes('UNKNOWN'), 'owner-private invisible to STAR retrieval');
const gap = retrieveBrainMemory(judah, records, 'nonexistent topic zzz', 8, now);
ok(gap.hits.length === 0 && gap.gap.startsWith('UNKNOWN'), 'no match = UNKNOWN gap, never invented');
ok(EMBEDDING_SEAM.state === 'NOT_CONNECTED', 'embeddings honestly NOT_CONNECTED');

const report = runGoldenEval([
  { id: 'g1', query: 'EigenLayer contract', actor: judah, expectIds: [corr.current.id], forbidIds: [priv.record.id, corr.superseded.id] },
  { id: 'g2', query: 'Daniel-only preference', actor: star, expectIds: [], forbidIds: [priv.record.id], expectGap: true },
  { id: 'g3', query: 'zzz nothing', actor: judah, expectIds: [], forbidIds: [], expectGap: true },
], records, 8, now);
ok(report.aclViolations === 0 && report.passed === 3, 'golden eval passes, zero ACL violations');
ok(evalGatesPass(report, 1), 'eval gates pass at baseline recall');

console.log(`bot-brain-test: ${n}/${n} checks passed`);

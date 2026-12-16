// Wave7 lane E — Knowledge gate depth (2026-12-15).
// 7-step gate order, malformed-input totality, stored-row
// sanitization (never widen, never crash), no-laundering on
// BOTH beneficiary axes, secret-shaped refusal shapes,
// provenance/record honesty validators, F2-OPEN-1 flag OPEN.
// Pure gate core only; execution stays DISABLED (financial
// execution denied for every actor shape).
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const G = await loadBundled('packages/knowledge-data/src/knowledge-gate.ts', 'w7-knowledge-gate');
const { check, report } = makeChecks('wave7-knowledge-gate-depth');

const P1 = 'tribe-judah';
const P2 = 'tribe-reuben';
const req = (actor, domain = 'encyclopedia', extra = {}) =>
  ({ actor, domain, query: { kind: 'counts' }, by: 'owner', ...extra });
const row = (permissionClass, access = {}) => ({
  permissionClass,
  knowledgeAccess: { ...G.DEFAULT_KNOWLEDGE_ACCESS, ...access },
});
const hooks = {
  angelEntry: (id) =>
    id === 'angel-ok' ? { name: 'OkAngel', approved: true }
    : id === 'angel-unverified' ? { name: 'UnverifiedAngel', approved: false }
    : null,
};

/* --- Step order: each step beats every later step ------------- */
check('step1 beats step2: unregistered domain + unknown actor = NOT_REGISTERED',
  G.checkAccess(req({ kind: 'principal', principalId: 'nope' }, 'settings'), {}).verdict === 'NOT_REGISTERED');
check('step2 beats step3/4: unknown actor = DENIED/actor',
  (() => { const v = G.checkAccess(req({ kind: 'principal', principalId: 'nope' }), {});
    return v.verdict === 'DENIED' && v.axis === 'actor'; })());
check('step3 beats step4: no READ_ONLY + RESTRICTED domain = permissionClass axis',
  (() => { const v = G.checkAccess(req({ kind: 'principal', principalId: P1 }),
      { [P1]: row(['INFORMATIONAL'], { encyclopedia: 'RESTRICTED' }) });
    return v.verdict === 'DENIED' && v.axis === 'permissionClass'; })());
check('step4 beats step5: own RESTRICTED + unknown beneficiary = knowledgeAccess axis',
  (() => { const v = G.checkAccess(
      req({ kind: 'principal', principalId: P1 }, 'encyclopedia', { onBehalfOf: 'nope' }),
      { [P1]: row(['READ_ONLY'], { encyclopedia: 'RESTRICTED' }) });
    return v.verdict === 'DENIED' && v.axis === 'knowledgeAccess'; })());
check('step5 beats step6: restricted beneficiary + resourceEngine = DENIED, not NOT_CONNECTED',
  (() => { const v = G.checkAccess(
      req(G.STAR_ACTOR, 'resourceEngine', { query: { kind: 'status' }, onBehalfOf: P1 }),
      { [P1]: row(['READ_ONLY'], { resourceEngine: 'RESTRICTED' }) });
    return v.verdict === 'DENIED' && v.axis === 'knowledgeAccess'; })());
check('step6 after all pass: resourceEngine = NOT_CONNECTED with honest reason',
  (() => { const v = G.checkAccess(req(G.STAR_ACTOR, 'resourceEngine', { query: { kind: 'status' } }), {});
    return v.verdict === 'NOT_CONNECTED' && v.reason === 'Resource Engine not connected'; })());
check('step7: clean STAR encyclopedia read = ALLOWED with access',
  (() => { const v = G.checkAccess(req(G.STAR_ACTOR), {});
    return v.verdict === 'ALLOWED' && v.access.defaultsApplied === false; })());
check('unauthorized actor learns no domain status: RESTRICTED resourceEngine = DENIED',
  G.checkAccess(req({ kind: 'principal', principalId: P1 }, 'resourceEngine', { query: { kind: 'status' } }),
    { [P1]: row(['READ_ONLY'], { resourceEngine: 'RESTRICTED' }) }).verdict === 'DENIED');

/* --- Financial execution: denied for every actor shape -------- */
for (const [name, actor] of [
  ['star', G.STAR_ACTOR],
  ['principal defaults', { kind: 'principal', principalId: P1 }],
  ['worker', { kind: 'worker', workerId: 'w1', parentPrincipalId: P1 }],
  ['approved angel', { kind: 'angel', angelId: 'angel-ok' }],
]) {
  const v = G.checkAccess(req(actor, 'financialExecution', { query: { kind: 'none' } }), {}, hooks);
  check(`financialExecution DENIED/PROHIBITED for ${name}`,
    v.verdict === 'DENIED' && v.axis === 'knowledgeAccess' && /PROHIBITED/.test(v.reason));
}
check('stored row cannot widen financialExecution to READ',
  G.checkAccess(req({ kind: 'principal', principalId: P1 }, 'financialExecution', { query: { kind: 'none' } }),
    { [P1]: row(['READ_ONLY'], { financialExecution: 'READ' }) }).verdict === 'DENIED');

/* --- Malformed input totality: deny, never throw -------------- */
for (const [name, actor] of [
  ['null actor', null], ['undefined actor', undefined], ['string actor', 'star'],
  ['unknown kind', { kind: 'superuser' }], ['principal numeric id', { kind: 'principal', principalId: 42 }],
  ['worker empty id', { kind: 'worker', workerId: '  ', parentPrincipalId: P1 }],
  ['worker unknown parent', { kind: 'worker', workerId: 'w1', parentPrincipalId: 'nope' }],
  ['angel empty id', { kind: 'angel', angelId: '' }],
]) {
  let v; let threw = false;
  try { v = G.checkAccess(req(actor), {}, hooks); } catch { threw = true; }
  check(`malformed ${name} = DENIED/actor, no throw`,
    !threw && v.verdict === 'DENIED' && v.axis === 'actor');
}
check('null rows map does not throw; principal falls to defaults',
  G.checkAccess(req({ kind: 'principal', principalId: P1 }), null).verdict === 'ALLOWED');
check('actorLabel/actorEventPrincipal honest on unknown kind',
  G.actorLabel({ kind: 'superuser' }) === 'unknown actor'
  && G.actorEventPrincipal({ kind: 'superuser' }) === 'unknown actor');

/* --- Stored-row sanitization: broken row denies, never widens - */
for (const [name, badRow] of [
  ['permissionClass string', { permissionClass: 'READ_ONLY', knowledgeAccess: { ...G.DEFAULT_KNOWLEDGE_ACCESS } }],
  ['permissionClass missing', { knowledgeAccess: { ...G.DEFAULT_KNOWLEDGE_ACCESS } }],
  ['permissionClass unknown values only', row(['SUPERUSER', 42])],
  ['row is a string', 'READ_ONLY'],
  ['row is empty object', {}],
]) {
  let v; let threw = false;
  try { v = G.checkAccess(req({ kind: 'principal', principalId: P1 }), { [P1]: badRow }); }
  catch { threw = true; }
  check(`broken stored row (${name}) = DENIED, no throw, no default widening`,
    !threw && v.verdict === 'DENIED');
}
check('unknown access level dropped: bogus READ-like level = no-row denial naming no level lie',
  (() => { const v = G.checkAccess(req({ kind: 'principal', principalId: P1 }),
      { [P1]: row(['READ_ONLY'], { encyclopedia: 'SUPER_READ' }) });
    return v.verdict === 'DENIED' && /has no row/.test(v.reason); })());
check('valid row still allows; defaultsApplied false',
  (() => { const v = G.checkAccess(req({ kind: 'principal', principalId: P1 }),
      { [P1]: row(['READ_ONLY']) });
    return v.verdict === 'ALLOWED' && v.access.defaultsApplied === false; })());
check('no row: defaultsApplied true (provenance note can say so)',
  G.resolveActorAccess({ kind: 'principal', principalId: P1 }, {}).defaultsApplied === true);
check('mutation isolation: mutating resolved access poisons neither defaults nor rows',
  (() => {
    const rows = { [P1]: row(['READ_ONLY']) };
    const a = G.resolveActorAccess({ kind: 'principal', principalId: P1 }, rows);
    a.permissionClass.length = 0; a.knowledgeAccess.encyclopedia = 'PROHIBITED';
    const b = G.resolveActorAccess({ kind: 'principal', principalId: P1 }, rows);
    const star = G.resolveActorAccess(G.STAR_ACTOR, {});
    star.knowledgeAccess.encyclopedia = 'PROHIBITED';
    return b.permissionClass.includes('READ_ONLY')
      && b.knowledgeAccess.encyclopedia === 'READ'
      && G.DEFAULT_KNOWLEDGE_ACCESS.encyclopedia === 'READ'
      && G.resolveActorAccess(G.STAR_ACTOR, {}).knowledgeAccess.encyclopedia === 'READ';
  })());

/* --- Worker ceiling + Angel actor ------------------------------ */
check('worker inherits parent ceiling: parent RESTRICTED denies worker',
  G.checkAccess(req({ kind: 'worker', workerId: 'w1', parentPrincipalId: P1 }),
    { [P1]: row(['READ_ONLY'], { encyclopedia: 'RESTRICTED' }) }).verdict === 'DENIED');
check('worker has no table of its own: row keyed by worker id is ignored',
  G.checkAccess(req({ kind: 'worker', workerId: 'w1', parentPrincipalId: P1 }),
    { w1: row(['INFORMATIONAL'], { encyclopedia: 'PROHIBITED' }) }).verdict === 'ALLOWED');
check('approved angel ALLOWED on encyclopedia, class is the Angel class',
  (() => { const v = G.checkAccess(req({ kind: 'angel', angelId: 'angel-ok' }), {}, hooks);
    return v.verdict === 'ALLOWED'
      && v.access.permissionClass.join() === G.DEFAULT_ANGEL_PERMISSION_CLASS.join(); })());
check('unverified angel DENIED as Angel not approved, named (A-OQ-12)',
  (() => { const v = G.checkAccess(req({ kind: 'angel', angelId: 'angel-unverified' }), {}, hooks);
    return v.verdict === 'DENIED' && v.reason === 'Angel not approved' && v.deniedFor === 'UnverifiedAngel'; })());
check('angel with no hooks wired denies as unknown (honest, mobile shape)',
  G.checkAccess(req({ kind: 'angel', angelId: 'angel-ok' }), {}).verdict === 'DENIED');
check('angel onBehalfOf refused on noLaundering axis (A-OQ-10)',
  (() => { const v = G.checkAccess(
      req({ kind: 'angel', angelId: 'angel-ok' }, 'encyclopedia', { onBehalfOf: P1 }), {}, hooks);
    return v.verdict === 'DENIED' && v.axis === 'noLaundering'; })());

/* --- No laundering: BOTH beneficiary axes ---------------------- */
check('beneficiary without READ_ONLY class denied even when domain READ (Wave7)',
  (() => { const v = G.checkAccess(req(G.STAR_ACTOR, 'encyclopedia', { onBehalfOf: P1 }),
      { [P1]: row(['INFORMATIONAL']) });
    return v.verdict === 'DENIED' && v.axis === 'permissionClass' && v.deniedFor === P1; })());
check('beneficiary RESTRICTED denied on knowledgeAccess, beneficiary named',
  (() => { const v = G.checkAccess(req(G.STAR_ACTOR, 'encyclopedia', { onBehalfOf: P1 }),
      { [P1]: row(['READ_ONLY'], { encyclopedia: 'RESTRICTED' }) });
    return v.verdict === 'DENIED' && v.axis === 'knowledgeAccess' && v.deniedFor === P1
      && /RESTRICTED/.test(v.reason); })());
check('beneficiary missing domain row: reason says no row, never "undefined"',
  (() => { const r = row(['READ_ONLY']); delete r.knowledgeAccess.encyclopedia;
    const v = G.checkAccess(req(G.STAR_ACTOR, 'encyclopedia', { onBehalfOf: P1 }), { [P1]: r });
    return v.verdict === 'DENIED' && /has no row/.test(v.reason) && !/undefined/.test(v.reason); })());
check('beneficiary clean on both axes = ALLOWED; event attributed to beneficiary on denial only',
  G.checkAccess(req(G.STAR_ACTOR, 'encyclopedia', { onBehalfOf: P2 }),
    { [P2]: row(['READ_ONLY']) }).verdict === 'ALLOWED'
  && G.eventPrincipalId(req(G.STAR_ACTOR, 'encyclopedia', { onBehalfOf: P1 }), P1) === P1
  && G.eventPrincipalId(req(G.STAR_ACTOR, 'encyclopedia', { onBehalfOf: P1 })) === 'star');

/* --- Registration validator depth ------------------------------ */
const goodReg = { ...G.KNOWLEDGE_SOURCES[0] };
check('all six shipped registrations validate clean + no refusals',
  G.KNOWLEDGE_SOURCES.length === 6
  && G.KNOWLEDGE_SOURCES.every((r) => G.validateKnowledgeRegistration(r) === null)
  && G.KNOWLEDGE_SOURCES.every((r) => G.registrationRefusal(r.domain) === null));
check('registration permissionClass as bare string refused (Wave7)',
  /not a list/.test(G.validateKnowledgeRegistration({ ...goodReg, permissionClass: 'READ_ONLY' }) ?? ''));
check('registration unknown permission entry refused (Wave7)',
  /not a known permission/.test(G.validateKnowledgeRegistration({ ...goodReg, permissionClass: ['READ_ONLY', 'SUPERUSER'] }) ?? ''));
check('registration non-string field refused (Wave7)',
  /not a string/.test(G.validateKnowledgeRegistration({ ...goodReg, owner: 42 }) ?? ''));
check('registration TRANSACTIONAL / UNAVAILABLE still refused',
  /TRANSACTIONAL/.test(G.validateKnowledgeRegistration({ ...goodReg, permissionClass: ['TRANSACTIONAL'] }) ?? '')
  && /UNAVAILABLE/.test(G.validateKnowledgeRegistration({ ...goodReg, permissionClass: ['UNAVAILABLE'] }) ?? ''));
check('proposed-domain draft shape still passes validator (domain vocab not frozen here)',
  G.validateKnowledgeRegistration({ ...goodReg, domain: 'miningKnowledge', status: 'NOT_CONNECTED' }) === null);

/* --- Secret-shaped refusal ------------------------------------- */
for (const key of ['password', 'passphrase', 'mnemonic', 'seedPhrase', 'privateKey',
  'api_key', 'accessToken', 'refreshToken', 'session_token', 'idToken', 'authorization',
  'cookie', 'signingKey', 'masterKey', 'jwt', 'clientSecret', 'bearerToken', 'credentials']) {
  check(`secret-shaped key refused: ${key}`,
    G.findSecretShapedKey({ outer: [{ [key]: 'x' }] }) === key);
}
for (const key of ['tokenAddress', 'publicKey', 'tokenSymbol', 'tokenId', 'title', 'note']) {
  check(`public key not secret-shaped: ${key}`,
    G.findSecretShapedKey({ [key]: 'x' }) === null);
}
check('deeply nested secret found without stack overflow (50k levels)',
  (() => { let v = { apiKey: 'x' }; for (let i = 0; i < 50000; i++) v = { next: v };
    return G.findSecretShapedKey(v) === 'apiKey'; })());
check('deeply nested clean record clears without stack overflow',
  (() => { let v = { title: 'x' }; for (let i = 0; i < 50000; i++) v = { next: v };
    return G.findSecretShapedKey(v) === null; })());
check('cyclic record terminates; secret in cycle still found',
  (() => { const a = { title: 'x' }; a.self = a; const b = { secret: 'x' }; b.self = b;
    return G.findSecretShapedKey(a) === null && G.findSecretShapedKey(b) === 'secret'; })());
check('throwing getter refuses by key name, never crashes',
  (() => { const o = {}; Object.defineProperty(o, 'note', { enumerable: true, get() { throw new Error('boom'); } });
    return G.findSecretShapedKey(o) === 'note'; })());
check('primitives/null clear', G.findSecretShapedKey(null) === null
  && G.findSecretShapedKey('apiKey') === null && G.findSecretShapedKey(42) === null);

/* --- Provenance / record honesty validators -------------------- */
const prov = (extra = {}) => ({
  source: 'encyclopedia/index', sourceRef: 'encyclopedia:counts',
  fetchedAt: G.ENCYCLOPEDIA_FREEZE_DATE, freshness: 'FROZEN',
  truth: 'UNVERIFIED', note: 'Frozen import.', ...extra,
});
check('honest frozen provenance: no violations',
  G.validateKnowledgeProvenance(prov()).length === 0);
check('empty note/source/sourceRef each flagged',
  G.validateKnowledgeProvenance(prov({ note: ' ' })).length === 1
  && G.validateKnowledgeProvenance(prov({ source: '' })).length === 1
  && G.validateKnowledgeProvenance(prov({ sourceRef: '' })).length === 1);
check('unknown freshness/truth vocab flagged, never conflated',
  G.validateKnowledgeProvenance(prov({ freshness: 'FRESH' })).length === 1
  && G.validateKnowledgeProvenance(prov({ truth: 'TRUE' })).length === 1);
check('FROZEN with null fetchedAt flagged (undated freeze)',
  G.validateKnowledgeProvenance(prov({ fetchedAt: null })).some((v) => /FROZEN/.test(v)));
check('garbage fetchedAt flagged; null fetchedAt honest for UNKNOWN freshness',
  G.validateKnowledgeProvenance(prov({ fetchedAt: 'not-a-date' })).length === 1
  && G.validateKnowledgeProvenance(prov({ fetchedAt: null, freshness: 'UNKNOWN', truth: 'NO_DATA' })).length === 0);
check('missing provenance flagged', G.validateKnowledgeProvenance(null).length === 1);

const rec = (extra = {}) => ({ domain: 'encyclopedia', record: { n: 1 }, provenance: prov(), result: 'OK', ...extra });
check('honest OK record: no violations', G.knowledgeRecordViolations(rec()).length === 0);
check('OK with null record flagged', G.knowledgeRecordViolations(rec({ record: null })).length === 1);
check('EMPTY must carry exactly the empty list',
  G.knowledgeRecordViolations(rec({ result: 'EMPTY', record: [] })).length === 0
  && G.knowledgeRecordViolations(rec({ result: 'EMPTY', record: [1] })).length === 1);
check('non-OK carrying a value flagged',
  G.knowledgeRecordViolations(rec({ result: 'NO_DATA' })).some((v) => /carried/.test(v)));
check('DENIED shape pinned: fetchedAt/truth dressing flagged',
  G.knowledgeRecordViolations(rec({ result: 'DENIED', record: null })).length === 2
  && G.knowledgeRecordViolations(rec({
    result: 'DENIED', record: null,
    provenance: prov({ fetchedAt: null, freshness: 'UNKNOWN', truth: 'NO_DATA' }),
  })).length === 0);
check('secret-shaped field inside carried record flagged by name',
  G.knowledgeRecordViolations(rec({ record: { nested: { mnemonic: 'x' } } }))
    .some((v) => /mnemonic/.test(v)));
check('unknown result flagged', G.knowledgeRecordViolations(rec({ result: 'MAYBE' })).length >= 1);

/* --- Denial wording + F2 flag ---------------------------------- */
check('denialNote names actor, axis, domain, level',
  G.denialNote(P1, 'knowledgeAccess', 'encyclopedia', 'RESTRICTED')
    === `Not permitted for ${P1} — knowledge access denies encyclopedia (RESTRICTED).`);
check('F2-OPEN-1 flagged OPEN, owned by Wave6 security, not closed here',
  G.F2_OPEN_1_FLAG.id === 'F2-OPEN-1' && G.F2_OPEN_1_FLAG.status === 'OPEN'
  && /Wave6/.test(G.F2_OPEN_1_FLAG.owner));

finish(report);

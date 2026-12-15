/* KL domain proposals test. Run: node scripts/kl-domain-proposals-test.mjs */
import { readFileSync } from 'node:fs';
import { finish, installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const P = await loadBundled('src/kl-domain-proposals.ts', 'kl-domain-proposals');
const G = await loadBundled('packages/knowledge-data/src/knowledge-gate.ts', 'knowledge-gate-klp');
const { check, report } = makeChecks('KL domain proposals (PROPOSED_NOT_WIRED)');

const s = P.klDomainProposalSummary();
check('two packets, both PROPOSED_NOT_WIRED', s.packets === 2 && s.allProposedNotWired
  && s.domains.join(',') === 'miningKnowledge,entityUniverse');
check('evidence counts derived (32 mining, 50 entities)', s.miningEntries === 32 && s.entities === 50);
check('draft registrations pass layer validator shape', s.draftRefusals.every((r) => r === null));
check('draft status NOT_CONNECTED, READ_ONLY only, no TRANSACTIONAL',
  P.KL_DOMAIN_PACKETS.every((p) => p.draftRegistration.status === 'NOT_CONNECTED'
    && p.draftRegistration.permissionClass.join() === 'READ_ONLY'));
check('options A/B/C + recommendation + ruling needed on both packets',
  P.KL_DOMAIN_PACKETS.every((p) => p.options.length === 3 && p.recommendation.length > 20
    && p.rulingNeeded.length > 20 && p.changeInventory.length >= 3 && p.testPlan.length >= 3));
check('proposed access READ across classes, worker ceiling noted',
  P.KL_DOMAIN_PACKETS.every((p) => p.proposedAccess.star === 'READ'
    && p.proposedAccess.workerCeiling === 'READ' && p.proposedAccess.angelDefault === 'READ'));

// No gate bypass: neither proposed domain is registered, and the
// gate refuses both today — that refusal is correct behavior.
check('proposed domains absent from KNOWLEDGE_SOURCES',
  !G.KNOWLEDGE_SOURCES.some((r) => P.PROPOSED_KNOWLEDGE_DOMAINS.includes(r.domain)));
for (const domain of P.PROPOSED_KNOWLEDGE_DOMAINS) {
  const v = G.checkAccess(
    { actor: { kind: 'star' }, domain, query: { kind: 'status' }, by: 'star' }, {});
  check(`gate refuses ${domain} NOT_REGISTERED today`, v.verdict === 'NOT_REGISTERED');
}
check('access tables carry no proposed-domain row',
  !('miningKnowledge' in G.DEFAULT_KNOWLEDGE_ACCESS)
  && !('entityUniverse' in G.DEFAULT_KNOWLEDGE_ACCESS)
  && !('miningKnowledge' in G.DEFAULT_ANGEL_KNOWLEDGE_ACCESS)
  && !('entityUniverse' in G.DEFAULT_ANGEL_KNOWLEDGE_ACCESS));

// Adapter drafts: provenance honest, never VERIFIED, never wired.
const md = P.miningKnowledgeRecordDraft(
  { id: 'x', category: 'concepts', title: 't', body: 'b', provenance: 'VENDOR_CLAIM', risk: 'HIGH', checkedAt: '2026-12-14', keywords: [] });
check('mining draft UNVERIFIED/FROZEN/NOT_WIRED, vendor claim labelled',
  md.status === 'PROPOSED_NOT_WIRED' && md.provenance.truth === 'UNVERIFIED'
  && md.provenance.freshness === 'FROZEN' && md.provenance.note.includes('VENDOR_CLAIM'));
const ed = P.entityRecordDraft(
  { id: 'ethereum-mainnet', title: 'Ethereum', registry: 'chains', definition: 'd', batch: 'entity-batch-1' });
check('entity draft UNVERIFIED/FROZEN 2026-12-04/NOT_WIRED',
  ed.status === 'PROPOSED_NOT_WIRED' && ed.provenance.truth === 'UNVERIFIED'
  && ed.provenance.fetchedAt === '2026-12-04');

const src = readFileSync('packages/knowledge-data/src/kl-domain-proposals.ts', 'utf8');
const importBlock = src.split('\n').filter((l) => /^\s*(import|from|\} from)/.test(l)
  || /^\s{2}\w/.test(l)).join('\n');
check('module imports no read path (no bypass: validator + types only)',
  !/(knowledgeRead|checkAccess)/.test(importBlock)
  && src.includes('validateKnowledgeRegistration'));
const gate = readFileSync('packages/knowledge-data/src/knowledge-gate.ts', 'utf8');
check('frozen union untouched by this lane',
  !gate.includes("'miningKnowledge'") && !gate.includes("'entityUniverse'"));

check('query drafts: byId OK, absent NO_DATA, empty FAILED, no-hit EMPTY',
  P.miningKnowledgeQueryDraft({kind:'byId',id:P.MINING_DOMAIN_PACKET.domain==='x'?'':'hashrate'}).result!=='FAILED'
  && P.miningKnowledgeQueryDraft({kind:'byId',id:'nope-nope'}).result==='NO_DATA'
  && P.miningKnowledgeQueryDraft({kind:'search',q:'  '}).result==='FAILED'
  && P.entityQueryDraft({kind:'byRegistry',registry:'bogus'}).result==='NO_DATA'
  && P.entityQueryDraft({kind:'byId',id:'ethereum-mainnet'}).result==='OK'
  && P.entityQueryDraft({kind:'search',q:'zzzz-no-hit'}).result==='EMPTY');
check('sourceRef grammar + slash source + freeze const',
  ed.provenance.sourceRef==='entityUniverse:byId:ethereum-mainnet'
  && ed.provenance.source==='entity-universe/frozen-batches'
  && P.ENTITY_FREEZE_DATE==='2026-12-04'
  && md.provenance.sourceRef.startsWith('miningKnowledge:byId:'));
finish(report());

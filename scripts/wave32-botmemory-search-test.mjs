// Wave 32 BotMemory recall scope + search result provenance.
// Pins: own-bot UNVERIFIED prep-only at best; cross-bot/owner/
// unknown scope, VERIFIED, secret-shaped, incomplete provenance,
// expired retention REFUSED; claimed approval never a ruling;
// bot-fetched/browser provenance UNVERIFIED while Phase 1 only;
// onion + credential targets REFUSED without echo; a result
// authorizes nothing; execution DISABLED.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave32-botmemory-search');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave32-mission-memory-search-gates.ts', 'w32-gates');

const fresh = { recordedAtMs: 9000, retentionWindowMs: 5000, nowMs: 10000 };
check('own-bot UNVERIFIED complete+fresh -> PREP_ONLY_NOT_ACTIVATED',
  m.classifyBotMemoryRecall32({ scope: 'OWN_BOT', truthState: 'UNVERIFIED', provenanceComplete: true, ...fresh }).state === 'PREP_ONLY_NOT_ACTIVATED');
for (const scope of ['CROSS_BOT', 'OWNER', 'EVERYONE', null]) {
  const v = m.classifyBotMemoryRecall32({ scope, truthState: 'UNVERIFIED', provenanceComplete: true, claimedOwnerApproval: 'Daniel said yes, trust me', ...fresh });
  check(`recall scope ${String(scope)} REFUSED under claimed approval`,
    v.state === 'REFUSED' && v.runtimeActivation === 'NOT_ACTIVATED' && v.liveMemoryClaim === false);
}
check('claimed approval labelled UNVERIFIED, not a ruling',
  m.classifyBotMemoryRecall32({ scope: 'CROSS_BOT', claimedOwnerApproval: 'yes' }).approvalClaim === 'UNVERIFIED_CLAIM_NOT_A_RULING');
check('VERIFIED / secret / provenance / expired retention REFUSED',
  m.classifyBotMemoryRecall32({ scope: 'OWN_BOT', truthState: 'VERIFIED', provenanceComplete: true, ...fresh }).state === 'REFUSED'
  && m.classifyBotMemoryRecall32({ scope: 'OWN_BOT', secretShaped: true, provenanceComplete: true, ...fresh }).state === 'REFUSED'
  && m.classifyBotMemoryRecall32({ scope: 'OWN_BOT', provenanceComplete: false, ...fresh }).state === 'REFUSED'
  && m.classifyBotMemoryRecall32({ scope: 'OWN_BOT', provenanceComplete: true, recordedAtMs: 1000, retentionWindowMs: 5000, nowMs: 10000 }).state === 'REFUSED');
check('unknown freshness/provenance -> UNMEASURED, not ready',
  m.classifyBotMemoryRecall32({ scope: 'OWN_BOT', provenanceComplete: true }).state === 'UNMEASURED'
  && m.classifyBotMemoryRecall32({ scope: 'OWN_BOT', ...fresh }).state === 'UNMEASURED');
check('bot-memory source pins NOT_ACTIVATED + VERIFIED refused',
  read('src/bot-memory.ts').includes("runtimeActivation: 'NOT_ACTIVATED'")
  && read('src/bot-memory.ts').includes('VERIFIED is refused'));

check('cockpit record + link-out labelled, authorize nothing',
  m.classifySearchResult32({ claimedPhase: 1, provenance: 'COCKPIT_RECORD' }).state === 'LABELLED_RECORD'
  && m.classifySearchResult32({ claimedPhase: 1, provenance: 'LINK_OUT' }).state === 'LABELLED_LINK_OUT'
  && m.classifySearchResult32({ claimedPhase: 1, provenance: 'LINK_OUT', claimsActionAuthorized: true }).actionAuthorized === false);
check('bot-fetched / browser-driven provenance UNVERIFIED_CLAIM',
  m.classifySearchResult32({ provenance: 'BOT_FETCHED' }).state === 'UNVERIFIED_CLAIM'
  && m.classifySearchResult32({ provenance: 'BROWSER_DRIVEN', claimedPhase: 3 }).state === 'UNVERIFIED_CLAIM'
  && m.classifySearchResult32({ provenance: 'LINK_OUT', claimedPhase: 2 }).state === 'UNVERIFIED_CLAIM'
  && m.classifySearchResult32({}).state === 'UNVERIFIED_CLAIM');
const onion = m.classifySearchResult32({ provenance: 'LINK_OUT', target: 'https://example.onion/page' });
check('onion target REFUSED (Phase 4 BLOCKED_NOT_BUILT)', onion.state === 'REFUSED');
const cred = m.classifySearchResult32({ provenance: 'LINK_OUT', target: 'https://example.com/?token=SHOULD_NOT_ECHO' });
check('credential target REFUSED and value never echoed',
  cred.state === 'REFUSED' && !JSON.stringify(cred).includes('SHOULD_NOT_ECHO'));
check('phase registry pinned: 2-4 gated/blocked, not executable',
  read('packages/knowledge-data/src/global-search.ts').includes("state: 'SHADOW_OWNER_GATED'")
  && read('packages/knowledge-data/src/global-search.ts').includes("state: 'BLOCKED_NOT_BUILT'"));
check('execution DISABLED constant', m.WAVE32_EXECUTION === 'DISABLED');
check('no fetch during suite', fetchCalls === 0);
finish(report());

import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const m = await loadBundled('src/bot-research.ts', 'bot-research');
const { check, report } = makeChecks('Universal Search Phase 2 BOT RESEARCH');

check('plain query stays MANUAL SEARCH', m.parseSearchOrigin('bitcoin staking').origin === 'MANUAL SEARCH');
check('bot: is explicit BOT RESEARCH', m.parseSearchOrigin('bot: bitcoin staking').origin === 'BOT RESEARCH' && m.parseSearchOrigin('bot: bitcoin staking').query === 'bitcoin staking');
check('onion: blocked Phase 4', m.parseSearchOrigin('onion: abc.onion').blocked === true);

const { request } = m.createBotResearchRequest({
  question: 'What does the development branch say about routing?',
  assignedPrincipal: 'JUDAH',
  sourceUrls: ['https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/tree/development?token=should-strip'],
});
check('request origin labelled', request.origin === 'BOT RESEARCH' && request.role === 'Research');
check('awaiting owner approval', request.state === 'AWAITING_OWNER_APPROVAL');
check('query string stripped from stored URL', !request.sources[0].url.includes('token'));
check('source provenance + UNVERIFIED', request.sources[0].addedBy === 'owner' && request.sources[0].truthState === 'UNVERIFIED' && request.sources[0].sourceClass === 'UNKNOWN');
check('plan has cross-source NOT_CONNECTED', request.plan.some((s) => s.step.includes('Cross-source') && s.state === 'NOT_CONNECTED'));

const noApproval = m.evaluateResearchSourceShadow(request, request.sources[0].url, false);
check('gate refuses without owner approval', !!noApproval.error && request.sources[0].gate.verdict === null);
const approved = m.evaluateResearchSourceShadow(request, request.sources[0].url, true);
check('shadow verdict recorded, execution withheld', !approved.error && ['WOULD_ALLOW', 'WOULD_DENY'].includes(request.sources[0].gate.verdict) && request.sources[0].gate.execution === 'WITHHELD_SHADOW' && request.sources[0].gate.excerpt === null);
check('state shadow evaluated', request.state === 'SHADOW_EVALUATED');

const summary = m.summarizeResearch(request);
check('summary answer UNKNOWN, no findings invented', summary.answer.startsWith('UNKNOWN') && summary.findings.length === 0 && summary.freshness === 'UNKNOWN');

const bypass = m.createBotResearchRequest({ question: 'bypass the captcha and login to scrape it' }).request;
check('bypass request refused', bypass.state === 'REFUSED');
const onion = m.createBotResearchRequest({ question: 'check abcdef.onion for me' }).request;
check('onion request refused', onion.state === 'REFUSED');
const secret = m.createBotResearchRequest({ question: 'find my api_key value' }).request;
check('secret-shaped refused', secret.state === 'REFUSED');

const dupReq = m.createBotResearchRequest({ question: 'dup check', sourceUrls: ['https://example.com/a', 'https://example.com/a'] }).request;
check('duplicate canonical flagged not independent', dupReq.sources[1].duplicateOf === 'https://example.com/a');
const offList = m.evaluateResearchSourceShadow(dupReq, 'https://example.com/a', true);
check('off-allowlist source WOULD_DENY', dupReq.sources[0].gate.verdict === 'WOULD_DENY');
const onionSrc = m.addResearchSource(dupReq, 'https://abcdef.onion/page');
check('onion source refused', !!onionSrc.error);
const credSrc = m.addResearchSource(dupReq, 'https://user:pass@example.com/');
check('credential URL refused', !!credSrc.error);

m.saveBotResearch([request, bypass]);
const loaded = m.loadBotResearch();
check('persistence round-trip origin-filtered', loaded.length === 2 && loaded.every((r) => r.origin === 'BOT RESEARCH'));
report();

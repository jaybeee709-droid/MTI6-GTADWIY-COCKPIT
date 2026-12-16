/* Earning catalogue depth test (lane earning-catalogue-beyond9,
 * Dec 15 2026). Run: node scripts/earning-catalogue-depth-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const D = await loadBundled('src/earning-catalogue-depth.ts', 'earning-catalogue-depth');
const { check, report } = makeChecks('Earning Catalogue Depth Beyond #9');
const webPanel = readFileSync('src/worlds/EarningSourcesPanel.tsx', 'utf8');
const mobilePanel = readFileSync('mobile/src/components/EarningSourcesPanel.tsx', 'utf8');
const moduleSrc = readFileSync('packages/knowledge-data/src/earning-catalogue-depth.ts', 'utf8');
const doc = readFileSync('docs/EARNING-CATALOGUE-DEPTH-2026-12-15.md', 'utf8');

const d = D.earningCatalogueDepth();
const full = D.earningCatalogueDepth(100);

check('census derived from catalogue: 101 total, 0 verified',
  d.total === 101 && d.verified === 0 && d.joinableByOwner + d.closedDoNotJoin + d.unconfirmed === d.total);
check('every catalogued member accounted for exactly once',
  Object.values(d.deferredByReason).reduce((a, b) => a + b, 0) + d.queueEligible === d.total);
check('built walkthrough members #1-#9 (incl. 7 survey panels) never re-queued',
  d.deferredByReason.BUILT_WALKTHROUGH === 15
  && !full.queue.some((q) => D.BUILT_WALKTHROUGH_IDS.includes(q.id)));
check('Fetch parked as #10, named once, never queued or duplicated',
  d.parkedNextId === 'fetch' && d.deferredByReason.PARKED_FETCH_LANE === 1
  && !full.queue.some((q) => q.id === 'fetch'));
check('closed and unconfirmed members deferred, never queued',
  d.deferredByReason.CLOSED_DO_NOT_JOIN === d.closedDoNotJoin
  && d.deferredByReason.UNCONFIRMED === d.unconfirmed);
check('capital/hardware, discovery-only, audience/skill, wallet-gated deferred',
  d.deferredByReason.CAPITAL_OR_HARDWARE > 0
  && d.deferredByReason.DISCOVERY_ONLY_NO_PAYOUT > 0
  && d.deferredByReason.AUDIENCE_SKILL_OR_CLIENT > 0
  && d.deferredByReason.WALLET_OR_TOKEN_GATED > 0);
check('US-excluded members never queued for the owner',
  d.deferredByReason.US_EXCLUDED_RECORDED === 5
  && !full.queue.some((q) => /us exclusion|us restricted|not for us/i
    .test(`${q.eligibilityRecorded} ${q.riskFlags.join(' ')}`)));
check('dependency hub (micro-wallet) is not queued as an earner',
  d.deferredByReason.DEPENDENCY_HUB_NOT_EARNER === 1
  && !full.queue.some((q) => q.id === 'faucetpay'));
check('queue is the pinned preparation order after Fetch',
  d.queue.map((q) => q.id).join(',') ===
  'inboxdollars,pawns,firefaucet,microsoft-rewards,gener8,faucetcrypto,dutchycorp,coingecko-candy');
check('prep order is sequential and deterministic across calls',
  d.queue.every((q, i) => q.prepOrder === i + 1)
  && D.earningCatalogueDepth().queue.map((q) => q.id).join(',')
    === d.queue.map((q) => q.id).join(','));
check('no-spend members queue before every spend-required member',
  (() => {
    const firstSpend = full.queue.findIndex((q) => q.spendRequiredRecorded);
    return firstSpend > 0
      && full.queue.slice(firstSpend).every((q) => q.spendRequiredRecorded)
      && d.queue.every((q) => !q.spendRequiredRecorded);
  })());
check('phone-runnable honesty: Android recorded or UNVERIFIED, never assumed',
  d.queue[0].phoneRunnableRecorded === true
  && d.queue.slice(2).every((q) => q.phoneRunnableRecorded === false)
  && d.queue.slice(2).every((q) => /UNVERIFIED/.test(q.whyNext[0])));
check('every queued member DISCOVERED, profitability UNKNOWN, prep-only',
  full.queue.every((q) => q.truth === 'DISCOVERED' && q.evidence === 'DISCOVERED'
    && q.profitability === 'UNKNOWN' && q.state === 'CATALOGUE_PREP_ONLY'
    && q.liveSeam === 'NOT_CONNECTED' && q.canExecute === false));
check('every queued member carries evidence, risks, eligibility, blockers',
  full.queue.every((q) => q.whyNext.length >= 3 && q.riskFlags.length >= 1
    && q.eligibilityRecorded.length > 0 && q.blockersBeforeWalkthrough.length >= 3
    && q.officialUrl.startsWith('https://')
    && !/[?&](ref|referral|aff|invite)=/i.test(q.officialUrl)));
check('hard lines in blockers: never deposit/gamble/spend, owner joins himself',
  d.queue[0].blockersBeforeWalkthrough.join(' ').includes('never sign up')
  && D.CATALOGUE_DEPTH_LAWS.join(' ').includes('Never deposit, never gamble'));
check('no earnings figures, rates or yield claims in module copy',
  !/\$\d|APY|per hour|guaranteed return/i.test(moduleSrc)
  && !full.queue.some((q) => /\$\d|APY/i.test(q.whyNext.join(' '))));
check('observation-only: canExecute false, NOT_CONNECTED, display honest',
  d.canExecute === false && d.liveSeam === 'NOT_CONNECTED'
  && d.display.includes('profitability UNKNOWN')
  && d.display.includes('Fetch parked as #10'));
check('web panel shows queue with honesty copy, no green',
  webPanel.includes('earningCatalogueDepth')
  && webPanel.includes('preparation queue, not an earnings ranking')
  && webPanel.includes('profitability UNKNOWN')
  && !webPanel.includes('#32D74B'));
check('mobile panel shows same shared queue, no green',
  mobilePanel.includes('packages/knowledge-data/src/earning-catalogue-depth')
  && mobilePanel.includes('Next members after Fetch')
  && mobilePanel.includes('profitability UNKNOWN')
  && !mobilePanel.includes('greenVerified'));
check('doc records queue, defer reasons and hard lines',
  doc.includes('InboxDollars') && doc.includes('Fetch')
  && doc.includes('NOT_CONNECTED') && doc.includes('UNKNOWN'));

report();

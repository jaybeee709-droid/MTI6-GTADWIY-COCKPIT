// Pocket completeness test — lane C.
// Run: node scripts/pocket-completeness-test.mjs
// Verifies: the 22-feature Pocket-Option-style registry
// (asset strip .. watchlist), each PRESENT / PARTIAL / MISSING /
// GATED / NOT_CONNECTED with an honest reason, a next step and
// evidence in files that exist; derived counts that recount
// exactly; execution gated everywhere (canExecute:false,
// placed:false, no profit promise). Payout/balance/order-book/
// news stay NOT_CONNECTED with NO_DATA/UNKNOWN wording — never
// zero-filled, never invented.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, WORKTREE } from './workforce-test-helpers.mjs';

const t = await loadBundled('src/pocket-completeness.ts', 'pocket-completeness-lane-c');
const { check, report } = makeChecks('Pocket completeness');

const REQUIRED = ['asset-strip', 'chart-types', 'timeframes', 'expiry',
  'amount', 'up-down', 'payout', 'balance', 'indicators', 'analysis',
  'order-book', 'alerts', 'journal', 'risk', 'history', 'demo-paper',
  'signals', 'social-copy', 'tournaments', 'open-trades',
  'news-calendar', 'watchlist'];
const STATUSES = ['PRESENT', 'PARTIAL', 'MISSING', 'GATED', 'NOT_CONNECTED'];

/* Truth / gate */
check('truth: OBSERVE_PREPARE_ONLY, execution DISABLED, code audit',
  t.POCKET_COMPLETENESS_TRUTH.mode === 'OBSERVE_PREPARE_ONLY' &&
  t.POCKET_COMPLETENESS_TRUTH.execution === 'DISABLED' &&
  t.POCKET_COMPLETENESS_TRUTH.canExecute === false &&
  t.POCKET_COMPLETENESS_TRUTH.placed === false &&
  t.POCKET_COMPLETENESS_TRUTH.guaranteedProfit === false &&
  t.POCKET_COMPLETENESS_TRUTH.winRate100Possible === false &&
  t.POCKET_COMPLETENESS_TRUTH.profit100Possible === false &&
  t.POCKET_COMPLETENESS_TRUTH.auditKind === 'CODE_AUDIT_NOT_LIVE_PREVIEW');
check('canExecuteTransaction() always false', t.canExecuteTransaction() === false);
check('status list is exactly the five honest states',
  t.POCKET_COMPLETENESS_STATUSES.join() === STATUSES.join());

/* Registry shape: all 22 brief-named features, in brief order */
const rows = t.POCKET_COMPLETENESS;
check('22 rows, brief order, ids unique',
  rows.length === 22 &&
  rows.map((r) => r.id).join() === REQUIRED.join() &&
  new Set(rows.map((r) => r.id)).size === 22,
  rows.map((r) => r.id).join());
check('every row: expectation/reason/next-step filled, valid status, gated',
  rows.every((r) => r.feature.length >= 8 &&
    r.pocketExpectation.length >= 40 && r.reason.length >= 80 &&
    r.nextStep.length >= 40 && STATUSES.includes(r.status) &&
    r.prepareOnly === true && r.canExecute === false &&
    r.guaranteedProfit === false));
check('every row cites evidence in audited files that exist',
  rows.every((r) => r.evidence.length >= 2 && r.evidence.every((e) => {
    const file = e.split(' ')[0];
    return t.POCKET_COMPLETENESS_AUDITED_FILES.includes(file) &&
      existsSync(path.join(WORKTREE, file));
  })),
  rows.flatMap((r) => r.evidence).filter((e) =>
    !existsSync(path.join(WORKTREE, e.split(' ')[0]))).join(','));
check('audited-file list itself all exists on disk',
  t.POCKET_COMPLETENESS_AUDITED_FILES.length >= 8 &&
  t.POCKET_COMPLETENESS_AUDITED_FILES.every((f) =>
    existsSync(path.join(WORKTREE, f))));

/* Honest statuses, feature by feature */
const statusOf = (id) => t.pocketCompletenessById(id)?.status;
const EXPECTED = {
  'asset-strip': 'PARTIAL', 'chart-types': 'PARTIAL',
  timeframes: 'PRESENT', expiry: 'PRESENT', amount: 'PRESENT',
  'up-down': 'GATED', payout: 'NOT_CONNECTED', balance: 'NOT_CONNECTED',
  indicators: 'PARTIAL', analysis: 'PARTIAL',
  'order-book': 'NOT_CONNECTED', alerts: 'PARTIAL', journal: 'PARTIAL',
  risk: 'PARTIAL', history: 'PARTIAL', 'demo-paper': 'PARTIAL',
  signals: 'MISSING', 'social-copy': 'MISSING', tournaments: 'MISSING',
  'open-trades': 'GATED', 'news-calendar': 'NOT_CONNECTED',
  watchlist: 'PRESENT',
};
check('all 22 statuses match the code audit',
  REQUIRED.every((id) => statusOf(id) === EXPECTED[id]),
  REQUIRED.filter((id) => statusOf(id) !== EXPECTED[id])
    .map((id) => `${id}=${statusOf(id)}`).join(','));
check('no row claims live trading: PRESENT rows still name their limits',
  t.pocketCompletenessByStatus('PRESENT').every((r) =>
    /NOT_CONNECTED|NO_DATA|UNKNOWN|fixed|differ|missing|only/i.test(r.reason)));
check('payout/balance/order-book/news: NOT_CONNECTED + NO_DATA/UNKNOWN, never 0',
  ['payout', 'balance', 'order-book', 'news-calendar'].every((id) => {
    const r = t.pocketCompletenessById(id);
    return r.status === 'NOT_CONNECTED' &&
      /NO_DATA|NO DATA|UNKNOWN|NOT_CONNECTED/.test(r.reason) &&
      !/\$0\.00(?![^]*never)/.test(r.reason.replace(/never \$0\.00/g, ''));
  }));
check('up-down + open-trades GATED with placed/canExecute honesty',
  /placed:false/.test(t.pocketCompletenessById('up-down').reason) &&
  /NO_DATA/.test(t.pocketCompletenessById('open-trades').reason) &&
  /gated/i.test(t.pocketCompletenessById('open-trades').reason));
check('signals/social/tournaments MISSING, ruling named as next step',
  ['signals', 'social-copy', 'tournaments'].every((id) =>
    /ruling/i.test(t.pocketCompletenessById(id).nextStep)));
check('chart-types names Line-only; indicators name missing overlay',
  /Only Line is live/.test(t.pocketCompletenessById('chart-types').reason) &&
  /overlay/.test(t.pocketCompletenessById('indicators').reason));
check('expiry/amount aligned to one canonical list, limits still named',
  /14 rungs, 5s\.\.4h/.test(t.pocketCompletenessById('expiry').reason) &&
  /derives its time/.test(t.pocketCompletenessById('expiry').reason) &&
  /8 presets, \$1\.\.\$500/.test(t.pocketCompletenessById('amount').reason) &&
  /UNKNOWN/.test(t.pocketCompletenessById('amount').reason) &&
  !/differ|Mismatch to fix/.test(
    t.pocketCompletenessById('expiry').reason +
    t.pocketCompletenessById('amount').reason));

/* Derived counts */
const audit = t.pocketCompletenessAudit();
check('derived counts: PRESENT 4, PARTIAL 9, MISSING 3, GATED 2, NOT_CONNECTED 4 = 22',
  audit.featureCount === 22 && audit.byStatus.PRESENT === 4 &&
  audit.byStatus.PARTIAL === 9 && audit.byStatus.MISSING === 3 &&
  audit.byStatus.GATED === 2 && audit.byStatus.NOT_CONNECTED === 4 &&
  Object.values(audit.byStatus).reduce((a, b) => a + b, 0) === 22,
  JSON.stringify(audit.byStatus));
check('counts and id lists match a recount of the rows',
  STATUSES.every((s) =>
    audit.byStatus[s] === rows.filter((r) => r.status === s).length &&
    audit.idsByStatus[s].join() ===
      rows.filter((r) => r.status === s).map((r) => r.id).join() &&
    t.pocketCompletenessByStatus(s).length === audit.byStatus[s]));
check('present + not-present partition the registry',
  audit.presentIds.join() === 'timeframes,expiry,amount,watchlist' &&
  audit.notPresentIds.length === 18 &&
  audit.presentIds.length + audit.notPresentIds.length === 22 &&
  audit.notPresentIds.every((id) => !audit.presentIds.includes(id)));
check('audit shape: gated, nothing placed, no profit promise',
  audit.execution === 'DISABLED' && audit.canExecute === false &&
  audit.placed === false && audit.guaranteedProfit === false &&
  audit.auditKind === 'CODE_AUDIT_NOT_LIVE_PREVIEW' &&
  audit.auditedFileCount === t.POCKET_COMPLETENESS_AUDITED_FILES.length);
check('unknown feature id -> null; empty status filter stays empty-safe',
  t.pocketCompletenessById('nope') === null &&
  Array.isArray(t.pocketCompletenessByStatus('PRESENT')));

report();

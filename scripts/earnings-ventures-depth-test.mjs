/* Earnings Ventures Depth test. Run: node scripts/earnings-ventures-depth-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/earnings-ventures-depth.ts', 'earnings-ventures-depth');
const { check, report } = makeChecks('Earnings Ventures Depth');
const panel = readFileSync('src/worlds/EarningsVenturesDepthPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/EarningsVenturesDepthPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');

check('ladder 6 rungs, Honeygain first, Kryptex experiment last',
  M.PLAYBOOK_LADDER.length === 6
  && M.PLAYBOOK_LADDER[0].id === 'honeygain-bandwidth'
  && M.PLAYBOOK_LADDER[5].id === 'kryptex-mobile-experiment'
  && M.PLAYBOOK_LADDER[5].oneByOneNote.includes('EXPERIMENT LAST'));
check('payout picker: PayPal $20 vs JumpTask ~$0.50, pick-before-earning copy',
  M.PAYOUT_MODE_OPTIONS.length === 2
  && M.PAYOUT_MODE_OPTIONS[0].minimumLabel.includes('$20')
  && M.PAYOUT_MODE_OPTIONS[1].minimumLabel.includes('$0.50')
  && M.PAYOUT_PICKER_COPY.header === 'PICK BEFORE YOU EARN'
  && M.PAYOUT_PICKER_COPY.body.includes('strand'));
check('empty ledger: quest 0/6 NOT_STARTED, payouts NO_DATA never $0',
  (() => { const q = M.deriveHoneygainQuest([]);
    return q.done === 0 && q.total === 6 && q.stage === 'NOT_STARTED'
      && q.recordedPayoutLabel.includes('NO_DATA') && !q.recordedPayoutLabel.includes('$0')
      && q.payoutMode === null; })());
check('join step locked until payout mode recorded',
  M.deriveHoneygainQuest([]).steps.find((s) => s.step.id === 'join').locked === true);
check('amount 0 rejected, blank amount records UNKNOWN null',
  M.validateVentureEvidence({ type: 'PAYOUT_RECEIVED', subjectId: 'honeygain-bandwidth', amount: 0, destination: 'PAYPAL', attestation: true }).ok === false
  && (() => { const v = M.validateVentureEvidence({ type: 'BALANCE_SNAPSHOT', subjectId: 'honeygain-bandwidth', attestation: true });
    return v.ok && v.record.amount === null && v.record.currency === null; })());
check('attestation required, secret note refused, future date refused, skip needs reason',
  M.validateVentureEvidence({ type: 'JOIN_CONFIRMED', subjectId: 'honeygain-bandwidth' }).ok === false
  && M.validateVentureEvidence({ type: 'BALANCE_SNAPSHOT', subjectId: 'x', note: 'seed phrase abc', attestation: true }).ok === false
  && M.validateVentureEvidence({ type: 'BALANCE_SNAPSHOT', subjectId: 'x', eventDate: '2999-01-01', attestation: true }).ok === false
  && M.validateVentureEvidence({ type: 'SKIPPED', subjectId: 'brave-rewards', attestation: true }).ok === false);
check('payout requires destination kind; mode record requires mode',
  M.validateVentureEvidence({ type: 'PAYOUT_RECEIVED', subjectId: 'honeygain-bandwidth', amount: 5, attestation: true }).ok === false
  && M.validateVentureEvidence({ type: 'PAYOUT_MODE_RECORDED', subjectId: 'honeygain-bandwidth', attestation: true }).ok === false);

const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
const rec = (input) => M.recordVentureEvidence({ subjectId: 'honeygain-bandwidth', attestation: true, ...input }, store);
check('record flow: read + mode + join + wifi + snapshot = 5/6 RUNNING, join unlocked',
  rec({ type: 'PLAYBOOK_READ' }).ok
  && rec({ type: 'PAYOUT_MODE_RECORDED', payoutMode: 'JUMPTASK' }).ok
  && rec({ type: 'JOIN_CONFIRMED' }).ok
  && rec({ type: 'SETUP_ATTESTED' }).ok
  && rec({ type: 'BALANCE_SNAPSHOT' }).ok
  && (() => { const q = M.deriveHoneygainQuest(M.loadVentureEvidence(store));
    return q.done === 5 && q.stage === 'RUNNING' && q.payoutMode === 'JUMPTASK'
      && q.steps.find((s) => s.step.id === 'join').locked === false
      && q.recordedPayoutLabel.includes('NO_DATA'); })());
check('snapshot never counts as payout; UNKNOWN-amount payout does not verify',
  rec({ type: 'PAYOUT_RECEIVED', destination: 'JUMPTASK' }).ok
  && (() => { const q = M.deriveHoneygainQuest(M.loadVentureEvidence(store));
    return q.verifiedPayouts.length === 0 && q.unknownAmountPayouts === 1 && q.done === 5; })());
check('known-amount payout verifies: 6/6 PAID_VERIFIED, total labelled, UNKNOWN excluded',
  rec({ type: 'PAYOUT_RECEIVED', amount: 0.62, currency: 'USD', destination: 'JUMPTASK' }).ok
  && (() => { const q = M.deriveHoneygainQuest(M.loadVentureEvidence(store));
    return q.done === 6 && q.stage === 'PAID_VERIFIED'
      && q.recordedPayoutLabel.includes('0.62 USD')
      && q.recordedPayoutLabel.includes('UNKNOWN amount not counted'); })());
check('ladder one-by-one: Honeygain joined unlocks gift rung only',
  (() => { const l = M.deriveLadderState(M.loadVentureEvidence(store));
    return l.currentId === 'gift-offerwall'
      && l.rungs[0].state === 'JOINED_OWNER_CONFIRMED'
      && l.rungs[2].state === 'LOCKED_ONE_AT_A_TIME'; })());
check('ventures chain: revenue UNKNOWN, phases recorded-only',
  (() => { const c = M.ventureQuestChain([]);
    return c.length > 0 && c.every((v) => v.revenueLabel.includes('UNKNOWN')
      && v.phases.every((p) => p.recorded === false)); })());
check('summary honest empty + laws hold hard lines',
  M.venturesDepthSummary([]).display.includes('NO_DATA')
  && M.VENTURES_DEPTH_LAWS.some((l) => l.includes('never sign up'))
  && M.VENTURES_DEPTH_LAWS.some((l) => l.includes('never $0')));
check('web panel mounted, 44px, no green hex, UNKNOWN copy present',
  earnings.includes('<EarningsVenturesDepthPanel />')
  && panel.includes('min-h-[44px]') && !panel.includes('#32D74B')
  && panel.includes('UNKNOWN') && panel.includes('PICK BEFORE YOU EARN') === false
  && panel.includes('PAYOUT_PICKER_COPY.header'));
check('mobile parity mounted, touch.min, same registry, UNKNOWN stated',
  mobileEarnings.includes('<EarningsVenturesDepthPanel />')
  && mobile.includes('touch.min') && mobile.includes('earnings-ventures-depth')
  && mobile.includes('UNKNOWN'));

report();

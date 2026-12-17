/* Security alerts: 5 levels, measured-only, governed ack. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const S = await loadBundled('src/security-alerts.ts', 'security-alerts');
const I = await loadBundled('src/immersive-command.ts', 'immersive-command');
const { check, report } = makeChecks('Security alerts');

const ev = (over = {}) => ({
  id: 'e1', category: 'unconfirmed-account-activity', measured: true,
  source: 'account-notice', observedAt: '2026-12-16T12:00:00Z', ...over,
});
const alertOf = (over) => S.classifySecurityEvent(ev(over)).alert;

check('validator clean, execution disabled',
  S.securityAlertsProblems().length === 0 && S.EXECUTION_STATE === 'DISABLED');
check('5 levels aligned 1:1 with immersive-command ALERT_LEVELS',
  S.SECURITY_ALERT_LEVELS.length === 5
  && S.SECURITY_ALERT_LEVELS.every((s, i) => {
    const a = I.ALERT_LEVELS[i];
    return s.level === a.level && s.color === a.color
      && s.cue === a.cue && s.priority === a.priority
      && s.redOnlyWhenActive === a.redOnlyWhenActive;
  })
  && S.SECURITY_ALERT_LEVELS.map((s) => s.colorName).join(',')
    === 'blue,green,amber,orange,red');
check('red #FF3B30 critical only, every level has visible equivalent',
  S.SECURITY_ALERT_LEVELS.filter((s) => s.color === '#FF3B30')
    .every((s) => s.level === 'critical' && s.redOnlyWhenActive)
  && S.SECURITY_ALERT_LEVELS.every((s) => s.visibleEquivalent.label
    && s.visibleEquivalent.icon && s.visibleEquivalent.bannerPrefix
    && s.visibleEquivalent.borderPattern));

check('classifier refuses unmeasured / unprovenanced / unknown / sensitive',
  S.classifySecurityEvent(ev({ measured: false })).reason === 'UNMEASURED'
  && S.classifySecurityEvent(null).accepted === false
  && S.classifySecurityEvent(ev({ source: '' })).reason === 'MISSING_PROVENANCE'
  && S.classifySecurityEvent(ev({ observedAt: 'not-a-date' })).reason === 'MISSING_PROVENANCE'
  && S.classifySecurityEvent(ev({ category: 'made-up-event' })).reason === 'UNKNOWN_CATEGORY'
  && S.classifySecurityEvent({ ...ev(), email: 'x@example.com' }).reason === 'SENSITIVE_DETAIL_REFUSED'
  && S.classifySecurityEvent({ ...ev(), token: 'abc' }).reason === 'SENSITIVE_DETAIL_REFUSED');
check('measured event classifies with generic title, no injected detail',
  (() => {
    const r = S.classifySecurityEvent(ev());
    return r.accepted && r.alert.level === 'caution'
      && r.alert.title.includes('Unconfirmed')
      && r.alert.groupKey === 'unconfirmed-account-activity:account-notice';
  })());
check('critical requires active; inactive critical refused, red never minted',
  S.classifySecurityEvent(ev({ category: 'active-critical-condition' })).reason
    === 'ACTIVE_REQUIRED_FOR_CRITICAL'
  && alertOf({ category: 'active-critical-condition', active: true }).level === 'critical');
check('presentation: red only while active, inactive critical drops red',
  (() => {
    const crit = alertOf({ category: 'active-critical-condition', active: true });
    const live = S.presentSecurityAlert(crit, { quietMode: false });
    const dead = S.presentSecurityAlert({ ...crit, active: false }, { quietMode: false });
    return live.color === '#FF3B30' && live.isRedActive
      && dead.color !== '#FF3B30' && !dead.isRedActive
      && dead.bannerText.includes('[INACTIVE]') && dead.visible === true;
  })());
check('quiet mode: high/critical interrupt only, visible equivalent always',
  (() => {
    const cases = [
      ['owner-lock-status-observed', false], ['provider-connection-verified', false],
      ['key-expiry-near', false], ['owner-lock-failed-attempt', true],
    ];
    const ok = cases.every(([category, interrupts]) => {
      const p = S.presentSecurityAlert(alertOf({ category }), { quietMode: true });
      return p.interrupts === interrupts && p.visible === true
        && p.visibleEquivalent.label.length > 0 && p.bannerText.length > 0;
    });
    const crit = alertOf({ category: 'active-critical-condition', active: true });
    return ok && S.presentSecurityAlert(crit, { quietMode: true }).interrupts === true
      && S.presentSecurityAlert(alertOf({ category: 'key-expiry-near' }), { quietMode: false }).interrupts === true;
  })());

check('unconfirmed activity: UNCONFIRMED, UNKNOWN attribution, never assumed owner',
  (() => {
    const a = alertOf({});
    return a.confirmation === 'UNCONFIRMED' && a.attribution === 'UNKNOWN'
      && S.UNCONFIRMED_ACTIVITY_POLICY.assumedOwner === false
      && S.UNCONFIRMED_ACTIVITY_POLICY.sensitiveDetailRecorded === false
      && S.UNCONFIRMED_ACCOUNT_ACTIVITY_CATEGORIES.length === 6
      && S.presentSecurityAlert(a, { quietMode: false }).bannerText.includes('[UNCONFIRMED]');
  })());
check('acknowledgement governed: owner only, ack != resolve/confirm, no double-ack',
  (() => {
    const a = alertOf({});
    if (S.acknowledgeSecurityAlert(a, { actor: 'star', acknowledgedAt: '2026-12-16T13:00:00Z' }).reason !== 'OWNER_ONLY') return false;
    if (S.acknowledgeSecurityAlert(a, { actor: 'owner', acknowledgedAt: '' }).reason !== 'MISSING_TIMESTAMP') return false;
    const acked = S.acknowledgeSecurityAlert(a, { actor: 'owner', acknowledgedAt: '2026-12-16T13:00:00Z' });
    if (!acked.accepted || acked.resolvesCondition !== false
      || acked.confirmsAttribution !== false
      || acked.alert.confirmation !== 'UNCONFIRMED'
      || acked.alert.attribution !== 'UNKNOWN') return false;
    if (S.acknowledgeSecurityAlert(acked.alert, { actor: 'owner', acknowledgedAt: '2026-12-16T14:00:00Z' }).reason !== 'ALREADY_ACKNOWLEDGED') return false;
    const info = alertOf({ category: 'owner-lock-status-observed' });
    return S.acknowledgeSecurityAlert(info, { actor: 'owner', acknowledgedAt: '2026-12-16T13:00:00Z' }).reason === 'ACK_NOT_REQUIRED';
  })());

check('cooldown/grouping: repeat grouped-visible, elapsed re-interrupts, critical never suppressed',
  (() => {
    const first = alertOf({ id: 'a', observedAt: '2026-12-16T12:00:00Z' });
    const repeat = alertOf({ id: 'b', observedAt: '2026-12-16T12:30:00Z' });
    const grouped = S.decideDelivery(repeat, [first], '2026-12-16T12:30:00Z');
    const later = S.decideDelivery(repeat, [first], '2026-12-17T12:30:00Z');
    const crit = alertOf({ category: 'active-critical-condition', active: true });
    const critDecision = S.decideDelivery(crit, [crit], '2026-12-16T12:01:00Z');
    const groups = S.groupSecurityAlerts([first, repeat,
      alertOf({ id: 'c', category: 'owner-lock-failed-attempt', source: 'owner-lock' })]);
    return S.decideDelivery(first, [], '2026-12-16T12:00:00Z').reason === 'FIRST_IN_GROUP'
      && grouped.deliver === 'GROUPED_VISIBLE_ONLY' && grouped.visibleInList === true
      && later.deliver === 'INTERRUPT' && later.reason === 'COOLDOWN_ELAPSED'
      && critDecision.deliver === 'INTERRUPT'
      && critDecision.reason === 'CRITICAL_NEVER_SUPPRESSED'
      && groups[0].highestLevel === 'high'
      && groups.find((g) => g.count === 2).unacknowledged === 2;
  })());

check('owner lock: Google + app password both required, unmeasured honest',
  S.evaluateOwnerLock({ measured: true, googleVerified: true, appPasswordVerified: true }) === 'UNLOCKED'
  && S.evaluateOwnerLock({ measured: true, googleVerified: true, appPasswordVerified: false }) === 'LOCKED'
  && S.evaluateOwnerLock({ measured: true, googleVerified: false, appPasswordVerified: true }) === 'LOCKED'
  && S.evaluateOwnerLock({ measured: false, googleVerified: true, appPasswordVerified: true }) === 'UNMEASURED'
  && S.OWNER_LOCK_POLICY.factors.join('+') === 'Google sign-in+app password');
check('key hygiene names-only: name+ladder accepted, values refused',
  S.validateKeyReference({ name: 'MTI6_EXAMPLE_API_KEY', state: 'KEY_STORED' }).accepted === true
  && S.validateKeyReference({ name: 'MTI6_EXAMPLE_API_KEY', state: 'KEY_STORED', value: 'sk-live-123' }).reason === 'VALUE_REFUSED'
  && S.validateKeyReference({ name: 'sk-live-123456789', state: 'KEY_STORED' }).reason === 'BAD_NAME'
  && S.validateKeyReference({ name: 'MTI6_EXAMPLE_API_KEY', state: 'CONNECTED' }).reason === 'BAD_STATE'
  && S.KEY_HYGIENE_POLICY.ladder[0] === 'KEY_STORED'
  && S.KEY_HYGIENE_POLICY.ladder.at(-1) === 'STAR_ROUTING_AUTHORIZED');
check('gates: main/PR1/money/secrets/destructive, explicit owner yes only',
  S.SECURITY_GATES.map((g) => g.id).join(',')
    === 'main-production,pr-1,money,secrets,destructive'
  && S.SECURITY_GATES.every((g) => g.requiresExplicitOwnerYes)
  && S.GATE_POLICY.blanketApprovalSuffices === false
  && S.GATE_POLICY.acknowledgementSuffices === false
  && S.GATE_POLICY.silenceIsApproval === false);

const src = readFileSync(path.join(WORKTREE, 'src/security-alerts.ts'), 'utf8');
const doc = readFileSync(path.join(WORKTREE, 'docs/SECURITY-ALERTS-2026-12-16.md'), 'utf8');
check('source: no clock/fetch/storage/execution, doc covers policy',
  !/Date\.now|fetch\(|localStorage|sendTransaction|eth_send/.test(src)
  && doc.includes('UNCONFIRMED') && doc.includes('#FF3B30')
  && doc.includes('quiet mode') && doc.includes('names only')
  && doc.includes('PR #1'));
finish(report);

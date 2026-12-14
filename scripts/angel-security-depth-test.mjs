// Lane W2-6 (2026-12-14): Security / Angels depth.
// - Shared angel-security-model: domains as categories, lifecycle
//   meanings, evidence gate (no evidence → no CONFIRMED/ACTIVE,
//   never Globe red), visibility, safe remediations prepare-only,
//   STAR security summary quiet/NOT_CONNECTED honesty.
// - Web store: addEvidence (secret-shaped refused), holds refuse
//   transitions, assignment still refuses UNVERIFIED Angels.
// - Knowledge Layer: angelReadOwnAuditTrail own-records only
//   (Recall Q1/Q2), financial excluded, denial reveals no identity.
// - Mobile parity: SecurityScreen consumes shared model via gate.
// Run from the worktree root: node scripts/angel-security-depth-test.mjs
import { readFileSync } from 'node:fs';
import {
  installLocalStorageShim,
  loadBundled,
  makeChecks,
  finish,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('Angel security depth (W2-6)');
const read = (p) => readFileSync(p, 'utf8');

const model = await loadBundled(
  'packages/knowledge-data/src/angel-security-model.ts',
  'angel-security-model',
);
const registry = await loadBundled(
  'packages/knowledge-data/src/angel-registry.ts',
  'angel-registry-w26',
);

/* Registry truth: all 7 approved (owner ruling Dec 14, 2026) */
check('registry: exactly 7 approved Angels', registry.APPROVED_ANGEL_IDS.length === 7);
check('registry: RAGUEL/SARIEL/REMIEL approved and assignable',
  ['angel-raguel', 'angel-sariel', 'angel-remiel'].every((id) => registry.isApprovedAngel(id)));
check('registry: SARIEL alias SARAQAEL, one entry',
  registry.getAngel('angel-sariel').alias === 'SARAQAEL' &&
  registry.ANGEL_REGISTRY.filter((a) => a.name === 'SARIEL' || a.name === 'SARAQAEL').length === 1);
check('registry: unknown angel id not approved', !registry.isApprovedAngel('angel-nobody'));

/* Domains + lifecycle */
check('model: 4 security domains with scope',
  model.SECURITY_DOMAINS.length === 4 && model.SECURITY_DOMAINS.every((d) => d.scope.length > 10));
check('model: lifecycle DETECTED→POST_INCIDENT_REVIEW with meanings',
  model.ALERT_STATES[0] === 'DETECTED' &&
  model.ALERT_STATES[6] === 'POST_INCIDENT_REVIEW' &&
  model.ALERT_STATES.every((s) => model.ALERT_STATE_MEANINGS[s].length > 10));

const ev = { id: 'e1', kind: 'OWNER_OBSERVATION', summary: 'Saw it in account activity', source: 'provider account page', recordedAt: '2026-12-14T00:00:00Z', recordedBy: 'owner' };
const bare = { id: 'a1', domain: 'CYBER_IDENTITY', state: 'VERIFYING', evidence: [], history: [{ to: 'DETECTED' }, { to: 'VERIFYING' }] };
const withEv = { ...bare, evidence: [ev] };

/* Evidence gate */
check('gate: CONFIRMED refused without evidence',
  model.transitionGate(bare, 'CONFIRMED').allowed === false &&
  /evidence-gated/.test(model.transitionGate(bare, 'CONFIRMED').error));
check('gate: CONFIRMED allowed with evidence', model.transitionGate(withEv, 'CONFIRMED').allowed === true);
check('gate: illegal jump refused', model.transitionGate(withEv, 'ACTIVE').allowed === false);
check('gate: secret-shaped evidence refused',
  model.validateEvidenceInput({ kind: 'OWNER_OBSERVATION', summary: 'password: hunter2', source: 'x' }) !== null);
check('gate: unsourced evidence refused',
  model.validateEvidenceInput({ kind: 'OWNER_OBSERVATION', summary: 'saw it', source: ' ' }) !== null);

/* Visibility + Globe red */
check('visibility: no-evidence alert is record-only',
  model.alertVisibility(bare).visibility === 'RECORD_ONLY');
const activeNoEv = { ...bare, state: 'ACTIVE', history: [{ to: 'CONFIRMED' }, { to: 'ACTIVE' }] };
check('visibility: ACTIVE without evidence is inconsistent, never red',
  model.alertVisibility(activeNoEv).visibility === 'INCONSISTENT' &&
  model.isVerifiedActiveAlert(activeNoEv) === false);
const activeEv = { ...activeNoEv, evidence: [ev] };
check('visibility: verified active alert is alarm-visible and red-eligible',
  model.alertVisibility(activeEv).visibility === 'ALARM_VISIBLE' &&
  model.isVerifiedActiveAlert(activeEv) === true);
const activeNoConfirm = { ...activeEv, history: [{ to: 'ACTIVE' }] };
check('visibility: ACTIVE without CONFIRMED step never red',
  model.isVerifiedActiveAlert(activeNoConfirm) === false);

/* Summaries + STAR seam */
const quiet = model.starSecuritySummary([]);
check('star: empty register is QUIET_NOT_CONNECTED, no all-clear claim',
  quiet.posture === 'QUIET_NOT_CONNECTED' && /not a measured all-clear/.test(quiet.line));
check('star: verified active named with red rule',
  model.starSecuritySummary([activeEv]).posture === 'VERIFIED_ACTIVE_ALERT');
const domains = model.domainSummary([]);
check('domains: empty register reads QUIET per domain',
  domains.length === 4 && domains.every((d) => d.posture === 'QUIET_NO_ALERTS_RECORDED' && d.total === 0));

/* Safe remediations: prepare-only, nothing executes */
check('remediations: all reversible, owner-required, executes=false',
  model.SAFE_REMEDIATIONS.every((r) => r.reversible === true && r.requiresOwner === true && r.executes === false));
check('remediations: no-evidence plan is gather/hold/escalate only',
  model.remediationPlan(bare).every((r) => ['gather-evidence', 'record-hold', 'escalate-owner'].includes(r.id)));

/* Web store behaviour */
const store = await loadBundled('src/angel-security.ts', 'angel-security-w26');
let s = store.loadAngelStore();
let res = store.createAlert(s, {
  domain: 'CYBER_IDENTITY', title: 'Odd sign-in', description: 'Windows sign-in not recognized',
  affectedSystem: 'google-account', severity: 'CAUTION',
});
check('store: alert created at DETECTED, no evidence claimed',
  res.error === null && res.store.alerts[0].state === 'DETECTED' &&
  /No evidence recorded yet/.test(res.store.alerts[0].history[0].note));
s = res.store;
const id = s.alerts[0].id;
res = store.transitionAlert(s, id, 'VERIFYING');
s = res.store;
res = store.transitionAlert(s, id, 'CONFIRMED');
check('store: CONFIRMED refused without evidence', res.error !== null && /evidence-gated/.test(res.error));
res = store.addEvidence(s, id, { kind: 'ACCOUNT_ACTIVITY', summary: 'Sign-in listed in recent activity', source: 'Google Account security page' });
check('store: evidence recorded, state unmoved',
  res.error === null && res.store.alerts[0].evidence.length === 1 && res.store.alerts[0].state === 'VERIFYING');
s = res.store;
res = store.addEvidence(s, id, { kind: 'OTHER_RECORDED', summary: 'seed phrase words here', source: 'note' });
check('store: secret-shaped evidence refused', res.error !== null);
res = store.placeHold(s, id, 'gathering evidence');
s = res.store;
res = store.transitionAlert(s, id, 'CONFIRMED');
check('store: held alert refuses transitions', res.error !== null && /on hold/.test(res.error));
res = store.releaseHold(s, id);
s = res.store;
res = store.transitionAlert(s, id, 'CONFIRMED');
check('store: CONFIRMED allowed after evidence + hold release',
  res.error === null && res.store.alerts[0].state === 'CONFIRMED');
s = res.store;
res = store.assignAngelToAlert(s, id, 'angel-nobody');
check('store: unknown Angel assignment refused', res.error !== null && /not an approved Angel/.test(res.error));
res = store.assignAngelToAlert(s, id, 'angel-raguel');
check('store: RAGUEL assignment recorded (approved Dec 14)', res.error === null && res.store.alerts[0].assignedAngelId === 'angel-raguel');
s = res.store;
res = store.assignAngelToAlert(s, id, 'angel-michael');
check('store: approved Angel assignment recorded', res.error === null && res.store.alerts[0].assignedAngelId === 'angel-michael');

/* Knowledge Layer own-records seam */
const kl = await loadBundled('src/knowledge-layer.ts', 'knowledge-layer-w26');
const own = kl.angelReadOwnAuditTrail('angel-michael');
check('kl: own-audit read OK for approved Angel', own.result === 'OK' && Array.isArray(own.data.auditView));
check('kl: own-audit excludes financial targets',
  own.data.auditView.every((r) => r.actor.kind !== 'financial'));
const raguelOwn = kl.angelReadOwnAuditTrail('angel-raguel');
check('kl: own-audit read OK for RAGUEL (approved Dec 14)', raguelOwn.result === 'OK');
const denied = kl.angelReadOwnAuditTrail('angel-nobody');
check('kl: unknown Angel denied, no record identity revealed',
  denied.result === 'DENIED' && denied.data === null && !/alert-/.test(denied.provenance.note));

/* Source contracts: single home + parity surfaces */
const webStore = read('src/angel-security.ts');
check('contract: web store re-exports shared model',
  /from '\.\.\/packages\/knowledge-data\/src\/angel-security-model'/.test(webStore));
const panel = read('src/worlds/AngelsPanel.tsx');
check('contract: AngelsPanel shows domain board + evidence gate + STAR summary',
  /domainSummary/.test(panel) && /Evidence gate/.test(panel) && /starSecuritySummary/.test(panel));
const secWorld = read('src/worlds/OtherWorlds-security.tsx');
check('contract: SecurityWorld records evidence + holds + remediation plan',
  /addEvidence/.test(secWorld) && /placeHold/.test(secWorld) && /remediationPlan/.test(secWorld));
const mobileScreen = read('mobile/src/screens/SecurityScreen.tsx');
check('contract: mobile SecurityScreen consumes shared model, honest quiet',
  /readSecurityModel/.test(mobileScreen) && /QUIET/.test(mobileScreen) && /UNAVAILABLE/.test(mobileScreen));
const starCtx = read('src/star-context.ts');
check('contract: STAR context carries security posture line', /starSecuritySummary/.test(starCtx));

finish(report);

// Bot Verification Pipeline (Track B, 2026-12-13): exact stage
// order, no skipped stages, no fake verification, qualitative
// Earnings Potential bands only (no numeric score anywhere),
// UNKNOWN never zero, ACTIVE only by recorded Daniel APPROVE
// then ACTIVATE, provenance on every transition, canonical
// Tribe + STAR only (Angels refused), execution DISABLED.
// Run: node scripts/bot-verification-pipeline-test.mjs
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const m = await loadBundled('src/bot-verification-pipeline.ts', 'bot-verification-pipeline');
const { check, report } = makeChecks('Bot Verification Pipeline');

check('honesty guard clean', m.botVerificationHonestyViolations().length === 0,
  m.botVerificationHonestyViolations().join(','));
check('chain exact 8 stages in order', m.VERIFICATION_STAGES.join('>') ===
  'DISCOVERED>REPUTATION_CHECKED>ANALYZED>RISK_ASSESSED>VERIFIED>RATED>DANIEL_REVIEW>ACTIVE');
check('stage rules cover chain, all FRAMEWORK (no feed claimed live)',
  m.VERIFICATION_STAGE_RULES.length === 8 &&
  m.VERIFICATION_STAGE_RULES.every((s, i) => s.stage === m.VERIFICATION_STAGES[i] && s.readiness === 'FRAMEWORK'));
check('bands qualitative only, UNKNOWN first',
  m.EARNINGS_POTENTIAL_BANDS.join(',') === 'UNKNOWN,LOW,MEDIUM,HIGH,EXCEPTIONAL');
check('actors STAR + canonical 12, Angels refused',
  m.VERIFICATION_BOTS.length === 13 && m.VERIFICATION_BOTS[0] === 'STAR' &&
  ['JUDAH', 'BENJAMIN'].every((n) => m.isVerificationBot(n)) &&
  ['MICHAEL', 'GABRIEL', 'RAPHAEL', 'URIEL', 'Research'].every((n) => !m.isVerificationBot(n)));

const T = (n) => `2026-12-13T22:0${n}:00Z`;
check('candidate without provenance refused',
  !m.createVerificationRecord({ label: 'X', subjectKind: 'opportunity', provenance: '', discoveredBy: 'STAR', recordedAt: T(0) }).ok);
check('candidate by invented name / Angel refused',
  !m.createVerificationRecord({ label: 'X', subjectKind: 'opportunity', provenance: 'src', discoveredBy: 'Elara', recordedAt: T(0) }).ok &&
  !m.createVerificationRecord({ label: 'X', subjectKind: 'opportunity', provenance: 'src', discoveredBy: 'MICHAEL', recordedAt: T(0) }).ok);
check('candidate with numeric score field refused',
  !m.createVerificationRecord({ label: 'X', subjectKind: 'opportunity', provenance: 'src', discoveredBy: 'STAR', recordedAt: T(0), score: 87 }).ok);

let rec = m.createVerificationRecord({
  label: 'Recorded Candidate', subjectKind: 'opportunity',
  provenance: 'owner note 2026-12-13', discoveredBy: 'JUDAH', recordedAt: T(0),
}).record;
check('candidate DISCOVERED / UNVERIFIED / band UNKNOWN / execution DISABLED',
  rec.state === 'DISCOVERED' && rec.truthState === 'UNVERIFIED' &&
  rec.earningsPotential === 'UNKNOWN' && rec.riskBand === 'UNKNOWN' &&
  rec.execution === 'DISABLED' && m.verificationRecordViolations(rec).length === 0,
  m.verificationRecordViolations(rec).join(','));

check('skipped stage refused (DISCOVERED -> VERIFIED)',
  !m.advanceVerification(rec, { to: 'VERIFIED', actor: 'STAR', recordedAt: T(1), provenance: 'chat',
    evidence: [{ label: 'a', provenance: 'src-a' }, { label: 'b', provenance: 'src-b' }] }).ok);
check('band before RATED refused',
  !m.advanceVerification(rec, { to: 'REPUTATION_CHECKED', actor: 'STAR', recordedAt: T(1), provenance: 'chat', earningsPotential: 'HIGH' }).ok);
check('transition without provenance/timestamp refused',
  !m.advanceVerification(rec, { to: 'REPUTATION_CHECKED', actor: 'STAR', recordedAt: '', provenance: '' }).ok);

const step = (r, to, extra = {}) => m.advanceVerification(r, {
  to, actor: 'REUBEN', recordedAt: T(1), provenance: `recorded ${to} 2026-12-13`, ...extra,
}).record;
rec = step(rec, 'REPUTATION_CHECKED');
rec = step(rec, 'ANALYZED');
check('risk assessment without qualitative band refused',
  !m.advanceVerification(rec, { to: 'RISK_ASSESSED', actor: 'STAR', recordedAt: T(2), provenance: 'chat' }).ok);
rec = step(rec, 'RISK_ASSESSED', { riskBand: 'MEDIUM' });
check('fake verification refused (no evidence / one source twice)',
  !m.advanceVerification(rec, { to: 'VERIFIED', actor: 'STAR', recordedAt: T(3), provenance: 'chat' }).ok &&
  !m.advanceVerification(rec, { to: 'VERIFIED', actor: 'STAR', recordedAt: T(3), provenance: 'chat',
    evidence: [{ label: 'a', provenance: 'same-src' }, { label: 'b', provenance: 'same-src' }] }).ok);
check('still UNVERIFIED before VERIFIED stage', rec.truthState === 'UNVERIFIED');
rec = step(rec, 'VERIFIED', { evidence: [
  { label: 'source record', provenance: 'official listing 2026-12-13' },
  { label: 'independent check', provenance: 'second source 2026-12-13' },
] });
check('VERIFIED with two independent evidence refs promotes truthState',
  rec.state === 'VERIFIED' && rec.truthState === 'VERIFIED' && rec.evidence.length === 2);
check('numeric rating at RATED refused',
  !m.advanceVerification(rec, { to: 'RATED', actor: 'STAR', recordedAt: T(4), provenance: 'chat', earningsPotential: '87' }).ok &&
  !m.advanceVerification(rec, { to: 'RATED', actor: 'STAR', recordedAt: T(4), provenance: 'chat', score: 87, earningsPotential: 'HIGH' }).ok);
rec = step(rec, 'RATED', { earningsPotential: 'HIGH' });
check('RATED qualitative band only', rec.earningsPotential === 'HIGH' &&
  !/score|apy|expectedReturn/i.test(JSON.stringify(rec)));
check('bot cannot jump RATED -> ACTIVE',
  !m.advanceVerification(rec, { to: 'ACTIVE', actor: 'STAR', recordedAt: T(5), provenance: 'chat' }).ok);
rec = step(rec, 'DANIEL_REVIEW');
check('ACTIVATE without prior recorded Daniel APPROVE refused',
  !m.danielReviewDecision(rec, { decision: 'ACTIVATE', recordedAt: T(6), provenance: 'Daniel chat' }).ok);
check('Daniel decision without provenance refused',
  !m.danielReviewDecision(rec, { decision: 'APPROVE', recordedAt: T(6), provenance: '' }).ok);

const watch = m.danielReviewDecision(rec,
  { decision: 'WATCHLIST', recordedAt: T(6), provenance: 'Daniel chat 2026-12-13' }).record;
check('WATCHLIST parks record, validator clean',
  watch.state === 'WATCHLIST' && m.verificationRecordViolations(watch).length === 0,
  m.verificationRecordViolations(watch).join(','));
const back = m.danielReviewDecision(watch,
  { decision: 'RETURN_TO_REVIEW', recordedAt: T(7), provenance: 'Daniel chat 2026-12-13' }).record;
check('RETURN_TO_REVIEW only from WATCHLIST, validator clean',
  back.state === 'DANIEL_REVIEW' && m.verificationRecordViolations(back).length === 0,
  m.verificationRecordViolations(back).join(','));
const rejected = m.danielReviewDecision(back,
  { decision: 'REJECT', recordedAt: T(8), provenance: 'Daniel chat 2026-12-13' }).record;
check('REJECT terminal, validator clean',
  rejected.state === 'REJECTED' && m.verificationRecordViolations(rejected).length === 0 &&
  !m.danielReviewDecision(rejected, { decision: 'APPROVE', recordedAt: T(9), provenance: 'x' }).ok);

let active = m.danielReviewDecision(rec,
  { decision: 'APPROVE', recordedAt: T(6), provenance: 'Daniel chat 2026-12-13' }).record;
check('APPROVE recorded, still DANIEL_REVIEW (not yet active)',
  active.state === 'DANIEL_REVIEW' && m.verificationRecordViolations(active).length === 0);
active = m.danielReviewDecision(active,
  { decision: 'ACTIVATE', recordedAt: T(7), provenance: 'Daniel chat 2026-12-13' }).record;
check('ACTIVE only after Daniel APPROVE then ACTIVATE, execution still DISABLED',
  active.state === 'ACTIVE' && active.execution === 'DISABLED' &&
  m.verificationRecordViolations(active).length === 0,
  m.verificationRecordViolations(active).join(','));
check('provenance on every transition',
  active.history.every((h) => h.provenance.trim() && h.recordedAt) &&
  active.history.length === 9, String(active.history.length));

/* Validator catches hand-built fakes. */
const fakeActive = { ...rec, state: 'ACTIVE' };
check('validator flags ACTIVE without Daniel approval',
  m.verificationRecordViolations(fakeActive).includes('active-without-recorded-daniel-approve-then-activate'));
const fakeVerified = { ...rec, truthState: 'VERIFIED', evidence: [] };
check('validator flags VERIFIED truthState without evidence',
  m.verificationRecordViolations(fakeVerified).length > 0);
const scored = { ...rec, score: 42 };
check('validator flags numeric score field',
  m.verificationRecordViolations(scored).some((v) => v.startsWith('forbidden-field')));

check('empty summary NO_DATA / NOT_CONNECTED / UNKNOWN',
  (() => { const s = m.verificationSummary([]);
    return s.state === 'NO_DATA' && s.discoveryFeed === 'NOT_CONNECTED' &&
      s.earnings === 'UNKNOWN' && s.stages === 8 && s.records === 0; })());
check('STAR line claims no earnings or activity',
  !/earned|profit|guaranteed/i.test(m.starVerificationLine([])) &&
  /execution DISABLED/.test(m.starVerificationLine([])));

const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));
check('package export + src shim present',
  pkg.exports['./bot-verification-pipeline'] === './src/bot-verification-pipeline.ts' &&
  readFileSync('src/bot-verification-pipeline.ts', 'utf8')
    .includes('packages/knowledge-data/src/bot-verification-pipeline'));
const panel = readFileSync('src/worlds/BotVerificationPanel.tsx', 'utf8');
check('panel: 44px targets, honest NO_DATA, no green/red misuse, mounted in Earnings',
  panel.includes('minHeight: 44') && panel.includes('NO_DATA') &&
  !panel.includes('#32D74B') && !/#FF3B30|#FF0000/.test(panel) &&
  readFileSync('src/worlds/EarningsWorld.tsx', 'utf8').includes('<BotVerificationPanel />'));

finish(report());

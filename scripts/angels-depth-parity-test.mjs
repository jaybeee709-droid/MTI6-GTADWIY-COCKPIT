// Lane 14b (2026-12-15): Angels depth parity.
// Pins: canonical isVerifiedActiveAlert everywhere (Globe/orb/
// mood/PCC), TS provenance port + roster derivation, evidence/
// hold normalizer, Alert Center NOT_CONNECTED honesty, RQ5
// denial untouched. Source contracts prove wiring, not render.
// Run from worktree root: node scripts/angels-depth-parity-test.mjs
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('Angels depth parity (14b)');
const read = (p) => readFileSync(p, 'utf8');

const model = await loadBundled('packages/knowledge-data/src/angel-security-model.ts', 'angel-model-14b');
const registry = await loadBundled('packages/knowledge-data/src/angel-registry.ts', 'angel-registry-14b');
const globe = await loadBundled('src/globe-living-depth.ts', 'globe-depth-14b');
const pcc = await loadBundled('packages/knowledge-data/src/planetary-control-center.ts', 'pcc-14b');

const ev = { id: 'e1', kind: 'OWNER_OBSERVATION', summary: 'seen', source: 'provider page', recordedAt: '2026-12-15T00:00:00Z', recordedBy: 'owner' };
const hist = [{ to: 'CONFIRMED' }, { to: 'ACTIVE' }];
const cases = [
  { state: 'ACTIVE', history: hist, evidence: [ev], domain: 'CYBER_IDENTITY' },
  { state: 'ACTIVE', history: hist, evidence: [], domain: 'CYBER_IDENTITY' },
  { state: 'ACTIVE', history: [{ to: 'ACTIVE' }], evidence: [ev], domain: 'CYBER_IDENTITY' },
  { state: 'ACTIVE', domain: 'CYBER_IDENTITY' },
  { state: 'CONFIRMED', history: hist, evidence: [ev], domain: 'CYBER_IDENTITY' },
  { state: 'DETECTED', domain: 'CYBER_IDENTITY' },
];
check('parity: globe red === canonical isVerifiedActiveAlert on every case',
  cases.every((c) => globe.isRedAlert(c) === model.isVerifiedActiveAlert(c) &&
    globe.alertTone(c).red === model.isVerifiedActiveAlert(c) &&
    globe.isVerifiedActiveAlert(c) === model.isVerifiedActiveAlert(c)));
check('parity: only verified-active case is red',
  cases.filter((c) => model.isVerifiedActiveAlert(c)).length === 1);

/* Source contracts: canonical name at every red surface */
for (const [file, label] of [
  ['src/app-star-orb.tsx', 'orb'],
  ['src/app-shell-state.ts', 'mood'],
  ['src/worlds/WorldGlobe-core.tsx', 'globe'],
  ['src/worlds/MeaningStarsLayer.tsx', 'meaning stars'],
  ['src/worlds/OtherWorlds-security.tsx', 'security world'],
]) {
  const src = read(file);
  check(`canonical: ${label} uses isVerifiedActiveAlert, no isRedAlert`, src.includes('isVerifiedActiveAlert') && !src.includes('isRedAlert'));
}
const sec = read('src/worlds/OtherWorlds-security.tsx');
check('security world: red only on verified-active card (single FF3B30)',
  (sec.match(/#FF3B30/g) || []).length === 1 && sec.includes("isCanonicalRedAlert(a) ? 'border-[#FF3B30]'"));
check('security world: 44px floor, no h-9 inputs, text floor 11px',
  !sec.includes('h-9 ') && !sec.includes('text-[9px]') && !sec.includes('text-[10px]'));
check('security world: Angel assignment UI wired honest',
  sec.includes('assignAngelToAlert') && sec.includes('ANGEL ASSIGNMENT') && sec.includes('assignment never moves state'));

/* Provenance port + roster derivation */
const michael = registry.getAngel('angel-michael');
check('provenance: MICHAEL Daniel 10:13 KJV + Jude 1:9',
  michael.sourceBook === 'Daniel' && michael.sourceReference === 'Daniel 10:13' &&
  michael.sourceTier === 'KJV' && michael.alsoReferencedIn.includes('Jude 1:9'));
check('provenance: RAPHAEL Tobit 12:15 APOCRYPHA, URIEL 2 Esdras 4:1',
  registry.getAngel('angel-raphael').sourceReference === 'Tobit 12:15' &&
  registry.getAngel('angel-uriel').sourceReference === '2 Esdras 4:1');
check('provenance: RAGUEL/SARIEL/REMIEL book UNKNOWN, reference null',
  ['angel-raguel', 'angel-sariel', 'angel-remiel'].every((id) => {
    const a = registry.getAngel(id);
    return a.sourceBook === 'UNKNOWN' && a.sourceReference === null && a.sourceTier === 'APOCRYPHA';
  }));
const roster = registry.angelRosterSummary();
check('roster derivation: 7 total/approved/assignable, KJV 2 APOCRYPHA 5',
  roster.total === 7 && roster.approved === 7 && roster.assignable === 7 &&
  roster.byTier.KJV === 2 && roster.byTier.APOCRYPHA === 5 && roster.withReference === 4 &&
  roster.unknownSourceBook.join(',') === 'RAGUEL,SARIEL,REMIEL');
check('roster derivation matches registry length (no hand-kept count)',
  roster.total === registry.ANGEL_REGISTRY.length);

/* Normalizer */
const legacyEv = model.normalizeEvidenceList([
  { kind: 'STAR_ACTION', reference: "STAR action 'x': detail", recordedAt: '2026-12-14T00:00:00Z' },
  { kind: 'SECURITY_HOLD', reference: 'Hold placed: reason', recordedAt: '2026-12-14T00:00:00Z' },
  { kind: 'OTHER_RECORDED', reference: 'password: hunter2' },
  { kind: 'OTHER_RECORDED' },
  ev,
]);
check('normalizer: legacy evidence mapped, secret/reference-less dropped counted',
  legacyEv.records.length === 3 && legacyEv.dropped === 2 &&
  legacyEv.records[0].kind === 'OTHER_RECORDED' && legacyEv.records[0].summary.includes('STAR action'));
const legacyHolds = model.normalizeHoldList([
  { holdId: 'h1', alertId: 'a1', state: 'ACTIVE', enteredAt: '2026-12-14T00:00:00Z', authorizedBy: 'owner', reason: 'r', resolvedAt: null },
  { holdId: 'h2', alertId: 'a2', state: 'RESOLVED', enteredAt: '2026-12-14T00:00:00Z', authorizedBy: 'owner', reason: 'r', resolvedAt: null },
  { holdId: 'h3', state: 'ACTIVE' },
]);
check('normalizer: legacy holds mapped, resolved never freezes, alert-less dropped',
  legacyHolds.records.length === 2 && legacyHolds.dropped === 1 &&
  legacyHolds.records[0].releasedAt === null && legacyHolds.records[1].releasedAt !== null &&
  legacyHolds.records[0].placedBy === 'owner');

/* Alert Center honesty */
const rows = pcc.pccAlertCenterRows([]);
check('alert center: unconnected categories NOT_CONNECTED count null, security recorded 0',
  rows.filter((r) => r.state === 'NOT_CONNECTED').every((r) => r.count === null) &&
  rows.find((r) => r.category === 'security').count === 0 &&
  rows.length === 5);
const rows2 = pcc.pccAlertCenterRows([{ id: 'x', category: 'weather', title: 't', state: 'ACTIVE', verifiedActive: false }]);
check('alert center: category with recorded alerts becomes RECORDED',
  rows2.find((r) => r.category === 'weather').state === 'RECORDED');

/* Mobile parity contracts */
const mobile = read('mobile/src/screens/SecurityScreen.tsx');
check('mobile: derived count, provenance, assignment NOT_CONNECTED',
  mobile.includes('angels.data.angels.length') && mobile.includes('sourceReference') &&
  mobile.includes('Assignment: NOT_CONNECTED'));
const mobilePcc = read('mobile/src/components/PlanetaryControlPanel.tsx');
check('mobile PCC: alert rows NOT_CONNECTED, no fake zeros',
  mobilePcc.includes('pccAlertCenterRows') && mobilePcc.includes('never fake zeros'));

/* RQ5 denial untouched */
const perm = read('src/permission-engine.ts');
check('RQ5: Angel actor denial intact (angel-actor-unruled)',
  perm.includes('angel-actor-unruled') && perm.includes('RQ5'));
const packet = read('docs/RQ5-ANGEL-ACTOR-DECISION-PACKET-2026-12-15.md');
check('RQ5 packet: options + denial-untouched stated',
  packet.includes('RQ5') && packet.includes('denial') && packet.includes('owner'));

const jsGlobe = read('js/globe-intelligence.js');
check('canonical: legacy JS globe rule aligned (ACTIVE + CONFIRMED history + evidence)',
  jsGlobe.includes('VERIFIED_ALERT_STATES = ["ACTIVE"]') && jsGlobe.includes('h.to === "CONFIRMED"'));
const presence = read('packages/knowledge-data/src/bot-presence-v4.ts');
const principal = read('packages/knowledge-data/src/principal-registry.ts');
check('roster derivation: APPROVED_ANGELS derived from ANGEL_REGISTRY via principal-registry',
  presence.includes("from './principal-registry'")
  && principal.includes("from './angel-registry'")
  && principal.includes('ANGEL_REGISTRY')
  && principal.includes("a.approval === 'APPROVED'"));

finish(report);

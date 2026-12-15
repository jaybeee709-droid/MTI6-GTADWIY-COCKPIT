// Lane 02 — DEX58 flip evidence packet generator/checker.
//   node scripts/dex58-flip-evidence-test.mjs           checker (default)
//   node scripts/dex58-flip-evidence-test.mjs --packet  print packet JSON
// Code-state only: bundles src/dex58-flip-evidence.ts, derives the
// partition, compares the brief's claimed 53+2+3+0 as a CLAIM (flagged
// on mismatch, never copied), and pins execution DISABLED per row.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const m = await loadBundled('src/dex58-flip-evidence.ts', 'dex58-flip-evidence');
const packet = m.dex58FlipEvidencePacket();

if (process.argv.includes('--packet')) {
  console.log(JSON.stringify(packet, null, 2));
  process.exit(packet.claimedMatchesDerived ? 0 : 1);
}

const { check, report } = makeChecks('DEX58 flip evidence (Lane 02)');
const d = packet.derived;

check('derived partition sums to derived total',
  d.liveLeg + d.structured + d.gatedOrNoFeed + d.noLiveLeg === d.total,
  JSON.stringify(d));
check('one row per registry workspace', packet.rows.length === d.total);
check('claimed 53+2+3+0 verified against derived, or flagged',
  packet.claimedMatchesDerived === (packet.claimFlag === null),
  packet.claimFlag ?? 'claim matches derived');
if (!packet.claimedMatchesDerived) console.log(`  FLAG: ${packet.claimFlag}`);
check('execution DISABLED, observation-only, no return claims',
  packet.execution === 'DISABLED' && packet.canExecute === false &&
  packet.observationOnly === true && packet.numericReturnClaims === 'NONE' &&
  packet.keyStoredIsNotConnected === true);
check('every row execution DISABLED',
  packet.rows.every((r) => r.execution === 'DISABLED' && r.canExecute === false));
check('non-live rows never read live and carry blockers',
  packet.rows.filter((r) => r.seatClass !== 'LIVE_LEG')
    .every((r) => r.readiness !== 'ALREADY_LIVE_LEG' && r.blockers.length > 0));
check('structured/gated/no-feed rows name the owed ruling',
  packet.rows.filter((r) => ['STRUCTURED', 'GATED', 'NO_FEED'].includes(r.seatClass))
    .every((r) => /Daniel|Owner/i.test(`${r.nextStep} ${r.blockers.join(' ')}`)));
check('readiness counts derived and sum to total',
  Object.values(packet.readinessCounts).reduce((a, b) => a + b, 0) === d.total &&
  packet.readinessCounts.ALREADY_LIVE_LEG === d.liveLeg);
check('violations empty', m.dex58FlipEvidenceViolations(packet).length === 0,
  m.dex58FlipEvidenceViolations(packet).join(','));
check('a false claim is flagged, not adopted', (() => {
  const p = m.dex58FlipEvidencePacket({ liveLeg: 58, structured: 0, gatedOrNoFeed: 0, noLiveLeg: 0 });
  return p.claimedMatchesDerived === false && /CLAIM_MISMATCH/.test(p.claimFlag) &&
    p.derived.liveLeg === d.liveLeg;
})());

const src = readFileSync(path.join(WORKTREE, 'src/dex58-flip-evidence.ts'), 'utf8');
check('source has no fetch/key/sign/order surface',
  !/fetch\(|api[_-]?key|signTransaction|placeOrder|privateKey/i.test(src));

report();

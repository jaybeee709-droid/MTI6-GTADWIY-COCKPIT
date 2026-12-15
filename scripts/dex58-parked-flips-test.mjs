// Wave2 Lane D1 — DEX58 parked flips evidence (ai-compute /
// modular / cex-intelligence), evidence only, NO flip.
// Pins: exactly the 3 parked seats, derived GATED/NO_FEED classes,
// partition unchanged, execution DISABLED / canExecute false on
// packet + every row, exact ruling wording, no fetch/key/sign/
// order surface in source.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const m = await loadBundled('src/dex58-parked-flips.ts', 'dex58-parked-flips');
const packet = m.dex58ParkedFlipPacket();
const { check, report } = makeChecks('DEX58 parked flips (Wave2 D1)');
const byId = Object.fromEntries(packet.rows.map((r) => [r.workspaceId, r]));

check('exactly the 3 parked seats, in order',
  JSON.stringify(packet.rows.map((r) => r.workspaceId)) ===
  JSON.stringify(['ai-compute', 'modular', 'cex-intelligence']));
check('derived classes: ai-compute+modular GATED, cex-intelligence NO_FEED',
  byId['ai-compute'].seatClass === 'GATED' &&
  byId['modular'].seatClass === 'GATED' &&
  byId['cex-intelligence'].seatClass === 'NO_FEED',
  packet.rows.map((r) => `${r.workspaceId}:${r.seatClass}`).join(','));
check('no flip applied; every row PARKED_NO_FLIP',
  packet.flipsApplied === 0 &&
  packet.rows.every((r) => r.flipState === 'PARKED_NO_FLIP'));
check('partition derived unchanged 53+2+3+0=58',
  packet.derivedPartition.total === 58 &&
  packet.derivedPartition.liveLeg === 53 &&
  packet.derivedPartition.structured === 2 &&
  packet.derivedPartition.gated === 2 &&
  packet.derivedPartition.noFeed === 1 &&
  packet.derivedPartition.gatedOrNoFeed === 3 &&
  packet.derivedPartition.noLiveLeg === 0,
  JSON.stringify(packet.derivedPartition));
check('execution DISABLED, canExecute false, observation-only (packet + rows)',
  packet.execution === 'DISABLED' && packet.canExecute === false &&
  packet.observationOnly === true && packet.numericReturnClaims === 'NONE' &&
  packet.keyStoredIsNotConnected === true &&
  packet.rows.every((r) => r.execution === 'DISABLED' && r.canExecute === false && r.observationOnly === true));
check('each row carries rendered leg, gap, flip evidence owed',
  packet.rows.every((r) => r.renderedLeg.length > 40 && r.gap.length > 20 &&
    r.flipEvidenceOwed.length >= 2));
check('ai-compute bound: inference pricing, not GPU lease price',
  /OpenRouter/.test(byId['ai-compute'].renderedLeg) &&
  /GPU lease/.test(byId['ai-compute'].notObserved));
check('modular bound: Celestia DA only, no sequencing/settlement',
  /Celenium|Celestia/.test(byId['modular'].renderedLeg) &&
  /sequencing/.test(byId['modular'].notObserved));
check('cex bound: tickers are not intelligence; missing note stated, not invented',
  /ticker/i.test(byId['cex-intelligence'].renderedLeg) &&
  /not CEX intelligence|not intelligence/.test(byId['cex-intelligence'].gap) &&
  /No weakest-live note recorded/.test(byId['cex-intelligence'].observes));
check('exact rulings: Daniel owed, stay-parked route, no flip without ruling',
  m.dex58ParkedFlipRulings().length === 3 &&
  m.dex58ParkedFlipRulings().every((t) =>
    /Daniel ruling owed/.test(t) && /stay parked/.test(t) &&
    /No flip without his explicit ruling/.test(t)));
check('flip boundary: counts/classification only, execution stays DISABLED',
  packet.rows.every((r) => /Classification and counts only/.test(r.flipWouldChange) &&
    /canExecute=false/.test(r.flipWouldNotChange)));
check('violations empty', m.dex58ParkedFlipViolations(packet).length === 0,
  m.dex58ParkedFlipViolations(packet).join(','));
check('violations catch a silently flipped row (regression)',
  m.dex58ParkedFlipViolations({
    ...packet,
    rows: packet.rows.map((r, i) => i === 0 ? { ...r, seatClass: 'LIVE_LEG' } : r),
  }).some((v) => /parked-seat-reads-live|class-drift/.test(v)));
check('violations catch canExecute drift (regression)',
  m.dex58ParkedFlipViolations({ ...packet, canExecute: true })
    .includes('execution-or-flip-surface'));

const src = readFileSync(path.join(WORKTREE, 'src/dex58-parked-flips.ts'), 'utf8');
check('source has no fetch/key/sign/broadcast/order surface',
  !/fetch\(|api[_-]?key|signTransaction|sendTransaction|placeOrder|privateKey|eth_send/i.test(src));

report();

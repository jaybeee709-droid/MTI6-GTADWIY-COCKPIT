// Wave2 Lane D3 — DEX58 count derivation hardening/regression.
// Live derivation must audit clean; each mutated snapshot must
// flag (duplicate id, seat overlap, partition drift, collapsed
// live, counts-line drift, structured-also-live, stray mount,
// parked seat flipped in seats). Denominators distinct: modes
// and bots never folded into live-leg.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const m = await loadBundled('src/dex58-count-derivation.ts', 'dex58-count-derivation');
const { check, report } = makeChecks('DEX58 count derivation (Wave2 D3)');
const snap = m.dex58CountSnapshot();
const clone = () => JSON.parse(JSON.stringify(snap));
const flags = (s, re) => m.dex58CountDerivationViolations(s).some((v) => re.test(v));

check('live derivation audits clean', m.dex58CountDerivationViolations(snap).length === 0,
  m.dex58CountDerivationViolations(snap).join(','));
check('derived partition 53+2+3(2 gated+1 no-feed)+0=58',
  snap.partition.total === 58 && snap.partition.liveLeg === 53 &&
  snap.partition.structured === 2 && snap.partition.gated === 2 &&
  snap.partition.noFeed === 1 && snap.partition.gatedOrNoFeed === 3 &&
  snap.partition.noLiveLeg === 0 && snap.seats.UNKNOWN.length === 0,
  JSON.stringify(snap.partition));
check('counts line parses with distinct denominators',
  (() => {
    const l = m.parseDex58CountsLine(snap.countsLine);
    return l && l.live === 53 && l.total === 58 && l.structured === 2 &&
      l.gatedOrNoFeed === 3 && l.noLiveLeg === 0 &&
      l.modes === snap.counts.modes && l.bots === snap.counts.bots &&
      l.botsTotal === 58;
  })(), snap.countsLine);
check('collapsed line never parses ("58 live")',
  m.parseDex58CountsLine('58/58 LIVE') === null &&
  m.parseDex58CountsLine('56/58 live-leg + 2 structured') === null);
check('structured seats are globe+encyclopedia, never live',
  JSON.stringify([...snap.seats.STRUCTURED].sort()) ===
    JSON.stringify(['encyclopedia', 'globe']) &&
  snap.seats.STRUCTURED.every((id) => !snap.seats.LIVE_LEG.includes(id)));
check('parked seats in gated/no-feed, mounts recorded-but-unmounted',
  ['ai-compute', 'modular'].every((id) => snap.seats.GATED.includes(id)) &&
  snap.seats.NO_FEED.includes('cex-intelligence') &&
  ['ai-compute', 'modular', 'cex-intelligence']
    .every((id) => !snap.seats.LIVE_LEG.includes(id)));
check('derivation wrapper: execution DISABLED, canExecute false, clean',
  (() => {
    const d = m.dex58CountDerivation();
    return d.execution === 'DISABLED' && d.canExecute === false &&
      d.observationOnly === true && d.violations.length === 0;
  })());

/* Mutated-snapshot regressions: the audit must be able to fail. */
check('regression: duplicate registry id flags',
  flags({ ...clone(), registryIds: [...snap.registryIds, snap.registryIds[0]] },
    /registry-duplicate-ids/));
check('regression: seat in two classes flags', (() => {
  const s = clone(); s.seats.STRUCTURED.push(s.seats.LIVE_LEG[0]);
  return flags(s, /in-two-seat-classes/);
})());
check('regression: partition number drift flags',
  flags({ ...clone(), partition: { ...snap.partition, liveLeg: 56 } },
    /partition-liveLeg:56!=seats:53/));
check('regression: collapsed live (56/58 quoted live) flags', (() => {
  const s = clone();
  s.counts = { ...s.counts, live: 58 };
  s.countsLine = s.countsLine.replace('53/58', '58/58');
  return flags(s, /collapsed-live|counts-partition-drift/);
})());
check('regression: counts-line drift flags',
  flags({ ...clone(), countsLine: snap.countsLine.replace('MODES 31', 'MODES 32') },
    /counts-line-drift|counts-line-unparseable/));
check('regression: structured seat also live flags', (() => {
  const s = clone(); s.seats.LIVE_LEG.push('globe');
  return flags(s, /structured-also-live|in-two-seat-classes/);
})());
check('regression: stray mount id flags',
  flags({ ...clone(), liveMountIds: [...snap.liveMountIds, 'not-a-workspace'] },
    /mount-not-in-registry/));
check('regression: live-leg seat without mount flags', (() => {
  const s = clone();
  const victim = s.seats.LIVE_LEG[0];
  s.liveMountIds = s.liveMountIds.filter((id) => id !== victim);
  return flags(s, /live-leg-without-mount/);
})());
check('regression: parked seat silently flipped in seats flags', (() => {
  const s = clone();
  s.seats.GATED = s.seats.GATED.filter((id) => id !== 'ai-compute');
  s.seats.LIVE_LEG.push('ai-compute');
  return flags(s, /parked-seat-live/);
})());
check('regression: UNKNOWN seat flags', (() => {
  const s = clone();
  const id = s.seats.LIVE_LEG.pop(); s.seats.UNKNOWN.push(id);
  return flags(s, /unknown-seats/);
})());

const src = readFileSync(path.join(WORKTREE, 'src/dex58-count-derivation.ts'), 'utf8');
check('source has no fetch/key/sign/broadcast/order surface',
  !/fetch\(|api[_-]?key|signTransaction|sendTransaction|placeOrder|privateKey|eth_send/i.test(src));

report();

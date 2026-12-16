/* Wave34 preservation prep census: prep only, legs READY_TO_ASK/BLOCKED only. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave34-preservation-prep-census.ts', 'w34-preservation');
const { check, report } = makeChecks('Wave34 preservation prep census');
const six = ['a.md', 'b.md', 'c.md', 'd.md', 'e.md', 'f.md'];
const full = six.map((name, i) => ({ name, sha256: String(i).repeat(64), bytes: 100 }));
const pkt = (name, extra = {}) => ({
  name, expectedFiles: six, manifest: full,
  backupHead: '5373c23', currentHead: '5373c23',
  requestedSteps: ['build manifest with sha256', 'verify six-file set'], ...extra,
});
const c = M.preservationPrepCensus([
  pkt('ready'),
  pkt('stale', { backupHead: 'old1234' }),
  pkt('outward', { requestedSteps: ['sync the set to Drive'] }),
  pkt('ready'),
]);
check('ready packet legs READY_TO_ASK only, no leg DONE/APPROVED',
  c.packets[0].packet.legs.every((l) => l.state === 'READY_TO_ASK')
  && c.anyLegDoneOrApproved === false
  && !JSON.stringify(c.packets).includes('"DONE"'));
check('leg partition exact across packets',
  c.legsReadyToAsk + c.legsBlocked === c.legsTotal && c.legsTotal === 20
  && c.packetsFullyReadyToAsk === 2);
check('stale head counted STALE, legs blocked, never current',
  c.stalePackets === 1
  && c.packets[1].packet.legs.every((l) => l.state === 'BLOCKED'));
check('outward synonym refused at census level',
  c.state === 'REFUSED_OUTWARD_ACTION' && c.refusedPackets === 1);
check('duplicate packet names named',
  c.duplicatePacketNames.join() === 'ready');
check('secret-shaped entries counted, names withheld from census packets',
  (() => { const v = M.preservationPrepCensus([pkt('s', {
      manifest: [...full.slice(0, 5), { name: 'prod-secret.pem', sha256: '8'.repeat(64), bytes: 10 }] })]);
    return v.secretShapedEntriesRefused === 1
      && !JSON.stringify(v.packets).includes('prod-secret')
      && v.legsReadyToAsk === 0; })());
check('unknown head UNMEASURED, blocked',
  (() => { const v = M.preservationPrepCensus([pkt('u', { backupHead: null })]);
    return v.unmeasuredCurrencyPackets === 1 && v.legsBlocked === 5; })());
check('empty input NO_INPUT_SUPPLIED, no copy claimed',
  (() => { const e = M.preservationPrepCensus([]);
    return e.state === 'NO_INPUT_SUPPLIED' && e.label.includes('UNMEASURED')
      && e.legsTotal === 0; })());
check('violations clean honest; tampered leg partition caught',
  M.preservationPrepCensusViolations(c).length === 0
  && M.preservationPrepCensusViolations({ ...c, legsBlocked: c.legsBlocked + 1 })
    .includes('leg-partition'));
check('execution DISABLED, source has no fs/network/upload path',
  c.execution === 'DISABLED'
  && !/from 'node:fs'|fetch\(|execSync|spawnSync/.test(
    readFileSync('src/wave34-preservation-prep-census.ts', 'utf8')));
report();

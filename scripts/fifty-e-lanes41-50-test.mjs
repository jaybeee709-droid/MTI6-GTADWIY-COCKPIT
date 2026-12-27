/* Lanes 41-50 depth queues: fixtures only, no network. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const bundle = buildSync({ entryPoints: [`${root}src/fifty-e-lanes41-50.ts`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle)}`);
const L = m.FIFTY_E_LANES, byLane = (n) => L.find((l) => l.lane === n);

check('10 lanes 41-50 sequential, unique ids, validator clean',
  L.length === 10 && L.every((l, i) => l.lane === 41 + i)
  && new Set(L.map((l) => l.id)).size === 10 && m.fiftyEProblems().length === 0,
  m.fiftyEProblems().join(';'));
check('execution disabled everywhere', m.fiftyECanExecute() === false
  && L.every((l) => l.execution === 'DISABLED'));
check('every lane builds on existing module, queue+probe+truth present',
  L.every((l) => l.buildsOn.length && l.queue.length && l.probeOwed && l.truth && l.access));
check('41 wallet NO_DATA, no invented address, Coinbase/Uphold unverified',
  byLane(41).state === 'NO_DATA_AWAITING_PUBLIC_ADDRESS'
  && !/0x[0-9a-fA-F]{40}/.test(JSON.stringify(L))
  && byLane(41).queue.some((q) => q.includes('UNVERIFIED_EXISTENCE'))
  && /seed\/private/.test(byLane(41).access));
check('42 triage UNKNOWN_TRIAGE, 760->2100 evidence gate',
  byLane(42).state === 'UNKNOWN_TRIAGE' && /760/.test(byLane(42).probeOwed)
  && /2100/.test(byLane(42).probeOwed));
check('43 mobility licence queue, hold without licence',
  byLane(43).state === 'LICENCE_QUEUE_OWED' && /hold/.test(byLane(43).truth));
check('44 Planetary dated never live, queue = collections',
  byLane(44).state === 'DATED_NOT_LIVE'
  && byLane(44).queue.length === m.FIFTY_E_COUNTS.pcCollections
  && byLane(44).queue.every((q) => /never live|not live|static/i.test(q)));
check('45 CMR/Geofabrik + 46 Transitland not connected',
  byLane(45).state === 'NOT_CONNECTED' && byLane(46).state === 'NOT_CONNECTED');
check('47 selfhosted not installed, host decision owed',
  byLane(47).state === 'NOT_INSTALLED' && /none installed/.test(byLane(47).probeOwed));
check('48 acquisition next-20 refresh, stale named',
  byLane(48).state === 'STALE_REVIEW_OWED'
  && byLane(48).queue.length === m.FIFTY_E_COUNTS.next20
  && m.FIFTY_E_COUNTS.next20 > 0 && m.FIFTY_E_COUNTS.next20 <= 20);
check('49 save legs owed, never all-saved, Drive/OneDrive/emails listed',
  byLane(49).state === 'OWED_NOT_ALL_SAVED'
  && ['Drive', 'OneDrive', 'jaybeee709@gmail.com', 'Danieljrich169@gmail.com', 'jaybeee7095@outlook.com']
    .every((s) => byLane(49).queue.some((q) => q.includes(s))));
check('50 Galaxy UNMEASURED, queue = proof steps',
  byLane(50).state === 'UNMEASURED'
  && byLane(50).queue.length === m.FIFTY_E_COUNTS.galaxySteps
  && byLane(50).queue.every((q) => q.includes('UNMEASURED')));
check('no DeepSeek, counts sum',
  !/deepseek/i.test(JSON.stringify(L))
  && m.FIFTY_E_COUNTS.queueItems === L.reduce((n, l) => n + l.queue.length, 0));
const panel = readFileSync(`${root}src/components/settings/FiftyELanesPanel.tsx`, 'utf8');
check('panel renders lanes, no FunctionHooksPanel edit needed',
  panel.includes('FIFTY_E_LANES') && panel.includes('NO_DATA'));
console.log(`\n${pass} pass, ${fail} fail; counts ${JSON.stringify(m.FIFTY_E_COUNTS)}`);
process.exit(fail ? 1 : 0);

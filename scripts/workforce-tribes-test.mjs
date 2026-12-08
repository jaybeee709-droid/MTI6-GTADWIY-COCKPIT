// Workforce Tribes test (Workstream D, BUILD-D-WORKFORCE-PLAN §11).
//
// - Exactly 12 Tribes; Manasseh → RESERVED entry (not a Tribe);
//   Dan present with Sentinel Division; Liquidity + DEX both
//   present with reconciliation-pending; World Engine Command is
//   a joint command, not a Tribe.
// - The code-roster reconciliation (tribe-registry.ts) maps
//   tribe-manasseh → tribe-dan and preserves the old key as a
//   superseded alias.
//
// Run:  node scripts/workforce-tribes-test.mjs   (from the worktree root)
// Exit code 0 = every check passed; 1 = at least one failed.

import {
  installLocalStorageShim,
  loadBundled,
  makeChecks,
  finish,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();

const tribes = await loadBundled('src/workforce/tribes.ts', 'tribes');
const registry = await loadBundled('src/tribe-registry.ts', 'tribe-registry');

const { check, report } = makeChecks('workforce-tribes');

check('exactly twelve Tribes', tribes.TRIBES.length === 12, `got ${tribes.TRIBES.length}`);
check('TRIBE_IDS has exactly twelve ids', tribes.TRIBE_IDS.length === 12);
check('checkTwelveTribes passes', tribes.checkTwelveTribes().ok, tribes.checkTwelveTribes().errors.join('; '));
check(
  'Tribe ids are exactly the canonical twelve',
  ['judah', 'issachar', 'zebulun', 'dan', 'naphtali', 'gad', 'asher', 'joseph', 'benjamin', 'reuben', 'simeon', 'levi'].every((id) => tribes.TRIBE_IDS.includes(id)),
);
check('no Tribe id is manasseh', !tribes.TRIBE_IDS.includes('manasseh'));
check('Dan present with Sentinel Division', (() => {
  const dan = tribes.getTribe('dan');
  return dan !== null && dan.divisions.some((d) => d.id === 'sentinel');
})());
check('Dan carries its Manasseh reconciliation record', tribes.getTribe('dan')?.reconciledFromCodeRosterId === 'tribe-manasseh');
check('Manasseh query returns the RESERVED entry, not a Tribe', (() => {
  const m = tribes.queryManasseh();
  return m.kind === 'AUXILIARY_HOUSE_CANDIDATE' && m.status === 'RESERVED' && m.tribeSeat === null && m.division === null && m.workers.length === 0 && m.permissions.length === 0;
})());
check('Manasseh is not a Tribe via getTribe', tribes.getTribe('manasseh') === null);
check('reconcileCodeRosterId maps tribe-manasseh → dan', tribes.reconcileCodeRosterId('tribe-manasseh') === 'dan');
check('reconcileCodeRosterId passes other canonical ids through', tribes.reconcileCodeRosterId('tribe-judah') === 'judah');
check('reconcileCodeRosterId refuses unknown ids', tribes.reconcileCodeRosterId('tribe-unknown') === null);
check('reconciliation record preserves the old key as superseded alias', tribes.MANASSEH_RECONCILIATION.supersededAlias === 'tribe-manasseh' && tribes.MANASSEH_RECONCILIATION.canonicalTribeId === 'dan');
check('Liquidity + DEX both present with reconciliation-pending', (() => {
  const z = tribes.getTribe('zebulun');
  if (!z) return false;
  const dex = z.divisions.find((d) => d.id === 'dex');
  const liq = z.divisions.find((d) => d.id === 'liquidity');
  return !!dex?.reconciliationPending && !!liq?.reconciliationPending;
})(), 'Liquidity must not be silently dropped');
check('Zebulun divisions are Cipher, DEX, Trading, Yield, Arbitrage (+ Liquidity pending)', (() => {
  const z = tribes.getTribe('zebulun');
  if (!z) return false;
  const ids = z.divisions.map((d) => d.id);
  return ['cipher', 'dex', 'trading', 'yield', 'arbitrage'].every((d) => ids.includes(d));
})());
check('World Engine Command is a joint command, not a Tribe', tribes.WORLD_ENGINE_COMMAND.kind === 'JOINT_COMMAND' && !tribes.TRIBE_IDS.includes('world-engine-command'));
check('World Engine Command is Reuben + Simeon', tribes.isWorldEngineCommand(['reuben', 'simeon']) && !tribes.isWorldEngineCommand(['reuben', 'judah']));
check('Asher is the Prosperity Tribe (Treasury + Horizon)', (() => {
  const a = tribes.getTribe('asher');
  return !!a && a.divisions.some((d) => d.id === 'treasury') && a.divisions.some((d) => d.id === 'horizon');
})());
check('Gad is the Operations & Infrastructure Tribe (Nexus + Foundation)', (() => {
  const g = tribes.getTribe('gad');
  return !!g && g.divisions.some((d) => d.id === 'nexus') && g.divisions.some((d) => d.id === 'foundation');
})());
check('Every Tribe has at least one Division', tribes.TRIBES.every((t) => t.divisions.length >= 1));
check('isDivisionOf: Sentinel belongs to Dan, not Judah', tribes.isDivisionOf('dan', 'sentinel') && !tribes.isDivisionOf('judah', 'sentinel'));
check('STAR Direct Staff is not a thirteenth Tribe', tribes.STAR_DIRECT_STAFF.length === 8 && !tribes.TRIBE_IDS.includes('STAR_DIRECT_STAFF'));
check('Angels are not Tribes', tribes.ANGELS.length === 7 && tribes.ANGELS.every((a) => !tribes.TRIBE_IDS.includes(a.id)));
check('Angel actor kind is open (RQ5)', tribes.ANGEL_OPEN_QUESTIONS.some((q) => q.startsWith('RQ5')));

// Code-roster reconciliation recorded in src/tribe-registry.ts.
check('tribe-registry carries the Manasseh→Dan reconciliation record', registry.MANASSEH_DAN_RECONCILIATION?.canonicalTribeId === 'tribe-dan' && registry.MANASSEH_DAN_RECONCILIATION?.supersededAlias === 'tribe-manasseh');
check('tribe-registry carries the RESERVED Manasseh entry', registry.RESERVED_MANASSEH_ENTRY?.kind === 'AUXILIARY_HOUSE_CANDIDATE' && registry.RESERVED_MANASSEH_ENTRY?.status === 'RESERVED');
check('tribe-registry reconcileCodeRosterId maps tribe-manasseh → tribe-dan', registry.reconcileCodeRosterId('tribe-manasseh') === 'tribe-dan');
check('tribe-registry reconcileCodeRosterId refuses unknown ids', registry.reconcileCodeRosterId('tribe-unknown') === null);

finish(report());

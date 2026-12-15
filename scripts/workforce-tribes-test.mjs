// Workforce Tribes test (Workstream D, BUILD-D-WORKFORCE-PLAN §11).
//
// - Exactly 12 Tribes; MANASSEH canonical with Sentinel Division
//   (owner ruling 2026-12-14); DAN legacy alias resolves to
//   MANASSEH, never a seat; Liquidity + DEX both
//   present with reconciliation-pending; World Engine Command is
//   a joint command, not a Tribe.
// - The alias record (tribe-registry.ts) maps tribe-dan →
//   tribe-manasseh and preserves DAN as a legacy alias.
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
  ['judah', 'issachar', 'zebulun', 'manasseh', 'naphtali', 'gad', 'asher', 'joseph', 'benjamin', 'reuben', 'simeon', 'levi'].every((id) => tribes.TRIBE_IDS.includes(id)),
);
check('no Tribe id is dan (alias only, no seat)', !tribes.TRIBE_IDS.includes('dan'));
check('manasseh is a canonical Tribe id', tribes.TRIBE_IDS.includes('manasseh'));
check('Manasseh present with Sentinel Division', (() => {
  const m = tribes.getTribe('manasseh');
  return m !== null && m.name === 'Manasseh' && m.divisions.some((d) => d.id === 'sentinel');
})());
check('Manasseh carries its DAN legacy-alias record', tribes.getTribe('manasseh')?.legacyAliasIds?.includes('dan') === true);
check('DAN alias resolves to the MANASSEH Tribe (same record)', tribes.getTribe('dan')?.id === 'manasseh' && tribes.getTribe('tribe-dan')?.id === 'manasseh');
check('Manasseh query returns the canonical Tribe', tribes.queryManasseh().id === 'manasseh');
check('reconcileCodeRosterId maps tribe-dan → manasseh', tribes.reconcileCodeRosterId('tribe-dan') === 'manasseh');
check('reconcileCodeRosterId maps tribe-manasseh → manasseh', tribes.reconcileCodeRosterId('tribe-manasseh') === 'manasseh');
check('reconcileCodeRosterId passes other canonical ids through', tribes.reconcileCodeRosterId('tribe-judah') === 'judah');
check('reconcileCodeRosterId refuses unknown ids', tribes.reconcileCodeRosterId('tribe-unknown') === null);
check('alias record: MANASSEH canonical, DAN legacy alias preserved', tribes.DAN_ALIAS_RECORD.canonicalTribeId === 'manasseh' && tribes.DAN_ALIAS_RECORD.legacyAliasIds.includes('dan') && tribes.MANASSEH_RECONCILIATION === tribes.DAN_ALIAS_RECORD);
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
check('isDivisionOf: Sentinel belongs to Manasseh (dan alias too), not Judah', tribes.isDivisionOf('manasseh', 'sentinel') && tribes.isDivisionOf('dan', 'sentinel') && !tribes.isDivisionOf('judah', 'sentinel'));
check('STAR Direct Staff is not a thirteenth Tribe', tribes.STAR_DIRECT_STAFF.length === 8 && !tribes.TRIBE_IDS.includes('STAR_DIRECT_STAFF'));
check('Angels are not Tribes', tribes.ANGELS.length === 7 && tribes.ANGELS.every((a) => !tribes.TRIBE_IDS.includes(a.id)));
check('Angel actor kind is open (RQ5)', tribes.ANGEL_OPEN_QUESTIONS.some((q) => q.startsWith('RQ5')));

// Code-roster reconciliation recorded in src/tribe-registry.ts.
check('tribe-registry alias record: tribe-manasseh canonical, DAN legacy alias', registry.DAN_ALIAS_RECORD?.canonicalTribeId === 'tribe-manasseh' && registry.DAN_ALIAS_RECORD?.legacyAliasIds.includes('tribe-dan'));
check('tribe-registry reconcileCodeRosterId maps tribe-dan → tribe-manasseh', registry.reconcileCodeRosterId('tribe-dan') === 'tribe-manasseh');
check('tribe-registry reconcileCodeRosterId maps dan → tribe-manasseh', registry.reconcileCodeRosterId('dan') === 'tribe-manasseh');
check('tribe-registry canonical id is tribe-manasseh, tribe-dan is not canonical', registry.isCanonicalPrincipalId('tribe-manasseh') && !registry.isCanonicalPrincipalId('tribe-dan'));
check('tribe-registry reconcileCodeRosterId refuses unknown ids', registry.reconcileCodeRosterId('tribe-unknown') === null);

finish(report());

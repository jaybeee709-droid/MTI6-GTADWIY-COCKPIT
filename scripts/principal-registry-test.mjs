// Principal Registry single-home test (duplicate-registries
// unify, Dec 15, 2026). Pins: Tribe 12 Revelation-7 order with
// MANASSEH canonical / DAN alias-only, Angels 7 derived from
// ANGEL_REGISTRY (SARIEL/SARAQAEL one entry), ROLE_LABELS 12 +
// legacy Analysis loadable-not-assignable, approved worker
// names exactly Solomon/Jacob/David, constitution order = same
// 12 identities, roster 1+12+7=20 derived, unknown ids denied,
// intel-fabric compatibility wired, and the former duplicate
// definition sites no longer re-type the roster.
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Principal Registry');
const m = await loadBundled(
  'packages/knowledge-data/src/principal-registry.ts', 'principal-registry');
const intel = await loadBundled(
  'packages/knowledge-data/src/intel-fabric.ts', 'intel-fabric-principal');

check('tribe canonical 12 Revelation-7 order, MANASSEH order 6',
  m.CANONICAL_TRIBE.join(',') ===
    'JUDAH,REUBEN,GAD,ASHER,NAPHTALI,MANASSEH,SIMEON,LEVI,ISSACHAR,ZEBULUN,JOSEPH,BENJAMIN'
  && m.TRIBE_PRINCIPALS.length === 12
  && m.TRIBE_PRINCIPALS[5].id === 'tribe-manasseh'
  && m.TRIBE_PRINCIPALS[5].order === 6);
check('DAN alias-only, unknown tribe ids denied',
  !m.isCanonicalTribeName('DAN')
  && !m.isCanonicalTribePrincipalId('tribe-dan')
  && !m.isCanonicalTribeName('NOPE')
  && !m.isCanonicalTribePrincipalId('tribe-nope')
  && !m.isCanonicalTribeName(null));
check('angels derived 7 approved, registry order, bare ids match',
  m.APPROVED_ANGELS.join(',') ===
    'MICHAEL,GABRIEL,RAPHAEL,URIEL,RAGUEL,SARIEL,REMIEL'
  && m.APPROVED_ANGEL_BARE_IDS.join(',') ===
    'michael,gabriel,raphael,uriel,raguel,sariel,remiel');
check('constitution order is the same 12 identities, function order',
  m.CONSTITUTION_TRIBE_ORDER.join(',') ===
    'judah,issachar,zebulun,manasseh,naphtali,gad,asher,joseph,benjamin,reuben,simeon,levi'
  && m.CONSTITUTION_TRIBE_PRINCIPAL_IDS[3] === 'tribe-manasseh');
check('ROLE_LABELS 12 assignable, Analysis legacy loadable only',
  m.ROLE_LABELS.length === 12
  && m.isAssignableRole('Research')
  && !m.isAssignableRole('Analysis')
  && m.isLoadableRole('Analysis')
  && !m.isLoadableRole('Nope')
  && m.ROLE_LABEL_GUARD_NAMES.length === 14
  && m.ROLE_LABEL_GUARD_NAMES.includes('Research Bot'));
check('approved worker names exactly Solomon/Jacob/David',
  m.APPROVED_WORKER_NAMES.join(',') === 'Solomon,Jacob,David'
  && m.isApprovedWorkerName('Solomon')
  && !m.isApprovedWorkerName('NAME_PENDING')
  && !m.isApprovedWorkerName('Moses'));
check('roster counts derived 1+12+7=20, violations clean',
  m.ROSTER_COUNTS.star === 1 && m.ROSTER_COUNTS.tribes === 12
  && m.ROSTER_COUNTS.angels === 7 && m.ROSTER_COUNTS.total === 20
  && m.principalRegistryViolations().length === 0,
  m.principalRegistryViolations().join(','));
check('intel wiring: provenance + truth + fabric compatibility, no execute',
  m.PRINCIPAL_REGISTRY_INTEL.provenance.length > 50
  && m.PRINCIPAL_REGISTRY_INTEL.truthState === 'OWNER_RULED_RECORDED'
  && m.PRINCIPAL_REGISTRY_INTEL.intelFabric.compatible === true
  && m.PRINCIPAL_REGISTRY_INTEL.intelFabric.canExecute === false
  && intel.intelRegistryViolations().length === 0,
  intel.intelRegistryViolations().slice(0, 3).join(','));

const formerDuplicates = [
  'packages/knowledge-data/src/worlds-data.ts',
  'packages/knowledge-data/src/bot-presence-v4.ts',
  'packages/knowledge-data/src/federated-data.ts',
  'packages/knowledge-data/src/bot-ops-depth.ts',
  'src/wallet-strategy.ts',
  'src/permission-engine.ts',
  'src/work-ledger.ts',
  'src/principal-assignments.ts',
  'src/naming-pool.ts',
  'src/star-command-workers.ts',
  'mobile/src/data/earningsImmersive.ts',
];
check('former duplicate sites import/re-export the single home, no roster CSV',
  formerDuplicates.every((f) => {
    const src = readFileSync(f, 'utf8');
    return src.includes('principal-registry')
      && !src.includes('JUDAH,REUBEN,GAD')
      && !src.includes("'JUDAH', 'REUBEN', 'GAD'");
  }));

finish(report());

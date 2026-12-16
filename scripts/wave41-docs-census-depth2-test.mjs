// Wave 41 — docs/counts/handoff/census/generated hardening
// depth 2 + backup-prep classification. Mechanical census is
// re-run here (generated headers, derived counts, watch files);
// prep is never a backup and archives stay OWED_NOT_BUILT.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave41-docs-census-depth2');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave41-docs-census-depth2.ts', 'w41-docs');
const doc = read('docs/WAVE41-DOCS-CENSUS-BACKUP-PREP-2026-12-16.md');

check('count claim: derived match, pending-integration window, stale states',
  m.classifyCountClaim({ claimed: 349, derived: 349 }).state === 'DERIVED_MATCH'
  && m.classifyCountClaim({ claimed: 347, derived: 349, pendingLaneSuites: 2 }).state === 'PENDING_INTEGRATION'
  && m.classifyCountClaim({ claimed: 289, derived: 349, pendingLaneSuites: 2 }).state === 'STALE_UNNAMED'
  && m.classifyCountClaim({ claimed: 289, derived: 349, baseNamed: true }).state === 'STALE_AT_NAMED_BASE'
  && m.classifyCountClaim({ claimed: 349 }).state === 'UNMEASURED');
check('count claim: merged denominators INVALID (84+7=91 coincidence)',
  m.classifyCountClaim({ claimed: 91, derived: 91, mergedDenominators: true }).state === 'INVALID'
  && doc.includes('84+7=91 is coincidence') && /denominators never merge/i.test(doc));

// Derived sweep vs living banner: banner may lag only by the
// pending Wave40+41 suites; integrator re-derives once.
const suites = readdirSync(path.join(WORKTREE, 'scripts'))
  .filter((f) => /-tests?\.mjs$/.test(f) && f !== 'run-all-tests.mjs');
const banner = read('docs/START-HERE-2026-12-14.md').split('\n')
  .find((l) => l.includes('Counts current as of')) ?? '';
const bannerSweep = Number((banner.match(/sweep \*\*(\d+)/) ?? [])[1]);
check('living banner sweep derived or within pending-lane window, floor at base',
  suites.length >= 347
  && ['DERIVED_MATCH', 'PENDING_INTEGRATION'].includes(
    m.classifyCountClaim({ claimed: bannerSweep, derived: suites.length, pendingLaneSuites: 5 }).state),
  `banner=${bannerSweep} derived=${suites.length}`);
check('structural invariants in banner: 84+7, 91/82, 25/25, DEX58 partition, no collapsed live claim',
  banner.includes('84 keyless + 7 keyed') && banner.includes('91 entries / 82 wired')
  && banner.includes('parity 25/25') && banner.includes('53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58')
  && !banner.includes('58/58 live') && !banner.includes('56/58'));

const walk = (dir, exts) => {
  const out = [];
  for (const e of readdirSync(path.join(WORKTREE, dir))) {
    const rel = `${dir}/${e}`;
    if (statSync(path.join(WORKTREE, rel)).isDirectory()) out.push(...walk(rel, exts));
    else if (exts.some((x) => e.endsWith(x))) out.push(rel);
  }
  return out;
};
const genFiles = [...walk('src', ['.ts', '.tsx']), ...walk('packages/knowledge-data/src', ['.ts'])]
  .filter((f) => read(f).startsWith('/* GENERATED')).sort();
check('generated census re-run: >=14 at base 5373c23, every file+generator listed in doc',
  genFiles.length >= 14
  && genFiles.every((f) => doc.includes(path.basename(f)))
  && m.classifyCensus({ measured: genFiles.length, floor: 14, baseNamed: true, everyEntryListed: true }).state === 'CENSUS_COMPLETE',
  genFiles.join(','));
check('every GENERATED header names an existing generator (no orphans)',
  genFiles.every((f) => {
    const g = (read(f).slice(0, 400).match(/scripts\/(generate-[a-z0-9-]+\.mjs)/) ?? [])[1];
    return g && existsSync(path.join(WORKTREE, 'scripts', g))
      && m.classifyGeneratedProvenance({ headerPresent: true, generatorNamed: g, generatorExists: true, inCensusDoc: true, sourceAndOutputCommittedTogether: true }).state === 'PROVENANCE_COMPLETE';
  }));
check('generated provenance: hand-edit/orphan/uncensused/unverified all named',
  m.classifyGeneratedProvenance({ headerPresent: true, handEdited: true }).state === 'INVALID_HAND_EDIT'
  && m.classifyGeneratedProvenance({ headerPresent: true, generatorNamed: 'generate-x.mjs', generatorExists: false }).state === 'ORPHAN'
  && m.classifyGeneratedProvenance({ headerPresent: true, generatorNamed: 'generate-x.mjs', generatorExists: true }).state === 'UNCENSUSED'
  && m.classifyGeneratedProvenance({ headerPresent: true, generatorNamed: 'generate-x.mjs', generatorExists: true, inCensusDoc: true }).state === 'UNVERIFIED_PROVENANCE'
  && doc.includes('never hand-edit a GENERATED file'));
check('census: unrun is UNMEASURED, measured zero distinct, unnamed floor rejected',
  m.classifyCensus({}).state === 'UNMEASURED'
  && m.classifyCensus({ measured: 0 }).state === 'MEASURED_ZERO'
  && m.classifyCensus({ measured: 20, floor: 14 }).state === 'UNNAMED_BASE'
  && m.classifyCensus({ measured: 3, floor: 14, baseNamed: true, everyEntryListed: true }).state === 'BELOW_FLOOR');

check('handoff currency: 9ebb96e live vs 3f35e5f content, stale-claim INVALID, unknown UNMEASURED',
  m.classifyHandoffCurrency({ packetHead: '9ebb96e', liveHead: '9ebb96e', contentHead: '3f35e5f', owedStepsListed: true }).state === 'CURRENT_AT_NAMED_HEAD'
  && m.classifyHandoffCurrency({ packetHead: '9ebb96e', liveHead: '9ebb96e', contentHead: '3f35e5f' }).state === 'INCOMPLETE'
  && m.classifyHandoffCurrency({ packetHead: '5544733', liveHead: '9ebb96e', claimsCurrent: true }).state === 'INVALID'
  && m.classifyHandoffCurrency({ packetHead: '5544733', liveHead: '9ebb96e' }).state === 'SUPERSEDED_RECORD'
  && m.classifyHandoffCurrency({ packetHead: null, liveHead: '9ebb96e' }).state === 'UNMEASURED');

const prep = { manifestPrepPresent: true, handoffPrepPresent: true, planPresent: true };
check('backup prep: complete packet = PREP_ONLY_ARCHIVES_OWED, never a backup',
  m.classifyBackupPrep(prep).state === 'PREP_ONLY_ARCHIVES_OWED'
  && /OWED_NOT_BUILT/.test(m.classifyBackupPrep(prep).label)
  && m.classifyBackupPrep({ manifestPrepPresent: true }).state === 'PREP_INCOMPLETE');
check('backup prep: archives under closed risk gate / unverified legs INVALID',
  m.classifyBackupPrep({ ...prep, archivesBuilt: true }).state === 'INVALID'
  && m.classifyBackupPrep({ ...prep, archivesBuilt: true, riskGateOpen: true }).state === 'ARCHIVES_UNVERIFIED'
  && m.classifyBackupPrep({ ...prep, outwardLegsDone: ['drive'] }).state === 'INVALID'
  && m.classifyBackupPrep({ ...prep, secretShapedEntry: true }).state === 'REFUSED');

const watch = ['docs/COUNTS-REFRESH-2026-12-15.md', 'docs/START-HERE-2026-12-14.md',
  '.github/copilot-instructions.md', 'package.json', 'scripts/run-all-tests.mjs',
  'scripts/count-truth-derivation.mjs', 'src/app-types.tsx', 'mobile/src/data/sections.ts',
  'packages/knowledge-data/src/api-tier-metadata.ts'];
check('watch files present, named integrator-only in doc; lane added new files only',
  watch.every((f) => existsSync(path.join(WORKTREE, f)) && doc.includes(f))
  && doc.includes('integrator-only') && doc.includes('isolated worktree + own TMPDIR'));
check('doc: heads, DISABLED, prep-only backup and owed archives stated',
  doc.includes('9ebb96e') && doc.includes('3f35e5f') && doc.includes('5544733') && doc.includes('Execution **DISABLED**')
  && doc.includes('OWED_NOT_BUILT') && doc.includes('backup-5544733')
  && doc.includes('KEY STORED ≠ connected'));
check('module pure, execution DISABLED constants intact, no fetch',
  !/from 'node:|fetch\(|process\.env/.test(read('src/wave41-docs-census-depth2.ts'))
  && m.WAVE41_EXECUTION === 'DISABLED'
  && read('src/wallet-pipeline.ts').includes('export const CAN_EXECUTE = false as const')
  && fetchCalls === 0);
finish(report());

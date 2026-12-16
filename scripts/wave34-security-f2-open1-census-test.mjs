/* Wave34 security census: F2-OPEN-1 OPEN, enforcement OFF, shadow != enforcement. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave34-security-f2-open1-census.ts', 'w34-security');
const { check, report } = makeChecks('Wave34 security F2-OPEN-1 census');
const c = M.wave34SecurityCensus();
check('F2-OPEN-1 OPEN with measured remainder named, never rounded closed',
  c.f2Open1 === 'OPEN' && c.remainder.length > 0
  && c.remainder.every((r) => r.path && r.symbols > 0)
  && c.label.includes('F2-OPEN-1 OPEN'));
check('classification partition sums to direct importer total',
  Object.values(c.byClassification).reduce((n, x) => n + x, 0) === c.directImportersTotal
  && c.byClassification['workforce-remainder'] === c.remainder.length);
check('enforcement OFF, shadow is not enforcement, F4 gate/dual-write OFF',
  c.enforcement === 'OFF' && c.shadowIsEnforcement === false
  && c.posture.f2.mode === 'SHADOW_OBSERVE_ONLY'
  && c.posture.f4.gate === false && c.posture.f4.dualWrite === false
  && c.label.includes('observations, not blocks'));
check('F3 UNMEASURED by default, never verified',
  c.posture.f3.chain === 'UNMEASURED' && c.posture.f3.verifiedRecordCount === null);
check('unpinned workforce candidate is a defect; pinned remainder classifies',
  (() => { const v = M.wave34SecurityCensus({ candidatePaths: [
      'src/worker-new-reader.ts', c.remainder[0].path, 'src/new-display.tsx'] });
    return v.candidateClassifications[0].classification === 'unpinned-workforce'
      && v.candidateClassifications[1].classification === 'workforce-remainder'
      && v.defects.some((d) => d.includes('UNPINNED_WORKFORCE_IMPORTER'))
      && v.defects.some((d) => d.includes('UNPINNED_IMPORTER')); })());
check('enforcement/execution/secret claims are defects, posture stays OFF/DISABLED',
  (() => { const v = M.wave34SecurityCensus({ posture: {
      enforcementClaim: 'ON', executionClaimedEnabled: true, secretGrantRequested: true } });
    return v.enforcement === 'OFF' && v.execution === 'DISABLED'
      && v.defects.length >= 3; })());
check('closing requires owner ruling per importer, census never closes',
  c.closingRequires.includes('Owner ruling per remainder importer')
  && c.closingRequires.includes('never closes'));
check('violations clean honest; tampered closed claim caught',
  M.wave34SecurityCensusViolations(c).length === 0
  && M.wave34SecurityCensusViolations({ ...c, f2Open1: 'OWNER_SURFACES_ONLY' })
    .includes('f2-open1-rounded-closed'));
check('execution DISABLED, source fetches/enforces nothing',
  c.execution === 'DISABLED'
  && !/fetch\(|WebSocket/.test(readFileSync('src/wave34-security-f2-open1-census.ts', 'utf8')));
report();

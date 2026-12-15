// Encyclopedia evidence depth + provenance seam (Evidence 2).
// Run: node scripts/encyclopedia-evidence-depth-test.mjs
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const depth = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-evidence-depth.ts', 'encyc-depth');
const prov = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-provenance.ts', 'encyc-prov');
const ev = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-evidence.ts', 'encyc-ev');
const { check, report } = makeChecks('Encyclopedia evidence depth');

check('candidate count corrected to 64', depth.MAPPING_CANDIDATE_COUNT === 64);
const h = depth.depthHeadline(null);
check('headline 20/20 major-bearing', h.majorBearingWithEvidence === 20 && h.majorBearingTotal === 20);
check('headline 5/8 stubs', h.stubsWithEvidence === 5 && h.stubsTotal === 8);
check('3 NO_EVIDENCE named', h.noEvidence.length === 3);
check('depth honesty clean pre-read', depth.depthHonestyViolations(null).length === 0,
  depth.depthHonestyViolations(null).join(','));
const d = depth.familyDepth(null);
check('28 families, all UNVERIFIED', d.length === 28 && d.every((f) => f.truthState === 'UNVERIFIED'));
check('pre-read band UNKNOWN not zero', d.filter((f) => f.band === 'UNKNOWN_PRE_READ').length === 25);
check('secondary candidates have primaries', depth.SECONDARY_MAPPING_CANDIDATES.length === 6);
check('unmapped strong candidates not mapped', depth.UNMAPPED_STRONG_CANDIDATES.length === 12);
check('second sources UNPROBED', depth.SECOND_SOURCE_CANDIDATES.every((s) => s.probeState === 'UNPROBED'));
check('category absent = UNKNOWN not 0',
  depth.categoryReadState([], 'Lending').protocolCount === null);
check('category pre-read UNKNOWN',
  depth.categoryReadState(null, 'Lending').state === 'UNKNOWN_PRE_READ');

const entry = { id: 'x', title: 'Aave', level: 'TYPE', parent: '', definition: '' };
const rows = ev.trimProtocolIndex([
  { id: 1, name: 'Aave', slug: 'aave', category: 'Lending', chains: [], url: null },
]);
const lookup = ev.buildProtocolLookup(rows);
const obs = prov.observationForRecord(entry, lookup, { observedAt: '2026-12-15T00:00:00Z' });
check('observation MATCH_CANDIDATE per-candidate matchedBy',
  obs.state === 'MATCH_CANDIDATE' && obs.candidates[0].matchedBy.includes('NAME'));
check('anchor CANDIDATE only', prov.anchorFromObservation(obs).state === 'CANDIDATE');
const empty = prov.observationForRecord(entry, ev.buildProtocolLookup([]));
check('empty read claims no state', empty.state === null && empty.snapshot.readState === 'EMPTY');
const unreach = prov.observationForRecord(entry, null, { unreachable: true });
check('unreachable claims no state', unreach.state === null);
const noMatch = prov.observationForRecord(
  { ...entry, title: 'Nonexistent Activity' }, lookup);
check('NO_MATCH retained as observation', noMatch.state === 'NO_MATCH');
const p = prov.provenanceForRecord(entry, [obs]);
check('provenance UNVERIFIED, ruling null, approval UNKNOWN',
  p.truthState === 'UNVERIFIED' && p.ruling === null
  && p.import.ownerApprovalStatus === 'UNKNOWN');
check('provenance honesty clean', prov.provenanceHonestyViolations([p]).length === 0);

finish(report());

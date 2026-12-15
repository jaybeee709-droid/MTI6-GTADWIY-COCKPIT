// Structured-two depth (Overnight Lane 15, 2026-12-15): flip
// criteria dossiers for encyclopedia + globe. Verifies both
// seats RECORDED_ONLY, never flip-eligible without owner ruling,
// UNKNOWN never zero, count line 53/58+2+3+0 stands, no claim text.
import { loadBundled, makeChecks, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { structuredSeatDossier, structuredTwoDossiers, structuredTwoViolations } =
  await loadBundled('src/structured-two-depth.ts', 'structured-two-depth');
const { check, report } = makeChecks('Structured-two depth');

const dossiers = structuredTwoDossiers();
check('exactly two dossiers encyclopedia+globe',
  dossiers.length === 2 && dossiers[0].workspaceId === 'encyclopedia' && dossiers[1].workspaceId === 'globe');
check('both RECORDED_ONLY, neither flip-eligible',
  dossiers.every((d) => d.state === 'RECORDED_ONLY' && d.flipEligible === false));
check('count line stands 53/58+2+3+0',
  dossiers.every((d) => d.countLine.includes('53/58 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg')));
check('owner ruling criterion present per seat',
  dossiers.every((d) => d.criteria.some((c) => c.state === 'OWNER_RULING_OWED')));
check('recorded base + probe criteria MET from bridge records',
  dossiers.every((d) => d.criteria[0].state === 'MET' && d.criteria[1].state === 'MET'));
const encUnknown = structuredSeatDossier('encyclopedia');
check('encyclopedia verified UNKNOWN when unrecorded, never zero',
  encUnknown.criteria.some((c) => c.state === 'UNKNOWN' && /never assumed zero/.test(c.evidence)));
const encZero = structuredSeatDossier('encyclopedia', { encyclopediaVerified: 0 });
check('encyclopedia verified recorded-zero is NOT_MET',
  encZero.criteria.some((c) => c.state === 'NOT_MET' && /0 externally verified/.test(c.evidence)));
const globeZero = structuredSeatDossier('globe', { verifiedLocations: 0 });
check('globe verified locations recorded-zero NOT_MET, D6 ruling owed',
  globeZero.criteria.some((c) => c.state === 'NOT_MET') &&
  globeZero.criteria.some((c) => /D6/.test(c.criterion) && c.state === 'OWNER_RULING_OWED'));
check('even with verified inputs, flip stays ineligible without ruling',
  structuredSeatDossier('globe', { verifiedLocations: 5 }).flipEligible === false &&
  structuredSeatDossier('encyclopedia', { encyclopediaVerified: 5 }).flipEligible === false);
check('violations empty', structuredTwoViolations().length === 0,
  JSON.stringify(structuredTwoViolations()));
report();

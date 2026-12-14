// Earnings discovery seams + vault depth + ventures progress +
// STAR summary (Wave 2 Lane 4, 2026-12-14): one lawful pipeline
// seam per BOT_SCAN_CATEGORY, all NOT_CONNECTED drafts; vault
// scam-checklist bands + resurface gate; ventures qualitative
// progress; STAR summary from recorded records only, NO_DATA
// when empty. No fake listings, no scores, UNKNOWN never zero.
// Run: node scripts/earnings-discovery-seams-test.mjs
import { buildSync } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundle = (entry) => {
  const out = buildSync({
    entryPoints: [path.join(ROOT, entry)], bundle: true,
    format: 'esm', platform: 'node', write: false,
  });
  return import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
};
const s = await bundle('packages/knowledge-data/src/earnings-discovery-seams.ts');
const ee = await bundle('packages/knowledge-data/src/earnings-engine.ts');

let pass = 0; const fails = [];
const check = (name, cond, detail = '') => {
  if (cond) pass += 1; else fails.push(`${name} ${detail}`);
};

check('one seam per scan category', s.DISCOVERY_SEAMS.length === ee.BOT_SCAN_CATEGORIES.length,
  `${s.DISCOVERY_SEAMS.length} vs ${ee.BOT_SCAN_CATEGORIES.length}`);
check('every category covered exactly once',
  ee.BOT_SCAN_CATEGORIES.every((c) => s.DISCOVERY_SEAMS.filter((x) => x.category === c).length === 1));
check('all seams NOT_CONNECTED drafts',
  s.DISCOVERY_SEAMS.every((x) => x.state === 'PIPELINE_DRAFT_NOT_CONNECTED' && x.downState === 'NOT_CONNECTED'));
check('every seam has provenance+fallback+probe',
  s.DISCOVERY_SEAMS.every((x) => x.provenanceFields.length >= 4 && x.fallback && x.probeFirst));
check('no seam claims a key or signup',
  s.DISCOVERY_SEAMS.every((x) => !/api[_-]?key|sign ?up required/i.test(x.candidateSource + x.probeFirst.replace('no signups', ''))));
check('marketplace-ish lanes are OWNER_RECORDS',
  ['ECOMMERCE', 'PARTNERSHIPS', 'AI_BUSINESSES'].every((c) => s.discoverySeamFor(c).access === 'OWNER_RECORDS'));
check('seam readiness NO_DATA when empty',
  s.seamReadiness('HOUSES_FOR_RENT', []).readiness === 'NO_DATA');

const rec = {
  id: 'r1', title: 'Recorded find', pinType: 'LAND', badge: 'OPPORTUNITY_FOUND',
  layer: 'POTENTIAL', workflow: 'DISCOVERED', vault: 'FUTURE',
  confidence: 'UNCONFIRMED', intelligence: ee.unknownIntelligence(),
  source: 'owner record', discoveredBy: 'Daniel', recordedAt: '2026-12-14',
};
check('vault checklist UNRUN default', s.vaultAssessment(rec).checklist === 'UNRUN');
check('vault resurface held without funds/review', s.vaultAssessment(rec).resurfaceEligible === false);
const allPass = Object.fromEntries(ee.SCAM_CHECKS.map((c) => [c, 'PASSED']));
check('vault resurface eligible with funds+review+clean',
  s.vaultAssessment(rec, allPass, true, true).resurfaceEligible === true);
check('vault flagged check blocks resurface',
  s.vaultAssessment(rec, { ...allPass, PRICE_SANITY: 'FLAGGED' }, true, true).resurfaceEligible === false);
check('vault REJECTED confidence forces REJECTED section',
  s.vaultAssessment({ ...rec, confidence: 'REJECTED' }).section === 'REJECTED');
check('vault census NO_DATA display when empty',
  s.vaultCensus([]).sections.every((x) => x.display === 'NO_DATA'));

const prog = s.ventureProgress([]);
check('ventures progress band qualitative', ['NOT_STARTED', 'IN_PROGRESS', 'BLOCKED', 'COMPLETE_RECORDED'].includes(prog.band));
check('ventures progress has no percent field', !JSON.stringify(prog).includes('%'));

const summary = s.starEarningsSummary([], '2026-12-14');
check('STAR summary NO_DATA when empty', summary.state === 'NO_DATA' && summary.scanner.display.includes('NO_DATA'));
check('STAR summary seams NOT_CONNECTED', summary.discoverySeams.connected === 0);
check('STAR summary ventures recorded counts', summary.ventures.missions > 0);
check('STAR summary law names Daniel approves', /Daniel approves/.test(summary.law));

const webPanel = readFileSync(path.join(ROOT, 'src/worlds/EarningsEnginePanel.tsx'), 'utf8');
const mobilePanel = readFileSync(path.join(ROOT, 'mobile/src/components/EarningsEnginePanel.tsx'), 'utf8');
check('web panel renders discovery seams', webPanel.includes('DISCOVERY PIPELINE SEAMS'));
check('mobile panel parity seams+summary', mobilePanel.includes('Discovery seams') && mobilePanel.includes('STAR summary'));
check('shim re-exports single home',
  readFileSync(path.join(ROOT, 'src/earnings-discovery-seams.ts'), 'utf8').includes('packages/knowledge-data/src/earnings-discovery-seams'));

console.log(`Earnings discovery seams: ${pass}/${pass + fails.length} passed`);
if (fails.length) { console.log('FAILURES:\n' + fails.join('\n')); process.exit(1); }

/* Data families expansion: catalogue only, no source is contacted,
 * signed up for, or connected. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const M = await loadBundled('src/data-families-expansion.ts', 'data-families-expansion');
const U = await loadBundled('src/universal-network-expansion.ts', 'universal-network-expansion');
const { check, report } = makeChecks('Data families expansion');
const seams = M.DATA_FAMILY_EXPANSION_SEAMS;
const byId = Object.fromEntries(seams.map((s) => [s.id, s]));

check('34 expansion seams derived', seams.length === 34 && M.DATA_FAMILY_EXPANSION_COUNT === 34);
check('all NOT_CONNECTED/UNMEASURED/UNVERIFIED/DISABLED, $0 free-first',
  seams.every((s) => s.status === 'NOT_CONNECTED' && s.healthState === 'UNMEASURED'
    && s.verificationState === 'UNVERIFIED' && s.execution === 'DISABLED'
    && s.costUsd === 0 && s.freeFirst === true));
check('licence and quota UNKNOWN (null), never assumed',
  seams.every((s) => s.commercialUseAllowed === null && s.quotaRemaining === null));
check('validator clean', M.dataFamilyExpansionProblems().length === 0);
check('validator catches status/cost/licence/sensitive drift', (() => {
  const bad = seams.map((s) => ({ ...s }));
  bad[0].status = 'CONNECTED'; bad[1].costUsd = 5;
  bad[2].commercialUseAllowed = true;
  const sens = bad.find((s) => s.sensitive); sens.activation = 'OWNER_CONFIGURED';
  return M.dataFamilyExpansionProblems(bad).length >= 4;
})());
const cats = M.dataFamilyExpansionByCategory();
check('categories 8/7/6/7/6 sum to total',
  cats['earth-space'] === 8 && cats['markets-observation'] === 7
  && cats['human-society'] === 6 && cats['media-knowledge'] === 7
  && cats.infrastructure === 6
  && Object.values(cats).reduce((a, b) => a + b, 0) === seams.length);
check('no overlap with existing 27 data families, total 61',
  U.DATA_FAMILY_SEAMS.length === 27
  && seams.every((s) => !U.DATA_FAMILY_SEAMS.some((d) => d.id === s.id))
  && M.DATA_FAMILY_TOTAL_WITH_EXISTING === 61);
check('sensitive families owner-only explicit',
  ['wildlife-biodiversity', 'real-estate-public', 'health-public',
   'civic-elections', 'web-search', 'social-public', 'iot-sensors-public']
    .every((n) => byId[`datax.${n}`].sensitive === true
      && byId[`datax.${n}`].activation === 'OWNER_ONLY_EXPLICIT'));
check('markets families observation only, no execution capability',
  seams.filter((s) => s.category === 'markets-observation')
    .every((s) => s.boundary.includes('Observation only'))
  && seams.every((s) => s.readCapabilities.every((c) => c.endsWith('-read'))));
check('activation checklist starts with Daniel, unknown id null',
  M.dataFamilyActivationChecklist('datax.astronomy-space').length === 4
  && M.dataFamilyActivationChecklist('datax.astronomy-space')[0].includes('Daniel rules')
  && M.dataFamilyActivationChecklist('nope') === null);
check('DeepSeek absent', !seams.some((s) => /deepseek/i.test(s.id + s.family + s.candidates.join(' '))));
const src = readFileSync(path.join(WORKTREE, 'src/data-families-expansion.ts'), 'utf8');
check('no network/env/key value in module',
  !/fetch\(|XMLHttpRequest|WebSocket|process\.env|import\.meta\.env/.test(src)
  && !/(\bsk-[A-Za-z0-9]{8,})/.test(src) && !/\b\d{9,}\b/.test(src));

finish(report);

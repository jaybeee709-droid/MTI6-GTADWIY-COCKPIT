// HOW-TO-GET playbook (Jan 2, 2027). Plain node.
import { readFileSync, existsSync } from 'node:fs';
import * as M from '../src/how-to-get-from-sources-20270102.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', M.howToProblems().length === 0);
const c = M.howToCounts();
check('8 sections all named areas', c.sections === 8 && JSON.stringify(c.sectionIds) === JSON.stringify([
  'world-globe', 'crypto-dex-cex', 'earnings', 'bot-operations',
  'creator-studio', 'yahawah-game', 'security-settings', 'towns-cameras-pics-live']));
check('recipes >=32, every hookup state used', c.recipes >= 32
  && ['KEYLESS_GATEWAY', 'FREE_KEY_DANIEL_TAP', 'OAUTH_PARTNER_FADED', 'PAID_NAMED',
    'DO_NOT_GET_NAMED', 'LINK_OUT_ONLY', 'NAME_ONLY_NEVER_FETCH'].every((h) => c.byHookup[h] > 0));
check('gateway 229/160 keyless108 keyed52 probe12', c.gatewayActions === 229 && c.gatewayFamilies === 160
  && c.gatewayKeylessOrInternal === 108 && c.gatewayKeyed === 52 && c.gatewayProbeDefined === 12);
check('auth A-G, 20 categories, 22 db / 86 sources', c.authClassIds === 'ABCDEFG'
  && c.providerCategories === 20 && c.dbCategories === 22 && c.dbSources === 86);
check('torrent11 onion8 name-only, news7', c.torrentRows === 11 && c.onionRows === 8
  && c.onionAddressesListed === 0 && c.onionFetched === 0 && c.newsSources === 7);
check('town pipeline 12, batch 420/240/60 UNKNOWN660', c.townPipelineSteps === 12
  && c.townPerBatch.enterableRows === 420 && c.townPerBatch.exteriorRows === 240
  && c.townPerBatch.platformRows === 60 && c.townPerBatch.townCountsUnknown === 660);
const recipes = M.SECTION_PLAYBOOKS.flatMap((s) => s.recipes);
check('every recipe how/licence/trap/evidence, fallback NO_DATA, probe, rate UNKNOWN',
  recipes.every((r) => r.how && r.licence && r.trap && r.repoEvidence.length
    && r.fallback[r.fallback.length - 1] === 'NO_DATA' && /dated probe/.test(r.probeRule)
    && r.rateLimit === 'UNKNOWN' && r.live === 0 && r.canExecute === false));
check('cost exact never blanket FREE', recipes.every((r) =>
  ['UNKNOWN', 'FREEMIUM', 'FREE_WITH_LIMITS', 'PAID_NAMED', 'DO_NOT_GET'].includes(r.cost)));
check('no magnet/onion address, connected/live 0, DISABLED',
  !/magnet:\?|\.onion\b/.test(JSON.stringify(M.SECTION_PLAYBOOKS))
  && c.connected === 0 && c.live === 0 && c.execution === 'DISABLED' && M.howToCanExecute() === false);
check('build steps towns10 platform9 gaps10', c.buildTownsSteps === 10
  && c.buildPlatformSteps === 9 && c.gaps === 10
  && /20 towns/.test(M.BUILD_TOWNS_WITH_SOURCES.join(' '))
  && /development only/.test(M.BUILD_PLATFORM_WITH_SOURCES.join(' ')));
const doc = read('docs/HOW-TO-GET-FROM-SOURCES-2027-01-02.md');
check('doc extends town-method + sources, all section ids, Daniel quote',
  /TOWN-BUILD-METHOD/.test(doc) && /SOURCES-2027-01-02/.test(doc)
  && c.sectionIds.every((id) => doc.includes(id)) && /other chat know how/.test(doc));
check('doc hookup law + gaps honest', /NEVER_FETCH/.test(doc) && /dated probe/.test(doc)
  && /NO_DATA/.test(doc) && /probe-defined 12\/160/.test(doc));
check('town method doc exists in repo (extended, not replaced)',
  existsSync(new URL('../docs/TOWN-BUILD-METHOD-2027-01-02.md', import.meta.url)));
console.log(`\nhow-to-get-from-sources-20270102: ${pass} pass, ${fail} fail ${JSON.stringify(c)}`);
process.exit(fail ? 1 : 0);

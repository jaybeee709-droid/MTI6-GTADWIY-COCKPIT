// Sources registry (Jan 2, 2027). Plain node.
import { readFileSync } from 'node:fs';
import * as M from '../src/sources-registry-20270102.ts';
import { GATEWAY_CENSUS_COUNTS } from '../src/gateway-action-census.ts';
import { AUTH_CLASSES } from '../src/universal-connector-registry.ts';
import { GLOBAL_DB_CATEGORIES } from '../src/global-database-categories.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', M.sourcesProblems().length === 0);
const c = M.sourcesCounts();
check('16 families, unique ids', c.families === 16
  && new Set(M.SOURCE_FAMILIES.map((f) => f.id)).size === 16);
check('gateway verified 229/160 derived from census',
  c.gatewayActions === 229 && c.gatewayFamilies === 160
  && c.gatewayActions === GATEWAY_CENSUS_COUNTS.actions
  && c.gatewayKeylessOrInternal === 108 && c.gatewayKeyed === 52);
check('seed registry 2100 = 1016 + 1084, shortfall 0',
  c.seedRegistry === 2100 && c.seedBase === 1016 && c.seedDiscovered === 1084 && c.seedShortfall === 0);
check('auth A-G imported actual', c.authClassIds === 'ABCDEFG'
  && JSON.stringify(M.SOURCE_FAMILIES.length) === '16'
  && AUTH_CLASSES.map((a) => a.id).join('') === 'ABCDEFG'
  && c.providerCategories === 20);
check('22 db categories imported actual, 86 sources', c.dbCategories === 22 && c.dbSources === 86
  && JSON.stringify(c.dbCategoryIds) === JSON.stringify(GLOBAL_DB_CATEGORIES.map((x) => x.id)));
check('torrent 11 onion 8 name-only, addresses 0 fetched 0',
  c.torrentRows === 11 && c.onionRows === 8 && c.onionAddressesListed === 0 && c.onionFetched === 0
  && M.SOURCE_FAMILIES.find((f) => f.id === 'torrent-ipfs-onion').hookup.includes('NAME_ONLY_NEVER_FETCH'));
check('news 7 radio 31 property 256/gap70/wired0',
  c.newsSources === 7 && c.radioRows === 31
  && c.propertyPlatformRows === 256 && c.propertyGapRows === 70 && c.propertyWired === 0);
check('every family gets/evidence/hookup/licence, fallback NO_DATA, live0, canExecute false',
  M.SOURCE_FAMILIES.every((f) => f.gets && f.repoEvidence.length && f.hookup.length && f.licence
    && f.fallback === 'NO_DATA' && f.live === 0 && f.canExecute === false
    && /dated probe/.test(f.probeRule)));
check('hookup states cover keyless/tap/oauth-paid/do-not-get/link-out/name-only',
  ['KEYLESS_GATEWAY', 'FREE_KEY_DANIEL_TAP', 'OAUTH_PARTNER_FADED', 'PAID_NAMED',
   'DO_NOT_GET_NAMED', 'LINK_OUT_ONLY', 'NAME_ONLY_NEVER_FETCH']
    .every((h) => M.SOURCE_FAMILIES.some((f) => f.hookup.includes(h))));
check('no magnet/onion address, no secret-shaped value in registry',
  !/magnet:\?|\.onion\b/.test(JSON.stringify(M.SOURCE_FAMILIES))
  && !/sk-[A-Za-z0-9]{16,}/.test(read('src/sources-registry-20270102.ts')));
check('connected/live 0, execution DISABLED, canExecute false',
  c.connected === 0 && c.live === 0 && c.execution === 'DISABLED' && M.sourcesCanExecute() === false);
const doc = read('docs/SOURCES-2027-01-02.md');
check('doc carries every family id + Daniel words + hookup law',
  M.SOURCE_FAMILIES.every((f) => doc.includes(f.id))
  && doc.includes('Use these sources to get what we need')
  && doc.includes('2,100') && doc.includes('229') && doc.includes('NEVER_FETCH')
  && GLOBAL_DB_CATEGORIES.every((x) => doc.includes(x.id)));
console.log(`sources-registry-20270102: ${pass} pass, ${fail} fail ${JSON.stringify(c)}`);
process.exit(fail ? 1 : 0);

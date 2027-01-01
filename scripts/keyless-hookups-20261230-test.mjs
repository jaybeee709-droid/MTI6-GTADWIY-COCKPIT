/* Lane K keyless hookups (2026-12-30): fixture-only, no network.
 * Pins audit denominators, wired-new leg shape (CONFIGURED_
 * UNTESTED, licence known, no secret, probe owed, never LIVE),
 * already/tap/avoid/gap dispositions, counts summing, and
 * integrator rows. Execution off throughout. */
import * as m from '../src/keyless-hookups-20261230.ts';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

check('validator clean', m.keylessHookupProblems().length === 0, m.keylessHookupProblems().join('; '));
const c = m.keylessHookupCounts();
check('counts 15 wired-new + 12 already + 20 tap + 3 avoid + 12 gap = 62',
  c.wiredNew === 15 && c.already === 12 && c.tap === 20 && c.avoid === 3 && c.gap === 12 && c.total === 62,
  JSON.stringify(c));
check('counts sum to total', c.wiredNew + c.already + c.tap + c.avoid + c.gap === c.total);
check('canExecute false everywhere', c.canExecute === false && m.KEYLESS_HOOKUP_CAN_EXECUTE === false
  && m.KEYLESS_HOOKUP_LEGS.every((l) => l.canExecute === false));

const a = m.KEYLESS_HOOKUP_AUDIT;
check('audit seed 999/2100 shortfall 1101', a.providerSeed === 999 && a.providerTarget === 2100 && a.providerShortfall === 1101);
check('audit matrix 179, census 207/140, keyless families 88',
  a.hookupMatrixRows === 179 && a.gatewayActions === 207 && a.gatewayFamilies === 140 && a.gatewayKeylessFamilies === 88);
check('audit global-db 22 categories / 86 sources, statuses sum 86',
  a.globalDbCategories === 22 && a.globalDbSources === 86
  && Object.values(a.globalDbByStatus).reduce((x, y) => x + y, 0) === 86);

const ids = m.KEYLESS_HOOKUP_LEGS.map((l) => l.id);
check('leg ids unique', new Set(ids).size === ids.length);
check('expected missed legs present', ['worldbank.indicator', 'unesco-uis.indicator', 'who-gho.indicator',
  'cdc-socrata.dataset', 'gdelt.doc', 'panoramax.search', 'overture.stac', 'copernicus.csv-catalogue',
  'digitraffic.rail', 'digitraffic.road', 'wikivoyage.search', 'celestrak.gp', 'dexscreener.pairs',
  'geckoterminal.pools', 'official-rss.feed'].every((id) => ids.includes(id)));
check('every leg CONFIGURED_UNTESTED + dated probe owed + GET',
  m.KEYLESS_HOOKUP_LEGS.every((l) => l.state === 'CONFIGURED_UNTESTED' && /Dated|Integrator/.test(l.probeOwed) && l.method === 'GET'));
check('every leg https template, no secret-shaped param',
  m.KEYLESS_HOOKUP_LEGS.every((l) => l.urlTemplate.startsWith('https://')
    && !/api[_-]?key=|token=|secret|password/i.test(l.urlTemplate)));
check('no wired leg has UNKNOWN licence',
  m.KEYLESS_HOOKUP_LEGS.every((l) => !/^UNKNOWN/i.test(l.licence) && l.licence.length > 20));
check('every leg licence/attribution/freshness/parser/guard/fallback/evidence',
  m.KEYLESS_HOOKUP_LEGS.every((l) => l.attribution && l.freshness && l.parserKind && l.guardNotes && l.fallback && l.evidence));
check('no leg freshness claims plain LIVE',
  m.KEYLESS_HOOKUP_LEGS.every((l) => !/\bLIVE\b/.test(l.freshness) || /NOT_LIVE|NEVER|not live/i.test(l.freshness)));
check('allowlist guards on CDC + RSS (no arbitrary fetch)',
  /ALLOWLISTED/.test(m.KEYLESS_HOOKUP_LEGS.find((l) => l.id === 'cdc-socrata.dataset').urlTemplate)
  && /allowlist/i.test(m.KEYLESS_HOOKUP_LEGS.find((l) => l.id === 'official-rss.feed').guardNotes));
check('429 hard-stop guards where quota is shared/tight',
  ['gdelt.doc', 'geckoterminal.pools', 'celestrak.gp'].every((id) =>
    /429|non-200/.test(m.KEYLESS_HOOKUP_LEGS.find((l) => l.id === id).guardNotes)));

const census = readFileSync(new URL('../src/gateway-action-census.ts', import.meta.url), 'utf8');
check('wired-new legs now in gateway census (Jan1 wiring; old audit ids renamed)',
  ['worldbank.indicator','panoramax.search','wikivoyage.search','celestrak.group'].every((id) => census.includes(`'${id}'`)));

check('tap rows faded/inert, owner-tap next step',
  m.KEYLESS_HOOKUP_TAP.every((r) => r.disposition === 'TAP' && r.faded && r.inert && /Owner tap/.test(r.nextStep)));
check('avoid rows are NewsAPI/AISStream/Coinbase-display',
  m.KEYLESS_HOOKUP_AVOID.map((r) => r.id).join(',') === 'avoid-newsapi,avoid-aisstream,avoid-coinbase-display');
check('gap rows faded/inert (UNKNOWN licence never wired)',
  m.KEYLESS_HOOKUP_GAP.every((r) => r.disposition === 'GAP' && r.faded && r.inert));
check('already rows cite evidence, not rebuilt',
  m.KEYLESS_HOOKUP_ALREADY.every((r) => r.disposition === 'ALREADY' && r.evidence.length > 10));
check('reliefweb + datagov are tap, not wired (approval/key evidence)',
  m.KEYLESS_HOOKUP_TAP.some((r) => r.id === 'tap-reliefweb')
  && m.KEYLESS_HOOKUP_TAP.some((r) => r.id === 'tap-datagov')
  && !ids.some((id) => /reliefweb|datagov/.test(id)));
check('rainviewer + kraken-rest + nhl/mlb are gap, not wired (personal/unknown licence)',
  ['gap-rainviewer', 'gap-kraken-rest', 'gap-nhl-mlb'].every((id) => m.KEYLESS_HOOKUP_GAP.some((r) => r.id === id)));

check('integrator rows = legs, keyless env, matrix status pinned',
  m.KEYLESS_HOOKUP_INTEGRATOR_ROWS.length === 15
  && m.KEYLESS_HOOKUP_INTEGRATOR_ROWS.every((r) => r.keyEnvNames.length === 0
    && r.matrixStatus === 'WIRED_KEYLESS_UNTESTED' && r.legState === 'CONFIGURED_UNTESTED'
    && r.censusAction && r.censusFamily && r.panel && r.probeOwed));

console.log(`keyless-hookups-20261230: ${pass} pass, ${fail} fail; wiredNew=${c.wiredNew} already=${c.already} tap=${c.tap} avoid=${c.avoid} gap=${c.gap} total=${c.total}`);
process.exit(fail ? 1 : 0);

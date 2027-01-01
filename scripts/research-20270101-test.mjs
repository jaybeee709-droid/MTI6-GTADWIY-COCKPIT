import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('research-20270101');
const m = await loadBundled('src/research-20270101.ts', 'research-20270101');
check('validate clean', m.validateResearch20270101().length === 0);
check('counts 5 legs/4 catalog/8 aliases/5 warnings/2 tap',
  m.RESEARCH20270101_COUNTS.legs === 5 && m.RESEARCH20270101_COUNTS.catalog === 4 &&
  m.RESEARCH20270101_COUNTS.aliases === 8 && m.RESEARCH20270101_COUNTS.warnings === 5 &&
  m.RESEARCH20270101_COUNTS.tapQueue === 2);
check('all legs CONFIGURED_UNTESTED keyless, execution disabled',
  m.RESEARCH20270101_LEGS.every((l) => l.state === 'CONFIGURED_UNTESTED' && l.auth === 'NONE' && l.canExecute === false) &&
  m.RESEARCH20270101_CAN_EXECUTE === false);
check('UOGW/PerilScore never LIVE, ORCAPOT alert-only, Sofia surface-only',
  /never LIVE/.test(m.RESEARCH20270101_LEGS.find((l) => l.id === 'uogw.weather').freshness) &&
  /never LIVE/.test(m.RESEARCH20270101_LEGS.find((l) => l.id === 'perilscore.hazard').freshness) &&
  /alert-only/.test(m.RESEARCH20270101_LEGS.find((l) => l.id === 'orcapot.aibot').licence) &&
  /surface/.test(m.RESEARCH20270101_LEGS.find((l) => l.id === 'sofia.gtfs').freshness));
check('warnings not-us lead, catalog/tap faded inert',
  m.RESEARCH20270101_WARNINGS.every((w) => w.lead.startsWith('Not us')) &&
  [...m.RESEARCH20270101_CATALOG, ...m.RESEARCH20270101_TAP_QUEUE].every((x) => x.faded && x.inert && !x.canExecute));
finish(report);

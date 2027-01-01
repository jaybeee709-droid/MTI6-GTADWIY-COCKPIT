import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('probe-ledger-20270101');
const m = await loadBundled('src/probe-ledger-20270101.ts', 'probe-ledger-20270101');
const byId = (id) => m.PROBE_LEDGER20270101.find((x) => x.id === id);

check('validator clean', m.validateProbeLedger20270101().length === 0,
  m.validateProbeLedger20270101().join('; '));
const c = m.PROBE_LEDGER20270101_COUNTS;
check('counts sum to 5 (4 CONNECTION_TESTED + 1 FAIL + 0 UNKNOWN)',
  c.total === 5 && c.connectionTested + c.fail + c.unknown === 5 &&
  c.connectionTested === 4 && c.fail === 1 && c.unknown === 0);
check('every entry dated 2027-01-01, probed once, no live/execute claim',
  m.PROBE_LEDGER20270101.every((x) => x.probedOn === '2027-01-01' &&
    /once/.test(x.method) && /no retry/.test(x.method) &&
    x.liveClaim === false && x.canExecute === false) &&
  m.PROBE_LEDGER20270101_CAN_EXECUTE === false);
check('CONNECTION_TESTED only where 200 + parseable shape; FAIL otherwise',
  m.PROBE_LEDGER20270101.every((x) => x.state === 'CONNECTION_TESTED'
    ? x.httpStatus === 200 && x.bytes > 0 && x.shapeKeys.length > 0
    : x.httpStatus !== 200));
const cmc = byId('coinmarketcap.keyless');
check('CMC 429 recorded FAIL, hard stop, no retry, no price keys',
  cmc.state === 'FAIL' && cmc.httpStatus === 429 &&
  /hard stop, no retry/.test(cmc.notes) &&
  cmc.shapeKeys.every((k) => k.startsWith('status')));
check('UOGW/PerilScore/ORCAPOT never LIVE',
  ['uogw.weather', 'perilscore.hazard', 'orcapot.aibot']
    .every((id) => /never LIVE/.test(byId(id).freshnessLabel)));
check('ORCAPOT alert-only, count+hash only, no IP literal stored',
  /alert-only/i.test(byId('orcapot.aibot').notes) &&
  /not stored/.test(byId('orcapot.aibot').shapeNote) &&
  !/\d{1,3}(\.\d{1,3}){3}/.test(JSON.stringify(byId('orcapot.aibot'))));
check('Sofia surface-only, official terms owed, wire-level only',
  /surface/.test(byId('sofia.gtfs').freshnessLabel) &&
  /terms still unread/.test(byId('sofia.gtfs').notes) &&
  /not decoded/.test(byId('sofia.gtfs').shapeNote));
check('evidence complete: status/content-type/bytes/sha256 prefix on all 5',
  m.PROBE_LEDGER20270101.every((x) => x.httpStatus > 0 && x.contentType &&
    x.bytes > 0 && /^[0-9a-f]{16}$/.test(x.sha256Prefix16)));
finish(report);

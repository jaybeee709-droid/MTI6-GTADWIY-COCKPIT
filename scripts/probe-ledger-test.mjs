/* Bot18/30 probe ledger: fixture-only, no network. Pins
 * 18 Dec29 upstream results (14 OK + 4 FAIL, dated 2026-12-29)
 * + 15 Dec30 Lane K planned probes (not run, nulls), upstream
 * only — nothing promoted, no CONNECTION_TESTED/LIVE/STAR,
 * gateway owed for all 33, execution off. Cross-checks leg ids
 * against the source registries so the ledger cannot drift. */
import * as m from '../src/probe-ledger.ts';
import { KEYLESS_HOOKUP_LEGS } from '../src/keyless-hookups-20261230.ts';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

check('validator clean', m.probeLedgerProblems().length === 0, m.probeLedgerProblems().join('; '));
const c = m.probeLedgerCounts();
check('counts 18+15=33, verdicts 14 OK + 4 FAIL + 15 planned',
  c.dec29 === 18 && c.dec30 === 15 && c.total === 33
  && c.upstreamOkGatewayOwed === 14 && c.upstreamFailGatewayOwed === 4
  && c.plannedNotRun === 15, JSON.stringify(c));
check('parts sum to total both ways',
  c.dec29 + c.dec30 === c.total
  && c.upstreamOkGatewayOwed + c.upstreamFailGatewayOwed + c.plannedNotRun === c.total);
check('no promotion anywhere: promoted/connectionTested/live/star all 0, canExecute false',
  c.promoted === 0 && c.connectionTested === 0 && c.liveClaims === 0
  && c.starRoutingAuthorized === 0 && c.canExecute === false
  && m.PROBE_LEDGER_CAN_EXECUTE === false
  && m.PROBE_LEDGER_PROMOTION.upstreamCanPromote === false);
check('gateway owed for all 33, every leg CONFIGURED_UNTESTED',
  c.gatewayOwed === 33
  && m.PROBE_LEDGER_ENTRIES.every((e) => e.legState === 'CONFIGURED_UNTESTED'
    && e.gateway.startsWith('GATEWAY_OWED')));
check('promotion requires dated gateway probe, preview 401 evidence recorded',
  /gateway probe/.test(m.PROBE_LEDGER_PROMOTION.requires)
  && /401/.test(m.PROBE_LEDGER_PROMOTION.previewEvidence));

const e18 = m.PROBE_LEDGER_ENTRIES.filter((e) => e.cohort === 'DEC29_RESEARCH2928_18');
const e15 = m.PROBE_LEDGER_ENTRIES.filter((e) => e.cohort === 'DEC30_LANEK_KEYLESS_15');
check('ids unique across both cohorts',
  new Set(m.PROBE_LEDGER_ENTRIES.map((e) => e.action)).size === 33);
check('18 fails are exactly trifecta/bis/osv/taiwan',
  e18.filter((e) => e.result.verdict === 'UPSTREAM_FAIL_GATEWAY_OWED')
    .map((e) => e.action).sort().join(',')
    === 'bis.rates,cameras.taiwan,osv.query,trifecta.sentiment');
check('18 all dated 2026-12-29, OK=HTTP200+shape, FAIL never 200, bytes null-not-0 on no-response',
  e18.every((e) => e.result.measuredAt === '2026-12-29' && e.result.shapeObserved
    && e.result.bytes !== 0)
  && e18.filter((e) => e.result.verdict === 'UPSTREAM_OK_GATEWAY_OWED')
    .every((e) => e.result.upstreamStatus === 200 && e.result.bytes > 0)
  && e18.filter((e) => e.result.upstreamStatus === null)
    .every((e) => e.result.bytes === null));
check('18 spot evidence exact (austin 200/297B, bis 503, osv POST timeout, taiwan disconnect)',
  (() => { const g = (a) => e18.find((e) => e.action === a);
    return g('austin.cameras').result.bytes === 297
      && g('bis.rates').result.upstreamStatus === 503
      && g('osv.query').plan.method === 'POST'
      && g('osv.query').result.elapsedSec === 25.66
      && g('cameras.taiwan').result.upstreamStatus === null; })());
check('sub-variant owed pinned (carpathian path, shadowwhisperer malware, bis WS_EER + 5 more)',
  c.subVariantOwed === 8
  && /kind=path/.test(e18.find((e) => e.action === 'carpathian.threats').subVariantOwed)
  && /malware/.test(e18.find((e) => e.action === 'shadowwhisperer.check').subVariantOwed)
  && /WS_EER/.test(e18.find((e) => e.action === 'bis.rates').subVariantOwed));

/* Drift guards against source registries. */
const src2928 = ['src/research2928-cameras.ts', 'src/research2928-markets.ts',
  'src/research2928-security.ts', 'src/research2928-worldcams.ts'].map(read).join('\n');
check('every 18 action exists in research2928 source registries',
  e18.every((e) => src2928.includes(`'${e.action}'`)));
check('15 actions exactly match Lane K KEYLESS_HOOKUP_LEGS (same set, same order)',
  e15.map((e) => e.action).join(',') === KEYLESS_HOOKUP_LEGS.map((l) => l.id).join(','));
check('15 planned not run: all measured fields null, probe plan + pacing present',
  e15.every((e) => e.result.verdict === 'PROBE_PLANNED_NOT_RUN'
    && e.result.measuredAt === null && e.result.upstreamStatus === null
    && e.result.bytes === null && e.plan.boundedRequest && e.plan.pacing));
check('precondition-blocked exactly cdc-socrata + official-rss (allowlist first)',
  e15.filter((e) => e.plan.precondition).map((e) => e.action).join(',')
    === 'cdc-socrata.dataset,official-rss.feed' && c.preconditionBlocked === 2);
check('tight-quota pacing pinned (gdelt 5s, geckoterminal shared pool, celestrak 2h/non-200 stop)',
  /1 request\/5s/.test(e15.find((e) => e.action === 'gdelt.doc').plan.pacing)
  && /shared-pool minute/.test(e15.find((e) => e.action === 'geckoterminal.pools').plan.pacing)
  && /2h/.test(e15.find((e) => e.action === 'celestrak.gp').plan.pacing));

const order = m.probeLedgerPlanOrder();
check('plan order: 4 fail rechecks, 13 ready planned, 2 precondition, 14 gateway-only = 33',
  order.length === 33
  && order.slice(0, 4).every((o) => o.step === 'SINGLE_UPSTREAM_RECHECK_THEN_GATEWAY')
  && order.slice(4, 17).every((o) => o.step === 'DATED_UPSTREAM_PROBE_THEN_GATEWAY')
  && order.slice(17, 19).every((o) => o.step === 'PRECONDITION_FIRST_DO_NOT_PROBE_YET')
  && order.slice(19).every((o) => o.step === 'GATEWAY_PROBE_ONLY_NO_UPSTREAM_REPROBE'),
  JSON.stringify(order.map((o) => o.step)));

/* Transitions: upstream success/failure/429 never promote. */
const planned = e15.find((e) => e.action === 'worldbank.indicator');
const ok = m.applyUpstreamProbe(planned,
  { measuredAt: '2026-12-31', upstreamStatus: 200, elapsedSec: 1.2, bytes: 512, shapeObserved: 'array[2]' });
check('applyUpstreamProbe 200 -> UPSTREAM_OK_GATEWAY_OWED, still unpromoted/CONFIGURED_UNTESTED',
  ok.result.verdict === 'UPSTREAM_OK_GATEWAY_OWED' && ok.promoted === false
  && ok.connectionTested === false && ok.live === false
  && ok.starRoutingAuthorized === false && ok.legState === 'CONFIGURED_UNTESTED'
  && planned.result.verdict === 'PROBE_PLANNED_NOT_RUN'); // pure, input untouched
const limited = m.applyUpstreamProbe(planned,
  { measuredAt: '2026-12-31', upstreamStatus: 429, elapsedSec: 0.4, bytes: null, shapeObserved: 'rate limited' });
check('applyUpstreamProbe 429 -> FAIL + hard-stop next step, no retry/promotion',
  limited.result.verdict === 'UPSTREAM_FAIL_GATEWAY_OWED'
  && /429 hard stop/.test(limited.nextStep) && /no retry/.test(limited.nextStep)
  && limited.promoted === false);
check('applyUpstreamProbe refuses already-measured, precondition-blocked, undated',
  (() => { const throws = (f) => { try { f(); return false; } catch { return true; } };
    return throws(() => m.applyUpstreamProbe(e18[0],
        { measuredAt: '2026-12-31', upstreamStatus: 200, elapsedSec: 1, bytes: 1, shapeObserved: 'x' }))
      && throws(() => m.applyUpstreamProbe(e15.find((e) => e.plan.precondition),
        { measuredAt: '2026-12-31', upstreamStatus: 200, elapsedSec: 1, bytes: 1, shapeObserved: 'x' }))
      && throws(() => m.applyUpstreamProbe(planned,
        { measuredAt: 'soon', upstreamStatus: 200, elapsedSec: 1, bytes: 1, shapeObserved: 'x' })); })());
const recheck = m.planRecheck(e18.find((e) => e.action === 'bis.rates'));
check('planRecheck: attempt 2, planned nulls, prior entry untouched; OK entry refuses',
  recheck.attempt === 2 && recheck.result.verdict === 'PROBE_PLANNED_NOT_RUN'
  && recheck.result.measuredAt === null && recheck.promoted === false
  && (() => { try { m.planRecheck(e18[0]); return false; } catch { return true; } })());

/* Validator catches tampering. */
const tampered = m.PROBE_LEDGER_ENTRIES.map((e, i) =>
  i === 0 ? { ...e, promoted: true, connectionTested: true } : e);
check('validator catches a promoted entry',
  m.probeLedgerProblems(tampered).some((p) => /promoted/.test(p)));
const invented = m.PROBE_LEDGER_ENTRIES.map((e) =>
  e.action === 'gdelt.doc'
    ? { ...e, result: { ...e.result, measuredAt: '2026-12-30', upstreamStatus: 200 } } : e);
check('validator catches invented evidence on a planned entry',
  m.probeLedgerProblems(invented).some((p) => /invented evidence/.test(p)));

console.log(`probe-ledger: ${pass} pass, ${fail} fail; dec29=${c.dec29} (ok=${c.upstreamOkGatewayOwed} fail=${c.upstreamFailGatewayOwed}) dec30planned=${c.plannedNotRun} total=${c.total} promoted=${c.promoted}`);
process.exit(fail ? 1 : 0);

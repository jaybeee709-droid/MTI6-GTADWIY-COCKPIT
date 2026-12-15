// Wave3 lane W3-4 checker (2026-12-15): workforce/Angels/Tribes
// truth depth + F2/F4 shadow security slice. Manasseh and Runtime
// HOLD are FLAG ONLY (parked, never resolved here); workers 0 is
// claimed only from a measured heartbeat census; unmeasured = —.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const read = (p) => readFileSync(p, 'utf8');
const { check, report } = makeChecks('Wave3 W3-4 workforce+security');
const parked = [];
const park = (id, line) => { parked.push(id); console.log(`PARKED ${id}: ${line}`); };

const truth = await loadBundled('src/workforce-truth.ts', 'workforce-truth');
const { workersActiveLine, angelApprovalLine, shadowProceedRule, workforceTruthViolations, WORKFORCE_TRUTH_FLAGS } = truth;

/* Workers 0 honesty: UNKNOWN/unmeasured is never zero. */
check('unmeasured workers = — NOT_CONNECTED, never 0',
  workersActiveLine(null).includes('—') && workersActiveLine(null).includes('NOT_CONNECTED') &&
  !/active 0/.test(workersActiveLine(null)));
check('measured 0 says workers active 0 · NOT_CONNECTED with census wording',
  workersActiveLine(0).includes('workers active 0 · NOT_CONNECTED') && workersActiveLine(0).includes('measured'));
check('measured >0 derives from heartbeat evidence only',
  workersActiveLine(2).includes('workers active 2') && workersActiveLine(2).includes('fresh heartbeat'));
check('invalid count (negative/NaN) falls back to unmeasured, never a claim',
  workersActiveLine(-1).includes('unmeasured') && workersActiveLine(NaN).includes('unmeasured'));

/* Angels: approval is not activity. */
check('angel line: 7 APPROVED, unmeasured status when alert store not connected',
  angelApprovalLine(7, null, null).includes('7 Angels APPROVED') &&
  angelApprovalLine(7, null, null).includes('unmeasured') &&
  angelApprovalLine(7, null, null).includes('Approval is not activity'));
check('angel line: derived ACTIVE/STANDBY only from recorded alerts',
  angelApprovalLine(7, 0, 7).includes('0 ACTIVE, 7 STANDBY') &&
  angelApprovalLine(7, 0, 7).includes('recorded alerts'));
const angelReg = read('packages/knowledge-data/src/angel-registry.ts');
check('angel registry still 7 entries, status derived (angelStatus), not stored',
  (angelReg.match(/approval: 'APPROVED'/g) || []).length >= 7 && angelReg.includes('export function angelStatus'));

/* Tribes / Manasseh flag only — no canonical change in this lane. */
const principal = read('packages/knowledge-data/src/principal-registry.ts');
const canon = [...principal.match(/CANONICAL_TRIBE = \[([^\]]+)\]/)[1].matchAll(/'([A-Z]+)'/g)].map((m) => m[1]);
check('canonical tribe roster still 12 identities (unchanged by this lane)', canon.length === 12, canon.join(','));
const manasseh = WORKFORCE_TRUTH_FLAGS.find((f) => f.id === 'W3-4-MANASSEH-FLAG');
check('Manasseh flag present, PARKED, ruling needed, flag-only wording',
  manasseh?.state === 'PARKED' && manasseh.rulingNeeded && manasseh.line.includes('FLAG ONLY'));
park('W3-4-MANASSEH-FLAG', manasseh.line);

/* Runtime HOLD flag only — behaviour HOLD, labels conflict, no flip. */
const mission = read('src/workforce/mission-engine.ts');
check('mission dispatch still always refuses (Runtime HOLD WF-1A-3)',
  mission.includes('Dispatch refused — Runtime is HOLD (WF-1A-3)'));
const runtimeFlag = WORKFORCE_TRUTH_FLAGS.find((f) => f.id === 'W3-4-RUNTIME-HOLD-FLAG');
check('Runtime flag present, HOLD, ruling needed, no gate flipped wording',
  runtimeFlag?.state === 'HOLD' && runtimeFlag.rulingNeeded && runtimeFlag.line.includes('no gate flipped'));
park('W3-4-RUNTIME-HOLD-FLAG', runtimeFlag.line);
check('runtime-core workersActive = fresh heartbeat only (<=60s), stale NOT_CONNECTED',
  read('src/runtime-core.ts').includes('HEARTBEAT_FRESH_MS = 60_000') &&
  read('src/runtime-core.ts').includes('fresh-heartbeat workers only'));

/* Wiring: hardcoded workers-0 removed from non-screen modules. */
for (const f of ['src/bot-presenter-layer.ts', 'src/living-workspaces.ts']) {
  const src = read(f);
  check(`${f}: routes through workersActiveLine, no hardcoded workers active 0`,
    src.includes('workersActiveLine(measuredWorkersActive)') && !/workers active 0/i.test(src));
}
const presenter = await loadBundled('src/bot-presenter-layer.ts', 'bot-presenter-layer-w34');
const withRoles = presenter.presenterLines('security', 'MANUAL').join(' ');
check('presenter default (unmeasured) never claims workers active 0',
  !/workers active 0/.test(withRoles));
check('presenter measured 0 claims 0 honestly',
  presenter.presenterLines('security', 'MANUAL', 0).join(' ').includes('workers active 0 · NOT_CONNECTED'));

/* F2/F4 shadow security slice: proceed rule + source pins. */
check('shadow ALLOW proceeds, recorded, enforcement OFF',
  shadowProceedRule('ALLOW').proceeds === 'YES' && shadowProceedRule('ALLOW').line.includes('enforcement OFF'));
check('shadow WOULD-DENY: owner-authorization only, never blocks/silently proceeds',
  shadowProceedRule('WOULD-DENY').proceeds === 'OWNER_AUTHORIZATION_ONLY' &&
  shadowProceedRule('WOULD-DENY').line.includes('explicit authorization'));
check('shadow DENY never proceeds (hard refusal class)',
  shadowProceedRule('DENY').proceeds === 'NEVER');
check('F2 permission engine SHADOW / OBSERVE ONLY, financial execution never permitted',
  read('src/permission-engine.ts').includes('SHADOW / OBSERVE ONLY') &&
  read('src/permission-engine.ts').includes('FINANCIAL EXECUTION IS NEVER PERMITTED'));
check('F4 evaluateLedgerWrite shadow + proceed-while-OFF rule in source',
  read('src/work-ledger.ts').includes('evaluateLedgerWrite') &&
  read('src/work-ledger.ts').includes('while enforcement is OFF'));
check('F1 CONTROL_PLANE_AUTH_ENFORCED = false (untouched)',
  read('workers/control-plane.ts').includes('CONTROL_PLANE_AUTH_ENFORCED = false'));
check('truth flags carry F2/F4 SHADOW entries',
  WORKFORCE_TRUTH_FLAGS.filter((f) => f.state === 'SHADOW').length === 2);

/* Fabrication scan: clean lines pass, fabricated lines caught. */
check('fabrication scan: honest lines clean',
  workforceTruthViolations([workersActiveLine(0), angelApprovalLine(7, 0, 7), 'Bots 58/58 presentation presence']).length === 0);
check('fabrication scan: catches 58 live / Angels are active / runtime operational',
  workforceTruthViolations(['58 live bots', 'the Angels are active', 'Runtime is operational']).length === 3);

console.log(`\nwave3-w3-4: ${parked.length} parked (${parked.join(', ')})`);
report();

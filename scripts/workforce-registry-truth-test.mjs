// Workforce / bots registry truth checker (Lane 10, 2026-12-15).
//
// Plain Node, no esbuild/node_modules needed: reads the canonical
// source files and verifies claim-vs-code for the workforce
// registry. Hard checks FAIL (exit 1). Two ruling conflicts are
// reported as PARKED (never silently resolved here):
//   P1 Manasseh/Dan — recorded ruling Dan kept / Manasseh reserved
//      (Constitution v1.2 §22.1 item 19, 2026-12-07) vs commit
//      e557854 "MANASSEH canonical, DAN legacy alias" (2026-12-14).
//      Daniel has NOT confirmed the reversal. This checker changes
//      NO canonicalization; it only pins the current code state and
//      flags the conflict with evidence.
//   P2 Runtime gate — mission dispatch is HOLD in code
//      (attemptDispatch always refuses) while worker-registry /
//      runtime-core claim the gate OPENED 2026-12-14. Label vs
//      behaviour conflict; Daniel ruling needed on which runtime
//      was meant. Workers active stays heartbeat-derived 0/—
//      either way; no live bot activity is fabricated.
//
// Run: node scripts/workforce-registry-truth-test.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');

let pass = 0, fail = 0;
const parked = [];
const check = (name, cond, detail = '') => {
  if (cond) { pass += 1; console.log(`  PASS: ${name}`); }
  else { fail += 1; console.log(`  FAIL: ${name}${detail ? ` — ${detail}` : ''}`); }
};
const park = (id, line) => { parked.push(`${id}: ${line}`); console.log(`  PARKED ${id}: ${line}`); };

/* ---- Angels: 7 approved claim ---- */
const angels = read('packages/knowledge-data/src/angel-registry.ts');
const angelIds = [...angels.matchAll(/id: '(angel-[a-z]+)'/g)].map((m) => m[1]);
const approvedCount = (angels.match(/approval: 'APPROVED'/g) || []).length;
const unknownBook = (angels.match(/sourceBook: 'UNKNOWN'/g) || []).length;
check('ANGEL_REGISTRY has exactly 7 entries, unique ids',
  angelIds.length === 7 && new Set(angelIds).size === 7, angelIds.join(','));
check('all 7 Angels APPROVED + canBeAssigned',
  approvedCount === 7 && (angels.match(/canBeAssigned: true/g) || []).length === 7);
check('SARIEL/SARAQAEL is one entry (alias, never two)',
  angels.includes("alias: 'SARAQAEL'") && !angelIds.includes('angel-saraqael'));
check('3 Angels keep sourceBook UNKNOWN (approval invents no source)', unknownBook === 3);
check('Angel status derived from alerts (ACTIVE only on open work)',
  angels.includes("open.length > 0") && angels.includes("'STANDBY'"));

const principal = read('packages/knowledge-data/src/principal-registry.ts');
check('APPROVED_ANGELS derived from ANGEL_REGISTRY, not hand-typed',
  /APPROVED_ANGELS[^=]*=\s*ANGEL_REGISTRY/.test(principal));
const tribeBlock = principal.match(/CANONICAL_TRIBE = \[([^\]]+)\]/)[1];
const tribeNames = [...tribeBlock.matchAll(/'([A-Z]+)'/g)].map((m) => m[1]);
check('CANONICAL_TRIBE is 12 unique seats', tribeNames.length === 12 && new Set(tribeNames).size === 12,
  tribeNames.join(','));
check('roster total derived 1+12+7 (ROSTER_COUNTS, no hand total)',
  principal.includes('total: 1 + CANONICAL_TRIBE.length + APPROVED_ANGELS.length'));

/* ---- Bots 58/58 claim: presentation presence, not live bots ---- */
const dex = read('src/dex58-immersive.ts');
check('dex58 bots derived per-screen from presenterFor (not copied from total)',
  dex.includes('presenterFor(w.id)') && !/bots: cov\.total/.test(dex));
check('dex58 keeps bots distinct from live partition (never "58 live")',
  dex.includes('BOTS ${c.bots}/${c.total}') && dex.includes('never collapsed into "58 live"'));
const presenter = read('src/bot-presenter-layer.ts');
check('presenter rotation is presentationOnly, execution NOT_CONNECTED',
  presenter.includes('presentationOnly: true') &&
  presenter.includes('Execution stays') && presenter.includes('NOT_CONNECTED for every bot'));
check('presenter lines route workers-active through workforce-truth (unmeasured != 0, W3-4)',
  presenter.includes('workersActiveLine(measuredWorkersActive)') &&
  !presenter.includes('workers active 0'));

/* ---- Assignments: records, NOT_CONNECTED on mobile ---- */
const mobileReg = read('mobile/src/data/registry.ts');
check('mobile assignments NOT_CONNECTED, workers active/recorded — (never 0)',
  mobileReg.includes("assignmentsState: 'NOT_CONNECTED'") &&
  mobileReg.includes("workersActive: '—'") &&
  mobileReg.includes("workersRecorded: '—'") &&
  !mobileReg.includes('workersRecorded: 0'));
const localBrain = read('mobile/src/star/localBrain.ts');
check('mobile STAR never claims workers recorded 0 (unmirrored = —)',
  !localBrain.includes('Workers recorded: 0') && localBrain.includes('Workers recorded: —'));
const assignments = read('src/principal-assignments.ts');
check('web assignments are records, not activity (store key pinned)',
  assignments.includes("ASSIGNMENT_STORE_KEY = 'mti6_principal_assignments_v1'") &&
  assignments.includes('Assignments are records,'));
const securityScreen = read('mobile/src/screens/SecurityScreen.tsx');
check('mobile Angel live status NOT_CONNECTED (no STANDBY asserted unmeasured)',
  securityScreen.includes('status NOT_CONNECTED') &&
  !securityScreen.includes('standby ·'));

/* ---- Workers active: fresh heartbeat only, else 0/— ---- */
const runtimeCore = read('src/runtime-core.ts');
check('runtime-core workersActive counts fresh heartbeat only',
  runtimeCore.includes('HEARTBEAT_FRESH_MS = 60_000') &&
  runtimeCore.includes("state: count > 0 ? 'CONNECTED' : 'NOT_CONNECTED'"));
const starWorkers = read('src/star-command-workers.ts');
check('STAR board ACTIVE requires fresh heartbeat; 0 reads NOT_CONNECTED',
  starWorkers.includes('ASSIGNED_NO_HEARTBEAT') &&
  starWorkers.includes("workersActive === 0 ? ' (NOT_CONNECTED — no heartbeat evidence)'"));
const tribeReg = read('src/tribe-registry.ts');
check('tribe registry liveCount 0 / NOT_CONNECTED (never claims live worker)',
  tribeReg.includes('liveCount: 0') && tribeReg.includes("runtimeState: 'NOT_CONNECTED'"));

/* ---- Runtime behaviour truth: dispatch HOLD ---- */
const mission = read('src/workforce/mission-engine.ts');
check('attemptDispatch always refuses: dispatched:false, Runtime HOLD (WF-1A-3)',
  mission.includes('Dispatch refused — Runtime is HOLD (WF-1A-3)') &&
  !/dispatched: true/.test(mission));

/* ---- No fabricated live bot activity in code surfaces ---- */
const badPhrases = [
  /workersActive:\s*[1-9]/, /liveCount:\s*[1-9]/,
  /58 bots (are )?live/i, /bots are working/i,
  /the 7 Angels are active/i,
];
let fabrication = [];
const walk = (dir) => {
  for (const e of readdirSync(path.join(ROOT, dir))) {
    const rel = `${dir}/${e}`;
    if (statSync(path.join(ROOT, rel)).isDirectory()) walk(rel);
    else if (/\.(ts|tsx)$/.test(e)) {
      const text = read(rel);
      for (const re of badPhrases) if (re.test(text)) fabrication.push(`${rel}: ${re}`);
    }
  }
};
for (const d of ['src', 'mobile/src', 'packages/knowledge-data/src']) walk(d);
check('no fabricated live-activity phrases in src/mobile/packages', fabrication.length === 0,
  fabrication.join('; '));

/* ---- PARKED P1: Manasseh/Dan conflict (flag, never resolve) ---- */
const constitution = read('docs/MTI6-WORKFORCE-CONSTITUTION-V1-2.md');
const manassehDoc = read('docs/MANASSEH-CANONICAL-RULING-2026-12-14.md');
if (constitution.includes('keep Dan') && tribeNames.includes('MANASSEH') && !tribeNames.includes('DAN')) {
  park('P1-MANASSEH-DAN',
    'recorded ruling keep Dan / Manasseh reserved (Constitution v1.2 §22.1 item 19) ' +
    'vs current code MANASSEH seated / DAN alias-only (e557854, docs/MANASSEH-CANONICAL-RULING-2026-12-14.md). ' +
    'Daniel confirmation NOT on record in this lane — canonicalization unchanged here; ruling needed.');
  check('P1 evidence present both sides (constitution + e557854 doc)',
    manassehDoc.includes('MANASSEH') && manassehDoc.includes('Legacy Alias'));
  check('P1 consequence pinned: loadAssignments drops non-canonical ids (tribe-dan rows vanish)',
    assignments.includes('!canonicalIds.has(saved.id)'));
}

/* ---- PARKED P2: Runtime gate label vs behaviour ---- */
const workerReg = read('src/workforce/worker-registry.ts');
if (workerReg.includes("RUNTIME_STATE = 'OPERATIONAL'") && mission.includes('Runtime is HOLD')) {
  park('P2-RUNTIME-GATE',
    'worker-registry/runtime-core claim gate OPEN 2026-12-14 ("Open the runtime gate") ' +
    'while mission-engine dispatch is HOLD and mobile surfaces split HOLD vs OPEN. ' +
    'Behaviour truth: dispatch refused, workers active heartbeat-derived 0/—. Daniel ruling needed.');
}

console.log(`\nworkforce-registry-truth: ${pass}/${pass + fail} passed, ${parked.length} parked`);
for (const p of parked) console.log(`  PARKED ${p}`);
process.exit(fail === 0 ? 0 : 1);

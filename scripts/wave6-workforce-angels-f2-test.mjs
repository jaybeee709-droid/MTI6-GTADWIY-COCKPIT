// Wave6 lane WORKFORCE/ANGELS+F2 EVIDENCE checker (2026-12-15,
// base e2056f6): workforce census depth (malformed inputs fail
// honest, integrity violations surface in the census), Angels
// detector design/record only (approval != activity, malformed
// proposals/alerts refused/counted, never activity), bots
// presentation-only, F2-OPEN-1 evidence depth (mobile +
// package-internal importer pins, legacy-JS channel, path
// normalization; remainder OPEN, Daniel ruling parked),
// GatePass/F4 shadow fail-closed, enforcement OFF,
// Manasseh/Runtime flag only. Execution DISABLED.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { installLocalStorageShim, loadBundled, makeChecks, WORKTREE } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');
const { check, report } = makeChecks('Wave6 workforce-angels-f2');
const parked = [];
const park = (id, line) => { parked.push(id); console.log(`PARKED ${id}: ${line}`); };
const NOW = 1_700_000_000_000;

/* --- Census depth: malformed inputs, violations surface --- */
const C = await loadBundled('src/workforce-census.ts', 'workforce-census-w6');
const cold = C.workforceCensus();
check('census cold unchanged: 7/0/7, bots 58/58, 12 seats, 14 designs 0 connected, clean',
  cold.angelsApproved === 7 && cold.angelsActive === 0 && cold.angelsStandby === 7
  && cold.botsAssigned === 58 && cold.botsTotal === 58 && cold.tribeSeats === 12
  && cold.detectorDesigns === 14 && cold.detectorsConnected === 0
  && cold.census.violations.length === 0 && cold.dispatch === 'HOLD_WF_1A_3'
  && cold.canExecute === false);
const orphanCensus = C.workforceCensus([
  { id: 'o1', state: 'VERIFYING', assignedAngelId: 'angel-invented' },
  null,
  { id: 'a1', state: 'VERIFYING', assignedAngelId: 'angel-michael' },
]);
check('census over orphan+malformed alerts does not read clean; only real alert is ACTIVE',
  orphanCensus.angelsActive === 1
  && orphanCensus.census.violations.some((v) => v.startsWith('oversight:alert-assigned-unknown-angel:o1'))
  && orphanCensus.census.violations.some((v) => v.startsWith('oversight:alert-malformed:1')));
const notArray = C.workforceCensus(null, 1.5);
check('non-array alerts: Angel status unmeasured (null), never 0/STANDBY; invalid worker count echoes null',
  notArray.angelsActive === null && notArray.angelsStandby === null
  && notArray.workersActiveMeasured === null
  && notArray.census.lines.join(' ').includes('live status unmeasured')
  && notArray.census.lines.join(' ').includes('workers active — (unmeasured')
  && notArray.census.violations.some((v) => v.includes('alerts-input-not-an-array')));
check('measured workers 0 still measured 0 (echo matches line)',
  C.workforceCensus([], 0).workersActiveMeasured === 0
  && C.workforceCensus([], 0).census.lines.join(' ').includes('workers active 0 · NOT_CONNECTED'));

/* --- Angels detectors: design/record only, approval != activity --- */
const A = await loadBundled('src/angel-oversight-detectors.ts', 'angel-oversight-w6');
const audit = A.angelOversightAudit([null, { id: '', state: 'DETECTED', assignedAngelId: null },
  { id: 'x', state: 42, assignedAngelId: null },
  { id: 'y', state: 'DETECTED', assignedAngelId: 7 }]);
check('malformed alert entries counted+violated, never crash, never activity',
  audit.alertsMalformed === 4 && audit.alertsRecorded === 4
  && audit.angelsActive === 0 && audit.integrity === 'VIOLATIONS_FOUND'
  && audit.detectorsConnected === 0 && audit.authority === 'NONE'
  && audit.canExecute === false);
check('design record shape pinned: 14 designs, pair per approved Angel, INTACT cold',
  A.angelOversightAudit([]).designs === 14
  && A.angelOversightAudit([]).integrity === 'INTACT'
  && Object.values(A.angelOversightAudit([]).designsPerAngel).every((n) => n === 2));
for (const [name, id, obs] of [
  ['null observation', 'det-michael-evidence-gap', null],
  ['non-string summary', 'det-michael-evidence-gap', { summary: 42, source: 's', evidenceKind: 'LOG_EXCERPT' }],
  ['oversized summary', 'det-michael-evidence-gap', { summary: 'x'.repeat(1001), source: 's', evidenceKind: 'LOG_EXCERPT' }],
  ['oversized source', 'det-michael-evidence-gap', { summary: 's', source: 'x'.repeat(501), evidenceKind: 'LOG_EXCERPT' }],
  ['non-string detector id', 42, { summary: 's', source: 's', evidenceKind: 'LOG_EXCERPT' }],
  ['control-char detector id', 'det\nx', { summary: 's', source: 's', evidenceKind: 'LOG_EXCERPT' }],
]) {
  const r = A.detectorProposalRecord(id, obs);
  check(`proposal refused, writes no alert: ${name}`,
    r.state === 'REFUSED' && r.writesAlert === false && r.authority === 'NONE'
    && r.requiresOwnerConfirmation === true);
}
check('well-formed proposal still PROPOSED_NOT_RECORDED only',
  A.detectorProposalRecord('det-michael-evidence-gap', {
    summary: 'gap observed', source: 'register', evidenceKind: 'LOG_EXCERPT',
  }).state === 'PROPOSED_NOT_RECORDED');

/* --- Truth scan depth --- */
const t = await loadBundled('src/workforce-truth.ts', 'workforce-truth-w6');
check('scan catches bare/adverbial/hyphenated/zero-width evasions',
  ['bots live', 'all bots online', 'Angels are currently monitoring',
    'detectors actively scanning', 'Angels active now', 'STAR dispatching',
    'workforce online', 'runtime enabled', 'missions running',
    'presenters online', 'workers executing', 'bots-are-live',
    'bots\u200b are live', 'bots  are   live',
  ].every((line) => t.workforceTruthViolations([line]).length >= 1));
check('scan still passes honest negated/measured wording + census + flags',
  t.workforceTruthViolations([
    ...cold.census.lines,
    ...t.WORKFORCE_TRUTH_FLAGS.map((f) => f.line),
    'bots 58/58 presenters (presentation only, never live)',
    t.detectorDesignLine(14, 0), t.angelApprovalLine(7, 1, 6),
    t.workersActiveLine(0), t.workersActiveLine(null),
  ]).length === 0);
check('detector connected>designs claim UNVERIFIED + inconsistent, monitoring not asserted',
  t.detectorDesignLine(14, 20).includes('UNVERIFIED')
  && t.detectorDesignLine(14, 20).includes('inconsistent')
  && t.detectorDesignLine(14, 20).includes('monitoring is not asserted'));

/* --- F2-OPEN-1 evidence depth: mobile + package-internal pins --- */
function walk(dir) {
  return readdirSync(path.join(WORKTREE, dir)).flatMap((e) => {
    const rel = `${dir}/${e}`;
    return statSync(path.join(WORKTREE, rel)).isDirectory() ? walk(rel) : [rel];
  });
}
const code = (f) => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
function encyclopediaImports(files) {
  const out = [];
  const re = /(?:import|export)\s+(?:type\s+)?(?:\{([^}]*)\}|\*)\s+from\s+['"]([^'"]*encyclopedia[^'"]*)['"]/g;
  for (const f of files) {
    for (const m of code(f).matchAll(re)) {
      const symbols = m[1] === undefined ? ['*']
        : m[1].split(',').map((x) => x.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]).filter(Boolean);
      out.push({ path: f, module: m[2].split('/').pop(), symbols });
    }
  }
  return out;
}
const key = (i) => `${i.path}|${i.module}|${[...i.symbols].sort().join(',')}`;
const surf = await loadBundled('src/knowledge-bypass-surface.ts', 'kbs6');
const mobileFiles = walk('mobile').filter((f) => /\.(ts|tsx)$/.test(f));
check('mobile encyclopedia importer set+symbols == pin (6, incl mobile STAR)',
  JSON.stringify(encyclopediaImports(mobileFiles).map(key).sort())
    === JSON.stringify(surf.KNOWLEDGE_MOBILE_IMPORTERS.map(key).sort()),
  encyclopediaImports(mobileFiles).map(key).join(' ; '));
const pkgFiles = walk('packages/knowledge-data/src').filter((f) => /\.ts$/.test(f));
check('package-internal encyclopedia importer set+symbols == pin (16)',
  JSON.stringify(encyclopediaImports(pkgFiles).map(key).sort())
    === JSON.stringify(surf.KNOWLEDGE_PACKAGE_INTERNAL_IMPORTERS.map(key).sort()),
  encyclopediaImports(pkgFiles).map(key).join(' ; '));
const otherFiles = [...walk('workers'), ...walk('netlify')]
  .filter((f) => /\.(ts|tsx|js|mjs)$/.test(f));
check('workers/+netlify/ encyclopedia imports == pinned zero',
  encyclopediaImports(otherFiles).length
    === surf.KNOWLEDGE_EVASION_CHANNELS.workersOrNetlifyEncyclopediaImport);
const allFiles = [...walk('src'), ...mobileFiles, ...pkgFiles]
  .filter((f) => /\.(ts|tsx)$/.test(f));
check('default/namespace encyclopedia imports == pinned zero (named-import pin cannot be evaded)',
  allFiles.filter((f) => /import\s+(?:[A-Za-z_$][\w$]*|\*\s+as\s+\w+)\s+from\s+['"][^'"]*encyclopedia/.test(code(f))).length
    === surf.KNOWLEDGE_EVASION_CHANNELS.defaultOrNamespaceEncyclopediaImport);
check('dynamic import()/require() of encyclopedia outside src == pinned zero',
  [...mobileFiles, ...pkgFiles, ...otherFiles]
    .filter((f) => /(?:import|require)\s*\(\s*['"][^'"]*encyclopedia/.test(code(f))).length
    === surf.KNOWLEDGE_EVASION_CHANNELS.dynamicImportOrRequireOutsideSrc);
check('legacy JS side-effect encyclopedia imports == pin (3 specifiers, bridge only)',
  surf.KNOWLEDGE_LEGACY_JS_SIDE_EFFECT_IMPORTS.length === 1
  && surf.KNOWLEDGE_LEGACY_JS_SIDE_EFFECT_IMPORTS[0].specifiers
    .every((s) => read('src/world-engine-bridge.ts').includes(`import '${s}';`))
  && walk('src').filter((f) => /\.tsx?$/.test(f) && f !== 'src/world-engine-bridge.ts')
    .every((f) => !/import\s+['"][^'"]*js\/data\/encyclopedia/.test(code(f))));
const ev = surf.f2Open1Evidence();
check('F2-OPEN-1 still OPEN, enforcement OFF, remainder exactly the two src importers',
  ev.state === 'OPEN' && ev.enforcement === 'OFF'
  && JSON.stringify([...ev.remainder].sort())
    === JSON.stringify(['src/mission-executors.ts', 'src/worker-runtime-core.ts'])
  && ev.mobileImporters === 6 && ev.packageInternalImporters === 16
  && JSON.stringify(ev.mobileStarImporters) === JSON.stringify(['mobile/src/star/localBrain.ts'])
  && ev.gatedCensusQueryExists === false);
check('classify normalizes ./, //, backslash, leading / (pin cannot be evaded by path spelling)',
  surf.classifyKnowledgeImporter('./src/mission-executors.ts') === 'workforce-remainder'
  && surf.classifyKnowledgeImporter('src//worker-runtime-core.ts') === 'workforce-remainder'
  && surf.classifyKnowledgeImporter('src\\workforce\\new-bot.ts') === 'unpinned-workforce'
  && surf.classifyKnowledgeImporter('/src/knowledge-layer.ts') === 'gated-home'
  && surf.classifyKnowledgeImporter(null) === 'unpinned');
park('F2-OPEN-1-REMAINDER',
  'src/mission-executors.ts + src/worker-runtime-core.ts OPEN, plus mobile/src/star/localBrain.ts whole-index read now pinned. Ruling: (A) new gated census query kind + route via gate, (B) rule owner-only surfaces, or (C) leave OPEN pinned. Not closed unilaterally.');

/* --- GatePass fail-closed depth --- */
const b = await loadBundled('src/knowledge-gate-boundary.ts', 'kgb6');
const allow = { verdictId: 'v-allow', verdict: 'ALLOW' };
for (const [name, v, d, verb] of [
  ['padded domain', allow, ' knowledge-systems ', 'READ'],
  ['padded verb', allow, 'k', ' READ'],
  ['padded verdictId', { verdictId: ' v ', verdict: 'ALLOW' }, 'k', 'READ'],
]) {
  let threw = false; try { b.issueGatePass(v, d, verb, NOW); } catch { threw = true; }
  check(`no pass issued for ${name}`, threw);
}
check('flipping-getter verdict snapshotted once at issue (DENY first read issues nothing)',
  (() => {
    let n = 0;
    const evil = { verdictId: 'v-evil' };
    Object.defineProperty(evil, 'verdict', { get: () => (++n === 1 ? 'DENY' : 'ALLOW') });
    let threw = false; try { b.issueGatePass(evil, 'k', 'READ', NOW); } catch { threw = true; }
    return threw && n === 1;
  })());
check('correct pass still single-use; structuredClone/JSON copies refused without burning real pass',
  (() => {
    const p = b.issueGatePass(allow, 'k', 'READ', NOW);
    const cloneRefused = b.requireGatePass(structuredClone(p), 'k', 'READ', NOW) === false;
    const jsonRefused = b.requireGatePass(JSON.parse(JSON.stringify(p)), 'k', 'READ', NOW) === false;
    return cloneRefused && jsonRefused
      && b.requireGatePass(p, 'k', 'READ', NOW) === true
      && b.requireGatePass(p, 'k', 'READ', NOW) === false;
  })());

/* --- F4 shadow fail-closed depth --- */
const ledger = await loadBundled('src/work-ledger.ts', 'wl6');
const base = { actorKind: 'owner', actorId: 'owner', action: 'create', workId: null, scopeId: null, ownerAuthorized: false };
check('well-formed owner create still ALLOW; STAR approve still WOULD-DENY shadow',
  ledger.evaluateLedgerWrite(base).verdict === 'ALLOW'
  && ledger.evaluateLedgerWrite({ ...base, actorKind: 'star', actorId: 'star', action: 'approve' }).verdict === 'WOULD-DENY');
for (const [name, c] of [
  ['blank scopeId claim', { ...base, scopeId: '  ' }],
  ['padded actorId', { ...base, actorId: ' owner ' }],
  ['control-char actorId', { ...base, actorId: 'own\ner' }],
  ['oversized actorId', { ...base, actorId: 'x'.repeat(257) }],
  ['blank workId claim', { ...base, workId: '' }],
  ['padded actorKind', { ...base, actorKind: ' owner' }],
]) {
  const v = ledger.evaluateLedgerWrite(c);
  check(`malformed check WOULD-DENY shadow, never ALLOW/DENY: ${name}`,
    v.verdict === 'WOULD-DENY' && v.shadow === true);
}
check('flipping-getter check snapshotted once (bogus action first read cannot evaluate as owner create)',
  (() => {
    let n = 0;
    const evil = { ...base };
    Object.defineProperty(evil, 'action', { get: () => (++n === 1 ? 'execute-financial' : 'create') });
    const v = ledger.evaluateLedgerWrite(evil);
    return v.verdict === 'WOULD-DENY' && n === 1;
  })());
const V = (over) => ({
  verdict: 'ALLOW', shadow: false, rule: 'r', levelHeld: 'READ_WRITE',
  levelRequired: 'READ_WRITE', scopeMatch: 's', ownerGatedClass: null, ...over,
});
for (const [name, v] of [
  ['unknown levelHeld', V({ levelHeld: 'SUPERUSER' })],
  ['unknown levelRequired', V({ levelRequired: 'ROOT' })],
  ['unknown ownerGatedClass', V({ ownerGatedClass: 'execute-financial', levelHeld: 'OWNER_ONLY' })],
  ['ALLOW owner-gated class without OWNER_ONLY held', V({ ownerGatedClass: 'approve' })],
  ['blank rule', V({ rule: '   ' })],
  ['blank scopeMatch', V({ scopeMatch: '' })],
]) {
  check(`malformed verdict fails closed, never proceeds: ${name}`,
    ledger.shadowProceedDecision(v, true).proceeded === false
    && ledger.shadowProceedDecision(v, true).basis === 'malformed-verdict-fail-closed');
}
check('owner ALLOW on owner-gated action still proceeds; DENY never; WOULD-DENY needs Daniel authorization',
  ledger.shadowProceedDecision(
    ledger.evaluateLedgerWrite({ ...base, action: 'approve', ownerAuthorized: true }), true,
  ).basis === 'allow'
  && ledger.shadowProceedDecision(V({ verdict: 'DENY' }), true).proceeded === false
  && ledger.shadowProceedDecision(V({ verdict: 'WOULD-DENY', shadow: true }), false).proceeded === false
  && ledger.shadowProceedDecision(V({ verdict: 'WOULD-DENY', shadow: true }), true).proceeded === true);

/* --- Flags only: Manasseh/Runtime unchanged, execution disabled --- */
const manasseh = t.WORKFORCE_TRUTH_FLAGS.find((f) => f.id === 'W3-4-MANASSEH-FLAG');
const runtime = t.WORKFORCE_TRUTH_FLAGS.find((f) => f.id === 'W3-4-RUNTIME-HOLD-FLAG');
check('Manasseh PARKED + Runtime HOLD flags intact, flag only, dispatch refuses, canExecute false everywhere',
  manasseh?.state === 'PARKED' && manasseh.line.includes('FLAG ONLY')
  && runtime?.state === 'HOLD' && runtime.line.includes('no gate flipped')
  && read('src/workforce/mission-engine.ts').includes('Dispatch refused — Runtime is HOLD (WF-1A-3)')
  && cold.canExecute === false && audit.canExecute === false);
park('W3-4-MANASSEH-FLAG', manasseh.line);
park('W3-4-RUNTIME-HOLD-FLAG', runtime.line);
check('KNOWN GAP named: CityModePanel hardcodes workersActive 0 (screens slice, untouched)',
  read('src/worlds/CityModePanel.tsx').includes('workersActive: 0'));
park('W4-CITYMODE-HARDCODED-0',
  'src/worlds/CityModePanel.tsx passes workersActive: 0 unmeasured; screens-family slice must pass heartbeat census or null. Not touched here.');
check('no fetch/network in touched workforce/security modules',
  ['src/workforce-census.ts', 'src/workforce-truth.ts', 'src/knowledge-bypass-surface.ts',
    'src/knowledge-gate-boundary.ts',
    'packages/knowledge-data/src/angel-oversight-detectors.ts',
  ].every((f) => !/\bfetch\(|setInterval|spawn\(/.test(read(f))));

console.log(`\nwave6-workforce-angels-f2: ${parked.length} parked (${parked.join(', ')})`);
report();

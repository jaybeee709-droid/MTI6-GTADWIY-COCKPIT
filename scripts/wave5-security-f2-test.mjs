// Wave5 SECURITY-F2 checker: F2-OPEN-1 evidence depth (exact
// importer + symbol pins, sibling-shim pin, zero evasion channels,
// remainder reachability) + GatePass burn-on-presentation proofs +
// F4 shadow malformed fail-closed. Enforcement OFF, shadow only;
// F2-OPEN-1 is reported OPEN, never declared closed. Closing the
// remainder needs Daniel's ruling (see docs/WAVE5-SECURITY-F2-2026-12-15.md).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { installLocalStorageShim, loadBundled, makeChecks, WORKTREE } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');
const { check, report } = makeChecks('Wave5 SECURITY-F2');
const NOW = 1_700_000_000_000;

function walk(dir) {
  return readdirSync(path.join(WORKTREE, dir)).flatMap((e) => {
    const rel = `${dir}/${e}`;
    return statSync(path.join(WORKTREE, rel)).isDirectory() ? walk(rel) : [rel];
  });
}
const srcFiles = walk('src').filter((f) => /\.(ts|tsx)$/.test(f));
// Strip block/line comments so comment examples never count as imports.
const code = (f) => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
// All static import/export-from clauses naming an encyclopedia module.
function encyclopediaImports(f) {
  const out = [];
  const re = /(?:import|export)\s+(?:type\s+)?(?:\{([^}]*)\}|\*)\s+from\s+['"]([^'"]*encyclopedia[^'"]*)['"]/g;
  for (const m of code(f).matchAll(re)) {
    const symbols = m[1] === undefined ? ['*']
      : m[1].split(',').map((x) => x.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]).filter(Boolean);
    out.push({ path: f, spec: m[2], module: m[2].split('/').pop(), symbols });
  }
  return out;
}
const allEnc = srcFiles.flatMap(encyclopediaImports);

/* --- Evidence pin 1: direct importers, exact set + symbols --- */
const surf = await loadBundled('src/knowledge-bypass-surface.ts', 'kbs5');
const liveDirect = allEnc.filter((i) => i.module === 'encyclopedia-data'
  && (!i.spec.includes('packages/') || i.path === 'src/encyclopedia-data.ts'));
const pinDirect = surf.KNOWLEDGE_DIRECT_IMPORTERS;
check('direct encyclopedia-data importer set == pin (15)',
  JSON.stringify(liveDirect.map((i) => i.path).sort()) === JSON.stringify(pinDirect.map((i) => i.path).sort()),
  `live=${liveDirect.map((i) => i.path).join(',')}`);
check('direct importer symbols == pin per file (silent widening fails)',
  pinDirect.every((p) => {
    const live = liveDirect.find((i) => i.path === p.path);
    return live && JSON.stringify([...live.symbols].sort()) === JSON.stringify([...p.symbols].sort());
  }));
check('F2-OPEN-1 honestly OPEN, remainder exactly mission-executors + worker-runtime-core',
  surf.f2Open1State() === 'OPEN'
  && JSON.stringify(surf.f2Open1Evidence().remainder.sort())
    === JSON.stringify(['src/mission-executors.ts', 'src/worker-runtime-core.ts']));

/* --- Evidence pin 2: sibling shims cannot evade the pin --- */
const SHIM_MODULES = ['encyclopedia-core', 'encyclopedia-evidence', 'encyclopedia-evidence-depth', 'encyclopedia-explorer', 'encyclopedia-provenance'];
const liveAdj = allEnc.filter((i) => SHIM_MODULES.includes(i.module)
  && (!i.spec.includes('packages/') || i.path === `src/${i.module}.ts`));
const adjKey = (i) => `${i.path}|${i.module}|${[...i.symbols].sort().join(',')}`;
check('sibling-shim importer set+symbols == adjacent pin',
  JSON.stringify(liveAdj.map(adjKey).sort())
    === JSON.stringify(surf.KNOWLEDGE_ADJACENT_IMPORTERS.map(adjKey).sort()),
  `live=${liveAdj.map(adjKey).join(' ; ')}`);
check('no workforce-pattern path in adjacent pin (shim route is not a workforce bypass today)',
  surf.KNOWLEDGE_ADJACENT_IMPORTERS.every((i) => !surf.isWorkforcePatternPath(i.path)));
check('adjacent pin classifications are shim/owner only, never workforce-remainder by stealth',
  surf.KNOWLEDGE_ADJACENT_IMPORTERS.every((i) => i.classification === 'source-shim' || i.classification === 'owner-surface'));

/* --- Evidence pin 3: evasion channels measured zero --- */
const dynamic = srcFiles.filter((f) => /(?:import|require)\s*\(\s*['"][^'"]*encyclopedia/.test(code(f)));
check('dynamic import()/require() of encyclopedia modules == pinned zero',
  dynamic.length === surf.KNOWLEDGE_EVASION_CHANNELS.dynamicImportOrRequire, dynamic.join(','));
const directPkg = allEnc.filter((i) => i.spec.includes('packages/knowledge-data/src/encyclopedia')
  && !/^src\/encyclopedia-[a-z-]+\.ts$/.test(i.path));
check('direct packages/ encyclopedia import from src (non-shim) == pinned zero',
  directPkg.length === surf.KNOWLEDGE_EVASION_CHANNELS.directPackageEncyclopediaImportFromSrc,
  directPkg.map((i) => i.path).join(','));

/* --- Evidence pin 4: remainder reachability + read shape --- */
for (const r of surf.REMAINDER_REACHABILITY) {
  const base = r.importer.split('/').pop().replace(/\.ts$/, '');
  const live = srcFiles.filter((f) => f !== r.importer
    && new RegExp(`from\\s+['"][^'"]*${base}['"]`).test(code(f))).sort();
  check(`reachability pin exact: ${r.importer}`,
    JSON.stringify(live) === JSON.stringify([...r.reachedFrom].sort()),
    `live=${live.join(',')}`);
  const body = read(r.importer);
  check(`reading executors present in ${r.importer}`,
    r.readingExecutors.every((id) => body.includes(`id: '${id}'`)));
}
check('gated encyclopedia has no census query kind (routing remainder needs new gated kind or ruling)',
  surf.f2Open1Evidence().gatedCensusQueryExists === false
  && !/kind === 'census'|kind === 'audit'/.test(read('src/knowledge-layer.ts')));
check('remainder symbols union pinned (4 symbols, both importers identical)',
  JSON.stringify(surf.f2Open1Evidence().remainderSymbols)
    === JSON.stringify(['CANONICAL_60', 'ENCYCLOPEDIA_COUNTS', 'ENCYCLOPEDIA_FAMILIES', 'ENCYCLOPEDIA_INDEX']));

/* --- GatePass proofs: burn on presentation --- */
const b = await loadBundled('src/knowledge-gate-boundary.ts', 'kgb5');
const allow = { verdictId: 'v-allow', verdict: 'ALLOW' };
const wrongDomain = b.issueGatePass(allow, 'knowledge-systems', 'READ', NOW);
check('wrong-domain presentation refused AND burns the pass (no probing)',
  b.requireGatePass(wrongDomain, 'github', 'READ', NOW) === false
  && b.requireGatePass(wrongDomain, 'knowledge-systems', 'READ', NOW) === false);
const wrongVerb = b.issueGatePass(allow, 'knowledge-systems', 'READ', NOW);
check('wrong-verb presentation burns the pass',
  b.requireGatePass(wrongVerb, 'knowledge-systems', 'WRITE', NOW) === false
  && b.requireGatePass(wrongVerb, 'knowledge-systems', 'READ', NOW) === false);
const early = b.issueGatePass(allow, 'k', 'READ', NOW + 60_000);
check('future-dated presentation burns the pass (cannot wait it out)',
  b.requireGatePass(early, 'k', 'READ', NOW) === false
  && b.requireGatePass(early, 'k', 'READ', NOW + 60_000) === false);
const nanClock = b.issueGatePass(allow, 'k', 'READ', NOW);
check('NaN-clock presentation burns the pass',
  b.requireGatePass(nanClock, 'k', 'READ', NaN) === false
  && b.requireGatePass(nanClock, 'k', 'READ', NOW) === false);
check('correct presentation still passes exactly once',
  (() => { const p = b.issueGatePass(allow, 'k', 'READ', NOW);
    return b.requireGatePass(p, 'k', 'READ', NOW) === true
      && b.requireGatePass(p, 'k', 'READ', NOW) === false; })());
check('Proxy-wrapped and Object.create(pass) presentations refused',
  (() => { const p = b.issueGatePass(allow, 'k', 'READ', NOW);
    return b.requireGatePass(new Proxy(p, {}), 'k', 'READ', NOW) === false
      && b.requireGatePass(Object.create(p), 'k', 'READ', NOW) === false
      && b.requireGatePass(p, 'k', 'READ', NOW) === true; })());
check('withGatePass refusal never runs the adapter; throw still consumes',
  (() => { let ran = 0;
    const bad = b.withGatePass(null, 'k', 'READ', NOW, () => { ran += 1; });
    const p = b.issueGatePass(allow, 'k', 'READ', NOW);
    let threw = false;
    try { b.withGatePass(p, 'k', 'READ', NOW, () => { throw new Error('adapter boom'); }); }
    catch { threw = true; }
    return bad.ok === false && ran === 0 && threw
      && b.requireGatePass(p, 'k', 'READ', NOW) === false; })());
for (const [name, v, d, verb, t] of [
  ['blank verdictId', { verdictId: '  ', verdict: 'ALLOW' }, 'k', 'READ', NOW],
  ['oversized verdictId', { verdictId: 'x'.repeat(129), verdict: 'ALLOW' }, 'k', 'READ', NOW],
  ['control-char domain', allow, 'k\ninjected', 'READ', NOW],
  ['blank verb', allow, 'k', ' ', NOW],
  ['negative clock', allow, 'k', 'READ', -1],
]) {
  let threw = false; try { b.issueGatePass(v, d, verb, t); } catch { threw = true; }
  check(`no pass issued for ${name}`, threw);
}

/* --- F4 shadow: malformed checks/verdicts fail closed --- */
const ledger = await loadBundled('src/work-ledger.ts', 'wl5');
const base = { actorKind: 'owner', actorId: 'owner', action: 'create', workId: null, scopeId: null, ownerAuthorized: false };
check('well-formed owner create still ALLOW (no behavior change on valid path)',
  ledger.evaluateLedgerWrite(base).verdict === 'ALLOW');
for (const [name, c] of [
  ['owner + bogus action', { ...base, action: 'execute-financial' }],
  ['tribe-principal + bogus action', { ...base, actorKind: 'tribe-principal', action: 'grantt' }],
  ['owner + blank actorId', { ...base, actorId: '  ' }],
  ['owner + missing actorId', { ...base, actorId: undefined }],
  ['owner + non-boolean authorization', { ...base, ownerAuthorized: 'yes' }],
  ['owner + numeric scopeId', { ...base, scopeId: 42 }],
  ['null check', null],
]) {
  const v = ledger.evaluateLedgerWrite(c);
  check(`malformed check WOULD-DENY shadow, never ALLOW/DENY: ${name}`,
    v.verdict === 'WOULD-DENY' && v.shadow === true);
}
const V = (verdict, shadow) => ({ verdict, shadow, rule: 'r', levelHeld: 'READ_WRITE', levelRequired: 'READ_WRITE', scopeMatch: 's', ownerGatedClass: null });
check('bare {verdict,shadow} pair is malformed, does not proceed',
  ledger.shadowProceedDecision({ verdict: 'ALLOW', shadow: false }, true).proceeded === false);
check('flipping-getter verdict cannot pass as ALLOW then record otherwise',
  (() => { let n = 0;
    const evil = { ...V('ALLOW', false) };
    Object.defineProperty(evil, 'verdict', { get: () => (++n === 1 ? 'DENY' : 'ALLOW') });
    return ledger.shadowProceedDecision(evil, true).proceeded === false && n === 1; })());
check('valid WOULD-DENY + owner authorization still proceeds (shadow rule unchanged)',
  ledger.shadowProceedDecision(V('WOULD-DENY', true), true).basis === 'would-deny-owner-authorized');
check('enforcement OFF wording; no fetch in touched security modules',
  ['src/knowledge-gate-boundary.ts', 'src/knowledge-bypass-surface.ts'].every((f) => !/\bfetch\(/.test(read(f)))
  && read('src/knowledge-bypass-surface.ts').includes('enforcement OFF'));

console.log('PARKED F2-OPEN-1-REMAINDER: mission-executors.ts + worker-runtime-core.ts OPEN. Ruling needed: (A) new gated census query kind + route both via gate, (B) rule both owner-only surfaces, or (C) leave OPEN pinned. Not closed unilaterally.');
report();

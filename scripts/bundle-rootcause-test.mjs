/* Bot29/30 bundle root-cause guard (Dec 30, 2026).
 * Companion to docs/BUNDLE-ROOTCAUSE-2026-12-30.md. NO config edit:
 * this script only reads vite.config.ts, src/ and (if present) dist/.
 *
 * What it proves:
 *  1. The SCC (circular static chunk) detector works on a synthetic
 *     fixture, then reports the real dist/ chunk cycles.
 *  2. The isEntryReachable memo in vite.config.ts is order-dependent:
 *     a cycle-first traversal memoizes `false` for a module that IS
 *     entry-reachable (reproduced below with the same algorithm).
 *  3. manualChunks has unguarded forced rules (core-registry,
 *     walkthroughs) and hash grouping; the guard covers only the
 *     lazy ROOT module, never its shared dependencies.
 *  4. Real boot weight = entry + its static-import closure (the
 *     modulepreload set in dist/index.html), which bundle-budget's
 *     precache metric under-reports by excluding every world-* chunk.
 *
 * Default mode: report-only for dist findings (exit 0) so the suite
 * stays green while the trim is unshipped; source/config assertions
 * still fail loudly if the analysed code changes under the doc.
 * `--strict`: exit 1 if dist has any circular chunk SCC, if the
 * jsx-runtime provider chunk is a hash group / walkthroughs, or if
 * boot gzip exceeds the precache ceiling (680 KB). The future trim
 * lane must pass --strict after its build. No dist + --strict = 2
 * (UNMEASURED, never a pass).
 *
 * Usage: node scripts/bundle-rootcause-test.mjs [--strict] [--json]
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const strict = process.argv.includes('--strict');
const asJson = process.argv.includes('--json');
let failures = 0;
const check = (name, ok, detail = '') => {
  if (!ok) failures++;
  if (!asJson) console.log(`  ${ok ? 'ok' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  return ok;
};

/* ---- 1. SCC detector (Tarjan) over static chunk imports ---- */
export function staticImports(code) {
  // import{...}from"./x.js" | import"./x.js"  (not import("./x.js"))
  return [...code.matchAll(/import\s*(?:\{[^}]*\}\s*from\s*)?["']\.\/([^"']+\.js)["']/g)]
    .map((m) => m[1]);
}
export function findSccs(graph) {
  const idx = new Map(), low = new Map(), onStack = new Set(), stack = [], sccs = [];
  let counter = 0;
  const strong = (v) => {
    idx.set(v, counter); low.set(v, counter); counter++;
    stack.push(v); onStack.add(v);
    for (const w of graph.get(v) ?? []) {
      if (!graph.has(w)) continue;
      if (!idx.has(w)) { strong(w); low.set(v, Math.min(low.get(v), low.get(w))); }
      else if (onStack.has(w)) low.set(v, Math.min(low.get(v), idx.get(w)));
    }
    if (low.get(v) === idx.get(v)) {
      const scc = [];
      let w;
      do { w = stack.pop(); onStack.delete(w); scc.push(w); } while (w !== v);
      if (scc.length > 1) sccs.push(scc.sort());
    }
  };
  for (const v of graph.keys()) if (!idx.has(v)) strong(v);
  return sccs;
}
if (!asJson) console.log('bundle-rootcause: synthetic fixtures');
{
  const cyclic = new Map([['a.js', ['b.js']], ['b.js', ['a.js']], ['c.js', ['a.js']]]);
  const acyclic = new Map([['a.js', ['b.js']], ['b.js', []], ['c.js', ['a.js', 'b.js']]]);
  check('SCC detector finds a<->b cycle', JSON.stringify(findSccs(cyclic)) === '[["a.js","b.js"]]');
  check('SCC detector: DAG has no SCC', findSccs(acyclic).length === 0);
  check('staticImports ignores dynamic import() and mapDeps strings',
    JSON.stringify(staticImports(
      'import{r as e}from"./x.js";import"./y.js";const f=()=>import("./z.js");const d=["assets/w.js"];'))
      === '["x.js","y.js"]');
}

/* ---- 2. isEntryReachable memo bug, same algorithm as vite.config.ts ---- */
{
  // P is imported by N and by entry; N is imported by P (P<->N cycle);
  // R is imported by P. Truth: P, N, R are ALL entry-reachable.
  // Querying R first walks R->P->N->P(seen=>false), memoizing N=false
  // before P's entry importer is tried. A later query for N (e.g. N is
  // itself a lazy root) returns the memoized false. Order decides.
  const importers = { entry: [], P: ['N', 'entry'], N: ['P'], R: ['P'] };
  const isEntry = (id) => id === 'entry';
  const memo = new Map();
  const isEntryReachable = (id, seen = new Set()) => {
    const m = memo.get(id);
    if (m !== undefined) return m;
    if (seen.has(id)) return false;
    seen.add(id);
    let result = isEntry(id);
    if (!result) {
      for (const importer of importers[id] ?? []) {
        if (isEntryReachable(importer, seen)) { result = true; break; }
      }
    }
    memo.set(id, result);
    return result;
  };
  const rResult = isEntryReachable('R');
  const nResult = isEntryReachable('N'); // served from memo
  check('memo bug reproduced: entry-reachable root reported NOT entry-reachable',
    rResult === true && nResult === false,
    `isEntryReachable(R)=${rResult}, then isEntryReachable(N)=${nResult} (truth: both true)`);
}

/* ---- 3. Config shape the doc analyses (fail if it changes silently) ---- */
const vite = readFileSync(path.join(ROOT, 'vite.config.ts'), 'utf8');
if (!asJson) console.log('bundle-rootcause: vite.config.ts shape (read-only)');
check('hash grouping into 24 groups present', /group-\$\{h % 24\}/.test(vite));
check('core-registry rule has NO isEntryReachable guard',
  /principal-registry[\s\S]{0,120}return 'core-registry'/.test(vite));
check('walkthroughs rule has NO isEntryReachable guard',
  /WalkthroughPanel\$\/\.test\(base\)[\s\S]{0,80}return 'walkthroughs'/.test(vite));
check('guarded rule covers root module only (LAZY_GROUP_ROOTS.has(base))',
  /LAZY_GROUP_ROOTS\.has\(base\)[\s\S]{0,120}isEntryReachable\(id, getModuleInfo\)/.test(vite));
check('experimentalMinChunkSize present (value reported, not asserted)',
  /experimentalMinChunkSize:\s*(\d+)/.test(vite),
  `experimentalMinChunkSize=${vite.match(/experimentalMinChunkSize:\s*(\d+)/)?.[1]}`);
check('vendor-react leaf rule precedes core-registry (trim step 1)',
  /return 'vendor-react'/.test(vite) && vite.indexOf("return 'vendor-react'") < vite.indexOf("return 'core-registry'"));
check('vendor-icons leaf rule precedes core-registry/walkthroughs (trim step 2)',
  /node_modules\/lucide-react\/[\s\S]{0,40}return 'vendor-icons'/.test(vite)
  && vite.indexOf("return 'vendor-icons'") < vite.indexOf("return 'core-registry'")
  && vite.indexOf("return 'vendor-icons'") < vite.indexOf("return 'walkthroughs'"));

/* ---- 4. Real dist: cycles, jsx provider, boot closure ---- */
const distAssets = path.join(ROOT, 'dist', 'assets');
const report = { dist: null };
if (!existsSync(path.join(ROOT, 'dist', 'index.html')) || !existsSync(distAssets)) {
  if (!asJson) console.log('bundle-rootcause: no dist/ — dist findings UNMEASURED (run npm run build)');
  if (strict) { console.error('bundle-rootcause --strict: UNMEASURED, no dist'); process.exit(2); }
} else {
  const files = readdirSync(distAssets).filter((f) => f.endsWith('.js'));
  const graph = new Map(), gzipKb = new Map();
  let jsxProvider = null;
  let lucideProvider = null;
  for (const f of files) {
    const code = readFileSync(path.join(distAssets, f), 'utf8');
    graph.set(f, staticImports(code));
    gzipKb.set(f, gzipSync(code).length / 1024);
    // Chunk that EXPORTS the jsx binding everyone imports as `j`:
    // it defines react/jsx-runtime (CJS interop) rather than importing j.
    if (/Symbol\.for\("react/.test(code) && !/[,{]j as \w+/.test(code.slice(0, 4000))) {
      if (!jsxProvider || gzipKb.get(f) < gzipKb.get(jsxProvider)) jsxProvider = f;
    }
    // Chunk hosting the lucide runtime (Icon className merge):
    // trim step 2 requires this to be world-vendor-icons-*, never
    // a hash group / walkthroughs (aa50353: walkthroughs).
    if (/"lucide"/.test(code)) lucideProvider = f;
  }
  const sccs = findSccs(graph);
  const entry = files.find((f) => /^index-[^/]+\.js$/.test(f));
  const boot = new Set();
  const queue = entry ? [entry] : [];
  while (queue.length) {
    const v = queue.pop();
    if (boot.has(v) || !graph.has(v)) continue;
    boot.add(v);
    queue.push(...graph.get(v));
  }
  const bootGzipKb = [...boot].reduce((s, f) => s + gzipKb.get(f), 0);
  const entryStatic = entry ? graph.get(entry) : [];
  report.dist = {
    entry, chunkCount: files.length, sccs, jsxProvider, lucideProvider,
    entryStaticImports: entryStatic, bootChunks: [...boot].sort(),
    bootGzipKb: Math.round(bootGzipKb * 10) / 10,
  };
  if (!asJson) {
    console.log('bundle-rootcause: dist findings (report-only unless --strict)');
    console.log(`  chunks=${files.length} entry=${entry}`);
    console.log(`  circular chunk SCCs: ${sccs.length}` +
      sccs.map((s) => `\n    cycle: ${s.join(' <-> ')}`).join(''));
    console.log(`  react/jsx-runtime provider chunk: ${jsxProvider ?? 'UNMEASURED'}`);
    console.log(`  lucide runtime provider chunk: ${lucideProvider ?? 'UNMEASURED'}`);
    console.log(`  entry static imports (${entryStatic.length}): ${entryStatic.join(', ')}`);
    console.log(`  boot static closure: ${boot.size} chunks, ${report.dist.bootGzipKb} KB gzip` +
      ' (bundle-budget precache excludes world-*; compare docs/BUNDLE-ROOTCAUSE-2026-12-30.md)');
  }
  if (strict) {
    check('strict: zero circular chunk SCCs', sccs.length === 0, `${sccs.length} SCC(s)`);
    check('strict: jsx provider is not a hash group / walkthroughs chunk',
      !!jsxProvider && !/world-(group-\d+|walkthroughs)-/.test(jsxProvider), jsxProvider ?? 'none');
    check('strict: lucide provider is vendor-icons (trim step 2)',
      !!lucideProvider && /^world-vendor-icons-/.test(lucideProvider), lucideProvider ?? 'none');
    check('strict: boot gzip within precache ceiling 680 KB',
      bootGzipKb <= 680, `${report.dist.bootGzipKb} KB`);
  }
}

if (asJson) console.log(JSON.stringify({ failures, strict, ...report }, null, 2));
else console.log(failures ? `bundle-rootcause: ${failures} FAIL` : 'bundle-rootcause: PASS');
process.exit(failures ? 1 : 0);

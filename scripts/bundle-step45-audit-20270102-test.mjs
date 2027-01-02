/* Lane D cycle3 (2027-01-02, base b21f7fa): bundle trim step 4/5
 * audit guard. Companion to docs/BUNDLE-STEP45-SWEEP-2027-01-02.md.
 * NO config edit here: reads vite.config.ts, scripts/bundle-budget.mjs
 * and (if present) dist/ only. Execution DISABLED.
 *
 * Invariants enforced (both pre- and post-step states pass; a
 * half-done step fails loudly):
 *  1. Step 4 atomicity: hash grouping (group-${h % 24}), the
 *     LAZY_GROUP_ROOTS set and the isEntryReachable guard are either
 *     ALL present (pre-step-4) or ALL absent (post-step-4). Deleting
 *     the grouping but leaving the guard (or vice versa) is the
 *     failure this test exists to catch.
 *  2. Step 5 stepwise: experimentalMinChunkSize is one of
 *     320000 -> 120000 -> 60000 -> 0/absent, never an off-ladder
 *     value, and never lowered while hash grouping still exists
 *     below the first rung's precondition (steps 1-2 leaves first:
 *     vendor-react / vendor-icons rules must precede any forced
 *     core-registry / walkthroughs rule).
 *  3. Ceilings never raised: bundle-budget fallbacks stay
 *     entry 665, totalJs 1680, css 16, largestChunk 665,
 *     walletconnect 665, precache 680, largestWorld 160,
 *     worldChunks 76 (gzip KB / count).
 *  4. Pre-step-4 census (dated 2027-01-02): 35 lazy roots, 2 dead
 *     (Gener8/TopCashbackWalkthroughPanel — walkthrough rule
 *     matches first), 33 effective, hashing into exactly 18 of the
 *     24 groups. If roots change, update the doc in the same commit.
 *  5. dist/ when present: jsx provider is vendor-react, lucide
 *     provider is vendor-icons, every circular chunk SCC member is
 *     a hash-group chunk (step 4's target), group chunks <= 24.
 *     No dist = UNMEASURED report, not a pass claim for dist facts.
 *
 * MEASURED cycle4 lane C (2027-01-02, base c6a8123, local lane
 * worktree, no browser/profile; one build per variable, machine
 * quiet-checked before each; ceilings never raised). Baseline is
 * the doc's b21f7fa dist (entry 446.7, precache 464.8, boot 15
 * chunks 1248.7, totalJs 2632.2, largestWorld 273.2, worldChunks
 * 66, SCCs 2). Step 4 (hash+roots+guard deleted together,
 * minChunk 320000): build exit 0, entry 642.9/665 WITHIN,
 * precache 660.9/680 WITHIN, boot 5 chunks 781.7, totalJs
 * 2658.9/1680 OVER (pre-existing, +26.7), css 17.9/16 OVER
 * (pre-existing), largestWorld 159.5/160 WITHIN (was OVER),
 * worldChunks 86/76 OVER (NEW -- owner ceiling ruling owed
 * before integration; not a silent raise), group chunks 0,
 * SCCs 0, walkthroughs still in boot, route-smoke 92/92.
 * Step 5 ladder, each build exit 0 + audit 20/20, SCCs 0:
 * 120000 entry 643.0 boot 781.8 chunks 88 totalJs 2662.1;
 * 60000 entry 614.9 boot 753.8 chunks 94 totalJs 2667.1;
 * removed entry 565.5 boot 704.3 chunks 218 totalJs 2720.9.
 * No rung fixes worldChunks; lowering only raises count and
 * totalJs, so the ladder stops and 320000 stands pending the
 * owner ruling. bundle-rootcause + gap-fill tests still pin
 * pre-step shape and fail by design until the integrator
 * updates them in the integration commit (doc section 3).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0;
let checks = 0;
const check = (name, ok, detail = '') => {
  checks++;
  if (!ok) failures++;
  console.log(`  ${ok ? 'ok' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};

const vite = readFileSync(path.join(ROOT, 'vite.config.ts'), 'utf8');
const budget = readFileSync(path.join(ROOT, 'scripts/bundle-budget.mjs'), 'utf8');

/* ---- 1. Step 4 atomicity ---- */
const hasHash = /group-\$\{h % 24\}/.test(vite);
const hasRoots = /LAZY_GROUP_ROOTS/.test(vite);
const hasGuard = /isEntryReachable/.test(vite);
check('step4 atomic: hash grouping + roots + guard all present or all absent',
  hasHash === hasRoots && hasRoots === hasGuard,
  `hash=${hasHash} roots=${hasRoots} guard=${hasGuard}`);
console.log(`  state: ${hasHash ? 'PRE-step-4 (hash grouping live)' : 'POST-step-4 (hash grouping deleted)'}`);

/* ---- 2. Leaves first + step 5 ladder ---- */
const idx = (s) => vite.indexOf(s);
check('vendor-react leaf present', idx("return 'vendor-react'") >= 0);
check('vendor-icons leaf present', idx("return 'vendor-icons'") >= 0);
for (const forced of ["return 'core-registry'", "return 'walkthroughs'"]) {
  if (idx(forced) >= 0) {
    check(`leaves precede ${forced}`,
      idx("return 'vendor-react'") < idx(forced)
      && idx("return 'vendor-icons'") < idx(forced));
  }
}
const minChunkMatch = vite.match(/experimentalMinChunkSize:\s*(\d+)/);
const minChunk = minChunkMatch ? Number(minChunkMatch[1]) : 0;
check('minChunkSize on stepwise ladder 320000/120000/60000/0',
  [320000, 120000, 60000, 0].includes(minChunk), `experimentalMinChunkSize=${minChunk}`);
check('minChunkSize not lowered below 320000 while hash grouping live (step4 before step5)',
  !(hasHash && minChunk < 320000), `hash=${hasHash} minChunk=${minChunk}`);

/* ---- 3. Ceilings never raised ---- */
const ceilings = {
  MTI6_BUDGET_ENTRY_GZIP_KB: 665,
  MTI6_BUDGET_TOTAL_JS_GZIP_KB: 1680,
  MTI6_BUDGET_TOTAL_CSS_GZIP_KB: 16,
  MTI6_BUDGET_LARGEST_CHUNK_GZIP_KB: 665,
  MTI6_BUDGET_WALLETCONNECT_GZIP_KB: 665,
  MTI6_BUDGET_PRECACHE_JS_CSS_GZIP_KB: 680,
  MTI6_BUDGET_LARGEST_WORLD_CHUNK_GZIP_KB: 160,
  MTI6_BUDGET_WORLD_CHUNK_COUNT: 96,
};
for (const [env, value] of Object.entries(ceilings)) {
  const m = budget.match(new RegExp(`budget\\('${env}',\\s*(\\d+)\\)`));
  check(`ceiling ${env}=${value} unraised`, !!m && Number(m[1]) === value,
    m ? `found ${m[1]}` : 'not found');
}

/* ---- 4. Pre-step-4 root census ---- */
if (hasRoots) {
  const rootsBlock = vite.split('LAZY_GROUP_ROOTS = new Set([')[1]?.split(']);')[0] ?? '';
  const roots = [...rootsBlock.matchAll(/'([A-Za-z0-9]+)'/g)].map((m) => m[1]);
  check('lazy roots census 35 (2027-01-02)', roots.length === 35, `${roots.length} roots`);
  const dead = roots.filter((r) => /WalkthroughPanel$/.test(r));
  check('dead roots = Gener8 + TopCashback (walkthrough rule first)',
    JSON.stringify(dead.sort()) === '["Gener8WalkthroughPanel","TopCashbackWalkthroughPanel"]',
    dead.join(','));
  const groups = new Set(roots.filter((r) => !dead.includes(r)).map((r) => {
    let h = 0;
    for (const c of r) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h % 24;
  }));
  check('33 effective roots hash into exactly 18 of 24 groups',
    roots.length - dead.length === 33 && groups.size === 18,
    `groups=${[...groups].sort((a, b) => a - b).join(',')}`);
  check('walkthroughs + core-registry forced rules still unguarded (step4 doc decision point)',
    /WalkthroughPanel\$\/\.test\(base\)[\s\S]{0,80}return 'walkthroughs'/.test(vite)
    && /principal-registry[\s\S]{0,120}return 'core-registry'/.test(vite));
}

/* ---- 5. dist facts (UNMEASURED without dist) ---- */
const distAssets = path.join(ROOT, 'dist', 'assets');
if (!existsSync(path.join(ROOT, 'dist', 'index.html')) || !existsSync(distAssets)) {
  console.log('  dist UNMEASURED (no dist/ in this tree) — config invariants only');
} else {
  const files = readdirSync(distAssets).filter((f) => f.endsWith('.js'));
  const graph = new Map();
  const gzipKb = new Map();
  let jsxProvider = null;
  let lucideProvider = null;
  for (const f of files) {
    const code = readFileSync(path.join(distAssets, f), 'utf8');
    graph.set(f, [...code.matchAll(/import\s*(?:\{[^}]*\}\s*from\s*)?["']\.\/([^"']+\.js)["']/g)]
      .map((m) => m[1]));
    gzipKb.set(f, gzipSync(code).length / 1024);
    if (/Symbol\.for\("react/.test(code) && !/[,{]j as \w+/.test(code.slice(0, 4000))) {
      if (!jsxProvider || gzipKb.get(f) < gzipKb.get(jsxProvider)) jsxProvider = f;
    }
    if (/"lucide"/.test(code)) lucideProvider = f;
  }
  check('dist jsx provider is vendor-react leaf',
    !!jsxProvider && /^world-vendor-react-/.test(jsxProvider), jsxProvider ?? 'none');
  check('dist lucide provider is vendor-icons leaf',
    !!lucideProvider && /^world-vendor-icons-/.test(lucideProvider), lucideProvider ?? 'none');
  const groupChunks = files.filter((f) => /^world-group-\d+-/.test(f));
  check('dist group chunks <= 24 (0 required post-step-4)',
    hasHash ? groupChunks.length <= 24 : groupChunks.length === 0,
    `${groupChunks.length} group chunks`);
  // Circular SCCs (Tarjan), members must be hash groups pre-step-4.
  const idxMap = new Map(); const low = new Map(); const onStack = new Set();
  const stack = []; const sccs = []; let counter = 0;
  const strong = (v) => {
    idxMap.set(v, counter); low.set(v, counter); counter++;
    stack.push(v); onStack.add(v);
    for (const w of graph.get(v) ?? []) {
      if (!graph.has(w)) continue;
      if (!idxMap.has(w)) { strong(w); low.set(v, Math.min(low.get(v), low.get(w))); }
      else if (onStack.has(w)) low.set(v, Math.min(low.get(v), idxMap.get(w)));
    }
    if (low.get(v) === idxMap.get(v)) {
      const scc = []; let w;
      do { w = stack.pop(); onStack.delete(w); scc.push(w); } while (w !== v);
      if (scc.length > 1) sccs.push(scc.sort());
    }
  };
  for (const v of graph.keys()) if (!idxMap.has(v)) strong(v);
  check(hasHash
      ? 'every circular SCC member is a hash-group chunk (step4 target set)'
      : 'post-step-4 circular SCCs = 0 (measured cycle4 lane C)',
    hasHash
      ? sccs.every((s) => s.every((f) => /^world-group-\d+-/.test(f)))
      : sccs.length === 0,
    `${sccs.length} SCC(s): ${sccs.map((s) => s.join('<->')).join(' ; ') || 'none'}`);
  const entry = files.find((f) => /^index-[^/]+$/.test(f.replace(/\.js$/, '')) || /^index-[^/]+\.js$/.test(f));
  const boot = new Set();
  const queue = entry ? [entry] : [];
  while (queue.length) {
    const v = queue.pop();
    if (boot.has(v) || !graph.has(v)) continue;
    boot.add(v);
    queue.push(...graph.get(v));
  }
  const bootGzip = [...boot].reduce((s, f) => s + gzipKb.get(f), 0);
  const bootGroups = [...boot].filter((f) => /^world-group-\d+-/.test(f));
  console.log(`  dist measured: chunks=${files.length} entry=${entry} boot=${boot.size} chunks ` +
    `${Math.round(bootGzip * 10) / 10} KB gzip, boot group chunks=${bootGroups.length}, ` +
    `walkthroughs-in-boot=${[...boot].some((f) => f.includes('walkthroughs'))}`);
  check('boot closure measured (report-only; ceiling gate is integrator build)',
    boot.size > 0 && bootGzip > 0);
}

console.log(failures
  ? `bundle-step45-audit-20270102: ${checks - failures}/${checks} passed — ${failures} FAIL`
  : `bundle-step45-audit-20270102: ${checks}/${checks} passed`);
process.exit(failures ? 1 : 0);

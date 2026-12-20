/* Lane 09 (2026-12-15) bundle-size / perf budget report.
 * Measures the BUILT dist/ (raw + gzip) — measured bytes only,
 * no runtime-perf claim (LCP/INP stay UNMEASURED without a
 * browser run). Budgets are regression ceilings set from the
 * 2026-12-15 baseline + headroom (see docs/LANE09-TEST-CI-A11Y);
 * tighten them in the same commit that shrinks the bundle.
 * Override per-run: MTI6_BUDGET_ENTRY_GZIP_KB etc.
 *
 * Wave9 depth: brotli entry size (what modern CDNs actually
 * serve), world-chunk count + largest world chunk, and
 * byte-identical duplicate JS/CSS assets FAIL (the same bytes
 * shipped twice is pure install weight). New metrics are
 * REPORT-ONLY until a measured baseline sets their ceiling via
 * the MTI6_BUDGET_* env override — no invented ceiling.
 * --dist-dir <dir> measures a fixture dist (runner testability).
 *
 * Usage: node scripts/bundle-budget.mjs [--json] [--dist-dir <dir>]
 * Exit: 0 within budget, 1 over budget/duplicates, 2 no dist
 * (UNMEASURED) or usage error.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants as zlibConstants, gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--dist-dir') {
    if (!argv[i + 1]) { console.error('bundle-budget: --dist-dir needs a value'); process.exit(2); }
    i++;
  } else if (argv[i] !== '--json') {
    console.error(`bundle-budget: unknown argument "${argv[i]}"`);
    process.exit(2);
  }
}
const distArg = argv.indexOf('--dist-dir');
const DIST = distArg >= 0 ? path.resolve(ROOT, argv[distArg + 1]) : path.join(ROOT, 'dist');
if (!existsSync(path.join(DIST, 'index.html'))) {
  console.error('bundle-budget: no dist/index.html — UNMEASURED, run npm run build first');
  process.exit(2);
}
const kb = (bytes) => Math.round(bytes / 102.4) / 10;
const budget = (env, fallbackKb) => {
  const v = Number(process.env[env]);
  return Number.isFinite(v) && v > 0 ? v : fallbackKb;
};
/* Baseline 2026-12-15 measured (gzip KB): entry 601, total JS
 * 1527.4, CSS 13.8, largest chunk 601, walletconnect 603.5.
 * Ceilings = baseline + ~10%. See lane doc. */
const BUDGETS = {
  entryGzipKb: budget('MTI6_BUDGET_ENTRY_GZIP_KB', 665),
  totalJsGzipKb: budget('MTI6_BUDGET_TOTAL_JS_GZIP_KB', 1680),
  totalCssGzipKb: budget('MTI6_BUDGET_TOTAL_CSS_GZIP_KB', 16),
  largestChunkGzipKb: budget('MTI6_BUDGET_LARGEST_CHUNK_GZIP_KB', 665),
  walletconnectGzipKb: budget('MTI6_BUDGET_WALLETCONNECT_GZIP_KB', 665),
  /* Wave5: precache JS/CSS = shell install weight (entry + CSS;
   * world chunks + walletconnect are globIgnored out of the SW
   * precache in vite.config.ts, so they must not hide here).
   * HTML/icons also precache but are not JS/CSS — this ceiling
   * names exactly what it measures. */
  /* Measured 624.2 at Wave5 base 9693a2b (old measure, SW
   * counted); Wave6 measure excludes the SW itself: 616.7 at
   * e2056f6+Wave6. Ceiling = measured +~10%. Strictest of
   * Wave6 (680) and Wave9 (685) — do not raise to pass. */
  precacheJsCssGzipKb: budget('MTI6_BUDGET_PRECACHE_JS_CSS_GZIP_KB', 680),
  /* Wave6: lazy world chunks were only bounded in aggregate
   * (totalJs), so one world could balloon while another shrank
   * and no ceiling fired. Largest single lazy chunk + chunk
   * count (a count jump = a split regression / duplicate
   * chunk) are measured separately. Ceilings set from the
   * Wave6 build below + headroom; Wave9 had these report-only
   * (0), so the measured Wave6 ceilings are the strictest and
   * stay enforced. */
  /* Measured 141.8 (star-avatar-images) / 70 chunks at Wave6. */
  largestWorldChunkGzipKb: budget('MTI6_BUDGET_LARGEST_WORLD_CHUNK_GZIP_KB', 160),
  worldChunkCount: budget('MTI6_BUDGET_WORLD_CHUNK_COUNT', 76),
  /* Wave9 report-only (0 = no ceiling until measured baseline). */
  entryBrotliKb: budget('MTI6_BUDGET_ENTRY_BROTLI_KB', 0),
};

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};
const assets = walk(DIST)
  .filter((p) => /\.(js|css)$/.test(p) && !p.endsWith('__smoke-bundle.js'))
  .map((p) => {
    const raw = readFileSync(p);
    return {
      file: path.relative(DIST, p), rawKb: kb(raw.length),
      gzipBytes: gzipSync(raw).length, gzipKb: kb(gzipSync(raw).length),
      brotliKb: kb(brotliCompressSync(raw, {
        params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 5 },
      }).length),
      hash: createHash('sha256').update(raw).digest('hex'),
      rawBytes: raw.length,
    };
  })
  .sort((a, b) => b.gzipKb - a.gzipKb);

const entry = assets.find((a) => /^assets\/index-[^/]+\.js$/.test(a.file));
const sum = (list) => kb(list.reduce((s, a) => s + a.gzipBytes, 0)); // sum exact bytes, round once
const appAssets = assets.filter((a) => a.file.startsWith('assets/'));
const measured = {
  entryGzipKb: entry?.gzipKb ?? null,
  totalJsGzipKb: sum(appAssets.filter((a) => a.file.endsWith('.js'))),
  totalCssGzipKb: sum(assets.filter((a) => a.file.endsWith('.css'))),
  largestChunkGzipKb: appAssets[0]?.gzipKb ?? null,
  /* Lazy standalone SDK, loaded only on CONNECT WALLET tap;
   * counted separately so it never hides inside app totals. */
  walletconnectGzipKb: assets.find((a) => a.file === 'walletconnect-provider.js')?.gzipKb ?? null,
  /* Wave6: sw.js + workbox-*.js are the service worker itself,
   * never precached — counting them inflated shell install
   * weight and hid real entry growth inside their noise. */
  precacheJsCssGzipKb: sum(assets.filter((a) =>
    a.file !== 'walletconnect-provider.js' &&
    a.file !== 'sw.js' && !/^workbox-[^/]+\.js$/.test(a.file) &&
    !/^assets\/world-[^/]+\.js$/.test(a.file))),
  largestWorldChunkGzipKb: appAssets
    .filter((a) => /^assets\/world-[^/]+\.js$/.test(a.file))[0]?.gzipKb ?? null,
  worldChunkCount: appAssets
    .filter((a) => /^assets\/world-[^/]+\.js$/.test(a.file)).length,
  assetCount: assets.length,
  entryBrotliKb: entry?.brotliKb ?? null,
};
/* Byte-identical JS/CSS shipped under two names (>1 KB, so tiny
 * shared stubs do not trip it): pure duplicate install weight. */
const byHash = new Map();
for (const a of assets) {
  if (a.rawBytes <= 1024) continue;
  byHash.set(a.hash, [...(byHash.get(a.hash) ?? []), a.file]);
}
const duplicates = [...byHash.values()].filter((files) => files.length > 1);
measured.duplicateAssetGroups = duplicates.length;
const rows = Object.keys(BUDGETS).map((key) => ({
  key,
  measuredKb: measured[key],
  budgetKb: BUDGETS[key] || null,
  status: !BUDGETS[key] ? 'REPORT-ONLY (no ceiling set)'
    : measured[key] === null ? 'UNMEASURED'
    : measured[key] <= BUDGETS[key] ? 'WITHIN' : 'OVER',
}));
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ measured, rows, duplicates, top: assets.slice(0, 15) }, null, 2));
} else {
  console.log('bundle-budget (gzip KB, measured from dist/):');
  for (const r of rows) {
    console.log(`  ${r.key}: ${r.measuredKb ?? 'UNMEASURED'} / ${r.budgetKb ?? '—'} ${r.status}`);
  }
  console.log(`  assets: ${measured.assetCount} js/css files ` +
    `(${measured.worldChunkCount} world chunks, largest world ` +
    `${measured.largestWorldChunkGzipKb ?? 'UNMEASURED'} KB gz); largest 10:`);
  for (const files of duplicates) {
    console.log(`  DUPLICATE byte-identical assets: ${files.join(' = ')}`);
  }
  for (const a of assets.slice(0, 10)) console.log(`    ${a.gzipKb} KB gz (${a.rawKb} raw) ${a.file}`);
}
process.exit(rows.some((r) => r.status === 'OVER' || r.status === 'UNMEASURED') || duplicates.length ? 1 : 0);

/* Lane 09 (2026-12-15) bundle-size / perf budget report.
 * Measures the BUILT dist/ (raw + gzip) — measured bytes only,
 * no runtime-perf claim (LCP/INP stay UNMEASURED without a
 * browser run). Budgets are regression ceilings set from the
 * 2026-12-15 baseline + headroom (see docs/LANE09-TEST-CI-A11Y);
 * tighten them in the same commit that shrinks the bundle.
 * Override per-run: MTI6_BUDGET_ENTRY_GZIP_KB etc.
 *
 * Usage: node scripts/bundle-budget.mjs [--json]
 * Exit: 0 within budget, 1 over budget, 2 no dist (UNMEASURED).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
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
  /* Measured 624.2 at Wave5 base 9693a2b; ceiling = +~10%. */
  precacheJsCssGzipKb: budget('MTI6_BUDGET_PRECACHE_JS_CSS_GZIP_KB', 685),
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
    return { file: path.relative(DIST, p), rawKb: kb(raw.length), gzipKb: kb(gzipSync(raw).length) };
  })
  .sort((a, b) => b.gzipKb - a.gzipKb);

const entry = assets.find((a) => /^assets\/index-[^/]+\.js$/.test(a.file));
const sum = (list) => Math.round(list.reduce((s, a) => s + a.gzipKb, 0) * 10) / 10;
const appAssets = assets.filter((a) => a.file.startsWith('assets/'));
const measured = {
  entryGzipKb: entry?.gzipKb ?? null,
  totalJsGzipKb: sum(appAssets.filter((a) => a.file.endsWith('.js'))),
  totalCssGzipKb: sum(assets.filter((a) => a.file.endsWith('.css'))),
  largestChunkGzipKb: appAssets[0]?.gzipKb ?? null,
  /* Lazy standalone SDK, loaded only on CONNECT WALLET tap;
   * counted separately so it never hides inside app totals. */
  walletconnectGzipKb: assets.find((a) => a.file === 'walletconnect-provider.js')?.gzipKb ?? null,
  precacheJsCssGzipKb: sum(assets.filter((a) =>
    a.file !== 'walletconnect-provider.js' &&
    !/^assets\/world-[^/]+\.js$/.test(a.file))),
  assetCount: assets.length,
};
const rows = Object.keys(BUDGETS).map((key) => ({
  key,
  measuredKb: measured[key],
  budgetKb: BUDGETS[key] || null,
  status: measured[key] === null ? 'UNMEASURED'
    : !BUDGETS[key] ? 'REPORT-ONLY (no ceiling set)'
    : measured[key] <= BUDGETS[key] ? 'WITHIN' : 'OVER',
}));
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ measured, rows, top: assets.slice(0, 15) }, null, 2));
} else {
  console.log('bundle-budget (gzip KB, measured from dist/):');
  for (const r of rows) {
    console.log(`  ${r.key}: ${r.measuredKb ?? 'UNMEASURED'} / ${r.budgetKb ?? '—'} ${r.status}`);
  }
  console.log(`  assets: ${measured.assetCount} js/css files; largest 10:`);
  for (const a of assets.slice(0, 10)) console.log(`    ${a.gzipKb} KB gz (${a.rawKb} raw) ${a.file}`);
}
process.exit(rows.some((r) => r.status === 'OVER' || r.status === 'UNMEASURED') ? 1 : 0);

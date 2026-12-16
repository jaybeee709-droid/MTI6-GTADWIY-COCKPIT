// Shared harness helper for the Workforce (Workstream D) tests.
//
// Pattern follows scripts/f3-audit-chain-test.mjs: esbuild bundles
// the src/ modules into a temp dir (writes nothing into the repo),
// an in-memory localStorage shim stands in for the browser store,
// and each harness reports PASS/FAIL counts with exit code 0 only
// when every check passed.
//
// Run from the worktree root:  node scripts/workforce-*-test.mjs

import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const WORKTREE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ESBUILD = path.join(WORKTREE, 'node_modules', '.bin', 'esbuild');

const TMP = mkdtempSync(path.join(tmpdir(), 'workforce-test-'));

/** Install the in-memory localStorage shim (must run before any
 *  bundled module that touches localStorage is imported). Also
 *  shims `window` as globalThis: the legacy js/ data files the
 *  Knowledge Layer imports (world-engine, encyclopedia batches)
 *  execute `(function (global) {...})(window)` at load, as they
 *  do in the browser. */
export function installLocalStorageShim() {
  if (typeof globalThis.window === 'undefined') globalThis.window = globalThis;
  const store = new Map();
  const shim = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
    get length() { return store.size; },
    key: (i) => [...store.keys()][i] ?? null,
  };
  globalThis.localStorage = shim;
  return store;
}

/** Bundle one src entry to a temp .mjs file and return its path.
 * expo-sqlite / expo-secure-store / expo-crypto /
 * react-native-mmkv are native modules: externalize
 * them so Node bundles load and the Lane B adapter's guarded
 * require falls back honestly (session-only / secrets refused),
 * exactly as on web export. On-device they resolve via Metro. */
export function bundle(entry, name) {
  const out = path.join(TMP, `${name}.mjs`);
  execFileSync(
    ESBUILD,
    [
      path.join(WORKTREE, entry),
      '--bundle',
      '--format=esm',
      '--platform=node',
      '--external:expo-sqlite',
      '--external:expo-secure-store',
      '--external:expo-crypto',
      '--external:react-native-mmkv',
      '--external:react-native-nitro-modules',
      `--outfile=${out}`,
    ],
    { stdio: 'pipe' },
  );
  return out;
}

/** Bundle + dynamically import one src entry. */
export async function loadBundled(entry, name) {
  const out = bundle(entry, name);
  return import(pathToFileURL(out).href);
}

/** Check collector. */
export function makeChecks(suite) {
  const results = [];
  const check = (name, cond, detail = '') => {
    results.push({ name, pass: !!cond, detail: cond ? '' : detail });
    if (!cond) console.log(`  FAIL: ${name}${detail ? ` — ${detail}` : ''}`);
    else console.log(`  PASS: ${name}`);
  };
  const report = () => {
    const passed = results.filter((r) => r.pass).length;
    const failed = results.filter((r) => !r.pass);
    /* Wave9: zero checks ran = UNMEASURED, never a pass. A suite
     * whose checks were all deleted/early-returned used to print
     * "0/0 passed" and exit 0. */
    if (results.length === 0) {
      console.log(`\n${suite}: 0/0 passed — 1 FAILED (no checks ran; UNMEASURED, not passed)`);
      process.exitCode = 1;
      return false;
    }
    console.log(`\n${suite}: ${passed}/${results.length} passed${failed.length > 0 ? ` — ${failed.length} FAILED` : ''}`);
    /* Exit-code masking fix (DEX Slice C, 2026-12-13): suites
     * that end with a bare `report();` used to exit 0 even when
     * checks failed, so `node test.mjs && next-step` chains
     * flowed past a red suite. report() now records the verdict
     * in process.exitCode itself; finish(report()) still exits
     * explicitly with the same verdict. */
    process.exitCode = failed.length === 0 ? 0 : 1;
    return failed.length === 0;
  };
  return { check, report, results };
}

/** Exit with 0 only when every check passed. Accepts the
 *  boolean from report(), or report itself (`finish(report)`)
 *  — a bare function is truthy, so the uncalled form used to
 *  mask every failure as exit 0; it is now invoked. */
export function finish(ok) {
  const verdict = typeof ok === 'function' ? ok() : ok;
  process.exit(verdict ? 0 : 1);
}

/** A fresh ports set (stub ledger + shadow permission + in-memory
 *  audit) for one harness. The caller passes the bundled ports
 *  module. */
export function freshPorts(ports) {
  const ledger = ports.createInMemoryWorkLedgerPort();
  const audit = ports.createInMemoryAuditPort();
  const permission = ports.createShadowPermissionPort();
  return { ledger, audit, permission };
}

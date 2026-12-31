/* Lane C hookup methods tests (2026-12-30). No network. */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

let fetches = 0;
globalThis.fetch = () => { fetches++; throw new Error('TRIPWIRE'); };
const { check, report } = makeChecks('hookup-methods-c');
const worktree = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let m;
if (existsSync(path.join(worktree, 'node_modules', '.bin', 'esbuild'))) {
  m = await loadBundled('src/hookup-methods-c.ts', 'hookup-methods-c');
} else {
  m = await import(pathToFileURL(
    path.join(worktree, 'src/hookup-methods-c.ts')).href);
}

check('validator clean', m.hookupMethodsCProblems().length === 0,
  m.hookupMethodsCProblems().join(';'));
const c = m.hookupMethodsCCounts();
check('4 methods: 2 seam / 1 key-stored-unmeasured / 1 wired',
  c.methods === 4 && c.seamParserBuilt === 2
  && c.keyStoredUnmeasured === 1 && c.wiredEvidenced === 1,
  JSON.stringify(c));
check('execution disabled', c.execution === 'DISABLED');
const byId = Object.fromEntries(m.HOOKUP_METHODS_C.map((r) => [r.id, r]));
check('3d-tiles honest unmeasured, dated not live',
  byId['3d-tiles'].state === 'KEY_STORED_UNMEASURED'
  && /never live/.test(byId['3d-tiles'].truthRule));
check('gtfs predicted never positions',
  /never painted as live vehicle positions/.test(byId['gtfs-realtime'].truthRule));
check('hls live only while playing, no scrape',
  /only while actually playing/.test(byId['hls'].truthRule)
  && /never scrape/.test(byId['hls'].truthRule));
check('every fallback ends honest',
  m.HOOKUP_METHODS_C.every((r) =>
    /NO_DATA|NOT_CONNECTED|link-out/.test(r.fallback.join(' '))));
check('no network used', fetches === 0);
finish(report);

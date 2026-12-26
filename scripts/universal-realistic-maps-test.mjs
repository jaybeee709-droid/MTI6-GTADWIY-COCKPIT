/* Universal Realistic Maps (owner Dec 26): one engine, four
 * windows, Earnings enlarged, shared toggles, truth states. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { makeChecks, loadBundled, WORKTREE } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('Universal realistic maps');
const m = await loadBundled('src/universal-realistic-maps.ts', 'universal-realistic-maps');
const { MAP_SURFACES, SHARED_EDGE_TOGGLES, classifyFeedTruth, canPinCryptoActivity,
  sanitizeUniversalMapPrefs, EXECUTION } = m;
check('4 surfaces, one shared engine', MAP_SURFACES.length === 4 &&
  MAP_SURFACES.every((s) => s.engine === 'MTI6 WORLD ENGINE') &&
  MAP_SURFACES.map((s) => s.id).join(',') === 'world-map,world-globe,crypto-world,earnings-world');
check('Earnings enlarged nearly full-screen', MAP_SURFACES[3].size.includes('ENLARGED') &&
  MAP_SURFACES[3].renderer.includes('88dvh'));
check('7 shared toggles in owner order', SHARED_EDGE_TOGGLES.map((t) => t.label).join('|') ===
  'VIEW|LAYERS|REALTIME|DATA|MODE|SETTINGS|EXPAND'.replace('REALTIME', 'LIVE'));
check('truth: unknown age never LIVE, interpolation ESTIMATED',
  classifyFeedTruth({ connected: true, ageMs: null }) === 'STALE' &&
  classifyFeedTruth({ connected: true, ageMs: 1000 }) === 'LIVE' &&
  classifyFeedTruth({ connected: true, ageMs: 1000, interpolated: true }) === 'ESTIMATED' &&
  classifyFeedTruth({ connected: false }) === 'NOT_CONNECTED' &&
  classifyFeedTruth({ connected: true, error: true }) === 'ERROR' &&
  classifyFeedTruth({ connected: true, delayed: true, ageMs: 1 }) === 'DELAYED');
check('crypto pin needs geographic evidence', !canPinCryptoActivity({ lat: 1, lon: 2 }) &&
  canPinCryptoActivity({ lat: 1, lon: 2, source: 'recorded HQ' }));
check('prefs sanitize, execution disabled', sanitizeUniversalMapPrefs({ expanded: 'yes', toggle: 'nope' }).expanded === false &&
  sanitizeUniversalMapPrefs({ toggle: 'view' }).toggle === 'view' && EXECUTION === 'DISABLED');
const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');
check('Earnings map 88dvh slice, dominant before immersive shell',
  read('src/worlds/EarningsWorldMap.tsx').includes('min(88dvh,980px)') &&
  read('src/worlds/EarningsWorld.tsx').indexOf('EarningsWorldMap') <
  read('src/worlds/EarningsWorld.tsx').indexOf('<EarningsImmersiveShell'));
check('shared bar wired Earnings + Crypto', read('src/worlds/EarningsWorld.tsx').includes('UniversalMapEdgeBar') &&
  read('src/worlds/CryptoWorld-core.tsx').includes('UniversalMapEdgeBar surface="crypto-world"'));
report();

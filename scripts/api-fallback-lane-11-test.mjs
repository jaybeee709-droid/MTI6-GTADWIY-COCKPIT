// API fallback lane 11 (Cesium) gate. Bundles the self-contained
// lane with esbuild into TMPDIR and asserts the fallback rules:
// ULTRA-tap + preview-only photoreal, nearLimit80 step-down, 429
// hard-stop/distinct-provider-once, dated-never-live, ion/Google
// never cached offline, 2D built-in geography NO_DATA floor.
// No fetch, no token, no quota spent.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = process.env.TMPDIR || os.tmpdir();
mkdirSync(TMP, { recursive: true });
const out = path.join(TMP, 'api-fallback-lane-11.bundle.mjs');
const esbuild =
  process.env.ESBUILD ||
  [path.join(ROOT, 'node_modules/.bin/esbuild'), 'esbuild'].find(
    (p) => p === 'esbuild' || existsSync(p),
  );
execFileSync(
  esbuild,
  [
    path.join(ROOT, 'src/api-fallback-lanes/lane-11-cesium.ts'),
    '--bundle',
    '--format=esm',
    '--platform=node',
    `--outfile=${out}`,
  ],
  { stdio: 'inherit' },
);
const { API_FALLBACK_LANE: L, pickNextLeg, laneProblems } = await import(
  pathToFileURL(out).href
);

let pass = 0,
  fail = 0;
const check = (name, ok) => {
  ok ? pass++ : fail++;
  console.log(`${ok ? 'ok' : 'FAIL'} ${name}`);
};
const ids = L.legs.map((l) => l.id);

check('lane identity 11/cesium', L.lane === 11 && L.id === 'cesium');
check('primary is Google photoreal leg', L.primary === ids[0] && L.primary === 'cesium-ion-google-photoreal');
check(
  'chain order photoreal>terrain+buildings>esri>gibs>osm>cache>2d',
  JSON.stringify(ids.filter((id) => L.legs.find((l) => l.id === id).selectable)) ===
    JSON.stringify([
      'cesium-ion-google-photoreal',
      'cesium-terrain-osm-buildings',
      'esri-dated-aerial',
      'nasa-gibs-blue-marble',
      'osm-tiles',
      'free-tile-cache',
      '2d-built-in-geography',
    ]),
);
check('execution DISABLED, liveClaim false', L.execution === 'DISABLED' && L.liveClaim === false);
check('nearLimit80 = 0.8 step down', L.nearLimit80 === 0.8 && L.nearLimitAction.includes('SWITCH_DOWN'));
check(
  'on429 hard stop distinct once',
  L.on429 === 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE',
);
check('laneProblems clean', laneProblems().length === 0);
check(
  'every leg dated-never-live or NO_DATA, no live claim',
  L.legs.every((l) => l.liveClaim === false && (l.freshness === 'DATED_NEVER_LIVE' || l.kind === 'NO_DATA')),
);
check(
  'ion legs KEY_STORED preview-only never-cache-offline',
  L.legs
    .filter((l) => l.provider === 'cesium-ion')
    .every(
      (l) =>
        l.keyState === 'KEY_STORED' &&
        l.previewOnly === true &&
        l.cachePolicy === 'NEVER_CACHE_OFFLINE' &&
        l.state.includes('NOT_CONNECTED'),
    ),
);
check(
  'cache leg free-layers only, unmeasured',
  L.legs.find((l) => l.kind === 'CACHE').cachePolicy ===
    'FREE_LAYERS_ONLY_WHERE_LICENCE_ALLOWS',
);
check(
  'bing candidate + gibs catalog not selectable',
  L.legs
    .filter((l) => ['CANDIDATE_NOT_CONNECTED', 'EXISTING_LEG_NOT_CHAINED'].includes(l.kind))
    .every((l) => l.selectable === false),
);

// Picker: safe defaults never start photoreal.
check('bare pick = free Esri, not photoreal', pickNextLeg().id === 'esri-dated-aerial');
check(
  'ULTRA tap + preview + quota ok = photoreal',
  pickNextLeg({ ultraTap: true, previewOrigin: true, quotaRatio: 0.1 }).id === L.primary,
);
check(
  'ULTRA tap without preview origin = free (token preview-only)',
  pickNextLeg({ ultraTap: true, previewOrigin: false }).id === 'esri-dated-aerial',
);
check(
  'preview without ULTRA tap = free (tap only)',
  pickNextLeg({ ultraTap: false, previewOrigin: true }).id === 'esri-dated-aerial',
);
check(
  'nearLimit80: quota 0.8 switches down to free',
  pickNextLeg({ ultraTap: true, previewOrigin: true, quotaRatio: 0.8 }).id ===
    'esri-dated-aerial',
);
check(
  'quota 0.79 still photoreal on tap',
  pickNextLeg({ ultraTap: true, previewOrigin: true, quotaRatio: 0.79 }).id === L.primary,
);
check(
  'photoreal fails (non-429) -> terrain+OSM buildings step-down',
  pickNextLeg({
    afterLegId: L.primary,
    failedStatus: 403,
    ultraTap: true,
    previewOrigin: true,
  }).id === 'cesium-terrain-osm-buildings',
);
check(
  'ion 429 skips same-provider terrain leg -> Esri distinct',
  pickNextLeg({
    afterLegId: L.primary,
    failedStatus: 429,
    ultraTap: true,
    previewOrigin: true,
  }).id === 'esri-dated-aerial',
);
check(
  'second 429 switch -> 2D floor (once only)',
  pickNextLeg({
    afterLegId: 'esri-dated-aerial',
    failedStatus: 429,
    distinctSwitchesUsed: 1,
  }).id === '2d-built-in-geography',
);
check(
  'free chain steps Esri->GIBS->OSM->2D',
  pickNextLeg({ afterLegId: 'esri-dated-aerial' }).id === 'nasa-gibs-blue-marble' &&
    pickNextLeg({ afterLegId: 'nasa-gibs-blue-marble' }).id === 'osm-tiles' &&
    pickNextLeg({ afterLegId: 'osm-tiles' }).id === '2d-built-in-geography',
);
check(
  'offline without measured cache -> 2D NO_DATA floor',
  pickNextLeg({ online: false, ultraTap: true, previewOrigin: true }).id ===
    '2d-built-in-geography',
);
check(
  'offline with measured free cache -> cache leg',
  pickNextLeg({ online: false, cacheAvailable: true }).id === 'free-tile-cache',
);
check(
  'no WebGL -> 2D floor even on ULTRA tap',
  pickNextLeg({ webgl: false, ultraTap: true, previewOrigin: true }).id ===
    '2d-built-in-geography',
);
check(
  'floor is NO_DATA 3D',
  L.legs.at(-1).kind === 'NO_DATA' && L.legs.at(-1).state === 'NO_DATA_3D',
);
// laneProblems catches tampering.
const tampered = JSON.parse(JSON.stringify(L));
tampered.legs[0].cachePolicy = 'FREE_LAYERS_ONLY_WHERE_LICENCE_ALLOWS';
tampered.liveClaim = true;
check(
  'laneProblems flags ion-cacheable + live claim',
  laneProblems(tampered).some((p) => p.startsWith('ion-cacheable')) &&
    laneProblems(tampered).includes('live-claim'),
);

console.log(`api-fallback-lane-11 ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);

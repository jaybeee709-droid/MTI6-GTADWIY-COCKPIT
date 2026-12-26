// API fallback lane 9/20 (Geoapify geocode) harness.
// Bundles src/api-fallback-lanes/lane-09-geoapify.ts with esbuild into
// TMPDIR and asserts the lane contract. No network, no keys, no quota:
// the lane descriptor is pure data and pickNextLeg/laneProblems are pure.
//
// Run: TMPDIR=~/workspace/mti6/tmp-api-fallback-lane09 \
//        node scripts/api-fallback-lane-09-test.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'api-fallback-lane09-'));
const bundle = join(outDir, 'lane-09-geoapify.mjs');

const esbuildArgs = [
  join(root, 'src/api-fallback-lanes/lane-09-geoapify.ts'),
  '--bundle',
  '--format=esm',
  '--platform=node',
  `--outfile=${bundle}`,
];
if (process.env.ESBUILD_BIN) {
  execFileSync(process.env.ESBUILD_BIN, esbuildArgs, { stdio: 'inherit' });
} else {
  execFileSync('npx', ['--yes', 'esbuild', ...esbuildArgs], { stdio: 'inherit' });
}

const { API_FALLBACK_LANE, pickNextLeg, isNearLimit80, laneProblems } =
  await import(pathToFileURL(bundle).href);

let passed = 0, failed = 0;
const check = (name, cond) => {
  if (cond) { passed++; console.log('PASS', name); }
  else { failed++; console.log('FAIL', name); }
};

const lane = API_FALLBACK_LANE;

// Identity + safety posture
check('lane is 9', lane.lane === 9);
check("id is 'geoapify'", lane.id === 'geoapify');
check('family geo / capability geocode', lane.family === 'geo' && lane.capability === 'geocode');
check('execution DISABLED', lane.execution === 'DISABLED');
check('liveClaim false', lane.liveClaim === false);

// Chain order and leg states
check(
  'leg order geoapify -> mapbox -> nominatim -> no-data',
  lane.legs.map((l) => l.id).join(',') ===
    'geoapify,mapbox-temporary-geocode,osm-nominatim,no-data',
);
check('primary is legs[0] geoapify', lane.primary === lane.legs[0] && lane.primary.id === 'geoapify');
check('primary RECORDED_LIVE (dated, not live claim)', lane.primary.state === 'RECORDED_LIVE');
check('primary action geo.geocode + env name only',
  lane.primary.action === 'geo.geocode' && lane.primary.keyEnvName === 'MTI6_GEOAPIFY_KEY');

const mapbox = lane.legs[1];
check('mapbox KEY_STORED (stored != connected)', mapbox.state === 'KEY_STORED');
check('mapbox temporary geocode only', mapbox.action === 'mapbox.geocodeTemporary' && mapbox.temporaryOnly === true);
check('mapbox env name only', mapbox.keyEnvName === 'MTI6_MAPBOX_PUBLIC_TOKEN');

const nominatim = lane.legs[2];
check('nominatim keyless, no env name', nominatim.keyless === true && nominatim.keyEnvName === null);
check('nominatim contact-config gated', nominatim.contactConfigGated === true);
check('nominatim capped 1 req/s', nominatim.maxRequestsPerSecond === 1);

const terminal = lane.legs[3];
check('terminal NO_DATA leg', terminal.role === 'terminal' && terminal.state === 'NO_DATA' && terminal.action === null);

// LocationIQ must not be a leg anywhere
check('no LocationIQ leg', !lane.legs.some((l) => /locationiq/i.test(l.id) || /locationiq/i.test(l.provider)));

// Near-limit + 429 policy
check('nearLimit80 threshold 80 switch', lane.nearLimit80.thresholdPercent === 80 && lane.nearLimit80.action === 'SWITCH_TO_NEXT_LEG');
check('isNearLimit80 at 80%', isNearLimit80(80, 100) === true);
check('isNearLimit80 below 80%', isNearLimit80(79, 100) === false);
check('isNearLimit80 unknown limit is not near', isNearLimit80(10, 0) === false);
check('on429 HARD_STOP provider scope', lane.on429.action === 'HARD_STOP' && lane.on429.scope === 'PROVIDER');
check('on429 no retry / no key rotation', lane.on429.retrySameProvider === false && lane.on429.rotateKeys === false);
check('on429 exhausted result NO_DATA', lane.on429.exhaustedResult === 'NO_DATA');

// pickNextLeg walking the chain
check('geoapify -> mapbox', pickNextLeg('geoapify')?.id === 'mapbox-temporary-geocode');
check('mapbox -> NO_DATA when contact not configured (nominatim gated)',
  pickNextLeg('mapbox-temporary-geocode')?.id === 'no-data');
check('mapbox -> nominatim when contact configured',
  pickNextLeg('mapbox-temporary-geocode', { contactConfigured: true })?.id === 'osm-nominatim');
check('nominatim -> NO_DATA', pickNextLeg('osm-nominatim', { contactConfigured: true })?.id === 'no-data');
check('terminal stays NO_DATA', pickNextLeg('no-data')?.id === 'no-data');
check('exhausted mapbox skipped to nominatim',
  pickNextLeg('geoapify', { contactConfigured: true, exhaustedLegIds: ['mapbox-temporary-geocode'] })?.id === 'osm-nominatim');
check('all fallbacks exhausted/gated -> NO_DATA',
  pickNextLeg('geoapify', { exhaustedLegIds: ['mapbox-temporary-geocode', 'osm-nominatim'] })?.id === 'no-data');
check('unknown leg id -> null', pickNextLeg('locationiq') === null);

// laneProblems: clean lane passes, tampered lanes are rejected
check('laneProblems clean lane = []', laneProblems().length === 0);

const withLocationIq = {
  ...lane,
  legs: [
    lane.legs[0],
    { ...lane.legs[1], id: 'locationiq', provider: 'LocationIQ' },
    lane.legs[2],
    lane.legs[3],
  ],
};
check('laneProblems rejects LocationIQ leg',
  laneProblems(withLocationIq).some((p) => /LocationIQ/.test(p)));

const liveClaimed = { ...lane, liveClaim: true };
check('laneProblems rejects liveClaim true', laneProblems(liveClaimed).length > 0);

const executionOn = { ...lane, execution: 'ENABLED' };
check('laneProblems rejects execution not DISABLED', laneProblems(executionOn).length > 0);

const ungated = {
  ...lane,
  legs: lane.legs.map((l) => (l.id === 'osm-nominatim' ? { ...l, contactConfigGated: false } : l)),
};
check('laneProblems rejects ungated nominatim', laneProblems(ungated).length > 0);

const uncapped = {
  ...lane,
  legs: lane.legs.map((l) => (l.id === 'osm-nominatim' ? { ...l, maxRequestsPerSecond: 10 } : l)),
};
check('laneProblems rejects nominatim over 1 req/s', laneProblems(uncapped).length > 0);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);

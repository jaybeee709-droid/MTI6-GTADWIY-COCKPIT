// Aerospace Intelligence slice: truth labels + flights.nearby
// normalization. No network: fetch is stubbed; no live claim.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { makeChecks, installLocalStorageShim, finish, ESBUILD, WORKTREE } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('Aerospace flights');
installLocalStorageShim();
const bundle = (entry) => import(`data:text/javascript;base64,${Buffer.from(
  execFileSync(ESBUILD, [path.join(WORKTREE, entry), '--bundle', '--format=esm', '--platform=node'], { encoding: 'utf8' }),
).toString('base64')}`);
const { aerospaceTruthLabel } = await bundle('src/globe-data-honesty.ts');
const now = 1_000_000;
check('idle/loading NOT_CONNECTED', aerospaceTruthLabel('idle', null, now, 0) === 'NOT_CONNECTED'
  && aerospaceTruthLabel('loading', null, now, 3) === 'NOT_CONNECTED');
check('error ERROR, empty NO_DATA', aerospaceTruthLabel('error', now, now, 0) === 'ERROR'
  && aerospaceTruthLabel('ok', now, now, 0) === 'NO_DATA');
check('age bands LIVE/DELAYED/STALE', aerospaceTruthLabel('ok', now - 30_000, now, 2) === 'LIVE'
  && aerospaceTruthLabel('ok', now - 120_000, now, 2) === 'DELAYED'
  && aerospaceTruthLabel('ok', now - 600_000, now, 2) === 'STALE'
  && aerospaceTruthLabel('ok', null, now, 2) === 'STALE');

const { handleFlightsNearby } = await import(path.join(WORKTREE, 'netlify/functions/mti6-proxy-flights.mjs'));
const realFetch = globalThis.fetch;
globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => ({ ac: [
  { hex: 'abc123', flight: 'UAL1 ', lat: 40.7, lon: -74.0, alt_baro: 5000, gs: 250, track: 90, r: 'N123UA', t: 'B738', baro_rate: -640 },
  { hex: 'bad123', flight: 'X', lat: 40.7, lon: -74.0, r: '<script>', t: 'A320' },
  { flight: 'NOHEX', lat: 1, lon: 1 },
] }) });
const res = await handleFlightsNearby({ lat: 40.7128, lon: -74.006, dist: 25 });
globalThis.fetch = realFetch;
const body = await res.json();
const data = body.data;
check('normalize reg/type/vrate/distKm + attribution', data.aircraft.length === 2
  && data.aircraft[0].reg === 'N123UA' && data.aircraft[0].type === 'B738'
  && data.aircraft[0].vrate === -640 && typeof data.aircraft[0].distKm === 'number'
  && data.attribution.includes('ODbL') && data.radiusNm === 25);
check('unsafe reg dropped, not echoed', data.aircraft[1].reg === null);
check('wave2 fetchedAt/truth/seenAgeSec, invalid hex dropped', typeof data.fetchedAt === 'string'
  && data.truth === 'NO_DATA' && data.aircraft[0].seenAgeSec === null && data.count === 2);
const panel = readFileSync(path.join(WORKTREE, 'src/worlds/GlobeLayerPanels-1.tsx'), 'utf8');
check('panel: truth label, nearest, read-to-me, attribution',
  panel.includes('aerospaceTruthLabel') && panel.includes('NEAREST:')
  && panel.includes('READ TO ME') && panel.includes('ODbL 1.0'));
finish(report);

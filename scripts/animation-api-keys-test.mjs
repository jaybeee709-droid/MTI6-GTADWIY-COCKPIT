// Animation + owner API keys (YouTube/Guardian/NYT/NASA).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('animation-api-keys');
const anim = await loadBundled('src/bot-animation.ts', 'bot-animation');
const keys = await loadBundled('src/api-keys.ts', 'api-keys');
const read = f => readFileSync(path.join(WORKTREE, f), 'utf8');
check('motions idle/walk/run/wave/still, poses differ + bounded',
  anim.MOTIONS.length === 5
  && anim.poseAt('still', 3).bob === 0
  && anim.poseAt('walk', 0.26).bob > 0
  && anim.poseAt('wave', 1).arm < -90
  && Math.abs(anim.poseAt('run', 2).tilt) < 12);
check('NPC stroll deterministic, small loop, bob >= 0',
  JSON.stringify(anim.strollAt(3, 10)) === JSON.stringify(anim.strollAt(3, 10))
  && Math.abs(anim.strollAt(3, 10).dLat) < 0.002
  && anim.strollAt(3, 10).bob >= 0);
check('figures animate: sway/stroll/wave arm, reduced-motion off',
  read('src/worlds/BotEmbodiment.tsx').includes('mm-walk')
  && read('src/worlds/BotEmbodiment.tsx').includes('mti6-arm-r')
  && read('src/worlds/BotEmbodiment.tsx').includes('prefers-reduced-motion')
  && read('src/BotLabPanel.tsx').includes('MOTIONS'));
check('Cesium bots bob + NPC stroll, ANIM toggle, render-mode honest',
  read('src/cesium-viewer.ts').includes('strollAt')
  && read('src/cesium-viewer.ts').includes('setAnimation')
  && read('src/worlds/CesiumGlobe.tsx').includes('🎬 ANIM')
  && read('src/worlds/RegionalPeoplePanel.tsx').includes('rp-wave'));
check('4 providers wired, official signup, free/no-card notes',
  keys.API_PROVIDERS.slice(0,4).map(p => p.id).join() === 'guardian,nasa,nyt,youtube' && keys.API_PROVIDERS.length >= 25
  && keys.API_PROVIDERS.every(p => p.signup.startsWith('https://') && /free|no card/.test(p.note)));
check('key storage local round-trip + remove, valid check',
  (keys.saveApiKey('nasa', 'test-key-123'), keys.loadApiKey('nasa') === 'test-key-123')
  && (keys.saveApiKey('nasa', ''), keys.loadApiKey('nasa') === '')
  && keys.validApiKey('abcd1234') && !keys.validApiKey('short')
  && !keys.validApiKey('has space in it'));
const noKey = await keys.testApiProvider('guardian');
check('test without key reports NOT_CONNECTED', noKey.status === 'NOT_CONNECTED');
keys.saveApiKey('guardian', 'test-key-123');
const live = await keys.testApiProvider('guardian', async () => ({
  ok: true, json: async () => ({ response: { results: [{ webTitle: 'Headline A' }] } }) }));
const empty = await keys.testApiProvider('guardian', async () => ({
  ok: true, json: async () => ({ response: { results: [] } }) }));
const bad = await keys.testApiProvider('guardian', async () => ({ ok: false, status: 403 }));
check('LIVE only with parsed content; empty NO_DATA; 403 ERROR',
  live.status === 'LIVE' && live.line.includes('Headline A')
  && empty.status === 'NO_DATA' && bad.status === 'ERROR');
keys.saveApiKey('guardian', '');
check('Settings big paste boxes + TEST LIVE, keys never in chat copy',
  read('src/SettingsBoxes.tsx').includes('PASTE KEY HERE')
  && read('src/SettingsBoxes.tsx').includes('TEST LIVE')
  && read('src/SettingsBoxes.tsx').includes('511NY')
  && !/AIza[0-9A-Za-z_-]{20,}/.test(read('src/api-keys.ts')));
finish(report);

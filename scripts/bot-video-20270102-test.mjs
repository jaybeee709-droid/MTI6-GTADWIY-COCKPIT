/* MTI6 bot video (2027-01-02): any video decent quality,
 * quality change in video/pic, zoom, info screen/bubble,
 * human-like settings, honest NO_DATA, canExecute false. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/bot-video-20270102.ts`, 'utf8');

check('extends bots-right, live-video, channels; duplicates none', () => {
  assert.ok(src.includes("from './bots-right-20270102'"));
  assert.ok(src.includes("from './live-video'"));
  assert.ok(src.includes("from './owner-commands-20270101'"));
  assert.ok(!src.includes('export const BOTS_RIGHT_ROWS'));
  assert.ok(!src.includes('export const LIVE_VIDEO_RULES'));
  assert.ok(!src.includes('export const OWNER_COMMAND_CHANNELS'));
});
check('6 sources: youtube facebook instagram web pics live', () => {
  const block = src.split('BOT_VIDEO_SOURCES')[1].split('export interface BotVideoQuality')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['youtube', 'facebook', 'instagram', 'web-video', 'pics', 'live-feeds']);
  assert.equal([...block.matchAll(/canExecute: false/g)].length, 6);
  assert.equal([...block.matchAll(/fallback: NO_DATA/g)].length, 6);
  assert.equal([...block.matchAll(/count: 'UNKNOWN'/g)].length, 6);
  for (const s of ['Official embed player', 'decent quality',
    'never bypassed', 'Private accounts stay private',
    'a still is labelled a still', 'LIVE only playing or dated check'])
    assert.ok(src.includes(s), s);
});
check('5 quality levels changeable in video or pic', () => {
  const block = src.split('BOT_VIDEO_QUALITY')[1].split('export interface BotVideoInfoMode')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['auto', 'data-saver', 'decent', 'high', 'highest']);
  assert.ok(src.includes('Quality Daniel can change in the video or pic itself'));
  assert.ok(src.includes('never upscaled and claimed real'));
});
check('5 info modes zoom screen bubble bring-up attention', () => {
  const block = src.split('BOT_VIDEO_INFO_MODES')[1].split('export interface BotVideoSetting')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['zoom', 'info-screen', 'info-bubble', 'bring-up', 'attention']);
  for (const s of ['Zoom up on any screen', 'Info bubble',
    'Bring to my attention', 'chat, text, voice on his tap, or sign on his tap'])
    assert.ok(src.includes(s), s);
});
check('8 settings design and interaction changeable', () => {
  const block = src.split('BOT_VIDEO_SETTINGS')[1].split('BOT_VIDEO_LAWS')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.equal(ids.length, 8);
  for (const s of ['Realist human-like look', 'Expression strength off the charts',
    'STAR portrait face', 'Angels dark metal no wings',
    'maps globe stay the same', 'quiet hours Daniel sets'])
    assert.ok(src.includes(s), s);
});
check('10 laws honest gates avatar our rules', () => {
  const block = src.split('BOT_VIDEO_LAWS')[1].split('BOT_VIDEO_TRUTH')[0];
  assert.equal([...block.matchAll(/^  '/gm)].length, 10);
  for (const s of ['No login, paywall, DRM', 'SCHEDULED labelled SCHEDULED',
    'labelled avatars', 'STAR he/him, Angels separate no wings',
    'no scams, no stealing, no hurting people',
    'Camera, mic, voice, and sign only on Daniel tap',
    'red only confirmed active alerts'])
    assert.ok(src.includes(s), s);
});
check('truth prepared live 0 no secrets network env', () => {
  assert.ok(src.includes('connected: 0'));
  assert.ok(src.includes('live: 0'));
  assert.ok(src.includes("execution: 'DISABLED'"));
  assert.ok(src.includes('Brain quality NO_DATA'));
  assert.ok(!/fetch\(|process\.env|api[_-]?key|password\s*[:=]/i.test(src));
});
check('validator and counts wired', () => {
  assert.ok(src.includes('export function validateBotVideo()'));
  assert.ok(src.includes('bots: BOTS_RIGHT_ROWS.length'));
  assert.ok(src.includes('channels: OWNER_COMMAND_CHANNELS.length'));
  assert.ok(src.includes('liveVideoRules: LIVE_VIDEO_RULES.length'));
});
console.log(`bot-video-20270102: ${pass} pass, 0 fail; sources=6 quality=5 infoModes=5 settings=8 laws=10 live=0`);

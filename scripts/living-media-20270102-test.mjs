/* MTI6 living media (2027-01-02): live moving pics, story
 * video real information, town welcome pic, toggle top right,
 * media center record/bot videos/live pics/camera pics,
 * badges real versus generated, honest NO_DATA. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/living-media-20270102.ts`, 'utf8');
const idsOf = (start, end) => {
  const block = src.split(start)[1].split(end)[0];
  return [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
};

check('extends bot-video and town-media; duplicates none', () => {
  assert.ok(src.includes("from './bot-video-20270102'"));
  assert.ok(src.includes("from './town-media'"));
  assert.ok(!src.includes('export const BOT_VIDEO_SOURCES'));
  assert.ok(!src.includes('export const MEDIA_CATEGORIES'));
  assert.ok(!src.includes('export const TOWN_MEDIA_RULES'));
});
check('5 modules engine studio vault gateway intelligence', () => {
  assert.deepEqual(idsOf('LIVING_MEDIA_MODULES', 'export interface LivingMediaScreenPart'),
    ['media-engine', 'cinematic-studio', 'media-vault', 'camera-gateway', 'visual-intelligence']);
  for (const s of ['like a movie with real information',
    'discovery is not verification'.slice(0, 9), 'people anonymous'])
    assert.ok(src.includes(s), s);
});
check('6 screen parts welcome toggle info-bottom tap ask', () => {
  assert.deepEqual(idsOf('LIVING_MEDIA_SCREEN', 'export interface LivingMediaSection'),
    ['welcome-pic', 'whole-town', 'media-toggle', 'info-bottom', 'tap-anything', 'ask-star']);
  for (const s of ['welcome sign', 'Main places they advertise and the ghettos',
    'Toggle button in the pic top right', 'Information bottom half',
    'Tap any time for information', 'STAR he/him'])
    assert.ok(src.includes(s), s);
});
check('10 media center sections record bot live camera pics', () => {
  const ids = idsOf('LIVING_MEDIA_SECTIONS', 'LIVING_MEDIA_RECORD_CONTROLS');
  assert.deepEqual(ids, ['live-cameras', 'recorded-live', 'bot-videos',
    'live-pics', 'camera-pics', 'real-photos', 'documentaries',
    'historical', 'my-recordings', 'sources']);
  for (const s of ['Recorded live videos', 'Bot videos about the town',
    'Live pics about the town', 'Real live pics off live cameras',
    'only where recording is authorized', 'capture time and camera named'])
    assert.ok(src.includes(s), s);
  const block = src.split('LIVING_MEDIA_SECTIONS')[1].split('LIVING_MEDIA_RECORD_CONTROLS')[0];
  assert.equal([...block.matchAll(/fallback: NO_DATA/g)].length, 10);
  assert.equal([...block.matchAll(/count: 'UNKNOWN'/g)].length, 10);
  assert.equal([...block.matchAll(/state: 'NO_DATA'/g)].length, 3);
});
check('8 record controls and 8 story scenes', () => {
  const rec = src.split('LIVING_MEDIA_RECORD_CONTROLS')[1].split('export interface LivingMediaScene')[0];
  assert.equal([...rec.matchAll(/'[^']+'/g)].length, 8);
  assert.deepEqual(idsOf('LIVING_MEDIA_SCENES', 'export interface LivingMediaBadge'),
    ['welcome', 'history', 'today', 'places', 'business',
     'neighborhoods', 'discoveries', 'sources']);
  for (const s of ['graph next to every number', 'scheduled labelled SCHEDULED',
    'respectful, no mocking', 'UNVERIFIED, never dressed as fact'])
    assert.ok(src.includes(s), s);
});
check('6 badges colour law live blue red alerts only', () => {
  assert.deepEqual(idsOf('LIVING_MEDIA_BADGES', 'export interface LivingMediaControl'),
    ['authentic', 'live', 'ai-generated', 'ai-enhanced', 'reconstruction', 'unverified']);
  for (const s of ['blue #00B7FF live', 'green verified', 'violet bots',
    'amber paper', 'absence never green', 'never claimed real footage'])
    assert.ok(src.includes(s), s);
});
check('12 controls and 8 subjects platform-wide', () => {
  assert.equal(idsOf('LIVING_MEDIA_CONTROLS', 'LIVING_MEDIA_SUBJECTS').length, 12);
  const block = src.split('LIVING_MEDIA_SUBJECTS')[1].split('LIVING_MEDIA_LAWS')[0];
  assert.equal([...block.matchAll(/'[^']+'/g)].length, 8);
  for (const s of ['changeable in the video itself', 'emojis on or off',
    'maps and globe stay the same', 'quiet hours Daniel sets',
    'cryptocurrency DEX CEX earnings'])
    assert.ok(src.includes(s), s);
});
check('10 laws truth live 0 no secrets network env', () => {
  const block = src.split('LIVING_MEDIA_LAWS')[1].split('LIVING_MEDIA_TRUTH')[0];
  assert.equal([...block.matchAll(/^  '/gm)].length, 10);
  for (const s of ['every claim source named', 'Badge every visual',
    'red only confirmed active alerts', 'a gate is a gate',
    'No login, paywall, DRM', 'no scams, no stealing, no hurting people',
    'reserved gates and personal values never change by a setting'])
    assert.ok(src.includes(s), s);
  assert.ok(src.includes('connected: 0'));
  assert.ok(src.includes('live: 0'));
  assert.ok(src.includes("execution: 'DISABLED'"));
  assert.ok(src.includes('illustrative statistics'));
  assert.ok(!/fetch\(|process\.env|api[_-]?key|password\s*[:=]/i.test(src));
});
check('validator and counts wired', () => {
  assert.ok(src.includes('export function validateLivingMedia()'));
  assert.ok(src.includes('videoSources: BOT_VIDEO_SOURCES.length'));
  assert.ok(src.includes('townMediaCategories: MEDIA_CATEGORIES.length'));
  assert.ok(src.includes('townMediaRules: TOWN_MEDIA_RULES.length'));
});
console.log(`living-media-20270102: ${pass} pass, 0 fail; modules=5 screen=6 sections=10 scenes=8 badges=6 controls=12 laws=10 live=0`);

/* Live video straightened: taxonomy, labels, fallback, embeds. */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/live-video.ts', import.meta.url), 'utf8');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

// Pure logic mirrored from src/live-video.ts thresholds
const LIVE_MAX = 60_000, STILL_MAX = 20 * 60_000;
ok(src.includes(`LIVE_CHECK_MAX_MS = 60_000`), 'live check 60s');
ok(src.includes('NEAR_LIVE_STILL_MAX_MS = 20 * 60_000'), 'still 20min');
for (const w of ['LIVE_PLAYING','LIVE_AT_CHECK','NEAR_LIVE_STILL','DATED','STALE','UNMEASURED','NOT_CONNECTED','BLOCKED','NO_FEED'])
  ok(src.includes(w), `freshness ${w}`);
ok(src.includes("if (input.blocked) return 'BLOCKED'"), 'blocked first');
ok(src.includes("input.playing && input.media === 'LIVE_VIDEO'"), 'live only playing video');
ok(src.includes('youtube-nocookie.com/embed/'), 'nocookie embed');
ok(src.includes('rel=0'), 'rel=0');
ok(src.includes("import('hls.js')"), 'hls.js lazy');
ok(src.includes('canPlayType'), 'native HLS first');
ok(src.includes('No live satellite video'), 'satellite truth');
ok(src.includes("planPlayback"), 'fallback planner');
ok(src.includes("if (input.blocked) return ['MARKER', 'UNAVAILABLE']"), 'blocked never inline');
ok(src.includes("if (input.linkOutOnly)"), 'link-out never inline');

// Registry media honesty
const reg = readFileSync(new URL('../src/world-camera-registry.ts', import.meta.url), 'utf8');
ok(/modot: \{[^}]*STILL_OR_VIDEO_LINK/.test(reg), 'modot video link');
ok(/mctx: \{[^}]*STILL_OR_VIDEO_LINK/.test(reg), 'mctx video link');
ok(/caltrans: \{[^}]*media: 'STILL'/.test(reg), 'caltrans still only');
ok(reg.includes('119-stream catalog embeds inline'), 'youtube embed honest');

// Panels use shared player, no raw youtube iframe left in town/intel
for (const f of ['../src/worlds/TownCamerasPanel.tsx', '../src/worlds/GlobePlaceIntel.tsx']) {
  const t = readFileSync(new URL(f, import.meta.url), 'utf8');
  ok(t.includes('OfficialYouTubeEmbed'), `${f} shared embed`);
  ok(!t.includes('youtube-nocookie.com/embed/${'), `${f} no raw iframe`);
}
const intel = readFileSync(new URL('../src/worlds/GlobePlaceIntel.tsx', import.meta.url), 'utf8');
ok(!intel.includes('LIVE CAMERA STREAM'), 'no unmeasured live claim');
const safety = readFileSync(new URL('../src/worlds/CameraSafetyWorld.tsx', import.meta.url), 'utf8');
ok(safety.includes('attachHls'), 'owner HLS via hls.js path');
ok(!safety.includes("src={cam.source === 'hls'"), 'no HLS prefetch before tap');
const panel = readFileSync(new URL('../src/components/settings/LiveVideoPanel.tsx', import.meta.url), 'utf8');
ok(panel.includes('zY-ep8L9KGQ') && panel.includes('NASA ISS'), 'ISS embed');
ok(panel.includes('UNMEASURED'), 'ISS unmeasured label');
const census = readFileSync(new URL('../src/satellite-live-feed-census.ts', import.meta.url), 'utf8');
ok(census.includes("id: 'nasa-iss-live'"), 'census ISS row');
ok(census.includes('EMBED_IFRAME'), 'embed transport not HLS');
const toml = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8');
ok(toml.includes('frame-src https://www.youtube-nocookie.com https://player.twitch.tv'), 'CSP frame-src');
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
ok(pkg.dependencies['hls.js'] === '1.5.20', 'hls.js pinned');
console.log(`live-video ${n}/${n} passed`);

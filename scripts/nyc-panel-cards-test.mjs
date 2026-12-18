/* NYC panel + cards static test — plain node, no deps.
 * Run: node scripts/nyc-panel-cards-test.mjs [dir]
 * (defaults to ../src/worlds; discovered by run-all-tests). */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'worlds');
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const panel = strip(readFileSync(join(dir, 'NycFreeRoamPanel.tsx'), 'utf8'));
const cards = strip(readFileSync(join(dir, 'WorldCards.tsx'), 'utf8'));
const both = panel + cards;
let fail = 0;
const check = (name, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) fail++; };

check('no fetch/geolocation/storage in slice',
  !/fetch\(|geolocation|localStorage|sessionStorage/.test(both));
check('no gtadwiy/entry imports (self-contained, lazy-chunk safe)',
  !/from '\.\/gtadwiy|from '\.\.\/App|app-worlds/.test(both));
check('no new deps / no lucide icons', !/lucide|from '(?!react|\.)/.test(both));
check('>=56px targets (bigBtn minHeight/minWidth 56)',
  /minHeight: 56, minWidth: 56/.test(cards));
check('credits >=14px, headings >=20px',
  /fontSize: 14/.test(cards) && /fontSize: 2[246]/.test(both) && /fontSize: 30/.test(panel));
check('no red in panel/cards', !/#f00|red-|text-red|bg-red/i.test(both));
check('STAR invariant via createFreeRoamState (no local reimplementation)',
  /createFreeRoamState\(bots\)/.test(panel) && !/activeBotId:/.test(panel));
check('main+5 reset + FOLLOW/ANCHOR/SPREAD via data transitions',
  /SPAWN TEAM \(STAR \+ 5\)/.test(panel) &&
  /switchActiveBot|despawnBot|spawnTeam|setTeamFormation/.test(panel));
check('STAR has no despawn button', /id !== MAIN_BOT_ID/.test(panel));
check('presets REAL/IMMERSIVE/COMMAND via WORLD_PRESETS + resolveCategoryToggles',
  /WORLD_PRESETS\.map/.test(panel) && /resolveCategoryToggles/.test(panel));
check('NOT_CONNECTED honest (explore/camera/streets/voice)',
  (panel.match(/NOT_CONNECTED/g) ?? []).length >= 4);
check('location OFF stated, never requested',
  /location OFF/.test(panel) && /Your location: OFF/.test(panel));
check('photo credit always: PhotoCredit + verifiedPhoto refusal',
  /photo\.attribution/.test(cards) && /photo\.sourceUrl/.test(cards) &&
  /attribution\.trim\(\)/.test(cards));
check('GAP cards render no img (panel gap section + landmark GAP)',
  /No real photo here yet/.test(panel) && /No real photo here yet/.test(cards));
check('BLOCKED/link-out zero-media: resolver wins before frame use',
  /rightsGate !== 'PUBLIC_TERMS'\) return 'BLOCKED'/.test(cards) &&
  /opts\.linkOut\) return 'LINK_OUT'/.test(cards) &&
  /showMedia = \(state === 'LIVE' \|\| state === 'SNAPSHOT'\)/.test(cards));
check('STALE downgrade: >2x refresh, frame hidden, age from source time',
  /2 \* \(opts\.refreshSec/.test(cards) &&
  /classifyFeedFreshness\(frame\.sourceUpdatedAtMs/.test(cards) &&
  /Feed went stale — old picture hidden/.test(cards));
check('LIVE only when playing', /label === 'LIVE' && frame\.playing/.test(cards));
check('read-to-me + STOP + unavailable honesty',
  /speechSynthesis/.test(cards) && /■ STOP/.test(panel) &&
  /not available on this device/.test(cards));
check('aria-pressed/expanded/live present',
  /aria-pressed/.test(both) && /aria-expanded/.test(panel) && /aria-live="polite"/.test(both));
check('no invented feed URL (officialUrl is a prop only)',
  !/https?:\/\//.test(both));
console.log(fail ? `\n${fail} FAIL` : '\nALL PASS');
process.exit(fail ? 1 : 0);

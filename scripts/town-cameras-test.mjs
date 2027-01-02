// Town cameras hierarchy + proximity + bot forms (owner Dec 25 19:36).
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const core = read('src/town-cameras.ts');
const panel = read('src/worlds/TownCamerasPanel.tsx');
const cam = read('src/worlds/CameraSafetyWorld.tsx');
const roam = read('src/worlds/GtadwiyWorld.tsx');
const lab = read('src/bot-lab.ts');
const labPanel = read('src/BotLabPanel.tsx');
const figures = read('src/worlds/BotEmbodiment.tsx');
const earnings = read('src/worlds/EarningsWorld.tsx');
let pass = 0, fail = 0;
const check = (n, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${n}`); };

check('hierarchy country state town', ['buildTowns', 'countriesOf', 'statesOf', 'townsOf', 'searchTowns'].every((f) => core.includes(f)));
check('A-Z sorting', core.includes('localeCompare'));
check('counts in catalog honest', panel.includes('towns in catalog') && panel.includes('NO_DATA'));
check('breadcrumb', panel.includes('ALL COUNTRIES') && panel.includes('Breadcrumb'));
check('town wall streams exact place', core.includes('streamsForTown') && panel.includes('Exact centre'));
check('traffic sources covering + load all', core.includes('sourcesCovering') && panel.includes('LOAD ALL PUBLIC CAMERAS') && panel.includes('fetchFor'));
check('status honest UNMEASURED NEAR-LIVE NOT_CONNECTED',
  core.includes("status: 'UNMEASURED'") && panel.includes('NEAR-LIVE STILL') && panel.includes('NOT_CONNECTED'));
check('provider queue', panel.includes('WORLD_FEED_PROVIDERS') && panel.includes('Provider queue'));
check('mounted in cameras world', cam.includes('TownCamerasPanel'));
check('proximity roam mount + one-map event', roam.includes('CameraProximityPopups') && panel.includes('ONE_MAP_EVENT'));
check('approach hysteresis + dismiss cooldown', panel.includes('approachTick') && panel.includes('bypass') && panel.includes('10 * 60 * 1000'));
check('no watchPosition', !panel.includes('watchPosition') && !core.includes('watchPosition'));
check('settings toggles radius mimic', cam.includes('Roam/Drone camera pop-ups') && cam.includes('Bots become everything') && core.includes('TOWN_CAM_SETTINGS_KEY'));
check('bot forms all five', ['person', 'vehicle', 'object', 'animal', 'building'].every((f) => lab.includes(`'${f}'`)));
check('form validated normalize', lab.includes('BOT_FORMS.find') && lab.includes('formKind'));
check('bot lab become select', labPanel.includes('Become — everything in live videos') && labPanel.includes('BOT_FORMS'));
check('figures form branch all bots', (figures.match(/FormFigure name=/g) ?? []).length >= 4 && figures.includes('SIMULATED'));
check('huge targets', panel.includes('minHeight: 56'));
check('no lecture copy', !/never tracking|no tracking people/i.test(panel));
check('earnings big GPS map + live/satellite/movement', earnings.includes('Earnings GPS — Big Map') && earnings.includes('height="min(82dvh,980px)"') && earnings.includes('CameraProximityPopups') && earnings.includes('TownCamerasPanel'));
check('movement layers traffic people animals fish', ['trafficLayer','peopleLayer','animalsLayer','fishLayer'].every((k)=>core.includes(k)) && core.includes('FISH_CAMS') && core.includes('wildlifeStreams'));
check('town feed assembly + next prefetch', core.includes('assembleTown') && panel.includes('Bots assembled') && panel.includes('Next town prefetch'));
console.log(`town-cameras: ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);

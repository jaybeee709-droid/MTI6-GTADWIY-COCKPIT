// Drone modes + floor plans/interiors (owner Dec 25 20:05).
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const core = read('src/drone-floorplans.ts');
const panel = read('src/worlds/DroneFloorPanel.tsx');
const roam = read('src/worlds/GtadwiyWorld.tsx');
let pass = 0, fail = 0;
const check = (n, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${n}`); };

check('glide satellite + simple labels views', core.includes("'glide'") && core.includes("'simple'") && panel.includes('GLIDE — satellite + movement') && panel.includes('SIMPLE — labels, no movement'));
check('movement toggle any mode', panel.includes('MOVEMENT ON') && panel.includes('MOVEMENT OFF') && panel.includes('MOVEMENT_LAYERS'));
check('fly over-only vs full directional floors', core.includes('ALT_MIN_OVER = 80') && core.includes('ALT_MIN_FULL = 2') && panel.includes('FLY OVER ONLY') && panel.includes('FULL DIRECTIONAL — between buildings'));
check('drag joystick keys voice seam', panel.includes('onPointerMove') && panel.includes('Drone joystick') && panel.includes('ArrowUp') && panel.includes('SpeechRecognition'));
check('altitude speed huge targets', panel.includes('Altitude') && panel.includes('Speed') && panel.includes('minHeight: 56'));
check('osm labels + satellite tiles attribution', core.includes('tile.openstreetmap.org') && core.includes('World_Imagery') && core.includes('© OpenStreetMap contributors'));
check('overpass labels addresses kinds', core.includes('overpassQuery') && core.includes('addr:housenumber') && core.includes('parseOverpassLabels') && panel.includes('LOAD LABELS'));
check('tap place address card', panel.includes('Place card') && panel.includes('address NO_DATA') && panel.includes('DESIGN ITS INSIDE'));
check('plan status taxonomy', ['REAL_PUBLIC', 'BOT_BUILT', 'NO_DATA'].every((s) => core.includes(s)));
check('plan sources catalog', core.includes('PLAN_SOURCES') && core.includes('osm-indoor') && core.includes('recreation-gov') && panel.includes('Floor plans — real public plans'));
check('enterable types all', ['house', 'trailer', 'campground', 'business', 'building', 'venue'].every((t) => core.includes(`'${t}'`)));
check('bots build interior labelled', core.includes('botBuildInterior') && core.includes('Not a real plan') && panel.includes('BOTS BUILD IT UP'));
check('designer palette rooms save per place', panel.includes('FURNISHING_KINDS') && panel.includes('ADD ROOM') && core.includes('mti6_interiors_v1') && core.includes('saveInterior'));
check('enter inside redesign', panel.includes('ENTER INSIDE') && panel.includes('REDESIGN FROM SCRATCH') && panel.includes('STEP OUTSIDE'));
check('mounted lazy in free roam', roam.includes("lazy(() => import('./DroneFloorPanel'))") && roam.includes('<DroneFloorPanel />'));
check('eye comfort reduced motion', panel.includes('prefers-reduced-motion') && panel.includes('data-eye-comfort'));
check('no watchPosition', !panel.includes('watchPosition') && !core.includes('watchPosition'));
check('self check exported', core.includes('droneSelfCheck'));
console.log(`drone-floorplans: ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);

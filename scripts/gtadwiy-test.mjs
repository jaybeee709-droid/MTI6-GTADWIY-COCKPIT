// GTADWIY shell honesty pins (owner Dec 14, 2026).
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const model = read('packages/knowledge-data/src/gtadwiy.ts');
const shim = read('src/gtadwiy.ts');
const world = read('src/worlds/GtadwiyWorld.tsx');
const types = read('src/app-types.tsx');
const worlds = read('src/app-worlds.tsx');
const smoke = read('scripts/route-smoke-test.mjs');
const mobile = read('mobile/src/components/GtadwiyCard.tsx');

let pass = 0;
let fail = 0;
const check = (name, ok) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (ok) pass++;
  else fail++;
};

check('shared registry single home + web shim', shim.includes("export * from '../packages/knowledge-data/src/gtadwiy'"));
check('menu exact', ['CONTINUE', 'NEW GAME', 'LOAD CHECKPOINT', 'FREE ROAM', 'SETTINGS', 'EXIT TO COCKPIT'].every((m) => model.includes(`'${m}'`)));
check('logo line', world.includes('Hell and Heaven on Earth') && world.includes("YAHAWAH'S WORLD"));
check('conceptual art labelled', model.includes('CONCEPTUAL ART') && model.includes('not photorealistic'));
check('interiors NOT_CONNECTED', model.includes("interior: 'NOT_CONNECTED'"));
check('no seeded checkpoints', !/Bronx Apartment|Miami Opportunity|Tokyo Business/.test(model + world));
check('checkpoints local key', model.includes('mti6_gtadwiy_checkpoints_v1'));
check('empty honest', world.includes('No checkpoints recorded. Empty means empty.'));
check('presence honest', model.includes('SIMULATED avatars walk the city, labelled SIM; live telemetry NOT_CONNECTED'));
check('shopping no execution', model.includes("no purchasing in Yahawah's World"));
check('nav world registered', types.includes("| 'gtadwiy'") && types.includes('label: "Yahawah\'s World"'));
check('menu major section', /MENU_WORLD_IDS[\s\S]*?'gtadwiy'/.test(types));
check('world switch case', worlds.includes("case 'gtadwiy':"));
check('smoke route 28', smoke.includes("[\"Yahawah's World\"") && smoke.includes('navLabels.length === 28'));
check('44px targets', world.includes('min-h-[44px]') && mobile.includes('minHeight: 44'));
check('mobile parity card honest', mobile.includes('NOT_CONNECTED') && mobile.includes('Grand Theft AI: Do What Is Yours'));
check('no green/red claims', !/#32D74B|#FF3B30|text-green|text-red/.test(world));

console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);

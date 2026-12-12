// Living World 2.0: themes, forms, twin layers, voice identity, spatial, reality.
import { readFileSync } from 'node:fs';
import { makeChecks } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('Living World 2.0');
const logic = readFileSync('packages/knowledge-data/src/living-world-2.ts', 'utf8');
const ui = readFileSync('src/worlds/LivingWorld2Panel.tsx', 'utf8');
const layer = readFileSync('src/worlds/LivingWorldLayer.tsx', 'utf8');

check('six adaptive themes', ['command', 'real-world', 'cyberpunk', 'corporate', 'adventure', 'custom-owner']
  .every((id) => logic.includes(`id: '${id}'`)));
check('theme visuals named', ['Holographic displays', 'digital twin', 'Neon roads', 'conference rooms', 'expeditions', 'futuristic New York']
  .every((s) => logic.includes(s)));
check('custom owner world name', logic.includes('customWorldName') && ui.includes('Name your world'));
check('four bot forms', ['avatar', 'workspace', 'command', 'ambient']
  .every((id) => logic.includes(`id: '${id}'`)) && ui.includes('BOT FORM'));
check('ten twin layers', ['world', 'crypto', 'earnings', 'assets', 'opportunities', 'deliveries', 'bots', 'security', 'accounts', 'missions']
  .every((id) => logic.includes(`id: '${id}'`)) && ui.includes('DIGITAL TWIN LAYERS'));
check('deliveries honest NOT_CONNECTED', logic.includes('NOT_CONNECTED until a carrier'));
check('ten voice styles five packs', ['Professional', 'Friendly', 'Analytical', 'Casual', 'Corporate', 'Futuristic', 'Energetic', 'Calm', 'Luxury', 'Tactical']
  .every((s) => logic.includes(`'${s}'`))
  && ['New York', 'Southern US', 'British', 'Australian', 'Neutral International'].every((s) => logic.includes(`'${s}'`)));
check('voice per canonical bot only', logic.includes('BOT_NAMES') && logic.includes('voice-for-noncanonical'));
check('mimic owner consent only, no cloning others',
  logic.includes('NO cloning or mimicking other people') && logic.includes('OWNER CONSENT REQUIRED')
  && ui.includes('MY OWN voice only'));
check('speaker id permission + provider, unknown stays unknown',
  logic.includes('speaker ID NOT_CONNECTED') && logic.includes('MIC OFF')
  && logic.includes('provider-self-granted') && logic.includes('providerConnected: false'));
check('no covert listening rule', logic.includes('No covert listening') && ui.includes('visibly indicated'));
check('spatial seats STAR Daniel Tribe', logic.includes('spatialSeats') && logic.includes("'DANIEL'")
  && ui.includes('SPATIAL CONVERSATION') && ui.includes('actually speaking'));
check('reality layers classified', ['VERIFIED_REAL', 'ESTIMATED', 'SIMULATION', 'UNKNOWN']
  .every((s) => logic.includes(s)) && logic.includes('classifyReality') && ui.includes('REALITY LAYERS'));
check('emotional presence from real state', logic.includes('presenceBehaviour')
  && logic.includes('never pretend to be human'));
check('prefs persisted validated', logic.includes('mti6_living_world_2_v1') && logic.includes('living2Violations'));
check('mounted in living layer with alert state', layer.includes('LivingWorld2Panel')
  && layer.includes('confirmedActiveAlert'));
check('no renamed role bots', !logic.includes('Risk Bot') && !ui.includes('Yield Bot'));
report();

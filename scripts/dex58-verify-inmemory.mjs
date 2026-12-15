// In-memory verification (sandbox blocks esbuild/vite file writes):
// bundle dex58 + structured modules with esbuild write:false, eval
// from a data URL, assert counts/violations/notes directly.
import { build } from 'esbuild';

globalThis.window = globalThis;
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};

async function load(entry) {
  const res = await build({
    entryPoints: [entry], bundle: true, format: 'esm', platform: 'node',
    write: false,
    external: ['expo-sqlite', 'expo-secure-store', 'expo-crypto',
      'react-native-mmkv', 'react-native-nitro-modules'],
  });
  const code = res.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}

let pass = 0; let fail = 0;
const check = (name, cond, detail = '') => {
  if (cond) { pass += 1; console.log(`PASS ${name}`); }
  else { fail += 1; console.log(`FAIL ${name} ${detail}`); }
};

const d = await load('src/dex58-immersive.ts');
const c = d.dex58Counts();
check('counts 53/58+2 modes31 bots58/58',
  c.live === 53 && c.structured === 2 && c.total === 58 && c.modes === 31 && c.bots === 58,
  JSON.stringify(c));
check('counts line distinct', d.dex58CountsLine() === '53/58 LIVE-LEG + 2 STRUCTURED + 3 GATED/NO-FEED + 0 NO LIVE LEG · MODES 31 · BOTS 58/58',
  d.dex58CountsLine());
check('screen states', d.dex58ScreenState('globe') === 'STRUCTURED' &&
  ['identity', 'gamefi', 'socialfi'].every((id) => d.dex58ScreenState(id) === 'LIVE_PANEL') &&
  d.dex58ScreenState('futures') === 'LIVE_PANEL' &&
  d.dex58ScreenState('nope') === 'UNKNOWN');
check('weakest notes 17 live only',
  Object.keys(d.WEAKEST_LIVE_NOTES).length === 17 &&
  Object.keys(d.WEAKEST_LIVE_NOTES).every((id) => d.dex58ScreenState(id) === 'LIVE_PANEL'));
check('pin rule', JSON.stringify(d.toggleDex58Pin(['truth'], 'depth')) === '["truth","depth"]' &&
  JSON.stringify(d.toggleDex58Pin(['truth'], 'nope')) === '["truth"]');
check('dex58 violations clean', d.dex58ImmersiveViolations().length === 0,
  d.dex58ImmersiveViolations().join(','));

const s = await load('src/structured-immersive.ts');
check('structured violations clean', s.structuredImmersiveViolations().length === 0,
  s.structuredImmersiveViolations().join(','));
check('structured 2 environments', Object.keys(s.STRUCTURED_IMMERSIVE).length === 2 &&
  ['identity', 'gamefi', 'socialfi'].every((id) => s.structuredImmersiveFor(id) === null));
check('related recorded joins', Object.keys(s.STRUCTURED_IMMERSIVE)
  .every((id) => s.relatedScreensFor(id).length > 0));

console.log(`dex58 in-memory verify: ${pass}/${pass + fail} checks passed`);
if (fail) process.exitCode = 1;

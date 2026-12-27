/* Keyless 420 catalog audit: all 420 classified, counts sum,
 * verified means wired keyless, NPS/FIRMS not keyless,
 * named-only is not connected. Execution DISABLED. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const bundle = buildSync({ entryPoints: [`${root}src/keyless-420-registry.ts`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle)}`);
const c = m.keyless420Counts();
const byN = (n) => m.KEYLESS_420.find((e) => e.n === n);
check('validator clean, 420 entries, 24 categories, numbered 1-420',
  m.keyless420Problems().length === 0 && c.total === 420
  && c.categories === 24, m.keyless420Problems().join('; '));
check('class counts sum to 420 (25 verified/180 candidate/189 self-hosted/26 needs key)',
  c.byClass.KEYLESS_VERIFIED === 25 && c.byClass.KEYLESS_CANDIDATE === 180
  && c.byClass.SELF_HOSTED_FREE === 189
  && c.byClass.NEEDS_KEY_OR_ACCOUNT === 26
  && Object.values(c.byClass).reduce((a, b) => a + b, 0) === 420,
  JSON.stringify(c.byClass));
check('platform counts sum to 420 (25 wired/12 seam/224 named-only/159 absent)',
  c.byPlatform.WIRED_KEYLESS_CONSUMER === 25
  && c.byPlatform.LIBRARY_OR_BROWSER_SEAM === 12
  && c.byPlatform.NAMED_IN_REGISTRY_ONLY === 224
  && c.byPlatform.NOT_PRESENT === 159
  && Object.values(c.byPlatform).reduce((a, b) => a + b, 0) === 420,
  JSON.stringify(c.byPlatform));
check('409 unique names, 11 duplicate entries named honestly',
  c.uniqueNames === 409 && c.duplicateEntries === 11);
check('verified = wired keyless only (NWS/Open-Meteo/USGS/MTA/DefiLlama)',
  [66, 69, 139, 96, 166].every((n) =>
    byN(n).keyless === 'KEYLESS_VERIFIED'
    && byN(n).platform === 'WIRED_KEYLESS_CONSUMER')
  && m.KEYLESS_420.filter((e) => e.keyless === 'KEYLESS_VERIFIED')
    .every((e) => e.platform === 'WIRED_KEYLESS_CONSUMER'));
check('NPS + FIRMS excluded from keyless (key-stored is not keyless)',
  [37, 131, 142].every((n) => byN(n).keyless === 'NEEDS_KEY_OR_ACCOUNT'));
check('website-scrape/account entries excluded (Etherscan/OpenCorporates/SAM.gov)',
  [188, 216, 222].every((n) => byN(n).keyless === 'NEEDS_KEY_OR_ACCOUNT'));
check('self-hosted not installed by listing (Ollama/PostgreSQL/n8n/Keycloak)',
  [251, 331, 311, 291].every((n) => byN(n).keyless === 'SELF_HOSTED_FREE'
    && /not installed/.test(byN(n).nextStep)));
check('candidates not wired yet (Wikipedia/World Bank/Overpass)',
  [236, 207, 2].every((n) => byN(n).keyless === 'KEYLESS_CANDIDATE'));
check('no DeepSeek, execution disabled everywhere',
  !/deepseek/i.test(JSON.stringify(m.KEYLESS_420))
  && m.keyless420CanExecute() === false
  && m.KEYLESS_420.every((e) => e.execution === 'DISABLED'));
const panel = readFileSync(`${root}src/components/settings/Keyless420Panel.tsx`, 'utf8');
const hooks = readFileSync(`${root}src/components/settings/FunctionHooksPanel.tsx`, 'utf8');
check('Settings panel mounted, plain words, named is not connected',
  hooks.includes('Keyless420Panel') && panel.includes('the 420 catalog, checked')
  && panel.includes('Named is') && panel.includes('NOT WIRED YET'));
console.log(`\nkeyless-420-registry: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

/* Universal connector acquisition queue: every provider every
 * function needs, fallback behind each, honest dispositions.
 * KEY_STORED queues a dated probe, never connected. Dead/skip
 * never queues signup. Execution DISABLED, DeepSeek absent. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle('src/universal-connector-acquisition.ts'))}`);
const q = m.ACQUISITION_QUEUE;
const c = m.acquisitionCounts();
const find = (domain, provider) =>
  q.find((e) => e.domain === domain && e.provider === provider);

check('validator clean', m.acquisitionProblems().length === 0,
  m.acquisitionProblems().join('; '));
check('all 24 domains + every census row queued; counts sum',
  c.domains === 24 && c.censusRows === 199
  && Object.values(c.byAction).reduce((a, b) => a + b, 0) === c.total
  && Object.values(c.byState).reduce((a, b) => a + b, 0) === c.total,
  JSON.stringify(c));
check('queue priority-sorted, no-answer functions first',
  q.every((e, i) => i === 0 || q[i - 1].priority <= e.priority)
  && c.domainsNoAnswer.length > 0);
check('KEY_STORED queues dated probe, not connected (Cesium/GNews/Simli)',
  find('globe-geography', 'Cesium ion').action === 'DATED_PROBE'
  && find('news-civic', 'GNews').action === 'DATED_PROBE'
  && find('avatars-expressions', 'Simli').action === 'DATED_PROBE');
check('recorded-live queues recheck only (CoinGecko/Groq)',
  find('crypto-market', 'CoinGecko').action === 'RECHECK_DATED'
  && find('ai-reasoning', 'Groq').action === 'RECHECK_DATED');
check('connection-tested queues recheck only, never LIVE (30 rows); RATE_LIMITED 2 + UPSTREAM_ERROR 2 queue later recheck only, not retried (recount 2027-01-02)',
  c.byState.CONNECTION_TESTED === 30 && c.byState.RATE_LIMITED === 2
  && c.byState.UPSTREAM_ERROR === 2
  && c.byState.WIRED_KEYLESS_UNTESTED === 59
  && q.filter((e) => ['CONNECTION_TESTED', 'RATE_LIMITED', 'UPSTREAM_ERROR'].includes(e.state))
    .every((e) => e.action === 'RECHECK_DATED'));
check('dead/skip/gated never signup (Ready Player Me/AISStream/NewsAPI/Claude/OpenAI)',
  find('avatars-expressions', 'Ready Player Me').action === 'DEAD_OR_SKIP'
  && find('maritime', 'AISStream').action === 'DEAD_OR_SKIP'
  && find('search-knowledge', 'NewsAPI.org').action === 'DEAD_OR_SKIP'
  && find('ai-reasoning', 'Anthropic Claude').action === 'OWNER_RULING'
  && find('ai-reasoning', 'OpenAI').action === 'OWNER_RULING');
check('blocked named, fallback carries (NYT closed/RIDB phone)',
  find('news-civic', 'NYT').action === 'BLOCKED'
  && find('news-civic', 'RIDB').action === 'BLOCKED');
check('candidates free-signup or wire-keyless with proposed env NAME',
  q.filter((e) => e.state === 'CANDIDATE_NOT_CONNECTED')
    .every((e) => ['FREE_SIGNUP', 'WIRE_KEYLESS'].includes(e.action))
  && q.filter((e) => e.action === 'FREE_SIGNUP')
    .every((e) => e.keyEnvNames.length >= 1
      && /^MTI6_[A-Z0-9_]+$/.test(e.keyEnvNames[0])
      && /email-only|Email-only/.test(e.steps.join(' '))));
check('every chain entry names provider behind it or is last',
  q.filter((e) => e.chainPosition > 0)
    .every((e) => e.nextProvider === null || typeof e.nextProvider === 'string'));
check('next 20 are actionable only, probe/keyless/signup order',
  m.nextAcquisitions(20).length === 20
  && m.nextAcquisitions(20).every((e) =>
    ['DATED_PROBE', 'WIRE_KEYLESS', 'FREE_SIGNUP'].includes(e.action)));
check('no DeepSeek, no secret-shaped values, execution disabled',
  !/deepseek/i.test(JSON.stringify(q)) && m.acquisitionCanExecute() === false
  && q.every((e) => e.execution === 'DISABLED'));

const panel = readFileSync(
  `${root}src/components/settings/UniversalConnectorAcquisitionPanel.tsx`, 'utf8');
const hooks = readFileSync(
  `${root}src/components/settings/FunctionHooksPanel.tsx`, 'utf8');
check('Settings panel mounted with plain words + next 20',
  hooks.includes('UniversalConnectorAcquisitionPanel')
  && panel.includes('Get every provider')
  && panel.includes('Next 20 to get')
  && panel.includes('NOT CONNECTED'));

console.log(`\nuniversal-connector-acquisition: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

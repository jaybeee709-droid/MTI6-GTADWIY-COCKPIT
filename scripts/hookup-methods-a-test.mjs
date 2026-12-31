/* Hookup methods lane A: WebRTC/gRPC/GraphQL/JSON-RPC rows.
 * Pins counts, cross-checks recordedState against the real
 * provider-hookup-types.ts, fallback ends NO_DATA, no example
 * connected/LIVE, docs HTTPS, no secret values, no network. */
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const M = await import(path.join(ROOT, 'src/hookup-methods-a.ts'));
const P = await import(path.join(ROOT, 'src/provider-hookup-types.ts'));
let pass = 0, fail = 0;
const check = (n, ok, d = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`);
  ok ? pass++ : fail++;
};

const c = M.hookupMethodsACounts();
check('4 methods exact', c.methods === 4
  && M.HOOKUP_METHODS_A.map((m) => m.id).join(',')
    === 'WEBRTC,GRPC,GRAPHQL,JSON_RPC');
check('12 examples, 3 per method', c.examples === 12
  && M.HOOKUP_METHODS_A.every((m) => m.examples.length === 3));
check('all 12 examples carry official docs URLs',
  c.examplesWithDocs === 12
  && M.HOOKUP_METHODS_A.every((m) => m.examples.every(
    (e) => e.docs && e.docs.startsWith('https://'))));
check('states honest: 3 CATALOG_ONLY / 5 WAITING_OWNER_TAP / 4 NOT_CONNECTED',
  c.byState.CATALOG_ONLY === 3 && c.byState.WAITING_OWNER_TAP === 5
  && c.byState.NOT_CONNECTED === 4, JSON.stringify(c.byState));
check('auth classes A2 B5 C2 F3 (A-G letters only)',
  c.byAuthClass.A === 2 && c.byAuthClass.B === 5
  && c.byAuthClass.C === 2 && c.byAuthClass.F === 3
  && Object.keys(c.byAuthClass).every((k) => 'ABCDEFG'.includes(k)),
  JSON.stringify(c.byAuthClass));
check('connected 0, live 0, execution DISABLED',
  c.connected === 0 && c.live === 0 && c.execution === 'DISABLED'
  && M.hookupMethodsACanExecute() === false);

/* recordedState must match provider-hookup-types.ts (no drift) */
const recorded = (id) => P.HOOKUP_TYPES.find((h) => h.id === id)?.state;
check('recordedState matches provider-hookup-types',
  recorded('WEBRTC') === 'PARTIAL' && recorded('GRPC_WEB') === 'PARTIAL'
  && recorded('GRAPHQL') === 'PRESENT' && recorded('JSON_RPC') === 'PRESENT'
  && M.HOOKUP_METHODS_A.find((m) => m.id === 'WEBRTC').recordedState === recorded('WEBRTC')
  && M.HOOKUP_METHODS_A.find((m) => m.id === 'GRPC').recordedState === recorded('GRPC_WEB')
  && M.HOOKUP_METHODS_A.find((m) => m.id === 'GRAPHQL').recordedState === recorded('GRAPHQL')
  && M.HOOKUP_METHODS_A.find((m) => m.id === 'JSON_RPC').recordedState === recorded('JSON_RPC'));

check('every fallback order ends NO_DATA, legs unique',
  M.HOOKUP_METHODS_A.every((m) => m.noData === 'NO_DATA'
    && m.fallbackOrder[m.fallbackOrder.length - 1] === 'NO_DATA'
    && new Set(m.fallbackOrder).size === m.fallbackOrder.length));
check('evidence paths all exist in repo',
  M.HOOKUP_METHODS_A.every((m) => m.evidence.every(
    (f) => existsSync(path.join(ROOT, f)))));
check('validator clean on shipped rows',
  M.hookupMethodsAProblems().length === 0,
  M.hookupMethodsAProblems().join(';'));
check('validator refuses fallback not ending NO_DATA',
  M.hookupMethodsAProblems(M.HOOKUP_METHODS_A.map((m) => m.id === 'WEBRTC'
    ? { ...m, fallbackOrder: ['HLS'] } : m))
    .includes('fallback-must-end-no-data:WEBRTC'));
check('validator refuses secret-shaped value',
  M.hookupMethodsAProblems(M.HOOKUP_METHODS_A.map((m) => m.id === 'GRAPHQL'
    ? { ...m, examples: m.examples.map((e, i) => i === 0
      ? { ...e, gateNote: 'api_key: sk-1234567890abcdef' } : e) } : m))
    .some((x) => x.startsWith('secret-value-refused')));

const src = readFileSync(path.join(ROOT, 'src/hookup-methods-a.ts'), 'utf8');
check('module fetches/connects nothing, reads no env value',
  !/fetch\(|new WebSocket|RTCPeerConnection|process\.env|^\s*import\s/m.test(src));
check('no LIVE claim minted in rows',
  !JSON.stringify(M.HOOKUP_METHODS_A).includes('"LIVE"'));

console.log(`\nhookup-methods-a: ${pass} pass, ${fail} fail`);
console.log(`counts methods=${c.methods} examples=${c.examples} docs=${c.examplesWithDocs} connected=${c.connected} live=${c.live}`);
process.exit(fail ? 1 : 0);

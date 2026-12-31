import { readFileSync, existsSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const src = readFileSync(new URL('../src/hookup-methods-d.ts', import.meta.url), 'utf8');
for (const id of ['bluetooth','wifi','oauth2','api-keys','rest-https','websocket','sse','mqtt'])
  ok(src.includes(`id: '${id}'`), `row ${id}`);
ok((src.match(/OWNER_TAP:/g) || []).length >= 3, 'owner-tap gates bluetooth/wifi/oauth');
ok(src.includes('Server-side only'), 'secrets server-side only');
ok(!/fetch\(|WebSocket\(|EventSource\(|process\.env/.test(src), 'no network, no env read');
ok((src.match(/canExecute: false/g) || []).length >= 8, 'canExecute false x8');
ok((src.match(/'NO_DATA'\]/g) || []).length === 8, 'fallback ends NO_DATA x8');
for (const p of ['src/wireless-connectors.ts','src/universal-connector-registry.ts','src/hookups-full.ts','src/hooks-lane-a-sse.ts'])
  ok(existsSync(new URL('../' + p, import.meta.url)), `evidence exists ${p}`);
console.log(`\nhookup-methods-d: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

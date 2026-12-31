import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/api-keys-tap-prep2-20261231.ts', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const ok = (c, n) => { c ? pass++ : fail++; if (!c) console.log('FAIL', n); };
const ids = [...src.matchAll(/P\((\d+), '([a-z0-9-]+)'/g)].map(m => [Number(m[1]), m[2]]);
ok(ids.length === 7, '7 rows');
ok(ids.every(([n], i) => n === i + 1), 'order sequential');
ok(JSON.stringify(ids.map(([, id]) => id)) === JSON.stringify(
  ['sambanova','flyitalyadsb','tomtom','relay','anam','mapbox','assemblyai']), 'providers exact');
for (const env of ['MTI6_SAMBANOVA_API_KEY','MTI6_FLYITALYADSB_API_KEY','MTI6_TOMTOM_API_KEY','MTI6_RELAY_API_KEY','MTI6_ANAM_API_KEY','MTI6_MAPBOX_PUBLIC_TOKEN','MTI6_ASSEMBLYAI_API_KEY'])
  ok(src.includes(env), 'env ' + env);
ok((src.match(/CHECK_EXISTING_FIRST/g) || []).length >= 3, 'check-first rows');
ok((src.match(/ACCOUNT_EXISTS/g) || []).length >= 4, 'account-exists rows');
ok((src.match(/https:\/\//g) || []).length >= 7, 'official urls');
ok(src.includes("'NO_DATA'") && src.includes('canExecute: false'), 'fallback NO_DATA, cannot execute');
ok(src.includes("execution: 'DISABLED' as const"), 'execution DISABLED');
ok(!/sk-[A-Za-z0-9]{16,}|nvapi-|-----BEGIN/.test(src), 'no secret values');
ok(src.includes('429/402') && src.includes('CONNECTION_TESTED'), 'hard stop + proof law');
console.log(`api-keys-tap-prep2: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

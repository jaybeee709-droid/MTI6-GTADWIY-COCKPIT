import { readFileSync, existsSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const src = readFileSync(new URL('../src/hookup-methods-e.ts', import.meta.url), 'utf8');
const ids = ['amqp','kafka','rtsp','dash','webtransport','quic','smtp','imap','caldav','carddav','ldap','saml','oidc','ipfs','activitypub','nostr','matrix','xmpp','sip','rtmp','srt','onvif','modbus','opc-ua','bacnet','zigbee','z-wave','thread','matter','nfc','lora','ads-b','ais','aprs','bittorrent'];
ok(ids.length === 35, '35 methods beyond the 20');
for (const id of ids) ok(src.includes(`M('${id}'`), `row ${id}`);
ok(src.includes("'MISSING'") && src.includes("'MENTION_ONLY'") && src.includes("'EXISTING_ROW'"), 'states distinguish row/mention/missing');
ok((src.match(/no src mention at 066457c/g) || []).length === 11, '11 truly missing pinned');
ok(!/fetch\(|WebSocket\(|process\.env/.test(src), 'no network, no env read');
ok(src.includes('canExecute:false') && src.includes("'DISABLED'"), 'execution disabled');
ok(src.includes("'NO_DATA']"), 'fallback ends NO_DATA');
for (const p of ['src/provider-hookup-types.ts','src/wireless-connectors.ts','src/provider-registry-2100.ts','src/universal-connector-registry.ts'])
  ok(existsSync(new URL('../' + p, import.meta.url)), `evidence exists ${p}`);
console.log(`\nhookup-methods-e: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

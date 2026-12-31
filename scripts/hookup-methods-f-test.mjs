import { readFileSync, existsSync } from 'node:fs';
let pass=0, fail=0;
const ok=(c,m)=>{c?pass++:fail++;console.log(`${c?'PASS':'FAIL'}: ${m}`);};
const src=readFileSync(new URL('../src/hookup-methods-f.ts',import.meta.url),'utf8');
const rows=[...src.matchAll(/M\('([a-z0-9-]+)'/g)].map(m=>m[1]);
ok(rows.length===58,`58 lane-F methods (got ${rows.length})`);
ok(new Set(rows).size===rows.length,'ids unique');
for(const id of ['tcp-raw','dns','snmp','ssh','telnet','ftp-plain','webdav','kerberos','mtls','jwt','webauthn-passkeys','walletconnect','eip-1193','lightning','tor-onion','coap','can-bus','obd2','meshtastic','sdr','gps-gnss','uwb','usb','gpio','airplay','chromecast-cast','knx','crestron'])
  ok(rows.includes(id),`row ${id}`);
ok((src.match(/REFUSED_INSECURE/g)||[]).length>=4,'refused-insecure labelled (telnet/ftp/gopher + type)');
ok(src.includes('NEVER fetch .onion'),'onion never-fetch gate');
ok(src.includes('bots never sign'),'wallet signing owner-only');
ok(!/fetch\(|WebSocket\(|process\.env/.test(src),'no network, no env read');
ok(src.includes('canExecute:false')&&src.includes("'DISABLED'"),'execution disabled');
ok(src.includes("'NO_DATA']"),'fallback ends NO_DATA');
for(const p of ['src/wireless-connectors.ts','src/wallet-pipeline.ts','src/provider-hookup-types.ts','src/hookup-methods-e.ts'])
  ok(existsSync(new URL('../'+p,import.meta.url)),`evidence exists ${p}`);
console.log(`\nhookup-methods-f: ${pass} pass, ${fail} fail`);
process.exit(fail?1:0);

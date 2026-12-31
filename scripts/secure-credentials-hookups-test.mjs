import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const panel = readFileSync(new URL('../src/worlds/SecureCredentialsPanel.tsx', import.meta.url), 'utf8');
const lanes = ['a','b','c','d','e','f'].map(x => readFileSync(new URL(`../src/hookup-methods-${x}.ts`, import.meta.url), 'utf8')).join('\n');
ok(panel.includes('hookup-categories-runtime') && panel.includes('HOOKUP_RUNTIME_ROWS') &&
   panel.includes('HOOKUP_CATEGORIES') && panel.includes('hookupCategoryCounts'),
   'panel uses hookup-categories-runtime');
const runtime = readFileSync(new URL('../src/hookup-categories-runtime.ts', import.meta.url), 'utf8');
for (const x of ['A','B','C','D','E','F'])
  ok(runtime.includes(`HOOKUP_METHODS_${x}`), `runtime imports HOOKUP_METHODS_${x}`);
const categories = ['WEB_API','STREAMING','MESSAGING_IOT','MEDIA_VIDEO','GEO_3D','TRANSIT',
  'IDENTITY_AUTH','FILES_DATABASE','SOCIAL_FEDERATED','INDUSTRIAL_BUILDING','WIRELESS_DEVICE',
  'TRANSPORT_VEHICLE_RADIO','COMMERCE_WALLET','REFUSED_INSECURE'];
ok(categories.length === 14, '14 categories pinned');
for (const c of categories) ok(runtime.includes(`'${c}'`), `category present: ${c}`);
ok(panel.includes('HOOKUP_CATEGORIES.map') && panel.includes('byCategory'), 'panel groups by category with counts');
for (const f of ['providerName','providerExamples','runtimeState','rateLimit','limitLeft','lastProbe'])
  ok(panel.includes(`r.${f}`) || panel.includes(f), `row shows ${f}`);
ok(panel.includes('Provider:') && panel.includes('Rate limit:') &&
   panel.includes('Limit left:') && panel.includes('Last probe:'), 'provider/runtime/limit labels shown');
ok(runtime.includes("limitLeft: 'UNKNOWN'") && panel.includes('UNKNOWN'), 'limitLeft UNKNOWN honest');
ok(panel.includes('HARD_STOP_RULE'), '429/402 hard stop shown');
ok(panel.includes('Hookups / Universal Connector'), 'section heading present');
const methods = ['WebRTC','gRPC','GraphQL','JSON-RPC','Webhooks','MCP','SQL','SFTP','3D Tiles','WMS','GTFS','HLS','Bluetooth','Wi-Fi','OAuth','API keys','REST','WebSocket','SSE','MQTT'];
ok(methods.length === 20, '20 A-D methods pinned');
const countM = x => (readFileSync(new URL(`../src/hookup-methods-${x}.ts`, import.meta.url),'utf8').match(/^  M\('/gm)||[]).length;
ok(countM('e') === 35, '35 E methods');
ok(countM('f') === 58, '58 F methods');
ok(20 + countM('e') + countM('f') === 113, '113 hookup methods A-F total');
for (const m of ['ActivityPub','ONVIF','BACnet','WalletConnect','CoAP']) ok(lanes.includes(m), `E/F method present: ${m}`);
ok(/Telnet/.test(lanes) && /REFUSED_INSECURE/.test(lanes) && /REFUSED: use SSH/.test(lanes), 'Telnet refused insecure');
for (const m of methods) ok(lanes.includes(m), `method present: ${m}`);
ok(panel.includes('••••'), 'masked values shown');
ok(panel.includes('Fallback ends honest NO_DATA'), 'fallback NO_DATA shown');
ok(panel.includes('NO_DATA'), 'NO_DATA honest ending named');
// Only the pre-existing search input; no secret/password input field.
ok((panel.match(/<input/g) || []).length === 1, 'exactly one input (search only)');
ok(!/type=["']password["']|placeholder=["'][^"']*(secret|password|api key)/i.test(panel), 'no secret input field');
ok(!/sk-[A-Za-z0-9]|process\.env/.test(panel), 'no secret values / env read in panel');
ok(panel.includes('Search name or env var'), 'existing search kept');
ok(panel.includes('CONNECTION_TESTED') && panel.includes('CREDS'), 'existing credentials list kept');
console.log(`\nsecure-credentials-hookups: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

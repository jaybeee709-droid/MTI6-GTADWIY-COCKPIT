/* Wireless/RPC depth test. Run: node scripts/wireless-rpc-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wireless-rpc.ts', 'wireless-rpc');
const S = await loadBundled('src/wireless-device-rpc-seams.ts', 'wireless-device-rpc-seams');
const seamSrc = readFileSync('packages/knowledge-data/src/wireless-device-rpc-seams.ts', 'utf8');
const { check, report } = makeChecks('Wireless RPC');
const panel = readFileSync('src/worlds/WirelessRpcPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/WirelessRpcPanel.tsx', 'utf8');
const globe = readFileSync('src/worlds/GlobeInfrastructurePanel.tsx', 'utf8');
const ops = readFileSync('mobile/src/screens/OperationsScreen.tsx', 'utf8');
const pkg = readFileSync('packages/knowledge-data/package.json', 'utf8');

const s = M.wirelessRpcSummary();
check('12 wireless: 3 measured, 2 discovered, 2 relay, 3 keyed, 2 stale',
  s.wireless === 12 && s.probeMeasured === 3 && s.discovered === 2 && s.notBrowserReady === 2 && s.keyedSeams === 3 && s.avoidStale === 2);
check('measured three are sensor/ttn/helium with endpoints',
  M.WIRELESS_SOURCES.filter((w) => w.state === 'PROBE_MEASURED_2026_12_15').map((w) => w.id).join() === 'sensor-community,ttn-mapper,helium-entity'
  && M.WIRELESS_SOURCES.filter((w) => w.state === 'PROBE_MEASURED_2026_12_15').every((w) => w.endpoint?.startsWith('https://')));
check('meshtastic/aprs NOT_BROWSER_READY no endpoint (relay required)',
  ['meshtastic-mqtt', 'aprs-is'].every((id) => { const w = M.WIRELESS_SOURCES.find((x) => x.id === id); return w.state === 'NOT_BROWSER_READY' && w.endpoint === null; }));
check('keyed seams carry no endpoint/key', M.WIRELESS_SOURCES.filter((w) => w.state === 'KEYED_SEAM').every((w) => w.endpoint === null));
check('stale avoided: airplanes.live + helium old api',
  M.WIRELESS_SOURCES.filter((w) => w.state === 'AVOID_STALE').map((w) => w.id).join() === 'airplanes-live,helium-old-api');
check('citizen data labelled uncalibrated/UNVERIFIED',
  M.WIRELESS_SOURCES.find((w) => w.id === 'sensor-community').risk.includes('uncalibrated'));
check('rpc additions 6, 4 measured dRPC/publicnode',
  s.rpcAdditions === 6 && s.rpcMeasured === 4
  && M.RPC_ADDITIONS.filter((r) => r.state === 'PROBE_MEASURED_2026_12_15').map((r) => r.id).join() === 'ethereum-drpc,base-drpc,polygon-drpc,solana-publicnode');
check('1rpc rate-limited recorded not live',
  M.RPC_ADDITIONS.find((r) => r.id === 'ethereum-1rpc').state === 'RATE_LIMITED_OBSERVED');
check('latency NOT_MEASURED default, null never zero',
  M.deriveLatency('x').state === 'NOT_MEASURED' && M.deriveLatency('x').latencyMs === null
  && M.deriveLatency('x', undefined).latencyMs === null && M.deriveLatency('x', -5).state === 'NOT_MEASURED');
check('latency measured only from handed probe',
  M.deriveLatency('x', 42.4).state === 'MEASURED' && M.deriveLatency('x', 42.4).latencyMs === 42);
check('no violations (https, no keys, labelled)', M.wirelessRpcViolations().length === 0);
check('package export declared', pkg.includes('"./wireless-rpc": "./src/wireless-rpc.ts"'));
check('web panel mounted in globe infrastructure, 44px, no green/red',
  globe.includes('<WirelessRpcPanel />') && panel.includes('minHeight: 44')
  && !panel.includes('#32D74B') && !panel.includes('#FF3B30'));
check('mobile parity mounted operations, same registry',
  ops.includes('<WirelessRpcPanel />') && mobile.includes('packages/knowledge-data/src/wireless-rpc'));
/* ---- Live-prep device wireless + RPC federation seams ---- */
const sum = S.wirelessDeviceRpcSummary();
check('device seams: 9 named (wifi/cellular/hotspot/bluetooth/nfc/tailscale/gps + direct/discovery), all NOT_CONNECTED',
  S.DEVICE_WIRELESS_SEAMS.map((d) => d.id).join() === 'wifi,cellular,hotspot,bluetooth,nfc,tailscale,gps,wifi-direct,local-discovery'
  && sum.deviceSeams === 9 && sum.deviceNotConnected === 9);
check('device seams: no network call, signal/throughput null never zero, owner step + risk labelled',
  S.DEVICE_WIRELESS_SEAMS.every((d) => d.networkCall === false && d.signalDbm === null
    && d.throughputMbps === null && d.ownerStep.length > 10 && d.risk.length > 10));
check('credentials owner-only never collected (wifi/cellular/hotspot/nfc/tailscale)',
  ['wifi', 'cellular', 'hotspot', 'nfc', 'tailscale'].every((id) =>
    S.DEVICE_WIRELESS_SEAMS.find((d) => d.id === id).credential === 'OWNER_ONLY_NEVER_COLLECTED'));
check('nfc capability UNKNOWN_ON_HANDSET; tailscale overlay not radio; gps positioning',
  S.DEVICE_WIRELESS_SEAMS.find((d) => d.id === 'nfc').capability === 'UNKNOWN_ON_HANDSET'
  && S.DEVICE_WIRELESS_SEAMS.find((d) => d.id === 'tailscale').kind === 'overlay'
  && S.DEVICE_WIRELESS_SEAMS.find((d) => d.id === 'gps').kind === 'positioning');
const wifi = S.DEVICE_WIRELESS_SEAMS[0];
check('device derivation refuses without owner-authorized timestamped sourced evidence',
  S.deriveDeviceWirelessState(wifi).state === 'NOT_CONNECTED'
  && S.deriveDeviceWirelessState(wifi, { ownerAuthorized: true, measuredAt: null, source: 'x' }).state === 'NOT_CONNECTED'
  && S.deriveDeviceWirelessState(wifi, { ownerAuthorized: false, measuredAt: '2026-12-16T00:00:00Z', source: 'x' }).signalDbm === null);
check('device derivation flips only on measured evidence; signal UNKNOWN stays null',
  S.deriveDeviceWirelessState(wifi, { ownerAuthorized: true, measuredAt: '2026-12-16T00:00:00Z', source: 'handset read' }).state === 'MEASURED_CONNECTED'
  && S.deriveDeviceWirelessState(wifi, { ownerAuthorized: true, measuredAt: '2026-12-16T00:00:00Z', source: 'handset read' }).signalDbm === null
  && S.deriveDeviceWirelessState(wifi, { ownerAuthorized: true, measuredAt: '2026-12-16T00:00:00Z', source: 'handset read' }, -61).signalDbm === -61);
check('rpc seams: 12 chains incl ETH/Base/Solana, all NOT_CONNECTED, no network, no key held',
  sum.rpcSeams === 12 && sum.rpcNotConnected === 12 && sum.networkCalls === 0 && sum.keysHeld === 0
  && ['Ethereum', 'Base', 'Solana'].every((c) => S.RPC_FEDERATION_SEAMS.some((r) => r.chain === c))
  && S.RPC_FEDERATION_SEAMS.every((r) => r.networkCall === false && r.keyValue === null));
check('rpc seam endpoint refs all resolve in federation/additions (violations empty)',
  S.wirelessDeviceRpcViolations().length === 0 && sum.rpcEndpointRefs >= 20);
check('keyed legs named only: alchemy ETH/Base, helius Solana, values absent',
  S.RPC_FEDERATION_SEAMS.find((r) => r.id === 'seam-ethereum').keyedLeg === 'alchemy-keyed'
  && S.RPC_FEDERATION_SEAMS.find((r) => r.id === 'seam-base').keyedLeg === 'alchemy-keyed'
  && S.RPC_FEDERATION_SEAMS.find((r) => r.id === 'seam-solana').keyedLeg === 'helius-keyed'
  && sum.keyedLegsNamed === 3);
check('rpc read-only methods only; send/sign forbidden on every seam',
  S.RPC_FEDERATION_SEAMS.every((r) => !r.readOnlyMethods.some((m) => /send|sign/i.test(m))
    && r.forbiddenMethods.some((m) => m.includes('eth_sendRawTransaction'))));
const eth = S.RPC_FEDERATION_SEAMS.find((r) => r.id === 'seam-ethereum');
check('rpc derivation: no probe NOT_CONNECTED nulls; failed UNREACHABLE; wrong chain CHAIN_MISMATCH; measured LIVE',
  S.deriveRpcSeamState(eth).state === 'NOT_CONNECTED' && S.deriveRpcSeamState(eth).latencyMs === null
  && S.deriveRpcSeamState(eth, { ok: false, error: 'timeout' }).state === 'UNREACHABLE'
  && S.deriveRpcSeamState(eth, { ok: true, chainIdSeen: 8453 }).state === 'CHAIN_MISMATCH'
  && S.deriveRpcSeamState(eth, { ok: true, chainIdSeen: 1, latencyMs: 120, blockHeight: 123 }).state === 'LIVE_MEASURED');
check('seam module itself makes no fetch/XHR/WebSocket and holds no key material',
  !/fetch\(|XMLHttpRequest|WebSocket|api[_-]?key\s*[:=]\s*['"][^'"]+/i.test(seamSrc));
check('seam package export + web/mobile panels render seams NOT_CONNECTED',
  pkg.includes('"./wireless-device-rpc-seams": "./src/wireless-device-rpc-seams.ts"')
  && panel.includes('DEVICE_WIRELESS_SEAMS') && panel.includes('RPC_FEDERATION_SEAMS')
  && mobile.includes('wireless-device-rpc-seams') && mobile.includes('NOT_CONNECTED'));
check('STAR line honest: all NOT_CONNECTED, no key held, no signing/broadcast',
  S.wirelessDeviceRpcStarLine().includes('all NOT_CONNECTED')
  && S.wirelessDeviceRpcStarLine().includes('no key held')
  && S.wirelessDeviceRpcStarLine().includes('no signing or broadcast'));
report();

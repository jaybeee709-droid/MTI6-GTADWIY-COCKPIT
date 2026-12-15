/* Wireless/RPC depth test. Run: node scripts/wireless-rpc-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wireless-rpc.ts', 'wireless-rpc');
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
report();

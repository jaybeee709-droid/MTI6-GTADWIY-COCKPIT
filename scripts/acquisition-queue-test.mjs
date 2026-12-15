/* Acquisition Queue pins: 8 owner cards (7 keyed seams + wallet
 * public address), env var NAMES only, official https links, keyless
 * probe record, no secret/execution material, mounts present. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Acquisition queue');
const q = await loadBundled('packages/knowledge-data/src/acquisition-queue.ts', 'acquisition-queue');
const seams = await loadBundled('src/live-data-keyed-seams.ts', 'live-data-keyed-seams-acq');

check('8 owner cards', q.ACQUISITION_QUEUE.length === 8, String(q.ACQUISITION_QUEUE.length));
check('orders 1..8 unique', q.ACQUISITION_QUEUE.map((c) => c.order).join() === '1,2,3,4,5,6,7,8');
const keyed = q.ACQUISITION_QUEUE.filter((c) => c.kind === 'KEYED_API');
check('7 keyed cards match KEYED_SEAMS ids',
  keyed.map((c) => c.id).sort().join() === seams.KEYED_SEAMS.map((s) => s.id).sort().join());
check('env vars match seam env vars',
  keyed.every((c) => seams.KEYED_SEAMS.find((s) => s.id === c.id)?.envVar === c.envVar));
check('wallet card first, no env var, public only',
  q.ACQUISITION_QUEUE[0].kind === 'WALLET_PUBLIC_ADDRESS' && q.ACQUISITION_QUEUE[0].envVar === null);
check('all official urls https', q.ACQUISITION_QUEUE.every((c) => c.officialUrl.startsWith('https://')));
check('every card has owner steps', q.ACQUISITION_QUEUE.every((c) => c.ownerSteps.length >= 3));
check('summary derived', JSON.stringify(q.acquisitionQueueSummary()) ===
  JSON.stringify({ ownerCards: 8, keyedCards: 7, keylessWired: 7, probedBlocked: 10 }),
  JSON.stringify(q.acquisitionQueueSummary()));
check('meshtastic wired keyless',
  q.KEYLESS_PROBES.find((p) => p.id === 'meshtastic-hardware')?.state === 'WIRED_KEYLESS');
check('parser counts, drops ids',
  JSON.stringify(q.parseMeshtasticHardware([{ hwModel: 1, architecture: 'esp32' }, { hwModel: 2, architecture: 'nrf52' }, { hwModel: 3, architecture: 'esp32' }, null])) ===
  JSON.stringify({ devices: 3, platforms: 2 }));
check('parser null on garbage', q.parseMeshtasticHardware('x') === null && q.parseMeshtasticHardware([]) === null);

const panel = readFileSync('src/worlds/AcquisitionQueuePanel.tsx', 'utf8');
const mount = readFileSync('src/worlds/BotOperations-panels.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/AcquisitionQueuePanel.tsx', 'utf8');
const registry = readFileSync('packages/knowledge-data/src/acquisition-queue.ts', 'utf8');
check('web mount present', mount.includes('<AcquisitionQueuePanel />'));
check('mobile same registry', mobile.includes('packages/knowledge-data/src/acquisition-queue'));
check('no secret/execution material',
  !/privateKey\s*[:=]|sendTransaction|signTransaction|apiKey\s*[:=]\s*['"]|mnemonic\s*[:=]/.test(panel + registry));
check('44px targets', panel.includes('min-h-[44px]') && mobile.includes('touch.min'));
check('planned queue 11, wiring-first', q.PLANNED_KEYED_QUEUE.length === 11);
report();

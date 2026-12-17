/* Wireless free expansion: catalogue only, no radio/network/account
 * is touched, joined, paired, scanned, or activated. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const M = await loadBundled('src/wireless-free-expansion.ts', 'wireless-free-expansion');
const { check, report } = makeChecks('Wireless free expansion');
const seams = M.WIRELESS_FREE_SEAMS;
const byId = Object.fromEntries(seams.map((s) => [s.id, s]));

check('27 free wireless seams derived', seams.length === 27 && M.WIRELESS_FREE_COUNT === 27);
check('all NOT_CONNECTED/UNMEASURED/UNVERIFIED/DISABLED, $0',
  seams.every((s) => s.status === 'NOT_CONNECTED' && s.healthState === 'UNMEASURED'
    && s.verificationState === 'UNVERIFIED' && s.execution === 'DISABLED' && s.costUsd === 0));
check('every seam owner-explicit, silent activation forbidden',
  seams.every((s) => s.activation === 'OWNER_ONLY_EXPLICIT' && s.silentActivation === 'FORBIDDEN')
  && seams.every((s) => M.canSilentlyActivate(s.id) === false));
check('validator clean', M.wirelessFreeProblems().length === 0);
check('validator catches silent/status/cost drift', (() => {
  const bad = seams.map((s) => ({ ...s }));
  bad[0].silentActivation = 'ALLOWED'; bad[1].status = 'CONNECTED'; bad[2].costUsd = 5;
  return M.wirelessFreeProblems(bad).length >= 3;
})());
const cats = M.wirelessFreeByCategory();
check('categories 6/7/6/4/4 sum to total',
  cats['private-overlay'] === 6 && cats['local-link'] === 7
  && cats['device-radio'] === 6 && cats['iot-radio'] === 4 && cats['free-tool'] === 4
  && Object.values(cats).reduce((a, b) => a + b, 0) === seams.length);
check('named paths present: tailscale/wifi/gps/bluetooth/hotspot/nfc/mdns/wireguard',
  ['tailscale', 'wifi', 'gps', 'bluetooth', 'hotspot', 'nfc', 'mdns', 'wireguard']
    .every((n) => byId[`wireless.free.${n}`]));
check('sensitive radios flagged sensitive',
  ['tailscale', 'gps', 'bluetooth', 'hotspot', 'nfc', 'mdns', 'wireguard', 'wifi-direct']
    .every((n) => byId[`wireless.free.${n}`].sensitive === true));
check('Galaxy A14 named, capability UNVERIFIED unless recorded',
  seams.filter((s) => s.device.includes('Galaxy A14 5G')).length >= 10
  && byId['wireless.free.nfc'].capabilityState === 'UNVERIFIED'
  && byId['wireless.free.wifi'].capabilityState === 'RECORDED');
check('activation checklist is owner steps, unknown id null',
  M.activationChecklist('wireless.free.tailscale').length === 4
  && M.activationChecklist('wireless.free.tailscale')[0].includes('Daniel rules')
  && M.activationChecklist('nope') === null);
const h = M.HOME_INTERNET_RECORD;
check('T-Mobile Home Internet Amplified record, NOT_CONNECTED',
  h.provider === 'T-Mobile' && h.service === 'Home Internet' && h.plan === 'Amplified'
  && h.status === 'NOT_CONNECTED' && h.healthState === 'UNMEASURED'
  && h.verificationState === 'UNVERIFIED' && h.sensitive === true
  && h.activation === 'OWNER_ONLY_EXPLICIT' && h.silentActivation === 'FORBIDDEN');
check('home internet account ending only, no digits recorded',
  h.accountReference.includes('account ending only') && !/\d/.test(h.accountReference));
check('DeepSeek absent', !seams.some((s) => /deepseek/i.test(s.id + s.label)));
const src = readFileSync(path.join(WORKTREE, 'src/wireless-free-expansion.ts'), 'utf8');
check('no network/env/key value in module',
  !/fetch\(|XMLHttpRequest|WebSocket|process\.env|import\.meta\.env/.test(src)
  && !/(\bsk-[A-Za-z0-9]{8,})/.test(src) && !/\b\d{9,}\b/.test(src));

finish(report);

/* Wireless/Tailscale adoption: record only — no tailnet joined,
 * device paired, radio enabled, scan run, or account created. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const M = await loadBundled('src/wireless-tailscale-adoption.ts', 'wireless-tailscale-adoption');
const { check, report } = makeChecks('Wireless Tailscale adoption');

const t = M.TAILSCALE_PERSONAL_SEAM;
check('Tailscale Personal free seam, account scope jaybeee709@gmail.com, $0',
  t.provider === 'Tailscale' && t.plan === 'Personal free' && t.costUsd === 0
  && t.accountScope === 'jaybeee709@gmail.com' && t.signupState === 'QUEUED_NOT_CREATED');
check('Tailscale NOT_CONNECTED/UNMEASURED/UNVERIFIED/DISABLED, owner-explicit, silent forbidden',
  t.status === 'NOT_CONNECTED' && t.healthState === 'UNMEASURED'
  && t.verificationState === 'UNVERIFIED' && t.execution === 'DISABLED'
  && t.activation === 'OWNER_ONLY_EXPLICIT' && t.silentActivation === 'FORBIDDEN'
  && t.sensitive === true && M.canSilentlyActivate(t.id) === false);
check('tailnet name / joined count UNKNOWN null, never 0 or invented',
  t.tailnetName === null && t.joinedDeviceCount === null);

const flow = M.TAILSCALE_DEVICE_JOIN_FLOW;
check('join flow 8 steps, sequential, every step Daniel owner-explicit not started',
  flow.length === 8 && flow.every((s, i) => s.step === i + 1 && s.actor === 'DANIEL'
    && s.approval === 'OWNER_EXPLICIT_REQUIRED'
    && s.state === 'NOT_STARTED_WAITING_OWNER'));
check('join flow covers rule/signup/install/signin/vpn/approve/verify/revoke',
  flow.map((s) => s.id).join(',') ===
    'rule,signup,install,signin,vpn-permission,approve-device,verify-measured,revoke-path');
check('join readiness blocked with no/partial approvals, missing named',
  M.evaluateJoinReadiness().state === 'BLOCKED_WAITING_OWNER'
  && M.evaluateJoinReadiness().missing.length === 8
  && M.evaluateJoinReadiness(['rule', 'signup']).missing.length === 6);
check('full approvals = READY_FOR_OWNER_JOIN, never CONNECTED',
  (() => { const r = M.evaluateJoinReadiness(flow.map((s) => s.id));
    return r.state === 'READY_FOR_OWNER_JOIN' && r.label.includes('NOT_CONNECTED'); })());

const order = M.WIRELESS_CONNECT_ORDER;
check('connect order exact: Tailscale>Wi-Fi>GPS>Bluetooth>hotspot>Wi-Fi Direct>NFC',
  order.map((c) => c.id).join(',') === 'tailscale,wifi,gps,bluetooth,hotspot,wifi-direct,nfc'
  && order.every((c, i) => c.rank === i + 1));
check('connect order all NOT_CONNECTED owner-explicit silent-forbidden',
  order.every((c) => c.status === 'NOT_CONNECTED'
    && c.activation === 'OWNER_ONLY_EXPLICIT' && c.silentActivation === 'FORBIDDEN'
    && c.seamId === `wireless.free.${c.id}` && c.ownerStep.length > 0));
check('sensitive connect entries permission-gated (all but Wi-Fi)',
  order.filter((c) => c.id !== 'wifi').every((c) => c.sensitive && c.permissionGated));

const g = M.GALAXY_A14_CAPABILITY_RECORD;
check('Galaxy A14 5G record: 8 capabilities, all NOT_CONNECTED',
  g.device === 'Galaxy A14 5G' && g.capabilities.length === 8
  && g.capabilities.every((c) => c.status === 'NOT_CONNECTED')
  && g.status === 'NOT_CONNECTED' && g.execution === 'DISABLED');
check('Galaxy recorded wifi/cellular only; tailscale/gps/bt/hotspot/direct/nfc UNVERIFIED',
  g.capabilities.filter((c) => c.capabilityState === 'RECORDED')
    .map((c) => c.id).join(',') === 'wifi,cellular'
  && ['tailscale-client', 'gps', 'bluetooth', 'hotspot', 'wifi-direct', 'nfc']
    .every((id) => g.capabilities.find((c) => c.id === id).capabilityState === 'UNVERIFIED'));

const feats = M.PERMISSION_GATED_FEATURES;
check('7 permission-gated sensitive features, never silently activated',
  feats.length === 7 && feats.every((f) => f.sensitive === true
    && f.silentActivation === 'FORBIDDEN' && f.activation === 'OWNER_ONLY_EXPLICIT'
    && f.status === 'NOT_CONNECTED' && f.permissionState === 'NOT_RECORDED'
    && M.canSilentlyActivateFeature(f.id) === false));
check('permission features cover vpn/gps/bluetooth/hotspot/direct/nfc/discovery',
  feats.map((f) => f.id).join(',') ===
    'tailscale-vpn,gps-location,bluetooth-scan-pair,hotspot,wifi-direct-quick-share,nfc,lan-discovery');

const h = M.HOME_INTERNET_RECORD;
check('T-Mobile Amplified house internet record, NOT_CONNECTED, no digits',
  h.provider === 'T-Mobile' && h.service === 'Home Internet' && h.plan === 'Amplified'
  && h.status === 'NOT_CONNECTED' && !/\d/.test(h.accountReference));

const s = M.wirelessAdoptionSummary();
check('free inventory honest: 27 seams, all NOT_CONNECTED, catalogue connected 0 measured',
  s.freeSeams === 27 && s.notConnected === 27 && s.catalogueConnected === 0
  && s.joinState === 'BLOCKED_WAITING_OWNER' && s.label.includes('NOT_CONNECTED'));
check('validator clean', M.wirelessTailscaleProblems().length === 0);

const panel = readFileSync(path.join(WORKTREE, 'src/worlds/WirelessRpcPanel.tsx'), 'utf8');
check('panel wiring: adoption section, connect order, join flow, Galaxy, house internet',
  panel.includes('wireless-tailscale-adoption') && panel.includes('WIRELESS_CONNECT_ORDER')
  && panel.includes('TAILSCALE_DEVICE_JOIN_FLOW') && panel.includes('GALAXY_A14_CAPABILITY_RECORD')
  && panel.includes('HOME_INTERNET_RECORD') && panel.includes('never silently activated')
  && panel.includes('minHeight: 44'));
const roadmap = readFileSync(path.join(WORKTREE, 'src/settings-roadmap.ts'), 'utf8');
check('settings roadmap wireless items name scope + connect order',
  roadmap.includes('jaybeee709@gmail.com scope')
  && roadmap.includes('Tailscale → Wi-Fi → GPS → Bluetooth → hotspot → Wi-Fi Direct → NFC'));

const src = readFileSync(path.join(WORKTREE, 'src/wireless-tailscale-adoption.ts'), 'utf8');
check('no network/env/key/phone/account digits in module',
  !/fetch\(|XMLHttpRequest|WebSocket|process\.env|import\.meta\.env/.test(src)
  && !/(\bsk-[A-Za-z0-9]{8,})/.test(src) && !/\b\d{7,}\b/.test(src)
  && !/deepseek/i.test(src));

finish(report);

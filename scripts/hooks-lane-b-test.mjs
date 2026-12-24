/* Hooks Lane B test — plain node, no deps.
 * Run: node scripts/hooks-lane-b-test.mjs
 * Fake browser surfaces count every permission/chooser call:
 * detection must call none, choosers must refuse without an
 * owner-tap token, and selection must never connect/open/write.
 * No network, no real device, no credential ceremony. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as B from '../src/hooks-lane-b-index.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let n = 0;
const check = async (name, fn) => { await fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const TAP = { ownerTap: true };
const denied = () => { const e = new Error('no'); e.name = 'NotAllowedError'; throw e; };

function fakeWireless() {
  const calls = { bt: 0, usb: 0, serial: 0, gattConnect: 0, usbOpen: 0,
    serialOpen: 0, nfcScan: 0, nfcWrite: 0 };
  const nav = {
    onLine: true,
    bluetooth: { requestDevice: async () => { calls.bt += 1; return {
      name: 'Test Buds', id: 'persistent-id-must-not-leak',
      gatt: { connected: false,
        connect: async () => { calls.gattConnect += 1; } } }; } },
    usb: { requestDevice: async () => { calls.usb += 1; return {
      vendorId: 0x1234, productId: 0x5678, productName: 'Test USB',
      serialNumber: 'must-not-leak',
      open: async () => { calls.usbOpen += 1; } }; } },
    serial: { requestPort: async () => { calls.serial += 1; return {
      getInfo: () => ({ usbVendorId: 0x2341, usbProductId: 0x0043 }),
      open: async () => { calls.serialOpen += 1; } }; } },
    connection: { effectiveType: '4g', downlink: 10, rtt: 50,
      saveData: false,
      _cb: null,
      addEventListener(t, cb) { this._cb = cb; },
      removeEventListener() { this._cb = null; } },
  };
  class FakeNfc {
    async scan() { calls.nfcScan += 1; }
    async write() { calls.nfcWrite += 1; }
    addEventListener() {}
  }
  return { calls, nav, FakeNfc };
}

await check('registry: 7 hooks answer 4 audit rows, DISABLED, honest', () => {
  assert.deepEqual(B.hooksLaneBProblems(), []);
  assert.equal(B.HOOKS_LANE_B.length, 7);
  assert.ok(B.HOOKS_LANE_B.every((r) => r.hook === 'PRESENT'
    && r.execution === 'DISABLED' && r.stillMissing));
  assert.equal(B.canExecuteTransaction(), false);
  assert.equal(B.HOOKS_LANE_B_EXECUTION, 'DISABLED');
  for (const r of B.HOOKS_LANE_B) {
    for (const p of r.evidence) assert.ok(existsSync(join(ROOT, p)), p);
  }
  // negative controls
  const row = B.HOOKS_LANE_B[0];
  assert.ok(B.hooksLaneBProblems([{ ...row, execution: 'ENABLED' }])
    .some((p) => /DISABLED/.test(p)));
  assert.ok(B.hooksLaneBProblems([row, row]).some((p) => /duplicate/.test(p)));
  assert.ok(B.hooksLaneBProblems([{ ...row, connection: 'LIVE' }])
    .some((p) => /no remote/.test(p)));
});

await check('detection calls NO permission/chooser API', () => {
  const { calls, nav, FakeNfc } = fakeWireless();
  const caps = B.detectWirelessCapabilities(nav, FakeNfc);
  assert.equal(caps.length, 5);
  assert.ok(caps.every((c) => c.present && c.permission === 'NOT_REQUESTED'
    && c.execution === 'DISABLED'));
  assert.equal(caps.find((c) => c.id === 'wireless.bluetooth').connection,
    'NOT_CONNECTED');
  assert.equal(caps.find((c) => c.id === 'wireless.network-information')
    .connection, 'LOCAL_ONLY');
  assert.deepEqual([calls.bt, calls.usb, calls.serial, calls.nfcScan],
    [0, 0, 0, 0]);
  const none = B.detectWirelessCapabilities({}, null);
  assert.ok(none.every((c) => !c.present && c.state === 'UNSUPPORTED'));
});

await check('choosers refuse without owner tap; API never called', async () => {
  const { calls, nav, FakeNfc } = fakeWireless();
  for (const bad of [null, undefined, {}, { ownerTap: false }, true]) {
    assert.equal((await B.requestBluetoothDevice(bad,
      { acceptAllDevices: true }, nav)).state, 'OWNER_TAP_REQUIRED');
    assert.equal((await B.requestUsbDevice(bad, { filters: [] }, nav)).state,
      'OWNER_TAP_REQUIRED');
    assert.equal((await B.requestSerialPort(bad, {}, nav)).state,
      'OWNER_TAP_REQUIRED');
    assert.equal((await B.startNfcScan(bad, {}, FakeNfc)).state,
      'OWNER_TAP_REQUIRED');
  }
  assert.deepEqual([calls.bt, calls.usb, calls.serial, calls.nfcScan],
    [0, 0, 0, 0]);
});

await check('owner-tap selection never connects/opens/writes, no ids leak', async () => {
  const { calls, nav, FakeNfc } = fakeWireless();
  const bt = await B.requestBluetoothDevice(TAP,
    { filters: [{ services: ['battery_service'] }] }, nav);
  assert.equal(bt.state, 'SELECTED_NOT_CONNECTED');
  assert.equal(bt.connected, false);
  assert.equal(bt.deviceName, 'Test Buds');
  assert.ok(!JSON.stringify(bt).includes('persistent-id'));
  const usb = await B.requestUsbDevice(TAP, { filters: [] }, nav);
  assert.equal(usb.state, 'SELECTED_NOT_CONNECTED');
  assert.equal(usb.opened, false);
  assert.ok(!JSON.stringify(usb).includes('must-not-leak'));
  const ser = await B.requestSerialPort(TAP, {}, nav);
  assert.equal(ser.state, 'SELECTED_NOT_CONNECTED');
  assert.equal(ser.opened, false);
  assert.equal(ser.usbVendorId, 0x2341);
  const nfc = await B.startNfcScan(TAP, {}, FakeNfc);
  assert.equal(nfc.state, 'SCANNING_LOCAL');
  assert.equal(nfc.writing, 'DISABLED');
  assert.deepEqual([calls.gattConnect, calls.usbOpen, calls.serialOpen,
    calls.nfcWrite], [0, 0, 0, 0]);
  // guards + denial + unsupported stay honest
  assert.equal((await B.requestBluetoothDevice(TAP, {}, nav)).state, 'REJECTED');
  assert.equal((await B.requestUsbDevice(TAP, {}, nav)).state, 'REJECTED');
  const denyNav = { bluetooth: { requestDevice: denied } };
  assert.equal((await B.requestBluetoothDevice(TAP,
    { acceptAllDevices: true }, denyNav)).state, 'PERMISSION_DENIED');
  assert.equal((await B.requestSerialPort(TAP, {}, {})).state, 'UNSUPPORTED');
  assert.equal((await B.startNfcScan(TAP, {}, null)).state, 'UNSUPPORTED');
});

await check('NetworkInformation: local read, UNKNOWN stays null, subscribe', () => {
  const { nav } = fakeWireless();
  const snap = B.readNetworkInformation(nav);
  assert.equal(snap.state, 'LOCAL');
  assert.equal(snap.connection, 'LOCAL_ONLY');
  assert.equal(snap.effectiveType, '4g');
  assert.equal(snap.downlinkMbps, 10);
  assert.equal(snap.type, null); // absent field = UNKNOWN, not invented
  const bare = B.readNetworkInformation({ onLine: false });
  assert.equal(bare.state, 'UNSUPPORTED');
  assert.equal(bare.online, false);
  assert.equal(bare.downlinkMbps, null); // never 0-faked
  assert.equal(bare.rttMs, null);
  let seen = null;
  const off = B.subscribeNetworkInformation((s) => { seen = s; }, nav);
  nav.connection.effectiveType = '3g';
  nav.connection._cb();
  assert.equal(seen.effectiveType, '3g');
  off();
  assert.equal(nav.connection._cb, null);
  assert.equal(typeof B.subscribeNetworkInformation(() => {}, {}), 'function');
});

await check('passkey seam: capability only, ceremony never attempted', async () => {
  let ceremonyCalls = 0;
  const env = {
    isSecureContext: true,
    PublicKeyCredential: {
      isUserVerifyingPlatformAuthenticatorAvailable: async () => true,
      isConditionalMediationAvailable: async () => false,
    },
    navigator: { credentials: {
      create: async () => { ceremonyCalls += 1; },
      get: async () => { ceremonyCalls += 1; } } },
  };
  const cap = B.detectPasskeyCapability(env);
  assert.equal(cap.present, true);
  assert.equal(cap.state, 'NOT_CONNECTED');
  assert.equal(cap.permission, 'NOT_REQUESTED');
  const chk = await B.checkPasskeyCapability(env);
  assert.equal(chk.platformAuthenticator, true);
  assert.equal(chk.conditionalMediation, false);
  assert.equal(chk.ceremony, 'DISABLED');
  assert.equal(chk.state, 'NOT_CONNECTED');
  assert.equal(B.preparePasskeyCeremony(null, {}).state, 'OWNER_TAP_REQUIRED');
  assert.equal(B.preparePasskeyCeremony(TAP, {}).state, 'SERVER_NOT_CONFIGURED');
  const named = B.preparePasskeyCeremony(TAP,
    { rpId: 'example.invalid', serverChallengePresent: true });
  assert.equal(named.state, 'NOT_CONNECTED'); // still inert without ruling
  assert.equal(named.ceremony, 'DISABLED');
  assert.equal(ceremonyCalls, 0);
  assert.equal(B.detectPasskeyCapability({}).state, 'UNSUPPORTED');
  assert.equal(B.detectPasskeyCapability(
    { isSecureContext: false, PublicKeyCredential: {} }).present, false);
  const unknown = await B.checkPasskeyCapability(
    { isSecureContext: true, PublicKeyCredential: {} });
  assert.equal(unknown.platformAuthenticator, null); // UNKNOWN, not false
});

function fakeOpfs() {
  const calls = { persist: 0 };
  const files = new Map(); // name -> text, inside app dir
  let appDirExists = false;
  const notFound = () => { const e = new Error('nf'); e.name = 'NotFoundError'; return e; };
  const dir = {
    getDirectoryHandle: async () => { throw notFound(); },
    getFileHandle: async (name, opts) => {
      if (!files.has(name) && !opts?.create) throw notFound();
      return {
        getFile: async () => ({ size: (files.get(name) ?? '').length,
          text: async () => files.get(name) ?? '' }),
        createWritable: async () => ({ _buf: '',
          async write(d) { this._buf += d; },
          async close() { files.set(name, this._buf); },
          async abort() {} }),
      };
    },
    removeEntry: async (name) => {
      if (!files.delete(name)) throw notFound();
    },
    keys: async function* () { yield* files.keys(); },
  };
  const nav = { storage: {
    getDirectory: async () => ({
      getDirectoryHandle: async (name, opts) => {
        assert.equal(name, B.OPFS_DIR);
        if (!appDirExists && !opts?.create) throw notFound();
        appDirExists = true;
        return dir;
      },
    }),
    estimate: async () => ({ usage: 123, quota: 4567 }),
    persisted: async () => false,
    persist: async () => { calls.persist += 1; return true; },
  } };
  return { calls, files, nav };
}

await check('OPFS: owner-tap local files, guards, no secrets, LOCAL_ONLY', async () => {
  const { calls, files, nav } = fakeOpfs();
  const cap = B.detectOpfsCapability(nav);
  assert.equal(cap.present, true);
  assert.equal(cap.connection, 'LOCAL_ONLY');
  assert.match(cap.note, /NOT a secure enclave/);
  assert.equal(B.detectOpfsCapability({}).state, 'UNSUPPORTED');
  const est = await B.readStorageEstimate(nav);
  assert.deepEqual([est.usageBytes, est.quotaBytes, est.persisted],
    [123, 4567, false]);
  assert.equal((await B.readStorageEstimate({})).usageBytes, null);
  // no tap: nothing happens, persist never called
  assert.equal((await B.opfsWriteText(null, 'a.txt', 'hi', nav)).state,
    'OWNER_TAP_REQUIRED');
  assert.equal((await B.requestPersistentStorage(null, nav)).state,
    'OWNER_TAP_REQUIRED');
  assert.equal(calls.persist, 0);
  assert.equal(files.size, 0);
  // empty before create: measured zero, not an error
  assert.deepEqual((await B.opfsList(TAP, nav)).names, []);
  const w = await B.opfsWriteText(TAP, 'note.txt', 'hello local', nav);
  assert.equal(w.state, 'LOCAL');
  assert.equal(w.connection, 'LOCAL_ONLY');
  assert.equal((await B.opfsReadText(TAP, 'note.txt', nav)).text, 'hello local');
  assert.deepEqual((await B.opfsList(TAP, nav)).names, ['note.txt']);
  assert.equal((await B.opfsReadText(TAP, 'nope.txt', nav)).state, 'NOT_FOUND');
  // traversal / bad names / secrets / oversize refused, nothing written
  for (const bad of ['../evil', 'a/b', '..', '', '.hidden', 'a..b']) {
    assert.equal((await B.opfsWriteText(TAP, bad, 'x', nav)).state,
      'REJECTED', bad);
  }
  const secret = '-----BEGIN PRIVATE KEY-----\nabc';
  assert.equal((await B.opfsWriteText(TAP, 'k.txt', secret, nav)).state,
    'REJECTED');
  assert.ok(!files.has('k.txt'));
  assert.equal((await B.opfsWriteText(TAP, 'big.txt',
    'x'.repeat(B.OPFS_MAX_BYTES + 1), nav)).state, 'REJECTED');
  assert.equal((await B.opfsDelete(TAP, 'note.txt', nav)).state, 'LOCAL');
  assert.equal((await B.opfsDelete(TAP, 'note.txt', nav)).state, 'NOT_FOUND');
  const p = await B.requestPersistentStorage(TAP, nav);
  assert.equal(p.persisted, true);
  assert.equal(calls.persist, 1);
});

await check('source scan: no ceremony/connect/open/send paths in lane', () => {
  const files = ['hooks-lane-b-core.ts', 'hooks-lane-b-wireless.ts',
    'hooks-lane-b-auth.ts', 'hooks-lane-b-storage.ts',
    'hooks-lane-b-index.ts'];
  const src = files.map((f) => readFileSync(join(ROOT, 'src', f), 'utf8'))
    .join('\n');
  assert.doesNotMatch(src, /credentials\.(create|get)\s*\(/);
  assert.doesNotMatch(src, /\.gatt\.connect|gatt\?\.connect/);
  assert.doesNotMatch(src, /eth_send|sendTransaction|signTransaction/);
  assert.doesNotMatch(src, /sk-[A-Za-z0-9]{16,}|Bearer\s+[A-Za-z0-9._-]{20,}/);
  assert.match(src, /OWNER_TAP_REQUIRED/);
  assert.match(src, /NOT_CONNECTED/);
  assert.match(src, /execution: 'DISABLED'/);
});

console.log(`\nhooks-lane-b: ${n}/${n} checks passed, ` +
  `${B.HOOKS_LANE_B.length} hooks built (capability/LOCAL, ` +
  'NOT_CONNECTED, execution DISABLED)');

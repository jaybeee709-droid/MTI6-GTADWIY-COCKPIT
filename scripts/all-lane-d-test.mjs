/* Lane D room-hologram-ar: executed logic via esbuild bundle.
 * Pins: in-page hologram != room AR, capability UNMEASURED until
 * probed, session refused (requestSession never called) without
 * measured support AND Daniel's explicit tap, fallback always the
 * labelled in-page hologram, execution DISABLED throughout. */
import assert from 'node:assert';
import { buildSync } from 'esbuild';

const out = buildSync({
  entryPoints: [new URL('../src/all-lane-d-room-hologram-ar.ts', import.meta.url).pathname],
  bundle: true, format: 'esm', write: false, logLevel: 'silent',
}).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(out)}`);

let n = 0;
const ok = (c, l) => { assert(c, l); n++; };

// Truth + fallback honesty
ok(m.validateRoomHologramAr().length === 0, 'validate clean');
ok(m.ROOM_HOLOGRAM_AR_TRUTH.inPageHologramIsRoomAr === false, 'in-page != room AR');
ok(m.ROOM_HOLOGRAM_AR_TRUTH.arHologramDevice === 'NOT_CONNECTED', 'no device claimed');
ok(m.ROOM_HOLOGRAM_AR_TRUTH.deviceCapabilityDefault === 'UNMEASURED', 'capability UNMEASURED by default');
ok(m.ROOM_HOLOGRAM_AR_TRUTH.execution === 'DISABLED', 'execution DISABLED');
ok(m.ROOM_HOLOGRAM_AR_TRUTH.autoStart === false, 'no auto-start');
const fb = m.inPageHologramFallback();
ok(fb.mode === 'HOLOGRAM' && fb.isRoomAr === false && fb.usesCameraOrSensors === false, 'fallback flags honest');
ok(fb.label.includes('not room AR'), 'fallback label honest');

// Capability probing (injected navigator.xr only)
ok((await m.measureRoomArCapability()).status === 'UNMEASURED', 'no navigator -> UNMEASURED');
ok((await m.measureRoomArCapability(null)).status === 'UNMEASURED', 'null navigator -> UNMEASURED');
ok((await m.measureRoomArCapability({})).status === 'UNSUPPORTED', 'no xr -> measured UNSUPPORTED');
ok((await m.measureRoomArCapability({ xr: null })).status === 'UNSUPPORTED', 'xr null -> UNSUPPORTED');
ok((await m.measureRoomArCapability({ xr: {} })).status === 'UNKNOWN', 'xr without probe -> UNKNOWN');
ok((await m.measureRoomArCapability(
  { xr: { isSessionSupported: async () => { throw new Error('x'); } } },
)).status === 'UNKNOWN', 'probe error -> UNKNOWN, not unsupported');
let probedMode = null;
const supported = await m.measureRoomArCapability({
  xr: { isSessionSupported: async (mode) => { probedMode = mode; return true; } },
});
ok(supported.status === 'SUPPORTED_MEASURED' && supported.measuredSupported === true, 'true -> SUPPORTED_MEASURED');
ok(probedMode === 'immersive-ar', 'probes immersive-ar');
const unsupported = await m.measureRoomArCapability({
  xr: { isSessionSupported: async () => false },
});
ok(unsupported.status === 'UNSUPPORTED' && unsupported.measuredSupported === false, 'false -> UNSUPPORTED');
ok((await m.measureRoomArCapability(
  { xr: { isSessionSupported: async () => true } }, { isSecureContext: false },
)).status === 'UNSUPPORTED', 'insecure context -> UNSUPPORTED');

// Gate: refusal never calls requestSession
const spyNav = () => {
  const s = { calls: 0, nav: null };
  s.nav = { xr: { requestSession: async () => { s.calls++; return { fake: 'session' }; } } };
  return s;
};
for (const [cap, tap, refusal, label] of [
  [m.UNMEASURED_ROOM_AR_CAPABILITY, true, 'CAPABILITY_UNMEASURED', 'unmeasured+tap refused'],
  [unsupported, true, 'CAPABILITY_UNSUPPORTED', 'unsupported+tap refused'],
  [{ status: 'UNKNOWN', reason: '', sessionMode: 'immersive-ar', measuredSupported: false }, true, 'CAPABILITY_UNKNOWN', 'unknown+tap refused'],
  [supported, false, 'OWNER_TAP_REQUIRED', 'supported, no tap refused'],
  [supported, undefined, 'OWNER_TAP_REQUIRED', 'supported, tap undefined refused'],
  [supported, 'yes', 'OWNER_TAP_REQUIRED', 'truthy string is not a tap'],
  [supported, 1, 'OWNER_TAP_REQUIRED', 'truthy number is not a tap'],
]) {
  const s = spyNav();
  const r = await m.requestRoomArSession({ capability: cap, ownerTap: tap, nav: s.nav });
  ok(r.ok === false && r.session === null && r.refusal === refusal, label);
  ok(s.calls === 0, `${label}: requestSession not called`);
  ok(r.fallback.isRoomAr === false && r.fallback.mode === 'HOLOGRAM', `${label}: in-page fallback`);
  ok(r.execution === 'DISABLED', `${label}: execution DISABLED`);
}

// Measured support + explicit tap: exactly one request, opaque session
const s2 = spyNav();
const granted = await m.requestRoomArSession({ capability: supported, ownerTap: true, nav: s2.nav });
ok(granted.ok === true && granted.session.fake === 'session' && s2.calls === 1, 'tap+support opens session once');
ok(granted.execution === 'DISABLED', 'execution DISABLED even with session');

// Tap+support but xr vanished / browser declines: honest refusal + fallback
const noXr = await m.requestRoomArSession({ capability: supported, ownerTap: true, nav: {} });
ok(noXr.ok === false && noXr.refusal === 'XR_UNAVAILABLE' && noXr.fallback.isRoomAr === false, 'xr gone refused');
const denied = await m.requestRoomArSession({
  capability: supported, ownerTap: true,
  nav: { xr: { requestSession: async () => { throw new Error('denied'); } } },
});
ok(denied.ok === false && denied.refusal === 'SESSION_REQUEST_FAILED' && denied.session === null, 'browser denial reported, not retried');
ok(denied.fallback.label.includes('not room AR'), 'denial falls back to labelled in-page hologram');

console.log(`all-lane-d room-hologram-ar ${n}/${n} passed`);

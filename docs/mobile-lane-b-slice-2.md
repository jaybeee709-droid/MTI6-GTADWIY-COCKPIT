# Mobile Lane B Slice 2 — Encrypted MMKV + Development Build (2026-12-11)

Status: **BUILT on development; EAS build / Galaxy install / restart
proof PENDING Daniel.** Daniel's GO (2026-12-11): recommended bundle —
EAS route, application ID `com.mti6.cockpit`, MMKV encrypted with the
key in expo-secure-store. Review package:
`MOBILE-LANE-B-SLICE-2-REVIEW-2026-12-11.md` (goal files). Follow-up to
the Save Record 2026-12-09 Lane B item; slice 1 landed `c67a5364`.

## What landed

- `mobile/package.json` / `package-lock.json` — `react-native-mmkv`
  ^4.3.2 and `expo-dev-client` ~58.0.23 (pinned by `expo install` for
  SDK 58), plus two necessary companions the review scope did not name:
  `react-native-nitro-modules` ^0.37.2 (MMKV v4's peer; must be a direct
  dependency for native autolinking) and `expo-crypto` ~58.0.9 (secure
  random generation of the MMKV encryption key).
- `mobile/app.json` — `android.package` and `ios.bundleIdentifier` both
  `com.mti6.cockpit`; `expo-dev-client` plugin registered. The ID is
  effectively permanent once installed.
- `mobile/eas.json` — `development` profile only: development client,
  internal distribution, Android APK. **No EAS `projectId` is faked**:
  Daniel's Expo sign-in and `eas init` are still pending, so no EAS
  build has run and none is claimed.
- `mobile/src/storage/adapter.ts` — kv flips to encrypted MMKV behind
  the same seam:
  - Guarded native load; `PERSISTED_NATIVE` only after MMKV opens with
    `isEncrypted === true`, the schema-version key checks out, and a
    write/read/remove probe succeeds on this device.
  - AES-256 with a device-generated 32-char key (192 bits of entropy
    from expo-crypto), stored only in expo-secure-store
    (`mti6.mmkv.kv.encryptionKey.v1`), never in chat/git/logs. Key loss
    = kv unreadable (acceptable: settings/quota/thread are
    re-creatable; records stay in SQLite). A malformed stored key is
    never overwritten blindly.
  - No SecureStore key custody → **no unencrypted downgrade**: kv stays
    `SESSION_ONLY_NOT_PERSISTED`. Same honest fallback in Expo Go
    (MMKV native module absent), web (the browser-storage MMKV shim is
    explicitly refused as "native"), and the Node harness.
  - A native kv failure after a good probe flips the layer back to
    session-only for the session instead of splitting writes silently;
    session-shadow values win reads.
  - Secret-shaped key refusal outside `secrets` is unchanged, verbatim.
    MMKV never holds provider keys or session tokens. SecureStore's
    only tenant is the device-generated MMKV key; it still
    authenticates nothing and holds no provider keys.
  - Zustand persist rides the kv seam: `createSessionStore(initial,
    { persistKey })` persists through kv (encrypted MMKV in a
    development build, session Map elsewhere); unnamed stores stay
    in-memory; a secret-shaped persistKey never persists. The STAR
    thread uses `persistKey: 'star-thread-v1'` and its caption reports
    the measured state. `REACTIVE_LAYER` / `reactiveLayerStatus()`
    mirror the measured kv state.
- `scripts/mobile-lane-b-slice2-test.mjs` — new harness (deps, app ID,
  EAS profile, measured fallback labels, secret refusal, Zustand
  persist rehydration through the seam, source audits). The slice-1
  harness's "MMKV not installed yet" assertions were updated to the
  slice-2 reality; `scripts/workforce-test-helpers.mjs` now externalizes
  the new native modules for Node bundling, same as sqlite/secure-store.

## Explicitly not done / not claimed

- No EAS build has run. Daniel's Expo sign-in, `eas init` (projectId),
  the development-build install on his Galaxy, and the restart proof
  (write kv + STAR thread + a record → force-stop → relaunch → read
  back) are all still pending. Until then, on-device persistence is
  **not proven** and `PERSISTED_NATIVE` is a measured-at-runtime label,
  not a claim made here.
- Expo Go state does not migrate into the development build; quota
  ledger and thread start fresh there. Durable still ≠ backed up: no
  sync/backup exists.
- Out of scope, untouched: sync/backup, provider keys on device,
  secrets content beyond the MMKV key, canonical-data copies, any
  web/Netlify/DNS change, main/production (untouched at `f785c45a`).

## Verification (this build)

Mobile `tsc --noEmit`, Expo export iOS + Android, web build, route
smoke 83/83, slice-1 + slice-2 harnesses — results recorded in the
build report for the commit that carries this note. Expo export proves
the JS bundles; it does not prove the native MMKV module links or runs
— only the EAS development build on the Galaxy proves that.

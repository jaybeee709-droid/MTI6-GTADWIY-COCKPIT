# Galaxy persistence proof — prep + exact Daniel steps (2026-12-15)

Status: **PREP ONLY. Nothing here is proven.** No EAS build has run, no
install on Daniel's Galaxy A14 5G is claimed, and no restart persistence
is claimed. This doc exists so the proof, when Daniel chooses to run it,
is one sitting with no guessing. Background: `docs/mobile-lane-b-slice-2.md`
(Lane B slice 2: encrypted MMKV kv + expo-sqlite records +
expo-secure-store secrets, measured labels only).

## What the proof must establish (and what it must not claim)

- kv (encrypted MMKV), records (expo-sqlite), secrets (expo-secure-store)
  each report `PERSISTED_NATIVE` **on the Galaxy, in the development
  build** — that label only appears after the native backend opened and
  probed on-device (`mobile/src/storage/adapter.ts`).
- A value written before a force-stop is still there after relaunch
  (the STAR thread rides kv via Zustand persist, `star-thread-v1`).
- It does **not** prove backup/sync (none exists; uninstall destroys
  on-device data), does not migrate Expo Go state (thread/quota start
  fresh in the development build), and does not connect any provider,
  wallet, or runtime.

## Preconditions (Daniel-only steps, in order)

1. **Expo account sign-in is Daniel's.** No credentials in chat, git, or
   this doc. `eas init` (creates the real EAS `projectId`) has not run;
   no projectId is faked in `mobile/app.json` / `mobile/eas.json`.
2. Application ID is already ruled and set: `com.mti6.cockpit`
   (`mobile/app.json`). It is effectively permanent once installed —
   do not change it during the proof.
3. Build profile already exists: `development` in `mobile/eas.json`
   (development client, internal distribution, Android APK). No new
   profile, no production build, no store submission is part of this.
4. The build must come from a reviewed commit on `development`
   (MAP → REVIEW → AUTHORIZE → BUILD → VERIFY IN PREVIEW still applies;
   this doc authorizes nothing by itself).

## Exact steps for Daniel

### A. Build + install (once)

1. Sign in to Expo (Daniel, on his own account).
2. Run `eas init` in `mobile/` once, so the real `projectId` is written
   by EAS itself — never hand-typed or invented.
3. Run the `development` profile Android build
   (`eas build --profile development --platform android`).
4. Install the resulting APK on the Galaxy A14 5G (internal
   distribution link/QR from EAS). If Android asks to allow installs
   from that source, that approval is Daniel's tap.
5. Open **MTI6 Mobile Cockpit**. It is a development build, not Expo
   Go — if it opens inside Expo Go, stop: MMKV cannot load there and
   every label will honestly read session-only.

### B. Measured labels before writing anything

6. Open **Deck → Settings**. Read the three storage rows verbatim:
   `Storage · kv (MMKV encrypted)`, `Storage · records (expo-sqlite)`,
   `Storage · secrets (expo-secure-store)`.
   - Expected in the development build: all three `PERSISTED_NATIVE`.
   - If kv reads `SESSION_ONLY_NOT_PERSISTED`, stop and report the exact
     row text — do not work around it; that means SecureStore key
     custody or the MMKV native module did not open, and the adapter
     refuses an unencrypted downgrade by design.
   - Cross-check the same rows in **Deck → Cockpit Status**
     (Storage — measured on this device). They must agree.
7. Screenshot or copy those three rows exactly (labels only — no keys,
   no account screens).

### C. Write a value that must survive

8. Open STAR and send one distinctive message, e.g.
   `galaxy proof <today's date>`. Wait for STAR's reply so the thread
   turn is stored.
9. Read the STAR storage caption: it must say the thread
   "persists in encrypted MMKV on this device (restart proof pending)".
   If it says session-only, stop — step B already failed.
10. (Optional, records layer) If an Opportunities record already exists,
    note its label; do not create financial data just for this proof.

### D. Force-stop + relaunch (the actual proof)

11. Android Settings → Apps → MTI6 Mobile Cockpit → **Force stop**.
    (Swiping the card away is not enough; force-stop is the proof.)
12. Relaunch the app from the launcher.
13. Open STAR: the `galaxy proof …` turn from step 8 must still be in
    the thread. That is kv persistence proven for that value.
14. Re-read **Settings** storage rows: still `PERSISTED_NATIVE` ×3.
15. (Optional) Restart the phone itself and repeat steps 12–14 for the
    stronger proof. Force-stop proof is the minimum bar.

### E. Report back (exact evidence, nothing more)

16. Send: (a) the three Settings storage rows before and after,
    (b) whether the STAR proof turn survived force-stop (and phone
    restart if done), (c) app version/build shown by EAS, (d) any row
    that did **not** read `PERSISTED_NATIVE`, verbatim.
17. Never send: Expo password, any key/token, SecureStore contents, or
    screenshots of account/security screens. The MMKV encryption key is
    device-generated and must never leave the phone.

## Failure reading (honest states, no retries that fake it)

- `SESSION_ONLY_NOT_PERSISTED` in the development build = native layer
  did not open on this device. It is a finding, not a setting to flip.
- `UNAVAILABLE_NATIVE_MODULE` on secrets = SecureStore absent; kv must
  then also stay session-only (no unencrypted fallback, by design).
- Thread missing after relaunch with `PERSISTED_NATIVE` rows = kv write
  path defect; report verbatim, do not re-run until reviewed.
- Expo Go results prove nothing about native persistence either way.

## Explicitly not part of this proof

No push, no main/production, no EAS production build, no store listing,
no provider keys on device, no wallet/financial connection, no sync or
backup claim, no new account creation beyond Daniel's own Expo sign-in.

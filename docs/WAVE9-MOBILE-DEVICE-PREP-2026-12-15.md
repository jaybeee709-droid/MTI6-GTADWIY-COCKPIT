# Wave 9 — Mobile Lane B slice 2 prep + Galaxy proof prep (2026-12-15)

Status: **PREP ONLY. Nothing here is proven, installed, or decided.**
Base: `e2056f6` (Wave 5 integration). This doc + its checker
(`scripts/wave9-mobile-device-prep-test.mjs`) pin the exact current
state so the owner proof, whenever Daniel chooses to run it, is one
sitting with no guessing and no label drift between docs and code.
Background: `docs/mobile-lane-b-slice-2.md` (slice 2 build record) and
`docs/GALAXY-PERSISTENCE-PROOF-PREP-2026-12-15.md` (first prep pass).
Where this doc and the earlier prep differ on navigation/labels, this
doc was re-verified against the code at `e2056f6` and wins.

## Decisions explicitly NOT made here

- **No development-build install decision.** Whether/when Daniel runs
  an EAS development build and installs it on his Galaxy A14 5G is
  Daniel's call, unmade in Wave 9. Nothing in this lane starts a
  build, an install, or an account step.
- **No MMKV install in Wave 9.** `react-native-mmkv` is already in
  `mobile/package.json` from Daniel's 2026-12-11 GO (slice 2, with
  `react-native-nitro-modules`, `expo-dev-client`, `expo-crypto`).
  Wave 9 adds no dependency and changes no version. "Installed in the
  repo" is not "installed on the Galaxy" and not "proven on device".
- No EAS `projectId` exists or is faked (`mobile/app.json` has no
  `extra.eas.projectId`); `eas init` remains Daniel's step.
- No push, main, PR #1, production, money, secrets, or account action.
  Financial execution stays **DISABLED**; no provider key lives on
  device (keys stay server-side; SecureStore's only tenant is the
  device-generated MMKV encryption key).

## Slice 2 state at e2056f6 (verified, not assumed)

- `mobile/src/storage/adapter.ts` — kv → encrypted MMKV (AES-256, key
  generated on-device via expo-crypto, held only in expo-secure-store
  as `mti6.mmkv.kv.encryptionKey.v1`), records → expo-sqlite, secrets
  → expo-secure-store, reactive → Zustand persist over the kv seam.
  A layer reports `PERSISTED_NATIVE` only after its native backend
  opened and probed on that device; otherwise
  `SESSION_ONLY_NOT_PERSISTED` (kv/records) or
  `UNAVAILABLE_NATIVE_MODULE` (secrets). No unencrypted MMKV downgrade
  exists: without SecureStore key custody, kv stays session-only.
- `mobile/app.json` — name `MTI6 Mobile Cockpit`, Android package and
  iOS bundle ID both `com.mti6.cockpit` (effectively permanent once
  installed; do not change during the proof), plugins expo-sqlite,
  expo-secure-store, expo-dev-client.
- `mobile/eas.json` — exactly one profile: `development`
  (developmentClient, internal distribution, Android APK). No preview
  or production profile exists; adding one is a separate decision.
- Harnesses at this base: `mobile-lane-b-slice1` 30/30,
  `mobile-lane-b-slice2` 43/43, mobile parity matrix `--check` pass.
  These run in Node, where native modules are absent/refused — they
  prove the honest fallback, never on-device persistence.
- Mobile parity 23/25 sections, 51 component files (Wave 5 counts).
  Parity is structure, not device proof.

## Exact owner steps (only when Daniel decides to run the proof)

### A. Build + install (once, Daniel's account, Daniel's taps)

1. Sign in to Expo on Daniel's own account. No credentials in chat,
   git, or any doc.
2. In `mobile/`, run `eas init` once so EAS itself writes the real
   `projectId` — never hand-typed or invented.
3. Build the existing profile only:
   `eas build --profile development --platform android`.
4. Install the resulting APK on the Galaxy A14 5G from the EAS
   internal-distribution link/QR. If Android asks to allow installs
   from that source, that approval is Daniel's tap.
5. Open **MTI6 Mobile Cockpit** from the launcher. If it opens inside
   Expo Go, stop: MMKV cannot load there and every label will
   honestly read session-only. Expo Go results prove nothing either
   way.

### B. Read the measured labels before writing anything

6. Tap the **Deck** tab (☰, bottom bar on phone; left rail on
   tablet), then tap **Settings** in the section list. Read the three
   storage rows exactly as rendered — label, then state:
   - `Storage · kv (MMKV encrypted)` → state
   - `Storage · records (expo-sqlite)` → state
   - `Storage · secrets (expo-secure-store)` → state
   Expected in the development build: all three `PERSISTED_NATIVE`.
   If kv reads `SESSION_ONLY_NOT_PERSISTED`, stop and report the row
   verbatim — do not work around it; SecureStore key custody or the
   MMKV native module did not open, and the adapter refuses an
   unencrypted downgrade by design.
7. Cross-check: back to **Deck**, tap **Cockpit Status**, heading
   `Storage — measured on this device`. Its rows drop the `Storage ·`
   prefix (`kv (MMKV encrypted)`, `records (expo-sqlite)`,
   `secrets (expo-secure-store)`) and add a fourth row,
   `Reactive store (Zustand)`, which must mirror the kv state. All
   states must agree with Settings.
8. Screenshot or copy those rows exactly (labels/states only — no
   keys, no account screens).

### C. Write a value that must survive

9. Tap the floating ✨ STAR launcher (present above every screen) and
   send one distinctive message, e.g. `galaxy proof <today's date>`.
   Wait for STAR's reply so the thread turn is stored. The thread
   rides kv via Zustand persist (`star-thread-v1`).
10. Read the STAR storage caption under the thread. In the
    development build it must end: thread "persists in encrypted
    MMKV on this device (restart proof pending)." If it says
    "is session-only here, not persisted (development build
    required)", stop — step B already failed.
11. Do not create financial data for this proof. Balances stay
    UNAVAILABLE and execution DISABLED throughout.

### D. Force-stop + relaunch (the actual proof)

12. Android Settings → Apps → MTI6 Mobile Cockpit → **Force stop**.
    Swiping the card away is not enough; force-stop is the proof.
13. Relaunch from the launcher, open STAR via the ✨ launcher: the
    `galaxy proof …` turn from step 9 must still be in the thread.
    That is kv persistence proven for that value — nothing more.
14. Re-read **Deck → Settings** storage rows: still
    `PERSISTED_NATIVE` ×3, and **Deck → Cockpit Status** agrees.
15. Optional stronger proof: restart the phone itself and repeat
    steps 13–14. Force-stop is the minimum bar.

### E. Report back (exact evidence, nothing more)

16. Send: (a) the three Settings rows before and after, (b) whether
    the STAR proof turn survived force-stop (and phone restart if
    done), (c) the EAS build ID/version shown by EAS, (d) any row
    that did not read `PERSISTED_NATIVE`, verbatim.
17. Never send: Expo password, any key/token, SecureStore contents,
    or screenshots of account/security screens. The MMKV encryption
    key is device-generated and must never leave the phone.

Evidence template (copy, fill, send):

```text
Galaxy proof — MTI6 Mobile Cockpit (com.mti6.cockpit)
EAS build: <build id / version>
Before force-stop:
  Storage · kv (MMKV encrypted) = <state>
  Storage · records (expo-sqlite) = <state>
  Storage · secrets (expo-secure-store) = <state>
  Reactive store (Zustand) = <state>
STAR proof turn sent: galaxy proof <date>; caption read: <exact caption>
After force-stop + relaunch:
  STAR proof turn present: yes/no
  Storage rows again: kv=<state> records=<state> secrets=<state>
Phone restart repeated: yes/no; turn present: yes/no/not run
Anything not PERSISTED_NATIVE, verbatim: <row or "none">
```

## Failure reading (honest states, no retries that fake it)

- `SESSION_ONLY_NOT_PERSISTED` in the development build = the native
  layer did not open on this device. It is a finding, not a setting
  to flip; there is no unencrypted fallback to enable.
- `UNAVAILABLE_NATIVE_MODULE` on secrets = SecureStore absent; kv
  must then also stay session-only (no key custody, by design).
- Thread missing after relaunch while rows read `PERSISTED_NATIVE` =
  kv write-path defect; report verbatim, do not re-run until
  reviewed.
- Settings and Cockpit Status disagreeing = label defect; report
  both screens verbatim.
- Uninstall destroys on-device data (no backup/sync exists), and
  Expo Go state does not migrate into the development build — thread
  and quota start fresh there. Neither is a failure of this proof.

## Checker

`node scripts/wave9-mobile-device-prep-test.mjs` pins this doc to the
code: exact Settings/Cockpit Status row labels, Deck tab title, STAR
caption + persistKey, app ID, development-only EAS profile, no faked
projectId, adapter honesty strings, the non-decisions above, and the
absence of overclaim phrases ("persistence proven", "installed on
the Galaxy", "EAS build has run" as a positive claim) across the
mobile docs/README. If a label changes in code, this checker fails
until the owner steps are updated to match — that is its job.

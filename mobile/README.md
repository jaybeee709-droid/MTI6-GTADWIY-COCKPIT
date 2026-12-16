# MTI6 Mobile Cockpit

A phone/tablet-native interface for the MTI6-GTADWIY-COCKPIT platform,
built with React Native + Expo (TypeScript, Expo SDK 58). The web
cockpit (React + Vite at the repo root) and this app are two interfaces
into the same platform; canonical data lives once in
`packages/knowledge-data` and both surfaces import it — mobile does not
copy taxonomy or entity records.

Parity census (derived from code, not hand-counted):
`node scripts/mobile-parity-matrix.mjs` from the repo root;
guard: `node scripts/mobile-parity-matrix.mjs --check`.
See `docs/MOBILE-PARITY-MATRIX-2026-12-15.md`.

## What it contains

- Navigation to 25 canonical sections (4 content tabs + 21 stack):
  World Globe, Crypto World, Bot Operations / TRIBES, Opportunities,
  Earnings, Positions & Assets, Encyclopedia, Operations,
  Accounts & Finance, Security, GTADWIY, Knowledge, Urban Wallet,
  Mission Control Tasks, Mission Control Projects (same Mission
  Control panel as Operations, boards NO_DATA), Cockpit Status
  (derived census + measured storage), Crypto Workspaces
  (recorded coverage, activity UNMEASURED), Resource Tracker
  (provider registry, usage/health UNKNOWN), Bot Profile
  (identities recorded, assignments NOT_CONNECTED), Money Radar
  (stored scan read-only, feeds NOT_CONNECTED until a scan runs),
  Opportunity Dashboard (pipeline counts measured on device, costs
  UNKNOWN, ends at PREPARED), Crypto Market (observation-only
  prices, NO_DATA until a read lands), Web — Bot Work (queue /
  harvest / knowledge NOT_CONNECTED, activity UNMEASURED, no
  fetch or input), Data Analytics (24h change over the L3 price
  read, every other panel NO_DATA / NOT_CONNECTED / UNKNOWN /
  UNMEASURED), Settings.
  (The navigator also has Sections/Deck container screens, not
  counted as sections; 26 screen files total. Dedicated parity
  25/25 web worlds — no remaining gaps; DEDICATED is structure,
  not live data.)
- Shared-data panels across those sections (51 component files),
  importing the same `packages/knowledge-data` modules web reads.
- STAR local brain, labelled DEMO: deterministic answers from canonical
  records on-device. No AI model, gateway, or Runtime is connected.
- Money Radar observation-only price reads through the server proxy
  (no provider key on device). Unconfigured/failed reads are
  AUTH_REQUIRED / NO_DATA — never a fabricated or zero price.
- Lane B storage adapter (`src/storage/adapter.ts`): kv / records /
  secrets behind one seam, each reporting its MEASURED state
  (PERSISTED_NATIVE only after a native probe opened on this device;
  SESSION_ONLY_NOT_PERSISTED / UNAVAILABLE_NATIVE_MODULE otherwise).
  Settings surfaces those states verbatim.

## What is not connected — honestly

- **No financial authority.** Balances are UNAVAILABLE, execution is
  DISABLED, and no earnings, positions, or telemetry are invented.
  Unavailable is never shown as zero.
- **No worker runtime.** Bot Operations shows recorded identities and
  structure; live worker activity is not claimed.
- **No globe engine claim.** The home globe is a stylised visual shell
  over recorded layers; unconnected layers read NOT_CONNECTED.
- **No on-device proof claimed.** An EAS development-build profile is
  configured (`eas.json`, `com.mti6.cockpit`), but no native build,
  Galaxy install, or restart-persistence proof is claimed here — that
  proof is Daniel's, on his Galaxy.

## Run it

```sh
cd mobile
npm install
npm start          # Expo dev server (Expo Go / emulator)
npm run typecheck  # tsc --noEmit
npx expo export --platform web   # compile proof / web bundle
```

No credentials are stored in this app or repo; provider keys stay
server-side.

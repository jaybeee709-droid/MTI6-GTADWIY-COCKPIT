# Cloud Memory Pipeline (owner Dec 22, 2026)

Owner: "Memory on cloud not device I guess on cause space" → "Ok great let's build those right."

## Built
- Primary: Netlify Blobs store `mti6-cloud-memory` via gateway actions
  `memory.status/save/load/clear` — already part of this Netlify site,
  no new account, no card, no key to paste.
- Fallbacks catalogued NOT_CONNECTED: Cloudflare D1 + Worker, Supabase
  (free/no-card; owner signup tap only if ever needed). R2 excluded (card).
- Client `src/cloud-memory.ts`: allowlist snapshot (messenger, world,
  bot memory, lessons, assistant sessions, availability, controls;
  never owner-lock/grants/secret-named keys), AES-GCM encrypted on
  device with PBKDF2 passphrase-derived key. Passphrase/key never
  leave the device; cloud holds ciphertext only; write proof hashed
  server-side, wrong proof cannot overwrite/clear; stale saves refused.
- Messenger panel: ☁️ CLOUD MEMORY, passphrase box, SAVE/LOAD/CLEAR
  56px one-tap. CONNECTED only after a real round-trip; NO_DATA empty
  vault; NOT_CONNECTED on failure — never faked.
- Device keeps a small cache only; IndexedDB stays v3.

## Owner next tap
Open Messenger → CLOUD MEMORY → set passphrase (8+, remember it —
without it cloud memory cannot be read, by design) → SAVE TO CLOUD.
On another device: same passphrase → LOAD FROM CLOUD.

## Owed
Live round-trip proof on preview after push; Netlify credit usage
check (Blobs draws shared pool — monitor); passkey auth upgrade
ruling for a future lane.

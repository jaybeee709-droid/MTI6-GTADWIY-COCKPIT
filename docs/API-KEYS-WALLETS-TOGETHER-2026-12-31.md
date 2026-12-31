# MTI6 — API keys + wallets, together queue (2026-12-31)

Owner direction Dec 31, 2026: "do api keys and wallets with me."
Together means: Muse brings the exact screen and names ONE field/tap
at a time; Daniel does every password, terms-accept, phone-code,
card, key-copy/paste, and wallet-creation step himself; Muse verifies
presence/proof after. Prep only in this doc — no signup, key creation,
wallet creation/install, or signing was done to write it.

State: development `2f6e163`, main `f785c45` untouched, PR #1 HOLD,
execution DISABLED, no Drive/email save until 97%. Registry mirror:
`src/api-keys-wallets-together-queue.ts` (12 rows, order = this doc).
Builds on `src/free-signup-queue.ts` and
`docs/WHAT-WE-NEED-TO-GET-2026-12-30.md`; not a duplicate catalogue.

Standing rules every row: check existing account (all connected
Gmails + vault) before any signup, no duplicates; secret VALUES never
in chat, files, logs, or repo — env NAMES only, Daniel pastes
dashboard → Netlify himself; free-first, email-only-or-skip;
429/402 = hard stop, no retry, no auto-upgrade; one dated probe,
promote only to CONNECTION_TESTED; UNKNOWN never zero; bots prepare,
Daniel approves and signs; EXECUTE rung not enabled.

## Queue, in order — retire each before showing the next

| # | Provider | State | Daniel's one tap | Env name | Proof |
|---|----------|-------|------------------|----------|-------|
| 1 | NVIDIA direct | SCREEN UP, email filled, green Next enabled | Tap green **Next** (accepts Developer Program terms), then password/phone steps; copy key into Netlify himself | `MTI6_NVIDIA_API_KEY` | Presence by name + one dated models probe |
| 2 | Oracle Mti6 | Account provisioned Dec 30, MFA unfinished | Password + Secure Verification (Mobile App QR or FIDO) himself | — | Console: tenancy/region/free-tier/VM seen, none claimed before |
| 3 | SambaNova | CHECK EXISTING FIRST, best next free brain, no card recorded | Approve after check; password/verify; copy key himself | `MTI6_SAMBANOVA_API_KEY` | Presence + one dated catalog probe |
| 4 | Anam | Account exists, stored key AUTH_REJECTED, replacement prepared not created | Create + copy replacement, paste into Netlify himself | `MTI6_ANAM_API_KEY` | One `anam.avatars` catalog probe; old key deactivated only after pass |
| 5 | Mapbox | Account exists, token not stored | Copy existing PUBLIC **pk** token into Netlify himself | `MTI6_MAPBOX_PUBLIC_TOKEN` | One temporary no-store geocode probe; refuse sk/tk |
| 6 | AssemblyAI | Key created, not stored (0 values) | Paste existing key into empty Netlify variable himself | `MTI6_ASSEMBLYAI_API_KEY` | Presence only — no transcription probe (creates job) |
| 7 | TomTom | CHECK EXISTING FIRST, leg wired NOT_CONFIGURED | Approve free signup; verify; copy key himself | `MTI6_TOMTOM_API_KEY` | Presence + one dated traffic probe; stop on card/phone/ID |
| 8 | Relay | Account exists via Google, human checkbox held, quote-only | Tap human checkbox; copy key himself if issued | `MTI6_RELAY_API_KEY` | Quote-shape probe only, never signing/swap |
| 9 | FlyItalyADSB | Relayed Dec 31 find, email-only free key, CHECK EXISTING FIRST + verify official terms | Approve after check; email-verify; copy key himself | `MTI6_FLYITALYADSB_API_KEY` | Presence + one dated aircraft probe |
| 10 | Together AI | DECISION PENDING — not free, $15 minimum, no free credits | Decide park free-first vs keep/decide $15 later; no tap until decided | `MTI6_TOGETHER_API_KEY` (reserved name only) | Nothing until explicit decision naming amount |
| 11 | Rabby (EVM wallet) | No wallet connected; free, 0.25% swap fee recorded Dec 30 | Install + create himself, recovery phrase offline himself, share PUBLIC watch address only | — | Watch-only public address + read-only view, source/date labelled |
| 12 | Phantom (Solana wallet) | No wallet connected; free, 0.85% select swaps recorded Dec 30 | Install + create himself, phrase offline, PUBLIC watch address only | — | Watch-only, same as Rabby |

## Wallet boundary (rows 11–12, hard)

Ladder MONITOR → ANALYZE → RECOMMEND → PREPARE → OWNER APPROVAL →
EXECUTE, and EXECUTE is not enabled. Bots access zero wallets, never
receive private keys or recovery phrases (masked or not), never sign,
broadcast, approve contracts, or move money. STAR builds the
prepare-only system; Daniel tap-signs in his own wallet. One EVM
wallet (Rabby) + one Solana wallet (Phantom); STAR + 12 Tribe read the
same approved public watch addresses, no wallet per bot. DEX-only,
account-free trading direction; pseudonymous on public chains, never
promised invisible. Money/metals to Daniel only from verified profits.

## After each row

Muse reports plainly: good / not good, env NAME present or not, probe
result dated or NO_DATA, next row's exact screen. Brain rows (1, 3,
10) do not authorize STAR routing — routing authorization is a
separate Daniel ruling per provider, brain quality stays NO_DATA
until a measured run.

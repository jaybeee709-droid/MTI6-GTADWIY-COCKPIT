# Keys queue refresh + save checklist — Get3 Lane D, Dec 27, 2026

Base: live development head `9cccf45` (parent-verified);
main `f785c45` frozen, PR #1 unmerged/HOLD, production
untouched, execution DISABLED (`canExecuteTransaction()`
always false). Preparation only: no push, browser, account,
secret, card, or key value in this lane. Env **names only**,
never values. Browser key work is **parent-only, one secure
card in front of Daniel at a time**; a card is retired
(done, skipped, or blocked) before the next is shown.

## 1. Keys queue — refreshed, verified against this tree

Source of truth in code: `src/keys-queue-next-d-1227.ts`
(`KEYS_QUEUE_NEXT_D`, `KEYS_QUEUE_PRESENCE_CENSUS`), shown in
`ProviderRegistry2100Panel`, tested by
`scripts/keys-queue-next-d-test.mjs`. Full per-entry terms,
stop conditions, and fallbacks:
`docs/KEYS-QUEUE-AND-TRIAGE-NEXT-D-2026-12-27.md`.

Refresh check at `9cccf45` (Get2 integrated): every queued
env name was re-grepped in `src/`, `netlify/`, `services/`.
All card env names are read by a Netlify proxy leg;
`MTI6_SOCKET_API_KEY` remains proposed-only (no proxy read),
matching its no-card state. Get2 added only keyless legs and
keyless promotions, so **no queue entry is added, removed, or
reordered**. Presence census unchanged (measured
2026-12-27T14:39:28Z, booleans only: 81 present + 11 absent
= 92; presence is never validity — Anam present yet
AUTH_REJECTED). Corrections made this lane: stale base stamps
only (`f817772`/`07cd126` → refreshed at `9cccf45`) in the
queue module and test headers; queue contents unchanged.

**19 remaining = 10 cards + 9 no-card.**

Cards, exact order (parent shows one at a time):

| # | Provider | State | Env name | Named Daniel tap / stop |
|---|---|---|---|---|
| 1 | Anam | AUTH_REJECTED | `MTI6_ANAM_API_KEY` | Re-copy existing key dashboard-to-Netlify; no session/credits |
| 2 | Mapbox | NOT_CONFIGURED | `MTI6_MAPBOX_PUBLIC_TOKEN` | Existing public pk only; sk/tk refused |
| 3 | AssemblyAI | NOT_CONNECTED | `MTI6_ASSEMBLYAI_API_KEY` | Paste existing key (magic-link tap); no upgrade |
| 4 | TomTom Traffic | NOT_CONFIGURED | `MTI6_TOMTOM_API_KEY` | Free signup, email-only-or-skip |
| 5 | Relay | BLOCKED_HUMAN_CHECKBOX | `MTI6_RELAY_API_KEY` | Daniel human-checkbox tap; quote only |
| 6 | NVIDIA | BLOCKED_PHONE | `MTI6_NVIDIA_API_KEY` | Phone-skip unless Daniel directs |
| 7 | SerpApi | BLOCKED_PHONE | `MTI6_SERPAPI_API_KEY` (+alias `MTI6_SERPAPI_KEY`) | Phone-skip; budget-0 guard parked, unpark ruling before probe |
| 8 | RIDB | BLOCKED_PHONE | `MTI6_RIDB_API_KEY` | Phone-skip unless Daniel directs |
| 9 | Finnhub WS relay | NOT_CONFIGURED | `MTI6_WS_RELAY_TOKEN`, `MTI6_WS_RELAY_URL` | Deploy `services/ws-relay`; stop on card demand |
| 10 | Tailscale | NOT_CONNECTED | none | Daniel device-join tap, never silent |

Named, **no card** (code/ruling/approval first, or skip):

| # | Provider | State | Env name(s) | Why no card |
|---|---|---|---|---|
| 11 | Coinbase CDP | NOT_CONFIGURED | `MTI6_COINBASE_CDP_API_KEY_NAME`, `MTI6_COINBASE_CDP_API_PRIVATE_KEY` (+aliases) | Existence UNVERIFIED; KYC/ID/phone Daniel-only; ruling + owner-proof wiring first, view-only only |
| 12 | ArrowSpace | NOT_CONFIGURED | none | Offline index artifact not loaded — code/artifact step |
| 13 | Socket (Bungee) | REQUEST_ACCESS | `MTI6_SOCKET_API_KEY` (proposed, not read) | Affiliate approval first; no handler/probe |
| 14 | Uphold | UNVERIFIED_EXISTENCE | none | Daniel confirms existence first; KYC Daniel-only |
| 15 | LocationIQ | VALIDITY_UNVERIFIED | `MTI6_LOCATIONIQ_KEY` | Earlier token revoked, never reuse; card only if a dated geo probe fails AUTH |
| 16 | Cesium production | PRODUCTION_GATED | `MTI6_CESIUM_ION_TOKEN` | Preview token present; production needs Daniel's specific production yes |
| 17 | NewsAPI.org | SKIP_NOT_FREE | none | Free tier dev-only/24h delay; do not sign up |
| 18 | Dune | SKIP_NOT_FREE | none | Trial needs card then charges; never start |
| 19 | NYT | CLOSED_DO_NOT_RETRY | `MTI6_NYT_API_KEY` | Registrations closed; **do not retry, no card ever** |

Common stops on every card: card/payment demand; phone/ID
beyond the named tap; key value through chat/email/code;
429/402 hard stop, never auto-retry/upgrade. After any
placement: presence boolean by env name, then exactly one
dated read probe. KEY_STORED != connected; only a measured
answer promotes, and only to CONNECTION_TESTED that date.

## 2. Save checklist for the next head

Prior head `9cccf45`: saved GitHub + Drive + email records;
**OneDrive NOT done**. Never say "all saved" while any leg
below is unverified — name each leg done or not.

For the next integrated head, in order:

- [ ] **GitHub `development`** — integrator pushes (this lane
  does not push); record exact head SHA + hosted CI state for
  that exact head. Main/PR #1/production untouched.
- [ ] **Drive exact code** — upload the exact-code archive of
  that head to the Current folder
  `1XLWIiKhMdmw7wTwN3HVYJE1DoS-WyZ9Y` via
  `/opt/hatch/bin/hatch_gws_cli drive +upload <file> --parent 1XLWIiKhMdmw7wTwN3HVYJE1DoS-WyZ9Y --name <NAME>`
  (bare `drive` is not on PATH). Verify by filename/head in
  the folder listing before claiming the leg.
- [ ] **Email records** (record/summary, not exact code) to
  all three: `jaybeee709@gmail.com`,
  `Danieljrich169@gmail.com`, `jaybeee7095@outlook.com`.
  Name the head SHA, CI state, and which save legs are done.
- [ ] **OneDrive — NOT DONE, no route.** No verified upload
  route exists; do not claim it, do not invent one. Leg stays
  open until a route is established and filename-verified.

Report template per head: `head <SHA> | GitHub development
done/not | Drive Current done/not (filename) | emails
3/3, 2/3… | OneDrive NOT DONE`. "All saved" is forbidden
until every leg, OneDrive included, is verified.

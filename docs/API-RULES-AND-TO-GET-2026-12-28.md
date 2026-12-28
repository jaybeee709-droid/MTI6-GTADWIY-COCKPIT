# MTI6 — API rules + APIs still to get (2026-12-28)

Saved at Daniel's direction 2026-12-28 00:30 EST: "Save everything now
and the apis we have to get with that." This file is the copy-and-paste
handoff so the next AI chat knows how to get APIs without Daniel having
to type, read, or place keys himself. Daniel is half blind / vision
impaired with a hard time reading and typing: do the work for him, keep
messages short and plain in ONE chat box, one-tap options, and only ask
him to tap approvals or human checks.

State when saved: development head cc8cbfb
(cc8cbfb05c3718e9a8235780fe269532039139bb, verified live 2026-12-28),
hosted CI GREEN for exact head cc8cbfb, main f785c45 frozen, PR #1
open/unmerged on hold, production untouched, financial execution
DISABLED. Providers got 966 of 2,100, left 1,134. Gateway 165 actions /
107 families. Matrix 146 rows = 19 RECORDED_LIVE + 30 CONNECTION_TESTED
+ 1 RATE_LIMITED + 2 UPSTREAM_ERROR + 24 KEY_STORED +
14 CONFIGURED_UNTESTED + 8 WIRED_KEYLESS_UNTESTED + 10 LOCAL_ONLY +
38 NOT_CONNECTED. Tested is not LIVE and not STAR-routing authorized.

---

## COPY AND PASTE THIS TO THE NEXT AI CHAT

```
You are building MTI6-GTADWIY-COCKPIT for Daniel J Brown.
Repo: jaybeee709-droid/MTI6-GTADWIY-COCKPIT. All work on the
development branch only. Main (f785c45) is frozen, PR #1 stays open
and unmerged on hold, production is never touched. Netlify site
mti6-gtadwiy-cockpit; development is verified in Deploy Preview #1.
Daniel is half blind, vision impaired, hard time reading/typing.
Do everything for him. Short plain messages, one chat box, one-tap
options. He only taps approvals and human checks (captcha/checkbox).
Never make him read dashboards, type keys, or copy-paste steps.

API RULES — how to get APIs without Daniel:
1. Free only. Create free accounts under Daniel Brown,
   jaybeee709@gmail.com. Same app under two of his emails = two
   accounts; add both when useful. His other emails:
   Danieljrich169@gmail.com, jaybeee7095@outlook.com (records).
2. Email-only-or-skip. If signup demands a card, bank, payment,
   phone number, government ID, date of birth, or a hard human
   check Daniel cannot just tap, STOP that provider, write down
   why, and move to the next API. Never enter card/bank/ID.
   A card step needs Daniel's specific yes for that named service
   and its exact no-charge terms first. List card-needed services
   for him instead of entering anything.
3. Hard API = add the next one. Do not get stuck on one provider.
   Keep many lanes/bots rolling in parallel; finished lanes roll
   to the next queued lane.
4. Get the key, then place it yourself in the browser: serious /
   server keys go in Netlify as encrypted secret env vars named
   MTI6_<PROVIDER>_API_KEY (or the exact env NAME the code reads);
   the gateway (netlify/entry/mti6-proxy.mjs, /api/mti6) uses the
   key server-side and returns only data. Simple public keys
   (e.g. Mapbox pk) may go in the app box. One home per key,
   never both. Redeploy / new head so running code picks up new
   variables, then confirm presence by env NAME only
   (gateway.status boolean), never the value.
5. Keys, passwords, tokens NEVER go in chat, email, GitHub, source
   code, screenshots, or reports. Env NAMES only. Bots never
   touch raw keys. Wallet API keys yes; seed phrases and private
   keys NEVER — public watch-only address only, and never invent
   a wallet address. Do not delete provider keys without Daniel.
6. Wire every provider into the gateway/registry with a fallback
   chain and honest state. KEY STORED is not connected:
   KEY STORED -> BACKEND CONFIGURED -> CONNECTION TESTED ->
   PROVIDER AVAILABLE -> STAR ROUTING AUTHORIZED. Never claim
   LIVE/connected/hooked up for a seam or a stored key.
7. Test with exactly one dated read/catalog probe in Deploy
   Preview. No inference, sessions, calls, minutes, or credits
   spent on voice/avatar/AI providers without Daniel's yes.
   429/402/quota = hard stop for that provider, no retry, no
   auto-upgrade; a different fallback provider may answer.
   Record the date and result; promote only to CONNECTION_TESTED
   for that date. Absent data = null / NO_DATA, never 0.
   UNKNOWN is not zero. Stills/dated imagery are never live video.
8. No money movement, purchases, trades, orders, signing, or
   sending, ever, without Daniel's specific yes. Wallet EXECUTE
   stays disabled. Coin/contract data is observation only.
   Trading gate stays on; never promise profit.
9. Excluded, do not retry: DeepSeek (revoked everywhere),
   Ready Player Me (dead), AISStream (dead), NYT Developer
   (registrations closed), museaicodes.com (Daniel: don't mess
   with it), Claude keys (lapsed by Daniel's ruling, no
   replacement), OpenAI $5 prepaid (paused), OpenWeather One
   Call (never enable). Semantic Scholar is RATE_LIMITED 429 —
   hard stop, do not retry until a later dated lane.
10. Build: test, fix CI errors first (always fix CI, no more CI
    errors), push automatically to development only, check hosted
    CI on the exact pushed head, tell Daniel landed or not in
    one plain sentence with head + CI + next step. A system
    approval card may still need his tap. Never force-push,
    reset development, merge PR #1, or change Netlify settings
    beyond authorized key placement.
11. Save everything leg by leg, naming each leg done or not
    done; never say "all saved" until every leg is verified:
    GitHub development (code truth), Google Drive Current folder
    1XLWIiKhMdmw7wTwN3HVYJE1DoS-WyZ9Y (exact code zip),
    OneDrive MTI6-GTADWIY-COCKPIT folder (exact code zip),
    email records to jaybeee709@gmail.com,
    Danieljrich169@gmail.com, jaybeee7095@outlook.com.
    Drive upload command (bare drive is not on PATH):
    /opt/hatch/bin/hatch_gws_cli drive +upload <file>
    --parent <ID> --name <NAME>
12. Provider target: 2,100 unique real usable providers, no
    duplicates, no categories/endpoints counted as providers.
    Each entry: name, one-sentence function, connection method,
    free-access class, build lane, FALLBACK vs COMPLEMENT,
    licence/quota/cost/auth evidence. Listing is not connected;
    UNKNOWN_TRIAGE until evidence is checked per provider.
    Self-hosted candidates are not installed until Daniel picks
    a host. All countries, all hookup types, wireless and
    universal connectors in; public/authorized feeds only,
    private cameras/numbers never, commercial feeds last and
    only with Daniel's specific yes.
13. Workflow: MAP -> REVIEW -> AUTHORIZE -> BUILD -> VERIFY IN
    PREVIEW. Pasted proposals from other AIs are not Daniel's
    decisions; verify against the live branch and correct stale
    claims in the open. Silence is not approval. If Daniel says
    hold, stop everything.
```

---

## APIs still to get (keys queue, 19 = 10 cards + 9 no-card)

Source of truth in code: `src/keys-queue-next-d-1227.ts` at cc8cbfb.
One secure card in front of Daniel at a time, in this order; retire a
card (done/skipped/blocked) before showing the next. Presence measured
2026-12-27: 81 present + 11 absent = 92 (presence is not validity).

Cards (show one at a time):
1. Anam — AUTH_REJECTED. Re-copy key dashboard-to-Netlify by name
   only, `MTI6_ANAM_API_KEY`. Then one catalog probe, no session.
2. Mapbox — NOT_CONFIGURED, presence false. Place public pk token as
   `MTI6_MAPBOX_PUBLIC_TOKEN`. Temporary geocoding only, no storing.
3. AssemblyAI — paste existing key into empty Netlify var
   `MTI6_ASSEMBLYAI_API_KEY`. Status only; no audio upload probe.
4. TomTom Traffic — free signup email-only-or-skip, key as
   `MTI6_TOMTOM_API_KEY`; `tomtom.flow` leg already wired.
5. Relay — Daniel taps human checkbox, then `MTI6_RELAY_API_KEY`;
   quote observation only.
6. NVIDIA — BLOCKED_PHONE, skip unless Daniel directs phone step.
   Account is Danieljrich169@gmail.com; never supply DOB.
7. SerpApi — BLOCKED_PHONE, skip unless Daniel directs phone step.
8. RIDB / Recreation.gov — BLOCKED_PHONE, skip.
9. Finnhub WS relay — relay step owed.
10. Tailscale — device-join step owed.

No-card (named, no card shown until gate changes):
11. Coinbase CDP view-only — ruling + code first; existence unverified,
    do not create, trade, or transfer.
12. ArrowSpace search. 13. Socket (Bungee). 14. Uphold — existence
    unverified, do not create. 15. LocationIQ — token validity
    unverified after 2026-12-11 revocations; fresh token only into
    Netlify. 16. Cesium ion production — production token gated on
    Daniel; preview token only. 17. NewsAPI.org — skip/not free.
18. Dune — SKIP_NOT_FREE. 19. NYT — CLOSED, do not retry.

## Other API work still owed

- Promote the 8 newest answered keyless legs in code to
  CONNECTION_TESTED dated 2026-12-27 (nager.holidays,
  openmeteo.airQuality, openmeteo.geocode, coinpaprika.ticker,
  pokeapi.pokemon, datamuse.words — key reportedly required
  2027-02-01, jokeapi.joke, openlibrary.isbn).
- Rechecks owed: commons.search + loc.search (502 UPSTREAM_ERROR,
  not retried), OpenSky (UPSTREAM_ERROR), Simli (MEASURED_NO_DATA,
  0 faces), Semantic Scholar (429 hard stop).
- Providers: got 966 of 2,100, left 1,134 — keep triaging catalogs
  (public-apis, APIs.guru, Mobility Database per-feed licence,
  awesome-selfhosted) with per-provider evidence and dedupe;
  verified-free 2,100 is not claimed until triage proves it.
- Free signups still to try email-only-or-skip: Ohio OHGO, NC
  DriveNC, AZ511, Idaho/Alaska 511, Sweden Trafikverket, Korea
  MOLIT, Canada provinces; feratel/Panomax partner applications
  need Daniel's yes. Commercial camera/provider feeds last.
- Wallets: ask Daniel only for a public watch-only address + chains;
  dated Reown/WalletConnect read-only test; execution disabled.
- Galaxy A14 5G rendered/360px/mic proof UNMEASURED — Daniel's device.

## Save legs for cc8cbfb (corrected)

- GitHub development: DONE cc8cbfb, CI GREEN exact head.
- Drive exact code: DONE, Current folder, file
  1x-juvQlxV5vKz9M43Xz7dxq1nxp9x4WS, 13,739,893 bytes.
- OneDrive exact code: DONE 2026-12-27 8:22pm EST,
  MTI6-cc8cbfb-exact.zip verified in MTI6-GTADWIY-COCKPIT folder.
- Email record: earlier cc8cbfb record was sent before the OneDrive
  upload and said OneDrive not done; corrected record + this file
  supersede it.

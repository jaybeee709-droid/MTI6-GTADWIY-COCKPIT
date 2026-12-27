# Fill everything Daniel sent — Dec 26, 2026 (22:26–22:41 EST)

Base: development `4571ccd` (social/landscapes/Living World, live)
+ `ddbb87f` (420 keyless audit). This lane fills the gaps the
audit found and builds the 2,100-provider registry seed.
Main frozen, PR #1 hold, production untouched, execution DISABLED.

## Social feeds / landscapes / Living World — state after fill

- Facebook + Kick official live embeds click-to-load; Instagram,
  X/Twitter and TikTok LIVE have no general official live embed —
  post/reel embeds + link-out, labelled BLOCKED_GATE, never scraped.
  Twitch, YouTube Live, Rumble also in (8 platforms). Zero seeded
  social feeds: Daniel/bots paste a public link; UNMEASURED until
  the player shows.
- Live photos: 8-source catalog (NASA APOD/GIBS, NPS, Windy, USGS
  Ashcam, NOAA, traffic stills) — dated stills with age, never
  live video. Rendering actual stills is the next wire.
- Six moving landscape sections (Major Cities, Countryside &
  Farmland, Islands, Forests/Rivers/Lakes/Oceans, Monuments incl.
  Pentagon/Eiffel/Pyramids, Bible Places) on the PIN/start screen
  and customizable in Settings + game menu. Generated SIMULATED
  artwork, labelled on every tile even with labels off. Section
  OFF now actually removes the tile (was refilled — fixed).
  Not HD photos and not post-PIN-only; doc corrected here.
- CesiumJS globe square bigger: default `min(78dvh,900px)`;
  Free-Roam 520px and Earnings 820px overrides raised.
- Living World left-edge toggle: alerts / queue / records tabs,
  resize + fullscreen. Producers now wired: `recordBotResult`
  (queue → record → alert, amount only when a real record carries
  one, else NO_DATA) and `ensureNinePmAlert` (writes tonight's
  9pm profit/loss list + tomorrow plan once, so the toggle lights
  and can un-light; was permanently lit with zero producers).

## 420 keyless catalog — checked

420 entries, 24 categories, 409 unique names (11 duplicates across
categories, named): 25 KEYLESS_VERIFIED wired, 180
KEYLESS_CANDIDATE, 189 SELF_HOSTED_FREE not installed, 26
NEEDS_KEY_OR_ACCOUNT. Platform: 25 wired keyless, 12 library/
browser seam, 224 named-in-registry only, 159 not present.
"Do we have all this?" — no: 25 wired keyless today; the rest is
candidate/self-hosted/needs-key, each with a next step.

## 2,100 providers — seed + import queue, honest shortfall

`src/provider-registry-2100.ts`: every provider has name,
one-sentence function, connection method, free-access class,
build lane, FALLBACK (genuine substitute, group + next provider
named) vs COMPLEMENT. Seed derived and deduped from the 420
catalog, master-registry chains, proper census, world cameras,
social/live-photo platforms and wireless connectors:
**760 unique providers seeded, 1,340 shortfall to 2,100 — named,
not claimed.** Import lanes that fill the rest, each provider
triaged (licence/quota/cost/auth/coverage) and deduped before it
counts, free status UNKNOWN_TRIAGE until verified:
Mobility Database transit agencies, APIs.guru distinct provider
domains, public-apis providers, data.gov/EU publishing agencies,
world camera operators. Panel: Settings → Function Hooks →
"2,100 providers".

Nothing newly connected by listing. No accounts, keys, credits,
purchases, scraping, restreaming or private cameras.

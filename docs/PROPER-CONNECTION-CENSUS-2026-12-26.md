# Proper-connection census — every function/provider (Dec 26, 2026)

Owner direction: every function/provider hookup put together the way
it is supposed to be, every hookup from one provider, hooked up all
the way for proper connection. Source of truth in code:
`src/proper-connection-census.ts`, derived from the 98-row
`src/api-full-hookup-matrix.ts`, 99 gateway actions / 59 families,
62 function-master rows, 59 probe definitions, 30 hookup types.
Visible in Settings → Function Hooks → "Every provider — proper
connection path" (search + state filter, big text).

Each row is the full path: provider/function → every applicable
transport (HTTPS / WebSocket / socket / RPC / wireless / GraphQL /
SSE / webhook / local — only legs the code/record actually names) →
key home (ONE home per key: app box or Netlify env NAME, never both)
→ gateway action → guard tier → safe probe (or "no probe defined") →
fallback → plain next step / blocker. This census connects nothing,
fetches nothing, and authorizes no signup/probe/execution.
Execution DISABLED. 429 is a hard stop. DeepSeek excluded.

## Counts (sum to 98, after Dec 26 evening census)

By status: RECORDED_LIVE 19 · KEY_STORED 18 · CONFIGURED_UNTESTED 14 ·
LOCAL_ONLY 10 · NOT_CONNECTED 37. (Before evening: KEY_STORED 8,
NOT_CONNECTED 47.)

By plain verdict: worked before, recheck owed 19 · key stored, test
next 18 · wired, not tested 14 · on this device only 10 · seam ready,
not connected 16 · blocked/locked 21.

Transport legs (multi-leg rows count once per leg, so this exceeds
98): HTTPS 69 · LOCAL 17 · WIRELESS 6 · WEBSOCKET 5 · RPC 4 ·
GRAPHQL 3 · SSE 2 · WEBHOOK 3 · SOCKET 1.

## What changed Dec 26

- Alpha Vantage moved KEY_STORED → RECORDED_LIVE: re-verified through
  the gateway Dec 26 with the stored key (CoinGecko, Groq,
  OpenWeather, Finnhub, NASA FIRMS also re-verified Dec 26). Dated
  measurement, not a current live claim; recheck before relying.
- KEY_STORED eighteen (key in Netlify, NOT connected, dated probe
  owed): LI.FI, DexPaprika, Cesium (preview-restricted token; dated
  preview ULTRA load owed), Guardian, Mapbox, OpenAQ, Eden AI
  (catalog may answer keyless, never proves key), Ollama, plus
  Dec 26 evening GNews, CourtListener, OpenChargeMap, FRED (newly
  stored) and EIA, Congress.gov, Census ACS, NREL, NPS, USDA
  QuickStats (already present). Voice/avatar Simli, Tavus, Anam,
  ElevenLabs, Deepgram, Cartesia and NASA api.nasa.gov are
  KEY_STORED in their own registries (no gateway row here).
- LOCAL_ONLY ten were being flattened to NOT_CONNECTED; they are now
  counted honestly as on-device only.
- Memory gateway family guard-tiered (status=status;
  load/save/clear=owner): all 99 gateway actions now have a guard
  tier, no untiered gap.
- One-home placement in Settings paste boxes: Guardian, OpenAQ,
  CoinGecko, YouTube, Helius, Alchemy are Netlify-home — Settings
  shows status + next step, no paste box, so no second copy is made.
  TEST LIVE proof (status + date, never the key) now persists.
- Acquisition registry: the 7 Dec 26 paste boxes (FRED, USDA
  QuickStats, Census ACS, USAJobs, CourtListener, Congress.gov, VA
  Lighthouse) now have function legs; validator cross-checks signup
  order and paste boxes against legs so drift fails tests.
- Stale registries refreshed to Dec 24/26 evidence: free-signup
  queue, free gateway seams, Settings roadmap, probe registries
  (Alpha/DexPaprika/LI.FI conflicts reconciled).

## Blocked / locked (21) — exact next step per row in Settings

Registrations closed, no account: NYT. Phone-required signup:
RIDB. Phone verification: SerpApi, NVIDIA. Human check: Relay (keyless
quote leg still works). Key created but Netlify variable empty:
AssemblyAI (owner paste/save or delete-and-recreate decision).
Existence unverified, do not create: Coinbase, Uphold. Site
unreachable + owner device tap: Tailscale. Deliberate skip:
NewsAPI (dev-only terms), Dune (no free API), Socket (affiliate
approval). Owner ruling required: browser live-fetch, sign-send,
cert-pinning, GraphQL mutations, outbound webhook, Wi-Fi scan,
watch-only wallet address, injected wallet read, ArrowSpace index
load, wireless-free sensitive activation.

## Still not connected — honest remainder

37 NOT_CONNECTED + 14 wired-untested rows are seams/candidates, not
connections. 47 of 98 rows have no safe probe definition yet (writes,
status-only, and gated legs must not be probed as reads). A row only
becomes connected after its named next step plus a dated measured
test. KEY STORED → BACKEND CONFIGURED → CONNECTION TESTED →
PROVIDER AVAILABLE → STAR ROUTING AUTHORIZED; no step skipped.

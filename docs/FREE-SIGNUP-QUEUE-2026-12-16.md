# Free Signup Queue — 2026-12-16

Daniel order: build everything up, then add APIs/wallets/RPCs/data, create new
accounts under jaybeee709@gmail.com, all free wireless for now. Password he
supplied is never recorded; signups use secure card flow, keys dashboard ->
Netlify secret only, Daniel taps approvals (vision/disability: Muse does it).

Order of work: settings-first core interface (done ebde72f) -> roadmap phases
-> this queue in browser lane -> key to Netlify -> gateway test -> LIVE only
after measured test. All NOT_CONNECTED, execution DISABLED, quote/data only.

## In progress via secure cards (6) — snapshot 6e1688a
Groq, OpenWeather (Free plan only, NOT One Call), DexPaprika, Finnhub,
SerpApi, OpenAQ. Daniel taps approvals only. Keys are NOT yet in Netlify:
code proves it (`KEY_NOT_YET`; OpenAQ `VERIFICATION_PENDING`) in
`src/free-api-gateway-seams.ts`. Do not claim a key stored or a provider
live until dashboard -> Netlify placement plus a dated measured gateway
test. Env names: MTI6_GROQ_API_KEY, MTI6_OPENWEATHER_API_KEY,
MTI6_DEXPAPRIKA_API_KEY, MTI6_FINNHUB_API_KEY, MTI6_SERPAPI_API_KEY,
MTI6_OPENAQ_API_KEY.

## Signup free, still queued (2)
Alpha Vantage, Tailscale (personal) — not started in the secure-card run.

## Verify existing (1)
LI.FI (pending since Dec 13; OpenAQ moved into the in-progress six above).

## Keyless free (2)
Relay Protocol quotes, device wireless capabilities (permission-gated).

## Request access (1)
Socket/Bungee production credentials (public backend for testing meanwhile).

## Skip — not free (2)
NewsAPI.org (dev-only free, no production), Dune (view-only free, no API,
trial needs card). Alternatives: GDELT/RSS, DefiLlama/DexScreener keyless.

Licence warnings: DexPaprika/Alpha/Finnhub free = personal/non-commercial;
free access is not commercial rights. Never auto-upgrade, never add card.

Wallet keys (same rule): provider API keys YES, dashboard -> Netlify secret
only; seed phrase / private key NEVER. Push at 95% (Daniel tap), save at
95% after everything pushed and built; nothing saved before 95%.

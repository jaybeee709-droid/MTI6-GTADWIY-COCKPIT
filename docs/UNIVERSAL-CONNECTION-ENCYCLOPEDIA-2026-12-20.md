# Universal Connection Encyclopedia — 2026-12-20

24 provider families × 10 subcategories = 240 entries in
`src/universal-connection-encyclopedia.ts`, selector section in Live
Connections panel (screens stay 25, inline styles, 56px controls).

Hierarchy: CATEGORY → SUBCATEGORY → CAPABILITY → PROVIDERS → CONNECTIONS →
DATA → STAR/TRIBE ASSIGNMENT → HEALTH → FALLBACK (every fallback ends
NO_DATA). Three environments kept separate: real platform / real-world
data / GTADWIY simulation. Entry types API/WIRELESS/SOCKET/RPC/FEED/
DATASET/LIBRARY/SERVER/PROTOCOL/DEVICE; access FREE_NO_KEY /
REGISTRATION_KEY / PAID_RESTRICTED / OPEN_SOURCE / DEVICE_PERMISSION.
CONNECTED filter shows only KEYLESS_LIVE or LOCAL; everything else is
DISCOVERED / NOT_CONNECTED / OWNER_GATED / REFERENCE — never claimed live.

Provider discovery: 20 categories, 12 verification steps, propose-only
(`proposeProvider` → CANDIDATE/UNVERIFIED, createsAccount=false,
createsKey=false). Discovery never authorizes sign-up, keys, or wallets;
owner rules each addition.

Wireless APIs: 14 keyless/device wired (Geolocation, Web Speech,
MediaDevices, Gamepad, Network/Permissions, Service Worker, Open-Meteo,
NWS, NOAA, USGS/NASA EONET, CelesTrak/ISS, CityBikes/OSM, exchange
WebSockets, public RPCs) and an 11-item sign-up queue (Cloudflare free,
CoinGecko Demo, Etherscan-family, Helius, Alchemy/Infura, Finnhub,
Alpha Vantage/Twelve Data, GitHub token, OpenWeatherMap rotate,
GSMA/CAMARA later, VPS later) — free/no-card first, owner taps one by
one, keys in owner hands. CAN_EXECUTE=false, NO_DATA never zero.

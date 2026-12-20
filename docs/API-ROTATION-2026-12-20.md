# API Rotation + Missing Pieces — 2026-12-20

## API rotation (owner: every function at least 3 APIs)

`src/api-rotation.ts` + section in Live Connections panel.

- 16 functions (crypto spot, DEX price, DeFi TVL/yield, BTC network,
  weather, FX, news, EVM RPC head, token safety, prediction,
  earth/space, stocks, price sockets, geodata, explorer, hosting API),
  each with 3–5 providers. Minimum per function is enforced by test.
- Budget math per provider: month cap → remaining this month →
  spread over days left in month (today included) → today's
  allowance → day (06:00–18:00 local, 70%) / night (30%) period
  allowance. Day cap applies the same split; tightest known cap wins.
- Chooser picks eligible provider with most period headroom;
  unknown-cap providers rotate least-used. Per-minute cap and
  429 cooldown (to next hour or retry-after) skip a provider;
  all cooling/exhausted = chosen null, honest NO_DATA, never hammer.
- Unknown cap = UNKNOWN, never invented, never "unlimited".
  Signup-queue providers (CoinGecko Demo, Etherscan, Alchemy,
  Infura, Finnhub, Alpha Vantage, Twelve Data, OpenWeatherMap,
  Helius, Cloudflare) are in the plan but never chosen until the
  owner connects them — free/no-card, his tap, keys his hands.
- Usage persists on device (`mti6_api_rotation_v1`), windows roll
  minute/day/month. Panel: function picker, chosen API, per-provider
  caps/used/allowances, Record use + Limit hit buttons.
- Master quota governor + registry: thresholds on period-allowance
  used ratio — WATCH ≥70%, ROTATE ≥85% (fail over early, before the
  hard cap), CRITICAL ≥95% (slow/queue), EXHAUSTED = none eligible,
  UNKNOWN cap = UNKNOWN level. `governorDecision` per function
  (USE / USE_WATCH / FAILOVER_EARLY / SLOW_QUEUE / NO_PROVIDER +
  next reset), `governorRegistry` across all functions with level
  counts. Panel shows governor level/action + registry summary.
- Test: `scripts/api-rotation-test.mjs` 24/24. Sweep pin 557→558.

Bundle: WalletConnect prebundle terser-minified in prebuild
(gzip -24KB, EthereumProvider export preserved + guarded) and
connection encyclopedia generated from domain rows (identical
140 entries); ceiling not raised.

## Missing pieces fixed same lane

- Root ErrorBoundary in `src/main.tsx`: App and A11yBar wrapped
  separately, role=alert fallback, 64px Reload tap, saved data
  untouched; pre-mount init guarded so a bad saved pref cannot
  block mounting. No blank screen on render crash.
- CI Stage A gates in `.github/workflows/workforce-ci.yml`:
  bundle budget + a11y suites + preview-360 static after smoke.
  Full sweep stays local until its CI prep pins flip in their own
  commit (UNMEASURED in CI, not claimed passed).
- Fonts: Inter/JetBrains Mono were named but never loaded; stacks
  now name the real system fonts every device actually renders.
- Themes: Design Settings screen remap now also covers
  bg #0b0b0b / navy #0e1834 / #0b1226 and border #2a2a3a chrome.
  Status colours still never remapped.
- A11y reds fixed: white-on-violet contrast (near-black text),
  tiny-text ratchet, missing `.mti6-touch` 44px floor + select
  floor, img async decode, role=button keyboard arrows, 8px debt.
  `npm run test:a11y` all green; a11y-audit 18/18, visual 40/40.
- 360 prep: static gate 10/10 in CI now; rendered 360 on preview
  still owed (named slot, fresh profile) — static ≠ verified.
  Owner lock ruling still owner's; not decided here.

Reserved gates untouched: main/PR merge, financial execution
(CAN_EXECUTE=false), keys/wallets/signups, IndexedDB v3.

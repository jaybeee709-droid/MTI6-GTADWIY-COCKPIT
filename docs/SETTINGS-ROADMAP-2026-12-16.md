# MTI6 Settings Roadmap — phases 0–12, 35 network categories (2026-12-16)

Daniel 2026-12-16 19:25 EST: roadmap list in Settings bots can
follow; most setup stuff in Settings as a list; clean each
screen into toggles and scrollable selectors; gamify neat
classy professional designs. Same evening: expand 25 → 35
network categories, phased roadmap 0–12, workflow below.

## Bot workflow (every item)

DISCOVER → RESEARCH → VERIFY → COMPARE → CLASSIFY → PROPOSE →
APPROVE → INTEGRATE → TEST → MONITOR

Bots expand the catalog, not auto-activate
accounts/paid/permissions/credentials/execution/production.
APPROVE is Daniel for gated steps. When bots finish a phase,
they move to the next phase.

## Phases 0–12 (Settings → Roadmap, first tab)

0 Foundation · 1 Networks (35 categories) · 2 APIs have/need ·
3 Wireless & devices · 4 Wallet watch-only · 5 Screens clean &
gamified · 6 Data & world intelligence · 7 AI & compute ·
8 Discovery & interoperability · 9 Physical IoT/robotics/home ·
10 Earning intelligence observe-only · 11 Owner gates ·
12 Save everything (push at 95%, save at 95%).

## Snapshot efa9b50 (unpushed, unsaved; Daniel at 92%, push at 95%)

Local integration head efa9b50: 97 waves + next-wave, adopt,
wallet-stack, payment PAY-1..20 and money-movement lanes built
and merged locally. Payment/Money/Wallet summary panel wired
into Settings Roadmap (derived, DESIGN_ONLY/NOT_CONNECTED).
Nothing pushed or saved yet, by rule. Derived progress only:
50 items — 22 DONE · 7 IN_PROGRESS · 5 NEXT · 6 WAITING_OWNER
· 7 GATED · 3 PLANNED (44.0% DONE-only all-items, 51.0%
weighted; actionable 59.5% / 68.9%). Gated items are never
toggleable. See SETTINGS-ROADMAP-PROGRESS-2026-12-16.md.

Push/save rule (Daniel 2026-12-16 20:37, supersedes
save-at-90): build everything, **push at 95%** (Daniel tap
still required), **save at 95%** after everything is pushed
and built; nothing saved before 95%.

Free-signup queue IN_PROGRESS via secure cards: Groq,
OpenWeather, DexPaprika, Finnhub, SerpApi, OpenAQ. Keys are
NOT yet in Netlify — code proves it (`KEY_NOT_YET`, OpenAQ
`VERIFICATION_PENDING`, in `src/free-api-gateway-seams.ts`).
Next per provider: finish card → key dashboard → Netlify
secret (never chat) → gateway test → LIVE only after dated
measured ok. Alpha Vantage + Tailscale still queued;
LI.FI verify + Relay signup still waiting on Daniel.

Wallet keys: provider **API keys YES** (dashboard → Netlify
secret only); **seed phrase / private key NEVER** — never
asked, stored or sent. Public address + chains still needed
for watch-only (NO_DATA until then).

## Next steps (in order)

1. Finish the six free-signup secure cards; Daniel taps only.
2. Key dashboard → Netlify per provider, then gateway-test.
3. Test stored keys via the 28 gateway probe plans.
4. Daniel: preview unlock, rendered 360px, APPROVE
   (SHADOW), public wallet address + chains.
5. Expand missing chains; fix Blast/Moonbeam routes.
6. At 95%: push with Daniel tap, then save exact code
   everywhere (GitHub/Drive/OneDrive + email record).
7. Keep gated until Daniel rules: main/PR #1/production,
   wallet EXECUTE, money, Runtime, DEX flip, browser live
   fetch, Manasseh/Dan.

Data: `src/settings-roadmap.ts` (derived counts, gated items
never toggleable). UI: `src/worlds/SettingsRoadmapPanel.tsx`
(progress ring, phase scrollable selector, checklist cards,
badges, honest disabled toggles).

## Categories 26–35 added

26 Telecom · 27 Edge/CDN · 28 Decentralized AI · 29 Privacy ·
30 Sensor/Environmental · 31 Healthcare · 32 Education ·
33 Agriculture · 34 Manufacturing/Supply ·
35 Discovery/Interoperability.

Catalog records only (PLANNED / NOT_CONNECTED /
PARTIALLY_CONNECTED where existing Netlify/Cloudflare edge is
already in use — never LIVE_VERIFIED without a dated probe).
Health/privacy records are sensitive, OWNER_ONLY_EXPLICIT.

## Clean screens

Shared primitives in `src/screens/shared.tsx` — ToggleSwitch,
ScrollSelector, ProgressRing, Badge — plus clean-card /
scroll-selector CSS in `src/index.css`. ScreenHeader, Panel
and TabBar (used across the screens) now use the clean card +
scrollable pill selector, so screens get less crowded without
changing routes, ids, data, taxonomy or gates. Appearance
never changes canonical state. 360px: internal scroll only,
no fixed wide widths; rendered Galaxy check remains Daniel's.

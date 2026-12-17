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
12 Save everything (save at 90%).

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

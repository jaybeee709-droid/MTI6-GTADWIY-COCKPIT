# DEX58 Immersive Doctrine + Mobile/Tablet/Desktop Parity Audit

Track D, 2026-12-13. Staged against `a1ce889`, integrated onto
development `63c4c16` (Daniel: Proceed). Main untouched.
Counts carried exactly, never collapsed: **53/58 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg = 58 (render-derived; was 52/58 + 2, before that 51/58 + 7),
modes on 31, bots present 58/58.** "Live" here means a live panel is
mounted; it is not a claim of live market data, balances, earnings,
trades, or telemetry on any screen.

## 1. The immersive shape (owner direction)

- Crypto toggle opens the separate crypto-only Crypto Globe, not the
  world map. The 58 DEX/Crypto screens sit around it.
- Selected screen pops **large in the centre**; it is the stage.
- Sub-layers pop over the stage and are **pinnable, resizable and
  dockable in-session** (left / right / bottom dock). Pin, size and
  dock are session layout only — never persisted as truth, never XP,
  mastery, or progress.
- STAR is the guide: he sits above the 12 canonical Tribe principals
  (JUDAH, REUBEN, GAD, ASHER, NAPHTALI, MANASSEH, SIMEON, LEVI,
  ISSACHAR, ZEBULUN, JOSEPH, BENJAMIN — identity permanent, roles are
  assignments only). He explains the selected screen, names what is
  UNKNOWN, and stops at OWNER APPROVAL. Bots prepare; Daniel signs.
- Gamification comes from real activity only. No fake progression,
  rewards, wins, or gambling visuals (ANTI-FAKE-WIN stands).

## 2. Honesty rules (non-negotiable, every form factor)

1. No fabricated live bot activity, earnings, balances, trades,
   transactions, security events, network activity, API connectivity,
   deployment status, or telemetry. Demo/simulated/paper is labelled
   as such and can never prepare or sign.
2. **UNKNOWN is never zero.** An unmeasured value reads UNKNOWN /
   NO_DATA / NOT_CONNECTED / UNAVAILABLE — never `0`, never green.
   A reported zero is valid only if actually measured.
3. **No single scores.** No 0–100 confidence, risk, health, or
   immersiveness score. Qualitative bands only (see §4).
4. Colour law: electric blue `#00B7FF` = live/focus/active; violet
   `#8B5CFF` = STAR/bot identity, never status; green `#32D74B` =
   profits/verified/executed/optimal only, never an absence state;
   amber = warning/paper; red `#FF3B30` = CONFIRMED-and-active
   critical only, never decoration. Category accents stay in the
   violet/cyan/grey navigation family.
5. Execution DISABLED everywhere in this surface. Opportunity flow
   ends at PREPARED, never EXECUTED. No return/APY promise fields.
6. Identity anchors: uncertain = OMIT / MARK UNKNOWN → VERIFY against
   an authoritative source → ADD WITH PROVENANCE. Name/ticker match
   alone never resolves identity.
7. STAR is he/him. Angels are a separate registry, never Tribe
   members; all 7 Angels approved (owner ruling 2026-12-14).

## 3. Parity law: phone = tablet = desktop setup

One setup, scaled — not three designs. The shared single home is
`packages/knowledge-data/src/parity-surface.ts` (`layoutFor`,
bands phone <600 / compact ≥600 / tablet ≥840 / large ≥1200);
web `src/parity-surface.ts` and mobile `mobile/src/theme/responsive.ts`
re-export it. Neither copies it.

| Rule | Phone | Phone-landscape | Tablet | Desktop/web |
|---|---|---|---|---|
| Band | phone | tablet band, landscape flagged (844×390) | tablet | large |
| Selected screen | Large centre stage, full-width card above list | Stage + list side by side, stage keeps centre weight | Two-pane: list 1fr, detail 1.2fr | Stage centred, sub-layers dock left/right/bottom |
| Sub-layer pin | Pin chip on stage; pinned strip above list, in-session | Same, strip collapses to one row | Pinned chips + dock choice | Pin + resize handles + dock edges |
| Sub-layer resize | Height steps (compact / standard / tall), no free drag under 44px handles | Same steps | Drag or steps; min size keeps 44px controls reachable | Free resize, clamped to viewport minus safe margins |
| Navigation | Bottom tabs (60 + safe-area inset), category rail scrolls horizontally | Left rail (tablet band rule) | Left rail, edge rails | Left rail + top bar; one top bar on every screen |
| STAR guide | Floating launcher bottom-right, clearance 92+inset; bottom sheet Focus Mode | Launcher clears landscape insets; right sheet | Right sheet ≤480, workspace faded/blurred, restored exactly | Same Focus Mode; multi-bot bubbles expandable/draggable, STAR primary |
| Touch / text floors | Targets ≥44px, text ≥10px | Same | Same | Same (pointer targets also ≥44px) |
| Safe area | Insets on launcher, tab bar, stage padding | Left/right notch insets honoured | Insets honoured, content capped 960 centred | Content capped 1180 centred |
| Reduced motion | Pop/dock/resize become instant state changes, no slide/scale | Same | Same | `prefers-reduced-motion` honoured identically |
| Honest states | UNKNOWN/NO_DATA/NOT_CONNECTED identical wording | Same | Same | Same — wording never softens on bigger screens |

Audit findings against `a1ce889` (read-only inspection):

- **Present:** shared bands + `cryptoPanes` two-pane rule; CryptoWorld
  selected-detail + pin in-session + `cryptoPopViolations`; mode
  buttons on the 31 suitable screens only; 44px chip/input/row floors
  in `SectionShell`; safe-area launcher clearance + tab-bar inset;
  STAR launcher purple/blue/red-confirmed-only; Focus preserve/restore.
- **Gaps this track stages:** (a) no single immersive-parity panel
  naming stage/dock/resize/reduced-motion per form factor;
  (b) sub-layer dock + resize steps are contract language, not yet a
  mobile control; (c) reduced-motion is not yet read on mobile
  (`AccessibilityInfo.isReduceMotionEnabled`) nor stated as a web
  audit row; (d) per-category immersiveness had no qualitative record.
- **Not claimed:** on-device Galaxy/tablet render, EAS build, live
  prices on the parity panel, any execution path.

## 4. Per-category immersiveness (qualitative bands, no scores)

Bands: **STAGE** (selected screen already carries the room),
**STAGE+LAYERS** (stage works, sub-layers deepen it),
**LEDGER** (record/checklist surface — immersion is clarity, not
spectacle), **GATED** (owner-gated seat, honestly unmounted).
Ratings describe presentation only — never data quality or returns.

| Category (8 rail categories, 58 mapped once) | Band | Why / next lift |
|---|---|---|
| Command Center | STAGE | Globe + live-data + bot-ops already centre-stage; lift = STAR guide narration tied to real state only |
| Core Intelligence | STAGE+LAYERS | Deep panels; lift = dockable dependency/risk sub-layers |
| Trading | STAGE+LAYERS | Swap desk is the stage; lift = quote/risk/cost sub-layers docked, ends OWNER APPROVAL |
| Routing / Bridges | LEDGER→STAGE+LAYERS | Route comparison wants a stage; lift = path visual from sourced quotes only, NO_DATA when unquoted |
| Yield / Capital | LEDGER | Evidence checklists; lift = per-position sub-layer, UNKNOWN never zero, no APY promise |
| Derivatives | LEDGER | Risk-first; lift = liquidation/risk sub-layers, no single score |
| Infrastructure / Network Earning | STAGE+LAYERS | Network presence suits the globe; lift = node/validator layers with NOT_CONNECTED honesty |
| Specialized Economies | GATED / LEDGER | Several owner-gated seats; immersion = clear gate + checklist, never a fake room |

## 5. Improvement roadmap (sequenced, owner-gated as marked)

1. Land `Dex58ImmersivePanel` on mobile/tablet (this track, landed
   in CryptoWorldScreen): stage/dock/resize-step/reduced-motion
   controls, same setup both.
2. Web audit pass at four viewports (phone / phone-landscape /
   tablet / desktop) over Globe, Explore, Profiles/Presenter, Crypto
   workspaces — visual verification, not just contract checks.
3. Dock + resize persistence **in-session only** on web; mirror the
   same state shape on mobile. No persistence as truth.
4. STAR guide lines per category, driven only by real UI state;
   he names UNKNOWNs out loud instead of filling them.
5. Reduced-motion parity: mobile `AccessibilityInfo`, web media
   query, one shared rule in parity-surface.
6. Owner-gated: any live-data wiring beyond current governed reads,
   wallet connection, execution — none authorised by this doctrine.

## 6. Verification contract

- Web: `tsc` clean, build green, route smoke 89/89 read directly
  (exit codes through `| tail` are not evidence).
- Mobile: `tsc` if deps installed, else syntax-check note — never
  claim a typecheck that did not run.
- Parity: `scripts/mobile-tablet-parity-test.mjs` plus a dex58
  immersive check (counts 53/5/31/58, bands qualitative, no score
  field, 44px, safe-area, reduced-motion, STAR he/him).
- Integration re-ran the contract on the integrated head; results
  are in the integrating commit message. On-device render remains
  NOT claimed until a Galaxy/tablet proof runs.

## 7. Structured-7 pipeline bridges (2026-12-14, Lane 2)

Each structured screen (at writing: globe, opportunities, risk,
encyclopedia RECORDED_ONLY; identity, gamefi, socialfi were
OWNER_GATED kept-A then and opened honest-live 2026-12-14 —
structured bridges now cover globe/encyclopedia only) carries a
named pipeline bridge in the
shared contract `packages/knowledge-data/src/structured-bridges.ts`
(web re-export `src/structured-bridges.ts`; mobile imports the
package directly — phone = tablet, same wording).

- A bridge is a pipeline, not a mount: candidate provider,
  what it would observe, access/cost class, endpoint shape
  (never a key or signup), provenance fields per row, fallback
  chain (primary + 2), cache TTL, down-state truth
  (NOT_CONNECTED / NO_DATA / OWNER_GATED) and the probe-first
  registry step. Naming a candidate is never coverage.
- No screen flipped live in this lane: no candidate genuinely
  observes its subject under current governance (globe has no
  verified location dataset; opportunities discovery and risk
  dimension sources are not registry-recorded for those
  workspaces; encyclopedia promotion is per-record evidence;
  gated seats still need the owner decision + canonical Major
  Activity first). Counts stay **51/58 live + 7 structured,
  modes 31, bots 58/58**.
- Readiness is a qualitative band derived only from recorded
  on-device evidence injected by the panel (scanner board,
  risk recorder, encyclopedia totals, registry counts, gated
  checklist): GATED_SEALED / RECORDED_BASE_ONLY /
  RECORDED_EVIDENCE_GROWING. No score, no ranking.
- Web renders the bridge in the structured panel's Evidence +
  Unlock dock layer; mobile renders the same contract as a
  parity card in `Dex58ImmersivePanel`. Guard:
  `scripts/structured-bridges-test.mjs` +
  `structuredBridgeViolations()`.

### Probe-first executed for opportunities + risk (2026-12-14, wave-2 lane W2-1)

The two nearest bridges executed their probe-first registry
step. Live keyless probes from the build machine
2026-12-14T19:36Z, recorded in the contract as
`probeRecord` and in the API registry wiredNotes:

- **opportunities** — DefiLlama Yields pools HTTP 200, CORS
  `*`, ~10.5 MB payload (probe read timed out at 30 s after
  5.55 MB); DEX Overview HTTP 200, CORS `*`, 1,758 protocol
  rows, 2.73 MB. No rate-limit headers — limits UNKNOWN.
  Registry: `defillama-yields`, `defillama-dex-volumes`.
- **risk** — GoPlus token_security (chain 1, USDC) HTTP 200,
  CORS reflected origin, 2,140 B, 19 fields; absent flags
  (`is_mintable`, `owner_change_balance`) read UNKNOWN per
  dimension. No rate-limit headers — limits UNKNOWN.
  Registry: `goplus-token-security`.

Bridge state for both is now
`REGISTRY_RECORDED_PROBED_NOT_MOUNTED`; readiness band rises
to RECORDED_EVIDENCE_GROWING from the recorded probe
evidence. **Neither screen flipped live**: opportunities
discovery is context until a candidate is identity-anchored
(pipeline still caps at PREPARED); GoPlus fills only its
contract dimensions for a named subject. Counts stay
**51/58 live + 7 structured, modes 31, bots 58/58**. Gated
seats were not probed and stay sealed. Web + mobile render
the recorded probe evidence; `src/structured-bridge-probe.ts`
is the explicit re-probe seam (evidence only, 429 hard stop,
nothing auto-fetches on render — payloads are heavy).
Guard: `scripts/structured-bridge-probe-test.mjs`.

## 8. Structured-7 depth: opportunities + risk mounted (2026-12-14)

Owner ruling same day ("build that too right now") after the
51/58 + 7 count was reported. Two screens flipped live on
already-governed legs probed + registry-recorded for those
workspaces in wave 2; counts then **52/58 live + 2 structured,
modes 31, bots 58/58**, kept distinct everywhere.

- **opportunities — LIVE (discovery context).** Mounts the
  governed DefiLlama DEX-volume + yields legs (the same legs
  Money Radar reads for candidate generation) with context-only
  notes. Identity-anchored candidate quotes and execution stay
  NOT_CONNECTED; pipeline caps at PREPARED. The recorded stage
  board keeps rendering under the live panel.
- **risk — LIVE (contract dimensions).** Mounts the governed
  GoPlus leg; each flag fills only its own dimension, null is
  UNKNOWN, no single score. Remaining dimensions and other
  subjects stay NOT_CONNECTED / recorded-evidence only. The
  19-dimension recorder keeps rendering under the live panel.
- **encyclopedia — still structured, probe recorded.**
  DefiLlama Protocols index probed keyless 2026-12-14T21:57Z:
  HTTP 200, CORS `*`, 9,249 rows, 9.89 MB, no rate-limit
  headers (limits UNKNOWN). Registry `defillama-protocols`.
  Existence evidence only; records stay UNVERIFIED until a
  per-record-class promotion ruling.
- **globe — still structured, probe recorded (closed door).**
  OSM Overpass count query (NYC bbox, crypto ATMs) probed
  2026-12-14T21:57Z: HTTP 200 with a permanent-ban error body
  for this egress, 225 B, CORS `*` — no data, count UNKNOWN.
  No mirror-hunting to evade the ban; community records would
  be unverified besides. D6 sphere-only stands until a sourced,
  verified location dataset is recorded.
- **identity / gamefi / socialfi — sealed, drafts deepened.**
  Second candidate added to each gated bridge draft (Snapshot
  space registry / DefiLlama fees category read). Nothing
  probed, nothing mounted; owner decision + canonical Major
  Activity still required first.

> Counts superseded 2026-12-15 (render-derived): 53 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg = 58. Earlier 52/58 and 56/58 live wording in this doc is historical record.

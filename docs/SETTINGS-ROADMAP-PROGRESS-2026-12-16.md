# Settings Roadmap Progress — 2026-12-16

Percent **derived from item states** in `src/settings-roadmap.ts`
(phases 0–12), computed by pure functions in
`src/settings-roadmap-progress.ts`. Nothing here is measured from
live activity, and no progress is invented: change an item's state
and every percent below changes by formula. Record/planning only —
no canonical data, routing, permissions, credentials, or execution
changes; execution stays DISABLED and gated items stay gated.

## Formula

```
percentDoneOnly = 100 * DONE / denominator
percentWeighted = 100 * (DONE + 0.5 * IN_PROGRESS) / denominator
```

- DONE is the only state counting full.
- IN_PROGRESS counts half **by convention** — labelled
  `DERIVED_NOT_MEASURED`. It is not a claim that half that work is
  done. NEXT and PLANNED count 0.
- Two denominators are always shown together:
  - **All items** = every roadmap item.
  - **Actionable** = total − GATED − WAITING_OWNER (items bots
    cannot move without Daniel are excluded).
- A zero denominator yields `null` (NO_DATA), never 0%.
- Percents are rounded to one decimal.

Showing both views matters: the actionable view alone would read
100% for Earning Intelligence (phase 10) because its EXECUTE item
is GATED and excluded — the all-items view keeps that gate
visible. Neither view alone is "the" progress; together they are
honest.

## Snapshot at base efa9b50 (Daniel at 92%, push at 95%) (derived, will drift as states change)

Local integration head, UNPUSHED and unsaved (95% rule).
50 items: 22 DONE · 7 IN_PROGRESS · 5 NEXT · 6 WAITING_OWNER ·
7 GATED · 3 PLANNED.

| View | Denominator | DONE-only | Weighted |
|---|---:|---:|---:|
| All items | 50 | 44.0% | 51.0% |
| Actionable (excl. GATED/WAITING) | 37 | 59.5% | 68.9% |

| Phase | Items | DONE | IN_PROG | NEXT | WAIT | GATED | PLAN | All DONE% / wtd% | Actionable denom | Act. DONE% / wtd% |
|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---|
| 0 foundation | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 100 / 100 | 4 | 100 / 100 |
| 1 networks | 5 | 3 | 0 | 2 | 0 | 0 | 0 | 60.0 / 60.0 | 5 | 60.0 / 60.0 |
| 2 apis | 7 | 2 | 2 | 1 | 1 | 1 | 0 | 28.6 / 42.9 | 5 | 40.0 / 60.0 |
| 3 wireless | 4 | 2 | 0 | 0 | 1 | 0 | 1 | 50.0 / 50.0 | 3 | 66.7 / 66.7 |
| 4 wallet | 7 | 4 | 0 | 1 | 1 | 1 | 0 | 57.1 / 57.1 | 5 | 80.0 / 80.0 |
| 5 screens | 4 | 2 | 1 | 0 | 1 | 0 | 0 | 50.0 / 62.5 | 3 | 66.7 / 83.3 |
| 6 data-intelligence | 4 | 2 | 2 | 0 | 0 | 0 | 0 | 50.0 / 75.0 | 4 | 50.0 / 75.0 |
| 7 ai-compute | 2 | 1 | 0 | 1 | 0 | 0 | 0 | 50.0 / 50.0 | 2 | 50.0 / 50.0 |
| 8 discovery | 2 | 0 | 1 | 0 | 0 | 1 | 0 | 0 / 25.0 | 1 | 0 / 50.0 |
| 9 physical | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 / 0 | 2 | 0 / 0 |
| 10 earning-intel | 2 | 1 | 0 | 0 | 0 | 1 | 0 | 50.0 / 50.0 | 1 | 100 / 100 |
| 11 gates | 4 | 0 | 0 | 0 | 1 | 3 | 0 | 0 / 0 | 0 | null / null (NO_DATA) |
| 12 save | 3 | 1 | 1 | 0 | 1 | 0 | 0 | 33.3 / 50.0 | 2 | 50.0 / 75.0 |

Free-signup queue at this snapshot: Groq, OpenWeather,
DexPaprika, Finnhub, SerpApi, OpenAQ IN_PROGRESS via secure
cards, keys NOT yet in Netlify (code: `KEY_NOT_YET`, OpenAQ
`VERIFICATION_PENDING`). Wallet API keys YES (dashboard →
Netlify secret only); seed phrase / private key NEVER.

Note: the existing `ROADMAP_COUNTS.percentDone` in
`settings-roadmap.ts` is the rounded all-items DONE-only percent
(44% at efa9b50); this module adds the weighted and actionable views beside
it, it does not replace that count. The Gamified Settings Roadmap
panel/config (`src/config/settingsRoadmap.config.json`) is record
only; live counts stay derived from the roadmap module.

## Next bot step queue

`nextBotStepQueue()`: phase order first (finish a phase, then move
to the next), then IN_PROGRESS > NEXT > PLANNED within a phase.
DONE needs no step; GATED / WAITING_OWNER go to `ownerStepQueue()`
(13 items at snapshot) so owner-blocked work is never silently
queued for bots. Snapshot queue (15 steps):

1. Phase 1 NEXT `net.expand` — free public read route per chain, verify, mark live.
2. Phase 1 NEXT `net.blast-moonbeam` — find working free endpoint, re-probe.
3. Phase 2 IN_PROGRESS `api.stored` — test stored keys one by one via gateway.
4. Phase 2 IN_PROGRESS `api.free-signup` — finish six secure cards, key → Netlify, gateway-test.
5. Phase 2 NEXT `api.need-key` — move keys dashboard → Netlify in-browser, never chat.
6. Phase 3 PLANNED `wl.wifi-gps-bt` — only with explicit permission per feature.
7. Phase 4 NEXT `wal.api-keys` — wallet API keys dashboard → Netlify; seed/private never.
8. Phase 5 IN_PROGRESS `ui.toggles` — presentation only.
9. Phase 6 IN_PROGRESS `data.verify` / `data.gaps` — gateway tests + signup queue.
10. Phase 7 NEXT `ai.local` — configure only with Daniel approval, $0 first.
11. Phase 8 IN_PROGRESS `disc.catalog` — classify, stop at APPROVE.
12. Phase 9 PLANNED `phys.iot` / `phys.workshop` — hardware-gated.
13. Phase 12 IN_PROGRESS `save.95` — push at 95% (tap), then save exact code.

Next steps in plain order: finish secure cards → keys to Netlify
→ gateway tests → stored-key tests → Daniel device checks
(preview unlock, 360px, APPROVE (SHADOW), public wallet address)
→ missing chains / Blast-Moonbeam → at 95% push then save →
gated items stay gated until Daniel rules.

Queue entries carry each item's own `botStep` text from the roadmap;
this module adds ordering only and authorizes nothing new.

## 95/95 save/push thresholds — record only

Daniel's rule (2026-12-16 20:37, supersedes push-at-90 /
save-at-90): **build everything; push at 95% of the Muse limit;
save at 95% after everything is pushed and built; nothing saved
before 95%.** This is a usage-limit rule, **not** a roadmap
percent — do not conflate it with `pushAtPercent: 95` /
`saveAtPercent: 95` in `settingsRoadmap.config.json` or the
roadmap's `save.95` item, which are roadmap-progress percents.
Same number, different basis.

`SAVE_PUSH_THRESHOLDS` records the rule; `savePushThresholdState()`
only classifies a usage percent supplied by the caller. This module
measures no usage (missing/invalid input is UNKNOWN), pushes
nothing, saves nothing, and every push still needs Daniel's tap on
the approval card.

## Files & test

- `src/settings-roadmap-progress.ts` — pure functions:
  `overallRoadmapProgress`, `phaseRoadmapProgress`,
  `nextBotStepQueue`, `ownerStepQueue`, `savePushThresholdState`,
  `roadmapProgressProblems`, `CURRENT_ROADMAP_PROGRESS`.
- `scripts/settings-roadmap-progress-test.mjs` — validator,
  counts vs roadmap data, both formulas recomputed, synthetic
  one-of-each-state pin (all 16.7/25.0, actionable 25.0/37.5),
  zero-denominator null, queue ordering/exclusions, 95/95
  record and classifier, config distinction, snapshot efa9b50,
  free-signup queue, wallet key rule, next steps, purity.
- `scripts/settings-roadmap-test.mjs` — phases 0–12, gated
  never toggleable, snapshot/95-95/queue/wallet/next-steps pins.
- No push, no save (95% rule); main/PR #1 untouched.

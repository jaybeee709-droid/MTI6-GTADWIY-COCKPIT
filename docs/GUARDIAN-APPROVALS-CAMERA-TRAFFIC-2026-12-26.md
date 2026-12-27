# Guardian approvals — camera/traffic/commercial (lane C, 2026-12-26)

Built on a copy of `master-api-registry-1226` (head `5b9c5f2`) in
`guardian-traffic-1226`. No enforcement flip, no accounts, no push.

## Audit: four "Guardians" that must not be conflated

| Surface | Where | Honest state |
|---|---|---|
| Guardian decision engine | `guardianDecide()` + `planMasterFallback()` in `src/master-universal-api-registry.ts` | Pure read-only verdicts: `ALLOW_READ` / `FALLBACK_NEXT` / `LOCAL_FALLBACK` / `NOT_CONNECTED` / `REFUSE`. 429 hard stop, 80% near-limit switch, KEY_STORED/candidate/dead/gated never routed, unknown freshness/cost falls back, execution `DISABLED` in every verdict. |
| Gateway guard proxy | `netlify/functions/mti6-proxy-guard.mjs`, clamped in `mti6-proxy.mjs` | Wired 2026-12-18 **observe-only**; `ratecap`/`enforce` clamped to `observe` until a separate Daniel tap. `CONTROL_PLANE_AUTH_ENFORCED = false`. Denies nothing; budgets are per-warm-instance best-effort, never a hard cap. |
| Angels | `src/angel-security.ts` (+ shared model) | Alert lifecycle only, **no detectors behind it**, no autonomous enforcement. An alert exists only because Daniel recorded it. |
| "The Guardian" newspaper API | census `gateway.guardian`, master registry news-civic | `KEY_STORED`, not connected. A news provider, not a security mechanism. |

Gap found: the decision engine had no **approval** layer. Facts could
in principle describe a reachable-but-unlicensed feed as clean. This
lane adds that layer in front of `guardianDecide()`.

## Camera/traffic approvals (as recorded in-repo)

- **511NY** — application already submitted, manual review, **do not
  re-apply**. Free if approved (10 calls/60s, "powered by 511NY"
  attribution). Blocked until approved; key then goes to proxy/secure
  store only.
- **NYCDOT cameras** — gateway reachability measured **2026-12-18
  (dated, not remeasured)**, but data-sharing agreement requested
  2026-12-18 and unsigned: `BLOCKED_AGREEMENT`. `cameras.nyc` returns
  403 before any upstream fetch. Reachability is not rights.
- **Windy webcams / Utah UDOT** — measured 2026-12-18 dated; may serve
  only as dated SNAPSHOT with terms (Windy link-back/credit, no
  cache/archive, never LIVE video). Recheck owed.
- **Caltrans / Maryland / Louisiana** — keyless gateway legs wired,
  **UNMEASURED**. Wired ≠ tested ≠ live; dated split probe per feed owed.
- **NYC Open Data (Socrata)** — free, keyless/app-token optional,
  `NOT_CONNECTED`; no dataset wired or measured.
- **Open511** — candidate only; no single 511 API, each jurisdiction
  governed individually.
- **Mapbox** — `KEY_STORED` (2026-12-24), not connected, no traffic leg tested.
- **TomTom / HERE Traffic, EarthCam** — commercial, gated (below).

Fallback floors stay honest: cameras → marker only → `NO_DATA`;
traffic → road network without traffic, labelled → `NOT_CONNECTED`.
Today every traffic leg is approval-blocked, so traffic chooses nothing.

## Commercial-only-when-needed rule (encoded)

`commercialGate()` in `src/guardian-approvals.ts`:

1. Free leg can serve → `USE_FREE_FIRST`, commercial refused.
2. Free chain not walked / gap not documented → `NOT_NEEDED_YET`.
3. Cost UNKNOWN, card required, or cost over the **$0 default ceiling**
   → `NEEDS_DANIEL_SPECIFIC_YES` (named service + exact terms + cap).
4. Specific yes recorded → only `PREPARED_FOR_OWNER`; `spend: DISABLED`
   always. The paid step itself remains Daniel's tap, never automatic.

## Slice built

- `src/guardian-approvals.ts` — approval states/records (11: 7 camera,
  4 traffic), `planApprovalFallback()` (approval gate decided before
  Guardian is consulted; caller facts cannot override approval state,
  licence, or execution), `commercialGate()`, counts + validator.
- `src/components/settings/GuardianApprovalsPanel.tsx` — read-only
  plain-words section wired into Function Hooks (one import + one line
  in `FunctionHooksPanel.tsx`). No buttons, no switches.
- `scripts/guardian-approvals-test.mjs` — approval/commercial/fallback
  checks, incl. perfect-facts-cannot-talk-past-a-block and 429 step-down.

## Not done / still gated

Enforcement flip (guard ratecap/enforce, auth) — Daniel tap. 511NY
approval and NYCDOT signature — waiting on them, do not re-apply.
Caltrans/MD/LA dated probes, NYC Open Data dataset wiring, Windy/Utah
rechecks — owed before any current-live claim. No commercial signup.

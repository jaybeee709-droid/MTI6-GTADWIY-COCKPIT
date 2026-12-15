# Handoff — 2026-12-15 Next Stack (Lane 12b, docs/handoff)

Written 2026-12-15 under Daniel's explicit build-up authorization
(2026-12-15 12:25 EST). This document pins state; it authorizes
nothing by itself. MAP → REVIEW → AUTHORIZE → BUILD → VERIFY IN
PREVIEW still applies to every lane below.

## Pinned heads (verified in this clone at write time)

- **Base / development head:** `4e16124`
  (`4e161240a79057f0fc670ccdbb6a3178ed8ab715`,
  "Six-lane stack ac: docs84, Brave walkthrough, DEX gated legs,
  GSI 360"). This lane (`lane/12-docs-handoff`) branched from it.
- **main:** `f785c45` (`f785c45aa2cd27a59e1900630818836dc1e9ed78`)
  — frozen initial shell. **Do not touch main.**
- **PR #1: HOLD.** Do not merge, resolve conflicts, rebase onto it,
  or deploy development to production without Daniel's explicit,
  specific approval naming that action.
- **Push awaits Daniel's tap.** Work in the 12 lanes below is
  local-commit only until Daniel approves a push on the approval
  card. A push yes does not cover a rebase; each needs its own
  named yes. No force-push, no history rewrite, no Netlify
  settings change.

## Canonical counts (sourced)

Source: `docs/COUNTS-REFRESH-2026-12-15.md` (itself pinned at
`43bd19d`; no count-changing lane has landed on development since
that would supersede it at `4e16124` — if a lane below changes a
count, that lane must update the counts doc in the same commit).

- **API panel: 84 keyless + 7 keyed seams, kept separate.**
  84 = 14 tiers × 6 governed keyless providers. The 7 keyed seams
  (LI.FI, Relay, OpenAQ, NASA FIRMS, CoinMarketCap, Helius,
  LocationIQ) are **outside** the 84 — never "91". All 7 are
  NOT_CONFIGURED until Daniel places keys in Netlify env. A seam
  is a prepared pipeline, not a connected provider. Panel,
  registry (91 entries), and wired (82) are three different
  denominators. Registry derivation (measured 2026-12-15,
  correcting the stale "registry (90)"): `API_REGISTRY` =
  catalog parts 19 + 49 + 23 = 91 entries, `wired: true`
  19 + 43 + 20 = 82; see `docs/COUNTS-REFRESH-2026-12-15.md`.
  84 + 7 = 91 is arithmetic coincidence, never a panel total.
- **DEX58: 53 live-leg + 2 structured + 3 gated/no-feed shell +
  0 no-live-leg = 58.** Correct line form: "53/58 LIVE-LEG +
  2 STRUCTURED + 3 GATED/NO-FEED + 0 NO LIVE LEG". Never collapsed
  (the old quoted "56/58 live" overclaimed live by 4), never
  rounded up. STRUCTURED (globe, encyclopedia) is not LIVE.
  Rendering the 3 shells (ai-compute, modular, cex-intelligence)
  still needs an owner ruling.
- **Mobile: 14 sections** (4 tab + 10 stack). Section states are
  honest shell states (NOT_CONNECTED / UNVERIFIED / UNAVAILABLE /
  UNKNOWN), not live-data claims.
- **Web screens 25. Route smoke 89. Interaction modes 31.
  Bots present 58/58. Angels 7. Encyclopedia 2,784 UNVERIFIED**
  (the number is carried as UNVERIFIED, not as a measured census).
  **IndexedDB v3. `CAN_EXECUTE = false`.**

Superseded values (52+2+3+1, API panel 72/78, quoted 56/58) live
only in dated historical docs under a superseded banner; bodies
stay as record.

## ⚠️ Manasseh canonicalization — CONFLICT, UNVERIFIED

**This handoff asserts neither side and changes no
canonicalization.** Two records disagree:

1. **Repo record:** `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`
   claims a Dec 14 owner ruling making MANASSEH the canonical
   principal, DAN a legacy alias auto-resolving to MANASSEH, and
   describes implementation in
   `packages/knowledge-data/src/principal-aliases.ts` and across
   the permission/audit/ledger layers.
2. **Parent/Daniel record:** Daniel has **not** answered whether
   that was his call, and the recorded ruling on the parent side
   was **Dan kept / Manasseh reserved**.

Until Daniel rules in his own words, treat the Dec 14 document's
"owner ruling" framing as **UNVERIFIED**. Do not cite it as
Daniel's decision, do not extend the alias/canonicalization work,
and do not revert it either — both directions need his ruling.
This is an owner-queue item (below), not a lane decision.

## The current 12 lanes

Six stopped lanes carried into this stack, plus six new ones.
Each lane works on its own branch from `4e16124`, commits locally,
and waits for Daniel's push tap. Lane order is not priority order.

**The six stopped lanes (resumed/carried):**

1. Preview gate 360px (`lane/01-preview-360`)
2. DEX flip evidence (`lane/02-dex-flip`)
3. Earning walkthrough #4 (`lane/03-earning4`)
4. API Tier 15 hunt (`lane/04-api-tier15`)
5. Mobile parity sweep (`lane/05-mobile-parity`)
6. Intelligence fabric depth 2 (`lane/06-intel-fabric2`)

**The six new lanes:**

7. Backup-gap prep (`lane/07-backup-gap`)
8. Count/truth reconciliation (`lane/08-count-truth`)
9. Test/CI/a11y/perf (`lane/09-test-ci-a11y`)
10. Workforce registry truth (`lane/10-workforce-truth`)
11. Security / F2–F4 shadow (`lane/11-security-shadow`)
12. Docs/handoff (`lane/12-docs-handoff` — this document)

Branch names above are as created in this clone at write time;
verify with `git branch` before relying on them. A lane name is
not a status claim: "stopped", "running", and "done" must be
checked against the lane's actual commits/tests, never assumed
from this list.

## Owner queue (Daniel's taps/inputs — nothing here is agent-doable)

1. **Manasseh ruling** (see conflict above): was the Dec 14
   canonicalization his call? Dan kept / Manasseh reserved, or
   MANASSEH canonical / DAN legacy alias? Unanswered.
2. **7 keyed seams NOT_CONFIGURED** — LI.FI, Relay, OpenAQ,
   NASA FIRMS, CoinMarketCap (env name `MTI6_CMC_API_KEY`),
   Helius, LocationIQ. Keys go only into Netlify encrypted env
   fields, entered by Daniel — never into chat, GitHub, source,
   or screenshots. KEY STORED ≠ connected: KEY STORED → BACKEND
   CONFIGURED → CONNECTION TESTED → PROVIDER AVAILABLE → STAR
   ROUTING AUTHORIZED.
3. **CoinGecko key name** — the proxy reads
   `MTI6_COINGECKO_API_KEY` (name task-supplied for this handoff;
   verify against the proxy code before Daniel enters anything).
   Until the key is placed under the name the proxy actually
   reads, NO_DATA is the honest price state.
4. **Wallet address** — unanswered; never invent one. Reading
   public chain data is not transaction authority;
   `CAN_EXECUTE = false` stands regardless.
5. **Preview / owner-lock taps** — Daniel unlocking Deploy
   Preview and clicking APPROVE (SHADOW) in the Browser Read
   surface is still unproven live; live fetch needs its own
   ruling. Bots do not yet browse, sign in, or submit forms.
6. **Claude keys expire Dec 18** — Daniel's pick pending: let
   the three keys lapse (STAR was never routed to Claude,
   balance $0) or create one uniquely named replacement himself
   in Netlify before Dec 18. Never paste a key in chat.
7. **OneDrive unverified** — not connected; no system connector.
   Recommended route (custom Microsoft Graph connector) needs
   Daniel to register a free Entra app and sign in. Until then,
   OneDrive is a blocked save-record leg, named as such.
8. **Push tap** for any lane's local commits to reach GitHub
   development (see pinned heads above).

Silence is not approval on any of these. Ask once, plainly, then
wait.

## Truth rules (binding on every lane)

- Never fabricate live bot activity, earnings, balances, trades,
  security events, API connectivity, deployment status, or
  telemetry. Demo/simulated/shadow/session-only/unmeasured states
  are labelled exactly as what they are.
- `UNKNOWN ≠ 0`, `NO_DATA ≠ 0`, `UNMEASURED ≠ 0`,
  `NULL ≠ UNVERIFIED`, `NOT_APPLICABLE ≠ UNVERIFIED`. "0 stale"
  is a measured census only when the freshness check actually
  ran. An unconnected asset amount is NO DATA, never $0.00.
- No financial execution of any kind. Wallet EXECUTE is disabled
  by design; `CAN_EXECUTE = false` is not a lane-editable flag.
- Secrets never in chat, GitHub, source code, screenshots, or
  messages — secure forms / dashboards only. Do not delete keys,
  change account security settings, or create accounts/credentials
  without Daniel's specific authorization.
- Pasted architecture/status proposals are other-AI text until
  verified against the live branch; Daniel's short own-word
  authorizations are the rulings. Discussion ≠ decision ≠
  authorization ≠ build ≠ push.
- Do not commit `node_modules/` or `dist/`. Verify tests before
  claiming anything shipped; "looks good" is not PASS.

## Parked / explicitly not authorized by this handoff

- main, PR #1, production deploy, Netlify settings, force-push,
  history rewrite — all closed (above).
- Money movement, paid APIs/services, account creation, secret
  handling beyond Daniel's own dashboard entry — closed.
- Live browser fetch by bots, form submission, sign-ins — needs
  its own ruling after the shadow approve click is proven.
- Any Manasseh/Dan canonicalization change in either direction —
  awaiting Daniel's ruling (conflict flagged above).
- Device purchases (laptop/PC/tablet/VPS) — planning only, no
  purchase authorized.

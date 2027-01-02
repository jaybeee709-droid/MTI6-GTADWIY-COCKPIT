# Copilot Instructions - MTI6-GTADWIY-COCKPIT

Owner: Daniel. This file is the authoritative standing context for any AI agent working in this repository.

## 1. Branch Targeting Rule (Strict)
- **Target `development` ONLY.** Never commit, push, open PRs directly into, or modify `main`.
- All feature work, refactors, and configuration updates must happen exclusively on the `development` branch.

## 2. Authorized Tech Stack (Free & AI-Friendly)
The project is authorized to use the following modern, free, AI-friendly stack:
- **Core:** React 18 + Vite + TypeScript
- **Styling & UI:** Tailwind CSS + shadcn/ui + Lucide (`lucide-react`)
- **Data & 3D Visualization:** Recharts (2D charts/telemetry) + Three.js / D3 (3D World Globe & spatial views)
- **State & Persistence:** Zustand + IndexedDB (local-first persistence)
- **Hosting & PWA:** Progressive Web App (`vite-plugin-pwa`) hosted on Netlify

## 3. World-Based OS Architecture
- **Master Home:** The **World Globe** serves as the root spatial hub and master home of the OS.
- **10 Self-Contained Worlds:** Navigation is rooted at the World Globe and branches into 10 self-contained Worlds.
- **Strict Domain Separation:**
  - **Crypto World** is **strictly crypto** (digital assets, chains, wallets, on-chain telemetry).
  - **Earnings** is **strictly non-crypto** (fiat income, revenue streams, dividends, traditional payouts).
  - Never mix crypto data into Earnings or non-crypto earnings into Crypto World.
- **OS Shell Components:**
  - **Top Command Bar:** Universal Search and Accounts button.
  - **View Mode Switcher:** `Standard`, `Advanced`, and `All`.
  - **Execution Mode Strip:** `MANUAL`, `MANUAL+AI`, and `AUTO`.
  - **10-World Navigation:** Rooted at World Globe.
  - **Floating Window Manager:** Multi-window workspace management.
  - **STAR Orb:** Persistent lower-right AI assistant orb.
- **Design System:** Always use the exact MTI6 color tokens defined in `src/tokens.ts` (`MTI6_COLORS`, `MTI6_WORLD_OS`).

## 4. Security & Zero-Secrets Policy
- **Zero Storage of Secrets:** Never store, log, persist, or hardcode private keys, seed phrases, mnemonic phrases, API secrets, or sensitive credentials anywhere in the repository, IndexedDB, `localStorage`, `sessionStorage`, or client state.
- All external integrations must remain read-only or user-authorized at runtime without persisting secret material.

## 5. Current State (refreshed 2026-12-19, base `3377120`; re-verify live head)

Living pickup handoff: `docs/NEXT-CHAT-START-HERE-2026-12-19.md`
(counts audit `docs/DOCS-TRUTH-REFRESH-2026-12-19.md`; older
`docs/START-HERE-2026-12-14.md` banner + dated body) — read it
before acting; re-verify the live development head first. Preview:
https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app/ (URL
constant, head changes; preview unlock was still a pending
owner tap at `3377120`). Main `f785c45` untouched; PR #1 open
(head = development tip at `3377120`), unmerged, HOLD —
never merge without the owner.

- **Counts:** DEX58 render truth 53 live-leg + 2 structured
  (encyclopedia, globe RECORDED_ONLY) + 3 gated/no-feed shell +
  0 no-live-leg = 58 total (options leg wired; prior 52+2+3+1 and
  quoted 56/58 are superseded); app screens 25 (GTADWIY its
  own nav section); mobile 25 sections, parity 25/28 (derive: scripts/count-truth-derivation.mjs); sweep 941 runner-discovered suites at `c32cb4ef` (discovered, not passed); route smoke denominator 89 checks; modes 31;
  bots 58/58; Angels 7; API panel 84 keyless + 7 keyed seams (seam ≠ live);
  encyclopedia 2,784 records, all UNVERIFIED.
- **Identity:** STAR 3.0 above 12 Tribe principals; **MANASSEH
  canonical, DAN legacy alias** auto-resolved DAN → MANASSEH
  (owner ruling Dec 14, 2026;
  `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`).
- **Runtime gate OPEN** (Dec 14): governed runtime only,
  `CAN_EXECUTE = false` in code (owner $10 test cap is policy,
  flash kill HALTED, $0 spent), WORKERS ACTIVE = fresh
  heartbeats only. Paper Arena A/B is PAPER, never real money.
- **Mining Store** shelved in both Crypto World and Earnings World
  (owner ruling — this supersedes the strict-separation note in §3
  for the Mining Store only): 67 mining sources, 101 earning
  sources, cloud mining 0 verified. Bots prepare/hunt; the owner
  joins himself. Earning order: **Honeygain first, Kryptex last**.
- **Honesty:** UNKNOWN is never zero; DISCOVERED ≠ VERIFIED;
  never claim LIVE without evidence; no fabricated balances.

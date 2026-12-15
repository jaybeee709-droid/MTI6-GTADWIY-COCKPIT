# AGI Operating Model — Traditional AI vs the MTI6 AGI World

Owner doctrine, Daniel, 2026-12-13. This document records Daniel's
distinction and the honesty contract that governs every AGI surface
in MTI6-GTADWIY-COCKPIT. The same doctrine is encoded as a shared
contract in `packages/knowledge-data/src/agi-districts.ts`
(`AGI_DOCTRINE`, `NEVER_FAKE_WORK_RULE`), consumed by the web Globe
headquarters overlay and the Expo phone/tablet AGI panel — one home,
never copied, so web/mobile/tablet cannot drift.

## The distinction

**Traditional AI** lives in a chat window. It answers, claims work
happened in text, is anonymous or renamed per prompt, is "always on"
by assertion, and gives confident single answers or scores. It has
no place, no team, no headquarters, and no memory of the room.

**The MTI6 AGI World** is a living command world, not a dashboard
and not a chat box:

- The **World Globe is home** — a Living Digital Twin / operating
  surface. Every major subsystem is viewable, navigable and
  actionable from the Globe whenever practical.
- **STAR** (he/him; his face is Daniel's own portrait) is the main
  persistent named assistant. He supervises; he is never assigned a
  district seat or a lane.
- The **canonical 12 Tribe principals** — JUDAH, REUBEN, GAD, ASHER,
  NAPHTALI, MANASSEH, SIMEON, LEVI, ISSACHAR, ZEBULUN, JOSEPH,
  BENJAMIN — keep permanent identity. Role labels (Research, Risk,
  Builder, Security, …) are **assignments only**, never renames and
  never bot names.
- **Angels** (MICHAEL, GABRIEL, RAPHAEL, URIEL, RAGUEL, SARIEL, REMIEL — 7 approved, owner ruling 2026-12-14) are a
  separate security registry, never Tribe members.
- Bots are **embodied and present**: visible figures, themed
  workspaces/districts/facilities, conversational command from
  Silent to Command Council ("STAR, show me the research team"),
  presence that changes only with real measured state.

## The never-fake-work rule

> Never fake work: no district, facility, team, pin, route, listing,
> balance, trade or activity is shown unless a recorded
> assignment/task, a measured read, or a connected provider backs
> it. PLANNED and NOT_CONNECTED are honest states, not gaps to
> decorate.

Concretely, on every AGI surface:

- **LIVE means measured.** Presence is LIVE only for work/speech
  measured in the open page, PAGE_OPEN only while the surface is
  open, SERVER_TICK only from a fresh measured server read (a stale
  tick downgrades to standby). Everything else is PLANNED standby
  or NOT_CONNECTED — with the evidence stated.
- **UNKNOWN is never zero.** Unmeasured assignments, tasks, open-task
  counts, health or totals read UNKNOWN / NO_DATA / UNAVAILABLE.
  A measured empty record reads NO_TEAM_RECORDED / NO_DATA — it is
  never dressed up, and absence never renders green.
- **No single score.** No district, bot, risk or confidence score
  collapses the evidence. Dimensions stay separate and labelled.
- **No geographic invention.** Districts and facilities are
  headquarters-overlay identity over the Globe. They carry **no
  geographic pin, lat/lon, address or place claim**. Crypto stays
  sphere-only on the flat Globe (D6). A pin exists only from a
  specific recorded location with provenance (D4).
- **Red is reserved.** Red appears only for a CONFIRMED + ACTIVE
  alert. District accents are identity, never status, never red.
- **Execution is DISABLED.** Bots discover, rank, explain and
  prepare to PREPARED. Daniel approves each action and signs in his
  own wallet. No bot/district/team executes, signs, sends or moves
  money — by design, not by outage.

## Districts and facilities

Eight Globe districts, in Daniel's order. State is the district's
recorded-surface state; it never claims live activity inside.

| District | State | Honest basis |
|---|---|---|
| Research | RECORDED | Research/knowledge surfaces + governed search records exist; activity only from recorded assignments/tasks. |
| Security | RECORDED | Angel/alert registry exists; no always-on watcher claimed; red only CONFIRMED + ACTIVE. |
| Crypto | RECORDED | Crypto Globe / DEX preparation surfaces exist; live legs labelled per screen; sphere-only pins (D6). |
| Infrastructure | RECORDED | Federation/acquisition catalogs exist; health UNMEASURED until a real gateway probe. |
| Delivery | NOT_CONNECTED | No carrier/food/logistics provider connected. No pins, routes, ETAs or activity until one is. |
| Commerce | PLANNED | Recorded earnings categories exist; no commerce provider/team connected; totals UNAVAILABLE. |
| Real Estate | NOT_CONNECTED | No lawful real-estate provider/recorded listing source. No listings, prices or property pins invented. |
| Government | PLANNED | No government provider/team connected; recorded public sources stay labelled by source. |

Named headquarters facilities (virtual rooms, overlay only):

- **Research Facility** (Research) — RECORDED surfaces back the room.
- **Engineering Workshop** (Infrastructure) — RECORDED builder/
  federation surfaces back the room.
- **Security Ops Center** (Security) — RECORDED Angel/alert registry
  backs the room; no always-on watcher claimed.
- **Global Network Ops** (Infrastructure) — PLANNED as an always-on
  ops floor (VPS runtime not live); today: recorded catalog +
  measured probe state only.

A bot is "in" a district/facility only through a **recorded
assignment** whose role matches the district (Security also seats
the approved Angel registry as recorded standby). Unmeasured
assignments (e.g. a surface with no mirrored assignment store) read
team **UNKNOWN** with a null count — never an invented roster and
never zero. "STAR, show me the X team" opens the headquarters
overlay (Globe → DISTRICTS) and STAR's line speaks only the
recorded summary.

## LIVE vs PLANNED — where the AGI World actually stands

LIVE / RECORDED today:

- Globe shell with edge tabs, depth panel, districts headquarters
  overlay and recorded team derivation (this package).
- Measured presence model (page/server-tick/standby) and the
  conversational turn queue over recorded lines only — no recorded
  line, no invented response.
- Server-tick DEX practice/research rotation when a fresh measured
  read proves it; stale evidence downgrades.
- Shared web + Expo phone/tablet contracts (single home in
  `packages/knowledge-data`); tablet gets the same setup as mobile,
  not a phone-only afterthought.

PLANNED (named, gated, never claimed early):

- Always-on bot presence with the app closed (VPS worker runtime;
  provisioning + Daniel's go-live decision are the gates).
- Photoreal digital-human embodiment + lip-sync (Phase 2; provider
  + cost class approved by Daniel first). Illustration is Phase 1.
- Voice mimic of Daniel's **own** voice only, with his explicit
  revocable consent. Cloning/mimicking other people: NOT_CONNECTED,
  refused — no gate opens it.
- Staffed Delivery / Real Estate / Commerce / Government districts
  (each needs its real provider/records + recorded team).
- STAR controlling Daniel's device (local hands): NOT_CONNECTED
  until the companion is installed, permissions granted, the device
  registered, and Daniel approves each command.

## Owner gates that this doctrine does not lift

PR #1 merge / production, financial execution, repo visibility,
destructive operations, provider credentials/connections, Netlify
changes and IndexedDB migrations remain Daniel's explicit specific
decisions. Building on `development` under his standing
authorizations never lifts them, and no district, facility or bot
may present a gated capability as live.

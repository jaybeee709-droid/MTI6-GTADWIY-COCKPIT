# MTI6 Phased Infrastructure Plan

## Provenance

- Source: pasted structured plan, endorsed by Daniel in his own words on 2026-12-07 22:58 EST: "That's exactly how I'd do it."
- Status: direction / plan only. Not a build authorization. MAP → REVIEW → AUTHORIZE → BUILD still applies for each component (see Reconciliation, item d).

## Principle

Don't let infrastructure become the blocker.

## Phase 1 — Build and perfect, portable

Build and perfect on Desktop PC, Laptop, GitHub, Netlify first. Make everything portable.

Components:

- World Engine
- Workforce OS
- Work Ledger
- Mission Engine
- Training Academy
- Simulator
- Bot Operations
- DEX
- Crypto World
- World Globe
- Intelligence Fabric

## Phase 2 — VPS when financially ready

When financially ready, rent VPS infrastructure and move services over gradually, without changing architecture.

Example:

```text
PC
  ↓
Workforce OS
Mission Engine
Simulator
```

becomes:

```text
VPS
Workforce OS
Mission Engine
Simulator
```

## Phase 3 — Run both

Desktop + Laptop + VPS.

Architecture:

- Desktop = Cockpit
- Laptop = Mobile Command Center
- VPS = 24/7 Workforce

## Constitutional Rule — three modes

Every major service must support:

- Local Mode — runs on PC only.
- Hybrid Mode — PC + VPS.
- Cloud Mode — mostly VPS.

Resilience:

- If a VPS fails, PC still works.
- If your PC fails, VPS still works.
- If internet is down, local systems still work.

## Build Rule — what I'd tell Muse

Build MTI6 as a portable workforce platform.

- Assume no VPS today.
- Assume VPS tomorrow.
- Every service must run Local, Hybrid, Cloud without redesign.
- Never make a component depend on a specific VPS provider.
- Use adapter-based architecture.

Future-hostable:

- Workforce OS
- Mission Engine
- Work Ledger
- Browser Manager
- AI Router
- Knowledge Services

Current host:

- PC
- Laptop
- Netlify

---

## Reconciliation

Gaps and conflicts flagged openly. None of these are silently resolved.

### (a) Desktop PC is a planned host, not a confirmed current one

Phase 1 lists "Desktop PC" as a host, but per the record Daniel does not own a desktop PC yet. His device order (Dec 5, his own words) is: phone first, then buy a laptop, then build a PC, then tablet later — the PC is planned to be built AFTER buying the laptop, and the Acer Desktop was mentioned but is not in his device order. The laptop (which he is using now, 2026-12-07) is the current local host. Do not claim he owns a desktop PC.

### (b) Cloudflare Control Plane is already deployed and is missing from the host list

The plan's host list (PC, Laptop, Netlify) omits the already-deployed Cloudflare Control Plane Worker (`mti6-control-plane`, URL `https://mti6-control-plane.jaybeee709.workers.dev`, deployed 2026-12-07, gate OFF). Cloudflare is already a cloud host for the Control Plane. This must be reconciled with the plan's host list. The plan may be about workforce services rather than the Control Plane, but the omission is explicit here.

### (c) Phase 2 VPS rental is a paid step — not authorized now

Renting a VPS costs money. It needs Daniel's go-ahead when he is financially ready; it is NOT authorized now. The free-first direction stands.

### (d) This plan does not authorize building anything

The plan is a direction/plan, not a build authorization. MAP → REVIEW → AUTHORIZE → BUILD still applies for each component. The components are already covered by delivered MAPs (Workforce OS, Work Ledger W4, Mission Engine, Builder) and existing docs (Intelligence Fabric). No component in this plan is authorized to build by this plan alone.

### (e) Alignments with existing rules

- The adapter-based / never-depend-on-one-provider principle aligns with the existing Capability Router rule (capabilities, not vendor names; never hard-code providers) and the provider-independence principle recorded with the tiered AI provider list (2026-12-07).
- The "assume no VPS today, assume VPS tomorrow" approach aligns with foundation Option A (Cloudflare) being the already-deployed cloud layer while the workforce services are built portable.

# Security Alerts — 2026-12-16

`src/security-alerts.ts` is a pure classifier and presentation
policy. It has no detectors, no feed, and no stored events: an
alert fires only on measured event input, and the classifier
refuses anything unmeasured. Nothing here scans, monitors, signs
in, sends, or executes — execution stays DISABLED.

## Five levels (aligned with immersive-command)

Levels, colours, cues, and priorities are derived 1:1 from
`ALERT_LEVELS` in `src/immersive-command.ts`, so the two cannot
drift:

| Level | Colour | Priority | Ack required | Quiet mode |
|---|---|---|---|---|
| information | blue `#00B7FF` | 1 | no | visible only |
| success | green `#32D74B` | 2 | no | visible only |
| caution | amber `#FFB340` | 3 | yes | visible only |
| high | orange `#FF7A1A` | 4 | yes | interrupts |
| critical | red `#FF3B30` | 5 | yes | interrupts |

- Red `#FF3B30` is critical-and-active only. A critical event
  that is not active is refused at classification
  (`ACTIVE_REQUIRED_FOR_CRITICAL`); a critical alert that later
  goes inactive drops the red and presents orange, labelled
  `[INACTIVE]`.
- Visible equivalents always: every level carries a text label,
  an icon name, a border pattern, an aria-live politeness, and
  banner text. Colour and sound are never the only signal.
- Quiet mode: only high/critical interrupt (sound / assertive
  banner). Lower levels stay visible in the list — quiet mode
  never hides the visible equivalent.

## Measured-only classification

`classifySecurityEvent(input)` accepts only a closed set of
generic categories with `measured: true`, an id, a source, and a
valid observed-at timestamp. It refuses, with a named reason:
unmeasured input (`UNMEASURED`), missing provenance
(`MISSING_PROVENANCE`), unknown categories (`UNKNOWN_CATEGORY`),
inputs carrying sensitive fields such as password/token/email/
detail (`SENSITIVE_DETAIL_REFUSED`), and inactive criticals.
Titles are generated generically from the category — callers
cannot inject free-text detail, so no sensitive detail can ride
into an alert. No fabricated security events, ever.

## Acknowledgement is governed

Only the owner acknowledges (`OWNER_ONLY` otherwise — bots, STAR,
and the system cannot ack). Information/success need no ack.
Acknowledgement records that the owner has seen the alert; it
never resolves an active condition, never confirms who caused
unconfirmed activity, and never authorizes a reserved gate.
Double-acknowledgement is refused.

## Cooldown and grouping

Repeats of the same group key (category + source) inside the
level's cooldown are grouped: still visible in the list with a
measured count, just not re-interrupting. Escalation to a higher
priority bypasses cooldown; critical is never suppressed. The
caller supplies `now` — the module reads no clock.

## Unconfirmed account activity

Generic categories only: new sign-in, sign-in link requested,
connected-app change, password-or-passkey change, mail-client
connection, token-revocation notice. These are category
templates, not events — listing one claims nothing occurred. A
measured notice enters as **UNCONFIRMED** with **UNKNOWN**
attribution: never assumed to be Daniel, no provider, address,
time, or other sensitive detail recorded. Acknowledging it
leaves it UNCONFIRMED; only Daniel's own word confirms it.

## Owner lock

Google sign-in **plus** app password; both factors required, a
single factor never unlocks. An unmeasured lock check reports
`UNMEASURED`, never `UNLOCKED`.

## Key hygiene — names only

Key references are env-style names plus a ladder state
(`KEY_STORED → BACKEND_CONFIGURED → CONNECTION_TESTED →
PROVIDER_AVAILABLE → STAR_ROUTING_AUTHORIZED`). KEY STORED is not
connected. Value-shaped names and any record carrying a value
field are refused. Values never go in chat, code, or alerts.

## Reserved gates

An alert can surface a gate; it can never open one. Each needs
Daniel's explicit, specific yes — a blanket approval, an alert
acknowledgement, or silence never suffices:

- Main branch / production
- PR #1 (stays on HOLD)
- Money / financial execution (EXECUTE stays disabled)
- Secrets / credentials / keys
- Destructive operations

## Verify

`node scripts/security-alerts-test.mjs` — level alignment with
immersive-command, measured-only refusals, red-active-only,
quiet mode, governed ack, cooldown/grouping, UNCONFIRMED
handling, owner lock, names-only keys, and the gates list.

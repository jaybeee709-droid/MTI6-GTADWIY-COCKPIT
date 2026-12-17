# Appearance Studio Controls — 2026-12-16

Lane APPEARANCE, base `3a48f3a`. Pure module, no UI wiring in this slice.

## Files

- `src/appearance-studio-controls.ts` — controls, presets, palette, pure validate/apply/reset.
- `scripts/appearance-studio-controls-test.mjs` — test (workforce harness style).

## Principle

Appearance changes how MTI6 looks, never what MTI6 is. Every control is
`LOCAL_PREF`, `appearanceOnly: true`, `affectsCanonical: false`. No control
can carry or write canonical data, IDs, taxonomy, provenance, verification,
financial state, permissions, authority, routing, credentials, or execution:
those keys have no slot in `AppearancePrefs` and `normalizeAppearancePrefs`
drops, counts, and reports them by name, never honours them. Avatar frame
changes the frame only — never the face or body underneath.

## Reuse, not duplication

`appearance.theme-preset` and `appearance.card-finish` are reused verbatim
from `src/settings-first.ts` (same ids, labels, options, defaults); the
validator fails if they ever contradict it. All other ids are new
`appearance.*` rows and collide with no existing settings-first control.
Density/font/transparency/animation/globe map onto fields that already exist
in `src/appearance.ts` (`fontScale`, `windowOpacity` clamped 0.55–1,
`effectsLevel`, `globeType`) via `appearanceEngineHints`; preset
`engineThemeId` is the nearest existing theme, a hint, not a new theme.
Preset snapshot/bundle law stays in `src/appearance-studio.ts`, untouched.

## Controls (12: 11 selectors, 1 toggle)

Theme preset, card finish, density, font size, panel transparency, toggle
style, selector style, animation level, reduced motion (toggle; ON forces
animation Off, overriding Animation Level), globe appearance, avatar frame,
reset. Reset is reversible: `restoreAppearancePrefs(prior)` returns the exact
prior prefs (re-validated, so a tampered restore still lands in the look
allowlist).

## Theme presets

Starlight (default, STAR violet + silver), Electric Blue, Silver Pro,
Emerald, Obsidian — each composed only from the palette below. Emerald uses
green as chrome accent; status meanings are unchanged (green still
profit/verified, violet still STAR/AI, per `STATUS_COLORS` in appearance.ts,
which this module does not override).

## Palette law — exact 11 tokens

| Token | Hex | Role |
|---|---|---|
| bg | `#050505` | App background |
| surface | `#101010` | Panel surface |
| surface2 | `#151515` | Raised card surface |
| accent | `#00B7FF` | Electric blue, primary accent / normal |
| accentDeep | `#0080FF` | Deep blue, pressed/gradient depth |
| star | `#8B5CFF` | STAR violet |
| alertActive | `#FF3B30` | Red — **active alerts only**, never chrome |
| success | `#32D74B` | Green, profit/verified |
| text | `#FFFFFF` | Primary text |
| muted | `#B8B8B8` | Muted text |
| silver | `#C8CFD8` | Silver hairlines/frames |

No preset uses `#FF3B30` as chrome/accent; the validator and test prove
palette exactness, red law, reused-id fidelity, and no id collisions.

## Pure functions

`normalizeAppearancePrefs` (allowlist + option validation, dropped/corrected
reporting), `applyAppearancePref` (unknown/invalid = no-op with reason,
inputs never mutated), `resetAppearancePrefs`, `restoreAppearancePrefs`,
`effectiveAnimation`, `appearanceEngineHints`,
`appearanceStudioControlsProblems`. No storage, no DOM, no fetch.

## Not in this slice

UI wiring/persistence of these prefs, shared-file/pin updates — integration
step. Execution remains disabled by design; nothing here touches it.

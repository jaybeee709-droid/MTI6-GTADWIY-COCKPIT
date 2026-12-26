# Big logo screen after sign-in — 2026-12-26

Owner report: "im not seeing the big logo screen after signing in
before entering my platform".

## Why it was missing

The full-screen living logo (`src/LogoSplash.tsx`, Dec 25) only
showed inside the start menu, after tapping START. Two paths skipped
it entirely:

1. Sign in again in a tab that had already entered this session
   (`mti6_entered` set): owner-lock unlock went straight to the
   platform — no logo, no start menu.
2. First entry showed the start menu first; the logo only came
   after START, not right after signing in.

## Fix

Entry sequence is now: **sign in → big logo → start menu (first
entry only) → platform**. Tap / key / 7s leaves the logo.

- `src/app-core.tsx`: `logoGate` arms on every fresh owner-lock
  unlock (`onUnlocked`), and a not-yet-entered session arms it too.
  The gate renders `LogoSplash` before the start menu / platform.
  `?panel=` pop-out windows never see it. A plain reload while
  already entered and still unlocked does not replay it.
- `src/StartMenu.tsx`: new optional `skipSplash` prop — app-core
  passes it because the logo already showed, so START enters
  straight in and the logo never shows twice in one entry. Without
  the prop the start menu keeps its own splash (unchanged).
- `scripts/logo-splash-test.mjs`: pins for the app-core gate,
  unlock arming, pop-out skip, and no-double-logo.

Owner lock, PIN optionality, routes, and execution gates unchanged.
Rendered proof on Daniel's Galaxy / Deploy Preview: UNMEASURED until
he signs in on the preview build.

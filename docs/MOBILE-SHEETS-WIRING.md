# Mobile Sheets Wiring (Lane 5, base 6e1688a)

The sheet specification from `src/mobile-parity-expansion.ts`
(25 bottom-sheet control decks; contextual zoom as a
full-screen sheet) is now wired to actual web components and
CSS breakpoints. Structure is measured from code by
`scripts/mobile-sheets-wiring-test.mjs`.

## Breakpoints

- Phone: `<= 640px` (`PHONE_MAX_WIDTH_PX`, media query
  `(max-width: 640px)`) — 360px widths included.
- Tight phone: `<= 360px` compacts sheet padding/radius.
- Above 640px decks stay inline and zoom stays an inline
  focus panel (desktop behaviour unchanged).

## Wiring map (25 screens)

`src/mobile-sheets.ts` derives one wiring row per screen from
the parity sheet spec, in deck order, carrying row/toggle/
selector/locked/not-connected counts unchanged. Every screen:
deck = `bottom-sheet` on phone, zoom = `full-screen-sheet`
on phone, host `ScreenControlsPanel`, CSS classes
`mti6-bottom-sheet` / `mti6-zoom-sheet`, safe-area
`env-insets`, reduced motion honoured, STAR orb and popout
preserved, close returns to origin.

## Components

- `src/components/mobile-sheets.tsx` — `usePhoneWidth`
  (matchMedia, live on rotate/resize), `BottomSheet`
  (backdrop tap / close / Esc, focus returns to opener),
  `ZoomSheet` (full-screen sheet on phone, inline panel wide).
- `ScreenControlsPanel` — on phone the deck sits behind a
  one-tap trigger and opens as a bottom sheet; tapping a row
  zooms into the full-screen sheet above it; closing zoom
  returns to the still-open deck.
- `ImmersiveCommandPanel` — contextual-zoom bubbles open the
  same full-screen sheet on phone (`isPhoneWidth` feeds
  `makeZoomWindow`, so form `sheet` matches the render).

## STAR orb / popout preserved

Z-order: floating popout windows 40 < sheet backdrop 49 <
bottom sheet 50 < zoom sheet 60 < STAR orb 70. Sheets never
unmount the orb or popouts; STAR stays reachable throughout
zoom, and popout windows get phone-safe width/height via
`.mti6-popout-window` at `<=640px`.

## Safe-area / reduced motion

Sheet padding adds `env(safe-area-inset-*)` on every edge;
bottom sheet height caps at `100dvh - safe-area-inset-top`.
`prefers-reduced-motion: reduce` disables sheet animation
(plus the existing global rule). Forced-colors gets explicit
sheet borders/handle.

## Honest states

- Rendered 360px: **UNMEASURED** (Daniel's Galaxy session).
- Galaxy A14 5G device proof / restart persistence:
  **UNMEASURED** — never claimed device-verified here.
- Expo native sheet UI: still `SPECIFIED_NOT_WIRED` in the
  parity checklist; this lane wires the web surface only.
- Locked gates stay locked and disabled inside sheets;
  not-connected rows stay labelled. Execution DISABLED.

# STAR Search Extensions — 2026-12-19

Lane 2 (STAR search), worker C record: test + docs. Base:
`development` 3353253. Status at writing: **integration pending** —
the registry and overlay are built by parallel workers in this lane;
this doc and `scripts/star-search-extensions-test.mjs` are written
against the owner spec below and fail honestly until those files
land. Nothing here claims a rendered or live result.

## Owner spec (as tasked, 2026-12-19)

A STAR search overlay reached from the top search field, in the
spirit of a browser start page:

- A STAR icon button in the search field opens the overlay.
- The overlay greets with **"How can I assist"**, offers **voice**
  input (talk to STAR), and a **3-dot menu** (`MoreVertical`) for
  overlay options.
- **Browser extensions** row/grid for the services he uses:
  GitHub, Gmail, Outlook, Google Drive, OneDrive, Tor, Netlify,
  Cash App, PayPal, Chime. Tapping one opens that service.
- **Pinned news**: news categories he can pin to the overlay,
  including **crypto** and **earning** news.
- One-tap, low-typing throughout (standing accessibility need):
  big tap targets, no forms to fill in to reach anything.

## What is being built (parallel workers, this lane)

| File | Role |
| --- | --- |
| `src/browser-extensions.ts` | Extension + news-category registry: id, label, official URL, truth state. Data only — no fetching, no login. |
| `src/StarSearchOverlay.tsx` | The overlay UI: dialog, greeting, voice entry, 3-dot menu, extension tiles, pinned news. |
| `src/app-search-field.tsx` | Existing search field, extended: STAR icon button opens `StarSearchOverlay`. Existing COCKPIT/WEB scope behaviour is not replaced. |
| `scripts/star-search-extensions-test.mjs` | This worker: static source assertions (see Verification). |
| `docs/STAR-SEARCH-EXTENSIONS-2026-12-19.md` | This record. |

## Honesty boundaries (non-negotiable)

- **Every extension is `NOT_CONNECTED`.** The tile is a labelled
  doorway to the official site, not an integration. No balance, no
  inbox count, no repo status is shown, because none is read.
  Unavailable data is never rendered as `0` or as a live-looking
  placeholder.
- **No login, no credentials, no scraping.** There are no password,
  API-key, token, or seed fields anywhere in the registry or
  overlay, and the registry makes no network calls. Sign-in happens
  on the service's own page, in his browser, by his hand — exactly
  as the standing account rules require. Connecting any account
  later is a reserved gate needing his specific decision.
- **`CAN_EXECUTE = false`.** Cash App / PayPal / Chime tiles move no
  money and imply no authority to. They open the official site;
  anything financial happens there, by him.
- **Official https URLs only.** Each tile links to the service's own
  domain over https (github.com, mail.google.com, outlook.live.com,
  drive.google.com, onedrive.live.com, torproject.org,
  app.netlify.com, cash.app, paypal.com, chime.com). No shorteners,
  no look-alike domains, no plain http.
- **News opens a web search; it is not a live feed.** A pinned news
  category is a saved doorway: tapping it opens a web search for
  that category in a new tab. The overlay shows no headlines of its
  own and must not label the category "live" — MTI6 has no verified
  news feed wired here, and inventing one would break the honesty
  rules. If a real feed is wired later, it needs its own provenance
  label and ruling.
- **Tor tile honesty:** a web page cannot route traffic through Tor.
  The Tor extension opens torproject.org (download/info); it does
  not make MTI6 or the browser anonymous, and the UI must not imply
  otherwise.

## How pinning works

- Pinning is **local preference only**: which news categories (and,
  if the overlay allows, which extension tiles) stay pinned at the
  top of the overlay.
- Pin state persists in `localStorage` on this device/browser. It
  is not synced, not tied to any account, and contains no
  credentials or personal data — just category/tile ids.
- Unpinning is the same one tap in reverse (via the tile/category
  control or the 3-dot menu). Clearing browser storage resets pins
  to the defaults; nothing else is lost.
- Pins never change truth states: a pinned Cash App tile is still
  `NOT_CONNECTED`, a pinned crypto-news category still opens a web
  search rather than a feed.

## Accessibility

- The overlay is a real dialog: `role="dialog"` with an accessible
  name (`aria-label`/`aria-labelledby`), closes on **Escape**, and
  must return focus to the STAR button that opened it.
- The 3-dot menu button carries an accessible name (the icon alone
  is not a name); menu items are real buttons, keyboard reachable.
- Tap targets follow the cockpit floor (≥44px), matching the
  existing search field controls.
- Voice entry is labelled ("Talk to STAR" pattern already in the
  search field); if voice is unavailable in the browser, that is
  stated plainly, never silently dead — the existing
  voice-unavailable notice is the model.
- Text stays at cockpit contrast/size floors (no sub-10px, no
  dim-text below the a11y audit floor). Rendered checks (focus
  order, screen reader, 360px) are verification owed below, not
  claimed here.

## Rebase note — parallel pinned-finance lane

A parallel lane is building **pinned finance tabs** (Cash App,
PayPal, Chime as pinned tab-menu buttons in MTI6; spec in the goal
hidden_files, 2026-12-19). Overlap risk is real: three of this
lane's ten extensions are that lane's whole subject.

- **One registry, not two.** Whichever lane lands second rebases
  onto the first and reuses its Cash App / PayPal / Chime entries
  (same ids: `cash-app`, `paypal`, `chime`; same official URLs;
  same `NOT_CONNECTED` state) instead of declaring a second copy
  that can drift.
- The two surfaces may both exist (overlay tile vs pinned tab) —
  they are two doorways to the same official site, sharing one
  record. Neither surface connects an account or shows a balance;
  both stay `CAN_EXECUTE = false`.
- If the finance lane's registry shape differs from
  `browser-extensions.ts`, the integrating lead picks one shape and
  adapts the other surface; the test in this lane asserts ids,
  official https hosts, and `NOT_CONNECTED`, so it survives either
  shape as long as those facts hold.

## Verification

`scripts/star-search-extensions-test.mjs` (plain node, no deps)
reads the three source files as text and asserts: all 10 extension
ids present; each links to its official https host; no plain-http
URLs; every extension `NOT_CONNECTED` and none bare
`CONNECTED`/`LIVE`; `CAN_EXECUTE`/`canExecute` false and never
true; no password/credential fields; no fetch/XHR in the registry;
news categories include crypto and earning; overlay has
`role="dialog"` with an accessible name, a 3-dot
(`MoreVertical`/`MoreHorizontal`) menu, pin UI with localStorage
persistence, voice, "How can I assist", and Escape-to-close; the
search field wires `StarSearchOverlay` behind a STAR icon button.
It prints `PASS`/`FAIL` per check plus a `N/M checks passed` count
and exits 1 on any failure. Missing parallel files FAIL by name —
the test never crashes and never silently passes.

Still owed before this is called done (standing pipeline):

1. Run the test after the parallel files land; fix or flag every
   FAIL — do not weaken checks to go green.
2. `npm run build` + route smoke test on the integrated head.
3. 360px rendered check of the overlay (named slot, store state,
   profile freshness recorded per the verification-record rule).
4. Owner review, then push to `development` only, Deploy Preview
   link resent with the new head. Main/PR #1 untouched.

# Mining + Gift Panel — Static 360px / Accessibility Audit (2026-12-14)

Lane B (mining + gift discovery), branch `lane/mining-discovery`, base head `f37a53f`
(panel files are uncommitted working-tree additions on that head).

## Scope and method

- Static read only, of exactly two files:
  - `src/worlds/MiningGiftPanel.tsx` (170 lines, web)
  - `mobile/src/components/MiningGiftPanel.tsx` (125 lines, React Native)
- No build, no `tsc`, no rendered 360px check, no panel code edited.
- Consequence of the two-file scope: anything imported is **unverified** here —
  the catalogue data (`mining-gift-discovery`), mobile `shellStyles`
  (`SectionShell`: `card`, `heading`, `caption`, `chipRow`, `chip`, `chipText`)
  and mobile colour tokens (`colors.*`) were not read. Where a verdict depends
  on those, it is marked UNVERIFIED rather than assumed. Entry field lengths
  (names, URLs, currency lists) are likewise unknown, so long-string risks are
  assessed from the rendering code, not the data.
- Width arithmetic assumes a 360px viewport and no extra parent padding beyond
  what the panel itself declares. If the host screen adds its own horizontal
  padding, every inner width below shrinks by that amount.

## Verdict summary

| Area | Web | Mobile |
| --- | --- | --- |
| 360px overflow | PASS with minor risks (no fixed widths; modal bounded) | UNVERIFIED (depends on `shellStyles.chipRow`/`card`) |
| Touch targets ≥44px | 1 FAIL (evidence link) | PASS where explicit; filter chips UNVERIFIED |
| ARIA / accessibility roles | Good base; modal focus management missing | Roles present; no labels/hints, brief not announced or focused |
| Colour law | PASS on green absence; gold vs amber nearly identical | File-level PASS; token hues UNVERIFIED; link colour weaker |

---

## 1. 360px overflow risks

### Web — `src/worlds/MiningGiftPanel.tsx`

What is already safe:

- No fixed pixel widths anywhere. Section is fluid with `p-4`
  (`MiningGiftPanel.tsx:43`), so panel content width at 360px is ~328px
  before any host padding.
- Card grid is single-column at phone width: `grid-cols-1`, widening only at
  `sm:`/`lg:` (`MiningGiftPanel.tsx:75`). Cards stretch to the column.
- Heading wraps: `flex flex-wrap` (`MiningGiftPanel.tsx:45`).
- Filter row wraps: `flex flex-wrap gap-1.5` (`MiningGiftPanel.tsx:62`).
  Longest chip label is of the form `🖥 COMPUTE RENTAL n` at 10px mono
  (`MiningGiftPanel.tsx:66,70`) — roughly 130–145px including `px-3`, well
  inside 328px, and no `whitespace-nowrap` prevents internal wrapping anyway.
- Card badges wrap as a row (`MiningGiftPanel.tsx:80`); the two badges
  (type, `PREPARED · DISCOVERED`, lines 81–86) can stack instead of
  overflowing. Each badge alone is ~130px at 9px mono.
- Modal is properly bounded: overlay `fixed inset-0 … p-3`
  (`MiningGiftPanel.tsx:114`), sheet `w-full max-w-lg max-h-[88vh]
  overflow-y-auto` (`MiningGiftPanel.tsx:117`). At 360px the sheet is 336px
  wide, ~302px inner after `p-4` and border; long briefs scroll vertically
  instead of pushing off-screen. Bottom-sheet alignment on phones
  (`items-end`, `sm:items-center`) is appropriate.
- The one guaranteed long unbreakable string — the evidence URL — is handled:
  `break-all` (`MiningGiftPanel.tsx:162`).

Residual risks (data-dependent, in priority order):

1. **No `break-words`/`overflow-wrap` on any data-driven text.** Entry name
   (`MiningGiftPanel.tsx:88`), truth (89), currency/gift list (90–92),
   platforms + date (93–95), pipeline stage/actor/rule (104–107), laws (110),
   and in the modal: name (122), collects (135), platforms (137), payout
   note (139), cost note (141), risk notes (145), state line (148–150).
   Ordinary prose wraps at spaces, so this only bites if a single token
   exceeds the line: at 9px mono the modal fits ~55 characters per line,
   the card ~60. A long token name, a URL pasted into a note, or an
   underscore enum longer than that would overflow the card/sheet because
   neither sets `overflow-x-hidden`. The state line (148–150) is the most
   likely candidate since `state`/`joinState` render as raw enum values.
2. **Modal header flex has no `min-w-0`.** The title block
   (`MiningGiftPanel.tsx:120–126`) is a flex item with default
   `min-width: auto` next to a `min-w-[44px]` close button (128). A long
   unbreakable entry name can squeeze/overflow rather than wrap, pushing the
   close button toward or past the sheet edge.
3. **Official-source link is a non-wrapping flex row**
   (`MiningGiftPanel.tsx:153–154`): 36 characters of 11px bold mono plus
   icon, gap and `px-4` ≈ 292px against ~302px inner width. It fits today,
   but with host padding, larger text settings, or a longer label it relies
   on the anonymous text flex item wrapping; the icon has no `shrink-0`, so
   it can squash first. Low risk, cheap to harden.
4. **No safe-area inset** on the bottom sheet: overlay padding is a flat
   `p-3` (114), so on notched phones the sheet sits 12px from the bottom
   edge with no `env(safe-area-inset-bottom)` allowance. Cosmetic, not
   overflow.

### Mobile — `mobile/src/components/MiningGiftPanel.tsx`

- No fixed widths and no fixed heights in the file; all `Text` wraps by
  default and nothing sets `numberOfLines`, so nothing truncates or clips.
  Cards, brief and buttons size to content with `minHeight: 44` floors
  (lines 54, 101, 114).
- **UNVERIFIED: the filter chip row.** Chips render inside
  `shellStyles.chipRow` with `shellStyles.chip`/`chipText` (lines 41–48).
  Whether that row wraps (`flexWrap: 'wrap'`), what padding the card adds,
  and the chip font size all live in `SectionShell`, outside this audit's
  scope. If `chipRow` does not wrap, the chip row is the one place mobile
  can overflow horizontally at 360px.
- **Raw enum chip labels are the longest unbreakable strings on either
  platform.** Chips show the type key verbatim (line 44), e.g.
  `SOCIAL_MINING_CLAIM n`, `CLOSED_DO_NOT_JOIN n`, `BANDWIDTH_SHARE n` —
  single underscore tokens of 15–19 characters that cannot wrap internally.
  At a typical 11–12px chip font the longest chip is ~140–165px, which fits
  a 360px row *if* chips wrap onto multiple lines and are allowed to shrink;
  both conditions are in the unread shell styles. This is also a parity and
  readability issue (see §3): web shows human labels (`👆 SOCIAL CLAIM`,
  web lines 21–31), mobile shows database keys, even though
  `MINING_GIFT_TYPE_LABELS` is already imported and used at line 80.
- Card header line (line 59–61) concatenates raw type + `PREPARED ·
  DISCOVERED`, e.g. `CLOSED_DO_NOT_JOIN · PREPARED · DISCOVERED` (43 chars,
  10px bold). It wraps at the `·` separators, so no overflow, but it will
  routinely take two lines at 360px.
- The brief is an inline expanding `View` (lines 71–118), not a modal, so
  there is no modal-bounds risk; it grows the page vertically. Its placement
  is an accessibility/UX problem instead (see §3).
- Pipeline line (lines 119–122) joins stage names with ` → ` into one
  `Text`; wraps normally.

## 2. Touch targets (≥44px)

### Web

| Control | Location | Size | Verdict |
| --- | --- | --- | --- |
| Filter chips | `MiningGiftPanel.tsx:64–71` | `min-h-[44px]`, width ≥ ~60px (`ALL n` + `px-3`) | PASS |
| Quest cards | `MiningGiftPanel.tsx:77–96` | Full column width, multi-line content; no explicit `min-h` | PASS in practice; add explicit floor (see fixes) |
| Modal close | `MiningGiftPanel.tsx:127–130` | `min-h-[44px] min-w-[44px]` | PASS (exactly 44×44) |
| Official-source link | `MiningGiftPanel.tsx:152–155` | `min-h-[44px]`, full width | PASS |
| Evidence URL link | `MiningGiftPanel.tsx:161–164` | `block`, 9px text, no padding/`min-h` → ~13px tall | **FAIL** — the only sub-44px target |
| Backdrop tap-to-close | `MiningGiftPanel.tsx:114–116` | Whole overlay | PASS (but see keyboard gap, §3) |

Badges (lines 81–86) are non-interactive spans; their small size is fine.

### Mobile

| Control | Location | Size | Verdict |
| --- | --- | --- | --- |
| Filter chips | `MiningGiftPanel.tsx:42–47` | `shellStyles.chip` — height not in file | **UNVERIFIED** — confirm `minHeight ≥ 44` in `SectionShell` or set it locally |
| Quest cards | `MiningGiftPanel.tsx:51–69` | `minHeight: 44`, padding 12, multi-line | PASS |
| Official-source pressable | `MiningGiftPanel.tsx:98–107` | `minHeight: 44`, stretches full width | PASS |
| Close brief | `MiningGiftPanel.tsx:113–116` | `minHeight: 44`, stretches full width | PASS |

No other pressables exist in the mobile file. Note the mobile brief has no
evidence/source link at all (web line 161 has one) — a parity/honesty gap,
not a target-size issue.

## 3. ARIA roles, labels, focus

### Web — what is already right

- Landmark with name: `<section aria-label="Mining and gift discovery
  catalogue">` (`MiningGiftPanel.tsx:42`).
- Filter group labelled (`role="group" aria-label="Filter by type"`, line 62)
  and toggle state exposed with `aria-pressed` (line 65) — correct pattern
  for filter chips; selection is not conveyed by colour alone.
- Modal declared properly: `role="dialog" aria-modal="true"` with an
  `aria-label` naming the entry (lines 114–115).
- Icon-only close button has `aria-label="Close brief"` (line 127).
- External links use `target="_blank" rel="noopener noreferrer"`
  (lines 152, 161) and the official link's text says it opens outside MTI6.
- Heading order `h3` (line 45) → `h4` in modal (line 122) is sane, assuming
  the host screen provides the `h2`.
- Definition-list structure in the brief (lines 133–147) is valid, including
  the `div` wrappers inside `dl`.
- No animation anywhere, so no `prefers-reduced-motion` concern.

### Web — gaps

1. **Modal focus management is absent** (`MiningGiftPanel.tsx:113–167`).
   Opening a card does not move focus into the dialog; there is no focus
   trap, no `Escape`-to-close handler, no focus restore to the invoking
   card on close, and the background is not made `inert` / scroll-locked.
   `aria-modal="true"` promises behaviour the code does not deliver:
   keyboard and screen-reader users can tab into the page behind the sheet,
   and the only close paths are the close button and a pointer click on the
   backdrop. This is the largest accessibility gap in either file.
2. **Card buttons have no concise accessible name and no dialog hint**
   (`MiningGiftPanel.tsx:77`). The accessible name is the entire card text
   concatenated — badges, name, truth, currencies, platforms, date — which
   is very verbose in a buttons list and does not say activating opens a
   brief. No `aria-haspopup="dialog"`.
3. **No visible-focus styling.** No `focus:`/`focus-visible:` classes appear
   anywhere in the file (filters 64–71, cards 77, close 127–128, links
   152–153, 161–162). Focus indication depends entirely on the browser
   default outline surviving the global CSS reset, which is outside this
   audit's scope. On dark cards a default outline may be low-contrast.
4. **Decorative icons are not hidden from assistive tech.** `Pickaxe`,
   `Gift` (lines 46, 48), `X` (129), `ShieldAlert` (143), `ExternalLink`
   (154) have no `aria-hidden`. Depending on the lucide version they may be
   exposed as unnamed images. The emoji in `typeBadge` (lines 21–31) are
   part of filter-chip and badge text and will be read aloud ("pickaxe real
   mining") inconsistently across screen readers.
5. **Tiny, low-contrast meta text.** Several 9–10px labels use
   `text-white/40` on `#151515`/`#101010` (lines 93, 123, 134–148, 162) —
   approximately 3.8:1 contrast, below WCAG AA 4.5:1 for small text.
   `text-white/50` at 10px (line 110) is ~5.3:1 and passes AA. Body greys
   (`#B8B8B8`, lines 50, 89) are comfortably above AA. 9px text is also a
   plain readability problem at 360px regardless of contrast.
6. Minor: `aria-label` on the section (line 42) duplicates the visible `h3`;
   `aria-labelledby` pointing at the heading would keep them in sync. Modal
   `aria-label` (line 115) similarly duplicates the `h4` (line 122).
7. Minor: no empty state. Filter types are pre-filtered to non-zero counts
   (lines 37–38), so an empty grid is unreachable unless the catalogue is
   empty — in which case the board renders a heading and blank space with no
   explanation. Same on mobile (lines 26–27, 50).

### Mobile — what is already right

- Filter chips: `accessibilityRole="button"` +
  `accessibilityState={{ selected }}` (lines 42–43) — selection is exposed,
  not colour-only.
- Cards `accessibilityRole="button"` (line 52), official link
  `accessibilityRole="link"` (line 99), close `accessibilityRole="button"`
  (line 113).
- Font scaling is not disabled anywhere (no `allowFontScaling={false}`), so
  system text-size settings apply; `minHeight: 44` floors let targets grow.

### Mobile — gaps

1. **The brief appears below the entire card list with no announcement,
   focus move, or scroll** (lines 50–118). Tapping a card near the top
   renders the brief after every visible card; on a 360px phone the change
   is off-screen, screen-reader focus stays on the card, and there is no
   `accessibilityLiveRegion` or focus shift to tell the user anything
   happened. Web solves this with a pop-up; mobile currently has no
   equivalent. This is the largest mobile gap.
2. **No `accessibilityLabel`/`accessibilityHint` anywhere.** Card names are
   again the full concatenated card text (lines 51–69) with no "opens brief"
   hint; chip labels are raw enums (line 44) that screen readers spell out
   with underscores; the official link (lines 98–107) at least carries
   "OPENS OUTSIDE MTI6" in its visible text.
3. **Heading is not marked as a header**: line 32 has no
   `accessibilityRole="header"`, so heading navigation skips the board.
   Emoji in the heading (⛏ 🎁, line 32) and risk lines (⚠, line 91) will be
   announced.
4. **Close is only at the bottom of the brief** (lines 113–116); a long
   brief must be scrolled through to dismiss it. Web has close at top-right.
5. `Linking.openURL` (line 98) has no `.catch` — a failed open is a silent
   unhandled rejection with no user feedback.
6. Selected brief persists if the filter changes to exclude its entry
   (lines 24–28, 71); web has the same behaviour with the modal open. Minor
   on both.

## 4. Colour-law check

Law as stated in the files: gold = value/gifts, amber = caution,
violet/purple = bot pipeline, cyan = official link, green = verified only —
and since every entry is DISCOVERED/none VERIFIED, green must not render.

### Web (`src/worlds/MiningGiftPanel.tsx`)

- **Green: ABSENT — PASS.** Every colour in the file is gold `#FFB800`
  (line 18), amber `#FFB020` (line 19), violet `#8B5CFF`/`#C9B3FF`
  (lines 84, 100–101), cyan `#00B7FF` (line 153), or neutral
  (`#101010`, `#151515`, `#B8B8B8`, white/black at various opacities).
  No green hex, no `green`/`emerald`/`lime`/`teal` class.
- **Gold = value/gifts: PASS.** Icons (46, 48), type badge (81), currency/
  gift line (90), collects (135), section/modal borders (43, 117).
  Minor stretch: gold also marks the *selected* filter chip (line 68),
  where it means "selected", not "value" — acceptable, but it is a second
  meaning.
- **Amber = caution: PASS semantically, FAIL visually distinct.**
  Cloud-mining warning (55), closed-entry card border (79), risk-notes
  heading (142), no-join-link banner (157). But amber `#FFB020` vs gold
  `#FFB800` differ only in the green channel by 0x20 — side by side they
  are effectively the same colour. A caution border and a value badge are
  indistinguishable by hue; only the text labels carry the distinction.
  The law's gold/amber separation does not survive rendering.
- **Violet = bot pipeline: PASS with one stretch.** Pipeline panel border
  and heading (100–101) are exactly right. The `PREPARED · DISCOVERED`
  badge (84) is also violet, where it denotes entry state rather than bot
  activity — defensible (bots prepared it) but worth a conscious decision.
- **Cyan = official link: PASS.** Cyan appears only on the official-source
  link (153). The evidence link (162) is neutral grey, correctly not
  presented as the official route.
- **No alarm red: PASS.** Closed services use amber, not red — correct,
  since a closed-service warning is not a verified active alert.

### Mobile (`mobile/src/components/MiningGiftPanel.tsx`)

- **Green: absent at file level — PASS, token level UNVERIFIED.** No green
  token is referenced; colours used are `colors.gold`, `colors.yellowCaution`,
  `colors.purpleAi`, `colors.blueDim`, plus neutrals `colors.border`,
  `colors.panel`, `colors.textPrimary`. Actual token values live in
  `theme/tokens`, outside scope, so rendered hues (including whether
  `gold`/`yellowCaution` are distinguishable, the web problem above) cannot
  be confirmed here.
- **Gold = value/gifts: PASS.** Card type line (59), currency line (66),
  collects (81), brief border (73). Stretch: the type line is gold even for
  `CLOSED_DO_NOT_JOIN` entries (59–61) and the brief border is gold even
  for a closed service (73), while the card border correctly switches to
  caution (55–56) — mixed signal on exactly the entries that need caution.
- **Amber/yellowCaution = caution: PASS.** Cloud-mining warning (36),
  closed card border (56), risk notes (90), no-join banner (109).
- **Purple = bot pipeline: PASS.** `colors.purpleAi` appears only on the
  pipeline line (119). Note mobile does *not* violet-badge the
  PREPARED·DISCOVERED state (it is part of the gold type line, 59–61) —
  inconsistent with web, in the direction of stricter law compliance.
- **Cyan/blue = official link: WEAK.** `colors.blueDim` is used only for
  the link's border (102); its text is `colors.textPrimary` (104), so the
  link reads as a neutral button, unlike web's cyan text + tint. Whether
  `blueDim` is cyan-family is unverifiable from this file.

## 5. Recommended fixes (concrete, by priority)

No code was changed for this audit; these are recommendations for the lane
lead to apply or reject.

### P1 — accessibility correctness

1. **Web modal focus management** (`src/worlds/MiningGiftPanel.tsx:113–167`):
   on open, focus the close button or sheet; trap Tab inside; close on
   `Escape`; restore focus to the invoking card; lock body scroll. Keep
   `aria-modal="true"` (line 115) only once this is true.
2. **Mobile brief discoverability** (`mobile/src/components/MiningGiftPanel.tsx:71–118`):
   render the brief in a `Modal`, or scroll it into view and move
   accessibility focus to its heading on open; add a close control at the
   top as well as the bottom. Minimum viable: `accessibilityLiveRegion`
   announcement + scroll-to-brief.
3. **Evidence link target** (`src/worlds/MiningGiftPanel.tsx:161–164`):
   give it `flex min-h-[44px] items-center justify-center` (keep
   `break-all`); it is currently ~13px tall.
4. **Verify mobile chip height/wrap** (`mobile/src/components/MiningGiftPanel.tsx:41–48`
   + `SectionShell`): confirm `chipRow` wraps and `chip` has
   `minHeight ≥ 44`; if the shell cannot guarantee it, set both locally on
   the `Pressable`.

### P2 — labels, focus visibility, readability

5. **Concise card names + dialog hint, both platforms.**
   Web (`src/worlds/MiningGiftPanel.tsx:77`): add
   `aria-haspopup="dialog"` and `aria-label={\`Open brief for ${entry.name}\`}`.
   Mobile (`mobile/src/components/MiningGiftPanel.tsx:51–52`): add the same
   as `accessibilityLabel` plus `accessibilityHint="Opens the entry brief"`.
   Trade-off: card detail then needs the brief to be reachable — it is.
6. **Visible focus rings (web)**: add e.g.
   `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B7FF]`
   (cyan is already the interactive-link colour; gold ring on filter chips
   would clash with the selected state) to lines 64–71, 77, 127–128,
   152–153, 161–162.
7. **Hide decorative icons/emoji from AT (web)**: `aria-hidden="true"` on
   lines 46, 48, 129, 143, 154, and wrap the `typeBadge` emoji (lines 21–31)
   in an `aria-hidden` span, or drop emoji from the accessible text.
8. **Human labels on mobile chips/cards**
   (`mobile/src/components/MiningGiftPanel.tsx:44,60`): use
   `MINING_GIFT_TYPE_LABELS[t]` (already imported) or short badge labels
   matching web, instead of raw underscore enums — shorter, wrappable,
   readable by screen readers, and removes the longest unbreakable strings.
9. **Meta text floor (web)**: raise 9px `text-white/40` labels (lines 93,
   123, 134–148, 162) to at least 10–11px and `text-white/60` (≈6.9:1) to
   clear AA; keep the visual hierarchy via mono + letter-spacing instead of
   size/opacity alone. Mobile card type line is 10px (line 59) — 11px
   minimum recommended; `caption` size is in the unread shell styles.
10. **Mobile heading role + link failure feedback**:
    `accessibilityRole="header"` on line 32; `.catch(...)` with a visible
    message on `Linking.openURL` (line 98).

### P3 — hardening and colour law

11. **Overflow hardening (web)**: add `break-words` to data-driven text
    (lines 88–95, 104–110, 122–150), `min-w-0` to the modal title block
    (line 120), `shrink-0` to the `ExternalLink` icon (line 154), and
    `pb-[max(0.75rem,env(safe-area-inset-bottom))]` on the overlay (line 114).
    Add explicit `min-h-[44px]` to cards (line 77) so the target guarantee
    does not depend on content length.
12. **Separate gold from amber, or stop pretending they differ.**
    `#FFB800` (web line 18) vs `#FFB020` (line 19) is one colour wearing two
    meanings. Options: shift amber toward orange (e.g. `#FF8A00`) — check
    against the orange = high-warning reservation before adopting — or keep
    the hexes and formally record that caution is carried by icon + label
    text, not hue. Apply the same check to mobile `gold` vs
    `yellowCaution` tokens once they are in scope.
13. **Mobile closed-entry colour consistency**
    (`mobile/src/components/MiningGiftPanel.tsx:59–61,73`): use
    `colors.yellowCaution` for the type line and brief border when
    `type === 'CLOSED_DO_NOT_JOIN'`, matching the card border (55–56).
    Give the official link (lines 101–104) cyan-family text, not just a
    `blueDim` border, for parity with web line 153.
14. **Parity nits**: mobile brief lacks the evidence/source link (web
    lines 161–164) and the laws text (web line 110); mobile card lacks
    platforms/date (web lines 93–95). Add an explicit empty state on both
    (web after line 75, mobile after line 50) for the empty-catalogue case.
    Decide consciously whether violet on web's `PREPARED · DISCOVERED`
    badge (line 84) is intended, since mobile does not do it.

## What this audit does not establish

- Rendered 360px layout (no build/preview run, per instructions) — the
  overflow verdicts are static reasoning from classes/styles.
- Mobile shell styles and colour-token values, catalogue data lengths, and
  global CSS focus-outline behaviour — all outside the two-file scope.
- Contrast figures are computed approximations from the hex/opacity values
  in the web file, not measured from a rendered page.

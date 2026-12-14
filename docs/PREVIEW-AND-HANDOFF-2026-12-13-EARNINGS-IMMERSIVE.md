# Preview navigation checklist + handoff draft — Earnings Immersive bunch (2026-12-13 night)

> Screens-first, for Daniel to SEE before the ~97% usage stop. Base: development
> `63c4c16` (night handoff commit; Mission Control bunch `0459b47` beneath it).
> **main `f785c45` untouched. PR #1 open, do not merge.** This track's commit is
> LOCAL only until the coordinator integrates/pushes it — the preview below
> shows it only after that push + Netlify Deploy Preview #1 rebuild (web) /
> Expo reload (phone/tablet). Do not claim it is visible before then.

## 1. What this track built (Expo phone = tablet)

- `mobile/src/components/EarningsImmersivePanel.tsx` — Earnings Immersive panel,
  mounted at the top of the Earnings screen: smaller World Engine Map
  representation in the centre (Earnings = filter over the ONE master map,
  never a second map, never the Crypto Globe), grouped earnings stars around
  it — Rentals & Local + Platforms & Services above, Rewards & Commerce +
  Ventures & Money below, Metals & Hard Assets branch star — every target
  44px, tap a star → immersive detail, tap a category → detail + recorded
  visit. Rentals/platforms/metals/ventures all listed. Mission to-dos summary
  (recorded activity only). Honest `NO_PINS` / `UNKNOWN (—)` / `NO_DATA`,
  colour law (blue selected, violet STAR, absence steel/muted, green only
  verified profits — none claimed, red never), no animation at all +
  measured OS reduced-motion state shown. STAR he/him; canonical Tribe 12
  named, assignment UNKNOWN until Daniel assigns. No fake data, no amounts.
- `mobile/src/data/earningsImmersive.ts` — pure grouping contract: all 20
  canonical Earnings categories exactly once across 4 stars + metals branch
  (not a 21st category); mission-summary + NO_PINS helpers.
- `scripts/earnings-immersive-mobile-test.mjs` — harness for the above.
- This doc.

## 2. Preview navigation checklist — exact taps

### Phone (Expo, Galaxy A14 5G `com.mti6.cockpit` dev build / Expo Go)
1. Open MTI6 → bottom tabs visible (Globe home first).
2. Tap **Sections** (All Sections deck) → tap **Earnings**.
3. Earnings screen, top: truth banner (UNAVAILABLE totals), then
   **"Earnings Immersive — stars around the map"**: Rentals & Local +
   Platforms & Services stars, centre circle "World Engine Map / Earnings
   filter · engine NOT_CONNECTED / NO_PINS / Earnings total UNKNOWN (—)",
   Rewards & Commerce + Ventures & Money, Metals & Hard Assets.
4. Tap **Rentals & Local** → detail opens: Rental / Gig / Local rows (44px).
   Tap **Rental Opportunities** → row highlights, detail line shows visits,
   records (UNVERIFIED), NO_PINS, amount UNKNOWN, STAR (he/him) line.
5. Tap **Metals & Hard Assets** → NO_DATA holdings note; scroll down the same
   screen for the full Hard Assets panel.
6. In-panel **Mission to-dos — summary**: done/open counts from recorded
   activity, next open to-do named. Scroll: totals card (all "—"), World
   Engine Map panel, missions, 20 categories, record form, Hard Assets.
7. Rotate to landscape: same setup, layout re-bands, nothing reorders away.

### Tablet (same Expo app, same setup — parity, not a different app)
1. Open MTI6 → tabs move to the left rail (tablet band ≥840px).
2. Tap **Sections** → **Earnings** → identical panel order as phone; content
   caps/centres wider, centre map representation larger (≤300px), stars and
   detail identical, all targets still ≥44px.
3. Repeat taps 4–6 above; expect identical labels/states, only width changes.

### Desktop / web (Deploy Preview #1, development)
1. Open https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app/ — this is
   the React app; production URL serves main (old shell), do not judge there.
2. World Globe is home. Open **Earnings** from the menu/worlds navigation →
   Earnings World over the World Engine Map (category filter, no second map);
   totals "—"/UNKNOWN, categories + D4 pin rules, Hard Assets branch.
3. Open **Crypto World** → separate Crypto Globe, 58 screens around it:
   **51/58 live + 7 structured**, modes on 31, bots present 58/58 — never
   collapse those counts. Tap a screen → pops large centre.
4. Open **Mission Control** (landed `0459b47`) → five sections, LOCKED $3M
   Sovereign Campus trigger, funded UNKNOWN.
5. STAR launcher bottom-right: purple idle, blue active, red only confirmed
   urgent. Tap → Focus Mode over preserved workspace; close restores exactly.

## 3. Handoff update draft (state for the next chat/bot)

- **Heads:** development base `63c4c16`; Mission Control `0459b47`; evening
  `41c6710`; Universal Dashboard/Earnings Sitemap `a1ce889`; main `f785c45`
  UNTOUCHED; PR #1 do-not-merge. Re-verify head before building — siblings push.
- **Screens-first order stands:** Daniel sees screens before the ~97% stop;
  then save everywhere and hand off.
- **DEX58 held (not in this track, do not overwrite):** structured-7 immersive
  local commit `20af7ad` (clone `~/workspace/dex58-20261213-structured7`, on
  `a1ce889` — needs stacking onto current development, never force), plus
  DEX58 shell/polish/mobile staging clones held locally
  (`dex58-20261213-shell`, `dex58-20261213-livepolish`,
  `dex58-20261213-mobile`, `dex58-20261213-mobile-staging`). Counts stay
  51/58 live + 7 structured until real wiring lands and is verified.
- **Earnings bunch state:** Earnings World (20 categories, D4 rules, recorded
  visits/opportunities, XP from recorded activity) + Hard Assets branch +
  this immersive stars-around-map panel (mobile/tablet). Totals UNKNOWN,
  NO_PINS until recorded coordinates, no connected financial authority.
- **Daniel-only queue (bots prepare, Daniel acts):** Coinbase existing-account
  check then Card KYC; LI.FI/OpenAQ email verification clicks; Relay
  code/password; NASA FIRMS key placement via secure flow; Helius clean
  re-copy (bad paste rejected); Azure/Oracle/Google card steps held — no VM
  exists on any; wallet choice/connect (none yet; hardware Vault + one EVM +
  one Solana, Daniel signs); Expo sign-in (no paid plan) before Galaxy
  dev-build proof; OneDrive Microsoft sign-in; preview Google/app-password
  sign-in when ready; owner lock stays inactive until building finishes.
  Anthropic funding EXCLUDED. No execution, no bot signing/keys, ever.
- **Standing laws:** UNKNOWN never zero; no fake live data/activity/earnings;
  colour law; STAR he/him + canonical Tribe 12, Angels separate
  (MICHAEL/GABRIEL/RAPHAEL/URIEL only); frozen datasets never silently edited;
  reserved gates (main/production, financial execution, visibility,
  destructive ops, credentials) need Daniel's explicit specific word.

## 4. Save-everywhere checklist (after verified push to development)

- [ ] **GitHub:** push to development only; report new head + main-untouched.
- [ ] **Google Drive** folder "MTI6-GTADWIY-COCKPIT": new Current set
      (full-history git bundle + development source snapshot + papers +
      BACKUP-MANIFEST + START-HERE handoff, SHA-256s, named with date/HEAD);
      rotate prior Current intact into Recovery Points — **never trash** old
      sets on rotation (remove only if corrupted/duplicated/identical).
- [ ] **Email:** manifest + handoff `.md` ONLY (Gmail blocks .bundle/.zip);
      a "Sent" receipt is not delivery — check for a Mail Delivery Subsystem
      bounce before claiming the email leg landed.
- [ ] **Local:** staging `~/workspace/backups/` + track clones kept.
- [ ] **OneDrive:** outstanding until Daniel's Microsoft sign-in (saved vault
      password outdated — refresh via Secure Vault card); do not claim done.

## 5. Verification (this track)

```bash
node scripts/earnings-immersive-mobile-test.mjs   # grouping/panel/doc checks
# mobile: tsc if deps installed, else esbuild bundle check of touched files
# web untouched by this track — no web tsc/build/smoke owed unless integrated
```
Read output text directly; `cmd | tail` masks exit codes.

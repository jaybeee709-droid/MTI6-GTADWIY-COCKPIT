# Preview Gate Prep — Fix-Forward (2026-12-15)

> **Historical snapshot — counts superseded 2026-12-15.** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless after Tier 14 + 7 keyed seams (separate, never summed into one panel total); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Base: development `289a399` (overnight stack). Preview (URL never
changes, only head): https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app/
Main `f785c45` untouched, PR #1 unmerged. After push, resend the
preview link in plain copy-paste form with the new head.

## What fix-forward changed (verify each at gate)

1. **STAR avatar restored without binary push.** `public/star/*.webp`
   never reached the repo (binary cannot ride the text push route),
   so `/star/*.webp` 404ed. Portrait + talking/thinking/smile now
   ship as base64 data URIs in generated `src/star-avatar-images.ts`,
   loaded only via dynamic import from `src/star-avatar-data.ts`
   (`useStarAvatar()`), so Vite emits a lazy `world-*` chunk —
   out of the entry, out of precache, runtime-cached CacheFirst
   by the existing world-chunk SW rule. Callers render a violet ★
   placeholder until loaded / on failure, never a broken image.
   Regenerate: `node scripts/generate-star-avatar-data.mjs`
   (canonical source `js/data/star-avatar.js` unchanged).
2. **Test sweep count-pin regressions fixed** (sweep was 157/186
   files passing at 289a399). Render truth pinned everywhere:
   DEX58 **53+2+3+0=58**, API panel **78 keyless + 7 keyed seams**
   (never 85), screens **25**, smoke **89**, modes **31**, bots
   **58/58**, Angels **7**, roster **20** (MANASSEH canonical),
   encyclopedia **2,784 UNVERIFIED**, mobile **14 sections**,
   IndexedDB **v3**, `CAN_EXECUTE=false`.

## Gate record header (mandatory)

Name (1) slot used, (2) store state observed in-window,
(3) persistent vs freshly-created profile. Fresh = brand-new
userDataDir, verified in-window, discarded after. New window ≠
fresh profile; cloud slots have persistent per-slot profiles.

## Checklist

- [ ] Head behind preview = fix-forward head; main untouched.
- [ ] Local: tsc clean, vite build exit 0, route smoke 89/89
      (read output text directly, never `| tail` exit codes).
- [ ] Local: full `scripts/*test*.mjs` sweep green (route-smoke
      needs `dist/` built first).
- [ ] Avatar: STAR orb portrait visibly renders at 360px and
      desktop (screenshot); expression face on orb open; no
      broken-image icon, no `/star/` 404s in console; avatar
      chunk fetched once, then SW-cache served.
- [ ] 360px rendered check vs live preview (fresh profile,
      `~/workspace/tools/phone-check/check-360.mjs` + relay):
      zero horizontal overflow on home/lock + drawer.
- [ ] Owner lock ACTIVE on fresh profile; in-app claims behind
      the lock rest on local build/smoke evidence, stated as
      such. Leave-on vs stand-down remains the owner's call.
- [ ] Counts line reads 53/58 LIVE-LEG + 2 STRUCTURED +
      3 GATED/NO-FEED + 0 NO LIVE LEG wherever rendered; no
      stale 52/56/72 literals; UNKNOWN never rendered as 0;
      absence never green; red only verified ACTIVE alerts.
- [ ] Gate record filed: slot / store state / profile type /
      head / screenshot path; PASS, FAIL, or BLOCKED plainly.

# Town Media — real photos, videos, articles (Dec 21, 2026)

Every town info toggle gets categorized media with the source
named on every row. Real info only; empty = NO_DATA.

## Categories (18 sources)
- PHOTOS: Wikimedia Commons (geo), Wikipedia photo, Openverse
  CC, Panoramax street, NASA imagery — per-photo license/author.
- VIDEOS: YouTube search link-out (keyless), YouTube Data API
  (owner-tap key), Internet Archive, NASA video.
- ARTICLES: Wikipedia, Wikidata, Semantic Scholar.
- NEWS: GDELT keyless, Guardian + NYT owner-tap keys.
- SOCIAL: Bluesky link-out, Mastodon hashtag, Hacker News —
  public town posts only, no profiling/tracking.

## Rules
Links out to official provider; no scraping/rehosting. Search
results are mentions, never labelled OFFICIAL unless from a
verified town domain/channel registry (future per-town registry:
official RSS, YouTube channel ID, social handles). Facebook/
Instagram/X/TikTok = NOT_CONNECTED official links only.
Module: `src/town-media.ts`, test `scripts/town-media-test.mjs`.
Wired into Living Town toggle open screen (Bronx pattern, categorized link-outs). GPS compass panel in Ultra-HD panel. Sweep 566.

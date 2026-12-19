# World Feeds
Every city, town, park, street, waterway — NYC first, then world.
Public/authorized cameras only. No private cameras, no face recognition, no people tracking, no scraping.
Truth: LIVE only from measured fetch timestamp; SNAPSHOT/STALE/UNMEASURED/NOT_CONNECTED/BLOCKED/NO_FEED/GAP/LINK_OUT otherwise.
511NY + NYC DOT BLOCKED until approved/signed. EarthCam link-out only. Windy link-back no-store.
Street photos: Mapillary (token, CC BY-SA), KartaView/Panoramax keyless, capture date shown, old = STALE.
Real photos: Wikimedia per-file author/license/source credit always; no verified photo = GAP pictureless, never AI.
Registry: src/world-feeds-registry.ts · Panel: src/worlds/WorldFeedsPanel.tsx
Depth: search + kind/truth filters, place verdict (no match = NO_FEED, all-blocked = BLOCKED,
registered-only = UNMEASURED — registry never mints LIVE), frame gate classifyFeedFrame/frameCreditOk
(public/authorized + source + credit + real timestamp; BLOCKED/LINK_OUT/NOT_CONNECTED render no inline
frame; photo >1y STALE, frame >15m STALE, LIVE only measured video <=60s), unlock queue
(BLOCKED -> NOT_CONNECTED -> UNMEASURED -> LINK_OUT, NYC order kept). Registry alone renders 0 frames.

# Entity Record Click — 2027-01-02

Daniel, 2027-01-02 5:54 AM EST:

> Add this to what u doing. How: every thing gets an entity record — type, place, source, truth label. Click opens pop-up with info, pics, videos, live cams tabs and zoom. Exact type only when source proves it, otherwise generic or unknown. Live only with dated feed proof, stills labelled still. Bots fill each neighbourhood, Angel checks before it shows, area streaming loads current place full and neighbours behind.

Module: `src/entity-record-click-20270102.ts`. Test: `scripts/entity-record-click-20270102-test.mjs`.

Extends Clickable Everything (companion lane, 23 clickable objects), Living Media (badges, screen), Bot Video (sources, quality), Neighborhoods (areas, shelves), and Angel QA + Area Streaming (zones, QA kinds, load states). Duplicates none.

## Every thing gets an entity record

Fields on every record — a record missing one does not show:

| Field | Rule |
|---|---|
| id | Stable id per thing; name/ticker matching alone never resolves identity, two anchors plus provenance |
| type | Exact type only when a source proves it, otherwise GENERIC or UNKNOWN, never guessed |
| place | Country → region → town → neighbourhood → spot where lawful; private place detail NO_DATA |
| source | Lawful source named with licence; UNKNOWN licence stays UNKNOWN |
| truth label | VERIFIED / UNVERIFIED / RECONSTRUCTION / SIMULATION / SCHEDULED / STILL / LIVE / NO_DATA |
| provenance | Where it came from, when, which bot filled it; discovery is not verification |
| badge | Living Media badge on every pic, video, cam; stills labelled STILL |
| count | UNKNOWN until measured; unmeasured never zero, absence never green |

Type vocabulary is the 23 clickable objects: grass, trees, water, sky, animals, car-types, train, bus, truck, trailer, camper, boats, planes, helicopters, bikes, buildings, homes, businesses, landmarks, signs, roads, people, anything-object.

Truth labels: VERIFIED (dated evidence, honestly 0 promoted today), UNVERIFIED, RECONSTRUCTION (bot-built, labelled in the info), SIMULATION (locked place in-platform only; real locked stays locked, no break-in), SCHEDULED (timetable-estimated), STILL (still pic or frozen frame, dated), LIVE (dated feed proof only, live 0 today), NO_DATA (nothing lawful, private, or Angel check failed).

## Click opens the pop-up

Tabs in order, zoom always:

1. **Info** — entity record: type or GENERIC or UNKNOWN, place, source, truth label, provenance, one plain line.
2. **Pics** — pics of this thing, source/author/date/licence shown, quality changeable in the pic. Stills labelled STILL; AI-ENHANCED badged.
3. **Videos** — official player or link-out, quality changeable in the video. No login/paywall/DRM/private bypass; bot story video badged AI-GENERATED.
4. **Live cams** — public cams where rights recorded, live videos toggle top right. LIVE only with dated feed proof; frozen frame is STILL, timetable is SCHEDULED, else NO_DATA.
5. **Zoom** — zoom up on the thing on globe, map, satellite, free-roam, or drone; tap anything inside again. Satellite dated, never real-time. Information bottom half, full screen, no scroll.

## Bots fill each neighbourhood

STAR coordinates (he/him, above the Tribe). Tribe assignments only, identity permanent:

- JUDAH, REUBEN, GAD — buildings, homes exterior, businesses, landmarks, signs, roads.
- ASHER, NAPHTALI, MANASSEH — grass, trees, water, sky, animals, weather/tide/air.
- SIMEON, LEVI, ISSACHAR — car types, train, bus, truck, trailer, camper, boats, planes, helicopters, bikes.
- ZEBULUN, JOSEPH, BENJAMIN — pics, videos, live cam hunts, neighbourhood shelves.

Neighbourhoods ghetto to suburbs, whole community, respectful, people anonymous, no poverty tourism. Areas and shelves imported from `neighborhoods-20270102.ts`.

## Angel checks before it shows

Only MICHAEL, GABRIEL, RAPHAEL, URIEL approved; separate registry, never Tribe members, no wings.

- MICHAEL — truth label, exact-type proof, LIVE dated feed proof, STILL labelled.
- GABRIEL — source lawful and named, licence recorded, provenance present, no scam source.
- RAPHAEL — private NO_DATA, people anonymous, no facial recognition, identification, or tracking.
- URIEL — appearance, spawn, LOD, texture, pop-in QA kinds.

Fail, blocked, or unmeasured means **not shown / NO_DATA** until fixed and rechecked. UNMEASURED never counts as PASS.

## Area streaming

Current place full, neighbours behind — zones imported from `angel-qa-streaming.ts`:

- CURRENT — current place full: every entity record, tabs ready on click, Angel-checked before it shows.
- NEIGHBOR — neighbouring places behind current, lower detail, fill while Daniel looks at current.
- FAR — summary only: name, counts UNKNOWN, welcome pic hunt named.
- UNLOADED — honest NO_DATA with the hunt named.

Plan only, loader wiring NOT_CONNECTED, no fake streaming, no green absence.

## Honest state

Prepared design and rules. Connected 0, live 0, verified 0, counts UNKNOWN, execution DISABLED, `canExecute: false` every row, fallback ends NO_DATA. Private is NO_DATA: real interiors, private people, plates, cargo, contents. People anonymous public only.

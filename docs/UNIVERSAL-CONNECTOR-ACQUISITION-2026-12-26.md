# Universal Connector Acquisition Queue — 2026-12-26

Owner direction: all universal connectors on the platform, so whatever
provider a function needs, we get it, with the next provider behind it.

## What this is

One derived queue (`src/universal-connector-acquisition.ts`) over the
Master Universal API Registry (24 capability domains, ordered fallback
chains) plus every proper-connection census row (112). Every leg gets
exactly one honest disposition; nothing is silently dropped.

Settings → Function Hooks → **Get every provider — acquisition queue**
shows the counts breakdown, the next 20 to get, search, and action
filters in plain words.

## Dispositions

- **TEST NEXT** (`DATED_PROBE`): key stored or wired untested. One dated
  read/catalog probe decides. KEY_STORED is not connected.
- **WIRE FREE** (`WIRE_KEYLESS`): public/keyless leg; verify licence,
  quota, coverage, attribution; wire through the gateway; dated test.
- **GET FREE** (`FREE_SIGNUP`): candidate. Free-first, email-only-or-skip
  (card/phone/ID hard = skip to the next provider), one key home
  (Netlify secret NAME, proposed `MTI6_<PROVIDER>_API_KEY`), wire
  read/catalog only, dated test.
- **WORKED BEFORE — RECHECK** (`RECHECK_DATED`): dated measurement on
  record, not a current live claim.
- **BLOCKED**: phone/human/agreement/closed blocker named; the fallback
  behind it carries until unblocked. Blocked is a gate, not a failure
  (NYT registrations closed, RIDB phone-required).
- **NEEDS YOUR RULING** (`OWNER_RULING`): paid/card/lapsed-key steps
  (OpenAI prepaid paused, Claude keys lapsed, Azure card).
- **ON THIS DEVICE ONLY** (`LOCAL_READY`): never a provider connection.
- **DEAD OR SKIP** (`DEAD_OR_SKIP`): Ready Player Me, AISStream,
  LocationIQ revoked, NewsAPI/Dune deliberate skips. Never sign up.

## Counts (2026-12-26, derived — panel/test regenerate)

246 queue entries (212 chain legs + 34 census-only rows; entries, not
unique providers, and 0 connected by being listed) = 57 test next +
73 wire keyless + 59 get free + 22 recheck + 14 blocked + 6 needs
ruling + 10 on-device + 5 dead/skip. By state: 31 key stored + 26
wired untested + 110 candidate + 36 not connected + 22 worked before
+ 6 gated + 10 local + 3 dead + 2 skip. 24 areas, 14 with an
answering leg, 10 with none (voice, speech, avatars, cities/
Free-Roam, maritime, traffic, search, Guardian/security, game world,
news/civic).

## Priority

Functions with no answering provider first, then cheapest honest step
(probe before keyless wire before signup), then chain position. The
rolling next-20 list contains actionable entries only.

## Rules that never bend

- 429 hard-stops that provider for the run; move once to a distinct
  next provider or the honest NO_DATA / NOT_CONNECTED floor.
- At 80% of a limit, switch before the limit hits (Guardian decision).
- Key values never in chat, GitHub, source, or both homes. One home.
- No inference, sessions, minutes or credits from a probe/signup step.
- Seed/private keys never collected; execution DISABLED; main FROZEN;
  DeepSeek revoked and absent.
- A provider is connected only after a dated measured test answers.

## Next

Work the next-20 queue in order: dated probes for key-stored legs in
Deploy Preview, keyless wiring, then email-only free signups in the
browser queue (one secure card at a time). Promote states only with
dated evidence; regenerate counts at integration.

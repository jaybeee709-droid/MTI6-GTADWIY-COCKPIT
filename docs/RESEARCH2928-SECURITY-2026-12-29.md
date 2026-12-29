# Research Dec 28–29 lane C — security feeds + warnings (2026-12-29)

Owner Dec 29: "Build all that stuf up" (Dec 28 + Dec 29 research sweeps).
Base `b7c6b15`. Registry `src/research2928-security.ts`, handler
`netlify/functions/mti6-proxy-research2928-security.mjs`, test
`scripts/research2928-security-test.mjs`. **CONFIGURED_UNTESTED** until a
dated Deploy Preview probe per action; wired is not connected, never LIVE,
never STAR-routing authorized. **ALERT-ONLY**: no list hit is ever sole
block authority; nothing here blocks, trades, signs, or joins anything.
`CAN_EXECUTE=false`, execution DISABLED. No signup, key, wallet, or email
search. One upstream call per action, fixed HTTPS hosts, allowlisted
parameters, 429/402 hard stop with no retry or fallback hop, absent =
null never 0 (reported 0 stays 0).

## Gateway legs (7 keyless actions)

| Action | Upstream (verified 2026-12-29 via provider/repo docs) | Licence / terms | Bounds |
|---|---|---|---|
| `carpathian.threats` | `api.carpathian.ai/public/threat-intel/blocklist.txt` (kind=ip) or `paths.csv` (kind=path) | CC BY 4.0, credit Carpathian + link to carpathian.ai/threat-intelligence | limit 1–50 sample, hourly rebuilt, worst first |
| `scamblocklist.check` | `raw.githubusercontent.com/durablenapkin/scamblocklist/master/hosts.txt` | MIT | one domain verdict; list read server-side under 3 MB cap, never returned |
| `shadowwhisperer.check` | `raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/{Scam\|Malware}` | Unlicense | category scam\|malware only; one domain verdict |
| `epss.score` | `api.first.org/data/v1/epss?cve=…` | public EPSS data; verify display terms before republishing | 1–10 CVEs, optional date |
| `osv.query` | POST `api.osv.dev/v1/query` {version, package{name, ecosystem}} | aggregated source licences; fair-use, no documented rate limit | ecosystem allowlist (npm, PyPI, crates.io, Go, Maven, NuGet, Packagist, RubyGems, Hex, Pub, Conan, CRAN), limit 1–50 |
| `hibp.breaches` | `haveibeenpwned.com/api/v3/breaches[?domain=…]` | catalogue keyless; verify display terms | limit 1–50, description HTML dropped |
| `hibp.range` | `api.pwnedpasswords.com/range/{prefix}` | free k-anonymity API, no key | prefix = exactly 5 hex chars; Add-Padding fixed on |

Honesty rules carried in every response:

- Carpathian is a single-provider sensor (traffic aimed at Carpathian
  infrastructure only); IPs get reassigned. Alert-only, keep an allow
  rule for known-good services.
- Scam Blocklist is single-maintainer, nightly; ShadowWhisperer is
  community-maintained. `NOT_LISTED` means absent from that one list,
  never proof a site is safe. Exact / www / parent matches are reported
  separately so variants do not silently widen the verdict.
- EPSS is a 30-day exploitation **probability**, not proof of
  exploitation and not severity. Pair with CISA KEV. Unscored CVE is
  absent (`unscored[]`), never 0.
- OSV `NO_DATA` (clean package returns `{}` upstream) is not proof a
  package is safe. Details text and full range dumps are dropped;
  fixed versions and up to 3 https references are kept.
- HIBP: email/account search is a paid keyed service and is **not**
  wired; no email is ever sent. `hibp.range` accepts **only** the first
  5 hex chars of a SHA-1 hash — a full password, full hash, or any
  extra field is rejected before any upstream call. Suffix comparison
  is local to the caller; count-0 rows are Add-Padding decoys.

Skipped, named in the registry: HIBP email search (paid key),
ShadowWhisperer categories other than Scam/Malware (Ads/Tracking/Risk/
Junk etc. break legitimate services), Ransomware.live (non-commercial,
attacker claims, catalog-only), kraloveckey feed index (discovery only).

## Warnings catalog (dated, source window Dec 27–29 2026)

21 warnings in `RESEARCH2928_WARNINGS`, each with id, title, category,
severity, status (including `UNKNOWN`), dated, sourceWindow, deadline
(null when none), detail, and owner action text. Counts are derived in
code (`research2928WarningCounts()`); category / severity / status
tallies are separate, never blended. Findings are research-queue
DISCOVERED items, not independently re-verified in this lane; RISE
stays `UNKNOWN` (conflicting claims never mark it resolved).

Covered: Cashtab compromise; Turbos wind-down (withdraw by Feb 26
2027); HPP sunset (Feb 28 2027, start withdrawals by Feb 19); RISE
UNKNOWN; BitMart liquidation; mining Trojan with fake Nvidia cert;
Rotterdam webcams end Dec 31 2026; Inception Mercury ended Dec 28;
DEEP/HBIT liquidated; FTC charity impersonation; Gate NFT
discontinued; Kabila shutdown (migrate + revoke by Jan 10 2027);
Brasil Bitcoin suspected hack (no deposits); Save/Solend and Swerve
swUSD exploits; fake Bitget PyPI packages; Google Docs fake-update
phishing; CISA KEV v2026.12.28 (SonicWall CVE-2026-152654, Movable
Type CVE-2026-139968, Rocket TE CVE-2026-155261, due Dec 31); Citrix
Endpoint Management cloud breach; Perceptron.cloud AVOID (seed-phrase
import); StrikeBit unlicensed (no payment).

## Integrator wiring needed (shared files, not touched by this lane)

- `netlify/functions/mti6-proxy.mjs`: import
  `handleResearch2928SecurityLeg` from
  `./mti6-proxy-research2928-security.mjs`; add the 7 actions to the
  gateway status action list; add dispatch cases
  `carpathian.threats`, `scamblocklist.check`, `shadowwhisperer.check`,
  `epss.score`, `osv.query`, `hibp.breaches`, `hibp.range` →
  `return handleResearch2928SecurityLeg(action, payload);` (handler
  returns `null` for unknown actions, so it can also sit in a
  fallthrough chain); extend the status note with an alert-only
  sentence for these legs.
- `netlify/functions/mti6-proxy-guard.mjs`: tier each of the 7 actions
  `"keyless"`; add provider budgets (suggested, far below upstream):
  carpathian 24/day, scamBlocklist 24/day, shadowWhisperer 24/day
  (whole-list reads — cache-friendly cadence), firstEpss 100/day,
  osvDev 100/day, hibp 100/day shared by breaches+range; map actions
  to those budgets.
- `src/gateway-action-census.ts`: new families carpathian,
  scamblocklist, shadowwhisperer, epss, osv, hibp (breaches+range),
  handler `mti6-proxy-research2928-security.mjs`, READ_ONLY,
  CONFIGURED_UNTESTED extraSteps with the licence/alert-only notes
  above; update action/family count pins (+7 actions, +6 families).
- Panel: mount registry legs + warnings catalog in the lazy panel
  (FunctionHooksPanel/TwentyLanesPanel or successor) — warnings render
  from `RESEARCH2928_WARNINGS` + `research2928WarningCounts()`, legs
  faded/CONFIGURED_UNTESTED until dated probes land; a list hit must
  render as a warning, never an automatic block.
- Docs index entry for this file.

## Verification owed

- Dated Deploy Preview probe per action (7 probes; carpathian ip+path,
  shadowwhisperer scam+malware) before any CONNECTION_TESTED label.
- Integrator: install/tsc/build/smoke/sweep + bundle budget on the
  combined stack (lane ran node-only checks; registry .ts is
  type-strippable, no enums).
- Owner-device check that warnings render readably at 360px past the
  Owner lock.

# Mining + Gift Registry — Data-Quality Audit (2026-12-14)

Scope: read-only audit of `packages/knowledge-data/src/mining-gift-discovery.ts`
only (Lane B, branch `lane/mining-discovery`). No other file was read for
evidence, the registry was not edited, and no external source was checked —
so this audit judges **internal** honesty, consistency and completeness:
type-label honesty, currencies/gifts plausibility against each entry's own
`payoutNote`, risk-note presence, internal inconsistency, missing fields,
and wording that could overclaim. It does **not** verify that any listed
currency, gift route, fee or threshold is true in the world; every entry
remains DISCOVERED, none VERIFIED, exactly as the file states.

Severity: **HIGH** = could mislead a join/deposit decision or breaks the
file's own honesty laws. **MEDIUM** = ambiguity or missing decision data a
reader needs before acting. **LOW** = precision/wording/structure.

## Headline counts

- Entries audited: **16** (3 REAL_MINING, 1 COMPUTE_RENTAL, 1 BANDWIDTH_SHARE,
  1 SOCIAL_MINING_CLAIM, 1 BROWSER_REWARDS, 1 GAME_MINING_SIM, 2 FAUCET,
  5 GIFT_REWARDS, 1 CLOSED_DO_NOT_JOIN; CLOUD_MINING_CLAIM correctly at 0).
- Issues flagged: **43 total — 3 HIGH, 24 MEDIUM, 16 LOW.**
- Structural completeness: **pass.** The `e(...)` factory fills every
  `MiningGiftEntry` field for all 16 entries; no required field is absent or
  empty except deliberate ones (`gifts: []` / `currencies: []` where the entry
  claims none, and `officialUrl: null` for the closed entry — correct).
- Risk notes: **present on all 16** (1–3 each; thinnest: brave-rewards,
  swagbucks, kashkick at 1 each).
- Honesty baseline: **strong.** 15 of 16 payout notes end "MTI6 has observed
  no payout" (the closed entry instead states no restoration verified);
  `payoutEvidence: 'DISCOVERED'`, `state: 'PREPARED_FOR_OWNER_REVIEW'` and
  `joinState: 'NOT_JOINED_OWNER_INSTALLS_HIMSELF'` are forced by the factory,
  so no entry can silently claim VERIFIED or JOINED. The issues below are
  mostly where prose, lists or derived counts drift from that baseline.

## HIGH issues (fix before this registry is shown as decision-ready)

| # | Entry | Issue |
|---|-------|-------|
| MG-07 | `unmineable` | Risk notes say terms are "reported to exclude US persons", yet the entry carries the same `PREPARED_FOR_OWNER_REVIEW` / owner-installs-himself state as every joinable entry, and `miningGiftSummary()` counts it in `joinable`. For a US owner this is not a joinable opportunity as recorded; eligibility must change the state/count, not live only in a risk bullet. |
| MG-25 | `faucetpay` | `payoutNote` claims "**Live** payout data for 431 listed faucets read Dec 13, 2026". "Live" is a truth-state claim that decays immediately and contradicts the file's own UNKNOWN/DISCOVERED discipline; by the time anyone reads it, it is dated reporting. The `sourceUrl` slug (`best-crypto-faucets-2027`) is also future-dated against the 2026-12-14 check date, which undermines the "dated public reporting" provenance. |
| MG-37 | `freebitcoin-closed` | A CLOSED entry still carries `state: 'PREPARED_FOR_OWNER_REVIEW'` and `joinState: 'NOT_JOINED_OWNER_INSTALLS_HIMSELF'` (factory-forced), and lists `currencies: ['BTC (frozen)']`. Any consumer rendering state/joinState/currencies without special-casing the type will present a shut-down service as prepared-for-owner-to-install paying BTC. `officialUrl: null` and the name suffix mitigate, but the record itself is semantically wrong. |

## Entry-by-entry audit

### 1. `nicehash` — REAL_MINING
- Type: honest. Truth states hashpower marketplace, PC does proof-of-work,
  phone app "manages rigs, does not mine" — good anti-overclaim.
- Currencies/gifts vs payout: **MG-01 (MEDIUM)** truth says "paid in BTC" and
  `currencies: ['BTC']`, but `payoutNote` says "payouts in BTC/USDT" — USDT
  is claimed in prose and missing from the list (or vice versa).
- Risk: present, 3 notes (fake downloads, AV whitelisting, 2017 hack).
- Other: **MG-02 (LOW)** "every 4 hours or daily past threshold" — threshold
  amount unspecified, cadence ambiguous. **MG-03 (LOW)** source is a
  third-party review with no date recorded anywhere in the entry; the
  Nov 30, 2026 fee date in prose cannot be tied to the source from the data.
  Cost note correctly leaves profit UNKNOWN.

### 2. `kryptex` — REAL_MINING
- Type: honest for PC; phone APK is real mining but the shared label hides a
  ~100× earnings difference until the payout note ($0.50–$1.00/month, quoted
  from Kryptex itself — good).
- Currencies/gifts vs payout: **MG-05 (MEDIUM)** 7 currencies + "Amazon gift
  cards reported" are listed, but the payout note evidences only BTC
  withdrawal (0.00025 BTC) and phone earnings; the other 6 currencies and the
  gift-card route have no threshold/fee/evidence in-record.
- Risk: present, 2 notes (APK sideload, pool fees).
- Other: **MG-04 (MEDIUM)** truth's "auto-switches to the **best-paying**
  coin" is an unverified superlative — vendor marketing repeated as fact.
  **MG-06 (LOW)** pool fees sit in `riskNotes` instead of `costNote`, where a
  reader comparing costs will miss them.

### 3. `unmineable` — REAL_MINING
- Type: honest (pool + conversion; "including coins that cannot be mined"
  is accurate to the model and not disguised as mining those coins).
- Currencies/gifts vs payout: **MG-08 (MEDIUM)** `currencies` mixes assets
  with a count string, `'90+ payout assets reported'`, and the payout note
  gives a threshold for BTC only (0.00075) — 90+ claimed assets, one
  evidenced threshold.
- Risk: present, 3 notes, the strongest in the file (anonymous operator,
  US exclusion, fake apps).
- Other: **MG-07 (HIGH, above)** US exclusion vs joinable state/count.
  **MG-09 (MEDIUM)** "AMBER" severity exists only as prose inside a risk
  string; there is no structured severity/eligibility field, so UI sorting
  or filtering cannot treat this entry differently from a clean one.
  `officialUrl` deep-links `/coins/BTC` rather than the service root —
  harmless, but inconsistent with other entries.

### 4. `salad` — COMPUTE_RENTAL
- Type: honest and explicit ("not crypto mining anymore, and says so").
- Currencies/gifts vs payout: **MG-10 (MEDIUM)** `currencies` is one vague
  string, `'RENDER and other crypto rewards in Storefront'`, and gifts list
  5 broad routes (PayPal, gift cards, prepaid Visa/Mastercard, games,
  subscriptions) with no minimum, fee or balance-expiry anywhere in the
  entry — the broadest redemption claim in the file has the least payout
  detail. Payout note honestly warns of jobless hours/days.
- Risk: present, 2 notes (GPU requirement, undisclosed VM workloads).
- Other: **MG-11 (LOW)** `sourceUrl` = `officialUrl` (the download page):
  provenance is the vendor's own marketing page, undated, so "dated public
  reporting" does not hold for this record.

### 5. `honeygain` — BANDWIDTH_SHARE
- Type: honest ("not mining, no hardware work").
- Currencies/gifts vs payout: **MG-13 (MEDIUM)** `gifts` lists "PayPal"
  unqualified while the payout note restricts PayPal to "$20 in Honeygain
  mode" with gift cards/crypto via JumpTask from $0.50; the list alone
  overstates ease. `currencies` is a composite string
  (`'Crypto via JumpTask (BTC, ETH, SOL, XRP reported)'`), not assets.
- Risk: present, 2 notes (proxy/IP reputation, balance expiry) — but
  **MG-12 (MEDIUM)** platforms note the Android app was "removed from Google
  Play over proxy policy" and is APK-only, yet no risk note warns about
  sideload source, unlike kryptex which does. Same hazard, inconsistent
  treatment.
- Other: **MG-14 (LOW)** "shares your **unused** internet bandwidth" repeats
  vendor framing; proxy traffic consumes real bandwidth and IP reputation,
  as the cost/risk notes themselves admit. $0.10/GB earnings figure is
  buried in `costNote`, not `payoutNote`. `officialUrl` is a blog post, not
  the service root.

### 6. `pi-network` — SOCIAL_MINING_CLAIM
- Type: honest; label and truth both deny phone proof-of-work.
- Currencies/gifts vs payout: **MG-15 (MEDIUM)** payout note says "PI trades
  on some exchanges" and, next clause, "app balance is not spendable until
  KYC + migration" — both can be true (migrated PI trades; unmigrated does
  not) but the record never says so, and no exchange is named. A reader can
  reasonably misread this as liquid.
- Risk: present, 3 notes (label-not-mining, passphrase scams, publisher
  check) — good.
- Other: **MG-16 (LOW)** "credited for **verified participation**" is vague;
  what is verified, lockup options and regional KYC availability are absent.
  "Free to join; cost is time, identity documents…" — see MG-41.

### 7. `brave-rewards` — BROWSER_REWARDS
- Type: honest ("ad share, not mining").
- Currencies/gifts vs payout: BAT only, no gifts — consistent. Payout note
  honestly says "pocket change, not income".
- Risk: present but thinnest tier, 1 note (payout-account connection).
  **MG-17 (MEDIUM)** `platforms` includes "Android (iOS cannot earn)" —
  a non-earning platform listed as a platform invites misreading; and
  payout-partner eligibility/KYC/region limits, the usual blocker for BAT
  payout, are not recorded at all.
- Other: **MG-18 (LOW)** "opt-in **private** ads" repeats vendor privacy
  framing unqualified; no BAT amount range or payout minimum is given.
  `sourceUrl` = `officialUrl`, undated.

### 8. `rollercoin` — GAME_MINING_SIM
- Type: honest; label says simulator, truth says arcade game.
- Currencies/gifts vs payout: **MG-20 (MEDIUM)** 9 currencies listed,
  withdrawal minimums evidenced for 2 (0.014 ETH, 220 DOGE); fees and
  KYC/region limits absent. The high-minimum warning is present and good.
- Risk: present, 2 notes (marketing-pool share, unreachable minimums).
- Other: **MG-19 (MEDIUM)** "pool shares **settle** about every 10 minutes"
  reads as payout cadence; against the high withdrawal minimums it must mean
  in-game accrual. Wording should say "accrue". **MG-21 (LOW)**
  `officialUrl`/`sourceUrl` are the same marketing landing page
  (`/free-ethereum`), not a root or terms page.

### 9. `cointiply` — FAUCET
- Type: **MG-22 (MEDIUM)** label/truth mismatch: typed FAUCET while truth
  says "the classic hourly faucet is gone" and describes a get-paid-to
  rewards site (games/surveys/offerwalls/PTC). By the file's own taxonomy
  this is closer to GIFT_REWARDS; the FAUCET label promises a mechanic the
  entry itself says no longer exists.
- Currencies/gifts vs payout: 4 currencies, thresholds given ($3 / $5 BTC),
  conversion stated (10,000 Coins = $1) — internally consistent. `gifts: []`
  is plausible as recorded.
- Risk: present, 2 notes (multi-account/VPN bans, offer holds).
- Other: **MG-23 (LOW)** "casual use is cents per hour" is an unquantified
  earnings characterisation with no in-record basis.

### 10. `faucetpay` — FAUCET
- Type: **MG-24 (MEDIUM)** label/truth mismatch: typed FAUCET, truth says
  "micro-wallet hub" collecting other sites' payouts. It is infrastructure,
  not a faucet; grouping it with faucets inflates the faucet count and
  misstates what joining gets you.
- Currencies/gifts vs payout: **MG-26 (MEDIUM)** `'15+ coins reported'` count
  string inside `currencies`; per-coin minimums/fees acknowledged but none
  stated. **MG-25 (HIGH, above)** "Live payout data" + 2027-dated source.
- Risk: present, 2 notes (custodial promise, long-tail pays nothing) — good.

### 11. `freecash` — GIFT_REWARDS
- Type: honest.
- Currencies/gifts vs payout: **MG-28 (MEDIUM)** crypto list ends
  `'DOGE reported'` — ambiguous whether "reported" qualifies DOGE only or all
  four; payout note evidences only the $25 first-cashout/ID/PayPal-fee terms,
  with no crypto or gift-card minimums/fees despite both being headline
  routes in truth/gifts.
- Risk: present, 2 notes (90-day holds/reversals, store removal/return).
- Other: **MG-27 (MEDIUM)** provenance mismatch: `sourceUrl` is the Google
  Play listing with `gl=GB` (UK storefront) while payout terms quoted are
  US-specific ("first cashout $25 in US"). Region of evidence ≠ region of
  terms; neither is labelled in the data.

### 12. `swagbucks` — GIFT_REWARDS
- Type: honest. `currencies: []` consistent with points-for-gift-cards model.
- Currencies/gifts vs payout: 100 SB = $1 stated; gift cards "from about
  300 SB" implies ~$3 but **MG-30 (LOW)** the record never does that
  arithmetic, and PayPal minimum is absent.
- Risk: present, 1 note, and it is generic scam-shape advice rather than
  entry-specific risk. **MG-29 (MEDIUM)** no points expiry, account-ban,
  region or screen-out-rate risk recorded (screen-outs appear only in
  `costNote`).
- Other: "Long-running rewards program (since 2008)" is trust framing;
  longevity is not payout evidence. `officialUrl` is a how-to-join article,
  `sourceUrl` identical and undated.

### 13. `mistplay` — GIFT_REWARDS
- Type: honest; "gift cards only, no cash" stated in payout note and
  consistent with `currencies: []`.
- Currencies/gifts vs payout: **MG-31 (MEDIUM)** gift range $5–$100 given,
  but no points-per-dollar rate, typical time-to-$5, points expiry or region
  availability — the reader cannot judge plausibility of reaching $5.
- Risk: present, 2 notes (launch-through-app, points don't combine across
  OS) — specific and useful.
- Other: **MG-32 (LOW)** `officialUrl`/`sourceUrl` are the same vendor blog
  guide ("how-to-make-money-in-your-free-time") — marketing content as sole
  provenance, albeit dated Nov 2026 in prose.

### 14. `kashkick` — GIFT_REWARDS
- Type: honest.
- Currencies/gifts vs payout: $10 minimum and 1–3 business days stated —
  among the clearest payout notes. **MG-33 (MEDIUM)** "100+ gift cards"
  catalog breadth is asserted in `gifts` with no corroboration in the payout
  note; risk coverage is 1 note (deal-spending) while "game rewards can pend
  for weeks" sits in `costNote`, and ban/region/ID requirements are absent.
- Other: **MG-34 (LOW)** truth stresses "real dollars… not points" while the
  unit is "1 Kash = $1" — a pegged point by another name; harmless but the
  distinction is oversold. `officialUrl`/`sourceUrl` are the same vendor
  guide article.

### 15. `fetch` — GIFT_REWARDS
- Type: honest; truth unusually candid that receipts teach brands buying
  habits.
- Currencies/gifts vs payout: **MG-35 (MEDIUM)** unreconciled figures:
  "most rewards from 3,000 points" alongside "first redemption $10+
  reported", with no points-to-dollar rate in the record. As written a
  reader cannot tell whether 3,000 points is $3, $10, or neither — the two
  numbers appear to conflict and nothing resolves them.
- Risk: present, 2 notes (90-day inactivity expiry, eReceipt data linking).
- Other: **MG-36 (LOW)** "600+ brand gift cards" breadth uncorroborated in
  payout note; points-per-receipt and caps absent, so earn-rate plausibility
  cannot be judged. Credit: `sourceUrl` (FAQ) differs from `officialUrl` —
  one of few entries with distinct provenance.

### 16. `freebitcoin-closed` — CLOSED_DO_NOT_JOIN
- Type: honest and necessary; name carries "— CLOSED", `officialUrl: null`
  correctly withholds a join link.
- Currencies/gifts vs payout: **MG-37 (HIGH, above)** frozen BTC still listed
  as a currency; factory state/joinState still say prepared/owner-installs.
- Risk: present, 2 notes (release-fee scam, loading homepage ≠ working) —
  exactly right for this record.
- Other: **MG-38 (MEDIUM)** date drift: truth claims "still erroring…
  reported December 2026" while payout note's evidence ends "through late
  Oct 2026 reporting", and the source article carries no date in-record.
  The freshest claim has the stalest stated evidence.

## Cross-cutting issues

- **MG-39 (MEDIUM) No structured decision fields.** There is no
  `sourceDate`, `eligibility`/region, `operator`, `minWithdrawal`, `fee` or
  `expiry` field; all of it is buried in prose, unevenly (compare kashkick's
  clear minimum vs salad's none). `lastChecked` is a string-literal type
  (`'2026-12-14'`), so the type itself must be edited to ever re-check an
  entry — rechecking is structurally discouraged.
- **MG-40 (MEDIUM) `joinable` overclaims.** `miningGiftSummary()` defines
  joinable as "not CLOSED" (15), ignoring recorded blockers: unmineable US
  exclusion, salad's gaming-GPU requirement, brave iOS non-earning,
  freecash ID check, honeygain APK-only Android. The display string is
  honest ("none joined · Daniel installs/joins himself"); the `joinable`
  count is not.
- **MG-41 (LOW) "Free; cost is…"** recurs (pi-network, brave-rewards,
  cointiply, freecash, swagbucks, mistplay, kashkick, fetch). Each entry
  then lists real costs (time, data, identity documents). "No upfront fee;
  cost is…" would not contradict itself.
- **MG-42 (LOW) Free-text list pollution.** `currencies`/`gifts` contain
  composite strings, count strings ("90+…", "15+…", "100+ gift cards",
  "600+ brand gift cards") and "reported" suffixes. Any consumer counting,
  filtering or de-duplicating assets across entries will produce wrong
  numbers silently.
- **MG-43 (LOW) Uneven risk depth, no severity.** Risk notes range 1–3 with
  no severity field; the single-note entries (brave-rewards, swagbucks,
  kashkick) read as safer than three-note entries purely by coverage, and
  unmineable's "AMBER" is prose-only (see MG-09).
- Provenance pattern worth noting (not counted separately; instances in
  MG-03/11/18/21/30/32/34): in 7+ entries `sourceUrl` equals `officialUrl`
  or is undated vendor marketing, so the header's "official source and dated
  public reporting" holds for only part of the registry. Entries with
  distinct third-party or FAQ sources (nicehash, pi-network, cointiply,
  freecash, fetch) are the stronger records.

## What is already right (do not regress)

- Cloud-mining class catalogued at zero with a stated stance; the pipeline
  flags guaranteed-return claims instead of cataloguing them.
- DISCOVERED-never-VERIFIED enforced by the factory, repeated in payout
  notes, summary display string and `MINING_GIFT_LAWS`.
- Honest type taxonomy separates real proof-of-work from compute rental,
  bandwidth share, social-mining claims, browser rewards and simulators —
  the two label mismatches found (cointiply, faucetpay) are inside the
  faucet bucket, not mining overclaims.
- Closed service kept visible as a warning with no join link.
- UNKNOWN preserved where it matters (nicehash profit, PI value).

## Recommended fix order (for the lane owner; nothing changed by this audit)

1. HIGH: eligibility-aware state/count for `unmineable`; drop "Live" from
   `faucetpay` and re-source it; give CLOSED entries a non-joinable
   state/joinState and empty `currencies`.
2. MEDIUM: reconcile list-vs-prose claims (nicehash USDT, fetch points,
   honeygain PayPal, pi-network liquidity); relabel or retype `cointiply`
   and `faucetpay`; add the missing sideload risk to `honeygain`; record
   region of evidence vs terms (`freecash`).
3. Structure: add `sourceDate`, `eligibility`, `minWithdrawal`/`fee` fields
   and un-literal `lastChecked` before the registry grows; clean composite
   strings out of `currencies`/`gifts`.

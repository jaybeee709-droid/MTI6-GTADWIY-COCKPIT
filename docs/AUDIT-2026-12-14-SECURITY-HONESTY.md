# Security + Honesty Audit — 2026-12-14 (Lane N)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Base: development `f37a53f`. Five parallel audit slices (counts/docs, colour law,
API panel, secret wall, fabricated data) + lead grep pass. Small clear
violations fixed in this lane; larger clusters reported, not fixed.

## Fixed in this lane
- World Engine count drift: UI claimed 957 nodes / 1,007 relationships
  (matched no run). Four UI sites now derive from generated
  `WORLD_ENGINE_STATS` (895 nodes / 960 edges / 0 unresolved, frozen run,
  labelled frozen). Knowledge-memory frozen census + bridge comment
  892 → 895 (7 Angels); test pins updated (workforce-knowledge,
  mobile-star-laneb — mobile already derived 895, its pin was stale).
- BotCapabilityBoard roster hardcoded 4 Angels → derived from
  `APPROVED_ANGELS` (7).
- Registry count comment 89-provider/81-wired → 90/82 (tier 9/10/11 + pins).
- UNKNOWN-as-zero: Money Radar evidence rendered `circulating $0.0000`
  when DefiLlama omitted supply → "not reported".
- Colour absence cluster (top): GlobeMapColumnHead emerald chip
  unconditional + rose NOT CONNECTED → state-driven/neutral;
  WorkspaceLivePanels red NOT_CONNECTED → neutral; ApiRegistryPanel
  green CONFIGURED / red NOT_CONFIGURED → cyan/neutral; green NO_DATA
  privacy lock → neutral.
- Stale present-tense docs: ANGEL-SECURITY-DEPTH, DEX58-IMMERSIVE (§2
  Angels, §6 counts), MEANING-STARS, PROPERTY-DISCOVERY, WORLD-GLOBE-X
  honesty table, AGI-OPERATING-MODEL Angels list, meaning-stars.ts header.
- Secret-wall hardening: root `.gitignore` now ignores `.env*` (except
  `.env.example`), `*.pem`, `*.key`; `SECRET_PATTERN` widened
  (sk-ant/sk-proj, AIza, AKIA, JWT, Bearer, seed phrase/mnemonic).
- Stale labels: agi-districts pin name, structured-immersive test header.

## Verified clean
- CAN_EXECUTE = false single-home, forbidden-method lists enforced;
  Reown session requests read methods only; no wagmi/viem.
- IndexedDB v3 writer; read-only probe never creates/migrates v4.
- Secret wall: no hardcoded secret, client ships 3 public IDs/URL only,
  keys server-side in Netlify env, presence booleans only, nothing
  secret logged/stored/committed. No .env in history.
- Fabricated data: no mock/demo array rendered as live; no hardcoded
  price/APY/balance/earnings/worker figure; Math.random = IDs only;
  DEMO/RECORDED/SIMULATION labelling consistent.
- Counts: 53/58+5, modes 31, bots 58/58 consistent in code; API panel
  66 keyless (NONE_REQUIRED ×66; cost class 5 FREE_KEYLESS +
  61 FREE_WITH_LIMITS) + 7 keyed seams exact; encyclopedia 2,784.

## Reported, not fixed (larger / needs ruling)
- Colour law: ~100 canonical violation lines remain (54 clean, 14
  borderline, 3 market-convention). Clusters: red for disabled/error/
  decoration (OtherWorlds-security largest), green for on/active/
  prepared/category. Needs a dedicated colour sweep lane.
- ACTIVE-only red gates (app-star-orb, orb-mini-orbs, MoneyBoxMenu)
  lack the CONFIRMED+evidence gate the Globe uses.
- STAR LIVE badge = configured flag, not measured answering.
- WORKERS ACTIVE label, two meanings (remote runtime 0 vs in-page
  in-flight). Runtime gate opened 2026-12-14 — reconcile in runtime lanes.
- STAR chat persistence without secret-shaped refusal (legacy js/,
  mobile star-thread); saveVaultCards write-side filter missing.
- Label precision: mobile DEX58 carried count unlabelled; stale
  under-claims (BotProfileScreen, UrbanWallet, app-types);
  knowledge-layer freshness LIVE for local reads.

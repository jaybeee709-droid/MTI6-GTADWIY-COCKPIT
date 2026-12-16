# Wave 9 lane group D — provider truth, key-seam inventory, preservation prep

Base `e2056f6`, branch `wave9/provider-preservation`. Local build only:
nothing pushed, `main`/PR #1/production untouched, no upload, no
credentials read or recorded, no account, no money, execution
DISABLED. All files are new — zero edits to existing files, so
conflict risk against other Wave 9 lanes is minimal (the test
runner auto-discovers `scripts/*-test.mjs`).

## 1. Provider registry truth — `src/provider-connection-truth.ts`

The standing chain as code:
`KEY_STORED → BACKEND_CONFIGURED → CONNECTION_TESTED →
PROVIDER_AVAILABLE → STAR_ROUTING_AUTHORIZED`.

- **KEY STORED is not CONNECTED.** `isConnected` is true only at
  `CONNECTION_TESTED` or beyond, reached contiguously; a later
  claim behind a gap does not advance the stage and is named in
  `claimsBehindGap` with the gap as `nextGate`.
- Evidence is tri-state (`true` / `false` / `'UNKNOWN'`). UNKNOWN
  breaks the chain where it sits and is reported as unmeasured —
  never as absent, never as zero.
- Registry `keyStatus: 'CONFIGURED'` maps to `KEY_STORED` at most
  (`evidenceFromRegistryKeyStatus`); the rest of the chain stays
  UNKNOWN until separately measured/authorized.
- **DeepSeek is REVOKED** — refused by id or name, any case,
  before evaluation. Excluded everywhere.
- Value-shaped input fields (`apiKey`, `secret`, `token`, …) with
  a non-empty string are refused and never echoed. Names only.
- Even a full-chain `STAR_ROUTING_AUTHORIZED` assessment carries
  `execution: 'DISABLED'`.

## 2. API key-seam inventory, NAMES ONLY — `src/api-key-seam-inventory.ts`

Every env-var name the proxy actually reads at `e2056f6`
(`netlify/functions/mti6-proxy.mjs`), plus the two client-public
IDs read in `src/`. No values; the validator refuses value-shaped
fields, duplicates, malformed names, DeepSeek, and any softening
of the `KEY_STORED` ceiling / `DISABLED` pins.

- Stored state is `UNKNOWN` for every seam — this lane ran no
  Netlify dashboard check and claims nothing about storage.
- Owner-lock names (`MTI6_APP_LOCK_HASH`,
  `MTI6_APP_LOCK_PASSWORD`) are inventoried but explicitly not
  provider seams and excluded from provider counts.
- **Derived gap list** (`REGISTRY_GAP_SEAMS`): seams the proxy
  reads that the api-registry catalogs do not record as a
  `keyName` — `COINGECKO_API_KEY` (legacy alias),
  `MTI6_LIFI_API_KEY`, `MTI6_NASA_FIRMS_MAP_KEY`,
  `MTI6_OPENAQ_API_KEY`, `MTI6_RELAY_API_KEY`,
  `MTI6_TWITCH_CLIENT_SECRET`, and the two `VITE_…` client IDs.
  Closing the gap means recording them in the registry in a
  future authorized slice, not deleting seams here.
- The test cross-checks the inventory against the proxy source
  and the registry catalogs exactly, so a new proxy env read
  without an inventory row fails loudly.

## 3. Preservation/backup prep — `scripts/preservation-backup-prep.mjs`

Prep only. Uploads nothing, pushes nothing, reads no credentials,
no network, no shell/git exec.

- `--plan --ref <sha>` prints the six-file set plan (full-history
  bundle, source tar.gz, source zip, papers tar.gz, START-HERE
  handoff, BACKUP-MANIFEST — the verified lane-07 shape), build
  steps for parent/owner, the secret-scan step, the upload gate,
  and the verify step, as JSON.
- `--check <dir> --ref <sha>` read-only verification of a locally
  built set: presence, byte sizes, SHA-256 per file, and refusal
  of secret-named files (`.env*`, `*.pem`, `*.key`, `id_rsa*`,
  `credentials*`, `*secret*`).
- `--upload` / `--push` / `--drive` / `--onedrive` / `--deploy`
  are refused, exit 2. Upload remains a parent/owner gate: Drive
  "Current" via `/opt/hatch/bin/hatch_gws_cli drive +upload …`
  (bare `drive` is not on PATH); OneDrive has no connector and
  stays UNVERIFIED until a folder listing matches the manifest.
  A complete local set still leaves destination legs UNVERIFIED.

## Tests

`scripts/wave9-provider-preservation-test.mjs` — 29/29: chain
stages/gaps/UNKNOWN, registry mapping, DeepSeek refusal,
key-material refusal without echo, inventory-vs-proxy and
inventory-vs-registry exact cross-checks, derived gap list,
validator tamper cases, plan/check/refusal behavior of the prep
script on fixture sets (including a secret-named file refusing
completeness).

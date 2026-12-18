# MTI6 ArrowSpace Seam — spectral search, offline index only

Date: 2026-12-18. Base: development `8c12e65`. Main FROZEN, PR #1
HOLD, execution DISABLED. Daniel approved adding an ArrowSpace
search lane; this is the smallest safe seam, not a live connection.

## Truth labels (do not promote without evidence)

- State: **NOT_CONNECTED** · Health: **UNMEASURED** · Verification:
  **UNVERIFIED** · Index artifact: **ABSENT**
- Gateway action `arrowspace.search` is wired but answers
  `NOT_CONFIGURED` (503, `fallback: "existing-search"`) until a
  finished index artifact is loaded server-side. The client keeps
  using existing in-app search; no hit is ever fabricated.
- Even with an artifact, responses carry `state: NOT_CONNECTED`
  until a dated live probe is recorded.

## Design (bundle margin was 0.3KB — nothing heavy in the client)

1. **Offline builder** — `scripts/build-arrowspace-index.mjs`
   (local only: no network, no secrets, no paid embedding API, no
   upload). Input is an explicitly named JSONL of knowledge
   records `{id,title,text,sourceRef}` already ruled in. Output
   artifact `mti6.arrowspace-index/v1`: deterministic hashed-TF
   vectors (dim 128), title/sourceRef only — **raw text is not
   retained**, `lambdaTau: null` per doc.
2. **Offline ArrowSpace step** (not run in this lane, no install):
   pinned ArrowSpace (Rust crate `arrowspace` or Python
   `pyarrowspace`) computes each doc's λτ (lambda-tau) spectral
   score in [0,1) over the artifact vectors and writes it back.
   `--check` validates the artifact and reports pending λτ count.
3. **Gateway** — `netlify/functions/mti6-proxy-arrowspace.mjs`:
   reads the finished artifact (injected server-side; loading it
   from a bundled file or Netlify Blobs is the next integrator
   step), embeds the query locally with the same hashed-TF, and
   blends `(1-tau)·cosine + tau·lambdaTau`. ArrowSpace itself
   never runs in the browser or the function. An artifact with
   pending λτ is refused — cosine-only is never labelled
   ArrowSpace.
4. **Client contract** — `src/arrowspace-seam.ts`: tiny typed
   labels only, imported by nothing in the app graph, so the
   client bundle is unchanged.

## Assignments + architecture (Daniel design note, 2026-12-18)

Proposed integrations only — every surface below stays
NOT_CONNECTED / UNMEASURED until its own dated probe. ArrowSpace
is search/data-analysis technology, NOT a live blockchain data
provider; specialized APIs/RPC/WebSockets provide actual live data.

Architecture: live APIs/RPC/WebSockets -> World Engine (canonical
relationships) -> ArrowSpace (knowledge search & relationships)
-> STAR + Tribes (intelligence/analysis; STAR interprets findings)
-> Crypto World / Opportunities / World Globe -> Cockpit.

Three assignments:
1. **Universal Knowledge Intelligence** — encyclopedia/knowledge
   semantic search, operations technical knowledge, security
   vulnerability/risk-pattern search.
2. **World Engine Relationship Discovery / Encyclopedia
   connections** — World Globe relationships, related
   protocols/strategies/opportunities, arbitrage
   exchange/asset/route relationships, yield grouping, encoded
   market-pattern research (research only; execution DISABLED).
3. **STAR and Tribes Intelligence** — STAR knowledge retrieval
   and 12 Tribes worker intelligence retrieval. MCP
   (`Genefold/arrowspace-mcp`, SSE transport documented upstream)
   is a *proposed* agent-tool transport option for this
   assignment: truth label NOT_CONNECTED until measured, and no
   unauthenticated SSE endpoint is wired in this seam — any MCP
   leg needs its own auth design + Daniel tap first. No sign-up
   was made for anything. (MCP lane, 2026-12-18: local stdio
   prototype is the conditional-GO first transport; SSE exposed
   beyond localhost is NO-GO — no documented auth and SSE is the
   deprecated MCP transport.)

Not this lane: **ArrowRPC is a different service** (HTTP JSON-RPC
+ WebSocket subscriptions, Robinhood Chain focus). Note only —
do not integrate here; evaluate separately as an RPC/WebSocket
candidate with pricing/permissions/connectivity verified,
read-only, execution disabled.

## Phase 1 Intelligence Engine (coordinated directive, 2026-12-18)

ArrowSpace is an **optional** retrieval service for World Engine,
Crypto World, Encyclopedia, STAR, 12 Tribes+workers, Universal
Search, Opportunities, Earnings, Security, Bot Knowledge,
Operations, and Mission Control. It **never replaces the
canonical World Engine** and never overwrites records; it only
ranks pointers back to canonical records. Every result carries
provenance (sourceRef, index schema, corpus SHA), a confidence
indicator (retrieval-strength band, not a truth claim), and
index freshness (builtAt/corpusSha, or UNKNOWN when absent).

Benchmark gate: sibling benchmark (N=59) found top-1 identical
6/6 vs existing search — advantage **NOT proven**. Default stays
existing search / keyword+cosine fallback; ArrowSpace is an
opt-in experiment only until a benchmark on MTI6-shaped data
beats the baseline. MCP tool contract (index create / search /
spectral / remove) is proposed only, NOT_CONNECTED, no
unauthenticated SSE (see assignment 3 above).

## Credits / licence

- ArrowSpace: spectral vector search (λτ indexing) by Lorenzo
  Moriondo (2025), *Journal of Open Source Software* 10(113),
  9002, doi:10.21105/joss.09002 (paper CC BY 4.0, separate from
  code licence). Canonical repos: `tuned-org-uk/arrowspace-rs`
  (crate `arrowspace`, 0.33.0 seen 2026-12-18) and
  `tuned-org-uk/pyarrowspace` (PyPI package name is `arrowspace`,
  0.31.0 seen — never `pip install pyarrowspace`).
- Licence (verify lane, 2026-12-18): Rust = Apache-2.0 OR MIT
  (dual signals; confirm Cargo.toml verbatim at pin). Python =
  AMBER, GitHub NOASSERTION — read LICENSE + pyproject verbatim
  before shipping anything built on it. **No ArrowSpace code is
  vendored or depended on in this seam**, and it must never run
  inside a Netlify Function or the client bundle. Pin one exact
  version (0.x breaks; Rust/Python versions skew), record it
  here, and keep this credit with any shipped results.

## Privacy / safety rails

- No secrets, no API key, no sign-up, no paid embedding service.
- Query text never leaves the gateway function; index input is
  local records Daniel rules in — private data is not uploaded
  anywhere, and raw text is dropped from the artifact.
- Read-only observation. No execution, signing, or trading path.

## Next steps (in order, each needs its evidence)

1. Sibling verify/benchmark lanes land; pin ArrowSpace version +
   licence from their findings.
2. Rule in the knowledge record set; build artifact; run offline
   λτ step; `--check` shows 0 pending.
3. Integrator loads artifact server-side (bundled JSON or Blobs),
   flips `providersConfigured.arrowspace` to artifact presence.
4. One dated gateway probe on preview; only then may state rise
   above NOT_CONNECTED. UI surfacing is a separate slice with its
   own bundle trim.

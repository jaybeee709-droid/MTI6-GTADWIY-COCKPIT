# Wave7 lane E — Knowledge gate depth (2026-12-15)

Base `e2056f6` (integration-wave5), branch `wave7/knowledge-gate`.
Execution **DISABLED** throughout; no push, no money, no secrets.
Scope kept to the shared gate core
(`packages/knowledge-data/src/knowledge-gate.ts`) plus one new
auto-discovered suite — no other Wave6/7 lane files touched.

## What deepened

1. **7-step order pinned step-against-step** — registration →
   actor → permission class → knowledge access → no-laundering →
   domain status → execute. Each step is tested beating every
   later step, including: an unauthorized actor gets DENIED for
   Resource Engine, never NOT_CONNECTED (domain status is not
   leaked past the gate), and Financial Execution is
   DENIED/PROHIBITED for star, principal, worker, and approved
   Angel alike — it never reaches its RESERVED step.
2. **Gate totality over malformed input** — a null/undefined/
   string/unknown-kind actor, numeric principal id, empty worker
   id, or null rows map now DENIES instead of throwing
   (`request.actor.kind` was dereferenced unguarded).
   `actorLabel`/`actorEventPrincipal` say "unknown actor" for
   unknown kinds instead of fabricating a worker label.
3. **Stored-row sanitization** — Registry rows arrive from
   storage JSON. A broken row (class as a bare string, missing,
   unknown values only, row not an object) previously crashed
   the gate (`[...row.permissionClass]` / `.includes`); it now
   resolves to an empty class and DENIES at step 3. It never
   falls back to defaults — that would widen a tightened
   principal back to READ. Unknown permissions, levels, and
   access keys are dropped (a bogus `SUPER_READ` level denies as
   "has no row", never named as a level), and
   `financialExecution` is forced PROHIBITED whatever a stored
   row claims.
4. **No-laundering checks both beneficiary axes** — step 5
   previously checked only the beneficiary's domain level; a
   beneficiary whose permission class lacks READ_ONLY could
   still be read for by STAR. Both axes now deny, beneficiary
   named; a missing beneficiary row says "has no row", never
   "is undefined".
5. **Secret-shaped refusal widened + hardened** — added
   passphrase, mnemonic, refresh/session/id tokens,
   authorization/cookie, signing/master keys, jwt. Public
   identifiers stay allowed (`tokenAddress`, `publicKey`,
   `tokenSymbol`, `tokenId`). Traversal is iterative: 50k-deep
   nesting clears/refuses without stack overflow, cycles
   terminate, and a throwing getter refuses by key name.
   This flows through the existing `wrapRecord` refusal in
   `src/knowledge-layer.ts` with no change needed there.
6. **Registration validator** — `permissionClass` as a bare
   string previously slipped past every check; non-list classes,
   unknown permission entries, and non-string fields are now
   refused. Proposed-domain drafts (miningKnowledge /
   entityUniverse) still pass shape validation — domain
   vocabulary is deliberately not frozen in the validator.
7. **Provenance/record honesty is machine-checkable** —
   `validateKnowledgeProvenance` / `knowledgeRecordViolations`
   encode the rules the builders already keep: source/sourceRef/
   note never empty, freshness/truth/result from their
   vocabularies, `fetchedAt` null-or-real-date, FROZEN always
   dated, record null exactly when result is not OK (EMPTY =
   the empty list), DENIED carries no fetch date and truth
   NO_DATA, and no secret-shaped field rides a carried record.
   Advisory seam for audits/tests; adapters unchanged.

## F2-OPEN-1 — flag only

`F2_OPEN_1_FLAG` in the gate core records F2-OPEN-1 as **OPEN**,
owned by the Wave6 security lane. This lane did not touch F2
importer pins, the gate boundary, or the bypass surface, and
does not declare the direct-adapter bypass closed. The gate
governs gated reads only.

## Tests

`scripts/wave7-knowledge-gate-depth-test.mjs` (auto-discovered
by `run-all-tests.mjs`): step-order matrix, financial-execution
denial per actor shape, malformed-input totality, broken-row
sanitization, mutation isolation, worker ceiling, Angel actor
(approved/unverified/no-hooks/onBehalfOf), both beneficiary
axes, registration validator, secret shapes (refused + allowed),
deep/cyclic/throwing-getter records, provenance/record
validators, denial wording, F2 flag. Existing gate suites
(parity, kl-domain-proposals, honesty, intel-fabric) re-run
unchanged.

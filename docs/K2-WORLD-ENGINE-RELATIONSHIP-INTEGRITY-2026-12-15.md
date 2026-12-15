# K2 — World Engine relationship integrity (2026-12-15)

`worldEngineRelationshipAudit()` in `src/world-engine-bridge.ts`,
guarded by `scripts/k2-world-engine-relationships-test.mjs` (9/9).
Read-only over the frozen graph; no graph data changed.

## Measured (frozen run: 895 nodes / 960 edges / 0 unresolved)

- Dangling endpoints: 0 from, 0 to — no phantom relationships;
  every edge lands on a real node.
- Self-loops: 0. Duplicate (from, to, type) triples: 0.
- Adjacency mirrors the edge list in both directions:
  1,920 entries = 2 × 960 edges, 0 missing.
- Tallies sum: byKind = 895, byEdgeType = 960
  (PARENT 738, FAMILY 60, RELATED_TO 103, SOURCE_TYPE 59).
- Verdict: `intact: true`.

## Isolated nodes: 77, counted not hidden

- 58 CRYPTO_RECORD — includes the 8 dead-end families from K1
  (cross-checked in the test) plus the 50 frozen entity records,
  which join relationships only in the live graph.
- 12 PRINCIPAL + 7 ANGEL — the frozen run carries no assignment
  edges; isolation here is frozen-run scope, not corruption, and
  must never be read as "workers inactive/active" either way.

Unknown ids still resolve to null (NO_DATA), never a phantom node.
Live-graph relationship integrity is out of scope for the frozen
bridge (owner ruling O4) and remains UNMEASURED here.

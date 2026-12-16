# Wave 25 — Lane B Persistence Honesty (2026-12-16)

Base `a237276`. `mobile/src/data/laneBHonesty.ts` audits
claims about Lane B layers against the adapter's measured
states (`PERSISTED_NATIVE` / `SESSION_ONLY_NOT_PERSISTED` /
`UNAVAILABLE_NATIVE_MODULE`):

- `SESSION_ONLY_NOT_PERSISTED` claimed as saved / persisted /
  survives-restart is an overclaim defect — session values
  die with the session.
- `UNAVAILABLE_NATIVE_MODULE` (secrets) claimed as stored is
  a defect: unavailable means refused outright, never parked
  in memory or kv.
- `PERSISTED_NATIVE` without probe evidence (timestamp +
  device class) is `UNVERIFIED_CLAIM`: measured on one
  device is not a claim for another device/build.
- Secrets layer holding provider keys is a tenant defect at
  any state — session-token class only, never provider keys
  on device.
- Reactive (Zustand) state must equal the kv measured state;
  persist rides the kv seam exactly.
- Galaxy restart persistence stays **UNMEASURED** here
  regardless of layer states: it is proven only by Daniel's
  Galaxy A14 5G device session (Wave 13/25 galaxy prep).

In the Node harness the adapter honestly falls back
(kv/records session-only, secrets unavailable) and this
audit is clean over those real layers. Pure classification,
no store write, no fetch. Execution DISABLED.

# Wave16 Browser Stage 0 shadow (2026-12-16, base a237276)

Credential-free shadow-record audit
(`auditBrowserShadowCredentialFree` in
`src/workforce/browser-manager.ts`) on top of the Wave12 verdict
audit: nested cookie/authorization/password/token/session/api-key
fields, secret-shaped strings (incl. percent-encoded), and recorded
URLs that are not the sanitized record form are named — labels
only, values never echoed. `REFUSED_NOT_STAGE_0` remains a
first-class refusal for Stage 1/2 scope (navigate/click/type/
sign-in/submit/write/session). Shadow/observe only: no live fetch,
no session, no form, no credential use.

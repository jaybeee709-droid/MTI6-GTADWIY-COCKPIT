# Owner Personal Session — sealed vault (Lane D, 2026-12-29, base e4800cd)

Settings → Owner → Personal Session, under the Owner Lock panel.
This package ships the **sealed shell only**: compartment list
(identity / ID documents / photos & videos / voice / presence),
personal-information field **labels**, and existence status
(SAVED/NOT_SAVED). No inputs, no values, no recording, no storage.

## Hard boundaries
- **No SSN field, ever.** No card number, password, seed phrase,
  private key, or PIN field. Passwords stay in Secure Vault;
  wallet signing stays Daniel tap-signing in his own wallet.
- **Bots existence only.** STAR/Tribe/workers see SAVED/NOT_SAVED
  plus owner-toggled derived-profile availability — never raw
  values, ID images/numbers, photos, or recordings, and nothing
  reaches a model prompt, server, or log.
- **Owner-lock sealed.** Checking/unreachable/unknown lock state
  fails closed (SEALED_UNKNOWN); not-set-up and locked stay sealed;
  even unlocked stays sealed until the encrypted store lands, so
  nothing is ever stored in plaintext (no localStorage/IndexedDB
  plaintext, repo, chat, email, Drive, or bot context).
- **Mimicry** Daniel-only, labelled own-bot presentation on
  surfaces he enables; never impersonate Daniel to third parties
  or anyone else, never covert. No voice clone leaves the device.
- **Sign-in assist** prepare-only, allowlisted sites, Daniel taps
  approve per sign-in; secrets from Secure Vault / protected code
  flow, never this vault; financial signing never assistable; no
  CAPTCHA/auth bypass, no account creation without his tap.
- **Recording** explicit press only, visible indicator, Daniel
  himself only; no background/covert capture.

## Next steps (separate, owner-gated)
1. Daniel activates owner lock (deferred until building finished).
2. Encrypted device-local store: WebCrypto AES-GCM blobs in
   existing IndexedDB v3 (no migration), per-compartment keys
   wrapped by owner password/passkey-derived key, masked by
   default, reveal-on-hold after re-auth, auto re-mask/auto-lock,
   audit log without values, per-item crypto-shred delete,
   encrypted export by owner only, wipe-all.
3. Fill/record UI (Daniel enters/records himself in-app), then
   sign-in-assist allowlist UI.

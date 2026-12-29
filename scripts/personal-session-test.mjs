// Lane D Owner Personal Session (2026-12-29): sealed vault boundaries.
// Bundles the REAL src/personal-session.ts (no mirrored logic).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('personal-session');
const m = await loadBundled('src/personal-session.ts', 'personal-session');

check('5 compartments, all existence-only for bots',
  m.COMPARTMENTS.length === 5
  && m.COMPARTMENTS.every((c) => c.botVisible === 'existence-only')
  && m.COMPARTMENTS.map((c) => c.id).join() === 'identity,idDocuments,media,voice,presence');
check('no SSN/card/password/seed/private-key/pin field, labels complete',
  m.FORBIDDEN_FIELDS.every((f) => !m.IDENTITY_FIELDS.includes(f))
  && m.IDENTITY_FIELDS.length === 11
  && m.IDENTITY_FIELDS.every((f) => typeof m.IDENTITY_FIELD_LABELS[f] === 'string' && m.IDENTITY_FIELD_LABELS[f].length > 0));
check('sealed by default, vault inaccessible',
  m.canAccessVault(m.SEALED_STATE) === false
  && m.SEALED_STATE.ownerLockActive === false && m.SEALED_STATE.unlocked === false
  && m.SEALED_STATE.signInAllowlist.length === 0 && m.SEALED_STATE.mimicSurfaces.length === 0);
check('bot projection is existence + derived flag only, no values',
  (() => {
    const p = m.botProjection({ ...m.SEALED_STATE, saved: { identity: true, idDocuments: true, media: false, voice: true, presence: false }, shareDerived: { identity: false, idDocuments: true, media: true, voice: true, presence: true } });
    return p.length === 5
      && p.every((x) => Object.keys(x).sort().join() === 'compartment,derivedProfileAvailable,status')
      && p.find((x) => x.compartment === 'identity').status === 'SAVED'
      && p.find((x) => x.compartment === 'identity').derivedProfileAvailable === false
      && p.find((x) => x.compartment === 'idDocuments').derivedProfileAvailable === false
      && p.find((x) => x.compartment === 'voice').derivedProfileAvailable === true;
  })());
check('seal fails closed: checking/unreachable/unknown/not-set-up/locked',
  m.personalSessionSeal({ state: 'checking', configured: null, unreachable: false }).seal === 'SEALED_UNKNOWN'
  && m.personalSessionSeal({ state: 'locked', configured: null, unreachable: true }).seal === 'SEALED_UNKNOWN'
  && m.personalSessionSeal({ state: 'not-set-up', configured: false, unreachable: false }).seal === 'SEALED_OWNER_LOCK_NOT_SET_UP'
  && m.personalSessionSeal({ state: 'locked', configured: true, unreachable: false }).seal === 'SEALED_LOCKED');
check('even unlocked stays sealed until encrypted store; fill/record never enabled here',
  (() => {
    const v = m.personalSessionSeal({ state: 'unlocked', configured: true, unreachable: false });
    return v.seal === 'SEALED_STORE_NOT_CONNECTED' && v.canFillOrRecord === false;
  })());
check('sign-in assist prepare-only, allowlist + Daniel tap, financial refused',
  (() => {
    const s = { ...m.SEALED_STATE, signInAllowlist: ['example.com'] };
    return m.signInAssistDecision(s, 'example.com', 'sign-in', true) === 'PREPARE_ONLY'
      && m.signInAssistDecision(s, 'example.com', 'sign-in', false) === 'REFUSED'
      && m.signInAssistDecision(s, 'other.com', 'sign-in', true) === 'REFUSED'
      && m.signInAssistDecision(s, 'example.com', 'financial-sign', true) === 'REFUSED';
  })());
check('mimicry own-bot labelled only; impersonation refused',
  (() => {
    const s = { ...m.SEALED_STATE, mimicSurfaces: ['bot-ops'], shareDerived: { ...m.SEALED_STATE.shareDerived, voice: true } };
    return m.mimicDecision(s, 'bot-ops', 'own-bot-presentation') === 'ALLOWED_LABELLED'
      && m.mimicDecision(s, 'bot-ops', 'impersonate-daniel') === 'REFUSED'
      && m.mimicDecision(s, 'bot-ops', 'impersonate-other') === 'REFUSED'
      && m.mimicDecision(s, 'phone-call', 'own-bot-presentation') === 'REFUSED';
  })());
check('recording explicit press + indicator + Daniel only',
  m.recordingDecision({ danielPressedRecord: true, indicatorVisible: true, subject: 'daniel' }) === 'RECORD'
  && m.recordingDecision({ danielPressedRecord: false, indicatorVisible: true, subject: 'daniel' }) === 'REFUSED'
  && m.recordingDecision({ danielPressedRecord: true, indicatorVisible: false, subject: 'daniel' }) === 'REFUSED'
  && m.recordingDecision({ danielPressedRecord: true, indicatorVisible: true, subject: 'other-person' }) === 'REFUSED');
check('panel wired in Settings, no inputs/storage/fetch in panel or model',
  (() => {
    const panel = readFileSync(path.join(WORKTREE, 'src/worlds/PersonalSessionPanel.tsx'), 'utf8');
    const settings = readFileSync(path.join(WORKTREE, 'src/worlds/OtherWorlds-settings.tsx'), 'utf8');
    const model = readFileSync(path.join(WORKTREE, 'src/personal-session.ts'), 'utf8');
    return settings.includes('<PersonalSessionPanel />')
      && !/<input|<textarea|type="password"|type="file"/.test(panel)
      && !/localStorage|sessionStorage|indexedDB|fetch\(/.test(panel + model)
      && panel.includes('disabled');
  })());
check('zero fetch', fetchCalls === 0);
finish(report());

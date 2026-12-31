/* MTI6 API keys tap-prep 2 — Dec 31, 2026. Tap-ready prep for the
 * 7 key rows in the together queue (src/api-keys-wallets-together-
 * queue.ts): SambaNova, FlyItalyADSB, TomTom, Relay, Anam, Mapbox,
 * AssemblyAI. PREP ONLY: no signup, no key creation, no login in
 * this file. Check-existing evidence is from repo records; official
 * URL is where Muse brings the exact screen; Daniel does the ONE
 * step named; secret VALUES never here/chat/repo — env NAME only,
 * value provider -> Netlify by Daniel paste. Proof is one dated
 * probe max, 429/402 hard stop, CONNECTION_TESTED never LIVE.
 * Fallback ends NO_DATA. Execution DISABLED. */

export interface KeyTapPrep {
  order: number;
  id: string;
  provider: string;
  checkExistingEvidence: string;
  officialUrl: string;
  danielOneStep: string;
  envName: string;
  proofProbe: string;
  stopRule: string;
  fallbacks: string[];
  canExecute: false;
}

const P = (order: number, id: string, provider: string,
  checkExistingEvidence: string, officialUrl: string,
  danielOneStep: string, envName: string, proofProbe: string,
  stopRule: string): KeyTapPrep =>
  ({ order, id, provider, checkExistingEvidence, officialUrl,
     danielOneStep, envName, proofProbe, stopRule,
     fallbacks: ['NO_DATA'], canExecute: false });

export const API_KEYS_TAP_PREP2: KeyTapPrep[] = [
  P(1, 'sambanova', 'SambaNova',
    'CHECK_EXISTING_FIRST: no account on record Dec 30 research; best next free brain, standing free/no card recorded 20 RPM, 20 req/day, 200K tokens/day per model — recheck all connected Gmails + vault, verify terms on screen.',
    'https://cloud.sambanova.ai',
    'After check: approve signup, enter password + verify email himself, copy key himself into Netlify.',
    'MTI6_SAMBANOVA_API_KEY',
    'Presence by name + one dated models/catalog probe = CONNECTION_TESTED only; STAR routing separate authorization.',
    'Stop on card demand or terms differing from free record; 429/402 hard stop.'),
  P(2, 'flyitalyadsb', 'FlyItalyADSB',
    'CHECK_EXISTING_FIRST: verified real Dec 31 fallback lane, free key required 30/min + 300k/mo + 500km, CC BY-SA; not signed up, no account on record.',
    'https://flyitalyadsb.com/data/api/',
    'After check: approve signup, email-code verify himself, copy key himself into Netlify.',
    'MTI6_FLYITALYADSB_API_KEY',
    'Presence + one dated aircraft-data probe behind wired adsb.lol = CONNECTION_TESTED only.',
    'Stop on card/phone/paid terms or lookalike site; 429/402 hard stop.'),
  P(3, 'tomtom', 'TomTom',
    'CHECK_EXISTING_FIRST: no account on connected records Dec 29, traffic leg wired NOT_CONFIGURED; recheck newer Gmails before signup.',
    'https://developer.tomtom.com',
    'After check: approve free signup, password/email-verify himself, copy key himself into Netlify.',
    'MTI6_TOMTOM_API_KEY',
    'Presence + one dated traffic-flow probe = CONNECTION_TESTED only.',
    'Email-only-or-skip: stop on card/phone/ID/not-free; 429/402 hard stop.'),
  P(4, 'relay', 'Relay',
    'ACCOUNT_EXISTS: Google sign-in Dec 24 relay.link; vault password rejected, never retry it; no key stored, BLOCKED_HUMAN_CHECKBOX, quote-only leg.',
    'https://relay.link',
    'Tap human checkbox himself if presented; Google sign-in only; copy key himself into Netlify if issued.',
    'MTI6_RELAY_API_KEY',
    'Presence + one quote-shape probe, steps/signing data dropped; observation only.',
    'No password signup/duplicate; never signing/swap; 429/402 hard stop.'),
  P(5, 'anam', 'Anam',
    'ACCOUNT_EXISTS: Google sign-in Dec 26; stored key AUTH_REJECTED Dec 27; replacement form prepared labelled MTI6 replacement, not created; old key active.',
    'https://lab.anam.ai',
    'Create replacement key, copy himself, paste into Netlify Production/Deploy Previews/Branch deploys, never chat.',
    'MTI6_ANAM_API_KEY',
    'Exactly one anam.avatars catalog probe 200 dated = CONNECTION_TESTED; only then deactivate old key together.',
    'No session/credits spend; 429/402 hard stop, no retry.'),
  P(6, 'mapbox', 'Mapbox',
    'ACCOUNT_EXISTS: Google sign-in Dec 24; token NOT stored Dec 29, MTI6_MAPBOX_PUBLIC_TOKEN absent; stale access-token names not read by gateway.',
    'https://account.mapbox.com',
    'Consent Google sign-in; copy existing PUBLIC pk token himself into Netlify.',
    'MTI6_MAPBOX_PUBLIC_TOKEN',
    'One temporary no-store geocode probe with attribution = CONNECTION_TESTED; results never stored; pk class only, value never shown.',
    'Refuse sk/tk secret tokens; stop if only secret offered.'),
  P(7, 'assemblyai', 'AssemblyAI',
    'ACCOUNT_EXISTS: key created earlier, NOT stored; MTI6_ASSEMBLYAI_API_KEY had 0 values Dec 29.',
    'https://www.assemblyai.com',
    'Paste existing key himself into empty Netlify variable; no new account, no upgrade.',
    'MTI6_ASSEMBLYAI_API_KEY',
    'Presence/status by name ONLY — no transcription probe, that creates a job/spend.',
    'Stop on upgrade/card prompt; existing free key only.'),
];

export const API_KEYS_TAP_PREP2_COUNTS = {
  total: API_KEYS_TAP_PREP2.length,
  checkExistingFirst: API_KEYS_TAP_PREP2.filter(r =>
    r.checkExistingEvidence.startsWith('CHECK_EXISTING_FIRST')).length,
  accountExists: API_KEYS_TAP_PREP2.filter(r =>
    r.checkExistingEvidence.startsWith('ACCOUNT_EXISTS')).length,
  execution: 'DISABLED' as const,
};

export function apiKeysTapPrep2Problems(
  rows: KeyTapPrep[] = API_KEYS_TAP_PREP2): string[] {
  const out: string[] = [];
  if (rows.length !== 7) out.push(`rows:${rows.length}!=7`);
  const ids = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) out.push(`dup:${r.id}`);
    ids.add(r.id);
    if (!r.checkExistingEvidence) out.push(`evidence:${r.id}`);
    if (!/^https:\/\//.test(r.officialUrl)) out.push(`url:${r.id}`);
    if (!r.danielOneStep) out.push(`step:${r.id}`);
    if (!/^MTI6_[A-Z_]+$/.test(r.envName)) out.push(`env:${r.id}`);
    if (!r.proofProbe || !r.stopRule) out.push(`proof/stop:${r.id}`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA')
      out.push(`fallback:${r.id}`);
    if (r.canExecute !== false) out.push(`execute:${r.id}`);
  }
  return out;
}
export const apiKeysTapPrep2CanExecute = () => false;

/* MTI6 API keys + wallets TOGETHER queue — Daniel Dec 31, 2026:
 * "do api keys and wallets with me". Prep only: NO signup, NO key
 * creation, NO wallet creation/install, NO signing in this file.
 * Every row is one Daniel tap at a time, in order; Muse does the
 * step before (bring exact screen) and after (verify presence/proof).
 * Secret VALUES never appear here, in chat, or in the repo — env
 * NAMES only; values go provider dashboard -> Netlify secret, or
 * Secure Vault for logins, by Daniel's own paste.
 * Builds on src/free-signup-queue.ts (Dec 16) and
 * docs/WHAT-WE-NEED-TO-GET-2026-12-30.md — this is the together
 * sequence, not a duplicate catalogue. Execution DISABLED. */

export type TogetherState =
  | 'SCREEN_UP_DANIEL_TAP'      // exact screen ready, Daniel taps next
  | 'ACCOUNT_EXISTS_TAP_OWED'   // verified existing account, step owed
  | 'CHECK_EXISTING_FIRST'      // unsure — check all Gmails before signup
  | 'DECISION_PENDING'          // Daniel ruling before any step
  | 'NOT_STARTED_TOGETHER';     // queued, done together when reached

export interface TogetherItem {
  order: number;
  id: string;
  provider: string;
  kind: 'brain' | 'cloud' | 'api-key' | 'wallet';
  state: TogetherState;
  accountRecord: string;   // what records show; check-first where unsure
  danielTap: string;       // the ONE exact step only Daniel does
  claudeStep: string;      // Muse before/after, no secrets handled
  envName: string | null;  // Netlify secret NAME only, never a value
  proofStep: string;       // how completion is verified, honestly
  stopRule: string;        // when to stop and report, never push past
  execution: 'DISABLED';
}

const I = (order: number, id: string, provider: string,
  kind: TogetherItem['kind'], state: TogetherState,
  accountRecord: string, danielTap: string, claudeStep: string,
  envName: string | null, proofStep: string,
  stopRule: string): TogetherItem =>
  ({ order, id, provider, kind, state, accountRecord, danielTap,
     claudeStep, envName, proofStep, stopRule, execution: 'DISABLED' });

export const KEYS_WALLETS_TOGETHER_QUEUE: TogetherItem[] = [
  I(1, 'nvidia-direct', 'NVIDIA direct (build.nvidia.com)', 'brain',
    'SCREEN_UP_DANIEL_TAP',
    'No direct NVIDIA account/key on record; NVIDIA model only via OpenRouter. Signup dialog up Dec 31, email jaybeee709@gmail.com filled, green Next enabled.',
    'Tap green Next himself (accepts NVIDIA Developer Program + Technology Access Terms), then password/phone-code steps one at a time as screens appear; copy generated key himself into Netlify.',
    'Bring exact screen, guide one field at a time, never click Next/accept terms, never enter password/phone code from chat, never see/copy key value.',
    'MTI6_NVIDIA_API_KEY',
    'Presence/status check in Netlify (name only) + one dated catalog/models probe; promote CONNECTION_TESTED only, routing authorization separate.',
    'Stop on card/paid plan/DOB demand; phone SMS is Daniel step only.'),
  I(2, 'oracle-mti6', 'Oracle Cloud Mti6', 'cloud',
    'ACCOUNT_EXISTS_TAP_OWED',
    'Account Mti6 fully provisioned Dec 30 5:30 PM EST, username jaybeee709@gmail.com, region us-ashburn-1 recorded; sign-in + Secure Verification MFA unfinished, no VM verified.',
    'Enter password himself on mti6/Default sign-in, complete Secure Verification (Mobile App QR or FIDO Setup), hand back.',
    'Bring sign-in screen with account mti6 + username filled; after MFA verify console tenancy/region/free-tier/VM presence in non-sensitive terms.',
    null,
    'Console visible: tenancy Mti6, home region, free-trial/free-tier state, VM list (claim none until seen).',
    'No VM creation, upgrade, or card substitution without Daniel explicit go-ahead + exact terms; A1 plan at/below 2 OCPU/12 GB.'),
  I(3, 'sambanova', 'SambaNova', 'brain',
    'CHECK_EXISTING_FIRST',
    'No SambaNova account on record Dec 30 research; best next free brain, standing free, no card, recorded 20 RPM / 20 req/day / 200K tokens/day per model (verify on screen).',
    'Approve signup after check; enter password/verify email himself; copy key himself into Netlify.',
    'Check all connected Gmails + vault for existing account first, no duplicate; bring signup screen, guide one step at a time.',
    'MTI6_SAMBANOVA_API_KEY',
    'Presence check + one dated models/catalog probe; CONNECTION_TESTED only; STAR routing needs separate authorization.',
    'Stop if card demanded or terms differ from free record; report exact screen.'),
  I(4, 'anam-replacement', 'Anam', 'api-key',
    'ACCOUNT_EXISTS_TAP_OWED',
    'Account exists (Google sign-in Dec 26); stored key AUTH_REJECTED Dec 27 probe; replacement key form prepared labelled MTI6 replacement, not created; old key still active.',
    'Create replacement key, copy it himself, paste into Netlify MTI6_ANAM_API_KEY (Production/Deploy Previews/Branch deploys), never chat.',
    'Bring Anam keys screen + Netlify env screen one field at a time; after paste, presence check + exactly one anam.avatars catalog probe.',
    'MTI6_ANAM_API_KEY',
    'One catalog probe HTTP 200 dated = CONNECTION_TESTED; only then deactivate old key together.',
    'No session/credits spend; 429/402 hard stop, no retry.'),
  I(5, 'mapbox-pk', 'Mapbox', 'api-key',
    'ACCOUNT_EXISTS_TAP_OWED',
    'Account exists via Google (Dec 24); token NOT stored, MTI6_MAPBOX_PUBLIC_TOKEN absent Dec 29; stale access-token names exist in env list, gateway does not read them.',
    'Consent to Google sign-in; copy existing PUBLIC pk token himself into Netlify MTI6_MAPBOX_PUBLIC_TOKEN.',
    'Bring Mapbox tokens screen; refuse sk/tk secret tokens; after paste one temporary no-store geocode probe with attribution, results never stored.',
    'MTI6_MAPBOX_PUBLIC_TOKEN',
    'One dated geocode probe 200 = CONNECTION_TESTED; token type pk confirmed by prefix class only, value never shown.',
    'Stop if only secret token offered; never place sk/tk anywhere.'),
  I(6, 'assemblyai-paste', 'AssemblyAI', 'api-key',
    'ACCOUNT_EXISTS_TAP_OWED',
    'Account exists, key created earlier, NOT stored: MTI6_ASSEMBLYAI_API_KEY had 0 values Dec 29.',
    'Paste existing key himself into the empty Netlify variable; no new account, no upgrade.',
    'Bring Netlify env screen to exact empty field; after save, presence/status check only.',
    'MTI6_ASSEMBLYAI_API_KEY',
    'Presence true by name only. NO transcription probe — that creates a job/spend.',
    'Stop on upgrade/card prompt; existing free key only.'),
  I(7, 'tomtom', 'TomTom', 'api-key',
    'CHECK_EXISTING_FIRST',
    'No TomTom account on connected records Dec 29; traffic leg wired NOT_CONFIGURED. Recheck newer connected Gmails before signup.',
    'Approve free signup; password/email-verify himself; copy key himself into Netlify.',
    'Check existing first; bring signup screen; email-only-or-skip, guide one step at a time.',
    'MTI6_TOMTOM_API_KEY',
    'Presence check + one dated traffic-flow probe; CONNECTION_TESTED only.',
    'Stop on card/phone/ID/not-free terms; report exact screen.'),
  I(8, 'relay-checkbox', 'Relay', 'api-key',
    'ACCOUNT_EXISTS_TAP_OWED',
    'Account exists via Google (Dec 24 relay.link); vault password rejected earlier, do not retry it; no key stored, BLOCKED_HUMAN_CHECKBOX, quote-only leg.',
    'Tap human checkbox himself if presented; Google sign-in only; copy key himself into Netlify if issued.',
    'Bring Relay screen; quote-shape proof only, steps/signing data dropped, never a swap.',
    'MTI6_RELAY_API_KEY',
    'Presence check + one quote-shape probe; observation only, execution DISABLED.',
    'No password signup/duplicate account; no signing ever.'),
  I(9, 'flyitalyadsb', 'FlyItalyADSB', 'api-key',
    'CHECK_EXISTING_FIRST',
    'Relayed Dec 31 sweep find: email-only free key. Not verified here, no account on record — check Gmails first, verify free terms on official screen.',
    'Approve signup after check; email-verify himself; copy key himself into Netlify.',
    'Verify official site/terms first (relayed find, not proof); bring exact screen, one step at a time.',
    'MTI6_FLYITALYADSB_API_KEY',
    'Presence check + one dated aircraft-data probe; CONNECTION_TESTED only; ADS-B fallback leg, never sole source.',
    'Stop on card/phone/paid terms or unofficial lookalike site.'),
  I(10, 'together-ai-decision', 'Together AI', 'brain',
    'DECISION_PENDING',
    'No account found Dec 30 across connected Gmails; NOT free: no free credits, $15 minimum before API key (official billing docs Dec 30).',
    'Decide only: park free-first, or keep in line and decide on $15 later. No tap until decided.',
    'Present decision plainly; no signup, no card, no spend before Daniel explicit decision.',
    'MTI6_TOGETHER_API_KEY',
    'Nothing to prove until decision; env name reserved in queue only, not created.',
    'Hard stop: $15 spend needs explicit Daniel yes naming the amount.'),
  I(11, 'wallet-rabby-evm', 'Rabby wallet (EVM operations)', 'wallet',
    'NOT_STARTED_TOGETHER',
    'No wallet chosen/connected on record; research Dec 30: Rabby free, 0.25% swap fee recorded. One EVM wallet for Ethereum/Base/Arbitrum/Optimism/Polygon/Avalanche/BNB.',
    'Daniel installs Rabby himself, creates wallet himself, writes recovery phrase offline himself — never in chat/app/photo; shares PUBLIC watch address only.',
    'Guide install screens one tap at a time; record public address as watch-only; bots MONITOR/ANALYZE/RECOMMEND/PREPARE, Daniel approves + signs in his wallet.',
    null,
    'Public address recorded + read-only balance/positions view labelled with source/date; zero signing capability in MTI6.',
    'Bots never get private key/recovery phrase, never sign/broadcast/approve/move money; EXECUTE rung not enabled.'),
  I(12, 'wallet-phantom-solana', 'Phantom wallet (Solana)', 'wallet',
    'NOT_STARTED_TOGETHER',
    'No Solana wallet on record; research Dec 30: Phantom free, 0.85% select swaps recorded.',
    'Daniel installs Phantom himself, creates wallet himself, recovery phrase offline himself; shares PUBLIC watch address only.',
    'Guide one tap at a time; watch-only record; prepare-only ladder same as Rabby.',
    null,
    'Public address recorded + read-only view labelled source/date; no signing in MTI6.',
    'Same hard boundary: no keys/phrases to bots, Daniel signs, EXECUTE not enabled.'),
];

export const KEYS_WALLETS_TOGETHER_COUNTS = {
  total: KEYS_WALLETS_TOGETHER_QUEUE.length,
  screenUp: KEYS_WALLETS_TOGETHER_QUEUE.filter(i => i.state === 'SCREEN_UP_DANIEL_TAP').length,
  accountExists: KEYS_WALLETS_TOGETHER_QUEUE.filter(i => i.state === 'ACCOUNT_EXISTS_TAP_OWED').length,
  checkFirst: KEYS_WALLETS_TOGETHER_QUEUE.filter(i => i.state === 'CHECK_EXISTING_FIRST').length,
  decisionPending: KEYS_WALLETS_TOGETHER_QUEUE.filter(i => i.state === 'DECISION_PENDING').length,
  wallets: KEYS_WALLETS_TOGETHER_QUEUE.filter(i => i.kind === 'wallet').length,
  execution: 'DISABLED' as const,
};

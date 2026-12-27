/* Keys queue — Lane D (Dec 27, 2026; refreshed at live
 * development 9cccf45 in Get3 Lane D, queue unchanged;
 * originally f817772, superseding the 07cd126 queue).
 * Refresh record + save checklist:
 * docs/KEYS-QUEUE-SAVE-GET3-2026-12-27.md.
 * Preparation only for the parent/browser lane: this module
 * creates no account, reads no key value, spends no credit,
 * and opens no browser. Env NAMES only, never values.
 * One secure card in front of Daniel at a time, in queue
 * order; a card is retired (done, skipped, or blocked)
 * before the next is shown. Entries with showCard=false are
 * named so nothing is hidden, but no card is ever shown for
 * them until their named gate changes. Email-only-or-skip:
 * any step demanding a card, payment, phone, or ID beyond
 * the named Daniel tap stops that entry and moves to the
 * next; phone/ID steps are Daniel-only and are skipped
 * unless he directs them. KEY_STORED is not connected:
 * after any placement, confirm presence boolean by name,
 * then exactly one dated read probe; only a measured answer
 * promotes a leg, and only to CONNECTION_TESTED that date.
 * 429/402 = hard stop, never auto-retry, never auto-upgrade.
 * Presence below: Deploy Preview gateway.status read-only
 * POST 2026-12-27T14:39:28Z, booleans only (92 providers,
 * 81 present, 11 absent: relay, finnhubWsRelay, serpapi,
 * arrowspace, coinbase, assemblyai, mapbox, nvidia, nyt,
 * ridb, tomtom). Presence is never validity or connection:
 * Anam is present=true yet AUTH_REJECTED on the dated
 * 2026-12-27 catalog probe. Execution DISABLED, main
 * FROZEN, PR #1 HOLD, production untouched. */

export type KeysQueueGate =
  | 'EXISTING_ACCOUNT_RECOPY' | 'PLACE_EXISTING_TOKEN'
  | 'PASTE_EXISTING_KEY' | 'EMAIL_ONLY_OR_SKIP'
  | 'DANIEL_TAP_ONLY' | 'DO_NOT_RETRY'
  | 'NO_CARD_CODE_OR_RULING_FIRST' | 'SKIP_NOT_FREE';

export interface KeysQueueEntry {
  order: number;
  id: string;
  provider: string;
  state: 'AUTH_REJECTED' | 'NOT_CONFIGURED' | 'NOT_CONNECTED'
    | 'BLOCKED_HUMAN_CHECKBOX' | 'BLOCKED_PHONE'
    | 'CLOSED_DO_NOT_RETRY' | 'REQUEST_ACCESS'
    | 'UNVERIFIED_EXISTENCE' | 'VALIDITY_UNVERIFIED'
    | 'SKIP_NOT_FREE' | 'PRODUCTION_GATED';
  /** Canonical env NAME only, never a value; null = no env. */
  envName: string | null;
  /** All env NAMEs the code reads for this leg, canonical
   *  first (aliases/config after); [] = no key/env leg. */
  envNames: string[];
  /** gateway.status providersConfigured key, if any. */
  gatewayKey: string | null;
  /** Presence boolean measured 2026-12-27; null = no
   *  gateway provider to measure. Never a value. */
  presence: boolean | null;
  presenceMeasuredAt: string | null;
  /** Free terms as recorded in code/docs; UNKNOWN is named,
   *  never invented. Verify on the provider page at signup. */
  freeTerms: string;
  fallback: string;
  action: string;
  gate: KeysQueueGate;
  /** Exactly one card at a time; false = never show a card. */
  showCard: boolean;
  stopConditions: string[];
  nextAfterPlacement: string;
  keyValueRecorded: false;
  execution: 'DISABLED';
}

const STOP_COMMON = [
  'card or payment demanded',
  'phone number or ID demanded beyond the named Daniel tap',
  'key value would have to pass through chat, email, or code',
  '429 or 402 answer (hard stop, no auto-retry or upgrade)',
];
const AFTER = 'Confirm presence boolean by env name in '
  + 'gateway.status, then exactly one dated read probe; '
  + 'KEY_STORED alone is never connected or LIVE.';
const AT = '2026-12-27T14:39:28Z';

type Row = Omit<KeysQueueEntry, 'order' | 'keyValueRecorded'
  | 'execution' | 'presenceMeasuredAt'>;
const E = (order: number, r: Row): KeysQueueEntry => ({
  ...r, order, keyValueRecorded: false, execution: 'DISABLED',
  presenceMeasuredAt: r.presence === null ? null : AT,
});

export const KEYS_QUEUE_NEXT_D: KeysQueueEntry[] = [
  E(1, { id: 'anam', provider: 'Anam', state: 'AUTH_REJECTED',
    envName: 'MTI6_ANAM_API_KEY', envNames: ['MTI6_ANAM_API_KEY'],
    gatewayKey: 'anam', presence: true,
    freeTerms: 'Existing account; small free minutes on record, '
      + 'metered after — catalog probe spends no session/credits.',
    fallback: 'Simli/Tavus catalog, then local avatar.',
    action: 'Re-copy the key dashboard-to-Netlify by name only '
      + '(MTI6_ANAM_API_KEY); presence measures true but the '
      + 'stored value was refused by the dated 2026-12-27 '
      + 'anam.avatars catalog probe (AUTH_REJECTED).',
    gate: 'EXISTING_ACCOUNT_RECOPY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'dashboard asks to create a session or spend credits'],
    nextAfterPlacement: 'One anam.avatars catalog probe only; '
      + 'no session, no credits. ' + AFTER }),
  E(2, { id: 'mapbox', provider: 'Mapbox', state: 'NOT_CONFIGURED',
    envName: 'MTI6_MAPBOX_PUBLIC_TOKEN',
    envNames: ['MTI6_MAPBOX_PUBLIC_TOKEN'],
    gatewayKey: 'mapbox', presence: false,
    freeTerms: 'Existing account public pk token on record '
      + '(2026-12-24 stored claim superseded by presence '
      + 'false); temporary geocoding only, permanent charges.',
    fallback: 'Geoapify, then OSM Nominatim, then NO_DATA.',
    action: 'Place a public pk token as MTI6_MAPBOX_PUBLIC_TOKEN '
      + 'in Netlify; measured presence false 2026-12-27 '
      + '(503 NOT_CONFIGURED on the dated probe).',
    gate: 'PLACE_EXISTING_TOKEN', showCard: true,
    stopConditions: [...STOP_COMMON,
      'only an sk/tk secret token is offered (refused in code)',
      'permanent geocoding or stored results proposed'],
    nextAfterPlacement: 'One temporary/no-store geocode probe '
      + 'with attribution; results never stored. ' + AFTER }),
  E(3, { id: 'assemblyai', provider: 'AssemblyAI',
    state: 'NOT_CONNECTED', envName: 'MTI6_ASSEMBLYAI_API_KEY',
    envNames: ['MTI6_ASSEMBLYAI_API_KEY'],
    gatewayKey: 'assemblyai', presence: false,
    freeTerms: 'Existing account/key on record; quota terms '
      + 'UNKNOWN in code — verify in dashboard, never upgrade.',
    fallback: 'NO_DATA transcription; no local claim.',
    action: 'Paste the existing key into the empty Netlify '
      + 'variable MTI6_ASSEMBLYAI_API_KEY (magic-link tap '
      + 'first if the dashboard asks); no new account.',
    gate: 'PASTE_EXISTING_KEY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'paste would require uploading audio or spending quota'],
    nextAfterPlacement: 'Status/presence only; transcription '
      + 'is an upstream upload job, never a probe. ' + AFTER }),
  E(4, { id: 'tomtom', provider: 'TomTom Traffic',
    state: 'NOT_CONFIGURED', envName: 'MTI6_TOMTOM_API_KEY',
    envNames: ['MTI6_TOMTOM_API_KEY'],
    gatewayKey: 'tomtom', presence: false,
    freeTerms: 'Free signup directed by Daniel 2026-12-27; '
      + 'exact free quota UNKNOWN in code — verify on the '
      + 'signup page, email-only-or-skip.',
    fallback: 'OSRM routing without traffic, then NO_DATA; '
      + 'no traffic claim until measured.',
    action: 'Free signup, then place the key as '
      + 'MTI6_TOMTOM_API_KEY in Netlify; the tomtom.flow leg '
      + 'is wired and answers NOT_CONFIGURED until then. '
      + 'Email-only-or-skip.',
    gate: 'EMAIL_ONLY_OR_SKIP', showCard: true,
    stopConditions: [...STOP_COMMON,
      'signup is not free or not email-only (skip entry)'],
    nextAfterPlacement: 'One dated tomtom.flow probe. ' + AFTER }),
  E(5, { id: 'relay', provider: 'Relay',
    state: 'BLOCKED_HUMAN_CHECKBOX', envName: 'MTI6_RELAY_API_KEY',
    envNames: ['MTI6_RELAY_API_KEY'],
    gatewayKey: 'relay', presence: false,
    freeTerms: 'Public quote API keyless on record, but the '
      + 'gateway handler answers NOT_CONFIGURED without the '
      + 'optional app key; fees only if executed (DISABLED).',
    fallback: 'LI.FI quote leg, then NO_DATA; quote only.',
    action: 'Daniel completes the human checkbox on the Relay '
      + 'signup, then the app key is placed as '
      + 'MTI6_RELAY_API_KEY; quote observation only.',
    gate: 'DANIEL_TAP_ONLY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'checkbox cannot be completed by Daniel (skip entry)',
      'any recipient, refund, signing, or swap step appears'],
    nextAfterPlacement: 'Quote-shape observation only; steps '
      + 'dropped server-side. ' + AFTER }),
  E(6, { id: 'nvidia', provider: 'NVIDIA', state: 'BLOCKED_PHONE',
    envName: 'MTI6_NVIDIA_API_KEY', envNames: ['MTI6_NVIDIA_API_KEY'],
    gatewayKey: 'nvidia', presence: false,
    freeTerms: 'Prototype chat leg; key free to generate on '
      + 'record but cloud use can burn paid credits — no '
      + 'session/inference beyond one tiny probe.',
    fallback: 'Groq stays STAR primary; local STAR fallback.',
    action: 'Phone verification blocks the key for '
      + 'MTI6_NVIDIA_API_KEY; email-only-or-skip means skip '
      + 'unless Daniel directs the phone step himself.',
    gate: 'DANIEL_TAP_ONLY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'Daniel does not direct the phone step (skip entry)'],
    nextAfterPlacement: 'One tiny catalog/chat probe, no '
      + 'sensitive data; tested is not STAR routing. ' + AFTER }),
  E(7, { id: 'serpapi', provider: 'SerpApi', state: 'BLOCKED_PHONE',
    envName: 'MTI6_SERPAPI_API_KEY',
    envNames: ['MTI6_SERPAPI_API_KEY', 'MTI6_SERPAPI_KEY'],
    gatewayKey: 'serpapi', presence: false,
    freeTerms: 'Free 250 searches/month on record; signed in, '
      + 'phone verification blocks the key; guard budget 0 '
      + '(parked) until Daniel rules to unpark.',
    fallback: 'NO_DATA search results; other news/search legs.',
    action: 'Phone verification blocks the key for '
      + 'MTI6_SERPAPI_API_KEY (alias MTI6_SERPAPI_KEY); '
      + 'email-only-or-skip means skip unless Daniel directs '
      + 'the phone step himself. Free quota hard-stops.',
    gate: 'DANIEL_TAP_ONLY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'Daniel does not direct the phone step (skip entry)',
      'guard budget still parked at 0 (no probe spend)'],
    nextAfterPlacement: 'One dated serpapi.search probe at '
      + 'smallest size, only after budget unpark ruling. '
      + AFTER }),
  E(8, { id: 'ridb', provider: 'RIDB', state: 'BLOCKED_PHONE',
    envName: 'MTI6_RIDB_API_KEY', envNames: ['MTI6_RIDB_API_KEY'],
    gatewayKey: 'ridb', presence: false,
    freeTerms: 'Free key on record (recreation.gov); signup '
      + 'requires a phone number, so no key exists.',
    fallback: 'NPS parks leg, then NO_DATA facilities.',
    action: 'Signup requires a phone number, so no key exists '
      + 'for MTI6_RIDB_API_KEY; email-only-or-skip means skip '
      + 'unless Daniel directs the phone step himself.',
    gate: 'DANIEL_TAP_ONLY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'Daniel does not direct the phone step (skip entry)'],
    nextAfterPlacement: 'One dated ridb.facilities probe at '
      + 'smallest size. ' + AFTER }),
  E(9, { id: 'finnhub-ws-relay', provider: 'Finnhub WS relay',
    state: 'NOT_CONFIGURED', envName: 'MTI6_WS_RELAY_TOKEN',
    envNames: ['MTI6_WS_RELAY_TOKEN', 'MTI6_WS_RELAY_URL'],
    gatewayKey: 'finnhubWsRelay', presence: false,
    freeTerms: 'Relay service in services/ws-relay, not '
      + 'deployed; Railway trial no-card on record '
      + '(2026-12-19) — verify current terms, stop on card.',
    fallback: 'finnhub.quote REST leg, DELAYED-labelled.',
    action: 'Daniel taps the Railway GitHub-connect approval, '
      + 'deploy services/ws-relay, then place MTI6_WS_RELAY_URL '
      + 'and MTI6_WS_RELAY_TOKEN in Netlify by name only.',
    gate: 'DANIEL_TAP_ONLY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'host demands card/payment or a paid plan (skip entry)',
      'deploy would expose the Finnhub key client-side'],
    nextAfterPlacement: 'One dated finnhub.wsSnapshot '
      + 'measurement; no snapshot, no connected claim. '
      + AFTER }),
  E(10, { id: 'tailscale', provider: 'Tailscale',
    state: 'NOT_CONNECTED', envName: null, envNames: [],
    gatewayKey: null, presence: null,
    freeTerms: 'Personal free plan on record; site was '
      + 'unreachable Dec 17/24; no gateway action or env leg.',
    fallback: 'Public legs only; no private device reach.',
    action: 'Daniel joins his own devices on the free plan '
      + 'with his approval tap; never a silent join, no key '
      + 'is placed in Netlify for this entry.',
    gate: 'DANIEL_TAP_ONLY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'join would need a paid plan or another person device'],
    nextAfterPlacement: 'Measure tailnet reach dated before '
      + 'any connected claim; presence N/A (no env leg).' }),
  /* --- named, no card: code/ruling/approval first --- */
  E(11, { id: 'coinbase', provider: 'Coinbase CDP view-only',
    state: 'NOT_CONFIGURED',
    envName: 'MTI6_COINBASE_CDP_API_KEY_NAME',
    envNames: ['MTI6_COINBASE_CDP_API_KEY_NAME',
      'COINBASE_CDP_API_KEY_NAME',
      'MTI6_COINBASE_CDP_API_PRIVATE_KEY',
      'COINBASE_CDP_API_PRIVATE_KEY',
      'MTI6_COINBASE_PORTFOLIO_UUID', 'COINBASE_PORTFOLIO_UUID',
      'MTI6_COINBASE_VIEW_ONLY', 'COINBASE_VIEW_ONLY'],
    gatewayKey: 'coinbase', presence: false,
    freeTerms: 'Not email-only: account existence UNVERIFIED, '
      + 'KYC/ID and phone are Daniel-only on Coinbase itself; '
      + 'view-only scope proof required by the handler.',
    fallback: 'Fail-closed NO_DATA balance (never $0.00); '
      + 'keyless Coinbase public prices already separate.',
    action: 'No card: dispatch passes no server-verified '
      + 'owner proof yet (zero upstream calls by design) and '
      + 'account existence is unverified. Code owner-session '
      + 'wiring + Daniel ruling first, then view-only key by '
      + 'env NAME; never trading, never a seed/private wallet '
      + 'key (CDP API private key name only, Netlify secret).',
    gate: 'NO_CARD_CODE_OR_RULING_FIRST', showCard: false,
    stopConditions: [...STOP_COMMON,
      'any ID/KYC/phone step not directed by Daniel',
      'key scope is not view-only, or trading is proposed'],
    nextAfterPlacement: 'Dated coinbase.viewOnly read probe '
      + 'only after owner-proof wiring. ' + AFTER }),
  E(12, { id: 'arrowspace', provider: 'ArrowSpace search',
    state: 'NOT_CONFIGURED', envName: null, envNames: [],
    gatewayKey: 'arrowspace', presence: false,
    freeTerms: 'No account, no key, no external call: offline '
      + 'index artifact (lambda-tau) not loaded server-side.',
    fallback: 'Existing-search fallback, then NO_DATA.',
    action: 'No card: build/load the index artifact '
      + 'server-side (dispatcher passes empty config today); '
      + 'this is a code/artifact step, not a key placement.',
    gate: 'NO_CARD_CODE_OR_RULING_FIRST', showCard: false,
    stopConditions: ['artifact would ship in the client bundle',
      'index built from private data without a ruling'],
    nextAfterPlacement: 'Dated arrowspace.search fixture test; '
      + 'presence boolean then measures artifact config.' }),
  E(13, { id: 'socket', provider: 'Socket (Bungee)',
    state: 'REQUEST_ACCESS', envName: 'MTI6_SOCKET_API_KEY',
    envNames: ['MTI6_SOCKET_API_KEY'],
    gatewayKey: null, presence: null,
    freeTerms: 'Public backend for testing without credentials '
      + 'on record; production key needs affiliate approval '
      + '(REQUEST_ACCESS). No handler/probe/env read in code, '
      + 'so the env NAME is proposed, not read.',
    fallback: 'LI.FI/Relay quote legs, observation only.',
    action: 'No card: affiliate approval first, then wire a '
      + 'quote-only handler + probe before any key placement.',
    gate: 'NO_CARD_CODE_OR_RULING_FIRST', showCard: false,
    stopConditions: [...STOP_COMMON,
      'approval demands volume, fees, or execution'],
    nextAfterPlacement: 'Handler + dated quote probe first; '
      + 'key by env NAME only after approval.' }),
  E(14, { id: 'uphold', provider: 'Uphold',
    state: 'UNVERIFIED_EXISTENCE', envName: null, envNames: [],
    gatewayKey: null, presence: null,
    freeTerms: 'UNKNOWN: no verified gateway action, signup '
      + 'entry, or account/key state on record; KYC/ID would '
      + 'be Daniel-only if an account is ever directed.',
    fallback: 'NO_DATA balance, never zero; other legs serve.',
    action: 'No card: establish whether an account exists '
      + '(Daniel confirms) before any handler, env NAME, or '
      + 'signup is designed. No transfers ever in this queue.',
    gate: 'NO_CARD_CODE_OR_RULING_FIRST', showCard: false,
    stopConditions: [...STOP_COMMON,
      'any ID/KYC/phone step not directed by Daniel'],
    nextAfterPlacement: 'Design view-only handler + dated '
      + 'probe only after existence is confirmed.' }),
  E(15, { id: 'locationiq', provider: 'LocationIQ (validity)',
    state: 'VALIDITY_UNVERIFIED', envName: 'MTI6_LOCATIONIQ_KEY',
    envNames: ['MTI6_LOCATIONIQ_KEY'],
    gatewayKey: 'locationiq', presence: true,
    freeTerms: 'Existing token name present in Netlify; an '
      + 'earlier token was revoked (2026-12-11 record) and '
      + 'current validity is UNVERIFIED — never reuse revoked.',
    fallback: 'Geoapify primary leg, then NO_DATA.',
    action: 'No card unless a dated geo.geocode probe naming '
      + 'the LocationIQ leg fails AUTH: then re-copy a fresh '
      + 'token dashboard-to-Netlify as MTI6_LOCATIONIQ_KEY.',
    gate: 'NO_CARD_CODE_OR_RULING_FIRST', showCard: false,
    stopConditions: [...STOP_COMMON,
      'only the revoked token is available (never reuse)'],
    nextAfterPlacement: 'Dated geo.geocode probe naming the '
      + 'answering leg. ' + AFTER }),
  E(16, { id: 'cesium-production', provider: 'Cesium ion (production)',
    state: 'PRODUCTION_GATED', envName: 'MTI6_CESIUM_ION_TOKEN',
    envNames: ['MTI6_CESIUM_ION_TOKEN'],
    gatewayKey: 'cesium', presence: true,
    freeTerms: 'Preview token stored 2026-12-24, URL-restricted '
      + 'to Deploy Preview only; production token '
      + 'NOT_CONFIGURED and gated by the main/production '
      + 'ruling — no card in this queue.',
    fallback: '2D World Map / OSM base; 3D NO_DATA unmeasured.',
    action: 'No card: production token/restriction only with '
      + 'Daniel specific production yes; preview presence '
      + 'true proves nothing about production or tiles.',
    gate: 'NO_CARD_CODE_OR_RULING_FIRST', showCard: false,
    stopConditions: [...STOP_COMMON,
      'any main/production change without Daniel specific yes'],
    nextAfterPlacement: 'Dated preview ULTRA tiles load test '
      + '(Daniel tap) first; production separately ruled.' }),
  E(17, { id: 'newsapi', provider: 'NewsAPI.org',
    state: 'SKIP_NOT_FREE', envName: null, envNames: [],
    gatewayKey: null, presence: null,
    freeTerms: 'Developer free 100/day but 24h delay, '
      + 'development/testing only — not usable free here.',
    fallback: 'Guardian/GNews/GDELT/RSS headline legs.',
    action: 'No card: do not sign up or wire on the free key '
      + 'unless Daniel rules otherwise.',
    gate: 'SKIP_NOT_FREE', showCard: false,
    stopConditions: ['always stopped unless Daniel rules '
      + 'otherwise with paid terms named'],
    nextAfterPlacement: 'None in this queue.' }),
  E(18, { id: 'dune', provider: 'Dune', state: 'SKIP_NOT_FREE',
    envName: null, envNames: [],
    gatewayKey: null, presence: null,
    freeTerms: 'Free is view-only, no API credits/execution; '
      + 'trial needs a card then charges — never start it.',
    fallback: 'On-chain RPC reads, then NO_DATA.',
    action: 'No card: do not start the card trial; paid only '
      + 'with Daniel specific yes naming exact terms.',
    gate: 'SKIP_NOT_FREE', showCard: false,
    stopConditions: ['always stopped: card trial, '
      + 'do-not-start'],
    nextAfterPlacement: 'None in this queue.' }),
  E(19, { id: 'nyt', provider: 'NYT',
    state: 'CLOSED_DO_NOT_RETRY', envName: 'MTI6_NYT_API_KEY',
    envNames: ['MTI6_NYT_API_KEY'],
    gatewayKey: 'nyt', presence: false,
    freeTerms: 'Developer registrations closed 2026-12-26, '
      + 'no account exists; no free key obtainable today.',
    fallback: 'Guardian/GNews headline legs, then NO_DATA.',
    action: 'Registrations are closed and no account exists; '
      + 'do not retry signup for MTI6_NYT_API_KEY. No card '
      + 'is ever shown for this entry.',
    gate: 'DO_NOT_RETRY', showCard: false,
    stopConditions: ['always stopped: closed registration, '
      + 'do-not-retry'],
    nextAfterPlacement: 'None; revisit only if NYT reopens '
      + 'registrations and Daniel directs it.' }),
];

/** Dated gateway.status presence census behind the queue:
 *  booleans only, no values, presence != connected. */
export const KEYS_QUEUE_PRESENCE_CENSUS = {
  measuredAt: AT,
  endpoint: 'deploy-preview-1 gateway.status (read-only POST)',
  providersTotal: 92,
  present: 81,
  absent: 11,
  absentKeys: ['relay', 'finnhubWsRelay', 'serpapi',
    'arrowspace', 'coinbase', 'assemblyai', 'mapbox',
    'nvidia', 'nyt', 'ridb', 'tomtom'],
  presentButRejected: ['anam'],
  execution: 'DISABLED' as const,
};

export function keysQueueCounts() {
  const byGate: Record<string, number> = {};
  for (const e of KEYS_QUEUE_NEXT_D)
    byGate[e.gate] = (byGate[e.gate] ?? 0) + 1;
  return {
    total: KEYS_QUEUE_NEXT_D.length,
    cardsToShow: KEYS_QUEUE_NEXT_D.filter((e) => e.showCard).length,
    noCard: KEYS_QUEUE_NEXT_D.filter((e) => !e.showCard).length,
    doNotRetry: KEYS_QUEUE_NEXT_D
      .filter((e) => e.gate === 'DO_NOT_RETRY').length,
    presenceFalse: KEYS_QUEUE_NEXT_D
      .filter((e) => e.presence === false).length,
    presenceTrue: KEYS_QUEUE_NEXT_D
      .filter((e) => e.presence === true).length,
    presenceUnmeasured: KEYS_QUEUE_NEXT_D
      .filter((e) => e.presence === null).length,
    byGate,
    execution: 'DISABLED' as const,
  };
}

export function keysQueueProblems(): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  KEYS_QUEUE_NEXT_D.forEach((e, i) => {
    if (e.order !== i + 1) out.push(`order broken: ${e.id}`);
    if (ids.has(e.id)) out.push(`duplicate: ${e.id}`);
    ids.add(e.id);
    for (const n of e.envNames)
      if (!/^[A-Z][A-Z0-9_]+$/.test(n))
        out.push(`env name shape: ${e.id} ${n}`);
    if (e.envName !== null && e.envNames[0] !== e.envName)
      out.push(`canonical env first: ${e.id}`);
    if (e.envName === null && e.envNames.length)
      out.push(`env names without canonical: ${e.id}`);
    if (!e.freeTerms || !e.fallback)
      out.push(`free terms/fallback missing: ${e.id}`);
    if (e.presence !== null && !e.presenceMeasuredAt)
      out.push(`presence undated: ${e.id}`);
    if (e.presence === null && e.gatewayKey !== null)
      out.push(`gateway key but presence unmeasured: ${e.id}`);
    if (e.keyValueRecorded !== false)
      out.push(`key value recorded: ${e.id}`);
    if (e.execution !== 'DISABLED')
      out.push(`execution not disabled: ${e.id}`);
    if ((e.gate === 'DO_NOT_RETRY' || e.gate === 'SKIP_NOT_FREE'
      || e.gate === 'NO_CARD_CODE_OR_RULING_FIRST') && e.showCard)
      out.push(`no-card gate shows a card: ${e.id}`);
    if (/deepseek/i.test(e.provider))
      out.push('excluded provider present');
  });
  const c = KEYS_QUEUE_PRESENCE_CENSUS;
  if (c.present + c.absent !== c.providersTotal)
    out.push('presence census does not sum');
  if (c.absentKeys.length !== c.absent)
    out.push('absent keys count mismatch');
  for (const k of c.absentKeys)
    if (!KEYS_QUEUE_NEXT_D.some((e) => e.gatewayKey === k
      && e.presence === false))
      out.push(`absent gateway key not queued: ${k}`);
  return out;
}

export function keysQueueCanExecute(): false { return false; }

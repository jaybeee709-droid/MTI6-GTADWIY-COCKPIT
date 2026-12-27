/* Keys queue — Lane D next (Dec 27, 2026, base 07cd126).
 * Preparation only for the parent/browser lane: this module
 * creates no account, reads no key value, spends no credit,
 * and opens no browser. Env NAMES only, never values.
 * One secure card in front of Daniel at a time, in queue
 * order; a card is retired (done, skipped, or blocked)
 * before the next is shown. Email-only-or-skip: any step
 * demanding a card, payment, or phone number beyond the
 * named Daniel tap stops that entry and moves to the next;
 * phone steps are Daniel-only and are skipped unless he
 * directs them. KEY_STORED is not connected: after any
 * placement, confirm presence boolean by name, then exactly
 * one dated read probe; only a measured answer promotes a
 * leg, and only to CONNECTION_TESTED for that date.
 * 429/402 = hard stop, never auto-retry, never auto-upgrade.
 * Execution DISABLED, main FROZEN, PR #1 HOLD. */

export type KeysQueueGate =
  | 'EXISTING_ACCOUNT_RECOPY' | 'PLACE_EXISTING_TOKEN'
  | 'PASTE_EXISTING_KEY' | 'EMAIL_ONLY_OR_SKIP'
  | 'DANIEL_TAP_ONLY' | 'DO_NOT_RETRY';

export interface KeysQueueEntry {
  order: number;
  id: string;
  provider: string;
  state: 'AUTH_REJECTED' | 'NOT_CONFIGURED' | 'NOT_CONNECTED'
    | 'BLOCKED_HUMAN_CHECKBOX' | 'BLOCKED_PHONE'
    | 'CLOSED_DO_NOT_RETRY';
  /** Env NAME only, never a value. */
  envName: string;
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
  'phone number demanded beyond the named Daniel tap',
  'key value would have to pass through chat, email, or code',
  '429 or 402 answer (hard stop, no auto-retry or upgrade)',
];
const AFTER = 'Confirm presence boolean by env name in '
  + 'gateway.status, then exactly one dated read probe; '
  + 'KEY_STORED alone is never connected or LIVE.';

export const KEYS_QUEUE_NEXT_D: KeysQueueEntry[] = [
  { order: 1, id: 'anam', provider: 'Anam',
    state: 'AUTH_REJECTED', envName: 'MTI6_ANAM_API_KEY',
    action: 'Re-copy the key dashboard-to-Netlify by name '
      + 'only (MTI6_ANAM_API_KEY); the stored value was '
      + 'refused by the dated 2026-12-27 catalog probe.',
    gate: 'EXISTING_ACCOUNT_RECOPY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'dashboard asks to create a session or spend credits'],
    nextAfterPlacement: 'One anam.avatars catalog probe '
      + 'only; no session, no credits. ' + AFTER,
    keyValueRecorded: false, execution: 'DISABLED' },
  { order: 2, id: 'mapbox', provider: 'Mapbox',
    state: 'NOT_CONFIGURED', envName: 'MTI6_MAPBOX_PUBLIC_TOKEN',
    action: 'Place a public pk token as '
      + 'MTI6_MAPBOX_PUBLIC_TOKEN in Netlify; measured '
      + 'presence was false on 2026-12-27 (503 '
      + 'NOT_CONFIGURED), superseding the older stored '
      + 'record until presence measures true.',
    gate: 'PLACE_EXISTING_TOKEN', showCard: true,
    stopConditions: [...STOP_COMMON,
      'only an sk/tk secret token is offered (refused)',
      'permanent geocoding or stored results proposed'],
    nextAfterPlacement: 'One temporary/no-store geocode '
      + 'probe with attribution; results never stored. '
      + AFTER,
    keyValueRecorded: false, execution: 'DISABLED' },
  { order: 3, id: 'assemblyai', provider: 'AssemblyAI',
    state: 'NOT_CONNECTED', envName: 'MTI6_ASSEMBLYAI_API_KEY',
    action: 'Paste the existing key into the empty Netlify '
      + 'variable MTI6_ASSEMBLYAI_API_KEY (magic-link tap '
      + 'first if the dashboard asks); no new account.',
    gate: 'PASTE_EXISTING_KEY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'paste would require uploading audio or spending quota'],
    nextAfterPlacement: 'Status/presence only; '
      + 'transcription is an upload leg, never a probe. '
      + AFTER,
    keyValueRecorded: false, execution: 'DISABLED' },
  { order: 4, id: 'tomtom', provider: 'TomTom Traffic',
    state: 'NOT_CONFIGURED', envName: 'MTI6_TOMTOM_API_KEY',
    action: 'Free signup, then place the key as '
      + 'MTI6_TOMTOM_API_KEY in Netlify; the tomtom.flow '
      + 'leg is wired and answers NOT_CONFIGURED until then. '
      + 'Email-only-or-skip.',
    gate: 'EMAIL_ONLY_OR_SKIP', showCard: true,
    stopConditions: [...STOP_COMMON,
      'signup is not free or not email-only (skip entry)'],
    nextAfterPlacement: 'One dated tomtom.flow probe; '
      + 'OSRM routing carries meanwhile, no traffic claim '
      + 'until measured. ' + AFTER,
    keyValueRecorded: false, execution: 'DISABLED' },
  { order: 5, id: 'relay', provider: 'Relay',
    state: 'BLOCKED_HUMAN_CHECKBOX', envName: 'MTI6_RELAY_API_KEY',
    action: 'Daniel completes the human checkbox on the '
      + 'Relay signup, then the app key is placed as '
      + 'MTI6_RELAY_API_KEY; quote observation only, '
      + 'execution stays DISABLED.',
    gate: 'DANIEL_TAP_ONLY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'checkbox cannot be completed by Daniel (skip entry)',
      'any recipient, refund, signing, or swap step appears'],
    nextAfterPlacement: 'Quote-shape observation only; '
      + 'steps dropped server-side. ' + AFTER,
    keyValueRecorded: false, execution: 'DISABLED' },
  { order: 6, id: 'nvidia', provider: 'NVIDIA',
    state: 'BLOCKED_PHONE', envName: 'MTI6_NVIDIA_API_KEY',
    action: 'Phone verification blocks the key for '
      + 'MTI6_NVIDIA_API_KEY; email-only-or-skip means skip '
      + 'unless Daniel directs the phone step himself. '
      + 'Groq stays STAR primary meanwhile.',
    gate: 'DANIEL_TAP_ONLY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'Daniel does not direct the phone step (skip entry)'],
    nextAfterPlacement: 'One tiny catalog/chat probe, no '
      + 'sensitive data; tested is not STAR routing. '
      + AFTER,
    keyValueRecorded: false, execution: 'DISABLED' },
  { order: 7, id: 'serpapi', provider: 'SerpApi',
    state: 'BLOCKED_PHONE', envName: 'MTI6_SERPAPI_API_KEY',
    action: 'Phone verification blocks the key for '
      + 'MTI6_SERPAPI_API_KEY; email-only-or-skip means '
      + 'skip unless Daniel directs the phone step himself. '
      + 'Free quota hard-stops, never auto-upgrade.',
    gate: 'DANIEL_TAP_ONLY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'Daniel does not direct the phone step (skip entry)'],
    nextAfterPlacement: 'One dated serpapi.search probe '
      + 'at smallest size. ' + AFTER,
    keyValueRecorded: false, execution: 'DISABLED' },
  { order: 8, id: 'ridb', provider: 'RIDB',
    state: 'BLOCKED_PHONE', envName: 'MTI6_RIDB_API_KEY',
    action: 'Signup requires a phone number, so no key '
      + 'exists for MTI6_RIDB_API_KEY; email-only-or-skip '
      + 'means skip unless Daniel directs the phone step '
      + 'himself. NPS serves parks meanwhile.',
    gate: 'DANIEL_TAP_ONLY', showCard: true,
    stopConditions: [...STOP_COMMON,
      'Daniel does not direct the phone step (skip entry)'],
    nextAfterPlacement: 'One dated ridb.facilities probe '
      + 'at smallest size. ' + AFTER,
    keyValueRecorded: false, execution: 'DISABLED' },
  { order: 9, id: 'nyt', provider: 'NYT',
    state: 'CLOSED_DO_NOT_RETRY', envName: 'MTI6_NYT_API_KEY',
    action: 'Registrations are closed and no account '
      + 'exists; do not retry signup for MTI6_NYT_API_KEY. '
      + 'No card is ever shown for this entry.',
    gate: 'DO_NOT_RETRY', showCard: false,
    stopConditions: ['always stopped: closed registration, '
      + 'do-not-retry'],
    nextAfterPlacement: 'None; revisit only if NYT '
      + 'reopens registrations and Daniel directs it.',
    keyValueRecorded: false, execution: 'DISABLED' },
];

export function keysQueueCounts() {
  const byGate: Record<string, number> = {};
  for (const e of KEYS_QUEUE_NEXT_D)
    byGate[e.gate] = (byGate[e.gate] ?? 0) + 1;
  return {
    total: KEYS_QUEUE_NEXT_D.length,
    cardsToShow: KEYS_QUEUE_NEXT_D.filter((e) => e.showCard).length,
    doNotRetry: KEYS_QUEUE_NEXT_D
      .filter((e) => e.gate === 'DO_NOT_RETRY').length,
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
    if (!/^MTI6_[A-Z_]+$/.test(e.envName))
      out.push(`env name shape: ${e.id}`);
    if (e.keyValueRecorded !== false)
      out.push(`key value recorded: ${e.id}`);
    if (e.execution !== 'DISABLED')
      out.push(`execution not disabled: ${e.id}`);
    if (e.gate === 'DO_NOT_RETRY' && e.showCard)
      out.push(`do-not-retry shows a card: ${e.id}`);
    if (/deepseek/i.test(e.provider))
      out.push('excluded provider present');
  });
  return out;
}

export function keysQueueCanExecute(): false { return false; }

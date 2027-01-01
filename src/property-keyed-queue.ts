/* Property keyed/partner/global tap-queue prep (Bot 8/30,
 * Dec 30 2026). PREP ONLY: no signup was performed, no key was
 * created, fetched, copied or held, no screen was opened, and
 * nothing here is fetched. Rows are derived live from
 * src/property-platforms.ts (never re-typed): every FADED
 * KEYED/PARTNER platform plus every Global link-out platform.
 *
 * SECURE DESTINATION BEFORE SCREENS (standing rule): each item
 * names its secure destination FIRST, before any tap sequence
 * or screen step. A key, if one ever exists, goes owner Copy ->
 * secure vault box -> Netlify env name below, and nowhere else:
 * never chat, GitHub, code, IndexedDB or localStorage. Muse
 * never sees, copies or holds the value. Global link-outs need
 * no key, so their destination is explicitly none.
 *
 * Owner rules carried into every sequence: free only; a card
 * charge, ID demand or hard captcha = STOP and skip to next;
 * one tap at a time, voice/huge-button friendly; approval cards
 * are the owner's tap. Most keyed/partner property data is
 * commercial/contract-gated, so those items sit at
 * HOLD_OWNER_RULING and stay FADED inert (no fetch, paper,
 * alerts, bots or analysis) until the owner rules otherwise.
 * Execution DISABLED; listings stay NO_DATA in MTI6. */
import { PROPERTY_PLATFORMS_ALL, type PropertyPlatform } from './property-platforms';

export const PROPERTY_KEYED_QUEUE_CAN_EXECUTE = false as const;
export const PROPERTY_KEYED_QUEUE_SIGNUP_PERFORMED = false as const;
export const PROPERTY_KEYED_QUEUE_KEY_HELD = false as const;

export type PropertyQueueLane = 'KEYED' | 'PARTNER' | 'GLOBAL_LINK_OUT';
export type PropertyQueueGate =
  | 'READY_LINK_OUT_NO_KEY'   // global: owner tap opens official site, nothing to sign up for
  | 'HOLD_OWNER_RULING'       // keyed/partner: commercial/contract terms, owner must rule first
  | 'HOLD_REVIEW';            // sanctions/terms review before even naming a route (Divar)

export interface SecureDestination {
  namedBeforeScreens: true;
  kind: 'NETLIFY_ENV_VIA_SECURE_VAULT_BOX' | 'NO_KEY_NO_DESTINATION_NEEDED';
  envName: string | null; // Netlify secret NAME only; value never in code
  rule: string;
}

export interface PropertyQueueItem {
  /* Destination is declared before screens/taps on purpose:
   * key order is test-pinned so no screen step can precede it. */
  secureDestination: SecureDestination;
  id: string;
  name: string;
  lane: PropertyQueueLane;
  country: string;
  region: PropertyPlatform['region'];
  access: PropertyPlatform['access'];
  state: 'FADED' | 'CATALOG';
  gate: PropertyQueueGate;
  officialUrl: string;
  screensOpened: false;
  signupPerformed: false;
  keyHeld: false;
  stopConditions: string[];
  ownerTapSequence: string[];
  note: string;
}

const envFor = (p: PropertyPlatform): string =>
  `MTI6_PROPERTY_${p.id.replace(/-/g, '_').toUpperCase()}_KEY`;

const KEYED_STOPS = [
  'STOP if a price, card charge or paid plan is required (free only; skip to next)',
  'STOP if ID documents are demanded (skip for now, owner ruling owed)',
  'STOP on a hard captcha/human-check that will not clear (skip to next)',
  'STOP if terms forbid the intended in-app use or require scraping (never scrape)',
];

function tapSequence(p: PropertyPlatform, lane: PropertyQueueLane, envName: string | null): string[] {
  if (lane === 'GLOBAL_LINK_OUT') return [
    '0 destination check: no key, no signup, no destination needed for this item',
    `1 owner tap: open ${p.officialUrl} (official site only)`,
    '2 owner tap: pick the country, then type the town in that site\'s own search',
    'then Muse: nothing to wire or test; listings stay on the official site (NO_DATA in MTI6)',
  ];
  const route = lane === 'KEYED'
    ? 'confirm a genuinely free keyed tier exists on the official terms page'
    : 'confirm whether a free partner/contract route exists at all (most are commercial)';
  return [
    `0 destination named first: secure vault box -> Netlify ${envName} (name only; Muse never sees the value); no screen opens before this`,
    '1 owner tap: rule go / no-go on this item (HOLD until that tap; faded inert meanwhile)',
    `2 Muse preps the official screen only: ${p.officialUrl} — ${route}; any stop condition ends the item`,
    '3 owner tap: Register / apply on the official site (his email/password in the secure flow, never chat)',
    '4 owner tap: verify email if the site asks',
    '5 owner tap: create the key/credential in the provider dashboard (minimum permissions)',
    `6 owner tap: Copy, then paste into the secure vault box for ${envName} (shown-once keys: destination is already named, step 0)`,
    'then Muse: wire server-side only + dated TEST LIVE probe; label stays NOT_CONNECTED/FADED until it passes',
  ];
}

const laneOf = (p: PropertyPlatform): PropertyQueueLane =>
  p.country === 'Global' && p.access === 'LINK_OUT' ? 'GLOBAL_LINK_OUT'
    : p.access === 'PARTNER' ? 'PARTNER' : 'KEYED';

export const PROPERTY_KEYED_QUEUE: PropertyQueueItem[] = PROPERTY_PLATFORMS_ALL
  .filter((p) => p.state === 'FADED' || (p.country === 'Global' && p.access === 'LINK_OUT'))
  .map((p) => {
    const lane = laneOf(p);
    const envName = lane === 'GLOBAL_LINK_OUT' ? null : envFor(p);
    return {
      secureDestination: {
        namedBeforeScreens: true as const,
        kind: lane === 'GLOBAL_LINK_OUT'
          ? 'NO_KEY_NO_DESTINATION_NEEDED' as const
          : 'NETLIFY_ENV_VIA_SECURE_VAULT_BOX' as const,
        envName,
        rule: lane === 'GLOBAL_LINK_OUT'
          ? 'Link-out only: no account, no key, nothing to store'
          : 'Owner Copy -> secure vault box -> this Netlify env name only; never chat/GitHub/code/IndexedDB/localStorage; Muse never sees or holds the value',
      },
      id: p.id, name: p.name, lane, country: p.country, region: p.region,
      access: p.access, state: p.state as 'FADED' | 'CATALOG',
      gate: lane === 'GLOBAL_LINK_OUT' ? 'READY_LINK_OUT_NO_KEY' as const
        : p.id === 'divar' ? 'HOLD_REVIEW' as const : 'HOLD_OWNER_RULING' as const,
      officialUrl: p.officialUrl,
      screensOpened: false as const, signupPerformed: false as const, keyHeld: false as const,
      stopConditions: lane === 'GLOBAL_LINK_OUT'
        ? ['STOP if the site demands signup/payment to browse (browse-only link-out; skip)']
        : KEYED_STOPS,
      ownerTapSequence: tapSequence(p, lane, envName),
      note: lane === 'GLOBAL_LINK_OUT'
        ? 'Global portal, official link-out; town typed on the official site'
        : `${p.note}; faded inert until owner ruling + free route confirmed + dated probe`,
    };
  })
  .sort((a, b) => a.lane.localeCompare(b.lane) || a.name.localeCompare(b.name));

export const PROPERTY_KEYED_QUEUE_COUNTS = {
  total: PROPERTY_KEYED_QUEUE.length,
  keyed: PROPERTY_KEYED_QUEUE.filter((i) => i.lane === 'KEYED').length,
  partner: PROPERTY_KEYED_QUEUE.filter((i) => i.lane === 'PARTNER').length,
  globalLinkOut: PROPERTY_KEYED_QUEUE.filter((i) => i.lane === 'GLOBAL_LINK_OUT').length,
  readyNoKey: PROPERTY_KEYED_QUEUE.filter((i) => i.gate === 'READY_LINK_OUT_NO_KEY').length,
  holdOwnerRuling: PROPERTY_KEYED_QUEUE.filter((i) => i.gate === 'HOLD_OWNER_RULING').length,
  holdReview: PROPERTY_KEYED_QUEUE.filter((i) => i.gate === 'HOLD_REVIEW').length,
  wired: 0,
};

/* The one item the owner can act on without a ruling: global
 * link-outs only. Keyed/partner items never surface as "next"
 * until their gate is lifted by his tap. */
export const nextReadyPropertyTap = (): PropertyQueueItem | null =>
  PROPERTY_KEYED_QUEUE.find((i) => i.gate === 'READY_LINK_OUT_NO_KEY') ?? null;

export function validatePropertyKeyedQueue(): string[] {
  const e: string[] = [];
  const source = PROPERTY_PLATFORMS_ALL.filter(
    (p) => p.state === 'FADED' || (p.country === 'Global' && p.access === 'LINK_OUT'));
  if (PROPERTY_KEYED_QUEUE.length !== source.length) e.push('queue != faded+global source rows');
  const ids = new Set<string>(); const envs = new Set<string>();
  for (const i of PROPERTY_KEYED_QUEUE) {
    if (ids.has(i.id)) e.push(`dup id ${i.id}`); ids.add(i.id);
    if (!source.some((p) => p.id === i.id && p.officialUrl === i.officialUrl))
      e.push(`not derived from property-platforms: ${i.id}`);
    if (Object.keys(i)[0] !== 'secureDestination') e.push(`destination not first: ${i.id}`);
    if (!i.secureDestination.namedBeforeScreens) e.push(`destination unnamed: ${i.id}`);
    if (i.screensOpened || i.signupPerformed || i.keyHeld) e.push(`prep-only violated: ${i.id}`);
    if (!i.ownerTapSequence[0]?.startsWith('0 destination')) e.push(`sequence must start at destination: ${i.id}`);
    if (i.lane === 'GLOBAL_LINK_OUT') {
      if (i.secureDestination.envName !== null || i.state !== 'CATALOG' || i.gate !== 'READY_LINK_OUT_NO_KEY')
        e.push(`global link-out shape: ${i.id}`);
    } else {
      const env = i.secureDestination.envName;
      if (!env || !/^MTI6_PROPERTY_[A-Z0-9_]+_KEY$/.test(env)) e.push(`env shape: ${i.id}`);
      else { if (envs.has(env)) e.push(`dup env ${env}`); envs.add(env); }
      if (i.state !== 'FADED' || i.gate === 'READY_LINK_OUT_NO_KEY') e.push(`keyed/partner must stay faded+held: ${i.id}`);
      if (!i.ownerTapSequence.some((s) => s.includes(env ?? ''))) e.push(`destination not in sequence: ${i.id}`);
      if (!i.stopConditions.some((s) => s.includes('free only'))) e.push(`free-only stop missing: ${i.id}`);
    }
  }
  const c = PROPERTY_KEYED_QUEUE_COUNTS;
  if (c.keyed + c.partner + c.globalLinkOut !== c.total) e.push('lane counts do not sum');
  if (c.readyNoKey + c.holdOwnerRuling + c.holdReview !== c.total) e.push('gate counts do not sum');
  if (c.wired !== 0) e.push('wired must stay 0: no key held, nothing connected');
  return e;
}

/* Signups Handoff 2027-01-02 — Daniel: get all the connectors
 * and all so we can accomplish our goals, put all our sign ups
 * together and save it everywhere and what we doing so if we
 * run out of limits the next one can pick up till we come back.
 * Lawful only. This is the together handoff layer over the
 * existing keys + wallets queue — it duplicates no provider
 * row, signs up for nothing, creates no key or wallet, and
 * holds no credential value. Env NAMES only, never values.
 * Daniel does every password, card, phone, KYC and signing
 * step himself, one tap at a time. Execution DISABLED. */
import { KEYS_WALLETS_TOGETHER_QUEUE, KEYS_WALLETS_TOGETHER_COUNTS }
  from './api-keys-wallets-together-queue';
import { NO_DATA } from './live-movement-20261231';

export const SIGNUPS_HANDOFF_CAN_EXECUTE = false as const;
export const SIGNUPS_HANDOFF_DATE = '2027-01-02' as const;
export { NO_DATA };

export type HandoffOwner = 'DANIEL_TAP' | 'CHECK_FIRST' | 'DECISION' | 'TOGETHER';
export type SaveState = 'IN_REPO' | 'PREPARED_NOT_SENT' | 'OWED_AT_97';

export interface SignupHandoffRow {
  order: number; queueId: string; owner: HandoffOwner;
  pickup: string; proof: string;
  count: 'UNKNOWN'; fallback: typeof NO_DATA; canExecute: false;
}

/* One row per together-queue item, same order, refs only.
 * Provider detail, env name and stop rule live in the queue. */
export const SIGNUP_HANDOFF_ROWS: SignupHandoffRow[] = [
  { order: 1, queueId: 'nvidia-direct', owner: 'DANIEL_TAP',
    pickup: 'Reopen the NVIDIA signup screen, Daniel taps Next himself, one step at a time',
    proof: 'env presence by name plus one dated models probe, CONNECTION_TESTED only',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { order: 2, queueId: 'oracle-mti6', owner: 'DANIEL_TAP',
    pickup: 'Oracle Mti6 sign-in screen up, Daniel password and Secure Verification himself',
    proof: 'console tenancy, region and free state seen; no VM claimed until seen',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { order: 3, queueId: 'sambanova', owner: 'CHECK_FIRST',
    pickup: 'Check every connected Gmail and the vault for an existing account before any signup',
    proof: 'env presence by name plus one dated models probe, CONNECTION_TESTED only',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { order: 4, queueId: 'anam-replacement', owner: 'DANIEL_TAP',
    pickup: 'Anam replacement key screen plus Netlify env screen, Daniel copies and pastes himself',
    proof: 'exactly one dated catalog probe; old key retired only after it answers',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { order: 5, queueId: 'mapbox-pk', owner: 'DANIEL_TAP',
    pickup: 'Mapbox tokens screen, public token only, Daniel copies and pastes himself',
    proof: 'one dated temporary geocode probe with attribution, results never stored',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { order: 6, queueId: 'assemblyai-paste', owner: 'DANIEL_TAP',
    pickup: 'Netlify env screen at the exact empty field, Daniel pastes the existing key himself',
    proof: 'presence true by name only; no job-creating probe, no spend',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { order: 7, queueId: 'tomtom', owner: 'CHECK_FIRST',
    pickup: 'Check existing accounts first, then free signup screen one step at a time',
    proof: 'env presence by name plus one dated traffic probe, CONNECTION_TESTED only',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { order: 8, queueId: 'relay-checkbox', owner: 'DANIEL_TAP',
    pickup: 'Relay screen up, Daniel taps the human checkbox and signs in himself',
    proof: 'quote-shape observation only, signing data dropped, never a swap',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { order: 9, queueId: 'flyitalyadsb', owner: 'CHECK_FIRST',
    pickup: 'Verify the official site and free terms first, check existing accounts, then signup together',
    proof: 'env presence by name plus one dated aircraft probe, CONNECTION_TESTED only',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { order: 10, queueId: 'together-ai-decision', owner: 'DECISION',
    pickup: 'Daniel decides park free-first or keep in line; no signup and no spend before that decision',
    proof: 'nothing to prove until decided; a paid step needs his explicit yes naming the amount',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { order: 11, queueId: 'wallet-rabby-evm', owner: 'TOGETHER',
    pickup: 'Daniel installs and creates the wallet himself, recovery phrase offline himself, public watch address only',
    proof: 'public address recorded, read-only view labelled source and date, zero signing in MTI6',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { order: 12, queueId: 'wallet-phantom-solana', owner: 'TOGETHER',
    pickup: 'Daniel installs and creates the wallet himself, recovery phrase offline himself, public watch address only',
    proof: 'public address recorded, read-only view labelled source and date, zero signing in MTI6',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
];

export interface SaveLeg {
  id: string; where: string; carries: string; state: SaveState;
  fallback: typeof NO_DATA; canExecute: false;
}

/* Save everywhere so the next one picks up — honest states.
 * Repo pushes continue; Drive and email wait for 97% per
 * Daniel Dec 29, so those legs are prepared, not claimed sent. */
export const SIGNUP_SAVE_LEGS: SaveLeg[] = [
  { id: 'github-development', where: 'GitHub development branch, PR 1 hold, main untouched',
    carries: 'this handoff, the together queue, every landed lane with tests',
    state: 'IN_REPO', fallback: NO_DATA, canExecute: false },
  { id: 'drive-folder', where: 'Drive folder MTI6-GTADWIY-COCKPIT',
    carries: 'bundle, source, papers and manifest at the 97% save',
    state: 'OWED_AT_97', fallback: NO_DATA, canExecute: false },
  { id: 'gmail-handoff', where: 'Gmail handoff email',
    carries: 'markdown handoff plus manifest only, never bundle or zip attachments',
    state: 'OWED_AT_97', fallback: NO_DATA, canExecute: false },
  { id: 'local-memory', where: 'local memory notes and lane staging records',
    carries: 'heads, counts, queue states and pickup order, no credential values',
    state: 'IN_REPO', fallback: NO_DATA, canExecute: false },
];

export const SIGNUP_PICKUP_STEPS = [
  'Fetch development first and verify the head and that main is untouched',
  'Read the together queue in order and resume at the first unfinished row',
  'Check the repo and connected accounts before building or signing up, no duplicates',
  'Bring up the exact screen and guide Daniel one tap at a time',
  'Verify presence by env name and one dated probe before calling anything connected',
  'Push development only after tests, build and smoke, then update this handoff state',
] as const;

export const SIGNUP_HANDOFF_LAWS = [
  'Lawful only: official sources and permitted public collection, provenance on every record',
  'Unknown sources, Tor and torrent seeds are catalogued lawful only and never fetched',
  'Every connector goes through the Universal Connector, catalogued with hookup, cost, trap and fallback',
  'Never called connected before a key or a dated probe proves it; unmeasured stays UNKNOWN, never zero',
  'Check whether Daniel already has an account, including other emails, before registering anything',
  'Free first; a paid step needs Daniel tap on the exact price first, nothing auto-subscribes or purchases',
  'Daniel himself does password, card, phone, KYC, recovery phrase and signing steps',
  'Credential values never go in chat, files, logs or the repo; env names only, values to Netlify or the vault by his paste',
  'Bots never get private keys or recovery phrases, never sign and never move money; Daniel approves and signs',
  'One development branch only; never merge PR 1, touch main or production, or erase anything to clean up',
] as const;

export function validateSignupsHandoff(): string[] {
  const problems: string[] = [];
  const queueIds = KEYS_WALLETS_TOGETHER_QUEUE.map((i) => i.id);
  const rowIds = SIGNUP_HANDOFF_ROWS.map((r) => r.queueId);
  if (JSON.stringify(queueIds) !== JSON.stringify(rowIds))
    problems.push('handoff rows must mirror the together queue in order');
  for (const r of SIGNUP_HANDOFF_ROWS) {
    if (r.canExecute !== false) problems.push(`${r.queueId}: canExecute must be false`);
    if (r.fallback !== NO_DATA) problems.push(`${r.queueId}: fallback must be NO_DATA`);
    if (!r.pickup || !r.proof) problems.push(`${r.queueId}: pickup and proof required`);
  }
  for (const leg of SIGNUP_SAVE_LEGS)
    if (leg.canExecute !== false) problems.push(`${leg.id}: canExecute must be false`);
  return problems;
}

export const SIGNUPS_HANDOFF_COUNTS = {
  queueTotal: KEYS_WALLETS_TOGETHER_COUNTS.total,
  rows: SIGNUP_HANDOFF_ROWS.length,
  danielTap: SIGNUP_HANDOFF_ROWS.filter((r) => r.owner === 'DANIEL_TAP').length,
  checkFirst: SIGNUP_HANDOFF_ROWS.filter((r) => r.owner === 'CHECK_FIRST').length,
  decision: SIGNUP_HANDOFF_ROWS.filter((r) => r.owner === 'DECISION').length,
  together: SIGNUP_HANDOFF_ROWS.filter((r) => r.owner === 'TOGETHER').length,
  saveLegs: SIGNUP_SAVE_LEGS.length,
  saveInRepo: SIGNUP_SAVE_LEGS.filter((l) => l.state === 'IN_REPO').length,
  saveOwedAt97: SIGNUP_SAVE_LEGS.filter((l) => l.state === 'OWED_AT_97').length,
  pickupSteps: SIGNUP_PICKUP_STEPS.length,
  laws: SIGNUP_HANDOFF_LAWS.length,
  connected: 0,
  live: 0,
  execution: 'DISABLED' as const,
};

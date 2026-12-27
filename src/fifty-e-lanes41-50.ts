/* MTI6 fifty lanes 41-50 (2026-12-27): depth queues and
 * checklists built ON existing modules, not replacements.
 * Nothing here connects, installs, signs, buys or executes:
 * execution DISABLED, wallet watch-only with address NO_DATA
 * (never invented; seed/private keys never), KEY_STORED is
 * not connected, dated imagery is never live, stills are
 * never live video, DeepSeek excluded. Every queue item is
 * owed work, not a claim it ran. */
import { WALLET_WATCH_ONLY_ROWS, REOWN_DATED_TEST_PLAN }
  from './wallet-watch-only-plan.ts';
import { PC_COLLECTIONS } from './lanes9-12-planetary.ts';
import { GALAXY_PROOF_STEPS } from './galaxy-proof-prep.ts';
import { ACQUISITION_QUEUE } from './acquisition-queue.ts';
import { awesomeSelfHostedCounts } from './awesome-selfhosted-triage.ts';
import { LANES_13_16_AUDITED_SEED, LANES_13_16_TARGET }
  from './lanes13-16-triage-core.ts';

export interface FiftyELane {
  lane: number;
  id: string;
  label: string;
  state: string;
  access: string;
  buildsOn: string[];
  probeOwed: string;
  truth: string;
  /** Concrete owed depth items; listing one does not run it. */
  queue: string[];
  execution: 'DISABLED';
}

const walletQueue = WALLET_WATCH_ONLY_ROWS.map(
  (r) => `${r.id}: ${r.state} — needs: ${r.needsFromDaniel}`);
const pcQueue = PC_COLLECTIONS.map(
  (c) => `${c.id}: dated STAC search plan + SAS sign plan owed; ${c.truth}; dated, never live`);
const galaxyQueue = GALAXY_PROOF_STEPS.map(
  (s) => `${s}: UNMEASURED on Galaxy A14 5G for current build; emulator/desktop refused as proof`);
const next20 = [...ACQUISITION_QUEUE]
  .sort((a, b) => a.order - b.order).slice(0, 20)
  .map((c) => `${c.order}. ${c.id} (${c.state}, checked ${c.checkedAt}): re-verify seam state before any owner step; stale card is not current truth`);
const selfHosted = awesomeSelfHostedCounts();

export const FIFTY_E_LANES: FiftyELane[] = [
  { lane: 41, id: 'wallet-watch-only-readiness',
    label: 'Wallet watch-only readiness',
    state: 'NO_DATA_AWAITING_PUBLIC_ADDRESS',
    access: 'public address only, watch-only; seed/private keys never requested or accepted',
    buildsOn: ['wallet-watch-only-plan.ts', 'reown-walletconnect.ts'],
    probeOwed: `Reown dated test plan recorded (${Object.keys(REOWN_DATED_TEST_PLAN).length} plan fields), not run: one preview tap, eth_accounts/eth_chainId, immediate disconnect`,
    truth: 'Address NO_DATA, balances NO_DATA, no invented address; Coinbase/Uphold UNVERIFIED_EXISTENCE; execution DISABLED',
    queue: [...walletQueue,
      'coinbase/uphold: existence stays UNVERIFIED_EXISTENCE until Daniel confirms; no account creation, trade, deposit or key',
      'readiness gate: public address recorded -> dated read-only balance probe -> only then CONNECTION_TESTED_DATED'],
    execution: 'DISABLED' },
  { lane: 42, id: 'provider-triage-next-batch',
    label: 'Provider triage next batch plan',
    state: 'UNKNOWN_TRIAGE',
    access: 'public-apis + APIs.guru catalogues, eligibility evidence per provider',
    buildsOn: ['lanes13-16-public-apis-triage.ts', 'lanes13-16-apis-guru-triage.ts', 'lanes13-16-triage-core.ts'],
    probeOwed: `Next batch: dedupe vs audited ${LANES_13_16_AUDITED_SEED} seed toward ${LANES_13_16_TARGET}, then licence/quota/cost/auth evidence per provider`,
    truth: 'UNKNOWN_TRIAGE until all four evidence fields are sourced and dated; zero verified-free claimed from listing alone',
    queue: ['batch order: dedupe first (normalized name), duplicates gain zero',
      'evidence gate: licence + quota + cost + auth, each with source URL and checked date',
      'paid/no-free-tier -> NOT_FREE_OR_PAID; approval/card/phone auth -> NEEDS_KEY_OR_ACCOUNT queue, never bypassed',
      'count only VERIFIED_FREE toward the 2,100; shortfall stays named, never padded'],
    execution: 'DISABLED' },
  { lane: 43, id: 'mobility-licence-queue',
    label: 'Mobility Database per-feed licence queue',
    state: 'LICENCE_QUEUE_OWED',
    access: 'catalog CSV triage; API token by env name only if Daniel places it',
    buildsOn: ['lanes9-12-mobility.ts'],
    probeOwed: 'Per-feed licence review queue depth: READY_KEYLESS vs NEEDS_LICENCE_REVIEW vs NEEDS_AGENCY_KEY, counted from a dated catalog pull',
    truth: 'Catalog listing is not feed permission; no licence URL means hold, never download on metadata alone; feeds individually, no duplicates',
    queue: ['NEEDS_LICENCE_REVIEW first: record licence URL/SPDX per feed or keep held',
      'NEEDS_AGENCY_KEY: queue owner step per agency, never fabricate a credential',
      'READY_KEYLESS: dated probe per feed before any connected claim',
      'INACTIVE_OR_DEPRECATED / DUPLICATE: excluded from counts, replacement noted'],
    execution: 'DISABLED' },
  { lane: 44, id: 'planetary-computer-stac-depth',
    label: 'Planetary Computer STAC consumer depth',
    state: 'DATED_NOT_LIVE',
    access: 'keyless STAC search plans; SAS signing plan per asset, no bulk download',
    buildsOn: ['lanes9-12-planetary.ts', 'discovery-stac-registry.ts'],
    probeOwed: 'Dated STAC search probe per collection (bbox + datetime window, capped limit), then sign-plan check',
    truth: 'Dated scenes, days-to-years old, never live imagery; stills are not live video',
    queue: pcQueue,
    execution: 'DISABLED' },
  { lane: 45, id: 'nasa-cmr-geofabrik-depth',
    label: 'NASA CMR / Geofabrik depth',
    state: 'NOT_CONNECTED',
    access: 'CMR discovery keyless; Earthdata download login separate; Geofabrik index keyless, extracts bulk-refused',
    buildsOn: ['lanes13-16-nasa-cmr-geofabrik.ts'],
    probeOwed: 'Dated CMR collection search probe + Geofabrik region index parse probe, licence/attribution recorded per source',
    truth: 'Discovery metadata is not data download; dated granules are never live',
    queue: ['CMR: keyword/temporal search plan, granule count capped, provenance per collection',
      'Earthdata: login-gated download stays an owner step, never credential-shared',
      'Geofabrik: region parent-chain + extract size recorded; bulk extract refused on device',
      'OSM attribution (ODbL) carried on every derived surface'],
    execution: 'DISABLED' },
  { lane: 46, id: 'transitland-atlas-depth',
    label: 'Transitland Atlas depth',
    state: 'NOT_CONNECTED',
    access: 'Atlas DMFR registry triage; Transitland REST key by env name only',
    buildsOn: ['lanes13-16-transitland-atlas.ts'],
    probeOwed: 'Dated Atlas parse probe: per-feed licence stanza, authorization stanza, operator dedupe counts',
    truth: 'Atlas CC-BY registry data is not feed-content permission; each operator licence governs its feed',
    queue: ['feeds without licence evidence held, counted separately',
      'authorization-stanza feeds queued as NEEDS_KEY, never fetched keyless',
      'attribution-required feeds carry attribution string into any surface',
      'Mobility Database overlap deduped: same feed counts once'],
    execution: 'DISABLED' },
  { lane: 47, id: 'awesome-selfhosted-host-queue',
    label: 'awesome-selfhosted host-decision queue',
    state: 'NOT_INSTALLED',
    access: `triage only: ${selfHosted.candidates} candidates, ${selfHosted.dedupedNew} new, ${selfHosted.duplicatesExcluded} duplicates excluded`,
    buildsOn: ['awesome-selfhosted-triage.ts'],
    probeOwed: 'Host decision per candidate class (small VPS / home server / static host / owner device) — none authorized, none installed',
    truth: 'Listed is not installed, not connected, not counted verified-free; Galaxy phone is not a server; no VPS purchase authorized',
    queue: ['group queue by hostNeed; static/tiny-host candidates first if a host is ever approved',
      'licence re-verify per candidate before any 2,100 count',
      'GPU/large candidates stay SKIP until Daniel rules on hardware',
      'install step itself needs its own MAP -> REVIEW -> AUTHORIZE'],
    execution: 'DISABLED' },
  { lane: 48, id: 'acquisition-queue-next20-refresh',
    label: 'Acquisition queue next-20 refresh',
    state: 'STALE_REVIEW_OWED',
    access: 'owner-step cards only; bots never sign up as Daniel or fetch/store keys',
    buildsOn: ['acquisition-queue.ts', 'api-acquisition-registry.ts'],
    probeOwed: `Re-verify each card seam state against current build/Netlify names before surfacing any owner step (queue holds ${next20.length} cards, so next-20 is all of them)`,
    truth: 'Cards checked 2026-12-15 are stale records, not current state; KEY_STORED is not connected; hard API -> add next, never stall the queue',
    queue: next20,
    execution: 'DISABLED' },
  { lane: 49, id: 'save-legs-checklist',
    label: 'Save-legs checklist record',
    state: 'OWED_NOT_ALL_SAVED',
    access: 'record only; each leg verified separately when run',
    buildsOn: ['preservation-automation-prep.ts', 'preservation-handoff-prep.ts'],
    probeOwed: 'Per-leg verification owed after integrator push: exact head recorded per destination',
    truth: 'Never "all saved" until every leg is verified; GitHub development is code truth, other legs are archives/records',
    queue: ['GitHub development: integrator push + hosted CI at exact head (owed)',
      'Google Drive: exact code archive of pushed head (owed)',
      'OneDrive: exact code archive of pushed head (owed, historically not done)',
      'Email record jaybeee709@gmail.com: head + lanes summary (owed)',
      'Email record Danieljrich169@gmail.com: head + lanes summary (owed)',
      'Email record jaybeee7095@outlook.com: head + lanes summary (owed)'],
    execution: 'DISABLED' },
  { lane: 50, id: 'galaxy-device-proof-checklist',
    label: 'Galaxy / device proof checklist',
    state: 'UNMEASURED',
    access: 'Daniel Galaxy A14 5G only; no device access from this lane',
    buildsOn: ['galaxy-proof-prep.ts', 'galaxy-proof-depth36.ts'],
    probeOwed: 'On-device run per step against the pushed build id, timestamped; stale-build evidence refused',
    truth: 'UNMEASURED is not passed and not failed; desktop/emulator/unit test are not Galaxy proof; laptop/PC/tablet unconfirmed, not hosts',
    queue: galaxyQueue,
    execution: 'DISABLED' },
];

export const FIFTY_E_COUNTS = {
  lanes: FIFTY_E_LANES.length,
  queueItems: FIFTY_E_LANES.reduce((n, l) => n + l.queue.length, 0),
  next20: next20.length,
  pcCollections: PC_COLLECTIONS.length,
  galaxySteps: GALAXY_PROOF_STEPS.length,
  walletRows: WALLET_WATCH_ONLY_ROWS.length,
};

export function fiftyEProblems(): string[] {
  const p: string[] = [];
  if (FIFTY_E_LANES.length !== 10) p.push('lane count != 10');
  FIFTY_E_LANES.forEach((l, i) => {
    if (l.lane !== 41 + i) p.push(`lane order broken at ${l.id}`);
    if (l.execution !== 'DISABLED') p.push(`execution not disabled: ${l.id}`);
    if (!l.queue.length || !l.buildsOn.length) p.push(`empty queue/buildsOn: ${l.id}`);
    if (/deepseek/i.test(JSON.stringify(l))) p.push(`excluded provider present: ${l.id}`);
    if (/0x[0-9a-fA-F]{40}/.test(JSON.stringify(l))) p.push(`invented address present: ${l.id}`);
  });
  if (new Set(FIFTY_E_LANES.map((l) => l.id)).size !== 10) p.push('duplicate lane id');
  return p;
}

export function fiftyECanExecute(): false { return false; }

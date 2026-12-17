/* Universal network expansion + fallback engine. Catalog/pure
 * logic only, no network/keys/money/device activation. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const M = await loadBundled('src/universal-network-expansion.ts', 'universal-network-expansion');
const { check, report } = makeChecks('Universal network expansion');
const chains = M.CHAIN_EXPANSION_SEAMS;
const wireless = M.WIRELESS_TIER_SEAMS;
const data = M.DATA_FAMILY_SEAMS;

check('validator clean', M.universalNetworkProblems().length === 0);
check('counts derived', M.UNIVERSAL_NETWORK_COUNTS.chainExpansionSeams === chains.length
  && chains.length === 17 && wireless.length === 18 && data.length === 27);
check('missing chains present', ['Litecoin', 'XRP Ledger', 'Cosmos Hub', 'Osmosis', 'Starknet',
  'Bitcoin Lightning', 'Stacks', 'Rootstock', 'Filecoin', 'Internet Computer', 'IOTA',
  'Helium', 'Render', 'Akash', 'Monero', 'Tezos']
  .every((n) => chains.some((s) => s.chain === n)));
check('chain seams NOT_CONNECTED/UNMEASURED/UNVERIFIED/DISABLED, 6-step ladder',
  chains.every((s) => s.status === 'NOT_CONNECTED' && s.healthState === 'UNMEASURED'
    && s.verificationState === 'UNVERIFIED' && s.execution === 'DISABLED'
    && s.fallbackLadder.length === 6));
check('rpc record reconciled: 53 = 48 live + Blast/Moonbeam + 3 not-connected',
  M.RPC_FEDERATION_RECORD_2026_12_16.rows === 53
  && M.RPC_FEDERATION_RECORD_2026_12_16.liveReadOnly === 48
  && M.RPC_FEDERATION_RECORD_2026_12_16.unreachable.join(',') === 'Blast,Moonbeam');
check('NASA FIRMS key stored awaiting deploy, name only',
  M.NASA_FIRMS_RECORD_2026_12_16.state === 'KEY_STORED_AWAITING_DEPLOY'
  && M.NASA_FIRMS_RECORD_2026_12_16.envName === 'MTI6_NASA_FIRMS_MAP_KEY');
check('wireless tiers: Tailscale/Wi-Fi/Ethernet/GPS/Bluetooth/USB tier 1',
  ['wireless.tailscale', 'wireless.wifi', 'wireless.ethernet', 'wireless.gps',
   'wireless.bluetooth', 'wireless.usb']
    .every((id) => wireless.find((s) => s.id === id)?.tier === 1));
check('wireless tier 3 hardware-gated, all NOT_CONNECTED',
  wireless.filter((s) => s.tier === 3).length === 4
  && wireless.every((s) => s.status === 'NOT_CONNECTED' && s.healthState === 'UNMEASURED'));
check('sensitive wireless owner-only explicit, never silent',
  wireless.filter((s) => s.sensitive)
    .every((s) => s.activation === 'OWNER_ONLY_EXPLICIT'));
check('data families: live records vs configured vs not-connected honest',
  data.find((s) => s.id === 'data.crypto-prices').state === 'LIVE_VERIFIED_RECORD'
  && data.find((s) => s.id === 'data.earth-observation').state === 'KEY_STORED_AWAITING_DEPLOY'
  && data.find((s) => s.id === 'data.cross-chain-quotes').state === 'NOT_CONNECTED'
  && data.every((s) => s.execution === 'DISABLED' && s.licenceNote.length > 0));
check('fallback rules $0 budget, execution disabled',
  M.FALLBACK_ENGINE_RULES.budgetUsd === 0
  && M.FALLBACK_ENGINE_RULES.execution === 'DISABLED');

const cand = (over) => ({ id: 'a', capabilities: ['eth_blockNumber'], costUsdPerCall: 0,
  quotaRemaining: 100, state: 'LIVE', commercialUseAllowed: true, ...over });
check('route picks first capable free live candidate',
  M.selectRoute([cand({}), cand({ id: 'b' })],
    { capability: 'eth_blockNumber', commercialUse: false }).candidateId === 'a');
check('capability mismatch skipped (explorer != RPC)',
  M.selectRoute([cand({ id: 'explorer', capabilities: ['tx lookup'] }), cand({ id: 'rpc' })],
    { capability: 'eth_blockNumber', commercialUse: false }).candidateId === 'rpc');
check('paid route refused under $0 budget',
  M.selectRoute([cand({ costUsdPerCall: 0.01 })],
    { capability: 'eth_blockNumber', commercialUse: false }).outcome === 'UNAVAILABLE');
check('exhausted quota + unreachable skipped to next',
  M.selectRoute([cand({ id: 'q', quotaRemaining: 0 }),
    cand({ id: 'u', state: 'UNREACHABLE' }), cand({ id: 'ok' })],
    { capability: 'eth_blockNumber', commercialUse: false }).candidateId === 'ok');
check('unknown quota labelled, not unlimited',
  M.selectRoute([cand({ quotaRemaining: null })],
    { capability: 'eth_blockNumber', commercialUse: false }).quotaUnknown === true);
check('commercial use requires commercial-clear licence',
  M.selectRoute([cand({ id: 'nc', commercialUseAllowed: false }),
    cand({ id: 'unk', commercialUseAllowed: null })],
    { capability: 'eth_blockNumber', commercialUse: true }).outcome === 'UNAVAILABLE');
check('stale cache labelled, too-old cache unavailable',
  M.selectRoute([], { capability: 'eth_blockNumber', commercialUse: false,
    cache: { ageSeconds: 60, maxStaleSeconds: 300 } }).outcome === 'STALE_CACHE'
  && M.selectRoute([], { capability: 'eth_blockNumber', commercialUse: false,
    cache: { ageSeconds: 9999, maxStaleSeconds: 300 } }).outcome === 'UNAVAILABLE');
check('execution capability refused by construction',
  M.selectRoute([cand({ capabilities: ['eth_sendRawTransaction'] })],
    { capability: 'eth_sendRawTransaction', commercialUse: false }).outcome === 'REFUSED_EXECUTION');
check('DeepSeek absent', ![...chains, ...wireless, ...data]
  .some((s) => /deepseek/i.test(s.id)));
const src = readFileSync(path.join(WORKTREE, 'src/universal-network-expansion.ts'), 'utf8');
check('no network/env/key value in module',
  !/fetch\(|XMLHttpRequest|process\.env|import\.meta\.env/.test(src)
  && !/(\bsk-[A-Za-z0-9]{8,})/.test(src));

finish(report);

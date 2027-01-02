// Lane 29: ungate shared governor cache for the DefiLlama protocols
// payload. Seven ungate category kinds + the protocol index project
// out of ONE governed fetch ('llama:protocols:payload'); derivation
// passes status/fetchedAt verbatim (CACHED/STALE never relabelled
// LIVE); empty category = answered-empty []; identity composite
// names both legs. Mocked network only — no live call, no key.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, finish, WORKTREE } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('ungate-llama-shared-test');

const ungate = await loadBundled('src/live-data-ungate.ts', 'live-data-ungate-shared');
const { fetchUngate, fetchProtocolIndex, fetchDefiLlamaProtocols } = ungate;

const fixture = [
  { name: 'RwaOne', slug: 'rwa-one', category: 'RWA', tvl: 500, chains: ['Ethereum'] },
  { name: 'RwaTwo', slug: 'rwa-two', category: 'RWA', tvl: null, chains: [] },
  { name: 'DepinOne', slug: 'depin-one', category: 'DePIN', tvl: 900, chains: ['Solana'] },
  { name: 'GameOne', slug: 'game-one', category: 'Gaming', tvl: 100, chains: ['Base'] },
  { name: 'IdentOne', slug: 'ident-one', category: 'Identity & Reputation', tvl: null, chains: ['Ethereum'] },
  { name: 'NoSlug', category: 'RWA', tvl: 50, chains: ['Ethereum'] },
];

const seen = [];
let mode = 'down';
globalThis.fetch = async (url) => {
  seen.push(String(url));
  if (mode === 'down') return { ok: false, status: 503, json: async () => ({}) };
  if (String(url).includes('hub.snapshot.org')) {
    if (mode === 'snapshot-down') return { ok: false, status: 500, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ data: { spaces: [{ id: 'ens.eth', name: 'ENS', network: '1' }] } }) };
  }
  return { ok: true, status: 200, json: async () => fixture };
};
const protocolsCalls = () => seen.filter((u) => u.includes('api.llama.fi/protocols')).length;

// NO_DATA first (cache empty): derivation keeps source/fetchedAt null.
let obs = await fetchUngate('rwa');
check('payload down -> NO_DATA, source/fetchedAt null, nothing invented',
  obs.status === 'NO_DATA' && obs.value === null && obs.source === null && obs.fetchedAt === null);

// Negative cache (2026-12-29) holds NO_DATA 15s: advance past it.
const realNow0 = Date.now;
let nowOffset = 16_000;
Date.now = () => realNow0() + nowOffset;

// One shared fetch serves every kind + index.
mode = 'up';
const before = protocolsCalls();
const [rwa, depin, aiLens, gamefi, index] = await Promise.all([
  fetchUngate('rwa'), fetchUngate('depin'), fetchUngate('ai-lens'),
  fetchUngate('gamefi'), fetchProtocolIndex(),
]);
check('rwa+depin+ai-lens+gamefi+index = exactly 1 protocols network call',
  protocolsCalls() - before === 1, `${protocolsCalls() - before} calls`);
check('all derived LIVE with identical fetchedAt (no re-stamp)',
  [rwa, depin, aiLens, gamefi, index].every((o) => o.status === 'LIVE')
  && new Set([rwa, depin, aiLens, gamefi, index].map((o) => o.fetchedAt)).size === 1);
check('rwa rows sorted by TVL, null TVL reads UNKNOWN never $0',
  rwa.value[0].label === 'RwaOne' && rwa.value.some((r) => r.label === 'RwaTwo' && r.value === 'TVL UNKNOWN')
  && !JSON.stringify(rwa.value).includes('$0'));
check('ai-lens is the DePIN projection with lens prefix (same payload)',
  aiLens.value.length === depin.value.length
  && aiLens.value[0].detail.startsWith('AI-compute LENS'));
check('protocol index strips tvl and slug-less rows, keeps identity fields',
  index.value.length === 5 && index.value.every((e) => !('tvl' in e) && typeof e.slug === 'string'));

// Second round inside TTL: zero new calls, CACHED, same fetchedAt.
const before2 = protocolsCalls();
const rwa2 = await fetchUngate('rwa');
const index2 = await fetchProtocolIndex();
check('inside TTL: 0 new calls, CACHED, fetchedAt unchanged',
  protocolsCalls() - before2 === 0 && rwa2.status === 'CACHED' && index2.status === 'CACHED'
  && rwa2.fetchedAt === rwa.fetchedAt);

// Empty category: answered-empty [], payload status carried.
const nftfi = await fetchUngate('nftfi');
check('empty category -> value [] answered-empty, not NO_DATA',
  Array.isArray(nftfi.value) && nftfi.value.length === 0
  && nftfi.status === 'CACHED' && /answered-empty/.test(nftfi.note));

// Identity composite: both legs named; snapshot failure recorded.
const ident = await fetchUngate('identity');
check('identity composite carries llama + snapshot rows, legs named in note',
  ident.value.some((r) => r.label === 'IdentOne')
  && ident.value.some((r) => r.label === 'Snapshot space ens.eth')
  && /protocols payload CACHED/.test(ident.note) && /Snapshot space leg LIVE/.test(ident.note)
  && ident.status === 'CACHED' && ident.fetchedAt === rwa.fetchedAt);

// Past TTL + provider down: STALE with original fetchedAt + caveat kept.
const realNow = realNow0;
const t0 = rwa.fetchedAt;
Date.now = () => t0 + 601_000;
mode = 'down';
try {
  const stale = await fetchUngate('gamefi');
  check('past TTL + down -> STALE, original fetchedAt, stale warning + kind caveat kept',
    stale.status === 'STALE' && stale.fetchedAt === t0
    && /labelled STALE/.test(stale.note)
    && stale.value[0].detail.includes('game-economy protocol context'));
} finally {
  Date.now = realNow;
}

// Static pins: one governed payload key, ungate never fetches protocols raw.
const ungateSrc = readFileSync(path.join(WORKTREE, 'src/live-data-ungate.ts'), 'utf8');
const defillamaSrc = readFileSync(path.join(WORKTREE, 'src/live-data-defillama.ts'), 'utf8');
check('ungate contains no raw protocols fetch (shared cache only)',
  !ungateSrc.includes('api.llama.fi/protocols'));
check('exactly one shared payload cache key definition',
  (defillamaSrc.match(/llama:protocols:payload/g) ?? []).length === 1
  && defillamaSrc.includes('LLAMA_PROTOCOLS_TTL = 600_000'));
check('shared fetcher exported for consumers', typeof fetchDefiLlamaProtocols === 'function');

finish(report());

/* DEX mining live depth — PURE parsers + probe registry + prepare
 * pipeline (shared single home, 2026-12-14, owner: "turn on the
 * mining part of the dex").
 *
 * The mining workspace already mounted Bitcoin tip height
 * (Blockstream) + mempool.space hashrate/difficulty. This module
 * turns on the rest of the honest keyless observation surface:
 * pool distribution, network reward/fee totals, recent blocks
 * with pool attribution, fee market, and sibling proof-of-work
 * networks (Litecoin, Dogecoin, Kaspa, Monero).
 *
 * Honesty law, unchanged: observation only. Network rewards are
 * NOT owner income; pool share is NOT a recommendation;
 * profitability is NOT computed — electricity, hardware, pool
 * fee and uptime costs are UNKNOWN and UNKNOWN is never silently
 * zero. No app download, no account, no wallet connection, no
 * signing. CAN_EXECUTE stays false; the pipeline caps at
 * PREPARED and the owner approves/signs anything real himself.
 * UNKNOWN/NO_DATA honest, never zero-filled, no score anywhere.
 * Fetching stays platform-side (web src/live-data-mining.ts). */

export interface MiningRow {
  section: string;
  label: string;
  value: string;
  detail: string;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const n = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v
  : typeof v === 'string' && v.trim() && Number.isFinite(Number(v)) ? Number(v) : null;
const fmtInt = (v: number) => Math.round(v).toLocaleString('en-US');
/* Guards (worker edge audit 2026-12-14): impossible source values
 * must degrade to UNKNOWN/no-row, never render as fact. */
const posInt = (v: unknown): number | null => { const x = n(v); return x !== null && Number.isInteger(x) && x > 0 ? x : null; };
const nonNegInt = (v: unknown): number | null => { const x = n(v); return x !== null && Number.isInteger(x) && x >= 0 ? x : null; };
const pos = (v: unknown): number | null => { const x = n(v); return x !== null && x > 0 ? x : null; };
const pct = (part: number, whole: number): number | null => {
  if (!(whole > 0) || part < 0 || part > whole) return null;
  const r = (part / whole) * 100;
  return Number.isFinite(r) ? r : null;
};
const btc = (sats: number) => sats / 1e8 < 0.0001 ? '<0.0001 BTC' : `${(sats / 1e8).toFixed(4)} BTC`;

/* ---------------- probe registry (evidence, 2026-12-14) ------- */

export interface MiningProbeRecord {
  id: string;
  endpoint: string;
  probedAt: string;
  httpStatus: number;
  cors: string;
  limits: string;
  verdict: 'MOUNTED' | 'NOT_MOUNTED';
  note: string;
}

/** Keyless probes run 2026-12-14 ~22:05 UTC with an Origin
 *  header. No rate-limit headers were returned by any mounted
 *  source, so limits stay UNKNOWN — never invented. Governor
 *  TTL (5 min) + dedupe keeps call volume at observation pace. */
export const MINING_PROBE_RECORDS: MiningProbeRecord[] = [
  { id: 'mempool-pools', endpoint: 'https://mempool.space/api/v1/mining/pools/1w', probedAt: '2026-12-14', httpStatus: 200, cors: '*', limits: 'UNKNOWN', verdict: 'MOUNTED', note: 'BTC pool block counts, trailing week. Share = blocks found, not hashrate proof or a pool recommendation.' },
  { id: 'mempool-reward-stats', endpoint: 'https://mempool.space/api/v1/mining/reward-stats/144', probedAt: '2026-12-14', httpStatus: 200, cors: '*', limits: 'UNKNOWN', verdict: 'MOUNTED', note: 'Network-wide reward + fee totals over last 144 blocks (satoshis). Network total, never owner income.' },
  { id: 'mempool-blocks', endpoint: 'https://mempool.space/api/v1/blocks', probedAt: '2026-12-14', httpStatus: 200, cors: '*', limits: 'UNKNOWN', verdict: 'MOUNTED', note: 'Recent blocks: height, tx count, reward, attributed pool. Attribution is source-reported.' },
  { id: 'mempool-fees', endpoint: 'https://mempool.space/api/v1/fees/recommended', probedAt: '2026-12-14', httpStatus: 200, cors: '*', limits: 'UNKNOWN', verdict: 'MOUNTED', note: 'Fee-market recommendation in sat/vB. A fee input, not a mining return.' },
  { id: 'litecoinspace-hashrate', endpoint: 'https://litecoinspace.org/api/v1/mining/hashrate/3d', probedAt: '2026-12-14', httpStatus: 200, cors: '*', limits: 'UNKNOWN', verdict: 'MOUNTED', note: 'LTC hashrate/difficulty, mempool-family API. Merged-mined DOGE context stays separate.' },
  { id: 'litecoinspace-pools', endpoint: 'https://litecoinspace.org/api/v1/mining/pools/1w', probedAt: '2026-12-14', httpStatus: 200, cors: '*', limits: 'UNKNOWN', verdict: 'MOUNTED', note: 'LTC pool block counts, trailing week.' },
  { id: 'blockchair-dogecoin', endpoint: 'https://api.blockchair.com/dogecoin/stats', probedAt: '2026-12-14', httpStatus: 200, cors: '*', limits: 'UNKNOWN', verdict: 'MOUNTED', note: 'DOGE difficulty, best height, 24h hashrate. Height/difficulty only; no price or income leg mounted.' },
  { id: 'kaspa-blockdag', endpoint: 'https://api.kaspa.org/info/blockdag', probedAt: '2026-12-14', httpStatus: 200, cors: '*', limits: 'UNKNOWN', verdict: 'MOUNTED', note: 'KAS difficulty + DAA score. Difficulty units are chain-native, never compared across chains.' },
  { id: 'xmrchain-networkinfo', endpoint: 'https://xmrchain.net/api/networkinfo', probedAt: '2026-12-14', httpStatus: 200, cors: '*', limits: 'UNKNOWN', verdict: 'MOUNTED', note: 'XMR hash rate, difficulty, height. CPU-mining network observation only.' },
  { id: 'whattomine-coins', endpoint: 'https://whattomine.com/coins.json', probedAt: '2026-12-14', httpStatus: 200, cors: 'ABSENT', limits: 'UNKNOWN', verdict: 'NOT_MOUNTED', note: 'No Access-Control-Allow-Origin header — browser fetch would be blocked. Its profitability field also assumes hardware/power inputs we do not have; costs UNKNOWN, never borrowed.' },
  { id: 'blockchain-info-stats', endpoint: 'https://blockchain.info/stats?format=json', probedAt: '2026-12-14', httpStatus: 200, cors: '*', limits: 'UNKNOWN', verdict: 'NOT_MOUNTED', note: 'Answered but internally inconsistent at probe time (miners_revenue 0, negative total_fees_btc, stale height). Rejected on evidence; mempool.space covers BTC honestly.' },
];

/* ---------------- parsers -------------------------------------- */

/** mempool-family pools: { pools: [{name, blockCount, rank}],
 *  blockCount } — share computed against the source's own total
 *  (arithmetic on observed counts, labelled as such). */
export function parseMiningPools(json: unknown, chain: string): MiningRow[] {
  if (!isRecord(json) || !Array.isArray(json.pools)) return [];
  const total = posInt(json.blockCount);
  const pools = json.pools
    .filter(isRecord)
    .map((p) => ({ name: typeof p.name === 'string' && p.name.trim() ? p.name.trim() : null, blocks: nonNegInt(p.blockCount) }))
    .filter((p): p is { name: string; blocks: number } => !!p.name && p.blocks !== null && p.blocks >= 0)
    .sort((a, b) => b.blocks - a.blocks)
    .slice(0, 6);
  if (!pools.length) return [];
  return pools.map((p) => ({
    section: `${chain} pools · trailing week`,
    label: p.name,
    value: (() => { const r = total !== null ? pct(p.blocks, total) : null; return r !== null ? `${r.toFixed(1)}% of blocks` : `${fmtInt(p.blocks)} blocks`; })(),
    detail: `${fmtInt(p.blocks)} blocks found${total !== null && p.blocks <= total ? ` of ${fmtInt(total)}` : ''} (source count) — share of blocks is not a pool recommendation and not owner earnings`,
  }));
}

/** mempool reward-stats: satoshi string totals over N blocks. */
export function parseRewardStats(json: unknown): MiningRow[] {
  if (!isRecord(json)) return [];
  const reward = pos(json.totalReward);
  const fee = n(json.totalFee);
  const start = posInt(json.startBlock);
  const end = posInt(json.endBlock);
  if (reward === null || reward <= 0) return [];
  const rows: MiningRow[] = [{
    section: 'BTC network rewards',
    label: `Block rewards + fees, blocks ${start !== null && end !== null && start <= end ? `${fmtInt(start)}–${fmtInt(end)}` : 'UNKNOWN range'}`,
    value: btc(reward),
    detail: 'network-wide total paid to all miners (mempool.space) — NOT owner income; no wallet is connected and nothing here is claimable by MTI6',
  }];
  if (fee !== null && fee > 0 && pct(fee, reward) !== null) {
    rows.push({
      section: 'BTC network rewards',
      label: 'Of which transaction fees',
      value: btc(fee),
      detail: `${pct(fee, reward)!.toFixed(2)}% of the network total above (arithmetic on observed totals); subsidy vs fees is network economics, not a yield`,
    });
  }
  return rows;
}

/** mempool recent blocks with extras.pool attribution. */
export function parseRecentBlocks(json: unknown): MiningRow[] {
  if (!Array.isArray(json)) return [];
  return json.filter(isRecord).filter((b) => posInt(b.height) !== null).slice(0, 5).flatMap((b) => {
    const height = posInt(b.height);
    if (height === null) return [];
    const extras = isRecord(b.extras) ? b.extras : null;
    const pool = extras && isRecord(extras.pool) && typeof extras.pool.name === 'string' && extras.pool.name.trim()
      ? extras.pool.name.trim() : 'UNKNOWN pool';
    const reward = extras ? pos(extras.reward) : null;
    const txs = nonNegInt(b.tx_count);
    return [{
      section: 'BTC recent blocks',
      label: `Block ${fmtInt(height)} · ${pool}`,
      value: reward !== null ? `${btc(reward)} reward` : 'reward UNKNOWN',
      detail: `${txs !== null ? fmtInt(txs) + ' txs' : 'tx count UNKNOWN'} · pool attribution source-reported by mempool.space, not independently verified`,
    }];
  });
}

export function parseFeeMarket(json: unknown): MiningRow[] {
  if (!isRecord(json)) return [];
  const fast = pos(json.fastestFee);
  const half = pos(json.halfHourFee);
  const econ = pos(json.economyFee);
  if (fast === null && half === null && econ === null) return [];
  const f = (v: number | null) => (v === null ? 'UNKNOWN' : `${v} sat/vB`);
  return [{
    section: 'BTC fee market',
    label: 'Recommended fees (fastest / 30 min / economy)',
    value: `${f(fast)} · ${f(half)} · ${f(econ)}`,
    detail: 'mempool.space recommendation at fetch time — a cost input for any future prepare step, not a mining return',
  }];
}

/** Litecoin hashrate (H/s) + difficulty from litecoinspace. */
export function parseLitecoinMining(json: unknown): MiningRow[] {
  if (!isRecord(json)) return [];
  const rows: MiningRow[] = [];
  const hr = n(json.currentHashrate);
  const diff = n(json.currentDifficulty);
  if (hr !== null && hr > 0) rows.push({
    section: 'Litecoin (Scrypt)',
    label: 'Network hashrate (current)',
    value: `${(hr / 1e15).toFixed(2)} PH/s`,
    detail: 'litecoinspace estimate from block times — observation, not miner revenue; LTC is merged-mined with DOGE, shown separately below',
  });
  if (diff !== null && diff > 0) rows.push({
    section: 'Litecoin (Scrypt)',
    label: 'Mining difficulty (current)',
    value: fmtInt(diff),
    detail: 'protocol difficulty at fetch time (chain-native units, never compared across chains)',
  });
  return rows;
}

export function parseDogecoinStats(json: unknown): MiningRow[] {
  const d = isRecord(json) && isRecord(json.data) ? json.data : null;
  if (!d) return [];
  const rows: MiningRow[] = [];
  const hr = n(d.hashrate_24h);
  const diff = n(d.difficulty);
  const height = posInt(d.best_block_height);
  if (hr !== null && hr > 0) rows.push({
    section: 'Dogecoin (Scrypt, merged-mined)',
    label: 'Network hashrate (24h, source-reported)',
    value: `${(hr / 1e15).toFixed(2)} PH/s`,
    detail: 'Blockchair 24h figure — observation only; merged mining means the same work secures LTC+DOGE, rewards are still not owner income',
  });
  if (diff !== null && diff > 0) rows.push({
    section: 'Dogecoin (Scrypt, merged-mined)',
    label: 'Difficulty · best height',
    value: `${fmtInt(diff)} · ${height !== null ? fmtInt(height) : 'height UNKNOWN'}`,
    detail: 'Blockchair stats at fetch time; no price, income, or profitability leg is mounted from this source',
  });
  return rows;
}

export function parseKaspaBlockdag(json: unknown): MiningRow[] {
  if (!isRecord(json)) return [];
  const diff = n(json.difficulty);
  const daa = posInt(json.virtualDaaScore);
  if (diff === null || diff <= 0) return [];
  return [{
    section: 'Kaspa (kHeavyHash)',
    label: 'Difficulty · virtual DAA (chain-native)',
    value: `${diff.toExponential(3)} · ${daa !== null ? fmtInt(daa) : 'UNKNOWN'}`,
    detail: 'api.kaspa.org blockdag observation — chain-native difficulty, never compared across chains, not a profitability figure',
  }];
}

export function parseMoneroNetwork(json: unknown): MiningRow[] {
  const d = isRecord(json) && isRecord(json.data) ? json.data : null;
  if (!d) return [];
  const hr = n(d.hash_rate);
  const diff = pos(d.difficulty);
  const height = posInt(d.height);
  if (hr === null || hr <= 0) return [];
  return [{
    section: 'Monero (RandomX, CPU)',
    label: 'Network hash rate · height',
    value: `${(hr / 1e9).toFixed(2)} GH/s · ${height !== null ? fmtInt(height) : 'UNKNOWN'}`,
    detail: `xmrchain networkinfo · difficulty ${diff !== null ? fmtInt(diff) : 'UNKNOWN'} — CPU-mining network observation; MTI6 runs no miner and downloads no mining app`,
  }];
}

/* ---------------- prepare-only pipeline seam ------------------- */

export const MINING_CAN_EXECUTE = false;

export interface MiningPrepareStage {
  id: string;
  label: string;
  state: 'LIVE' | 'PREPARED' | 'NOT_CONNECTED';
  detail: string;
}

/** Gamified quest ladder, honest states: observation legs are
 *  LIVE, preparation caps at PREPARED, anything real is the
 *  owner's own action outside MTI6. No stage downloads an app,
 *  creates an account, connects a wallet, or starts a miner. */
export const MINING_PREPARE_PIPELINE: MiningPrepareStage[] = [
  { id: 'observe', label: 'Observe networks', state: 'LIVE', detail: 'BTC/LTC/DOGE/KAS/XMR hashrate, difficulty, pools, rewards, fees — keyless, provenance-chipped.' },
  { id: 'compare', label: 'Compare inputs', state: 'PREPARED', detail: 'Difficulty + fee + reward inputs side by side. Profitability NOT computed: electricity, hardware, pool-fee and uptime costs are UNKNOWN, never zero.' },
  { id: 'plan', label: 'Draft a mining plan', state: 'PREPARED', detail: 'Bots may draft hardware/pool/power options as a paper plan with every cost named or UNKNOWN. No purchase, no signup, no download.' },
  { id: 'owner-review', label: 'Owner review', state: 'NOT_CONNECTED', detail: 'Owner reads the plan and rules. Nothing proceeds on bot say-so.' },
  { id: 'owner-acts', label: 'Owner acts himself', state: 'NOT_CONNECTED', detail: 'Any real miner, pool account, or wallet is set up by the owner outside MTI6. CAN_EXECUTE=false; bots never sign, connect, or collect.' },
];

export const MINING_COST_TRUTH =
  'Costs UNKNOWN: electricity rate, hardware, pool fee, uptime. UNKNOWN cost is never silently zero, so no profitability, income, or payback figure is shown anywhere in this panel.';

export function miningLiveHonestyViolations(): string[] {
  const bad: string[] = [];
  if (MINING_CAN_EXECUTE !== false) bad.push('can-execute-not-false');
  for (const p of MINING_PROBE_RECORDS) {
    if (!p.endpoint.startsWith('https://')) bad.push(`${p.id}:non-https`);
    if (p.verdict === 'MOUNTED' && p.cors !== '*') bad.push(`${p.id}:mounted-without-cors`);
    if (!p.note.trim()) bad.push(`${p.id}:missing-note`);
  }
  for (const s of MINING_PREPARE_PIPELINE) {
    if (/\bEXECUTE\b|guaranteed|risk score|confidence score/i.test(s.detail))
      bad.push(`${s.id}:claim`);
  }
  if (!/UNKNOWN/.test(MINING_COST_TRUTH)) bad.push('cost-truth-missing-unknown');
  return bad;
}

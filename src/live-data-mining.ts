/* DEX mining live depth — web fetch wiring (2026-12-14, owner:
 * "turn on the mining part of the dex"). Pure parsers, probe
 * registry and prepare pipeline live in the shared single home
 * (packages/knowledge-data/src/mining-live.ts). Keyless public
 * read-only legs, governed like every other live leg: one
 * deduped 5-minute-TTL observation, each leg allSettled so one
 * dead source never blanks the panel. Observation only — no
 * miner runs, no app downloads, no account, no wallet, no
 * signing; network rewards are never owner income. */
import { governed, fetchJson, type Observation } from './live-data-core';
import {
  parseDogecoinStats, parseFeeMarket, parseKaspaBlockdag,
  parseLitecoinMining, parseMiningPools, parseMoneroNetwork,
  parseRecentBlocks, parseRewardStats, type MiningRow,
} from '../packages/knowledge-data/src/mining-live';

export * from '../packages/knowledge-data/src/mining-live';

const TTL = 5 * 60 * 1000;

interface Leg { source: string; url: string; parse: (json: unknown) => MiningRow[] }

const LEGS: Leg[] = [
  { source: 'mempool.space pools', url: 'https://mempool.space/api/v1/mining/pools/1w', parse: (j) => parseMiningPools(j, 'BTC') },
  { source: 'mempool.space reward-stats', url: 'https://mempool.space/api/v1/mining/reward-stats/144', parse: parseRewardStats },
  { source: 'mempool.space blocks', url: 'https://mempool.space/api/v1/blocks', parse: parseRecentBlocks },
  { source: 'mempool.space fees', url: 'https://mempool.space/api/v1/fees/recommended', parse: parseFeeMarket },
  { source: 'litecoinspace hashrate', url: 'https://litecoinspace.org/api/v1/mining/hashrate/3d', parse: parseLitecoinMining },
  { source: 'litecoinspace pools', url: 'https://litecoinspace.org/api/v1/mining/pools/1w', parse: (j) => parseMiningPools(j, 'LTC') },
  { source: 'Blockchair Dogecoin stats', url: 'https://api.blockchair.com/dogecoin/stats', parse: parseDogecoinStats },
  { source: 'api.kaspa.org blockdag', url: 'https://api.kaspa.org/info/blockdag', parse: parseKaspaBlockdag },
  { source: 'xmrchain networkinfo', url: 'https://xmrchain.net/api/networkinfo', parse: parseMoneroNetwork },
];

export function fetchMiningLive(): Promise<Observation<MiningRow[]>> {
  return governed<MiningRow[]>('mining-live', TTL, ['keyless public read-only'], async () => {
    const settled = await Promise.allSettled(LEGS.map((l) => fetchJson(l.url)));
    const rows: MiningRow[] = [];
    const answered: string[] = [];
    settled.forEach((r, i) => {
      if (r.status !== 'fulfilled') return;
      const parsed = LEGS[i].parse(r.value);
      if (parsed.length) { rows.push(...parsed); answered.push(LEGS[i].source); }
    });
    return rows.length
      ? {
          value: rows,
          source: answered.join(' + '),
          note: 'Keyless public read-only mining observation at fetch time. Network rewards are not owner income; profitability not computed (costs UNKNOWN).',
        }
      : null;
  });
}

/* Depth-2 observation legs — web fetch wiring. Pure parsers +
 * vocabulary live in the shared single home
 * (packages/knowledge-data/src/live-data-depth2.ts, mobile/
 * tablet parity 2026-12-13) and are re-exported here so web
 * callers keep their API. Keyless public read-only sources,
 * governed like every other live leg. Observation only: no
 * account, key, signing, vote, or execution. */
import { governed, fetchJson, type Observation } from './live-data-core';
import {
  parseCurveGauges, parseLidoApr, parseMempoolMining,
  type Depth2Kind, type Depth2Row,
} from '../packages/knowledge-data/src/live-data-depth2';

export * from '../packages/knowledge-data/src/live-data-depth2';

const TTL = 5 * 60 * 1000;

export function fetchDepth2(kind: Depth2Kind): Promise<Observation<Depth2Row[]>> {
  return governed<Depth2Row[]>(`depth2:${kind}`, TTL, ['keyless public read-only'], async () => {
    let rows: Depth2Row[] = [];
    let source = '';
    if (kind === 'mining') {
      source = 'mempool.space mining hashrate/difficulty (keyless)';
      const [h, a] = await Promise.allSettled([
        fetchJson('https://mempool.space/api/v1/mining/hashrate/3d'),
        fetchJson('https://mempool.space/api/v1/difficulty-adjustment'),
      ]);
      rows = parseMempoolMining(
        h.status === 'fulfilled' ? h.value : null,
        a.status === 'fulfilled' ? a.value : null,
      );
    } else if (kind === 'lido-apr') {
      source = 'Lido stETH APR SMA (keyless, source-reported)';
      rows = parseLidoApr(await fetchJson('https://eth-api.lido.fi/v1/protocol/steth/apr/sma'));
    } else {
      source = 'Curve gauges relative weight (keyless)';
      rows = parseCurveGauges(await fetchJson('https://api.curve.finance/api/getGauges'));
    }
    return rows.length
      ? { value: rows, source, note: 'Keyless public read-only observation at fetch time. No execution, no vote, no promise.' }
      : null;
  });
}

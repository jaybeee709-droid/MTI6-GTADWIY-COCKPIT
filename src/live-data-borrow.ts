/* Lending World Phase 2 — borrow-rate fetchers (2026-12-03; spec §5).
 *
 * Two new governed() fetchers, keyless, 10-minute TTL, following the
 * Phase 1 pattern exactly (live-data-defillama.ts fetchYields):
 * governed() cache + in-flight dedup, statuses LIVE / CACHED / STALE /
 * NO_DATA, direct browser fetch (fetchJson, 12s timeout), no proxy, no
 * key, no dependency, no taxonomy change.
 *
 * Sources (both verified live at build time — borrow-field proof, spec
 * §7.5 — before the parsers were written):
 * - Morpho REST Read API (https://api.morpho.org/v0/blue/markets/…):
 *   /apy-averages carries borrow_apy_averages (decimal). Display value
 *   is the 24h window, labelled "24H AVG". REST ONLY — the Morpho
 *   GraphQL API is deprecated 2026-11-19 and removed 2027-01-31.
 * - Kamino public API (https://api.kamino.finance):
 *   /kamino-market/{pubkey}/reserves/metrics carries borrowApy per
 *   reserve (decimal as a string). Display value is the reserve's
 *   current borrowApy, labelled "CURRENT".
 *
 * Recorded selections (build time, from the live lists — never composed
 * or guessed; selection date 2026-12-03):
 * - Morpho: top 6 Blue markets by total borrow USD (Ethereum + Base),
 *   ranked from /v0/blue/markets + /state (total_borrow_assets) with
 *   loan-token decimals + price from the DefiLlama coins API — on the
 *   LISTED subset only (listed=true, 475 markets). The raw top 10 was
 *   rejected: its entries report $39B–$1.03T borrows in loan-token
 *   units, impossible against the tokens' supplies (unlisted
 *   permissionless markets); the listed ranking is all sane
 *   ($70M–$1.3B). See the constant below for the full evidence note.
 *   Selectors are <chain_id>:<market_id>, copied from the list.
 * - Kamino: 4 markets from /v2/kamino-market — SOL/BTC (only
 *   isPrimary market), JLP, Altcoins (named in the spec; $102k total
 *   borrow at selection, contributes no top-8 row), OnRe (4th slot by
 *   measured total borrow — no plain "Prime Market" exists in the live
 *   list). Pubkeys copied from the list.
 *
 * Truthfulness rules (the owner's implementation rule):
 * - Connected source with valid data → show the value.
 * - Connected source without a borrow field → NO DATA.
 * - Endpoint unavailable → NO_DATA (governor STALE / NO_DATA).
 * - NEVER estimate, synthesize, infer, average, backfill, or derive
 *   borrow rates from supply rates. Borrow rows carry only
 *   source-reported borrow figures; supply APY alongside is the same
 *   source row's own supply figure, never an input to the borrow one.
 *
 * Field-removal fallback (governance note, 2026-12-03): if an endpoint
 * answers but no recorded market/reserve carries a borrow field, the
 * fetcher returns an EMPTY VALUE ({ value: [] }) — a successful
 * observation, not null — so the governor caches the empty result and
 * the panel renders NO DATA. Returning null here would make governed()
 * serve the last-known rows as STALE forever, keeping an old borrow
 * number on screen after the source stopped carrying it. Within the
 * 10-minute TTL a previously fetched value may still display labelled
 * CACHED (the governor's standard behaviour for every feed); after
 * TTL expiry a refetch with the field absent overwrites the cache
 * with the empty value, so no old borrow number can persist beyond
 * one TTL window. A failed fetch (endpoint down) still follows the
 * governor: STALE-labelled last-known, or NO_DATA.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';
import { saneDecimalToPctOrNull } from './lending-yield-honesty';

export interface BorrowRow {
  /** 'morpho-blue' or 'kamino' — the originating protocol. Never merged. */
  protocol: 'morpho-blue' | 'kamino';
  /** Human label: Morpho "COLLATERAL / LOAN" pair (Morpho's own
   *  naming), Kamino "RESERVE · Market name". A short reserve-pubkey
   *  suffix is appended only when two rows would otherwise share a
   *  label (see labelKaminoRows). */
  market: string;
  /** Provenance detail: Morpho "<chain_id>:<market_id>" selector, or the
   *  Kamino lending-market pubkey. */
  marketId: string;
  /** Unique row id for React keys: the Morpho selector, or the Kamino
   *  reserve pubkey (two reserves in one market can share a token). */
  rowId: string;
  /** 'Ethereum' | 'Base' | 'Solana'. */
  chain: string;
  /** Borrow APY in PERCENT (source decimal × 100). Null only when the
   *  source row carried no borrow figure — such a row is dropped, never
   *  shown with a computed value. */
  borrowApyPct: number;
  /** Supply APY in PERCENT from the SAME source row, or null when the
   *  source did not carry it. Displayed alongside only — never an input. */
  supplyApyPct: number | null;
  /** Display window, always labelled on the row. */
  window: '24H AVG' | 'CURRENT';
  /** Source name, always labelled on the row. */
  source: 'Morpho Read API' | 'Kamino public API';
}

/** A number, or a numeric string (Kamino reports APYs as strings). */
function numLike(v: unknown): number | null {
  if (typeof v === 'number') return num(v);
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/* ---------------- Morpho ---------------- */

export interface MorphoMarketSelection {
  /** "<chain_id>:<market_id>", copied from /v0/blue/markets. */
  selector: string;
  chain: 'Ethereum' | 'Base';
  /** "LOAN / COLLATERAL" — symbols resolved at selection time. */
  label: string;
  /** Total borrow in USD at selection time (ranking evidence only —
   *  never displayed, never a live figure). */
  totalBorrowUsdAtSelection: number;
}

/* Recorded 2026-12-03 — top 6 Morpho Blue markets by total borrow USD
 * (Ethereum + Base), ranked from the live lists:
 * - 6,393 markets enumerated (/v0/blue/markets, chains 1 + 8453);
 *   /state fetched for all (total_borrow_assets), converted with
 *   loan-token decimals + price from the DefiLlama coins API.
 * - The raw top 10 was REJECTED: its entries report borrows of $39B–
 *   $1.03T in loan-token units — impossible (the loan tokens' total
 *   supplies are orders of magnitude smaller). Those are unlisted
 *   markets (permissionless spam); the ranking was redone on the
 *   LISTED subset only (475 markets, listed=true), where every value
 *   is sane ($70M–$1.3B) and every loan token priced. The listed
 *   filter is Morpho's own curation, and the spec's "top ~6" is read
 *   as top listed markets. Selection evidence: /tmp/morpho-states.json
 *   (all 6,393 /state responses), /tmp/morpho-top10-listed.json.
 * - Labels are COLLATERAL / LOAN (Morpho's own naming: the docs call
 *   8453:0x9103… "the Base cbBTC/USDC market").
 * - Borrow-field proof (2026-12-03, /apy-averages per market): Base
 *   cbBTC/USDC borrow 24h 5.43% / supply 4.78%; Ethereum cbBTC/USDC
 *   4.54% / 4.02%; PRIME/PYUSD 6.10% / 5.35%; PT-reUSD-10DEC2026/USDC
 *   8.90% / 7.74%; wstETH/USDT 3.42% / 3.00%; WBTC/USDC 4.21% /
 *   3.67%. */
export const MORPHO_BORROW_MARKETS: MorphoMarketSelection[] = [
  {
    selector: '8453:0x9103c3b4e834476c9a62ea009ba2c884ee42e94e6e314a26f04d312434191836',
    chain: 'Base',
    label: 'cbBTC / USDC',
    totalBorrowUsdAtSelection: 1301038892,
  },
  {
    selector: '1:0x64d65c9a2d91c36d56fbc42d69e979335320169b3df63bf92789e2c8883fcc64',
    chain: 'Ethereum',
    label: 'cbBTC / USDC',
    totalBorrowUsdAtSelection: 153349137,
  },
  {
    selector: '1:0x41c41d0c9aadbf4751f5ee215ed5a16954a4b34e1b70fca5393d4b08858fa3fa',
    chain: 'Ethereum',
    label: 'PRIME / PYUSD',
    totalBorrowUsdAtSelection: 127562000,
  },
  {
    selector: '1:0x1e9d614631a7df0ec07fb05b2c8cb2491575fd1a63a33bf187a6afb295a4fc64',
    chain: 'Ethereum',
    label: 'PT-reUSD-10DEC2026 / USDC',
    totalBorrowUsdAtSelection: 109547993,
  },
  {
    selector: '1:0xe7e9694b754c4d4f7e21faf7223f6fa71abaeb10296a4c43a54a7977149687d2',
    chain: 'Ethereum',
    label: 'wstETH / USDT',
    totalBorrowUsdAtSelection: 102178705,
  },
  {
    selector: '1:0x3a85e619751152991742810df6ec69ce473daef99e28a64ab2340d7b7ccfee49',
    chain: 'Ethereum',
    label: 'WBTC / USDC',
    totalBorrowUsdAtSelection: 94960474,
  },
];

/** Pure parser: Morpho /apy-averages response → 24h borrow/supply
 *  decimals, or null when the response shape is not an averages
 *  payload at all. A missing borrow window returns borrow24h null
 *  (the row is dropped by the caller), never a substitute. */
export function parseMorphoApyAverages(data: unknown): { borrow24h: number | null; supply24h: number | null } | null {
  if (!isRecord(data)) return null;
  const payload = isRecord(data.data) ? data.data : data;
  const borrow = isRecord(payload.borrow_apy_averages) ? payload.borrow_apy_averages : null;
  const supply = isRecord(payload.supply_apy_averages) ? payload.supply_apy_averages : null;
  if (borrow === null && supply === null) return null;
  return {
    borrow24h: borrow ? num(borrow['24h']) : null,
    supply24h: supply ? num(supply['24h']) : null,
  };
}

export function fetchMorphoBorrowApy(): Promise<Observation<BorrowRow[]>> {
  return governed<BorrowRow[]>('borrow:morpho', 600_000, ['Morpho Read API'], async () => {
    const settled = await Promise.allSettled(
      MORPHO_BORROW_MARKETS.map(async (m) => {
        const data = await fetchJson(`https://api.morpho.org/v0/blue/markets/${m.selector}/apy-averages`);
        return { selection: m, parsed: parseMorphoApyAverages(data) };
      }),
    );
    const responded = settled.filter(
      (r): r is PromiseFulfilledResult<{ selection: MorphoMarketSelection; parsed: ReturnType<typeof parseMorphoApyAverages> }> =>
        r.status === 'fulfilled',
    );
    /* Every recorded market failed to answer: the endpoint (or the
     * network path to it) is down — throw so the governor serves
     * STALE / NO_DATA, exactly as it does for every other feed. */
    if (responded.length === 0) throw new Error('Morpho Read API unreachable for every recorded market');
    const rows: BorrowRow[] = [];
    let marketsWithBorrow = 0;
    for (const r of responded) {
      /* Absent, negative, or over-cap borrow figure: no row, no
       * substitute, never clamped (W8-3 honesty guard). */
      const borrowApyPct = saneDecimalToPctOrNull(r.value.parsed?.borrow24h);
      if (borrowApyPct === null) continue;
      marketsWithBorrow += 1;
      rows.push({
        protocol: 'morpho-blue',
        market: r.value.selection.label,
        marketId: r.value.selection.selector,
        rowId: r.value.selection.selector,
        chain: r.value.selection.chain,
        borrowApyPct,
        /* Supply leg: same-source figure or NO DATA (null) —
         * garbage supply never poisons the borrow row. */
        supplyApyPct: saneDecimalToPctOrNull(r.value.parsed?.supply24h),
        window: '24H AVG',
        source: 'Morpho Read API',
      });
    }
    /* The endpoint answered but NO recorded market carried a borrow
     * field: return the EMPTY value, not null — see the header note.
     * The governor caches this, the panel renders NO DATA, and no old
     * borrow number survives the next TTL window. */
    return {
      value: rows,
      source: 'Morpho Read API',
      note:
        rows.length > 0
          ? `${marketsWithBorrow} of ${MORPHO_BORROW_MARKETS.length} recorded Morpho Blue markets carried a 24h borrow average. Decimals ×100 to percent.`
          : 'Morpho Read API answered, but no recorded market carried a borrow_apy_averages 24h field — NO DATA, nothing derived.',
    };
  });
}

/* ---------------- Kamino ---------------- */

export interface KaminoMarketSelection {
  /** Market name from /v2/kamino-market. */
  name: string;
  /** Lending-market pubkey, copied from the live list. */
  pubkey: string;
  /** Total borrow in USD at selection time (ranking evidence only). */
  totalBorrowUsdAtSelection: number;
}

/* Recorded 2026-12-03 — ~4 Kamino markets from the live
 * /v2/kamino-market list (52 markets). Selection evidence:
 * /tmp/borrow-select2.log (total borrow per visible non-curated
 * market) and /tmp/borrow-proof2.py.
 * - SOL/BTC Market — the only isPrimary market; $366.5M total borrow,
 *   58 reserves. JLP Market — $19.4M, 7 reserves. Altcoins Market —
 *   $102k total borrow across 24 reserves at selection time: it is
 *   recorded and fetched because the spec names it, but it contributes
 *   no top-8 row (the strip ranks reserves by total borrow USD, and
 *   Altcoins' largest reserve is far below the cut). OnRe Market —
 *   $92.0M, 16 reserves: the 4th slot by measured total borrow.
 * - NO plain "Prime Market" exists in the live list (the spec's
 *   "confirm the Prime pubkey" item): the only name containing Prime
 *   is "Schuman EUROP Prime Market" (curated, not a primary market).
 *   The 4th slot therefore goes to OnRe by measured borrow, not to a
 *   guessed pubkey. AUTO ($70.5M) and Figure ($64.6M) outrank JLP and
 *   Altcoins by borrow but are NOT recorded — the spec names the
 *   primary markets, and the strip's top-8 ranking is across the
 *   recorded markets only.
 * - Borrow-field proof (2026-12-03, /reserves/metrics per market):
 *   top 8 reserves by totalBorrowUsd — SOL · SOL/BTC $145.5M borrow
 *   4.37% / supply 3.05%; USDC · SOL/BTC $143.0M 5.52% / 3.76%;
 *   USDC · OnRe $55.0M 14.03% / 12.54%; USDG · SOL/BTC $40.5M 4.93%
 *   / 2.93%; PYUSD · SOL/BTC $25.7M 12.24% / 9.52%; USDG · OnRe
 *   $20.2M 9.13% / 7.78%; USDC · JLP $16.2M 4.59% / 3.75%; USDG ·
 *   OnRe $15.1M 7.00% / 6.28%. */
export const KAMINO_BORROW_MARKETS: KaminoMarketSelection[] = [
  {
    name: 'SOL/BTC Market',
    pubkey: '7u3HeHxYDLhnCoErrtycNokbQYbWGzLs6JSDqGAv5PfF',
    totalBorrowUsdAtSelection: 366473374,
  },
  {
    name: 'JLP Market',
    pubkey: 'DxXdAyU3kCjnyggvHmY5nAwg5cRbbmdyX3npfDMjjMek',
    totalBorrowUsdAtSelection: 19368682,
  },
  {
    name: 'Altcoins Market',
    pubkey: 'ByYiZxp8QrdN9qbdtaAiePN8AAr3qvTPppNJDpf5DVJ5',
    totalBorrowUsdAtSelection: 102436,
  },
  {
    name: 'OnRe Market',
    pubkey: '47tfyEG9SsdEnUm9cw5kY9BXngQGqu3LBoop9j5uTAv8',
    totalBorrowUsdAtSelection: 91978406,
  },
];

export interface KaminoReserveRaw {
  token: string;
  /** Reserve pubkey — the unique row id (two reserves in one market
   *  can share a token symbol), and the label distinguisher. */
  reserve: string;
  borrowApyPct: number;
  supplyApyPct: number | null;
  totalBorrowUsd: number;
}

/** Pure parser: Kamino /reserves/metrics response → reserves that
 *  carry a borrowApy, or null when the response is not a reserves
 *  array at all. Reserves without a borrow figure are dropped. */
export function parseKaminoReserves(data: unknown): KaminoReserveRaw[] | null {
  if (!Array.isArray(data)) return null;
  const out: KaminoReserveRaw[] = [];
  for (const raw of data as Record<string, unknown>[]) {
    if (!isRecord(raw)) continue;
    /* Absent, negative, or over-cap borrow figure: reserve
     * dropped, never clamped (W8-3 honesty guard). */
    const borrowApyPct = saneDecimalToPctOrNull(numLike(raw.borrowApy));
    if (borrowApyPct === null) continue;
    const token = typeof raw.liquidityToken === 'string' && raw.liquidityToken !== '' ? raw.liquidityToken : null;
    const reserve = typeof raw.reserve === 'string' && raw.reserve !== '' ? raw.reserve : null;
    if (token === null || reserve === null) continue;
    const totalBorrowUsd = numLike(raw.totalBorrowUsd);
    out.push({
      token,
      reserve,
      borrowApyPct,
      supplyApyPct: saneDecimalToPctOrNull(numLike(raw.supplyApy)),
      /* Ranking input only, never displayed: a negative or
       * absent total ranks last instead of distorting the cut. */
      totalBorrowUsd: totalBorrowUsd === null || totalBorrowUsd < 0 ? 0 : totalBorrowUsd,
    });
  }
  return out;
}

/** Pure label builder for Kamino borrow rows.
 *
 * Two reserves in one market can share a token symbol — three USDG
 * reserves in OnRe share one mint (2u1tszSeqZ3qBWF3uNGPFc8TzMk2tdiwknnRMWGWjGWH,
 * live 2026-12-03), so the mint CANNOT distinguish them; a 4-char mint
 * prefix made two displayed rows read identically ("USDG · OnRe Market
 * · 2u1t…"). The distinguisher is the reserve pubkey, which is unique
 * per row. Rows sharing a base label get a reserve-prefix suffix,
 * extended by 2 chars until every label in the rendered set is unique
 * (4 chars already distinguishes the live OnRe pair: 4ooP… vs JBmL…).
 * A row whose label is unique gets no suffix. */
export function labelKaminoRows(
  items: { token: string; marketName: string; reserve: string }[],
): string[] {
  const base = items.map((r) => `${r.token} · ${r.marketName}`);
  const counts = new Map<string, number>();
  for (const b of base) counts.set(b, (counts.get(b) ?? 0) + 1);
  const labels = [...base];
  const groups = new Map<string, number[]>();
  base.forEach((b, i) => {
    if ((counts.get(b) ?? 0) > 1) {
      const g = groups.get(b) ?? [];
      g.push(i);
      groups.set(b, g);
    }
  });
  for (const [, idxs] of groups) {
    let resolved = false;
    for (let n = 4; n <= 44 && !resolved; n += 2) {
      const seen = new Set<string>();
      let collision = false;
      for (const i of idxs) {
        const suffix = items[i].reserve.slice(0, n);
        const label = `${base[i]} · ${suffix}${items[i].reserve.length > n ? '…' : ''}`;
        if (seen.has(label)) {
          collision = true;
          break;
        }
        seen.add(label);
      }
      if (!collision) {
        for (const i of idxs) {
          const suffix = items[i].reserve.slice(0, n);
          labels[i] = `${base[i]} · ${suffix}${items[i].reserve.length > n ? '…' : ''}`;
        }
        resolved = true;
      }
    }
    if (!resolved) {
      /* Identical reserve strings — impossible, reserves are unique;
       * fall back to the full pubkey so labels still differ. */
      for (const i of idxs) labels[i] = `${base[i]} · ${items[i].reserve}`;
    }
  }
  return labels;
}

export function fetchKaminoBorrowApy(): Promise<Observation<BorrowRow[]>> {
  return governed<BorrowRow[]>('borrow:kamino', 600_000, ['Kamino public API'], async () => {
    const settled = await Promise.allSettled(
      KAMINO_BORROW_MARKETS.map(async (m) => {
        const data = await fetchJson(`https://api.kamino.finance/kamino-market/${m.pubkey}/reserves/metrics`);
        return { selection: m, reserves: parseKaminoReserves(data) };
      }),
    );
    const responded = settled.filter(
      (r): r is PromiseFulfilledResult<{ selection: KaminoMarketSelection; reserves: KaminoReserveRaw[] | null }> =>
        r.status === 'fulfilled',
    );
    if (responded.length === 0) throw new Error('Kamino public API unreachable for every recorded market');
    const all: (KaminoReserveRaw & { marketName: string; marketPubkey: string })[] = [];
    for (const r of responded) {
      if (!r.value.reserves) continue; /* shape wrong — no rows from this market */
      for (const res of r.value.reserves) {
        all.push({ ...res, marketName: r.value.selection.name, marketPubkey: r.value.selection.pubkey });
      }
    }
    /* Top 8 reserves by total borrow USD across the recorded markets. */
    all.sort((a, b) => b.totalBorrowUsd - a.totalBorrowUsd);
    const top = all.slice(0, 8);
    const labels = labelKaminoRows(top);
    const rows: BorrowRow[] = top.map((res, i) => {
      return {
        protocol: 'kamino',
        market: labels[i],
        marketId: res.marketPubkey,
        rowId: res.reserve,
        chain: 'Solana',
        borrowApyPct: res.borrowApyPct,
        supplyApyPct: res.supplyApyPct,
        window: 'CURRENT',
        source: 'Kamino public API',
      };
    });
    return {
      value: rows,
      source: 'Kamino public API',
      note:
        rows.length > 0
          ? `Top ${rows.length} Kamino reserves by total borrow USD across ${KAMINO_BORROW_MARKETS.length} recorded markets. Decimals ×100 to percent.`
          : 'Kamino public API answered, but no recorded market carried a borrowApy field — NO DATA, nothing derived.',
    };
  });
}

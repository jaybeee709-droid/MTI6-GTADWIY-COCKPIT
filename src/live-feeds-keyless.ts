/* Live Feeds — keyless public sources only (owner Dec 19, 2026).
 * NO accounts, NO credentials, NO API keys, NO sign-ups: every source
 * below was probe-verified 2026-12-19/20 returning HTTP 200 with
 * Access-Control-Allow-Origin for a browser Origin, no key sent.
 * Fetch-on-demand from the panel; a failed/empty fetch is NO_DATA or
 * ERROR with the reason — never a fabricated value, never $0.
 * CAN_EXECUTE=false: observation only. */
export type FeedState = 'LIVE' | 'NO_DATA' | 'ERROR';
export interface KeylessFeed {
  id: string; label: string; category: string; url: string;
  attribution: string; parse: (j: any) => string | null;
}
export interface FeedReading {
  id: string; label: string; category: string; state: FeedState;
  value: string; attribution: string; fetchedAt: string | null;
}
const num = (v: unknown, d = 2) =>
  typeof v === 'number' && Number.isFinite(v) ? v.toLocaleString('en-US', { maximumFractionDigits: d }) : null;

export const KEYLESS_FEEDS: KeylessFeed[] = [
  { id: 'dexscreener-weth', label: 'DEX price — WETH (Base)', category: 'DEX / Crypto',
    url: 'https://api.dexscreener.com/latest/dex/tokens/0x4200000000000000000000000000000000000006',
    attribution: 'DexScreener public API',
    parse: j => { const p = j?.pairs?.[0]; const v = p ? Number(p.priceUsd) : NaN;
      return Number.isFinite(v) ? `$${num(v)} on ${p.dexId || 'DEX'} (liquidity $${num(p.liquidity?.usd, 0) ?? 'NO_DATA'})` : null; } },
  { id: 'defillama-chains', label: 'Chain TVL leaderboard', category: 'DEX / Crypto',
    url: 'https://api.llama.fi/v2/chains', attribution: 'DefiLlama public API',
    parse: j => Array.isArray(j) && j[0] ? `Top: ${j[0].name} $${num(j[0].tvl / 1e9)}B TVL · ${j.length} chains tracked` : null },
  { id: 'mempool-fees', label: 'Bitcoin network fees', category: 'DEX / Crypto',
    url: 'https://mempool.space/api/v1/fees/recommended', attribution: 'mempool.space public API',
    parse: j => j?.fastestFee != null ? `Fastest ${j.fastestFee} sat/vB · half-hour ${j.halfHourFee} · economy ${j.economyFee}` : null },
  { id: 'hedera-nodes', label: 'Hedera network nodes', category: 'DEX / Crypto',
    url: 'https://mainnet-public.mirrornode.hedera.com/api/v1/network/nodes?limit=1',
    attribution: 'Hedera Mirror Node public API',
    parse: j => j?.nodes?.[0] ? `Node ${j.nodes[0].node_id} · stake ${num(Number(j.nodes[0].stake) / 1e8, 0) ?? 'NO_DATA'} HBAR` : null },
  { id: 'open-meteo-nyc', label: 'Weather — Bronx, NY', category: 'World',
    url: 'https://api.open-meteo.com/v1/forecast?latitude=40.85&longitude=-73.87&current=temperature_2m,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph',
    attribution: 'Open-Meteo (CC BY 4.0)',
    parse: j => j?.current ? `${num(j.current.temperature_2m, 1)}°F · wind ${num(j.current.wind_speed_10m, 1)} mph at ${j.current.time}` : null },
  { id: 'usgs-quakes', label: 'Earthquakes M2.5+ (past day)', category: 'World',
    url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
    attribution: 'USGS Earthquake Hazards Program',
    parse: j => Array.isArray(j?.features) ? (j.features.length
      ? `${j.features.length} quakes · latest M${j.features[0].properties.mag} ${j.features[0].properties.place}`
      : '0 quakes M2.5+ in past day (recorded empty)') : null },
  { id: 'nws-alerts', label: 'US weather alerts (active)', category: 'World',
    url: 'https://api.weather.gov/alerts/active?status=actual', attribution: 'NOAA / National Weather Service',
    parse: j => Array.isArray(j?.features) ? `${j.features.length} active alerts${j.features[0] ? ` · first: ${j.features[0].properties.event}` : ''}` : null },
  { id: 'noaa-tide-battery', label: 'Tide — The Battery, NYC', category: 'World',
    url: 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?date=latest&station=8518750&product=water_level&datum=MLLW&time_zone=gmt&units=english&format=json',
    attribution: 'NOAA CO-OPS station 8518750',
    parse: j => j?.data?.[0] ? `Water level ${j.data[0].v} ft MLLW at ${j.data[0].t} GMT` : null },
  { id: 'frankfurter-fx', label: 'FX rates (USD base)', category: 'Money',
    url: 'https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,JPY',
    attribution: 'Frankfurter / ECB reference rates',
    parse: j => j?.rates ? `€${j.rates.EUR} · £${j.rates.GBP} · ¥${j.rates.JPY} per $1 (${j.date})` : null },
  { id: 'citybikes', label: 'Bike-share networks worldwide', category: 'World',
    url: 'https://api.citybik.es/v2/networks', attribution: 'CityBikes public API',
    parse: j => Array.isArray(j?.networks) ? `${j.networks.length} networks · e.g. ${j.networks[0]?.location?.city ?? 'NO_DATA'}` : null },
  { id: 'gbif', label: 'Species occurrences (GBIF)', category: 'Knowledge',
    url: 'https://api.gbif.org/v1/occurrence/search?limit=1', attribution: 'GBIF public API',
    parse: j => typeof j?.count === 'number' ? `${num(j.count, 0)} occurrence records indexed` : null },
  { id: 'spaceflight-news', label: 'Spaceflight news', category: 'News',
    url: 'https://api.spaceflightnewsapi.net/v4/articles/?limit=3', attribution: 'Spaceflight News API',
    parse: j => j?.results?.[0] ? j.results[0].title : null },
  { id: 'hn-top', label: 'Hacker News top stories', category: 'News',
    url: 'https://hacker-news.firebaseio.com/v0/topstories.json', attribution: 'Hacker News Firebase API',
    parse: j => Array.isArray(j) && j.length ? `${j.length} top stories ranked · #1 id ${j[0]}` : null },
  { id: 'coinbase-btc', label: 'BTC spot — Coinbase', category: 'DEX / Crypto',
    url: 'https://api.coinbase.com/v2/prices/BTC-USD/spot', attribution: 'Coinbase public API',
    parse: j => j?.data?.amount ? `$${num(Number(j.data.amount))} BTC/USD` : null },
  { id: 'kraken-btc', label: 'BTC spot — Kraken', category: 'DEX / Crypto',
    url: 'https://api.kraken.com/0/public/Ticker?pair=XBTUSD', attribution: 'Kraken public API',
    parse: j => { const v = Number(j?.result?.XXBTZUSD?.c?.[0]); return Number.isFinite(v) ? `$${num(v)} BTC/USD` : null; } },
  { id: 'binanceus-btc', label: 'BTC spot — Binance US', category: 'DEX / Crypto',
    url: 'https://api.binance.us/api/v3/ticker/price?symbol=BTCUSD', attribution: 'Binance US public API',
    parse: j => j?.price ? `$${num(Number(j.price))} BTC/USD` : null },
  { id: 'coinpaprika-btc', label: 'BTC market — CoinPaprika', category: 'DEX / Crypto',
    url: 'https://api.coinpaprika.com/v1/tickers/btc-bitcoin', attribution: 'CoinPaprika public API',
    parse: j => j?.quotes?.USD?.price ? `$${num(j.quotes.USD.price)} · rank ${j.rank ?? 'NO_DATA'}` : null },
  { id: 'geckoterminal-base', label: 'Trending pools — Base', category: 'DEX / Crypto',
    url: 'https://api.geckoterminal.com/api/v2/networks/base/trending_pools?page=1', attribution: 'GeckoTerminal public API',
    parse: j => Array.isArray(j?.data) && j.data[0] ? `${j.data.length} trending Base pools · top ${j.data[0].attributes?.name ?? 'NO_DATA'}` : null },
  { id: 'blockstream-tip', label: 'Bitcoin tip height', category: 'DEX / Crypto',
    url: 'https://blockstream.info/api/blocks/tip/height', attribution: 'Blockstream Esplora public API',
    parse: j => typeof j === 'number' ? `Block ${num(j, 0)}` : null },
  { id: 'open-meteo-air', label: 'Air quality — Bronx, NY', category: 'World',
    url: 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=40.85&longitude=-73.87&current=us_aqi', attribution: 'Open-Meteo (CC BY 4.0)',
    parse: j => j?.current?.us_aqi != null ? `US AQI ${j.current.us_aqi} at ${j.current.time}` : null },
  { id: 'iss-position', label: 'ISS position', category: 'World',
    url: 'https://api.wheretheiss.at/v1/satellites/25544', attribution: 'WhereTheISS public API',
    parse: j => j?.latitude != null ? `${num(j.latitude)}°, ${num(j.longitude)}° · ${num(j.altitude, 0)} km up` : null },
  { id: 'treasury-rates', label: 'US Treasury average rates', category: 'Money',
    url: 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates?sort=-record_date&page%5Bsize%5D=1',
    attribution: 'US Treasury Fiscal Data (dated monthly, not live)',
    parse: j => j?.data?.[0] ? `${j.data[0].security_desc}: ${j.data[0].avg_interest_rate_amt}% (${j.data[0].record_date})` : null },
  { id: 'fear-greed', label: 'Crypto Fear & Greed index', category: 'DEX / Crypto',
    url: 'https://api.alternative.me/fng/?limit=1', attribution: 'Alternative.me public API (daily index)',
    parse: j => j?.data?.[0] ? `${j.data[0].value}/100 — ${j.data[0].value_classification}` : null },
  { id: 'jupiter-sol', label: 'SOL spot — Jupiter (Solana DEX)', category: 'DEX / Crypto',
    url: 'https://lite-api.jup.ag/price/v3?ids=So11111111111111111111111111111111111111112', attribution: 'Jupiter public price API',
    parse: j => { const v = j?.So11111111111111111111111111111111111111112?.usdPrice; return Number.isFinite(v) ? `$${num(v)} SOL/USD` : null; } },
  { id: 'goplus-weth-base', label: 'Token safety — WETH on Base (GoPlus)', category: 'DEX / Crypto',
    url: 'https://api.gopluslabs.io/api/v1/token_security/8453?contract_addresses=0x4200000000000000000000000000000000000006', attribution: 'GoPlus public token-security API',
    parse: j => { const r = j?.result?.['0x4200000000000000000000000000000000000006'];
      return r ? `honeypot flag ${r.is_honeypot ?? 'NO_DATA'} · hidden owner ${r.hidden_owner ?? 'NO_DATA'} · buy tax ${r.buy_tax ?? 'NO_DATA'}` : null; } },
  { id: 'honeypot-weth-base', label: 'Honeypot check — WETH on Base', category: 'DEX / Crypto',
    url: 'https://api.honeypot.is/v2/IsHoneypot?address=0x4200000000000000000000000000000000000006&chainID=8453', attribution: 'Honeypot.is public API',
    parse: j => j?.honeypotResult ? `isHoneypot: ${j.honeypotResult.isHoneypot} · holders ${num(j.token?.totalHolders, 0) ?? 'NO_DATA'}` : null },
  { id: 'nasa-eonet', label: 'Natural events — NASA EONET (open)', category: 'World',
    url: 'https://eonet.gsfc.nasa.gov/api/v3/events?limit=3&status=open', attribution: 'NASA EONET public API',
    parse: j => Array.isArray(j?.events) && j.events[0] ? `${j.events[0].title} (${j.events[0].categories?.[0]?.title ?? 'event'})` : null },
  { id: 'noaa-swpc', label: 'Space weather scales — NOAA SWPC', category: 'World',
    url: 'https://services.swpc.noaa.gov/products/noaa-scales.json', attribution: 'NOAA Space Weather Prediction Center',
    parse: j => j?.['0'] ? `R${j['0'].R?.Scale ?? 'NO_DATA'} radio · S${j['0'].S?.Scale ?? 'NO_DATA'} solar · G${j['0'].G?.Scale ?? 'NO_DATA'} geomagnetic (${j['0'].DateStamp})` : null },
  { id: 'snapshot-aave', label: 'Governance space — Aave (Snapshot)', category: 'Knowledge',
    url: 'https://hub.snapshot.org/api/spaces/aave.eth', attribution: 'Snapshot public hub API',
    parse: j => j?.name ? `${j.name} space · network ${j.network ?? 'NO_DATA'}` : null },
  { id: 'raydium-pools', label: 'Solana DEX pools — Raydium', category: 'DEX / Crypto',
    url: 'https://api-v3.raydium.io/pools/info/list?poolType=all&poolSortField=default&sortType=desc&pageSize=1&page=1', attribution: 'Raydium public API',
    parse: j => j?.data?.count != null ? `${num(j.data.count, 0)} pools tracked` : null },
  { id: 'blockscout-eth', label: 'Ethereum explorer stats — Blockscout', category: 'DEX / Crypto',
    url: 'https://eth.blockscout.com/api/v2/stats', attribution: 'Blockscout public API (rate-limited, cache minutes)',
    parse: j => j?.coin_price ? `ETH $${num(Number(j.coin_price))} · avg block ${j.average_block_time ?? 'NO_DATA'}s` : null },
  { id: 'celestrak-stations', label: 'Space stations tracked — CelesTrak', category: 'World',
    url: 'https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=json', attribution: 'CelesTrak public orbital elements',
    parse: j => Array.isArray(j) && j[0] ? `${j.length} station objects · e.g. ${j[0].OBJECT_NAME ?? 'NO_DATA'}` : null },
];

export async function fetchKeylessFeed(f: KeylessFeed, fetchFn: typeof fetch = fetch): Promise<FeedReading> {
  const base = { id: f.id, label: f.label, category: f.category, attribution: f.attribution };
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 12000);
    const r = await fetchFn(f.url, { signal: ctl.signal, headers: { accept: 'application/json' } });
    clearTimeout(t);
    if (!r.ok) return { ...base, state: 'ERROR', value: `HTTP ${r.status} — source answered with an error, no value claimed`, fetchedAt: new Date().toISOString() };
    const v = f.parse(await r.json());
    return v
      ? { ...base, state: 'LIVE', value: v, fetchedAt: new Date().toISOString() }
      : { ...base, state: 'NO_DATA', value: 'Source answered but the expected field was empty — NO_DATA, never guessed', fetchedAt: new Date().toISOString() };
  } catch (e) {
    return { ...base, state: 'ERROR', value: `Fetch failed (${e instanceof Error ? e.name : 'unknown'}) — NO_DATA until it answers`, fetchedAt: null };
  }
}
export const fetchAllKeylessFeeds = (fetchFn: typeof fetch = fetch) =>
  Promise.all(KEYLESS_FEEDS.map(f => fetchKeylessFeed(f, fetchFn)));

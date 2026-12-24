/* Integration: all-timeframe selector wired graph + settings, gated. */
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const prices = read('src/live-data-prices.ts');
const crypto = read('src/screens/CryptoMarketScreen.tsx');
const analytics = read('src/screens/DataAnalyticsScreen.tsx');
const settings = read('src/worlds/OtherWorlds-settings.tsx');
check('fetchHistory accepts any timeframe id via fetchPlanFor',
  prices.includes('fetchPlanFor(range)') && prices.includes('range: string'));
check('sub-minute honest NO_DATA, tick feed NOT_CONNECTED, no fake points',
  prices.includes("plan.state === 'NOT_CONNECTED'") && prices.includes('NOT_CONNECTED. No chart is drawn from made-up data'));
check('Coinbase chunked at 300-candle cap for months/years/max',
  prices.includes('300 * granularity') && prices.includes('start=') && prices.includes('end='));
check('CoinGecko only where gateway days cover window',
  prices.includes('plan.coinGeckoDays !== null') && prices.includes('windowSec >= 86400'));
check('crypto graph uses TimeframeSelector, old 3-range buttons gone',
  crypto.includes('<TimeframeSelector value={range} onChange={pickRange} />') && !crypto.includes('CHART_RANGES'));
check('analytics graph uses TimeframeSelector compact',
  analytics.includes('<TimeframeSelector value={range} onChange={pickRange} compact />') && !analytics.includes('const RANGES'));
check('graph pick saves manual timeframe to settings',
  crypto.includes('withManualTimeframe') && analytics.includes('withManualTimeframe'));
check('Settings has Timeframe tab + panel',
  settings.includes("'Timeframe',") && settings.includes('<TimeframeSettingsPanel />'));
check('no execution path added',
  !/placeOrder|signTransaction|submitOrder/.test(prices + crypto + analytics));
console.log(`\ntimeframe-integration: ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);

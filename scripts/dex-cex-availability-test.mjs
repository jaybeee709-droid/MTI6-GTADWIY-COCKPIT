/* DEX and CEX World rename + faded-inert law (owner Dec 26). */
import { readFileSync } from 'node:fs';
import { makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('dex-cex-availability');
const read = (f) => readFileSync(f, 'utf8');

const types = read('src/app-types.tsx');
check('nav label renamed, id stable', types.includes("id: 'crypto', label: 'DEX and CEX World'"));
check('drawer group renamed', types.includes('DEX AND CEX — ALL TOGETHER'));
check('no user-facing Crypto World label in nav', !types.includes("label: 'Crypto World'"));
const overlay = read('src/worlds/OneMapOverlay.tsx');
check('globe selector renamed, id stable', overlay.includes("id: 'crypto', label: '🌐 DEX AND CEX WORLD GLOBE'"));

const av = read('src/asset-availability.ts');
check('availability law stated', av.includes('fully inert') && av.includes('no paper trade, no alerts, no bots, no analysis'));
check('coin bright only catalogued+leg', av.includes("c.status === 'CATALOGUED' && c.priceLeg === 'keyless-chain'"));
check('feed bright only wired legs', av.includes("feed === 'crypto-chain' || feed === 'finnhub'"));

const ft = read('src/worlds/FixedTimeArenaPanel.tsx');
check('fixed-time faded cannot place/bot', ft.includes('if (!feedWired(asset.feed))') && ft.includes('if (wired) setAsset(a)'));
check('fixed-time faded explain only', ft.includes('faded OFF — tap why'));

const mw = read('src/worlds/MarketsWorld.tsx');
check('markets paper gated', mw.includes('const av = assetAvailability(w.symbol, w.kind);\n    if (!av.wired)'));
check('coin catalog faded inert tap', mw.includes('if (!av.wired) { setCoinNote(av.reason)'));
check('search faded inert', mw.includes('if (av && !av.wired) { setStatus(av.reason); return; }'));
check('derivatives faded off', mw.includes('faded OFF — no exchange hooked up'));

const pd = read('src/worlds/PaperDexArenaPanel.tsx');
check('paper dex buy/sell inert unpriced', (mw + pd).includes('disabled={busy || loading || !px?.price}'));

const sw = read('src/worlds/StocksWorld.tsx');
check('stocks typed ticker inert unwired', sw.includes('stockAvailability(sym)') && sw.includes('faded OFF'));
check('brokerage skip de-linked', sw.includes('faded OFF, not hooked up'));

const cm = read('src/screens/CryptoMarketScreen.tsx');
check('proposal/pocket gated wired+points', cm.includes('coinAv.wired && !!points?.length'));

const globe = read('src/worlds/OneMapCryptoGlobe.tsx');
check('exchange chip faded without priceSource', globe.includes('const wired = !!e.priceSource'));

const tm = read('src/trading-modes-data.ts');
check('six trading modes', ['spot','fixed-time','perps','futures','options','margin'].every((m) => tm.includes(`id: '${m}'`)));
check('fixed-time one mode pocket style', tm.includes('PO Trading — Fixed-Time HIGHER / LOWER (Pocket Option way)') && tm.includes('not the only way'));
check('perps/futures/options/margin faded', (tm.match(/wired: false/g) || []).length === 4);
check('screen ops derived from 58', tm.includes('CRYPTO_WORKSPACES.filter') && tm.includes('SCREEN_OPS'));
check('markets mode selector rendered', mw.includes('data-testid="trading-modes"') && mw.includes('Trading mode selector'));

check('PO Trading named screen', read('src/worlds/FixedTimeArenaPanel.tsx').includes('PO TRADING') && read('src/screens/CryptoWorkspaces-index.tsx').includes('PO Trading — named screen'));
check('PO bot earn board caps ledger', read('src/worlds/FixedTimeArenaPanel.tsx').includes('Bot earn board'));

check('screen ways + bot earn', read('src/screen-ways-data.ts').includes('SCREEN_WAYS') && mw.includes('bots earn paper where a paper engine is wired'));

check('bot learning loop', read('src/bot-learning-data.ts').includes('Auto cut losers') && read('src/worlds/FixedTimeArenaPanel.tsx').includes('Lessons registry'));

check('circle cache button top bar', read('src/app-topbar.tsx').includes('<CacheCircleButton />') && read('src/CacheCircleButton.tsx').includes('cache-circle-button'));
check('cache clear keeps saved data', read('src/CacheCircleButton.tsx').includes('saved PIN, settings and data stay untouched'));

check('country sources registry', read('src/country-sources-data.ts').includes('LICENSED_BILLING_GATE') && read('src/worlds/TownCamerasPanel.tsx').includes('country-sources'));

finish(report);

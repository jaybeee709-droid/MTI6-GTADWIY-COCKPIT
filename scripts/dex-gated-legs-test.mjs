// Lane F — DEX58 gated/no-feed seat legs: OpenRouter inference
// pricing, Celestia DA (Celenium), 5-venue CEX tickers. Parsers,
// null-never-zero, malformed→null, rendered-in-shell pins,
// classification/counts unchanged (53+2+3+0).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const g = await loadBundled('src/live-data-gated.ts', 'live-data-gated');
const shells = await loadBundled('src/dex58-seat-shells.ts', 'dex58-shells-f');
const immersive = await loadBundled('src/dex58-immersive.ts', 'dex58-immersive-f');
const { check, report } = makeChecks('DEX gated legs (Lane F)');

/* OpenRouter */
const ai = g.parseOpenRouterModels({ data: [
  { id: 'a/cheap', name: 'Cheap', context_length: 128000, pricing: { prompt: '0.0000001', completion: '0.0000002' } },
  { id: 'b/pricey', name: 'Pricey', pricing: { prompt: '0.00001', completion: '0.00004' } },
  { id: 'c/free:free', name: 'Free', pricing: { prompt: '0', completion: '0' } },
  { id: 'd/noprice', name: 'NoPrice' },
  { nope: true },
] });
check('ai counts total/priced/free', ai.totalModels === 4 && ai.pricedModels === 2 && ai.freeModels === 1, JSON.stringify(ai));
check('ai cheapest first, per-1M arithmetic', ai.rows.length === 2 && ai.rows[0].id === 'a/cheap' && Math.abs(ai.rows[0].promptUsdPer1M - 0.1) < 1e-9);
check('ai missing context null never zero', ai.rows[1].contextLength === null);
check('ai malformed → null, answered-empty is value',
  g.parseOpenRouterModels(null) === null && g.parseOpenRouterModels({}) === null &&
  g.parseOpenRouterModels({ data: [] }).totalModels === 0);

/* Celenium */
const head = g.parseCeleniumHead({ chain_id: 'celestia', last_height: 16824065, last_time: '2026-12-15T08:52:23Z', total_blobs_size: 4787232411604, total_namespaces: 1104, total_validators: 319, synced: true });
check('da head parsed', head.chainId === 'celestia' && head.lastHeight === 16824065 && head.synced === true);
check('da missing fields null never zero', g.parseCeleniumHead({}).lastHeight === null && g.parseCeleniumHead(null) === null);
const blobs = g.parseCeleniumBlobs([{ height: 10, size: 375, time: 't' }, { height: 9 }]);
check('da blobs parsed + null-safe', blobs.length === 2 && blobs[0].size === 375 && blobs[1].size === null);
check('da blobs malformed → null', g.parseCeleniumBlobs({}) === null);

/* CEX tickers */
check('coinbase ticker', g.parseCoinbaseTicker({ price: '44564.11', bid: '44564.1', ask: '44564.11' }).last === 44564.11);
check('kraken ticker', g.parseKrakenTicker({ result: { XXBTZUSD: { c: ['44569.1'], b: ['44569'], a: ['44569.1'] } } }).bid === 44569);
check('binance ticker bid/ask UNKNOWN never zero', (() => { const r = g.parseBinanceTicker({ price: '44606.66' }); return r.last === 44606.66 && r.bid === null && r.ask === null; })());
check('okx ticker', g.parseOkxTicker({ data: [{ last: '44604.8', bidPx: '44604.8', askPx: '44604.9' }] }).ask === 44604.9);
check('gemini ticker', g.parseGeminiTicker({ last: '44555.63', bid: '44520', ask: '44551.53' }).last === 44555.63);
check('ticker malformed → null', g.parseOkxTicker({ data: [] }) === null && g.parseKrakenTicker({}) === null && g.parseCoinbaseTicker(null) === null);

/* Classification / counts unchanged */
const part = immersive.dex58Partition();
check('partition still 53+2+3+0=58', part.liveLeg === 53 && part.structured === 2 && part.gatedOrNoFeed === 3 && part.noLiveLeg === 0 && part.total === 58, JSON.stringify(part));
check('seats still gated/no-feed', part.seats.GATED.join() === 'ai-compute,modular' && part.seats.NO_FEED.join() === 'cex-intelligence');
check('shell violations empty + flip evidence names owner ruling',
  shells.dex58SeatShellViolations().length === 0 &&
  Object.values(shells.DEX58_SEAT_SHELLS).every((s) => /Owner ruling/.test(s.flipEvidence[0])));

/* Source pins */
const mod = readFileSync(path.join(WORKTREE, 'src/live-data-gated.ts'), 'utf8');
check('governed fetchers, FREE_WITH_LIMITS, no key/sign/order surface',
  (mod.match(/governed</g) || []).length === 3 && mod.includes('FREE_WITH_LIMITS') &&
  !/api[_-]?key|private_key|sign\(|place_order/i.test(mod));
check('probe evidence + blocked legs recorded',
  mod.includes('936,208') && mod.includes('CORS-absent') && mod.includes('L2Beat') && mod.includes('trust_score'));
const panel = readFileSync(path.join(WORKTREE, 'src/screens/Dex58GatedLegPanel.tsx'), 'utf8');
check('panel seat-scoped, provenance, 44px, classification copy',
  panel.includes("id !== 'ai-compute'") && panel.includes('ProvenanceChip') &&
  panel.includes('min-h-[44px]') && panel.includes('53+2+3+0'));
const detail = readFileSync(path.join(WORKTREE, 'src/screens/CryptoWorkspaces-detail.tsx'), 'utf8');
check('panel mounted once in WorkspaceDetail', (detail.match(/<Dex58GatedLegPanel/g) || []).length === 1);

report();

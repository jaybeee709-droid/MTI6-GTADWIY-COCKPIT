// Options live leg (Lane 32): Deribit DVOL + book-summary parsers,
// client filter, null-never-zero, malformed→null, source pins.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, WORKTREE } from './workforce-test-helpers.mjs';

const {
  parseDeribitDvol, parseOptionInstrument, parseDeribitOptionBook,
  filterOptionRows, optionExpiryMs,
} = await loadBundled('src/live-data-options.ts', 'live-data-options');
const { check, report } = makeChecks('Options leg (Deribit DVOL + chain)');

/* DVOL */
const dvol = parseDeribitDvol('BTC', { result: { data: [[2000, 1, 2, 0, 67.5], [1000, 1, 2, 0, 66.0], ['x', 1, 2, 0, 1]] } });
check('dvol latest/window/change from sorted closes', dvol.latest === 67.5 && dvol.windowStart === 66.0 && dvol.changePoints === 1.5 && dvol.points === 2 && dvol.lastTs === 2000);
check('dvol malformed → null', parseDeribitDvol('BTC', null) === null && parseDeribitDvol('BTC', { result: {} }) === null);
const dvolEmpty = parseDeribitDvol('ETH', { result: { data: [] } });
check('dvol answered-empty is a value, latest UNKNOWN never zero', dvolEmpty !== null && dvolEmpty.latest === null && dvolEmpty.changePoints === null && dvolEmpty.points === 0);

/* Instrument + book */
check('instrument parse', JSON.stringify(parseOptionInstrument('BTC-18DEC26-50000-C')) === JSON.stringify({ expiry: '18DEC26', strike: 50000, type: 'C' }));
check('instrument malformed → null', parseOptionInstrument('BTC-PERPETUAL') === null);
check('expiry ms parse + refuse', optionExpiryMs('18DEC26') === Date.UTC(2026, 11, 18) && optionExpiryMs('99XXX99') === null);
const book = parseDeribitOptionBook({ result: [
  { instrument_name: 'BTC-18DEC26-50000-C', mark_iv: 78.75, open_interest: 1104.4, volume: 407.2, bid_price: 0.0012, ask_price: 0.0015, mark_price: 0.00124, underlying_price: 44139.68 },
  { instrument_name: 'BTC-18DEC26-40000-P' },
  { instrument_name: 'BTC-25DEC26-50000-C', mark_iv: 80 },
  { instrument_name: 'BTC-PERPETUAL', mark_iv: 1 },
  { nope: true },
] });
check('book rows parsed, non-option dropped', book.length === 3);
check('missing fields null never zero', book[1].markIv === null && book[1].openInterest === null && book[1].markPrice === null);
check('book malformed → null', parseDeribitOptionBook({}) === null && parseDeribitOptionBook(null) === null);

/* Client filter */
const all = filterOptionRows(book);
check('filter nearest expiry only, strike-sorted', all.nearestExpiry === '18DEC26' && all.expiryCount === 2 && all.rows.length === 2 && all.rows[0].strike === 40000);
check('filter calls only', filterOptionRows(book, { type: 'C' }).rows.length === 1);
check('filter cap honoured', filterOptionRows(book, { cap: 1 }).rows.length === 1);
check('filter empty is value', filterOptionRows([]).rows.length === 0 && filterOptionRows([]).nearestExpiry === null);

/* Source pins */
const panel = readFileSync(path.join(WORKTREE, 'src/screens/Cw6DepthPanel.tsx'), 'utf8');
check('panel mounts OptionsStrip only on options seat', panel.includes("id === 'options' && <OptionsStrip />"));
check('panel client filter chips 44px + provenance', panel.includes('min-h-[44px]') && panel.includes('ProvenanceChip') && panel.includes('CALLS'));
const mod = readFileSync(path.join(WORKTREE, 'src/live-data-options.ts'), 'utf8');
check('governed fetch, no key/sign/execute surface', mod.includes("governed<OptionsObs>") && !/api[_-]?key|private|sign\(|place_order|buy\(|sell\(/i.test(mod));
check('probe evidence recorded in module', mod.includes('LIVE-PROBED') && mod.includes('2026-12-15') && mod.includes('FREE_WITH_LIMITS'));
const leg = readFileSync(path.join(WORKTREE, 'src/cw6-routing-derivatives.ts'), 'utf8');
check('leg flipped LIVE_CAPABLE naming Deribit', /options-chain'.*LIVE_CAPABLE.*Deribit/.test(leg));

report();

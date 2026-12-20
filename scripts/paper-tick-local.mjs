// Local paper tick runner (owner Dec 19: 12 teams, STAR referee,
// $60 PAPER each -> $2,000 goal, small increments). PAPER ONLY:
// CAN_EXECUTE=false, no real money/orders/wallet/signing.
// Replays the recorded seed tick from docs/PAPER-SEASON-60-TO-2000-
// SEED.json, then runs ONE new tick on a fresh keyless CoinGecko
// snapshot (same source/shape the server ledger requires; stale or
// missing price = NO_DATA, no fill). Writes the tick record to
// docs/PAPER-SEASON-60-TO-2000-TICK2.json. Server Blobs state is
// NOT touched — this is a local evidence record; the preview panel
// auto-tick remains the live ledger driver.
import { readFileSync, writeFileSync } from 'node:fs';
import { newPaperSeason, runPaperTick, paperBoard, validatePaperSeason, freshPaperPrice, PAPER_IDS, PAPER_TICK_MIN_MS } from '../netlify/functions/mti6-paper-arena.mjs';

const seed = JSON.parse(readFileSync(new URL('../docs/PAPER-SEASON-60-TO-2000-SEED.json', import.meta.url), 'utf8'));
const state = newPaperSeason(new Date(seed.seededAt));
const seedDecisions = runPaperTick(state, seed.prices, new Date(seed.seededAt));
const seedBoard = paperBoard(state, seed.prices, new Date(seed.seededAt)).arenaA.board;
const replayOk = seedBoard.every((row, i) => row.bot === seed.board[i]?.bot && row.equityUsd === seed.board[i]?.equityUsd);
if (!replayOk) { console.error('SEED REPLAY MISMATCH — refusing to tick on a divergent ledger'); process.exit(1); }
console.log(`seed replay OK (${seedDecisions.filter(d => d.arena === 'A' && d.action === 'PAPER_FILLED').length} Arena A fills reproduced)`);

const ids = Object.values(PAPER_IDS).join(',');
const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true`;
const res = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
if (!res.ok) { console.error(`CoinGecko HTTP ${res.status} — NO_DATA, no tick recorded`); process.exit(1); }
const data = await res.json();
const now = new Date(); const prices = {};
for (const [sym, id] of Object.entries(PAPER_IDS)) {
  const row = data?.[id];
  const updatedAt = Number.isFinite(row?.last_updated_at) ? row.last_updated_at * 1000 : null;
  const fresh = updatedAt !== null && now.getTime() - updatedAt <= 15 * 60 * 1000 && now.getTime() - updatedAt >= -5000;
  prices[sym] = { symbol: sym, price: Number.isFinite(row?.usd) ? row.usd : null,
    change24h: Number.isFinite(row?.usd_24h_change) ? row.usd_24h_change : null,
    source: 'CoinGecko', status: fresh && Number.isFinite(row?.usd) ? 'LIVE' : 'STALE',
    updatedAt, fetchedAt: now.getTime() };
}
if (now.getTime() - Date.parse(seed.seededAt) < PAPER_TICK_MIN_MS) { console.error('TICK_RATE_LIMITED — 10 min spacing'); process.exit(1); }
if (Object.keys(PAPER_IDS).some(sym => freshPaperPrice(prices[sym], now) === null)) { console.error('STALE/MISSING price — NO_DATA, no tick recorded'); process.exit(1); }
const decisions = runPaperTick(state, prices, now);
const valid = validatePaperSeason(state);
if (!valid.ok) { console.error('TICK INVALID FAIL-CLOSED', valid.reasons); process.exit(1); }
const board = paperBoard(state, prices, now);
const record = {
  tick: state.tickSeq, tickedAt: now.toISOString(), referee: 'STAR',
  startUsd: 60, goalUsd: 2000, label: 'PAPER', canExecute: false, realMoney: false,
  seedReplay: 'OK — seed tick reproduced exactly before ticking',
  valid, prices,
  decisions, decisionsArenaA: decisions.filter(d => d.arena === 'A'),
  board: board.arenaA.board, arenaB: board.arenaB, trades: board.arenaA.trades,
  priceFreshness: board.priceFreshness, nextTickEarliestAt: board.nextTickEarliestAt,
  state,
  note: 'Local evidence tick; server Blobs ledger untouched. Winner = first team to $2,000 PAPER; leader meanwhile is scored P&L.',
};
writeFileSync(new URL('../docs/PAPER-SEASON-60-TO-2000-TICK2.json', import.meta.url), JSON.stringify(record, null, 2) + '\n');
for (const r of record.board) console.log(`${r.rank ?? '—'} ${r.bot} equity $${r.equityUsd ?? 'NO_DATA'} PAPER pnl ${r.pnlUsd ?? 'NO_DATA'} positions ${r.openPositions}`);
console.log(`tick ${state.tickSeq} recorded, valid=${valid.ok}`);

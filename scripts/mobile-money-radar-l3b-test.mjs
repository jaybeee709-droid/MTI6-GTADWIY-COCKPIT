// Mobile Money Radar L3 Slice B1: manual BTC/ETH/SOL scan,
// canonical thresholds/guard/caps/ageing, mint LIVE/CACHED only,
// failed scans mint zero + baseline preserved, no dispatch/execution.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const scan = await loadBundled('mobile/src/data/moneyRadarScan.ts', 'mobile-money-radar-l3b');
const { check, report } = makeChecks('mobile-money-radar-l3b');

let changes = { bitcoin: 12, ethereum: -6, solana: 2, dogecoin: 50 };
let calls = 0;
const okFetcher = async () => {
  calls += 1;
  const prices = {};
  for (const [id, change24h] of Object.entries(changes)) prices[id] = { usd: 100, change24h };
  return { json: async () => ({ ok: true, data: { prices } }) };
};
const authFetcher = async () => {
  calls += 1;
  return { json: async () => ({ ok: false, error: { code: 'AUTH_REQUIRED', message: 'No key.' } }) };
};
const reset = () => { scan.clearRadarScanSession(); scan.clearMoneyRadarSession(); calls = 0; };

reset();
check('no scan yet is null, not measured zero', scan.readScanState(1_000).lastScan === null);

const t0 = 10_000_000;
const first = await scan.runManualScan({ fetcher: okFetcher, now: t0, forceRefresh: true });
check('>=5% mints, <5% quiet, DOGE out of scope', first.minted.length === 2 && first.minted.every((s) => ['BTC', 'ETH'].includes(s.asset)));
check('>=10% HOT, -6% DECLINING', first.minted.find((s) => s.asset === 'BTC').boardState === 'HOT' && first.minted.find((s) => s.asset === 'ETH').boardState === 'DECLINING');
check('evidence/OBSERVED/attribution, dispatch 0, execution DISABLED',
  first.minted[0].evidenceCount === 2 && first.minted[0].supportStatus === 'OBSERVED' &&
  first.minted[0].evidence[0].includes('Powered by CoinGecko') && first.dispatched === 0 && first.execution === 'DISABLED');
check('candidates DISCOVERED/UNVERIFIED, no return fields',
  first.candidates.length === 2 && first.candidates.every((c) => c.status === 'DISCOVERED' && c.verification === 'UNVERIFIED' && !('return' in c) && !('apy' in c)));
check('session-only labelled', first.storageState === 'SESSION_ONLY_NOT_PERSISTED');

// Baseline guard: same changes again (forced refresh) stays quiet.
const again = await scan.runManualScan({ fetcher: okFetcher, now: t0 + 60_000, forceRefresh: true });
check('baseline guard: re-scan inside 1 point mints zero', again.minted.length === 0 && again.signals.length === 2);

// >=1-point shift mints again; CACHED observation may mint.
changes = { ...changes, bitcoin: 13.5 };
const shifted = await scan.runManualScan({ fetcher: okFetcher, now: t0 + 120_000, forceRefresh: true });
check('>=1-point shift mints again', shifted.minted.length === 1 && shifted.minted[0].asset === 'BTC');

// Failed scan after TTL: STALE, zero mint, baseline preserved.
changes = { bitcoin: 20, ethereum: -20, solana: 20 };
const failed = await scan.runManualScan({ fetcher: authFetcher, now: t0 + 120_000 + 5 * 60_000 + 1, forceRefresh: true });
check('STALE/AUTH_REQUIRED scan mints zero, attempt recorded',
  failed.read.freshness === 'STALE' && failed.minted.length === 0 && failed.lastScan.code === 'AUTH_REQUIRED');
const afterFail = await scan.runManualScan({ fetcher: okFetcher, now: t0 + 600_000, forceRefresh: true });
check('baseline preserved across failed scan (20 vs 13.5 mints)', afterFail.minted.some((s) => s.asset === 'BTC'));

// NO_DATA + QUOTA mint zero.
reset();
const noData = await scan.runManualScan({ fetcher: authFetcher, now: 20_000_000, forceRefresh: true });
check('AUTH_REQUIRED/NO_DATA scan mints zero', noData.read.freshness === 'NO_DATA' && noData.minted.length === 0 && noData.signals.length === 0);
calls = 0;
const quota = await scan.runManualScan({ fetcher: okFetcher, now: 21_000_000, forceRefresh: true, limits: { monthlyBudget: 0, perMinute: 50 } });
check('QUOTA_EXHAUSTED mints zero, no network', quota.read.code === 'QUOTA_EXHAUSTED' && quota.minted.length === 0 && calls === 0);

// Ageing + dismiss + caps constants.
const sig = { id: 'x', boardState: 'HOT', observedAt: 0 };
check('board ageing 7/30 days', scan.boardStateAt(sig, 8 * 86_400_000) === 'STALE' && scan.boardStateAt(sig, 31 * 86_400_000) === 'EXPIRED' && scan.boardStateAt(sig, 86_400_000) === 'HOT');
check('caps 300/20, dispatch structurally 0', scan.MAX_SIGNALS === 300 && scan.MAX_SCAN_HISTORY === 20 && scan.DISPATCH_PER_SCAN === 0);
reset();
changes = { bitcoin: 12, ethereum: 0, solana: 0 };
const one = await scan.runManualScan({ fetcher: okFetcher, now: 30_000_000, forceRefresh: true });
const dismissed = scan.dismissSignal(one.signals[0].id, 30_000_001);
check('dismiss removes signal from board', one.signals.length === 1 && dismissed.signals.length === 0);

// Source audit: slice A transport only, no direct provider/execution.
const src = readFileSync('mobile/src/data/moneyRadarScan.ts', 'utf8');
check('no direct provider URL / execution import', !src.includes('api.coingecko.com') && !src.includes('transaction-preparation') && !src.includes('canExecute'));
const screen = readFileSync('mobile/src/screens/BotOperationsScreen.tsx', 'utf8');
check('screen manual scan, no buy/sell affordance', screen.includes('RUN MANUAL SCAN') && !/\b(BUY|SELL|TRADE|SEND)\b/.test(screen));

finish(report);

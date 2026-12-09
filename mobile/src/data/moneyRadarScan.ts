/**
 * Mobile Money Radar L3 Slice B1 — manual price-signal scan.
 *
 * One explicit tap = one scan over the Slice A proxy price read.
 * Canonical web price rules preserved: BTC/ETH/SOL only, source-
 * reported 24h change >=5% mints PRICE_SURGE/PRICE_DROP, >=10%
 * HOT (otherwise GROWING/DECLINING), and the 1-point baseline
 * guard keeps re-scans quiet. Caps 300 signals / 20 history,
 * board ageing >7d STALE, >30d EXPIRED.
 *
 * Minting rule: only LIVE/CACHED observations with no failure
 * code mint. STALE/NO_DATA/AUTH_REQUIRED/QUOTA_EXHAUSTED/
 * GATE_REFUSED scans record the attempt, mint zero, and never
 * overwrite the baseline.
 *
 * Candidates are a derived read view only, DISCOVERED /
 * UNVERIFIED in wording: no pipeline record, no return/APY,
 * no dispatch (0 by design, Runtime HOLD), no execution path.
 * State lives through the Lane B adapter seam (records):
 * PERSISTED_NATIVE where expo-sqlite opened on-device, honest
 * SESSION_ONLY_NOT_PERSISTED fallback where it did not.
 *
 * Named debt: signal/board type shapes mirror the canonical web
 * vocabulary (src/money-radar-types.ts) locally because that
 * module is entangled with web stores; no canonical data copied.
 */
import { layerStatus, storageDelete, storageGet, storageSet } from '../storage/adapter';
import {
  ATTRIBUTION,
  clearMoneyRadarSession,
  fetchPrices,
  type FetchPricesOptions,
  type Freshness,
  type MoneyRadarRead,
} from './moneyRadar';

export { clearMoneyRadarSession };

export const SCAN_SYMBOLS = ['BTC', 'ETH', 'SOL'] as const;
export const MINT_THRESHOLD_PCT = 5;
export const HOT_THRESHOLD_PCT = 10;
export const BASELINE_GUARD_POINTS = 1;
export const MAX_SIGNALS = 300;
export const MAX_SCAN_HISTORY = 20;
export const DISPATCH_PER_SCAN = 0;

export type BoardState = 'HOT' | 'GROWING' | 'DECLINING' | 'STALE' | 'EXPIRED';

export interface RadarSignal {
  id: string;
  signalType: 'PRICE_SURGE' | 'PRICE_DROP';
  source: string;
  asset: string;
  boardState: 'HOT' | 'GROWING' | 'DECLINING';
  observedAt: number;
  evidence: string[];
  evidenceCount: 2;
  sourceCount: 1;
  supportStatus: 'OBSERVED';
  freshness: Freshness;
}

export interface ScanHistoryEntry {
  kind: 'SCAN';
  at: number;
  freshness: Freshness;
  code: string | null;
  newSignals: number;
  totalSignals: number;
  dispatched: 0;
  note: string;
}

export interface RadarCandidateView {
  asset: string;
  status: 'DISCOVERED';
  verification: 'UNVERIFIED';
  boardState: BoardState;
  signalIds: string[];
  evidenceCount: number;
  freshness: Freshness;
}

export interface ScanState {
  /** null = no scan run yet (not a measured zero). */
  lastScan: ScanHistoryEntry | null;
  history: ScanHistoryEntry[];
  signals: RadarSignal[];
  candidates: RadarCandidateView[];
  storageState: string;
  attribution: string;
  execution: 'DISABLED';
  dispatched: 0;
}

export interface ScanResult extends ScanState {
  read: MoneyRadarRead;
  minted: RadarSignal[];
}

const SIGNALS_KEY = 'money-radar:signals:v1';
const HISTORY_KEY = 'money-radar:scan-history:v1';
const BASELINE_KEY = 'money-radar:baseline:v1';

type Baseline = Record<string, { price: number; change24h: number | null }>;

function readJson<T>(key: string): T | null {
  try {
    const raw = storageGet('records', key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function writeJson(key: string, value: unknown): void {
  storageSet('records', key, JSON.stringify(value));
}

export function boardStateAt(signal: RadarSignal, now: number): BoardState {
  const ageDays = (now - signal.observedAt) / 86_400_000;
  if (ageDays > 30) return 'EXPIRED';
  if (ageDays > 7) return 'STALE';
  return signal.boardState;
}

function loadSignals(): RadarSignal[] {
  const parsed = readJson<RadarSignal[]>(SIGNALS_KEY);
  return Array.isArray(parsed) ? parsed.filter((s) => s && typeof s.id === 'string') : [];
}
function loadHistory(): ScanHistoryEntry[] {
  const parsed = readJson<ScanHistoryEntry[]>(HISTORY_KEY);
  return Array.isArray(parsed) ? parsed.filter((e) => e && typeof e.at === 'number') : [];
}

export function readScanState(now: number = Date.now()): ScanState {
  const signals = loadSignals();
  const history = loadHistory();
  const byAsset = new Map<string, RadarSignal[]>();
  for (const s of signals) byAsset.set(s.asset, [...(byAsset.get(s.asset) ?? []), s]);
  const candidates: RadarCandidateView[] = [...byAsset.entries()].map(([asset, rows]) => ({
    asset,
    status: 'DISCOVERED',
    verification: 'UNVERIFIED',
    boardState: boardStateAt(rows[0], now),
    signalIds: rows.map((r) => r.id),
    evidenceCount: rows.reduce((n, r) => n + r.evidenceCount, 0),
    freshness: rows[0].freshness,
  }));
  return {
    lastScan: history[0] ?? null,
    history,
    signals,
    candidates,
    storageState: layerStatus('records').state,
    attribution: ATTRIBUTION,
    execution: 'DISABLED',
    dispatched: 0,
  };
}

/** Board action only: removes one signal from the session list.
 * Baseline stands, so a persisting move may surface again. */
export function dismissSignal(id: string, now: number = Date.now()): ScanState {
  writeJson(SIGNALS_KEY, loadSignals().filter((s) => s.id !== id).slice(0, MAX_SIGNALS));
  return readScanState(now);
}

export function clearRadarScanSession(): void {
  storageDelete('records', SIGNALS_KEY);
  storageDelete('records', HISTORY_KEY);
  storageDelete('records', BASELINE_KEY);
}

export async function runManualScan(options: FetchPricesOptions = {}): Promise<ScanResult> {
  const now = options.now ?? Date.now();
  const read = await fetchPrices(options);
  const eligible =
    (read.freshness === 'LIVE' || read.freshness === 'CACHED') && read.code === null;
  const minted: RadarSignal[] = [];

  if (eligible) {
    const baseline: Baseline = readJson<Baseline>(BASELINE_KEY) ?? {};
    const nextBaseline: Baseline = { ...baseline };
    const at = read.fetchedAt ?? now;
    for (const sym of SCAN_SYMBOLS) {
      const row = read.prices.find((p) => p.symbol === sym);
      if (!row) continue;
      nextBaseline[sym] = { price: row.priceUsd, change24h: row.change24h };
      const change = row.change24h;
      if (change === null || Math.abs(change) < MINT_THRESHOLD_PCT) continue;
      const prev = baseline[sym]?.change24h;
      if (prev !== undefined && prev !== null && Math.abs(change - prev) < BASELINE_GUARD_POINTS) continue;
      minted.push({
        id: `radar-${change >= 0 ? 'price-surge' : 'price-drop'}-${sym.toLowerCase()}-${at}`,
        signalType: change >= 0 ? 'PRICE_SURGE' : 'PRICE_DROP',
        source: read.source ?? 'CoinGecko via preview proxy',
        asset: sym,
        boardState: Math.abs(change) >= HOT_THRESHOLD_PCT ? 'HOT' : change >= 0 ? 'GROWING' : 'DECLINING',
        observedAt: at,
        evidence: [
          `${read.source ?? 'Price read'} reports ${sym} at $${row.priceUsd.toLocaleString('en-US')} with a 24h change of ${change >= 0 ? '+' : ''}${change.toFixed(2)}% (${read.freshness}, fetched ${new Date(at).toISOString()}). ${ATTRIBUTION}.`,
          'A source-reported market move — intelligence for review, never an instruction the platform acts on.',
        ],
        evidenceCount: 2,
        sourceCount: 1,
        supportStatus: 'OBSERVED',
        freshness: read.freshness,
      });
    }
    writeJson(BASELINE_KEY, nextBaseline);
    if (minted.length > 0) {
      writeJson(SIGNALS_KEY, [...minted, ...loadSignals()].slice(0, MAX_SIGNALS));
    }
  }

  const entry: ScanHistoryEntry = {
    kind: 'SCAN',
    at: now,
    freshness: read.freshness,
    code: read.code,
    newSignals: minted.length,
    totalSignals: loadSignals().length,
    dispatched: 0,
    note: eligible
      ? minted.length > 0
        ? `Manual scan minted ${minted.length} signal(s) from a ${read.freshness} observation.`
        : `Manual scan ran on a ${read.freshness} observation; no move crossed the threshold/guard.`
      : `Manual scan attempt recorded (${read.code ?? read.freshness}); zero minted, baseline preserved.`,
  };
  writeJson(HISTORY_KEY, [entry, ...loadHistory()].slice(0, MAX_SCAN_HISTORY));
  return { ...readScanState(now), read, minted };
}

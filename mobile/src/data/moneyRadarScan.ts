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
 * Wave 8 depth (observation integrity): stored records are
 * re-validated at read time, not trusted because they sit in
 * storage. A signal that could not have minted here — STALE/
 * NO_DATA freshness, an out-of-scope asset, a board/signal-type
 * mismatch, a future timestamp, or a return/APY/score field —
 * is quarantined: excluded from signals/candidates and counted
 * in quarantinedRecords, never silently shown as an observation.
 * Candidates derive board/freshness from the NEWEST signal per
 * asset (storage order is not evidence). Scan history with a
 * nonzero dispatch is likewise quarantined (dispatch is 0).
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
  /** Stored signal/history records that failed read-time
   * validation and were excluded (measured, never hidden). */
  quarantinedRecords: number;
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

/* Fields an observation record must never carry: a numeric
 * return/APY/score would be a figure the evidence does not
 * carry, so its presence quarantines the whole record. */
const FORBIDDEN_KEYS = new Set([
  'return', 'returns', 'apy', 'apr', 'yield', 'score', 'rating',
  'weight', 'probability', 'expectedreturn', 'expectedgross',
  'profit', 'pnl', 'winrate', 'confidence',
]);
export function hasForbiddenObservationKey(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some(hasForbiddenObservationKey);
  return Object.entries(value as Record<string, unknown>).some(
    ([k, v]) =>
      FORBIDDEN_KEYS.has(k.toLowerCase().replace(/[^a-z]/g, '')) ||
      hasForbiddenObservationKey(v),
  );
}

function isRadarSignal(value: unknown): value is RadarSignal {
  if (!value || typeof value !== 'object' || hasForbiddenObservationKey(value)) return false;
  const s = value as Record<string, unknown>;
  const boardOk =
    s.signalType === 'PRICE_SURGE'
      ? s.boardState === 'HOT' || s.boardState === 'GROWING'
      : s.signalType === 'PRICE_DROP'
        ? s.boardState === 'HOT' || s.boardState === 'DECLINING'
        : false;
  return (
    typeof s.id === 'string' && s.id.length > 0 &&
    typeof s.source === 'string' && s.source.length > 0 &&
    (SCAN_SYMBOLS as readonly string[]).includes(s.asset as string) &&
    boardOk &&
    typeof s.observedAt === 'number' && Number.isFinite(s.observedAt) && s.observedAt > 0 &&
    Array.isArray(s.evidence) && s.evidence.length > 0 &&
    s.evidence.every((e) => typeof e === 'string' && e.length > 0) &&
    s.evidenceCount === 2 && s.sourceCount === 1 &&
    s.supportStatus === 'OBSERVED' &&
    /* Mint rule at the read boundary too: only LIVE/CACHED
     * observations mint, so STALE/NO_DATA freshness on a stored
     * signal means it did not mint here. */
    (s.freshness === 'LIVE' || s.freshness === 'CACHED')
  );
}

function isScanHistoryEntry(value: unknown): value is ScanHistoryEntry {
  if (!value || typeof value !== 'object' || hasForbiddenObservationKey(value)) return false;
  const e = value as Record<string, unknown>;
  return (
    e.kind === 'SCAN' &&
    typeof e.at === 'number' && Number.isFinite(e.at) && e.at > 0 &&
    ['LIVE', 'CACHED', 'STALE', 'NO_DATA'].includes(e.freshness as string) &&
    (e.code === null || typeof e.code === 'string') &&
    Number.isInteger(e.newSignals) && (e.newSignals as number) >= 0 &&
    Number.isInteger(e.totalSignals) && (e.totalSignals as number) >= 0 &&
    e.dispatched === 0 &&
    typeof e.note === 'string'
  );
}

interface SignalStore { signals: RadarSignal[]; quarantined: number }
function loadSignalStore(now?: number): SignalStore {
  const parsed = readJson<unknown[]>(SIGNALS_KEY);
  if (!Array.isArray(parsed)) return { signals: [], quarantined: 0 };
  const valid = parsed.filter(isRadarSignal);
  /* A future-dated observation has not happened; quarantine it
   * at read time rather than ageing it as HOT/LIVE. */
  const present = now === undefined ? valid : valid.filter((s) => s.observedAt <= now);
  const sorted = [...present].sort(
    (a, b) => b.observedAt - a.observedAt || a.id.localeCompare(b.id),
  );
  const seen = new Set<string>();
  const deduped = sorted.filter((s) => (seen.has(s.id) ? false : (seen.add(s.id), true)));
  return { signals: deduped, quarantined: parsed.length - deduped.length };
}
function loadSignals(now?: number): RadarSignal[] {
  return loadSignalStore(now).signals;
}
interface HistoryStore { history: ScanHistoryEntry[]; quarantined: number }
function loadHistoryStore(): HistoryStore {
  const parsed = readJson<unknown[]>(HISTORY_KEY);
  if (!Array.isArray(parsed)) return { history: [], quarantined: 0 };
  const history = parsed.filter(isScanHistoryEntry);
  return { history, quarantined: parsed.length - history.length };
}
function loadHistory(): ScanHistoryEntry[] {
  return loadHistoryStore().history;
}

export function readScanState(now: number = Date.now()): ScanState {
  const signalStore = loadSignalStore(now);
  const historyStore = loadHistoryStore();
  const signals = signalStore.signals; // newest first, validated
  const history = historyStore.history;
  const byAsset = new Map<string, RadarSignal[]>();
  for (const s of signals) byAsset.set(s.asset, [...(byAsset.get(s.asset) ?? []), s]);
  /* rows are newest-first, so board/freshness come from the
   * newest observation per asset — an older HOT/LIVE row can
   * never mask a newer DECLINING/CACHED one (or vice versa). */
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
    quarantinedRecords: signalStore.quarantined + historyStore.quarantined,
  };
}

/** Honesty guard over a read state (checker surface): every
 * shown signal could have minted here, every candidate is
 * DISCOVERED/UNVERIFIED with LIVE/CACHED origin, dispatch is
 * structurally 0, and no return/APY/score field is carried. */
export function moneyRadarObservationViolations(
  state: ScanState = readScanState(),
): string[] {
  const bad: string[] = [];
  if (state.dispatched !== 0 || DISPATCH_PER_SCAN !== 0) bad.push('dispatch-not-zero');
  if (state.execution !== 'DISABLED') bad.push('execution-not-disabled');
  for (const s of state.signals) {
    if (!isRadarSignal(s)) bad.push(`signal-not-mintable:${s.id}`);
  }
  for (const c of state.candidates) {
    if (c.status !== 'DISCOVERED' || c.verification !== 'UNVERIFIED')
      bad.push(`candidate-claim:${c.asset}`);
    if (c.freshness !== 'LIVE' && c.freshness !== 'CACHED')
      bad.push(`candidate-freshness:${c.asset}`);
    if (hasForbiddenObservationKey(c)) bad.push(`candidate-forbidden-field:${c.asset}`);
  }
  for (const h of state.history) {
    if (h.dispatched !== 0) bad.push('history-dispatch-not-zero');
  }
  return bad;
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
      writeJson(SIGNALS_KEY, [...minted, ...loadSignals(now)].slice(0, MAX_SIGNALS));
    }
  }

  const entry: ScanHistoryEntry = {
    kind: 'SCAN',
    at: now,
    freshness: read.freshness,
    code: read.code,
    newSignals: minted.length,
    totalSignals: loadSignals(now).length,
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
